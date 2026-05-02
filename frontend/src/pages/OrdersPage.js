import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMyOrders } from '../redux/slices/orderSlice';
import { OrderSkeleton } from '../components/common/Skeleton';
import { FiPackage, FiClock, FiTruck, FiCheckCircle, FiXCircle } from 'react-icons/fi';

const STATUS_CONFIG = {
  placed:     { label: 'Order Placed',  color: 'bg-blue-100 text-blue-700',    icon: FiClock },
  processing: { label: 'Processing',   color: 'bg-yellow-100 text-yellow-700', icon: FiClock },
  shipped:    { label: 'Shipped',       color: 'bg-purple-100 text-purple-700', icon: FiTruck },
  delivered:  { label: 'Delivered',     color: 'bg-green-100 text-green-700',  icon: FiCheckCircle },
  cancelled:  { label: 'Cancelled',     color: 'bg-red-100 text-red-600',      icon: FiXCircle },
};

export default function OrdersPage() {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((s) => s.orders);

  useEffect(() => { dispatch(fetchMyOrders()); }, [dispatch]);

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-4">
      {[1,2,3].map(i => <OrderSkeleton key={i} />)}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-bold text-gray-900 mb-8 flex items-center gap-3">
        <FiPackage className="text-primary-500" /> My Orders
      </h1>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl shadow-sm">
          <FiPackage size={60} className="mx-auto text-gray-300 mb-4" />
          <h3 className="font-display text-2xl font-bold text-gray-600 mb-2">No orders yet</h3>
          <p className="text-gray-500 mb-6">Start shopping to see your orders here.</p>
          <Link to="/" className="bg-primary-500 text-white px-8 py-3 rounded-full font-semibold hover:bg-primary-600 transition">
            Shop Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.placed;
            const StatusIcon = cfg.icon;
            return (
              <div key={order._id} className="bg-white rounded-2xl shadow-sm overflow-hidden animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-gray-50">
                  <div>
                    <p className="text-xs text-gray-400 font-mono">#{order._id.slice(-8).toUpperCase()}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${cfg.color}`}>
                      <StatusIcon size={12} /> {cfg.label}
                    </span>
                    <span className="font-bold text-primary-600">₹{order.totalPrice?.toLocaleString()}</span>
                  </div>
                </div>

                {/* Items */}
                <div className="px-6 py-4">
                  <div className="flex gap-3 overflow-x-auto">
                    {order.items.slice(0, 4).map((item, i) => (
                      <div key={i} className="flex-shrink-0 flex items-center gap-3 bg-gray-50 rounded-xl p-3 min-w-[200px]">
                        <img
                          src={item.image || 'https://via.placeholder.com/48x48?text=Shoe'}
                          alt={item.name}
                          className="w-12 h-12 object-cover rounded-lg"
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/48x48?text=Shoe'; }}
                        />
                        <div>
                          <p className="text-sm font-medium text-gray-800 line-clamp-1">{item.name}</p>
                          <p className="text-xs text-gray-500">Qty: {item.quantity} × ₹{item.price?.toLocaleString()}</p>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 4 && (
                      <div className="flex-shrink-0 w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-xs text-gray-500 font-semibold self-center ml-1">
                        +{order.items.length - 4}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between text-sm">
                  <div className="text-gray-500">
                    📦 {order.shippingAddress?.city}, {order.shippingAddress?.state}
                  </div>
                  <div className="flex gap-3 text-xs text-gray-400">
                    <span>Payment: <strong className="text-gray-600">{order.paymentMethod}</strong></span>
                    <span>Items: <strong className="text-gray-600">{order.items.length}</strong></span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
