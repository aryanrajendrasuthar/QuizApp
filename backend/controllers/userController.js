const User = require('../models/User');
const QuizSession = require('../models/QuizSession');

const getUserStats = async (req, res) => {
  try {
    const userId = !req.params.id || req.params.id === 'me' ? req.user._id : req.params.id;
    const user = await User.findById(userId).select('username email stats createdAt');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user stats' });
  }
};

const getUserHistory = async (req, res) => {
  try {
    const userId = !req.params.id || req.params.id === 'me' ? req.user._id : req.params.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const sessions = await QuizSession.find({ userId, status: 'completed' })
      .populate('quizId', 'title category difficulty')
      .sort({ completedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await QuizSession.countDocuments({ userId, status: 'completed' });

    res.json({
      history: sessions,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching user history' });
  }
};

module.exports = { getUserStats, getUserHistory };
