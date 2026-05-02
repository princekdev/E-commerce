import React from 'react';
import { Link } from 'react-router-dom';
import { FiInstagram, FiTwitter, FiFacebook, FiMail } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-dark text-white mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <span className="font-display text-2xl font-bold text-primary-400">
              SOLE<span className="text-white">LUXE</span>
            </span>
            <p className="text-white/60 text-sm mt-3 leading-relaxed">
              Premium footwear for every occasion. Step into style with our curated collection.
            </p>
            <div className="flex gap-3 mt-4">
              {[FiInstagram, FiTwitter, FiFacebook].map((Icon, i) => (
                <a key={i} href="#" className="p-2 bg-white/10 hover:bg-primary-500 rounded-full transition">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-primary-400 mb-4">Shop</h4>
            <ul className="space-y-2">
              {['All Products', 'Female', 'Male', 'Kids'].map((item) => (
                <li key={item}>
                  <Link to={`/?category=${item.toLowerCase()}`} className="text-white/60 hover:text-white text-sm transition">
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-primary-400 mb-4">Account</h4>
            <ul className="space-y-2">
              {[['My Orders', '/orders'], ['Cart', '/cart'], ['Login', '/login'], ['Register', '/register']].map(([label, path]) => (
                <li key={label}>
                  <Link to={path} className="text-white/60 hover:text-white text-sm transition">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm uppercase tracking-wider text-primary-400 mb-4">Contact</h4>
            <div className="flex items-center gap-2 text-white/60 text-sm">
              <FiMail size={14} />
              <span>support@soleluxe.com</span>
            </div>
            <p className="text-white/60 text-sm mt-2">Mon–Sat, 10am–6pm IST</p>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-white/40 text-xs">
          © {new Date().getFullYear()} SoleLuxe. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
