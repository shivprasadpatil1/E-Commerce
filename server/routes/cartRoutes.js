const express = require('express');
const { auth } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const {
  getCart, addToCart, updateCartItem, removeCartItem, clearCart,
  getWishlist, addToWishlist, removeFromWishlist, clearWishlist,
  updateProfile,
  getAddresses, addAddress, updateAddress, deleteAddress, setDefaultAddress
} = require('../controllers/cartController');

const router = express.Router();

/* CART */
router.get('/cart', auth, getCart);
router.post('/cart', auth, addToCart);
router.put('/cart/:productId', auth, updateCartItem);
router.delete('/cart/:productId', auth, removeCartItem);
router.delete('/cart', auth, clearCart);

/* WISHLIST */
router.get('/wishlist', auth, getWishlist);
router.post('/wishlist', auth, addToWishlist);
router.delete('/wishlist/:productId', auth, removeFromWishlist);
router.delete('/wishlist', auth, clearWishlist);

/* PROFILE */
router.put(
  '/profile',
  auth,
  [body('name').notEmpty(), body('email').isEmail()],
  updateProfile
);

/* ADDRESSES */
router.get('/addresses', auth, getAddresses);
router.post('/addresses', auth, addAddress);
router.put('/addresses/:addressId', auth, updateAddress);
router.delete('/addresses/:addressId', auth, deleteAddress);
router.patch('/addresses/:addressId/set-default', auth, setDefaultAddress);

module.exports = router;
