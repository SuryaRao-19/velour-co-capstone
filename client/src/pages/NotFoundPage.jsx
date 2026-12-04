import React from 'react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
      <p className="font-display text-6xl font-extrabold">404</p>
      <h1 className="font-display text-2xl font-bold uppercase">Page Not Found</h1>
      <p className="text-sm text-black/60 max-w-sm">
        The garment or page you are looking for has moved or is no longer available.
      </p>
      <Link to="/shop" className="px-7 py-3 rounded-full bg-black text-white text-xs font-bold">
        Back to Shop
      </Link>
    </div>
  );
}
