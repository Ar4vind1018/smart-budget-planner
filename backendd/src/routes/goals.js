const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const ctrl = require('../controllers/goalController');

router.use(auth);

router.post('/', ctrl.create);
router.get('/', ctrl.list);
router.put('/:id/contribute', ctrl.contribute);
router.put('/:id/status', ctrl.updateStatus);
router.delete('/:id', ctrl.remove);

module.exports = router;
