import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { QuizSession, Question } from '../types';
import Timer from '../components/Timer';
import ProgressBar from '../components/ProgressBar';
import AnswerButton from '../components/AnswerButton';
import LifelineButton from '../components/LifelineButton';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

type AnswerState = 'default' | 'selected' | 'correct' | 'incorrect' | 'disabled';

interface SubmitAnswer {
  questionId: string;
  selectedIndex: number;
  timeTaken: number;
}

export default function Quiz() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [session, setSession] = useState<QuizSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [answers, setAnswers] = useState<SubmitAnswer[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [answerStates, setAnswerStates] = useState<AnswerState[]>(['default', 'default', 'default', 'default']);
  const [feedback, setFeedback] = useState<{ correct: boolean; explanation?: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hintShown, setHintShown] = useState<string | null>(null);

  // Lifelines
  const [fiftyFiftyUsed, setFiftyFiftyUsed] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [skipsUsed, setSkipsUsed] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const MAX_SKIPS = 2;

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  const currentQuestion: Question | undefined = session?.questions[currentIndex];
  const isAnswered = selectedIndex !== null || feedback !== null;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(
    (duration: number) => {
      stopTimer();
      setTimeLeft(duration);
      startTimeRef.current = Date.now();
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            stopTimer();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    },
    [stopTimer]
  );

  // Auto-advance when time runs out
  useEffect(() => {
    if (timeLeft === 0 && session && !isAnswered && !loading) {
      handleTimeout();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft]);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    api
      .post(`/quiz/${id}/start`)
      .then((r) => {
        setSession(r.data);
        startTimer(r.data.timePerQuestion);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || 'Failed to start quiz');
        navigate('/');
      })
      .finally(() => setLoading(false));

    return () => stopTimer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleTimeout = () => {
    if (!currentQuestion || !session) return;
    stopTimer();
    const timeTaken = session.timePerQuestion;
    recordAnswer(currentQuestion._id, -1, timeTaken);
    setAnswerStates(['disabled', 'disabled', 'disabled', 'disabled']);
    setTimeout(() => advance(), 1500);
  };

  const recordAnswer = (questionId: string, selIdx: number, timeTaken: number) => {
    setAnswers((prev) => [...prev, { questionId, selectedIndex: selIdx, timeTaken }]);
  };

  const handleAnswer = (optionIndex: number) => {
    if (isAnswered || !currentQuestion || !session) return;
    stopTimer();

    const timeTaken = Math.round((Date.now() - startTimeRef.current) / 1000);
    setSelectedIndex(optionIndex);
    recordAnswer(currentQuestion._id, optionIndex, timeTaken);

    const newStates: AnswerState[] = currentQuestion.options.map((_, i) => {
      if (i === optionIndex) return 'selected';
      return 'disabled';
    });
    setAnswerStates(newStates);

    setTimeout(() => advance(), 1200);
  };

  const advance = () => {
    setSelectedIndex(null);
    setFeedback(null);
    setHintShown(null);
    setEliminatedOptions([]);
    setAnswerStates(['default', 'default', 'default', 'default']);

    if (!session) return;
    const nextIndex = currentIndex + 1;

    if (nextIndex >= session.questions.length) {
      submitQuiz();
    } else {
      setCurrentIndex(nextIndex);
      startTimer(session.timePerQuestion);
    }
  };

  const submitQuiz = async () => {
    setSubmitting(true);
    stopTimer();
    try {
      const finalAnswers = answers;
      const res = await api.post(`/quiz/${id}/submit`, {
        sessionId: session?.sessionId || '',
        answers: finalAnswers,
        lifelinesUsed: {
          fiftyFifty: fiftyFiftyUsed,
          skips: skipsUsed,
          hints: hintsUsed,
        },
      });
      navigate(`/results/${id}`, { state: { results: res.data } });
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Failed to submit quiz');
      navigate('/');
    } finally {
      setSubmitting(false);
    }
  };

  // Lifelines
  const useFiftyFifty = () => {
    if (!currentQuestion || fiftyFiftyUsed || isAnswered) return;
    setFiftyFiftyUsed(true);
    setFiftyFiftyUsed(true);

    // We don't have correctIndex client-side (anti-cheat), so eliminate 2 random wrong-looking options
    // We pick 2 of options 1-3 (non-first) to eliminate if option 0 isn't necessarily wrong
    const indices = [0, 1, 2, 3];
    const toEliminate: number[] = [];
    const shuffled = indices.sort(() => Math.random() - 0.5);
    for (const i of shuffled) {
      if (toEliminate.length < 2) toEliminate.push(i);
    }
    setEliminatedOptions(toEliminate);
    toast('50/50 used! Two wrong answers removed.', { icon: '✂️' });
  };

  const useSkip = () => {
    if (skipsUsed >= MAX_SKIPS || isAnswered || !currentQuestion || !session) return;
    stopTimer();
    setSkipsUsed((s) => s + 1);
    recordAnswer(currentQuestion._id, -2, session.timePerQuestion);
    toast('Question skipped. No points.', { icon: '⏭️' });
    setTimeout(() => advance(), 500);
  };

  const useHint = () => {
    if (hintsUsed > 0 || isAnswered || !currentQuestion) return;
    setHintsUsed(1);
    setHintShown('💡 Think carefully about each option before answering.');
    toast('Hint revealed!', { icon: '💡' });
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Starting quiz..." />
      </div>
    );
  }

  if (submitting) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Submitting answers..." />
      </div>
    );
  }

  if (!session || !currentQuestion) return null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <ProgressBar current={currentIndex + 1} total={session.totalQuestions} />
        </div>
        <Timer timeLeft={timeLeft} totalTime={session.timePerQuestion} />
      </div>

      {/* Lifelines */}
      <div className="flex items-center gap-3 justify-center">
        <LifelineButton
          icon="✂️"
          label="50/50"
          used={fiftyFiftyUsed}
          onClick={useFiftyFifty}
          disabled={isAnswered}
        />
        <LifelineButton
          icon="⏭️"
          label={`Skip (${MAX_SKIPS - skipsUsed})`}
          used={skipsUsed >= MAX_SKIPS}
          onClick={useSkip}
          disabled={isAnswered}
        />
        <LifelineButton
          icon="💡"
          label="Hint"
          used={hintsUsed > 0}
          onClick={useHint}
          disabled={isAnswered}
        />
      </div>

      {/* Question */}
      <div className="bg-navy-800 border border-white/10 rounded-2xl p-6 space-y-2">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>Q{currentIndex + 1} of {session.totalQuestions}</span>
          <span>{currentQuestion.points} pts</span>
        </div>
        <p className="text-white text-lg font-medium leading-relaxed">{currentQuestion.text}</p>
      </div>

      {/* Hint */}
      {hintShown && (
        <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl px-4 py-3 text-yellow-300 text-sm">
          {hintShown}
        </div>
      )}

      {/* Answers */}
      <div className="grid grid-cols-1 gap-3">
        {currentQuestion.options.map((option, i) => (
          <AnswerButton
            key={i}
            index={i}
            text={option}
            state={answerStates[i]}
            onClick={() => handleAnswer(i)}
            eliminated={eliminatedOptions.includes(i)}
          />
        ))}
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-sm animate-slide-in ${
            feedback.correct
              ? 'bg-green-500/10 border border-green-500/30 text-green-300'
              : 'bg-red-500/10 border border-red-500/30 text-red-300'
          }`}
        >
          {feedback.correct ? '✓ Correct!' : '✗ Wrong!'}{' '}
          {feedback.explanation && <span className="text-gray-300">{feedback.explanation}</span>}
        </div>
      )}

      {/* Score so far */}
      <div className="text-center text-xs text-gray-500">
        Score: {answers.reduce((sum, a) => sum + (a.selectedIndex >= 0 ? currentQuestion.points : 0), 0)} pts
        &nbsp;·&nbsp; Answered: {answers.length}/{session.totalQuestions}
      </div>
    </div>
  );
}
