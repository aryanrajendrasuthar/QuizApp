import { Link } from 'react-router-dom';

const CATEGORY_ICONS: Record<string, string> = {
  'General Knowledge': '🌍',
  Science: '🔬',
  Technology: '💻',
  History: '📜',
  Sports: '⚽',
  Entertainment: '🎬',
  Geography: '🗺️',
  Art: '🎨',
  Music: '🎵',
  Literature: '📚',
};

interface CategoryCardProps {
  name: string;
  quizCount: number;
}

export default function CategoryCard({ name, quizCount }: CategoryCardProps) {
  const icon = CATEGORY_ICONS[name] || '📋';

  return (
    <Link
      to={`/?category=${encodeURIComponent(name)}`}
      className="group bg-navy-700 hover:bg-navy-600 border border-white/10 hover:border-gold-500/40 rounded-xl p-5 transition-all duration-200 flex flex-col items-center gap-3 text-center"
    >
      <span className="text-4xl group-hover:scale-110 transition-transform">{icon}</span>
      <div>
        <p className="font-semibold text-white group-hover:text-gold-400 transition-colors">{name}</p>
        <p className="text-xs text-gray-400 mt-0.5">{quizCount} quiz{quizCount !== 1 ? 'zes' : ''}</p>
      </div>
    </Link>
  );
}
