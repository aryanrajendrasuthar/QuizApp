const Quiz = require('../models/Quiz');
const Question = require('../models/Question');
const QuizSession = require('../models/QuizSession');
const User = require('../models/User');
const { getRedis } = require('../config/redis');

// Score = base_points × (1 + remaining_fraction × 0.5)
// Max 1.5× if answered instantly, 1.0× if answered at last second
const calculateQuestionScore = (points, timeTaken, totalTime) => {
  if (timeTaken <= 0) return points;
  const fraction = Math.max(0, Math.min(1, (totalTime - timeTaken) / totalTime));
  return Math.round(points * (1 + fraction * 0.5));
};

const startQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    if (!quiz.isPublished) return res.status(403).json({ message: 'Quiz is not available' });

    const questions = await Question.find({ quizId: quiz._id }).select('-correctIndex -explanation');
    if (questions.length === 0) {
      return res.status(400).json({ message: 'Quiz has no questions yet' });
    }

    // Abandon any existing active session for this quiz
    await QuizSession.findOneAndDelete({
      userId: req.user._id,
      quizId: quiz._id,
      status: 'active',
    });

    const maxPossibleScore = questions.reduce(
      (sum, q) => sum + Math.round((q.points || 10) * 1.5),
      0
    );

    const session = new QuizSession({ userId: req.user._id, quizId: quiz._id, maxPossibleScore });
    await session.save();

    quiz.playCount = (quiz.playCount || 0) + 1;
    await quiz.save();

    res.json({
      session: {
        _id: session._id,
        quizId: quiz._id,
        quizTitle: quiz.title,
        category: quiz.category,
        difficulty: quiz.difficulty,
        timePerQuestion: quiz.timePerQuestion,
        totalQuestions: questions.length,
        maxPossibleScore,
      },
      questions,
    });
  } catch (error) {
    console.error('Start quiz error:', error);
    res.status(500).json({ message: 'Error starting quiz' });
  }
};

const submitQuiz = async (req, res) => {
  try {
    const { sessionId, answers, lifelinesUsed } = req.body;

    const session = await QuizSession.findOne({
      _id: sessionId,
      userId: req.user._id,
      status: 'active',
    });
    if (!session) return res.status(404).json({ message: 'Active quiz session not found' });

    const quiz = await Quiz.findById(session.quizId);
    const questions = await Question.find({ quizId: session.quizId });
    const questionMap = Object.fromEntries(questions.map((q) => [q._id.toString(), q]));

    let totalScore = 0;
    const processedAnswers = [];

    for (const answer of answers) {
      const question = questionMap[answer.questionId];
      if (!question) continue;

      const isCorrect = answer.selectedIndex === question.correctIndex;
      let pointsEarned = 0;

      if (isCorrect) {
        pointsEarned = calculateQuestionScore(
          question.points || 10,
          answer.timeTaken || 0,
          quiz.timePerQuestion
        );
        totalScore += pointsEarned;
      }

      processedAnswers.push({
        questionId: question._id,
        selectedIndex: answer.selectedIndex ?? -1,
        isCorrect,
        timeTaken: answer.timeTaken || 0,
        pointsEarned,
        correctIndex: question.correctIndex,
        explanation: question.explanation,
        questionText: question.text,
        options: question.options,
      });
    }

    session.answers = processedAnswers.map(({ questionId, selectedIndex, isCorrect, timeTaken, pointsEarned }) => ({
      questionId,
      selectedIndex,
      isCorrect,
      timeTaken,
      pointsEarned,
    }));
    session.score = totalScore;
    session.lifelinesUsed = lifelinesUsed || {};
    session.status = 'completed';
    session.completedAt = new Date();
    await session.save();

    // Update user stats
    const user = await User.findById(req.user._id);
    user.stats.totalQuizzes += 1;
    user.stats.totalScore += totalScore;
    if (totalScore > user.stats.bestScore) user.stats.bestScore = totalScore;
    user.stats.averageScore = Math.round(user.stats.totalScore / user.stats.totalQuizzes);
    await user.save();

    // Update Redis leaderboard (total cumulative score)
    try {
      const { client: redis, available } = getRedis();
      if (available && redis) {
        await redis.zadd('quiz:leaderboard:global', user.stats.totalScore, req.user._id.toString());
      }
    } catch (redisError) {
      console.warn('Redis leaderboard update failed:', redisError.message);
    }

    const correctCount = processedAnswers.filter((a) => a.isCorrect).length;

    res.json({
      results: {
        sessionId: session._id,
        score: totalScore,
        maxPossibleScore: session.maxPossibleScore,
        correctCount,
        totalQuestions: questions.length,
        percentage: Math.round((correctCount / questions.length) * 100),
        lifelinesUsed: session.lifelinesUsed,
        answers: processedAnswers,
      },
      userStats: {
        totalQuizzes: user.stats.totalQuizzes,
        totalScore: user.stats.totalScore,
        bestScore: user.stats.bestScore,
        averageScore: user.stats.averageScore,
      },
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({ message: 'Error submitting quiz' });
  }
};

module.exports = { startQuiz, submitQuiz };
