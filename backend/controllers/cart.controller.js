const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart.model');

// @desc   Get user cart
// @route  GET /api/cart
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) cart = await Cart.create({ userId: req.user._id, items: [] });
  res.json({ success: true, data: cart });
});

// @desc   Add/update item in cart
// @route  POST /api/cart
const addToCart = asyncHandler(async (req, res) => {
  const { productId, name, price, image, quantity = 1, source = 'api' } = req.body;

  if (!productId || !name || !price) {
    return res.status(400).json({ success: false, message: 'productId, name, price required' });
  }

  let cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

  const existingIndex = cart.items.findIndex((i) => i.productId === productId);

  if (existingIndex >= 0) {
    cart.items[existingIndex].quantity += quantity;
  } else {
    cart.items.push({ productId, name, price, image, quantity, source });
  }

  await cart.save();
  res.json({ success: true, data: cart });
});

// @desc   Update quantity of cart item
// @route  PUT /api/cart/:productId
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { productId } = req.params;

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

  const item = cart.items.find((i) => i.productId === productId);
  if (!item) return res.status(404).json({ success: false, message: 'Item not in cart' });

  if (quantity <= 0) {
    cart.items = cart.items.filter((i) => i.productId !== productId);
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  res.json({ success: true, data: cart });
});

// @desc   Remove item from cart
// @route  DELETE /api/cart/:productId
const removeFromCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });

  cart.items = cart.items.filter((i) => i.productId !== req.params.productId);
  await cart.save();
  res.json({ success: true, data: cart });
});

// @desc   Clear entire cart
// @route  DELETE /api/cart
const clearCart = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
  res.json({ success: true, message: 'Cart cleared' });
});

module.exports = { getCart, addToCart, updateCartItem, removeFromCart, clearCart };
