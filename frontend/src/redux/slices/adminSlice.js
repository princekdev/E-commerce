import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import API from '../../utils/api';

export const fetchDashboardStats = createAsyncThunk('admin/stats', async (_, { rejectWithValue }) => {
  try { const r = await API.get('/admin/stats'); return r.data.data; }
  catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const fetchAdminProducts = createAsyncThunk('admin/products', async (_, { rejectWithValue }) => {
  try { const r = await API.get('/admin/products'); return r.data.data; }
  catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const createProduct = createAsyncThunk('admin/createProduct', async (data, { rejectWithValue }) => {
  try { const r = await API.post('/admin/product', data); return r.data.data; }
  catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const updateProduct = createAsyncThunk('admin/updateProduct', async ({ id, data }, { rejectWithValue }) => {
  try { const r = await API.put(`/admin/product/${id}`, data); return r.data.data; }
  catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const deleteProduct = createAsyncThunk('admin/deleteProduct', async (id, { rejectWithValue }) => {
  try { await API.delete(`/admin/product/${id}`); return id; }
  catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const fetchAdminOrders = createAsyncThunk('admin/orders', async (_, { rejectWithValue }) => {
  try { const r = await API.get('/admin/orders'); return r.data.data; }
  catch (e) { return rejectWithValue(e.response?.data?.message); }
});

export const updateOrderStatus = createAsyncThunk('admin/updateOrderStatus', async ({ id, status }, { rejectWithValue }) => {
  try { const r = await API.put(`/admin/orders/${id}`, { status }); return r.data.data; }
  catch (e) { return rejectWithValue(e.response?.data?.message); }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: { stats: null, products: [], orders: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboardStats.fulfilled, (s, a) => { s.stats = a.payload; })
      .addCase(fetchAdminProducts.pending, (s) => { s.loading = true; })
      .addCase(fetchAdminProducts.fulfilled, (s, a) => { s.loading = false; s.products = a.payload; })
      .addCase(createProduct.fulfilled, (s, a) => { s.products.unshift(a.payload); })
      .addCase(updateProduct.fulfilled, (s, a) => {
        const idx = s.products.findIndex(p => p._id === a.payload._id);
        if (idx >= 0) s.products[idx] = a.payload;
      })
      .addCase(deleteProduct.fulfilled, (s, a) => { s.products = s.products.filter(p => p._id !== a.payload); })
      .addCase(fetchAdminOrders.pending, (s) => { s.loading = true; })
      .addCase(fetchAdminOrders.fulfilled, (s, a) => { s.loading = false; s.orders = a.payload; })
      .addCase(updateOrderStatus.fulfilled, (s, a) => {
        const idx = s.orders.findIndex(o => o._id === a.payload._id);
        if (idx >= 0) s.orders[idx] = a.payload;
      });
  },
});

export default adminSlice.reducer;
