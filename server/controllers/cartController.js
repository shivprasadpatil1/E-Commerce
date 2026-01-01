const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Product = require('../models/Product');
const { validationResult } = require('express-validator');

/* ===================== CART ===================== */

exports.getCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('cart.product', 'name price image stock');
    res.json({ cart: user.cart || [] });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;
    if (!productId) return res.status(400).json({ message: 'productId is required' });

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const user = await User.findById(req.user._id);
    const item = user.cart.find(i => i.product.toString() === productId);

    if (item) item.quantity += Number(quantity);
    else user.cart.push({ product: productId, quantity });

    await user.save();
    await user.populate('cart.product', 'name price image stock');

    res.json({ cart: user.cart });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.updateCartItem = async (req, res) => {
  try {
    const { quantity } = req.body;
    const user = await User.findById(req.user._id);

    const item = user.cart.find(i => i.product.toString() === req.params.productId);
    if (!item) return res.status(404).json({ message: 'Product not in cart' });

    item.quantity = Number(quantity);
    if (item.quantity <= 0) {
      user.cart = user.cart.filter(i => i.product.toString() !== req.params.productId);
    }

    await user.save();
    await user.populate('cart.product', 'name price image stock');

    res.json({ cart: user.cart });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.removeCartItem = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = user.cart.filter(i => i.product.toString() !== req.params.productId);
    await user.save();
    res.json({ cart: user.cart });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.clearCart = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    user.cart = [];
    await user.save();
    res.json({ cart: [] });
  } catch {
    res.status(500).json({ message: 'Server error' });
  }
};

/* ===================== WISHLIST ===================== */

exports.getWishlist = async (req, res) => {
  const user = await User.findById(req.user._id)
    .populate('wishlist', 'name price image stock');
  res.json({ wishlist: user.wishlist });
};

exports.addToWishlist = async (req, res) => {
  const { productId } = req.body;
  const user = await User.findById(req.user._id);

  if (user.wishlist.includes(productId)) {
    return res.status(400).json({ message: 'Already in wishlist' });
  }

  user.wishlist.push(productId);
  await user.save();
  await user.populate('wishlist', 'name price image stock');

  res.json({ wishlist: user.wishlist });
};

exports.removeFromWishlist = async (req, res) => {
  const user = await User.findById(req.user._id);
  user.wishlist = user.wishlist.filter(id => id.toString() !== req.params.productId);
  await user.save();
  res.json({ wishlist: user.wishlist });
};

exports.clearWishlist = async (req, res) => {
  const user = await User.findById(req.user._id);
  user.wishlist = [];
  await user.save();
  res.json({ wishlist: [] });
};

/* ===================== PROFILE ===================== */

exports.updateProfile = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const user = await User.findById(req.user._id);
  user.name = req.body.name;
  user.email = req.body.email;

  if (req.body.password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);
  }

  await user.save();

  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

  res.json({ token, user });
};

/* ===================== ADDRESSES ===================== */

exports.getAddresses = async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ addresses: user.addresses });
};

exports.addAddress = async (req, res) => {
  const user = await User.findById(req.user._id);

  if (user.addresses.length === 0) req.body.isDefault = true;
  if (req.body.isDefault) user.addresses.forEach(a => a.isDefault = false);

  user.addresses.push(req.body);
  await user.save();

  res.json({ addresses: user.addresses });
};

exports.updateAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  const address = user.addresses.id(req.params.addressId);

  if (!address) return res.status(404).json({ message: 'Address not found' });

  address.set(req.body);
  await user.save();

  res.json({ addresses: user.addresses });
};

exports.deleteAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.pull(req.params.addressId);

  if (user.addresses.length > 0 && !user.addresses.some(a => a.isDefault)) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  res.json({ addresses: user.addresses });
};

exports.setDefaultAddress = async (req, res) => {
  const user = await User.findById(req.user._id);
  user.addresses.forEach(addr => {
    addr.isDefault = addr._id.toString() === req.params.addressId;
  });

  await user.save();
  res.json({ addresses: user.addresses });
};
