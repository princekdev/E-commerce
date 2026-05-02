import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminOrders, updateOrderStatus } from '../../redux/slices/adminSlice';
import { Link } from 'react-router-dom';
import { FiArrowLeft, FiChevronDown } from 'react-icons/fi';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['placed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_COLORS = {
  placed:     'bg-blue-100 text-blue-700',
  processing: 'bg-yellow-100 text-yellow-700',
  shipped:    'bg-purple-100 text-purple-700',
  delivered:  'bg-green-100 text-green-700',
  cancelled:  'bg-red-100 text-red-600',
};

export default function AdminOrders() {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((s) => s.admin);
  const [filter, setFilter] = useState('all');

  useEffect(() => { dispatch(fetchAdminOrders()); }, [dispatch]);

  const handleStatusChange = async (orderId, status) => {
    try {
      await dispatch(updateOrderStatus({ id: orderId, status })).unwrap();
      toast.success(`Order status updated to ${status}`);
    } catch {
      toast.error('Failed to update status');
    }
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="text-gray-500 hover:text-primary-500 transition">
            <FiArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">All Orders</h1>
            <p className="text-gray-500 text-sm">{filtered.length} orders</p>
          </div>
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex gap-2 flex-wrap mb-6">
        {['all', ...STATUS_OPTIONS].map((s) => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition ${
              filter === s ? 'bg-dark text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-gray-400'
            }`}>
            {s}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Order ID', 'Customer', 'Items', 'Total', 'Payment', 'Status', 'Date'].map(h => (
                  <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">Loading orders...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-gray-400">No orders in this category</td></tr>
              ) : filtered.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50 transition">
                  <td className="px-5 py-4 font-mono text-xs text-gray-500">
                    #{order._id.slice(-8).toUpperCase()}
                  </td>
                  <td className="px-5 py-4">
                    <p className="font-medium text-gray-800 text-sm">{order.userId?.name || 'N/A'}</p>
                    <p className="text-xs text-gray-400">{order.userId?.email}</p>
                  </td>
                  <td className="px-5 py-4 text-gray-600 text-xs">
                    <div className="flex items-center gap-1">
                      {order.items?.slice(0, 2).map((item, i) => (
                        <img key={i} src={item.image || 'https://via.placeholder.com/32x32?text=Shoe'}
                          alt={item.name}
                          className="w-8 h-8 object-cover rounded-lg"
                          onError={(e) => { e.target.src = 'https://via.placeholder.com/32x32?text=Shoe'; }}
                        />
                      ))}
                      {order.items?.length > 2 && (
                        <span className="text-xs text-gray-400 ml-1">+{order.items.length - 2}</span>
                      )}
                    </div>
                    <span className="text-xs text-gray-400 mt-1 block">{order.items?.length} item(s)</span>
                  </td>
                  <td className="px-5 py-4 font-semibold text-gray-900 whitespace-nowrap">
                    ₹{order.totalPrice?.toLocaleString()}
                  </td>
                  <td className="px-5 py-4">
                    <span className="text-xs text-gray-600">{order.paymentMethod}</span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="relative">
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order._id, e.target.value)}
                        className={`appearance-none pl-3 pr-7 py-1.5 rounded-full text-xs font-semibold capitalize cursor-pointer border-0 focus:outline-none focus:ring-2 focus:ring-primary-400 ${STATUS_COLORS[order.status]}`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s} className="bg-white text-gray-800">{s}</option>
                        ))}
                      </select>
                      <FiChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </td>
                  <td className="px-5 py-4 text-gray-400 text-xs whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
