# 👟 SoleLuxe — Production MERN eCommerce App

A full-stack, production-ready eCommerce application built with the MERN stack, featuring JWT auth, RapidAPI integration, admin panel, and responsive UI.

---

## 🏗️ Project Structure

```
ecommerce/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   ├── controllers/
│   │   ├── auth.controller.js      # Register / Login / Profile
│   │   ├── product.controller.js   # RapidAPI + DB products
│   │   ├── cart.controller.js      # Cart CRUD
│   │   ├── order.controller.js     # Order placement & history
│   │   └── admin.controller.js     # Admin CRUD + Dashboard stats
│   ├── middleware/
│   │   └── auth.middleware.js      # JWT protect + adminOnly
│   ├── models/
│   │   ├── User.model.js
│   │   ├── Product.model.js
│   │   ├── Cart.model.js
│   │   └── Order.model.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── product.routes.js
│   │   ├── cart.routes.js
│   │   ├── order.routes.js
│   │   └── admin.routes.js
│   ├── scripts/
│   │   └── seed.js                 # DB seeder
│   ├── .env.example
│   ├── render.yaml                 # Render deployment
│   └── server.js                   # Entry point
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── common/
    │   │   │   ├── Navbar.js
    │   │   │   ├── Footer.js
    │   │   │   ├── Skeleton.js
    │   │   │   ├── ProtectedRoute.js
    │   │   │   └── AdminRoute.js
    │   │   └── product/
    │   │       └── ProductCard.js
    │   ├── pages/
    │   │   ├── HomePage.js
    │   │   ├── ProductPage.js
    │   │   ├── CartPage.js
    │   │   ├── CheckoutPage.js
    │   │   ├── OrdersPage.js
    │   │   ├── OrderSuccessPage.js
    │   │   ├── LoginPage.js
    │   │   ├── RegisterPage.js
    │   │   ├── NotFoundPage.js
    │   │   └── admin/
    │   │       ├── AdminDashboard.js
    │   │       ├── AdminProducts.js
    │   │       └── AdminOrders.js
    │   ├── redux/
    │   │   ├── store.js
    │   │   └── slices/
    │   │       ├── authSlice.js
    │   │       ├── productSlice.js
    │   │       ├── cartSlice.js
    │   │       ├── orderSlice.js
    │   │       └── adminSlice.js
    │   ├── utils/
    │   │   └── api.js              # Axios instance + interceptors
    │   ├── App.js
    │   └── index.js
    ├── tailwind.config.js
    ├── vercel.json
    └── package.json
```

---

## ⚡ Quick Start (Local Development)

### 1. Clone & Install

```bash
git clone <your-repo>
cd ecommerce

# Install backend deps
cd backend && npm install

# Install frontend deps
cd ../frontend && npm install
```

### 2. Configure Environment Variables

**Backend** — copy `.env.example` to `.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/soleluxe
JWT_SECRET=change_this_to_a_long_random_string
RAPID_API_KEY=your_rapidapi_key_from_rapidapi_com
RAPID_API_HOST=ecommerce-api3.p.rapidapi.com
NODE_ENV=development
```

**Frontend** — copy `.env.example` to `.env`:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Get Your RapidAPI Key

