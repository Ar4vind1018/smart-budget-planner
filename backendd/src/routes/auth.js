const express = require('express');
const router = express.Router();
const auth = require('../middlewares/auth');
const { register, login, getProfile, updateProfile, changePassword, logout } = require('../controllers/authController');
const { registerValidator, loginValidator } = require('../validators');

router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);
router.post('/logout', logout);
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.put('/change-password', auth, changePassword);

module.exports = router;
