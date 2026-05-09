import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-navy-800 border-b border-gold-500/20 sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-2xl">🎯</span>
          <span className="text-xl font-bold text-gold-400 group-hover:text-gold-300 transition-colors">
            QuizMaster
          </span>
        </Link>

        <div className="flex items-center gap-6">
          <Link
            to="/leaderboard"
            className="text-gray-300 hover:text-gold-400 transition-colors text-sm font-medium"
          >
            Leaderboard
          </Link>

          {user ? (
            <>
              <Link
                to="/profile"
                className="text-gray-300 hover:text-gold-400 transition-colors text-sm font-medium"
              >
                {user.username}
              </Link>
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="text-gray-300 hover:text-gold-400 transition-colors text-sm font-medium"
                >
                  Admin
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="bg-navy-700 hover:bg-navy-600 text-gray-300 px-4 py-1.5 rounded-lg text-sm transition-colors border border-white/10"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-gray-300 hover:text-gold-400 transition-colors text-sm font-medium"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="bg-gold-500 hover:bg-gold-400 text-navy-900 px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