1. Go to [https://rapidapi.com](https://rapidapi.com) and create a free account
2. Search for **"Ecommerce API3"** or browse to `ecommerce-api3.p.rapidapi.com`
3. Subscribe to the free tier
4. Copy your `x-rapidapi-key` from the dashboard
5. Paste it in backend `.env` as `RAPID_API_KEY`

### 4. Seed the Database

```bash
cd backend
node scripts/seed.js
```

This creates:
- Admin user: `admin@soleluxe.com` / `admin123`
- 3 sample products (Nike, Adidas, Skechers)

### 5. Run Both Servers

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev         # Uses nodemon for hot reload
# Runs on http://localhost:5000
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm start
# Runs on http://localhost:3000
```

---

## 🔌 API Reference

### Auth
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register new user | — |
| POST | `/api/auth/login` | Login, returns JWT | — |
| GET | `/api/auth/me` | Get current user | ✅ |

### Products
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/products` | List products (RapidAPI + DB) | — |
| GET | `/api/products/:id` | Single product | — |

**Query params for GET /api/products:**
- `category` — `all`, `female`, `male`, `kids`
- `search` — text search
- `page`, `limit` — pagination

### Cart
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/cart` | Get user cart | ✅ |
| POST | `/api/cart` | Add item | ✅ |
| PUT | `/api/cart/:productId` | Update qty | ✅ |
| DELETE | `/api/cart/:productId` | Remove item | ✅ |
| DELETE | `/api/cart/clear` | Clear cart | ✅ |

### Orders
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/orders` | Place order | ✅ |
| GET | `/api/orders` | My order history | ✅ |
| GET | `/api/orders/:id` | Single order | ✅ |

### Admin (requires `isAdmin: true`)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/products` | All DB products |
| POST | `/api/admin/product` | Create product |
| PUT | `/api/admin/product/:id` | Update product |
| DELETE | `/api/admin/product/:id` | Delete product |
| GET | `/api/admin/orders` | All orders |
| PUT | `/api/admin/orders/:id` | Update order status |

---

## 🚀 Deployment

### Backend → Render

1. Push your code to GitHub
2. Go to [render.com](https://render.com) → **New Web Service**
3. Connect your GitHub repo, set **Root Directory** to `backend`
4. **Build command:** `npm install`
5. **Start command:** `node server.js`
6. Add Environment Variables in Render dashboard:
   - `MONGO_URI` — your MongoDB Atlas URI
   - `JWT_SECRET` — a long random secret
   - `RAPID_API_KEY` — your RapidAPI key
   - `NODE_ENV` — `production`
   - `RAPID_API_HOST` — `ecommerce-api3.p.rapidapi.com`
7. Deploy! Note your backend URL (e.g. `https://soleluxe-api.onrender.com`)

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → **Import Project**
2. Connect GitHub repo, set **Root Directory** to `frontend`
3. Add Environment Variable:
   - `REACT_APP_API_URL` = `https://soleluxe-api.onrender.com/api`
4. Deploy!

### Database → MongoDB Atlas

1. Create free account at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create a free M0 cluster
3. Create a database user
4. Whitelist IP: `0.0.0.0/0` (for Render)
5. Get connection string: `mongodb+srv://user:pass@cluster.../soleluxe`

---

## 🔐 Security Notes

- ✅ RapidAPI key is **never exposed to frontend** — all calls go through backend
- ✅ Passwords hashed with bcrypt (12 salt rounds)
- ✅ JWT tokens expire in 30 days
- ✅ Admin routes protected by `isAdmin` middleware
- ✅ CORS restricted to allowed origins in production
- ✅ All secrets stored in `.env` (never committed to git)

---

## 🛠️ Tech Stack Summary

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 + Hooks |
| State Management | Redux Toolkit |
| Routing | React Router v6 |
| Styling | Tailwind CSS |
| HTTP Client | Axios (with interceptors) |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Authentication | JWT + bcryptjs |
| API Integration | RapidAPI (female footwear) |
| Notifications | react-hot-toast |
| Icons | react-icons |

---

## 💡 Extending the App

### Add Razorpay Payment
```bash
npm install razorpay   # backend
```
1. Create `/api/payment/create-order` endpoint
2. On success, call `/api/payment/verify-signature`
3. Update order `paymentStatus` to `paid`

### Add Product Reviews
```js
// Add to Product model:
reviews: [{ userId, rating, comment, createdAt }]
```

### Add Wishlist
Follow same pattern as Cart model but with `userId` + `productIds[]`.

---

## 📝 License

MIT — Free for personal and commercial use.
