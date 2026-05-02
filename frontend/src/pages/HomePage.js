import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { fetchProducts, setCategory } from '../redux/slices/productSlice';
import ProductCard from '../components/product/ProductCard';
import { ProductSkeletonGrid } from '../components/common/Skeleton';
import { FiChevronRight, FiRefreshCw } from 'react-icons/fi';

const CATEGORIES = [
  { label: 'All', value: 'all', emoji: '👟' },
  { label: 'Female', value: 'female', emoji: '👠' },
  { label: 'Male', value: 'male', emoji: '👞' },
  { label: 'Kids', value: 'kids', emoji: '👶' },
];

const BANNER_SLIDES = [
  {
    title: 'Step Into Luxury',
    subtitle: 'Premium female footwear curated for the modern woman',
    cta: 'Shop Now',
    bg: 'from-slate-900 via-primary-900 to-slate-900',
    accent: 'text-primary-400',
  },
  {
    title: 'New Arrivals',
    subtitle: 'Fresh styles dropping every week — be the first to own them',
    cta: 'Explore',
    bg: 'from-zinc-900 via-stone-800 to-zinc-900',
    accent: 'text-amber-400',
  },
];

export default function HomePage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  const { items, loading, error, category } = useSelector((s) => s.products);
  const [slide, setSlide] = useState(0);
  const [page, setPage] = useState(1);

  const searchQuery = searchParams.get('search') || '';
  const urlCategory = searchParams.get('category') || 'all';

  useEffect(() => {
    dispatch(setCategory(urlCategory));
  }, [urlCategory, dispatch]);

  useEffect(() => {
    dispatch(fetchProducts({
      category: category === 'all' ? '' : category,
      search: searchQuery,
      page,
      limit: 20,
    }));
  }, [dispatch, category, searchQuery, page]);

  // Banner auto-rotate
  useEffect(() => {
    const timer = setInterval(() => setSlide((s) => (s + 1) % BANNER_SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = BANNER_SLIDES[slide];

  return (
    <div>
      {/* ── Hero Banner ─────────────────────────────────────────── */}
      <section className={`relative bg-gradient-to-r ${currentSlide.bg} text-white overflow-hidden transition-all duration-700`}>
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-20 w-48 h-48 bg-primary-400 rounded-full blur-2xl" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl animate-slide-up">
            <p className={`text-sm font-semibold uppercase tracking-widest ${currentSlide.accent} mb-3`}>
              ✦ Exclusive Collection 2025
            </p>
            <h1 className="font-display text-5xl md:text-7xl font-bold leading-tight mb-4">
              {currentSlide.title}
            </h1>
            <p className="text-white/70 text-lg mb-8 leading-relaxed">
              {currentSlide.subtitle}
            </p>
            <div className="flex gap-4 flex-wrap">
              <button
                onClick={() => dispatch(fetchProducts({ category: 'female', page: 1, limit: 20 }))}
                className="flex items-center gap-2 bg-primary-500 hover:bg-primary-600 text-white px-7 py-3 rounded-full font-semibold transition-all hover:shadow-lg hover:shadow-primary-500/30 active:scale-95"
              >
                {currentSlide.cta} <FiChevronRight />
              </button>
              <button className="border border-white/30 hover:border-white text-white px-7 py-3 rounded-full font-semibold transition-all">
                View Lookbook
              </button>
            </div>
          </div>

          {/* Slide dots */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {BANNER_SLIDES.map((_, i) => (
              <button
                key={i}
                onClick={() => setSlide(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === slide ? 'w-6 bg-primary-400' : 'bg-white/30'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Strip ──────────────────────────────────────── */}
      <section className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-gray-100">
            {[
              { icon: '🚚', label: 'Free Delivery', sub: 'Orders over ₹999' },
              { icon: '↩️', label: 'Easy Returns', sub: '30-day returns' },
              { icon: '🔒', label: 'Secure Payment', sub: '100% safe checkout' },
              { icon: '⭐', label: 'Top Rated', sub: '50,000+ happy customers' },
            ].map((f) => (
              <div key={f.label} className="flex items-center gap-3 px-6 py-4">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-gray-800">{f.label}</p>
                  <p className="text-xs text-gray-500">{f.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Main Content ────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

        {/* Category Filter Pills */}
        <div className="flex items-center gap-3 overflow-x-auto pb-3 mb-8 scrollbar-hide">
          <span className="text-sm font-semibold text-gray-500 whitespace-nowrap">Filter:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => { dispatch(setCategory(cat.value)); setPage(1); }}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                category === cat.value
                  ? 'bg-dark text-white shadow-lg scale-105'
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-primary-300 hover:text-primary-600'
              }`}
            >
              <span>{cat.emoji}</span> {cat.label}
            </button>
          ))}
        </div>

        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display text-3xl font-bold text-gray-900">
              {searchQuery ? `Results for "${searchQuery}"` : category === 'all' ? 'All Products' : `${CATEGORIES.find(c => c.value === category)?.label} Collection`}
            </h2>
            {!loading && (
              <p className="text-gray-500 text-sm mt-1">{items.length} products found</p>
            )}
          </div>
          {error && (
            <button
              onClick={() => dispatch(fetchProducts({ category, page, limit: 20 }))}
              className="flex items-center gap-2 text-sm text-primary-500 hover:text-primary-700"
            >
              <FiRefreshCw size={14} /> Retry
            </button>
          )}
        </div>

        {/* Error State */}
        {error && !loading && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-5 mb-6 text-sm text-red-700">
            ⚠️ {error} — Showing available products.
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <ProductSkeletonGrid count={8} />
        ) : items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-6xl mb-4">👟</p>
            <h3 className="font-display text-2xl font-bold text-gray-700 mb-2">No products found</h3>
            <p className="text-gray-500">Try a different category or search term.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 animate-fade-in">
            {items.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        {/* Load More */}
        {!loading && items.length > 0 && items.length >= 20 && (
          <div className="text-center mt-10">
            <button
              onClick={() => setPage((p) => p + 1)}
              className="px-10 py-3 bg-white border-2 border-dark text-dark hover:bg-dark hover:text-white font-semibold rounded-full transition-all"
            >
              Load More
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
