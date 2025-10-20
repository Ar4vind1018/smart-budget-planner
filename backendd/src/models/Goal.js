const mongoose = require('mongoose');

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    goalName: { type: String, required: true, trim: true },
    type: { type: String, enum: ['saving', 'spending'], default: 'saving' },
    targetAmount: { type: Number, required: true, min: 0 },
    currentAmount: { type: Number, default: 0, min: 0 },
    targetDate: { type: Date },
    status: { type: String, enum: ['in-progress', 'completed', 'failed'], default: 'in-progress', index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Goal', goalSchema);
