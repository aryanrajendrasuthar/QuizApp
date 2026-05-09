const Quiz = require('../models/Quiz');
const Question = require('../models/Question');

const getQuizzes = async (req, res) => {
  try {
    const { category, difficulty, search } = req.query;
    const filter = { isPublished: true };

    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (search) filter.title = { $regex: search, $options: 'i' };

    const quizzes = await Quiz.find(filter)
      .select('-questions')
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    const quizzesWithCount = await Promise.all(
      quizzes.map(async (quiz) => {
        const questionCount = await Question.countDocuments({ quizId: quiz._id });
        return { ...quiz.toJSON(), questionCount };
      })
    );

    res.json({ quizzes: quizzesWithCount });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({ message: 'Error fetching quizzes' });
  }
};

const getCategories = async (req, res) => {
  try {
    const categories = await Quiz.distinct('category', { isPublished: true });
    const categoriesWithCount = await Promise.all(
      categories.map(async (name) => {
        const quizCount = await Quiz.countDocuments({ category: name, isPublished: true });
        return { name, quizCount };
      })
    );
    res.json({ categories: categoriesWithCount });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching categories' });
  }
};

const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('createdBy', 'username');
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    // Strip answers for non-admin requests
    const questions = await Question.find({ quizId: quiz._id }).select(
      '-correctIndex -explanation'
    );

    res.json({ quiz: { ...quiz.toJSON(), questions } });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching quiz' });
  }
};

const createQuiz = async (req, res) => {
  try {
    const { title, category, difficulty, description, timePerQuestion, questions } = req.body;

    const quiz = new Quiz({
      title,
      category,
      difficulty,
      description,
      timePerQuestion: timePerQuestion || 30,
      createdBy: req.user._id,
    });
    await quiz.save();

    if (questions && questions.length > 0) {
      const created = await Question.insertMany(
        questions.map((q) => ({ ...q, quizId: quiz._id }))
      );
      quiz.questions = created.map((q) => q._id);
      await quiz.save();
    }

    res.status(201).json({ quiz, message: 'Quiz created successfully' });
  } catch (error) {
    console.error('Create quiz error:', error);
    res.status(500).json({ message: 'Error creating quiz' });
  }
};

const updateQuiz = async (req, res) => {
  try {
    const { title, category, difficulty, description, timePerQuestion, isPublished } = req.body;
    const quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { title, category, difficulty, description, timePerQuestion, isPublished },
      { new: true, runValidators: true }
    );
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    res.json({ quiz, message: 'Quiz updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating quiz' });
  }
};

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });
    await Question.deleteMany({ quizId: req.params.id });
    res.json({ message: 'Quiz deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting quiz' });
  }
};

const addQuestion = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const question = new Question({ ...req.body, quizId: quiz._id });
    await question.save();
    quiz.questions.push(question._id);
    await quiz.save();

    res.status(201).json({ question, message: 'Question added successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error adding question' });
  }
};

const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findByIdAndDelete(req.params.questionId);
    if (!question) return res.status(404).json({ message: 'Question not found' });

    await Quiz.findByIdAndUpdate(req.params.id, { $pull: { questions: question._id } });
    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting question' });
  }
};

const getAllQuizzesAdmin = async (req, res) => {
  try {
    const quizzes = await Quiz.find()
      .select('-questions')
      .populate('createdBy', 'username')
      .sort({ createdAt: -1 });

    const quizzesWithCount = await Promise.all(
      quizzes.map(async (quiz) => {
        const questionCount = await Question.countDocuments({ quizId: quiz._id });
        return { ...quiz.toJSON(), questionCount };
      })
    );
    res.json({ quizzes: quizzesWithCount });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching quizzes' });
  }
};

module.exports = {
  getQuizzes,
  getCategories,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  addQuestion,
  deleteQuestion,
  getAllQuizzesAdmin,
};
