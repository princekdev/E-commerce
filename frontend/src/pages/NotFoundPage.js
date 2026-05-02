import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <p className="text-8xl font-display font-bold text-primary-400">404</p>
      <h2 className="font-display text-3xl font-bold text-gray-800 mt-3 mb-2">Page Not Found</h2>
      <p className="text-gray-500 mb-8">The page you're looking for doesn't exist or was moved.</p>
      <Link to="/" className="bg-primary-500 hover:bg-primary-600 text-white px-8 py-3 rounded-full font-semibold transition-all">
        Back to Home
      </Link>
    </div>
  );
}
