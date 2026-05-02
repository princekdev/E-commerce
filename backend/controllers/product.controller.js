const asyncHandler = require('express-async-handler');
const axios = require('axios');
const Product = require('../models/Product.model');

// ─── Real-Time Amazon Data API config ─────────────────────────────────────────
const AMAZON_API_HOST = 'real-time-amazon-data.p.rapidapi.com';
const AMAZON_API_BASE = 'https://real-time-amazon-data.p.rapidapi.com';

const amazonHeaders = () => ({
  'x-rapidapi-key': process.env.RAPID_API_KEY,
  'x-rapidapi-host': AMAZON_API_HOST,
  'Content-Type': 'application/json',
});

// ─── Category → Amazon search keyword mapping ────────────────────────────────
const CATEGORY_QUERIES = {
  all:    'shoes footwear',
  female: 'women shoes heels sandals',
  male:   'men shoes sneakers boots',
  kids:   'kids shoes children footwear',
};

// ─── Normalise Amazon API product to our unified schema ──────────────────────
const parsePrice = (priceStr) => {
  if (!priceStr) return 0;
  const num = parseFloat(String(priceStr).replace(/[^0-9.]/g, ''));
  return isNaN(num) ? 0 : num;
};

const normaliseAmazonProduct = (item, category = 'all') => {
  const price       = parsePrice(item.product_price);
  const origPrice   = parsePrice(item.product_original_price);
  const finalPrice  = price || origPrice || 999;
  const finalOrig   = origPrice > finalPrice ? origPrice : 0;

  // Build images array — prefer product_photo, fallback to product_photos[]
  const images = [];
  if (item.product_photo) images.push({ url: item.product_photo, alt: item.product_title });
  if (Array.isArray(item.product_photos)) {
    item.product_photos.forEach((url) => {
      if (url && url !== item.product_photo) images.push({ url, alt: item.product_title });
    });
  }
  if (images.length === 0) images.push({ url: 'https://via.placeholder.com/400x400?text=No+Image', alt: 'Product' });

  // Detect category from title if not set
  let detectedCat = category === 'all' ? 'female' : category;
  const titleLower = (item.product_title || '').toLowerCase();
  if (category === 'all') {
    if (titleLower.includes('men') || titleLower.includes('boy') || titleLower.includes('male')) detectedCat = 'male';
    else if (titleLower.includes('kid') || titleLower.includes('child') || titleLower.includes('junior')) detectedCat = 'kids';
    else detectedCat = 'female';
  }

  return {
    _id:          item.asin || String(Math.random()),
    name:         item.product_title || 'Amazon Product',
    description:  item.product_description
                    || `${item.product_title || 'Quality footwear'} — sold on Amazon. ${item.product_byline || ''}`.trim(),
    price:        finalPrice,
    originalPrice: finalOrig,
    images,
    category:     detectedCat,
    brand:        item.product_byline?.replace('Brand: ', '').replace('Visit the ', '').replace(' Store', '') || '',
    ratings:      parseFloat(item.product_star_rating) || 0,
    numReviews:   parseInt(String(item.product_num_ratings || '0').replace(/,/g, '')) || 0,
    badge:        item.product_badge || '',           // e.g. "Best Seller", "#1 Best Seller"
    delivery:     item.delivery || '',               // e.g. "FREE delivery Thu, Jan 16"
    isPrime:      item.is_prime || false,
    url:          item.product_url || '',
    source:       'api',
    apiId:        item.asin || '',
    isActive:     true,
  };
};

// ─── Fetch products by search query from Amazon API ──────────────────────────
const fetchAmazonSearch = async (query, page = 1, country = 'US') => {
  const response = await axios.get(`${AMAZON_API_BASE}/search`, {
    headers: amazonHeaders(),
    params: {
      query,
      page:           String(page),
      country,
      category_id:    'fashion',
      sort_by:        'RELEVANCE',
    },
    timeout: 10000,
  });
  return response.data?.data?.products || response.data?.products || [];
};

// ─── Fetch single product details by ASIN ────────────────────────────────────
const fetchAmazonProductDetails = async (asin, country = 'US') => {
  const response = await axios.get(`${AMAZON_API_BASE}/product-details`, {
    headers: amazonHeaders(),
    params: { asin, country },
    timeout: 10000,
  });
  return response.data?.data || response.data || null;
};

// ─── Fetch products by category ───────────────────────────────────────────────
const fetchAmazonByCategory = async (categoryId, page = 1, country = 'US') => {
  const response = await axios.get(`${AMAZON_API_BASE}/products-by-category`, {
    headers: amazonHeaders(),
    params: {
      category_id: categoryId,
      page:        String(page),
      country,
      sort_by:     'RELEVANCE',
    },
    timeout: 10000,
  });
  return response.data?.data?.products || response.data?.products || [];
};

// ─── Category to Amazon Category ID map ──────────────────────────────────────
const AMAZON_CATEGORY_IDS = {
  female: '7141123011',  // Women's Shoes
  male:   '7147441011',  // Men's Shoes
  kids:   '7147440011',  // Kids' Shoes
};

