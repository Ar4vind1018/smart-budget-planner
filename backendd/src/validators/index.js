const { body } = require('express-validator');

// Auth
exports.registerValidator = [
  body('name').trim().notEmpty().withMessage('Name required'),
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
];

exports.loginValidator = [
  body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password required'),
];

// Transaction
exports.transactionCreateValidator = [
  body('type').isIn(['income', 'expense']).withMessage('type must be income or expense'),
  body('amount').isFloat({ min: 0 }).withMessage('amount must be >= 0').toFloat(),
  body('category').trim().notEmpty(),
  body('date').isISO8601().toDate(),
  body('notes').optional().isString(),
];

exports.transactionUpdateValidator = [
  body('type').optional().isIn(['income', 'expense']),
  body('amount').optional().isFloat({ min: 0 }).toFloat(),
  body('category').optional().isString(),
  body('date').optional().isISO8601().toDate(),
  body('notes').optional().isString(),
];

// Budget
exports.setBudgetValidator = [
  body('period').isIn(['monthly', 'weekly']).withMessage('period must be monthly or weekly'),
  body('amount').isFloat({ min: 0 }).toFloat(),
];

// Goals
exports.setGoalValidator = [
  body('amount').isFloat({ min: 0 }).toFloat(),
  body('deadline').isISO8601().toDate(),
];

exports.updateGoalValidator = [
  body('amount').optional().isFloat({ min: 0 }).toFloat(),
  body('deadline').optional().isISO8601().toDate(),
  body('progress').optional().isFloat({ min: 0 }).toFloat(),
];

// Bills
exports.billCreateValidator = [
  body('billName').trim().notEmpty(),
  body('amount').isFloat({ min: 0 }).toFloat(),
  body('dueDate').isISO8601().toDate(),
];

exports.billUpdateValidator = [
  body('billName').optional().isString(),
  body('amount').optional().isFloat({ min: 0 }).toFloat(),
  body('dueDate').optional().isISO8601().toDate(),
  body('status').optional().isIn(['Pending', 'Paid']),
];
