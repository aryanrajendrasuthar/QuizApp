const express = require('express');
const {
  getQuizzes,
  getCategories,
  getQuiz,
  createQuiz,
  updateQuiz,
  deleteQuiz,
  addQuestion,
  deleteQuestion,
  getAllQuizzesAdmin,
} = require('../controllers/quizController');
const auth = require('../middleware/auth');
const adminAuth = require('../middleware/adminAuth');

const router = express.Router();

router.get('/', getQuizzes);
router.get('/categories', getCategories);
router.get('/admin/all', auth, adminAuth, getAllQuizzesAdmin);
router.get('/:id', getQuiz);

router.post('/', auth, adminAuth, createQuiz);
router.put('/:id', auth, adminAuth, updateQuiz);
router.delete('/:id', auth, adminAuth, deleteQuiz);
router.post('/:id/questions', auth, adminAuth, addQuestion);
router.delete('/:id/questions/:questionId', auth, adminAuth, deleteQuestion);

module.exports = router;
