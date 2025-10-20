const Bill = require('../models/Bill');
const { validationResult } = require('express-validator');

const withOverdue = (billDoc) => {
  const obj = billDoc.toObject();
  const today = new Date();
  const due = new Date(obj.dueDate);
  obj.overdue = obj.status !== 'Paid' && due < new Date(today.toDateString());
  return obj;
};

exports.upcoming = async (req, res, next) => {
  try {
    const today = new Date(new Date().toDateString()); // midnight today
    const bills = await Bill.find({
      userId: req.user.id,
      status: { $ne: 'Paid' },
      dueDate: { $gte: today },
    }).sort({ dueDate: 1 });
    const data = bills.map(b => ({
      _id: b._id,
      title: b.billName, // map to title for frontend compatibility
      amount: b.amount,
      dueDate: b.dueDate,
      status: b.status,
    }));
    res.json({ bills: data });
  } catch (err) { next(err); }
};

exports.create = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const bill = await Bill.create({ ...req.body, userId: req.user.id });
    res.status(201).json({ bill: withOverdue(bill) });
  } catch (err) { next(err); }
};

exports.list = async (req, res, next) => {
  try {
    const bills = await Bill.find({ userId: req.user.id }).sort({ dueDate: 1 });
    res.json({ bills: bills.map(withOverdue) });
  } catch (err) { next(err); }
};

exports.update = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bill = await Bill.findOneAndUpdate({ _id: id, userId: req.user.id }, { $set: req.body }, { new: true });
    if (!bill) return res.status(404).json({ message: 'Not found' });
    res.json({ bill: withOverdue(bill) });
  } catch (err) { next(err); }
};

exports.markPaid = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bill = await Bill.findOneAndUpdate({ _id: id, userId: req.user.id }, { $set: { status: 'Paid' } }, { new: true });
    if (!bill) return res.status(404).json({ message: 'Not found' });
    res.json({ bill: withOverdue(bill) });
  } catch (err) { next(err); }
};

exports.remove = async (req, res, next) => {
  try {
    const { id } = req.params;
    const bill = await Bill.findOne({ _id: id, userId: req.user.id });
    if (!bill) return res.status(404).json({ message: 'Not found' });
    const statusLower = String(bill.status || '').toLowerCase();
    if (statusLower !== 'paid') {
      return res.status(400).json({ message: 'Cannot delete an unpaid bill.' });
    }
    await Bill.deleteOne({ _id: id, userId: req.user.id });
    res.status(200).json({ message: 'Bill deleted successfully.' });
  } catch (err) { next(err); }
};
