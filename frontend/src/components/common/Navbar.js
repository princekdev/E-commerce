import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../../redux/slices/authSlice';
import { selectCartCount } from '../../redux/slices/cartSlice';
import { FiShoppingCart, FiUser, FiMenu, FiX, FiSearch, FiLogOut, FiPackage, FiSettings } from 'react-icons/fi';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((s) => s.auth);
  const cartCount = useSelector(selectCartCount);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [searchVal, setSearchVal] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchVal.trim()) navigate(`/?search=${encodeURIComponent(searchVal.trim())}`);
  };

  const handleLogout = () => {
    dispatch(logout());
    setUserMenuOpen(false);
    navigate('/');
  };

  return (
    <header className="bg-dark text-white sticky top-0 z-50 shadow-lg">
      {/* Top bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <span className="font-display text-2xl font-bold text-primary-400 tracking-tight">
              SOLE<span className="text-white">LUXE</span>
            </span>
          </Link>

          {/* Search - Desktop */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl mx-4">
            <div className="relative w-full">
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search for shoes, brands..."
                className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-full py-2 pl-5 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 transition"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400 hover:text-primary-300">
                <FiSearch size={18} />
              </button>
            </div>
          </form>

          {/* Nav Actions */}
          <div className="flex items-center gap-2">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 hover:text-primary-400 transition">
              <FiShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-semibold animate-fade-in">
                  {cartCount > 99 ? '99+' : cartCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {user ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 bg-white/10 hover:bg-white/20 rounded-full px-3 py-1.5 text-sm transition"
                >
                  <FiUser size={16} />
                  <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-gray-800 rounded-xl shadow-xl overflow-hidden animate-fade-in z-50">
                    {user.isAdmin && (
                      <Link to="/admin" onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-3 hover:bg-primary-50 text-sm border-b">
                        <FiSettings size={14} className="text-primary-500" /> Admin Panel
                      </Link>
                    )}
                    <Link to="/orders" onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-3 hover:bg-primary-50 text-sm">
                      <FiPackage size={14} className="text-primary-500" /> My Orders
                    </Link>
                    <button onClick={handleLogout}
                      className="flex items-center gap-2 w-full px-4 py-3 hover:bg-red-50 text-sm text-red-600">
                      <FiLogOut size={14} /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex gap-2">
                <Link to="/login" className="text-sm px-3 py-1.5 hover:text-primary-400 transition">Login</Link>
                <Link to="/register" className="text-sm px-3 py-1.5 bg-primary-500 hover:bg-primary-600 rounded-full transition">
                  Sign Up
                </Link>
              </div>
            )}

            {/* Mobile menu toggle */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 hover:text-primary-400 transition">
              {menuOpen ? <FiX size={22} /> : <FiMenu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Category Nav */}
      <div className="border-t border-white/10 bg-darker hidden md:block">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex gap-6 text-sm py-2">
            {['All', 'Female', 'Male', 'Kids'].map((cat) => (
              <Link
                key={cat}
                to={`/?category=${cat.toLowerCase()}`}
                className="text-white/70 hover:text-primary-400 transition py-1 border-b-2 border-transparent hover:border-primary-400"
              >
                {cat}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-darker border-t border-white/10 animate-slide-up">
          <form onSubmit={handleSearch} className="px-4 pt-3">
            <div className="relative">
              <input
                type="text"
                value={searchVal}
                onChange={(e) => setSearchVal(e.target.value)}
                placeholder="Search..."
                className="w-full bg-white/10 border border-white/20 text-white placeholder-white/50 rounded-full py-2 pl-4 pr-10 text-sm focus:outline-none"
              />
              <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-primary-400">
                <FiSearch size={16} />
              </button>
            </div>
          </form>
          <nav className="flex flex-col px-4 py-3 gap-1">
            {['All', 'Female', 'Male', 'Kids'].map((cat) => (
              <Link key={cat} to={`/?category=${cat.toLowerCase()}`}
                onClick={() => setMenuOpen(false)}
                className="text-white/70 hover:text-primary-400 py-2 transition text-sm">
                {cat} Footwear
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
