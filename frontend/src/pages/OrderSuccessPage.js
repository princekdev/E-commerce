// ── OrderSuccessPage ──────────────────────────────────────────────────────────
import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderById } from '../redux/slices/orderSlice';
import { clearPlacedOrder } from '../redux/slices/orderSlice';
import { FiCheckCircle, FiPackage } from 'react-icons/fi';

export function OrderSuccessPage() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { selectedOrder: order } = useSelector((s) => s.orders);

  useEffect(() => {
    dispatch(fetchOrderById(id));
    dispatch(clearPlacedOrder());
  }, [dispatch, id]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center animate-fade-in">
      <div className="bg-white rounded-3xl p-10 shadow-md">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <FiCheckCircle size={40} className="text-green-500" />
        </div>
        <h1 className="font-display text-4xl font-bold text-gray-900 mb-2">Order Placed!</h1>
        <p className="text-gray-500 mb-6">Thank you for your purchase. We'll send updates to your account.</p>

        {order && (
          <div className="bg-gray-50 rounded-2xl p-5 text-left mb-6 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Order ID</span>
              <span className="font-mono font-medium text-xs">{order._id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Items</span>
              <span>{order.items?.length} item(s)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Total Paid</span>
              <span className="font-bold text-primary-600">₹{order.totalPrice?.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Payment</span>
              <span>{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Status</span>
              <span className="bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full text-xs font-semibold capitalize">{order.status}</span>
            </div>
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <Link to="/orders" className="flex items-center gap-2 bg-dark text-white px-6 py-3 rounded-full font-semibold hover:bg-gray-800 transition">
            <FiPackage size={16} /> My Orders
          </Link>
          <Link to="/" className="flex items-center gap-2 border-2 border-gray-200 text-gray-700 px-6 py-3 rounded-full font-semibold hover:border-primary-400 hover:text-primary-500 transition">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccessPage;
