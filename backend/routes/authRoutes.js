
const express = require('express');

const router = express.Router();

const { registerUser, loginUser } = require('../controllers/authController');
const { authLimiter } = require('../middleware/rateLimitMiddleware');

// Registration API
router.post('/register', authLimiter, registerUser);

// Login API
router.post('/login', authLimiter, loginUser);

module.exports = router;
