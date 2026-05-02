import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchCart, updateCartItem, removeFromCart, selectCartItems, selectCartTotal } from '../redux/slices/cartSlice';
import { FiTrash2, FiArrowLeft, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const { loading } = useSelector((s) => s.cart);
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const shipping = subtotal > 999 ? 0 : 49;
  const tax = parseFloat((subtotal * 0.18).toFixed(2));
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (user) dispatch(fetchCart());
  }, [dispatch, user]);

  const handleQtyChange = (productId, qty) => {
    if (user) dispatch(updateCartItem({ productId, quantity: qty }));
  };

  const handleRemove = (productId, name) => {
    if (user) dispatch(removeFromCart(productId));
    toast.success(`${name} removed`);
  };

  if (items.length === 0) return (
    <div className="max-w-4xl mx-auto px-4 py-20 text-center">
      <FiShoppingBag size={64} className="mx-auto text-gray-300 mb-4" />
      <h2 className="font-display text-3xl font-bold text-gray-700 mb-2">Your cart is empty</h2>
      <p className="text-gray-500 mb-8">Looks like you haven't added anything yet.</p>
      <Link to="/" className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-full font-semibold transition-all inline-block">
        Start Shopping
      </Link>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary-500 mb-6 transition">
        <FiArrowLeft size={14} /> Continue Shopping
      </button>

      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">
        Shopping Cart <span className="text-gray-400 text-xl font-normal">({items.length} items)</span>
      </h1>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={item.productId} className="bg-white rounded-2xl p-4 shadow-sm flex gap-4 animate-fade-in">
              <Link to={`/product/${item.productId}`} className="flex-shrink-0">
                <img
                  src={item.image || 'https://via.placeholder.com/100x100?text=Shoe'}
                  alt={item.name}
                  className="w-24 h-24 object-cover rounded-xl"
                  onError={(e) => { e.target.src = 'https://via.placeholder.com/100x100?text=Shoe'; }}
                />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.productId}`}>
                  <h3 className="font-medium text-gray-800 text-sm line-clamp-2 hover:text-primary-500 transition">{item.name}</h3>
                </Link>
                <p className="text-primary-500 font-bold mt-1">₹{item.price?.toLocaleString()}</p>

                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border border-gray-200 rounded-full overflow-hidden">
                    <button
                      onClick={() => handleQtyChange(item.productId, item.quantity - 1)}
                      disabled={item.quantity <= 1 || loading}
                      className="px-3 py-1 text-gray-600 hover:bg-gray-100 transition disabled:opacity-40 font-bold"
                    >−</button>
                    <span className="px-3 py-1 text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => handleQtyChange(item.productId, item.quantity + 1)}
                      disabled={loading}
                      className="px-3 py-1 text-gray-600 hover:bg-gray-100 transition font-bold"
                    >+</button>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-semibold text-gray-900">₹{(item.price * item.quantity).toLocaleString()}</span>
                    <button
                      onClick={() => handleRemove(item.productId, item.name)}
                      className="text-red-400 hover:text-red-600 transition p-1"
                    >
                      <FiTrash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
            <h2 className="font-display text-xl font-bold text-gray-900 mb-5">Order Summary</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal ({items.length} items)</span>
                <span>₹{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span className={shipping === 0 ? 'text-green-600 font-medium' : ''}>
                  {shipping === 0 ? 'FREE' : `₹${shipping}`}
                </span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>GST (18%)</span>
                <span>₹{tax.toLocaleString()}</span>
              </div>
              {shipping === 0 && (
                <p className="text-xs text-green-600 bg-green-50 p-2 rounded-lg">
                  🎉 You've unlocked free shipping!
                </p>
              )}
              {shipping > 0 && (
                <p className="text-xs text-gray-500 bg-gray-50 p-2 rounded-lg">
                  Add ₹{(999 - subtotal).toLocaleString()} more for free shipping
                </p>
              )}
            </div>

            <div className="border-t border-gray-100 mt-4 pt-4 flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary-600">₹{total.toLocaleString()}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full mt-6 bg-primary-500 hover:bg-primary-600 text-white py-4 rounded-full font-bold text-base transition-all hover:shadow-lg hover:shadow-primary-500/30 active:scale-95"
            >
              Proceed to Checkout →
            </button>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400">
              🔒 Secure & Encrypted Checkout
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
