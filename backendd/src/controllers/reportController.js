const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');
const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

exports.budgetReport = async (req, res, next) => {
  try {
    const userId = mongoose.Types.ObjectId.createFromHexString(req.user.id);
    const month = parseInt(req.query.month, 10);
    const year = parseInt(req.query.year, 10);

    if (!month || !year || month < 1 || month > 12) {
      return res.status(400).json({ message: 'Invalid month/year' });
    }

    const start = new Date(year, month - 1, 1, 0, 0, 0, 0);
    const end = new Date(year, month, 1, 0, 0, 0, 0); // exclusive upper bound

    const [agg] = await Transaction.aggregate([
      { $match: { userId, date: { $gte: start, $lt: end } } },
      {
        $facet: {
          income: [
            { $match: { type: 'income' } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
          ],
          expenses: [
            { $match: { type: 'expense' } },
            { $group: { _id: null, total: { $sum: '$amount' } } },
          ],
          categories: [
            { $match: { type: 'expense' } },
            { $group: { _id: '$category', amount: { $sum: '$amount' } } },
            { $sort: { amount: -1 } },
          ],
        },
      },
    ]);

    const income = (agg.income[0]?.total) || 0;
    const totalExpenses = (agg.expenses[0]?.total) || 0;
    const savings = income - totalExpenses;
    const savingsRate = income > 0 ? (savings / income) * 100 : 0;
    const categories = (agg.categories || []).map(c => ({ name: c._id, amount: c.amount }));
    const topCategories = categories.slice(0, 5).map(c => ({
      category: c.name,
      amount: c.amount,
      percentage: totalExpenses > 0 ? (c.amount / totalExpenses) * 100 : 0,
    }));

    return res.json({
      report: {
        month,
        year,
        income,
        totalExpenses,
        savings,
        savingsRate,
        categories,
        topCategories,
      },
    });
  } catch (err) { next(err); }
};

exports.categorySpending = async (req, res, next) => {
  try {
    const userId = mongoose.Types.ObjectId.createFromHexString(req.user.id);
    const { startDate, endDate } = req.query;
    const match = { userId, type: 'expense' };
    if (startDate || endDate) {
      match.date = {};
      if (startDate) match.date.$gte = new Date(startDate);
      if (endDate) match.date.$lte = new Date(endDate);
    }

    const data = await Transaction.aggregate([
      { $match: match },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
      { $sort: { total: -1 } }
    ]);
    res.json({ data });
  } catch (err) { next(err); }
};

exports.monthlyTrend = async (req, res, next) => {
  try {
    const userId = mongoose.Types.ObjectId.createFromHexString(req.user.id);
    const data = await Transaction.aggregate([
      { $match: { userId } },
      { $group: { _id: { y: { $year: '$date' }, m: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
      { $sort: { '_id.y': 1, '_id.m': 1 } }
    ]);

    // reshape to { year, month, income, expense }
    const map = new Map();
    data.forEach(row => {
      const key = `${row._id.y}-${row._id.m}`;
      if (!map.has(key)) map.set(key, { year: row._id.y, month: row._id.m, income: 0, expense: 0 });
      map.get(key)[row._id.type] = row.total;
    });
    res.json({ data: Array.from(map.values()) });
  } catch (err) { next(err); }
};

exports.exportCSV = async (req, res, next) => {
  try {
    const userId = mongoose.Types.ObjectId.createFromHexString(req.user.id);
    const { type, category, startDate, endDate } = req.query;
    const q = { userId };
    if (type) q.type = type;
    if (category) q.category = category;
    if (startDate || endDate) {
      q.date = {};
      if (startDate) q.date.$gte = new Date(startDate);
      if (endDate) q.date.$lte = new Date(endDate);
    }
    const items = await Transaction.find(q).sort({ date: -1 });
    const fields = ['_id', 'type', 'amount', 'category', 'date', 'notes'];
    const parser = new Parser({ fields });
    const csv = parser.parse(items.map(i => i.toObject()));
    res.header('Content-Type', 'text/csv');
    res.attachment('transactions.csv');
    res.send(csv);
  } catch (err) { next(err); }
};

exports.exportPDF = async (req, res, next) => {
  try {
    const userId = mongoose.Types.ObjectId.createFromHexString(req.user.id);
    const { type, category, startDate, endDate, month, year } = req.query;

    // Build date filters: prefer explicit range, else month/year
    let dateFilter = null;
    if (startDate || endDate) {
      dateFilter = {};
      if (startDate) dateFilter.$gte = new Date(startDate);
      if (endDate) dateFilter.$lte = new Date(endDate);
    } else if (month && year) {
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      if (m >= 1 && m <= 12) {
        dateFilter = { $gte: new Date(y, m - 1, 1), $lt: new Date(y, m, 1) };
      }
    }

    if (type === 'budget' && month && year) {
      // Generate Budget Monthly Report summary PDF
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      const start = new Date(y, m - 1, 1);
      const end = new Date(y, m, 1);

      const [agg] = await Transaction.aggregate([
        { $match: { userId, date: { $gte: start, $lt: end } } },
        {
          $facet: {
            income: [ { $match: { type: 'income' } }, { $group: { _id: null, total: { $sum: '$amount' } } } ],
            expenses: [ { $match: { type: 'expense' } }, { $group: { _id: null, total: { $sum: '$amount' } } } ],
            categories: [ { $match: { type: 'expense' } }, { $group: { _id: '$category', amount: { $sum: '$amount' } } }, { $sort: { amount: -1 } } ],
          },
        },
      ]);

      const income = (agg.income[0]?.total) || 0;
      const totalExpenses = (agg.expenses[0]?.total) || 0;
      const savings = income - totalExpenses;
      const savingsRate = income > 0 ? (savings / income) * 100 : 0;
      const categories = (agg.categories || []).map(c => ({ name: c._id, amount: c.amount }));
      const topCategories = categories.slice(0, 5);

      const doc = new PDFDocument({ margin: 40 });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="budget-report-${m}-${y}.pdf"`);

      doc.fontSize(18).text(`Budget Report - ${y}-${String(m).padStart(2, '0')}`, { align: 'center' });
      doc.moveDown();
      doc.fontSize(12);
      doc.text(`Total Income: ${income}`);
      doc.text(`Total Expenses: ${totalExpenses}`);
      doc.text(`Savings: ${savings}`);
      doc.text(`Savings Rate: ${savingsRate.toFixed(1)}%`);
      doc.moveDown();
      doc.text('Top Categories:');
      topCategories.forEach((c, idx) => {
        const pct = totalExpenses > 0 ? ((c.amount / totalExpenses) * 100).toFixed(1) : '0.0';
        doc.text(`${idx + 1}. ${c.name}: ${c.amount} (${pct}%)`);
      });

      doc.pipe(res);
      doc.end();
      return;
    }

    // Default: transactions PDF
    const q = { userId };
    if (type) q.type = type;
    if (category) q.category = category;
    if (dateFilter) q.date = dateFilter;
    const items = await Transaction.find(q).sort({ date: -1 });

    const doc = new PDFDocument({ margin: 40 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="transactions.pdf"');

    doc.fontSize(18).text('Transactions Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12);
    items.forEach(i => {
      doc.text(`${i.date.toISOString().slice(0,10)} | ${i.type.toUpperCase()} | ${i.category} | ${i.amount} | ${i.notes || ''}`);
    });
    const totalIncome = items.filter(i => i.type === 'income').reduce((s, i) => s + i.amount, 0);
    const totalExpense = items.filter(i => i.type === 'expense').reduce((s, i) => s + i.amount, 0);
    doc.moveDown();
    doc.text(`Total Income: ${totalIncome}`);
    doc.text(`Total Expense: ${totalExpense}`);
    doc.text(`Balance: ${totalIncome - totalExpense}`);

    doc.pipe(res);
    doc.end();
  } catch (err) { next(err); }
};
