const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/billController');
const { billCreateValidator, billUpdateValidator } = require('../validators');

router.use(auth);
router.get('/upcoming', ctrl.upcoming);
router.post('/', billCreateValidator, ctrl.create);
router.get('/', ctrl.list);
router.put('/:id', billUpdateValidator, ctrl.update);
router.put('/:id/markPaid', ctrl.markPaid);
router.delete('/:id', ctrl.remove);

module.exports = router;
