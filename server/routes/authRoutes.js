const express = require('express');
const { auth } = require('../middleware/authMiddleware');
const {
  register,
  login,
  getMe
} = require('../controllers/authController');

const router = express.Router();

// Register route
router.post('/register', register);

// Login route
router.post('/login', login);

// Get current logged-in user
router.get('/me', auth, getMe);

module.exports = router;
