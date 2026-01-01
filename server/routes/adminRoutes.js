const express = require('express');
const { auth, adminAuth } = require('../middleware/authMiddleware');
const {
  getDashboardStats,
  getRecentOrders
} = require('../controllers/adminController');

const router = express.Router();

// Admin dashboard stats
router.get('/stats', auth, adminAuth, getDashboardStats);

// Recent orders for admin
router.get('/orders/recent', auth, adminAuth, getRecentOrders);

module.exports = router;
