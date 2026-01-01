const express = require('express');
const { auth, adminAuth } = require('../middleware/authMiddleware');
const { body } = require('express-validator');

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductRating
} = require('../controllers/productController');

const router = express.Router();

// GET ALL PRODUCTS
router.get('/', getProducts);

// GET SINGLE PRODUCT
router.get('/:id', getProductById);

// CREATE PRODUCT (ADMIN)
router.post(
  '/',
  auth,
  adminAuth,
  [
    body('name').notEmpty(),
    body('description').notEmpty(),
    body('price').isFloat({ min: 0 }),
    body('category').notEmpty(),
    body('image').notEmpty()
  ],
  createProduct
);

// UPDATE PRODUCT (ADMIN)
router.put('/:id', auth, adminAuth, updateProduct);

// DELETE PRODUCT (ADMIN)
router.delete('/:id', auth, adminAuth, deleteProduct);

// ADD RATING / REVIEW
router.post(
  '/:id/ratings',
  auth,
  [
    body('rating').isInt({ min: 1, max: 5 }),
    body('comment').optional().notEmpty()
  ],
  addProductRating
);

module.exports = router;