// =============================================================================
// @desc   Get all products (Amazon API + DB merged)
// @route  GET /api/products?category=all&search=boots&page=1&limit=20
// =============================================================================
const getProducts = asyncHandler(async (req, res) => {
  const { category = 'all', page = 1, limit = 20, search } = req.query;
  const pageNum  = parseInt(page);
  const limitNum = parseInt(limit);

  let apiProducts = [];

  try {
    let rawItems = [];

    if (search) {
      // ── Search mode ──────────────────────────────────────────────────────
      const searchQuery = `${search} shoes`;
      rawItems = await fetchAmazonSearch(searchQuery, pageNum);
    } else if (category !== 'all' && AMAZON_CATEGORY_IDS[category]) {
      // ── Category browse via category_id ──────────────────────────────────
      try {
        rawItems = await fetchAmazonByCategory(AMAZON_CATEGORY_IDS[category], pageNum);
      } catch {
        // Fallback to keyword search if category endpoint fails
        rawItems = await fetchAmazonSearch(CATEGORY_QUERIES[category], pageNum);
      }
    } else {
      // ── Default: all footwear ─────────────────────────────────────────────
      rawItems = await fetchAmazonSearch(CATEGORY_QUERIES[category] || 'shoes footwear', pageNum);
    }

    apiProducts = rawItems
      .filter((item) => item && item.asin)
      .map((item) => normaliseAmazonProduct(item, category));

  } catch (err) {
    console.error('Amazon API fetch error:', err.response?.data || err.message);
    // Fall through gracefully to DB-only results
  }

  // ── DB products ────────────────────────────────────────────────────────────
  const dbQuery = { isActive: true };
  if (category && category !== 'all') dbQuery.category = category;
  if (search) dbQuery.name = { $regex: search, $options: 'i' };

  const dbProducts = await Product.find(dbQuery).lean();
  const dbNormalised = dbProducts.map((p) => ({ ...p, source: 'db' }));

  // ── Merge: DB products first (admin-curated), then API ────────────────────
  const merged = [...dbNormalised, ...apiProducts];

  // Remove obvious duplicates by name similarity
  const seen = new Set();
  const deduped = merged.filter((p) => {
    const key = (p.name || '').toLowerCase().slice(0, 40);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  // ── Pagination (API already paginates, but handle DB overflow) ────────────
  const total = deduped.length;

  res.json({
    success:    true,
    data:       deduped,
    pagination: {
      total,
      page:  pageNum,
      limit: limitNum,
      pages: Math.ceil(total / limitNum),
    },
  });
});

// =============================================================================
// @desc   Get single product by ASIN or DB ID
// @route  GET /api/products/:id
// =============================================================================
const getProductById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // ── Try DB first (MongoDB ObjectId) ──────────────────────────────────────
  const dbProduct = await Product.findById(id).catch(() => null);
  if (dbProduct) {
    return res.json({ success: true, data: { ...dbProduct.toObject(), source: 'db' } });
  }

  // ── Treat `id` as ASIN and fetch from Amazon API ──────────────────────────
  try {
    const detail = await fetchAmazonProductDetails(id);
    if (detail && (detail.asin || detail.product_title)) {
      const normalised = normaliseAmazonProduct(detail);
      // Enrich images from detail page
      if (detail.product_photos?.length) {
        normalised.images = detail.product_photos.map((url) => ({ url, alt: normalised.name }));
      }
      return res.json({ success: true, data: normalised });
    }
  } catch (err) {
    console.error('Amazon product detail error:', err.response?.data || err.message);
  }

  res.status(404).json({ success: false, message: 'Product not found' });
});

// =============================================================================
// @desc   Get product offers / deals
// @route  GET /api/products/:asin/offers
// =============================================================================
const getProductOffers = asyncHandler(async (req, res) => {
  const { asin } = req.params;
  try {
    const response = await axios.get(`${AMAZON_API_BASE}/product-offers`, {
      headers: amazonHeaders(),
      params: { asin, country: 'US', limit: '10' },
      timeout: 10000,
    });
    res.json({ success: true, data: response.data?.data || [] });
  } catch (err) {
    console.error('Amazon offers error:', err.message);
    res.status(500).json({ success: false, message: 'Could not fetch offers' });
  }
});

// =============================================================================
// @desc   Get product reviews
// @route  GET /api/products/:asin/reviews
// =============================================================================
const getProductReviews = asyncHandler(async (req, res) => {
  const { asin } = req.params;
  try {
    const response = await axios.get(`${AMAZON_API_BASE}/product-reviews`, {
      headers: amazonHeaders(),
      params: { asin, country: 'US', sort_by: 'TOP_REVIEWS', star_rating: 'ALL', verified_purchases_only: 'false' },
      timeout: 10000,
    });
    res.json({ success: true, data: response.data?.data?.reviews || [] });
  } catch (err) {
    console.error('Amazon reviews error:', err.message);
    res.json({ success: true, data: [] });
  }
});

module.exports = { getProducts, getProductById, getProductOffers, getProductReviews };
