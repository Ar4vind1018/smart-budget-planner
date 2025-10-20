const { validationResult } = require('express-validator');
const Transaction = require('../models/Transaction');
const BudgetGoal = require('../models/BudgetGoal');
const Goal = require('../models/Goal');
const dayjs = require('dayjs');

exports.create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const data = { ...req.body, userId: req.user.id };
    const tx = await Transaction.create(data);

    // If income transaction includes allocation to a saving goal, contribute to that goal
    if (
      tx.type === 'income' &&
      req.body.allocateGoalId &&
      Number(req.body.allocateAmount) > 0
    ) {
      const goal = await Goal.findOne({ _id: req.body.allocateGoalId, userId: req.user.id });
      if (goal) {
        const inc = Number(req.body.allocateAmount);
        goal.currentAmount = Math.max(0, Number(goal.currentAmount) + inc);
        if (goal.currentAmount >= goal.targetAmount) goal.status = 'completed';
        await goal.save();
      }
    }
    // Overspend check against monthly budget
    let budgetInfo = null;
    if (tx.type === 'expense') {
      const monthStart = dayjs(tx.date).startOf('month').toDate();
      const monthEnd = dayjs(tx.date).endOf('month').toDate();
      const [budget, spentAgg] = await Promise.all([
        BudgetGoal.findOne({ userId: req.user.id, type: 'budget', period: 'monthly' }),
        Transaction.aggregate([
          { $match: { userId: require('mongoose').Types.ObjectId.createFromHexString(req.user.id), type: 'expense', date: { $gte: monthStart, $lte: monthEnd } } },
          { $group: { _id: null, total: { $sum: '$amount' } } },
        ]),
      ]);
      const monthSpent = spentAgg[0]?.total || 0;
      const limit = budget?.amount || 0;
      const exceeded = limit > 0 ? monthSpent > limit : false;
      budgetInfo = { limit, monthSpent, exceeded };
    }
    res.status(201).json({ transaction: tx, budget: budgetInfo });
  } catch (err) { next(err); }
};

exports.list = async (req, res, next) => {
  try {
    const { type, category, startDate, endDate, from, to, page = 1, limit = 10 } = req.query;
    const q = { userId: req.user.id };
    // Ignore 'all' sent from frontend filters
    if (type && type !== 'all') q.type = type;
    if (category && category !== 'all') {
      // Support partial, case-insensitive category matching
      q.category = { $regex: String(category), $options: 'i' };
    }
    const _start = startDate || from;
    const _end = endDate || to;
    if (_start || _end) {
      q.date = {};
      if (_start) q.date.$gte = new Date(_start);
      if (_end) q.date.$lte = new Date(_end);
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      Transaction.find(q).sort({ date: -1, _id: -1 }).skip(skip).limit(Number(limit)),
      Transaction.countDocuments(q),
    ]);
    res.json({ items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOneAndUpdate({ _id: id, userId: req.user.id }, { $set: req.body }, { new: true });
    if (!tx) return res.status(404).json({ message: 'Not found' });
    res.json({ transaction: tx });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const tx = await Transaction.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!tx) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};
