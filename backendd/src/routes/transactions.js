const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/transactionController');
const { transactionCreateValidator, transactionUpdateValidator } = require('../validators');

router.use(auth);
router.post('/', transactionCreateValidator, ctrl.create);
router.get('/', ctrl.list);
router.put('/:id', transactionUpdateValidator, ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
