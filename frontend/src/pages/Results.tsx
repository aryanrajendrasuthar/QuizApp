import { useLocation, useNavigate, Link } from 'react-router-dom';
import { QuizResults, ProcessedAnswer } from '../types';
import toast from 'react-hot-toast';

function getGrade(pct: number): { label: string; color: string; emoji: string } {
  if (pct >= 90) return { label: 'Outstanding!', color: 'text-gold-400', emoji: '🏆' };
  if (pct >= 75) return { label: 'Great job!', color: 'text-green-400', emoji: '🌟' };
  if (pct >= 50) return { label: 'Good effort!', color: 'text-blue-400', emoji: '👍' };
  return { label: 'Keep practicing!', color: 'text-orange-400', emoji: '💪' };
}

export default function Results() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const results: QuizResults | undefined = state?.results;

  if (!results) {
    navigate('/');
    return null;
  }

  const { score, maxPossibleScore, processedAnswers, lifelinesUsed } = results;
  const pct = maxPossibleScore > 0 ? Math.round((score / maxPossibleScore) * 100) : 0;
  const grade = getGrade(pct);
  const correct = processedAnswers.filter((a) => a.isCorrect).length;

  const handleShare = () => {
    const text = `I scored ${score}/${maxPossibleScore} (${pct}%) on QuizMaster! Can you beat me? 🎯`;
    if (navigator.share) {
      navigator.share({ title: 'QuizMaster Results', text });
    } else {
      navigator.clipboard.writeText(text);
      toast.success('Result copied to clipboard!');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      {/* Hero */}
      <div className="text-center space-y-3">
        <div className="text-6xl">{grade.emoji}</div>
        <h1 className={`text-3xl font-bold ${grade.color}`}>{grade.label}</h1>
        <div className="flex items-baseline justify-center gap-2">
          <span className="text-6xl font-bold text-white tabular-nums">{pct}%</span>
        </div>
        <p className="text-gray-400">
          {score} / {maxPossibleScore} points · {correct} of {processedAnswers.length} correct
        </p>
      </div>

      {/* Score ring */}
      <div className="flex justify-center">
        <div className="relative w-32 h-32">
          <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="10" />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              stroke={pct >= 75 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444'}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 50}
              strokeDashoffset={2 * Math.PI * 50 * (1 - pct / 100)}
              style={{ transition: 'stroke-dashoffset 1s ease' }}
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-white">
            {pct}%
          </span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 text-center">
        {[
          { label: 'Correct', value: correct, color: 'text-green-400' },
          { label: 'Wrong', value: processedAnswers.length - correct, color: 'text-red-400' },
          {
            label: 'Lifelines',
            value: (lifelinesUsed.fiftyFifty ? 1 : 0) + lifelinesUsed.skips + lifelinesUsed.hints,
            color: 'text-yellow-400',
          },
        ].map((stat) => (
          <div key={stat.label} className="bg-navy-800 border border-white/10 rounded-xl py-4">
            <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Answer breakdown */}
      <section>
        <h2 className="text-lg font-bold text-white mb-4">Answer Breakdown</h2>
        <div className="space-y-3">
          {processedAnswers.map((a: ProcessedAnswer, i: number) => (
            <div
              key={i}
              className={`bg-navy-800 border rounded-xl p-4 space-y-2 ${
                a.isCorrect ? 'border-green-500/30' : 'border-red-500/20'
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    a.isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {a.isCorrect ? '✓' : '✗'}
                </span>
                <p className="text-sm text-white leading-snug">{a.question.text}</p>
              </div>

              <div className="pl-9 space-y-1 text-xs">
                {a.selectedIndex >= 0 ? (
                  <p className={a.isCorrect ? 'text-green-400' : 'text-red-400'}>
                    Your answer: {a.question.options[a.selectedIndex]}
                  </p>
                ) : (
                  <p className="text-gray-500">Skipped / Timed out</p>
                )}
                {!a.isCorrect && a.question.correctIndex !== undefined && (
                  <p className="text-green-400">
                    Correct: {a.question.options[a.question.correctIndex]}
                  </p>
                )}
                {a.question.explanation && (
                  <p className="text-gray-400 italic">{a.question.explanation}</p>
                )}
                <p className="text-gray-500">+{a.pointsEarned} pts · {a.timeTaken}s</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Actions */}
      <div className="flex gap-3">
        <Link
          to="/"
          className="flex-1 text-center bg-navy-700 hover:bg-navy-600 border border-white/10 text-white py-3 rounded-xl transition-colors font-medium text-sm"
        >
          Browse More Quizzes
        </Link>
        <button
          onClick={handleShare}
          className="flex-1 bg-gold-500 hover:bg-gold-400 text-navy-900 font-bold py-3 rounded-xl transition-colors text-sm"
        >
          Share Result
        </button>
        <Link
          to="/leaderboard"
          className="flex-1 text-center bg-navy-700 hover:bg-navy-600 border border-white/10 text-white py-3 rounded-xl transition-colors font-medium text-sm"
        >
          Leaderboard
        </Link>
      </div>
    </div>
  );
}
