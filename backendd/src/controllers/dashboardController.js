const Transaction = require('../models/Transaction');
const BudgetGoal = require('../models/BudgetGoal');
const Bill = require('../models/Bill');
const Goal = require('../models/Goal');
const { computeGoalReminder } = require('./goalController');
const dayjs = require('dayjs');
const mongoose = require('mongoose');

exports.getDashboard = async (req, res, next) => {
  try {
    const userId = mongoose.Types.ObjectId.createFromHexString(req.user.id);

    const [summary, bills, goals, byCategoryMonthly, savingGoals] = await Promise.all([
      Transaction.aggregate([
        { $match: { userId } },
        { $group: { _id: '$type', total: { $sum: '$amount' } } }
      ]),
      Bill.find({ userId, paid: false, dueDate: { $gte: new Date() } }).sort({ dueDate: 1 }).limit(5),
      BudgetGoal.find({ userId, type: 'goal' }),
      Transaction.aggregate([
        { $match: { userId, type: 'expense' } },
        { $group: { _id: { y: { $year: '$date' }, m: { $month: '$date' }, category: '$category' }, total: { $sum: '$amount' } } },
        { $sort: { '_id.y': 1, '_id.m': 1 } }
      ]),
      Goal.find({ userId, status: 'in-progress' }).sort({ createdAt: 1 })
    ]);

    const totals = { income: 0, expense: 0 };
    for (const s of summary) totals[s._id] = s.total;
    const balance = totals.income - totals.expense;

    // Budget alerts (current month)
    const monthRange = { start: dayjs().startOf('month').toDate(), end: dayjs().endOf('month').toDate() };
    const budget = await BudgetGoal.findOne({ userId, type: 'budget', period: 'monthly' });
    const spentAgg = await Transaction.aggregate([
      { $match: { userId, type: 'expense', date: { $gte: monthRange.start, $lte: monthRange.end } } },
      { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const monthSpent = spentAgg[0]?.total || 0;
    const alerts = [];
    if (budget && monthSpent > budget.amount) alerts.push({ type: 'budget', message: 'Monthly budget exceeded', amount: monthSpent, limit: budget.amount });

    // Upcoming bills alerts (within 7 days)
    const upcoming = await Bill.find({ userId, paid: false, dueDate: { $lte: dayjs().add(7, 'day').toDate(), $gte: new Date() } }).sort({ dueDate: 1 });
    upcoming.forEach(b => alerts.push({ type: 'bill', message: `Bill due: ${b.title}`, dueDate: b.dueDate, amount: b.amount }));

    // Saving goals pacing reminders
    const goalReminders = savingGoals
      .map(g => computeGoalReminder(g))
      .filter(Boolean);
    goalReminders.forEach(r => alerts.push({ type: 'goal', message: r.message }));

    // Top 2 active goals for quick display
    const topGoals = savingGoals.slice(0, 2).map(g => ({
      _id: g._id,
      goalName: g.goalName,
      targetAmount: g.targetAmount,
      currentAmount: g.currentAmount,
      targetDate: g.targetDate,
      status: g.status,
    }));

    res.json({ totals, balance, bills, goals, byCategoryMonthly, alerts, savingGoals: topGoals });
  } catch (err) { next(err); }
};
