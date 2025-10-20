const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/reportController');

router.use(auth);

router.get('/budget', ctrl.budgetReport);
router.get('/category-spending', ctrl.categorySpending);
router.get('/monthly-trend', ctrl.monthlyTrend);
router.get('/export/csv', ctrl.exportCSV);
router.get('/export/pdf', ctrl.exportPDF);

module.exports = router;
