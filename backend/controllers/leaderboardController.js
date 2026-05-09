const User = require('../models/User');
const { getRedis } = require('../config/redis');

const getLeaderboard = async (req, res) => {
  try {
    const { client: redis, available } = getRedis();

    if (available && redis) {
      const raw = await redis.zrevrange('quiz:leaderboard:global', 0, 19, 'WITHSCORES');
      const entries = [];

      for (let i = 0; i < raw.length; i += 2) {
        const userId = raw[i];
        const totalScore = parseInt(raw[i + 1]);
        const user = await User.findById(userId).select('username stats');
        if (user) {
          entries.push({
            rank: entries.length + 1,
            userId,
            username: user.username,
            totalScore,
            totalQuizzes: user.stats.totalQuizzes,
            averageScore: user.stats.averageScore,
          });
        }
      }

      let myRank = null;
      if (req.user) {
        const rank = await redis.zrevrank('quiz:leaderboard:global', req.user._id.toString());
        myRank = rank !== null ? rank + 1 : null;
      }

      return res.json({ leaderboard: entries, myRank, source: 'redis' });
    }

    // MongoDB fallback when Redis unavailable
    const users = await User.find({ 'stats.totalScore': { $gt: 0 } })
      .select('username stats')
      .sort({ 'stats.totalScore': -1 })
      .limit(20);

    const leaderboard = users.map((u, i) => ({
      rank: i + 1,
      userId: u._id,
      username: u.username,
      totalScore: u.stats.totalScore,
      totalQuizzes: u.stats.totalQuizzes,
      averageScore: u.stats.averageScore,
    }));

    let myRank = null;
    if (req.user) {
      const allUsers = await User.find({ 'stats.totalScore': { $gt: 0 } })
        .select('_id')
        .sort({ 'stats.totalScore': -1 });
      const idx = allUsers.findIndex((u) => u._id.toString() === req.user._id.toString());
      myRank = idx >= 0 ? idx + 1 : null;
    }

    res.json({ leaderboard, myRank, source: 'mongodb' });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ message: 'Error fetching leaderboard' });
  }
};

module.exports = { getLeaderboard };
