import { useEffect, useState, FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';
import { Quiz } from '../types';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

interface NewQuestion {
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  points: number;
}

const BLANK_Q: NewQuestion = {
  text: '',
  options: ['', '', '', ''],
  correctIndex: 0,
  explanation: '',
  points: 10,
};

export default function Admin() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<'list' | 'create'>('list');

  // Create quiz form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('General Knowledge');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('easy');
  const [description, setDescription] = useState('');
  const [timePerQuestion, setTimePerQuestion] = useState(30);
  const [questions, setQuestions] = useState<NewQuestion[]>([{ ...BLANK_Q }]);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/');
      return;
    }
    api
      .get('/quizzes/admin/all')
      .then((r) => setQuizzes(r.data.quizzes || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const addQuestion = () => setQuestions((prev) => [...prev, { ...BLANK_Q }]);

  const removeQuestion = (i: number) => {
    if (questions.length === 1) return;
    setQuestions((prev) => prev.filter((_, idx) => idx !== i));
  };

  const updateQuestion = (i: number, field: keyof NewQuestion, value: unknown) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[i] = { ...updated[i], [field]: value };
      return updated;
    });
  };

  const updateOption = (qi: number, oi: number, value: string) => {
    setQuestions((prev) => {
      const updated = [...prev];
      const opts = [...updated[qi].options] as [string, string, string, string];
      opts[oi] = value;
      updated[qi] = { ...updated[qi], options: opts };
      return updated;
    });
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const invalid = questions.find((q) => !q.text || q.options.some((o) => !o));
    if (invalid) {
      toast.error('Please fill in all question text and options');
      return;
    }
    setCreating(true);
    try {
      await api.post('/quizzes', {
        title,
        category,
        difficulty,
        description,
        timePerQuestion,
        isPublished: true,
        questions,
      });
      toast.success('Quiz created successfully!');
      setTab('list');
      const r = await api.get('/quizzes/admin/all');
      setQuizzes(r.data.quizzes || []);
      // Reset form
      setTitle('');
      setDescription('');
      setQuestions([{ ...BLANK_Q }]);
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string } } };
      toast.error(e.response?.data?.message || 'Failed to create quiz');
    } finally {
      setCreating(false);
    }
  };

  const handleTogglePublish = async (quiz: Quiz) => {
    try {
      await api.put(`/quizzes/${quiz._id}`, { isPublished: !quiz.isPublished });
      setQuizzes((prev) =>
        prev.map((q) => (q._id === quiz._id ? { ...q, isPublished: !q.isPublished } : q))
      );
      toast.success(quiz.isPublished ? 'Quiz unpublished' : 'Quiz published');
    } catch {
      toast.error('Failed to update quiz');
    }
  };

  const handleDelete = async (quizId: string) => {
    if (!confirm('Delete this quiz? This cannot be undone.')) return;
    try {
      await api.delete(`/quizzes/${quizId}`);
      setQuizzes((prev) => prev.filter((q) => q._id !== quizId));
      toast.success('Quiz deleted');
    } catch {
      toast.error('Failed to delete quiz');
    }
  };

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <div className="flex gap-2">
          {(['list', 'create'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
                tab === t
                  ? 'bg-gold-500 text-navy-900'
                  : 'bg-navy-700 text-gray-300 hover:bg-navy-600 border border-white/10'
              }`}
            >
              {t === 'list' ? 'Manage Quizzes' : 'Create Quiz'}
            </button>
          ))}
        </div>
      </div>

      {/* Quiz list */}
      {tab === 'list' && (
        <section className="space-y-3">
          {loading ? (
            <div className="py-12 flex justify-center">
              <LoadingSpinner text="Loading quizzes..." />
            </div>
          ) : quizzes.length === 0 ? (
            <p className="text-gray-400 text-center py-12">No quizzes yet.</p>
          ) : (
            quizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="bg-navy-800 border border-white/10 rounded-xl px-4 py-3 flex items-center gap-4"
              >
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-white truncate">{quiz.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {quiz.category} · {quiz.difficulty} · {quiz.questionCount ?? '?'} questions · {quiz.playCount} plays
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
                      quiz.isPublished
                        ? 'bg-green-500/10 text-green-400 border-green-500/20'
                        : 'bg-gray-500/10 text-gray-500 border-gray-500/20'
                    }`}
                  >
                    {quiz.isPublished ? 'Published' : 'Draft'}
                  </span>
                  <button
                    onClick={() => handleTogglePublish(quiz)}
                    className="text-xs text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    {quiz.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    onClick={() => handleDelete(quiz._id)}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* Create quiz form */}
      {tab === 'create' && (
        <form onSubmit={handleCreate} className="space-y-6">
          {/* Quiz meta */}
          <div className="bg-navy-800 border border-white/10 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-bold text-white">Quiz Details</h2>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="My Awesome Quiz"
                  className="w-full bg-navy-700 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-navy-700 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold-500/50 text-sm"
                >
                  {['General Knowledge', 'Science', 'Technology', 'History', 'Sports', 'Entertainment', 'Geography', 'Art', 'Music', 'Literature'].map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
                  className="w-full bg-navy-700 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold-500/50 text-sm"
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  Time per Question (seconds)
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={timePerQuestion}
                  onChange={(e) => setTimePerQuestion(Number(e.target.value))}
                  className="w-full bg-navy-700 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-gold-500/50 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this quiz about?"
                rows={2}
                className="w-full bg-navy-700 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50 text-sm resize-none"
              />
            </div>
          </div>

          {/* Questions */}
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-white">Questions ({questions.length})</h2>

            {questions.map((q, qi) => (
              <div key={qi} className="bg-navy-800 border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gold-400">Question {qi + 1}</h3>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qi)}
                      className="text-red-400 hover:text-red-300 text-sm transition-colors"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Question text</label>
                  <input
                    required
                    value={q.text}
                    onChange={(e) => updateQuestion(qi, 'text', e.target.value)}
                    placeholder="What is the question?"
                    className="w-full bg-navy-700 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {q.options.map((opt, oi) => (
                    <div key={oi} className="relative">
                      <input
                        required
                        value={opt}
                        onChange={(e) => updateOption(qi, oi, e.target.value)}
                        placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                        className={`w-full bg-navy-700 border rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none text-sm pr-8 ${
                          q.correctIndex === oi
                            ? 'border-green-500/60'
                            : 'border-white/10 focus:border-gold-500/50'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => updateQuestion(qi, 'correctIndex', oi)}
                        className={`absolute right-2 top-1/2 -translate-y-1/2 text-sm ${
                          q.correctIndex === oi ? 'text-green-400' : 'text-gray-600 hover:text-gray-400'
                        }`}
                        title="Mark as correct"
                      >
                        ✓
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Explanation (optional)</label>
                    <input
                      value={q.explanation}
                      onChange={(e) => updateQuestion(qi, 'explanation', e.target.value)}
                      placeholder="Why is this the answer?"
                      className="w-full bg-navy-700 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-gold-500/50 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Points</label>
                    <input
                      type="number"
                      min={5}
                      max={50}
                      value={q.points}
                      onChange={(e) => updateQuestion(qi, 'points', Number(e.target.value))}
                      className="w-full bg-navy-700 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-gold-500/50 text-sm"
                    />
                  </div>
                </div>
              </div>
            ))}

            <button
              type="button"
              onClick={addQuestion}
              className="w-full border-2 border-dashed border-white/20 hover:border-gold-500/40 text-gray-400 hover:text-gold-400 py-3 rounded-xl transition-colors text-sm font-medium"
            >
              + Add Question
            </button>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full bg-gold-500 hover:bg-gold-400 disabled:opacity-60 text-navy-900 font-bold py-3 rounded-xl transition-colors"
          >
            {creating ? 'Creating Quiz...' : 'Create & Publish Quiz'}
          </button>
        </form>
      )}
    </div>
  );
}
