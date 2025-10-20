const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/budgetController');
const { setBudgetValidator, setGoalValidator, updateGoalValidator } = require('../validators');

router.use(auth);

// Budget
router.post('/budget', setBudgetValidator, ctrl.setBudget);
router.get('/budget', ctrl.getBudget);

// Goals
router.post('/goals', setGoalValidator, ctrl.setGoal);
router.get('/goals', ctrl.getGoals);
router.put('/goals/:id', updateGoalValidator, ctrl.updateGoal);
router.delete('/goals/:id', ctrl.deleteGoal);

module.exports = router;
