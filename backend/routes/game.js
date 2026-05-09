const express = require('express');
const { startQuiz, submitQuiz } = require('../controllers/gameController');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/:id/start', auth, startQuiz);
router.post('/:id/submit', auth, submitQuiz);

module.exports = router;
