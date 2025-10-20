const Goal = require('../models/Goal');
const dayjs = require('dayjs');

exports.create = async (req, res, next) => {
  try {
    const { goalName, targetAmount, targetDate, type = 'saving' } = req.body;
    const goal = await Goal.create({
      userId: req.user.id,
      goalName,
      targetAmount,
      targetDate,
      type,
    });
    res.status(201).json({ goal });
  } catch (err) { next(err); }
};

exports.list = async (req, res, next) => {
  try {
    const goals = await Goal.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json({ goals });
  } catch (err) { next(err); }
};

exports.contribute = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { amount } = req.body; // positive number
    const goal = await Goal.findOne({ _id: id, userId: req.user.id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    goal.currentAmount = Math.max(0, Number(goal.currentAmount) + Number(amount));
    if (goal.currentAmount >= goal.targetAmount) goal.status = 'completed';
    await goal.save();
    res.json({ goal });
  } catch (err) { next(err); }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // in-progress|completed|failed
    const goal = await Goal.findOneAndUpdate({ _id: id, userId: req.user.id }, { $set: { status } }, { new: true });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json({ goal });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const goal = await Goal.findOneAndDelete({ _id: id, userId: req.user.id });
    if (!goal) return res.status(404).json({ message: 'Goal not found' });
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
};

// Utility to compute reminders based on pacing
exports.computeGoalReminder = (goal, today = new Date()) => {
  if (!goal.targetDate || goal.status !== 'in-progress') return null;
  const totalMonths = Math.max(1, dayjs(goal.targetDate).diff(dayjs(today), 'month') + 1);
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const perMonthNeeded = remaining / totalMonths;
  return {
    goalId: goal._id,
    message: `You need ₹${Math.ceil(perMonthNeeded).toLocaleString()} per month to stay on track for your ${goal.goalName} goal`,
  };
};
