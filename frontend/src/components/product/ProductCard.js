import React from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart, addLocalItem } from '../../redux/slices/cartSlice';
import { FiShoppingCart } from 'react-icons/fi';
import toast from 'react-hot-toast';

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span key={s} className={`text-xs ${s <= Math.round(rating) ? 'text-yellow-400' : 'text-gray-300'}`}>★</span>
      ))}
    </div>
  );
}

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const { user } = useSelector((s) => s.auth);

  const image = product.images?.[0]?.url || product.image || 'https://via.placeholder.com/300x300?text=No+Image';
  const discount = product.originalPrice > product.price
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const item = {
      productId: String(product._id),
      name:      product.name,
      price:     product.price,
      image,
      quantity:  1,
      source:    product.source || 'api',
    };
    if (user) dispatch(addToCart(item));
    else      dispatch(addLocalItem(item));
    toast.success('Added to cart!');
  };

  return (
    <Link to={`/product/${product._id}`} className="group block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full flex flex-col">

        {/* Image */}
        <div className="relative overflow-hidden bg-gray-50 aspect-square flex-shrink-0">
          <img src={image} alt={product.name}
            className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500"
            onError={(e) => { e.target.src = 'https://via.placeholder.com/300x300?text=No+Image'; }} />

          {/* Overlay badges */}
          <div className="absolute top-2 left-2 flex flex-col gap-1">
            {discount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                -{discount}%
              </span>
            )}
            {product.badge && (
              <span className="bg-amber-400 text-amber-900 text-xs font-bold px-2 py-0.5 rounded-full truncate max-w-[90px]">
                {product.badge}
              </span>
            )}
          </div>

          {/* Prime badge top-right */}
          {product.isPrime && (
            <div className="absolute top-2 right-2">
              <span className="bg-blue-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                ✦ Prime
              </span>
            </div>
          )}

          {/* DB exclusive badge */}
          {product.source === 'db' && (
            <div className="absolute top-2 right-2">
              <span className="bg-dark text-white text-xs font-bold px-2 py-0.5 rounded-full">
                Exclusive
              </span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="p-4 flex flex-col flex-1">
          {product.brand && (
            <p className="text-xs text-primary-500 font-semibold uppercase tracking-wide mb-1">{product.brand}</p>
          )}

          <h3 className="text-sm font-medium text-gray-800 line-clamp-2 leading-snug mb-2 flex-1">
            {product.name}
          </h3>

          {/* Rating */}
          {product.ratings > 0 && (
            <div className="flex items-center gap-1.5 mb-2">
              <StarRating rating={product.ratings} />
              <span className="text-xs font-semibold text-gray-600">{Number(product.ratings).toFixed(1)}</span>
              {product.numReviews > 0 && (
                <span className="text-xs text-gray-400">({product.numReviews.toLocaleString()})</span>
              )}
            </div>
          )}

          {/* Delivery */}
          {product.delivery && (
            <p className="text-xs text-green-600 mb-2 truncate">🚚 {product.delivery}</p>
          )}

          {/* Price + Cart */}
          <div className="flex items-center justify-between mt-auto pt-2">
            <div>
              <span className="text-base font-bold text-gray-900">₹{product.price?.toLocaleString()}</span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-gray-400 line-through ml-1">
                  ₹{product.originalPrice?.toLocaleString()}
                </span>
              )}
            </div>
            <button onClick={handleAddToCart}
              className="bg-primary-500 hover:bg-primary-600 text-white p-2 rounded-full shadow transition-all hover:scale-110 active:scale-95"
              title="Add to cart">
              <FiShoppingCart size={15} />
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
