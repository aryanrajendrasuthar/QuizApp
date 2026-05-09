import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { Quiz, Category } from '../types';
import CategoryCard from '../components/CategoryCard';
import QuizCard from '../components/QuizCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const selectedCategory = searchParams.get('category') || '';
  const searchQuery = searchParams.get('search') || '';
  const [search, setSearch] = useState(searchQuery);

  useEffect(() => {
    api
      .get('/quizzes/categories')
      .then((r) => setCategories(r.data.categories || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (selectedCategory) params.category = selectedCategory;
    if (searchQuery) params.search = searchQuery;

    api
      .get('/quizzes', { params })
      .then((r) => setQuizzes(r.data.quizzes || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selectedCategory, searchQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (search) {
      next.set('search', search);
    } else {
      next.delete('search');
    }
    setSearchParams(next);
  };

  const clearFilters = () => {
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-10">
      {/* Hero */}
      <section className="text-center space-y-4 py-6">
        <h1 className="text-4xl md:text-5xl font-bold text-white">
          Test Your{' '}
          <span className="text-gold-400">Knowledge</span>
        </h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">
          Challenge yourself with hundreds of questions across categories. Compete on the global leaderboard.
        </p>
        {user && (
          <div className="inline-flex items-center gap-3 bg-navy-700 border border-gold-500/20 rounded-xl px-5 py-3 text-sm">
            <span className="text-gray-400">Your Score:</span>
            <span className="text-gold-400 font-bold text-lg">{user.stats.totalScore.toLocaleString()}</span>
            <span className="text-gray-500">|</span>
            <span className="text-gray-400">Quizzes:</span>
            <span className="text-white font-semibold">{user.stats.totalQuizzes}</span>
          </div>
        )}
      </section>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search quizzes..."
          className="flex-1 bg-navy-700 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50"
        />
        <button
          type="submit"
          className="bg-gold-500 hover:bg-gold-400 text-navy-900 font-semibold px-6 py-3 rounded-xl transition-colors"
        >
          Search
        </button>
        {(selectedCategory || searchQuery) && (
          <button
            type="button"
            onClick={clearFilters}
            className="bg-navy-700 hover:bg-navy-600 text-gray-300 px-4 py-3 rounded-xl transition-colors border border-white/10"
          >
            Clear
          </button>
        )}
      </form>

      {/* Categories */}
      {!selectedCategory && !searchQuery && (
        <section>
          <h2 className="text-xl font-bold text-white mb-4">Browse Categories</h2>
          {categories.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {categories.map((cat) => (
                <CategoryCard key={cat.name} name={cat.name} quizCount={cat.quizCount} />
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No categories found.</p>
          )}
        </section>
      )}

      {/* Quizzes */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-white">
            {selectedCategory ? `${selectedCategory} Quizzes` : searchQuery ? 'Search Results' : 'All Quizzes'}
          </h2>
          {(selectedCategory || searchQuery) && (
            <span className="text-sm text-gray-400">{quizzes.length} found</span>
          )}
        </div>

        {loading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner size="lg" text="Loading quizzes..." />
          </div>
        ) : quizzes.length === 0 ? (
          <div className="py-16 text-center">
            <p className="text-4xl mb-3">🔍</p>
            <p className="text-gray-400">No quizzes found. Try a different search.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {quizzes.map((quiz) => (
              <QuizCard key={quiz._id} quiz={quiz} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
