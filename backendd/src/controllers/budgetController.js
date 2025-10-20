const BudgetGoal = require('../models/BudgetGoal');
const Transaction = require('../models/Transaction');
const dayjs = require('dayjs');

exports.setBudget = async (req, res, next) => {
  try {
    const { period, amount } = req.body; // period: monthly|weekly
    const doc = await BudgetGoal.findOneAndUpdate(
      { userId: req.user.id, type: 'budget', period },
      { $set: { amount } },
      { new: true, upsert: true }
    );
    res.json({ budget: doc });
  } catch (err) { next(err); }
};

exports.getBudget = async (req, res, next) => {
  try {
    const { period = 'monthly' } = req.query;
    const budget = await BudgetGoal.findOne({ userId: req.user.id, type: 'budget', period });
    const range = period === 'weekly'
      ? { start: dayjs().startOf('week'), end: dayjs().endOf('week') }
      : { start: dayjs().startOf('month'), end: dayjs().endOf('month') };

    const spendingAgg = await Transaction.aggregate([
      { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(req.user.id), type: 'expense', date: { $gte: range.start.toDate(), $lte: range.end.toDate() } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const spent = spendingAgg[0]?.total || 0;
    const limit = budget?.amount || 0;
    const remaining = Math.max(0, limit - spent);
    const exceeded = spent > limit && limit > 0;
    res.json({ budget, spent, limit, remaining, exceeded });
  } catch (err) { next(err); }
};

exports.setGoal = async (req, res, next) => {
  try {
    const { amount, deadline } = req.body;
    const goal = await BudgetGoal.create({ userId: req.user.id, type: 'goal', amount, deadline });
    res.status(201).json({ goal });
  } catch (err) { next(err); }
};

exports.getGoals = async (req, res, next) => {
  try {
    const goals = await BudgetGoal.find({ userId: req.user.id, type: 'goal' }).sort({ deadline: 1 });
    res.json({ goals });
  } catch (err) { next(err); }
};

exports.updateGoal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const goal = await BudgetGoal.findOneAndUpdate({ _id: id, userId: req.user.id, type: 'goal' }, { $set: req.body }, { new: true });
    if (!goal) return res.status(404).json({ message: 'Not found' });
    res.json({ goal });
  } catch (err) { next(err); }
};

exports.deleteGoal = async (req, res, next) => {
  try {
    const { id } = req.params;
    const goal = await BudgetGoal.findOneAndDelete({ _id: id, userId: req.user.id, type: 'goal' });
    if (!goal) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
