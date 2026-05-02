import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { placeOrder } from '../redux/slices/orderSlice';
import { selectCartItems, selectCartTotal } from '../redux/slices/cartSlice';
import toast from 'react-hot-toast';

const INITIAL_ADDR = { fullName: '', phone: '', street: '', city: '', state: '', pincode: '', country: 'India' };

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const { loading, error, placedOrder } = useSelector((s) => s.orders);
  const [address, setAddress] = useState(INITIAL_ADDR);
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [errors, setErrors] = useState({});

  const shipping = subtotal > 999 ? 0 : 49;
  const tax = parseFloat((subtotal * 0.18).toFixed(2));
  const total = subtotal + shipping + tax;

  useEffect(() => {
    if (placedOrder) {
      navigate(`/order-success/${placedOrder._id}`);
    }
  }, [placedOrder, navigate]);

  useEffect(() => {
    if (items.length === 0) navigate('/cart');
  }, [items, navigate]);

  const validate = () => {
    const e = {};
    if (!address.fullName.trim()) e.fullName = 'Full name required';
    if (!/^\d{10}$/.test(address.phone)) e.phone = 'Enter valid 10-digit phone';
    if (!address.street.trim()) e.street = 'Street address required';
    if (!address.city.trim()) e.city = 'City required';
    if (!address.state.trim()) e.state = 'State required';
    if (!/^\d{6}$/.test(address.pincode)) e.pincode = 'Enter valid 6-digit pincode';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    dispatch(placeOrder({ items, shippingAddress: address, paymentMethod }));
    if (error) toast.error(error);
  };

  const Field = ({ label, name, type = 'text', half }) => (
    <div className={half ? 'col-span-1' : 'col-span-2'}>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        value={address[name]}
        onChange={(e) => setAddress({ ...address, [name]: e.target.value })}
        className={`w-full border rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition ${
          errors[name] ? 'border-red-400 bg-red-50' : 'border-gray-200'
        }`}
      />
      {errors[name] && <p className="text-red-500 text-xs mt-1">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Address + Payment */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-display text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
                📍 Shipping Address
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Full Name *" name="fullName" />
                <Field label="Phone Number *" name="phone" type="tel" />
                <Field label="Street Address *" name="street" />
                <Field label="City *" name="city" half />
                <Field label="State *" name="state" half />
                <Field label="Pincode *" name="pincode" half />
                <Field label="Country" name="country" half />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-2xl p-6 shadow-sm">
              <h2 className="font-display text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">
                💳 Payment Method
              </h2>
              <div className="space-y-3">
                {[
                  { value: 'COD', label: 'Cash on Delivery', sub: 'Pay when your order arrives', icon: '💵' },
                  { value: 'Razorpay', label: 'Razorpay', sub: 'UPI, Cards, Net Banking (coming soon)', icon: '📱', disabled: true },
                  { value: 'Stripe', label: 'Stripe', sub: 'Credit / Debit cards (coming soon)', icon: '💳', disabled: true },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition ${
                      paymentMethod === opt.value
                        ? 'border-primary-400 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    } ${opt.disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={opt.value}
                      checked={paymentMethod === opt.value}
                      onChange={() => !opt.disabled && setPaymentMethod(opt.value)}
                      disabled={opt.disabled}
                      className="accent-primary-500"
                    />
                    <span className="text-xl">{opt.icon}</span>
                    <div>
                      <p className="font-semibold text-sm text-gray-800">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.sub}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Order Summary */}
          <div>
            <div className="bg-white rounded-2xl p-6 shadow-sm sticky top-24">
              <h2 className="font-display text-xl font-bold text-gray-800 mb-5">Order Summary</h2>

              <div className="space-y-3 max-h-48 overflow-y-auto mb-4">
                {items.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 text-sm">
                    <img
                      src={item.image || 'https://via.placeholder.com/48x48?text=Shoe'}
                      alt={item.name}
                      className="w-12 h-12 object-cover rounded-lg"
                      onError={(e) => { e.target.src = 'https://via.placeholder.com/48x48?text=Shoe'; }}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-800 truncate">{item.name}</p>
                      <p className="text-gray-500">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-semibold">₹{(item.price * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{subtotal.toLocaleString()}</span></div>
                <div className="flex justify-between text-gray-600"><span>Shipping</span><span>{shipping === 0 ? <span className="text-green-600">FREE</span> : `₹${shipping}`}</span></div>
                <div className="flex justify-between text-gray-600"><span>GST (18%)</span><span>₹{tax}</span></div>
              </div>
              <div className="border-t mt-3 pt-3 flex justify-between font-bold text-lg">
                <span>Total</span>
                <span className="text-primary-600">₹{total.toLocaleString()}</span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 bg-primary-500 hover:bg-primary-600 disabled:bg-primary-300 text-white py-4 rounded-full font-bold text-base transition-all hover:shadow-lg hover:shadow-primary-500/30 active:scale-95"
              >
                {loading ? '⏳ Placing Order...' : `Place Order — ₹${total.toLocaleString()}`}
              </button>

              {error && <p className="text-red-500 text-sm mt-3 text-center">{error}</p>}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
