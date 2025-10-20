const mongoose = require('mongoose');

const budgetGoalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['budget', 'goal'], required: true },
    period: { type: String, enum: ['monthly', 'weekly', null], default: null }, // for budgets
    amount: { type: Number, required: true, min: 0 },
    deadline: { type: Date }, // for goals
    progress: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('BudgetGoal', budgetGoalSchema);
