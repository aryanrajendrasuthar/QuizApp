import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

interface HistoryItem {
  _id: string;
  quizId: { _id: string; title: string; category: string; difficulty: string } | null;
  score: number;
  maxPossibleScore: number;
  completedAt: string;
  answers: { isCorrect: boolean }[];
}

export default function Profile() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    api
      .get('/users/me/history')
      .then((r) => setHistory(r.data.history || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  if (!user) return null;

  const DIFFICULTY_COLOR: Record<string, string> = {
    easy: 'text-green-400',
    medium: 'text-yellow-400',
    hard: 'text-red-400',
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
      {/* Profile header */}
      <div className="bg-navy-800 border border-white/10 rounded-2xl p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-navy-600 border-2 border-gold-500/30 flex items-center justify-center text-2xl font-bold text-gold-400">
          {user.username.charAt(0).toUpperCase()}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-white">{user.username}</h1>
          <p className="text-gray-400 text-sm">{user.email}</p>
          {user.role === 'admin' && (
            <span className="inline-block mt-1 text-xs bg-gold-500/20 text-gold-400 border border-gold-500/30 px-2 py-0.5 rounded-full">
              Admin
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Quizzes', value: user.stats.totalQuizzes },
          { label: 'Total Score', value: user.stats.totalScore.toLocaleString() },
          { label: 'Best Score', value: user.stats.bestScore },
          { label: 'Avg Score', value: Math.round(user.stats.averageScore) },
        ].map((s) => (
          <div key={s.label} className="bg-navy-800 border border-white/10 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-gold-400">{s.value}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Quiz history */}
      <section>
        <h2 className="text-xl font-bold text-white mb-4">Quiz History</h2>
        {loading ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner text="Loading history..." />
          </div>
        ) : history.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-gray-400">No quiz history yet. Play your first quiz!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item) => {
              const pct = item.maxPossibleScore > 0
                ? Math.round((item.score / item.maxPossibleScore) * 100)
                : 0;
              const correct = item.answers?.filter((a) => a.isCorrect).length ?? 0;
              const total = item.answers?.length ?? 0;

              return (
                <div
                  key={item._id}
                  className="bg-navy-800 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-4"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-white truncate">
                      {item.quizId?.title ?? 'Unknown Quiz'}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {item.quizId?.category}&nbsp;·&nbsp;
                      <span className={DIFFICULTY_COLOR[item.quizId?.difficulty ?? 'easy'] ?? 'text-gray-400'}>
                        {item.quizId?.difficulty}
                      </span>
                      &nbsp;·&nbsp;
                      {new Date(item.completedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <p className="font-bold text-white">{item.score} pts</p>
                    <p className="text-xs text-gray-400">{correct}/{total} correct · {pct}%</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
