const express = require('express');
const { getLeaderboard } = require('../controllers/leaderboardController');
const auth = require('../middleware/auth');

const router = express.Router();

// Attach user if token present, but don't require it
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return auth(req, res, next);
  }
  next();
};

router.get('/', optionalAuth, getLeaderboard);

module.exports = router;
