const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      required: true,
      validate: {
        validator: (arr) => arr.length === 4,
        message: 'Must have exactly 4 options',
      },
    },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    explanation: { type: String, default: '' },
    points: { type: Number, default: 10, min: 1 },
    quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
