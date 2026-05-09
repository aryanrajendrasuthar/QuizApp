import { Link } from 'react-router-dom';
import { Quiz } from '../types';

const DIFFICULTY_STYLES = {
  easy: 'bg-green-500/20 text-green-400 border-green-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  hard: 'bg-red-500/20 text-red-400 border-red-500/30',
};

interface QuizCardProps {
  quiz: Quiz;
}

export default function QuizCard({ quiz }: QuizCardProps) {
  return (
    <div className="bg-navy-700 border border-white/10 rounded-xl p-5 flex flex-col gap-3 hover:border-gold-500/30 transition-all group">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold text-white group-hover:text-gold-400 transition-colors leading-tight">
          {quiz.title}
        </h3>
        <span
          className={`text-xs px-2 py-0.5 rounded-full border font-medium capitalize shrink-0 ${DIFFICULTY_STYLES[quiz.difficulty]}`}
        >
          {quiz.difficulty}
        </span>
      </div>

      <p className="text-sm text-gray-400 line-clamp-2">{quiz.description}</p>

      <div className="flex items-center gap-4 text-xs text-gray-500">
        <span>📋 {quiz.questionCount} questions</span>
        <span>⏱ {quiz.timePerQuestion}s each</span>
        <span>🎮 {quiz.playCount} plays</span>
      </div>

      <Link
        to={`/quiz/${quiz._id}`}
        className="mt-auto w-full text-center bg-gold-500 hover:bg-gold-400 text-navy-900 font-semibold py-2 rounded-lg transition-colors text-sm"
      >
        Play Now
      </Link>
    </div>
  );
}
