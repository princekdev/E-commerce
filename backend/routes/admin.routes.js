const express = require('express');
const router = express.Router();
const {
  createProduct, updateProduct, deleteProduct, getAllProducts,
  getAllOrders, updateOrderStatus, getDashboardStats,
} = require('../controllers/admin.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

router.use(protect, adminOnly); // all admin routes are protected

router.get('/stats', getDashboardStats);

router.get('/products', getAllProducts);
router.post('/product', createProduct);
router.put('/product/:id', updateProduct);
router.delete('/product/:id', deleteProduct);

router.get('/orders', getAllOrders);
router.put('/orders/:id', updateOrderStatus);

module.exports = router;
