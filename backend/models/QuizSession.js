const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema(
  {
    questionId: mongoose.Schema.Types.ObjectId,
    selectedIndex: { type: Number, default: -1 },
    isCorrect: { type: Boolean, default: false },
    timeTaken: { type: Number, default: 0 },
    pointsEarned: { type: Number, default: 0 },
  },
  { _id: false }
);

const quizSessionSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    answers: [answerSchema],
    score: { type: Number, default: 0 },
    maxPossibleScore: { type: Number, default: 0 },
    lifelinesUsed: {
      fiftyFifty: { type: Boolean, default: false },
      skips: { type: Number, default: 0 },
      hints: { type: Number, default: 0 },
    },
    completedAt: { type: Date },
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('QuizSession', quizSessionSchema);
