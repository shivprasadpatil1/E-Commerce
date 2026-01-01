const express = require('express');
const { body } = require('express-validator');
const {
  forgotPassword,
  resetPassword
} = require('../controllers/resetPassController');

const router = express.Router();

// REQUEST PASSWORD RESET
router.post(
  '/forgot-password',
  [body('email').isEmail()],
  forgotPassword
);

// RESET PASSWORD
router.post(
  '/reset-password',
  [
    body('token').notEmpty(),
    body('password').isLength({ min: 6 })
  ],
  resetPassword
);

module.exports = router;
