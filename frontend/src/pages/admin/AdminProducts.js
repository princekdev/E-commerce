import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdminProducts, createProduct, updateProduct, deleteProduct } from '../../redux/slices/adminSlice';
import { FiPlus, FiEdit2, FiTrash2, FiX, FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const EMPTY_FORM = { name: '', description: '', price: '', originalPrice: '', category: 'female', brand: '', stock: '', images: '' };

export default function AdminProducts() {
  const dispatch = useDispatch();
  const { products, loading } = useSelector((s) => s.admin);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  useEffect(() => { dispatch(fetchAdminProducts()); }, [dispatch]);

  const openCreate = () => { setEditItem(null); setForm(EMPTY_FORM); setModal(true); };
  const openEdit = (p) => {
    setEditItem(p);
    setForm({
      name: p.name, description: p.description, price: p.price,
      originalPrice: p.originalPrice || '', category: p.category,
      brand: p.brand || '', stock: p.stock || '',
      images: p.images?.map(i => i.url).join('\n') || '',
    });
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: parseFloat(form.price),
      originalPrice: parseFloat(form.originalPrice) || 0,
      stock: parseInt(form.stock) || 0,
      images: form.images.split('\n').filter(Boolean).map(url => ({ url: url.trim(), alt: form.name })),
    };
    try {
      if (editItem) {
        await dispatch(updateProduct({ id: editItem._id, data: payload })).unwrap();
        toast.success('Product updated!');
      } else {
        await dispatch(createProduct(payload)).unwrap();
        toast.success('Product created!');
      }
      setModal(false);
    } catch (err) {
      toast.error(err || 'Operation failed');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    try {
      await dispatch(deleteProduct(id)).unwrap();
      toast.success('Product deleted');
    } catch (err) {
      toast.error('Delete failed');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link to="/admin" className="text-gray-500 hover:text-primary-500 transition">
            <FiArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Products</h1>
            <p className="text-gray-500 text-sm">{products.length} total products</p>
          </div>
        </div>
        <button onClick={openCreate}
          className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition">
          <FiPlus size={16} /> Add Product
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {['Product', 'Category', 'Price', 'Stock', 'Actions'].map(h => (
                  <th key={h} className="px-6 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">Loading...</td></tr>
              ) : products.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-10 text-center text-gray-400">No products yet. Add your first one!</td></tr>
              ) : products.map((p) => (
                <tr key={p._id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={p.images?.[0]?.url || 'https://via.placeholder.com/40x40?text=Shoe'}
                        alt={p.name}
                        className="w-10 h-10 object-cover rounded-lg"
                        onError={(e) => { e.target.src = 'https://via.placeholder.com/40x40?text=Shoe'; }}
                      />
                      <div>
                        <p className="font-medium text-gray-800 line-clamp-1 max-w-[200px]">{p.name}</p>
                        <p className="text-xs text-gray-400">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="capitalize bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">{p.category}</span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-gray-900">₹{p.price?.toLocaleString()}</td>
                  <td className="px-6 py-4 text-gray-600">{p.stock ?? '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(p)}
                        className="p-2 text-blue-500 hover:bg-blue-50 rounded-lg transition">
                        <FiEdit2 size={15} />
                      </button>
                      <button onClick={() => handleDelete(p._id, p.name)}
                        className="p-2 text-red-400 hover:bg-red-50 rounded-lg transition">
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={(e) => e.target === e.currentTarget && setModal(false)}>
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto animate-slide-up">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="font-display text-xl font-bold">{editItem ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition"><FiX /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {[
                { label: 'Product Name *', name: 'name', type: 'text', required: true },
                { label: 'Brand', name: 'brand', type: 'text' },
                { label: 'Price (₹) *', name: 'price', type: 'number', required: true },
                { label: 'Original Price (₹)', name: 'originalPrice', type: 'number' },
                { label: 'Stock', name: 'stock', type: 'number' },
              ].map(({ label, name, type, required }) => (
                <div key={name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                  <input type={type} required={required} value={form[name]}
                    onChange={(e) => setForm({ ...form, [name]: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition"
                  />
                </div>
              ))}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400">
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="kids">Kids</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description *</label>
                <textarea required rows={3} value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image URLs (one per line)</label>
                <textarea rows={3} value={form.images}
                  onChange={(e) => setForm({ ...form, images: e.target.value })}
                  placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none font-mono"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setModal(false)}
                  className="flex-1 border-2 border-gray-200 text-gray-700 py-2.5 rounded-xl font-semibold hover:border-gray-300 transition">
                  Cancel
                </button>
                <button type="submit"
                  className="flex-1 bg-primary-500 hover:bg-primary-600 text-white py-2.5 rounded-xl font-semibold transition">
                  {editItem ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
