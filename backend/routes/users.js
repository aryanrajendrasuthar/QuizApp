const express = require('express');
const { getUserStats, getUserHistory } = require('../controllers/userController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/me/stats', auth, getUserStats);
router.get('/me/history', auth, getUserHistory);
router.get('/:id/stats', auth, getUserStats);
router.get('/:id/history', auth, getUserHistory);

module.exports = router;
