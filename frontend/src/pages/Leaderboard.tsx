import { useEffect, useState } from 'react';
import api from '../services/api';
import { LeaderboardEntry } from '../types';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

const MEDAL = ['🥇', '🥈', '🥉'];

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [myRank, setMyRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    api
      .get('/leaderboard')
      .then((r) => {
        setEntries(r.data.leaderboard || []);
        setMyRank(r.data.myRank ?? null);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-white">Global Leaderboard</h1>
        <p className="text-gray-400 mt-1">Top performers across all quizzes</p>
      </div>

      {user && myRank !== null && (
        <div className="bg-gold-500/10 border border-gold-500/30 rounded-xl px-5 py-3 flex items-center justify-between text-sm">
          <span className="text-gray-300">Your global rank</span>
          <span className="text-gold-400 font-bold text-lg">#{myRank}</span>
        </div>
      )}

      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" text="Loading leaderboard..." />
        </div>
      ) : entries.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-4xl mb-3">🏆</p>
          <p className="text-gray-400">No scores yet. Be the first to complete a quiz!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {entries.map((entry, i) => {
            const isMe = user?._id === entry.userId;
            return (
              <div
                key={entry.userId}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all ${
                  isMe
                    ? 'bg-gold-500/10 border-gold-500/40'
                    : i < 3
                      ? 'bg-navy-700 border-white/15'
                      : 'bg-navy-800 border-white/5'
                }`}
              >
                {/* Rank */}
                <div className="w-10 text-center shrink-0">
                  {i < 3 ? (
                    <span className="text-2xl">{MEDAL[i]}</span>
                  ) : (
                    <span className="text-gray-400 font-bold text-lg">#{entry.rank}</span>
                  )}
                </div>

                {/* Avatar placeholder */}
                <div className="w-9 h-9 rounded-full bg-navy-600 border border-white/10 flex items-center justify-center text-sm font-bold text-gray-300 shrink-0">
                  {entry.username.charAt(0).toUpperCase()}
                </div>

                {/* Name */}
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold truncate ${isMe ? 'text-gold-400' : 'text-white'}`}>
                    {entry.username} {isMe && <span className="text-xs font-normal text-gold-500">(you)</span>}
                  </p>
                  <p className="text-xs text-gray-500">
                    {entry.totalQuizzes} quiz{entry.totalQuizzes !== 1 ? 'zes' : ''} · avg{' '}
                    {Math.round(entry.averageScore)} pts
                  </p>
                </div>

                {/* Score */}
                <div className="text-right shrink-0">
                  <p className="font-bold text-white text-lg tabular-nums">
                    {entry.totalScore.toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-500">total pts</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
