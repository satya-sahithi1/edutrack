const express = require('express');
const router = express.Router();
const { login, register, getMe, changePassword } = require('../controllers/authController');
const { auth } = require('../middleware/auth');

// Public routes
router.post('/login', login);

// Protected routes (require JWT token)
router.get('/me', auth, getMe);
router.post('/change-password', auth, changePassword);

// Admin only routes
router.post('/register', auth, register);

module.exports = router;