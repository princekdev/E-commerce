const asyncHandler = require('express-async-handler');
const Order = require('../models/Order.model');
const Cart = require('../models/Cart.model');

// @desc   Place a new order
// @route  POST /api/orders
const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, paymentMethod = 'COD' } = req.body;

  if (!items?.length || !shippingAddress) {
    return res.status(400).json({ success: false, message: 'Items and shipping address required' });
  }

  const itemsTotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingPrice = itemsTotal > 999 ? 0 : 49;
  const taxPrice = parseFloat((itemsTotal * 0.18).toFixed(2));
  const totalPrice = itemsTotal + shippingPrice + taxPrice;

  const order = await Order.create({
    userId: req.user._id,
    items,
    shippingAddress,
    totalPrice,
    shippingPrice,
    taxPrice,
    paymentMethod,
  });

  // Clear cart after order
  await Cart.findOneAndUpdate({ userId: req.user._id }, { items: [] });

  res.status(201).json({ success: true, data: order });
});

// @desc   Get logged-in user orders
// @route  GET /api/orders
const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

// @desc   Get order by ID
// @route  GET /api/orders/:id
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('userId', 'name email');

  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  // Ensure user can only see own orders (unless admin)
  if (order.userId._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  res.json({ success: true, data: order });
});

module.exports = { createOrder, getMyOrders, getOrderById };
