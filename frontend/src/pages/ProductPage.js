import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById, clearSelectedProduct } from '../redux/slices/productSlice';
import { addToCart, addLocalItem } from '../redux/slices/cartSlice';
import API from '../utils/api';
import toast from 'react-hot-toast';
import {
  FiShoppingCart, FiArrowLeft, FiTruck,
  FiShield, FiRefreshCw, FiExternalLink, FiCheck,
} from 'react-icons/fi';

function StarRating({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => {
        const filled = s <= Math.floor(rating);
        const half   = !filled && s - 0.5 <= rating;
        return (
          <span key={s} style={{ fontSize: size }}
            className={`text-yellow-400 ${filled ? '' : half ? 'opacity-60' : 'opacity-20'}`}>★</span>
        );
      })}
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <div className="bg-gray-50 rounded-xl p-4">
      <div className="flex items-start justify-between mb-2">
        <div>
          <p className="font-semibold text-sm text-gray-800">{review.reviewer_name || 'Anonymous'}</p>
          <StarRating rating={review.review_star_rating || 0} size={13} />
        </div>
        <span className="text-xs text-gray-400">{review.review_date}</span>
      </div>
      {review.review_title && (
        <p className="font-semibold text-sm text-gray-800 mb-1">{review.review_title}</p>
      )}
      <p className="text-sm text-gray-600 leading-relaxed line-clamp-4">{review.review_comment}</p>
      {review.verified_purchase && (
        <span className="inline-flex items-center gap-1 text-xs text-orange-600 mt-2">
          <FiCheck size={11} /> Verified Purchase
        </span>
      )}
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const { selectedProduct: product, loading, error } = useSelector((s) => s.products);
  const { user }  = useSelector((s) => s.auth);
  const [qty, setQty]                 = useState(1);
  const [activeImg, setActiveImg]     = useState(0);
  const [reviews, setReviews]         = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [activeTab, setActiveTab]     = useState('details');

  useEffect(() => {
    dispatch(fetchProductById(id));
    return () => dispatch(clearSelectedProduct());
  }, [dispatch, id]);

  useEffect(() => {
    if (product?.source === 'api' && product?.apiId) {
      setReviewsLoading(true);
      API.get(`/products/${product.apiId}/reviews`)
        .then((r) => setReviews(r.data.data || []))
        .catch(() => setReviews([]))
        .finally(() => setReviewsLoading(false));
    }
  }, [product]);

  if (loading) return (
    <div className="max-w-7xl mx-auto px-4 py-10 animate-pulse">
      <div className="grid md:grid-cols-2 gap-10">
        <div className="skeleton aspect-square rounded-2xl" />
        <div className="space-y-4">
          <div className="skeleton h-4 w-24 rounded" />
          <div className="skeleton h-10 w-full rounded" />
          <div className="skeleton h-4 w-full rounded" />
          <div className="skeleton h-4 w-3/4 rounded" />
          <div className="skeleton h-12 w-40 rounded-full mt-4" />
        </div>
      </div>
    </div>
  );

  if (error || !product) return (
    <div className="text-center py-20">
      <p className="text-5xl mb-4">😕</p>
      <h2 className="font-display text-2xl font-bold text-gray-700 mb-2">Product not found</h2>
      <button onClick={() => navigate('/')}
        className="mt-4 text-primary-500 hover:underline flex items-center gap-1 mx-auto">
        <FiArrowLeft size={14} /> Back to Shop
      </button>
    </div>
  );

  const images  = product.images?.length > 0
    ? product.images
    : [{ url: 'https://via.placeholder.com/600x600?text=No+Image', alt: product.name }];

  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = () => {
    const item = {
      productId: String(product._id),
      name:      product.name,
      price:     product.price,
      image:     images[0]?.url,
      quantity:  qty,
      source:    product.source || 'api',
    };
    if (user) dispatch(addToCart(item));
    else      dispatch(addLocalItem(item));
    toast.success(`${qty} item(s) added to cart!`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <button onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-500 mb-6 transition">
        <FiArrowLeft size={14} /> Back to results
      </button>

      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">

        {/* Images */}
        <div>
          <div className="relative bg-white rounded-2xl overflow-hidden aspect-square shadow-sm border border-gray-100 mb-3">
            <img src={images[activeImg]?.url} alt={images[activeImg]?.alt || product.name}
              className="w-full h-full object-contain p-4 transition-all duration-300"
              onError={(e) => { e.target.src = 'https://via.placeholder.com/600x600?text=No+Image'; }} />
            <div className="absolute top-3 left-3 flex flex-col gap-1">
              {discount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">-{discount}% OFF</span>
              )}
              {product.badge && (
                <span className="bg-amber-400 text-amber-900 text-xs font-bold px-2 py-1 rounded-full">{product.badge}</span>
              )}
              {product.isPrime && (
                <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded-full">✦ Prime</span>
              )}
            </div>
          </div>

          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImg(i)}
                  className={`flex-shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 bg-white transition ${
                    activeImg === i ? 'border-primary-500 shadow-md' : 'border-gray-200 hover:border-gray-400'
                  }`}>
                  <img src={img.url} alt="" className="w-full h-full object-contain p-1"
                    onError={(e) => { e.target.src = 'https://via.placeholder.com/64x64'; }} />
                </button>
              ))}
            </div>
          )}

          {product.url && (
            <a href={product.url} target="_blank" rel="noopener noreferrer"
              className="mt-4 flex items-center justify-center gap-2 text-sm text-blue-600 hover:underline bg-blue-50 rounded-xl p-3 border border-blue-100">
              <FiExternalLink size={14} /> View original listing on Amazon
            </a>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          {product.brand && (
            <p className="text-primary-500 font-semibold uppercase tracking-widest text-sm mb-2">{product.brand}</p>
          )}
          <h1 className="font-display text-2xl md:text-3xl font-bold text-gray-900 leading-tight mb-3">
            {product.name}
          </h1>

          {product.ratings > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <StarRating rating={product.ratings} />
              <span className="text-sm font-bold text-gray-700">{Number(product.ratings).toFixed(1)}</span>
              {product.numReviews > 0 && (
                <button onClick={() => setActiveTab('reviews')}
                  className="text-sm text-blue-600 hover:underline">
                  {product.numReviews.toLocaleString()} ratings
                </button>
              )}
            </div>
          )}

          {/* Price block */}
          <div className="bg-gray-50 rounded-2xl p-5 mb-5">
            <div className="flex items-baseline gap-3 mb-2">
              <span className="text-4xl font-bold text-gray-900">₹{product.price?.toLocaleString()}</span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-lg text-gray-400 line-through">₹{product.originalPrice?.toLocaleString()}</span>
                  <span className="bg-green-100 text-green-700 text-sm font-semibold px-2 py-0.5 rounded-lg">
                    Save ₹{(product.originalPrice - product.price).toLocaleString()}
                  </span>
                </>
              )}
            </div>
            {product.isPrime && <p className="text-blue-600 text-sm font-medium">✦ Prime eligible</p>}
            {product.delivery && (
              <p className="text-green-700 text-sm mt-1 flex items-center gap-1">
                <FiTruck size={13} /> {product.delivery}
              </p>
            )}
          </div>

          <p className="text-gray-600 leading-relaxed mb-5 text-sm">{product.description}</p>

          <div className="flex items-center gap-4 mb-4">
            <label className="text-sm font-medium text-gray-700">Qty:</label>
            <div className="flex items-center border-2 border-gray-200 rounded-full overflow-hidden">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 font-bold text-lg transition">−</button>
              <span className="px-4 py-2 font-semibold text-gray-800 min-w-[2.5rem] text-center">{qty}</span>
              <button onClick={() => setQty((q) => q + 1)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 font-bold text-lg transition">+</button>
            </div>
          </div>

          <div className="flex gap-3 mb-6">
            <button onClick={handleAddToCart}
              className="flex-1 flex items-center justify-center gap-2 bg-primary-500 hover:bg-primary-600 text-white py-3.5 rounded-full font-semibold transition-all hover:shadow-lg hover:shadow-primary-500/30 active:scale-95">
              <FiShoppingCart size={18} /> Add to Cart
            </button>
            <button onClick={() => { handleAddToCart(); navigate('/cart'); }}
              className="flex-1 border-2 border-dark hover:bg-dark hover:text-white text-dark py-3.5 rounded-full font-semibold transition-all">
              Buy Now
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 pt-4 border-t border-gray-100">
            {[
              { icon: FiTruck,      label: 'Fast Delivery', sub: 'Pan India' },
              { icon: FiShield,     label: 'Authentic',     sub: 'Amazon verified' },
              { icon: FiRefreshCw,  label: 'Easy Return',   sub: '30-day policy' },
            ].map(({ icon: Icon, label, sub }) => (
              <div key={label} className="text-center p-3 bg-gray-50 rounded-xl">
                <Icon size={18} className="mx-auto text-primary-500 mb-1" />
                <p className="text-xs font-semibold text-gray-700">{label}</p>
                <p className="text-xs text-gray-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <div className="flex border-b border-gray-200 mb-6">
          {['details', 'reviews'].map((tab) => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 text-sm font-semibold capitalize transition border-b-2 -mb-px ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {tab === 'reviews'
                ? `Customer Reviews${reviews.length ? ` (${reviews.length})` : ''}`
                : 'Product Details'}
            </button>
          ))}
        </div>

        {activeTab === 'details' && (
          <div className="bg-white rounded-2xl p-6 shadow-sm animate-fade-in">
            <h3 className="font-display text-xl font-bold text-gray-800 mb-4">About This Product</h3>
            <p className="text-gray-600 leading-relaxed mb-5">{product.description}</p>
            <div className="grid sm:grid-cols-2 gap-3 text-sm">
              {[
                { label: 'Category', value: product.category },
                { label: 'Brand',    value: product.brand || '—' },
                { label: 'Rating',   value: product.ratings ? `${Number(product.ratings).toFixed(1)} / 5` : '—' },
                { label: 'Reviews',  value: product.numReviews?.toLocaleString() || '—' },
                { label: 'Source',   value: product.source === 'api' ? 'Amazon (via RapidAPI)' : 'SoleLuxe Exclusive' },
                ...(product.apiId ? [{ label: 'ASIN', value: product.apiId }] : []),
              ].map(({ label, value }) => (
                <div key={label} className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-3">
                  <span className="text-gray-500 font-medium w-24 flex-shrink-0">{label}</span>
                  <span className="text-gray-800 capitalize font-semibold">{value}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <div className="animate-fade-in">
            {product.ratings > 0 && (
              <div className="bg-white rounded-2xl p-6 shadow-sm mb-6 flex flex-col sm:flex-row items-start sm:items-center gap-8">
                <div className="text-center">
                  <p className="text-6xl font-bold text-gray-900">{Number(product.ratings).toFixed(1)}</p>
                  <StarRating rating={product.ratings} size={22} />
                  <p className="text-sm text-gray-500 mt-1">{product.numReviews?.toLocaleString()} global ratings</p>
                </div>
                <div className="flex-1 space-y-1.5 max-w-xs w-full">
                  {[5, 4, 3, 2, 1].map((star) => (
                    <div key={star} className="flex items-center gap-2 text-xs">
                      <span className="w-4 text-right text-gray-500">{star}</span>
                      <span className="text-yellow-400">★</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div className="bg-yellow-400 h-2 rounded-full transition-all"
                          style={{ width: `${star === Math.round(product.ratings) ? 65 : star > product.ratings ? 8 : 25}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {reviewsLoading ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {[1,2,3,4].map(i => <div key={i} className="skeleton h-32 rounded-xl" />)}
              </div>
            ) : reviews.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {reviews.map((r, i) => <ReviewCard key={i} review={r} />)}
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-2xl shadow-sm">
                <p className="text-4xl mb-3">💬</p>
                <p className="text-gray-500 mb-3">No review data loaded. Read on Amazon for full details.</p>
                {product.url && (
                  <a href={product.url} target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline">
                    <FiExternalLink size={13} /> Read reviews on Amazon
                  </a>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
