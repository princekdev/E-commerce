const asyncHandler = require('express-async-handler');
const Product = require('../models/Product.model');
const Order = require('../models/Order.model');
const User = require('../models/User.model');

// ─── Products ─────────────────────────────────────────────────────────────────

// @desc   Create product
// @route  POST /api/admin/product
const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, originalPrice, category, images, brand, stock } = req.body;

  if (!name || !description || !price || !category) {
    return res.status(400).json({ success: false, message: 'name, description, price, category required' });
  }

  const product = await Product.create({
    name, description, price, originalPrice, category,
    images: images || [], brand, stock, source: 'db',
  });

  res.status(201).json({ success: true, data: product });
});

// @desc   Update product
// @route  PUT /api/admin/product/:id
const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  Object.assign(product, req.body);
  const updated = await product.save();
  res.json({ success: true, data: updated });
});

// @desc   Delete product
// @route  DELETE /api/admin/product/:id
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

  await product.deleteOne();
  res.json({ success: true, message: 'Product deleted' });
});

// @desc   Get all DB products (admin)
// @route  GET /api/admin/products
const getAllProducts = asyncHandler(async (req, res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json({ success: true, data: products });
});

// ─── Orders ───────────────────────────────────────────────────────────────────

// @desc   Get all orders
// @route  GET /api/admin/orders
const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });
  res.json({ success: true, data: orders });
});

// @desc   Update order status
// @route  PUT /api/admin/orders/:id
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

  order.status = status;
  if (status === 'delivered') order.paymentStatus = 'paid';
  const updated = await order.save();
  res.json({ success: true, data: updated });
});

// ─── Dashboard Stats ──────────────────────────────────────────────────────────

// @desc   Get admin dashboard stats
// @route  GET /api/admin/stats
const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalOrders, totalProducts, recentOrders] = await Promise.all([
    User.countDocuments(),
    Order.countDocuments(),
    Product.countDocuments(),
    Order.find().sort({ createdAt: -1 }).limit(5).populate('userId', 'name email'),
  ]);

  const revenue = await Order.aggregate([
    { $match: { paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } },
  ]);

  res.json({
    success: true,
    data: {
      totalUsers,
      totalOrders,
      totalProducts,
      totalRevenue: revenue[0]?.total || 0,
      recentOrders,
    },
  });
});

module.exports = {
  createProduct, updateProduct, deleteProduct, getAllProducts,
  getAllOrders, updateOrderStatus, getDashboardStats,
};
