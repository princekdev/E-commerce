const express = require('express');
const router = express.Router();
const { getProducts, getProductById, getProductOffers, getProductReviews } = require('../controllers/product.controller');

router.get('/', getProducts);
router.get('/:id/offers', getProductOffers);
router.get('/:id/reviews', getProductReviews);
router.get('/:id', getProductById);

module.exports = router;
