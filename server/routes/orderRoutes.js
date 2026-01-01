const express = require('express');
const { auth, adminAuth } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderToPaid,
  updateOrderToDelivered
} = require('../controllers/orderController');

const router = express.Router();

// CREATE ORDER
router.post(
  '/',
  auth,
  [
    body('orderItems', 'Order items are required').isArray({ min: 1 }),
    body('shippingAddress', 'Shipping address is required').exists(),
    body('paymentMethod', 'Payment method is required').notEmpty()
  ],
  createOrder
);

// GET USER ORDERS
router.get('/my-orders', auth, getMyOrders);

// GET ORDER BY ID
router.get('/:id', auth, getOrderById);

// GET ALL ORDERS (ADMIN)
router.get('/', auth, adminAuth, getAllOrders);

// MARK ORDER AS PAID
router.put('/:id/pay', auth, updateOrderToPaid);

// MARK ORDER AS DELIVERED (ADMIN)
router.put('/:id/deliver', auth, adminAuth, updateOrderToDelivered);

module.exports = router;
