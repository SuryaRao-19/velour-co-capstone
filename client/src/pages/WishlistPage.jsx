import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';

export default function WishlistPage() {
  const { toggleWishlist } = useAuth();
  const { addToCart } = useCart();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    API.get('/api/auth/wishlist')
      .then(({ data }) => {
        if (active) setItems(data.wishlist || []);
      })
      .catch(() => {
        if (active) toast.error('Could not load saved wishlist');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRemove = async (productId) => {
    try {
      await toggleWishlist(productId);
      setItems((prev) => prev.filter((p) => p._id !== productId));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Could not remove item from wishlist');
    }
  };

  const handleMoveToCart = async (product) => {
    try {
      await addToCart(product, 1, product.colors?.[0]?.name || '', product.sizes?.[0] || '', true);
      toast.success(`Added "${product.title}" to bag`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not move item to bag');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center justify-between pb-5 border-b border-black/10">
        <h1 className="font-display text-3xl font-extrabold uppercase text-black">Saved Wishlist</h1>
        <Link to="/shop" className="text-xs font-bold underline flex items-center gap-1">
          Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="aspect-[4/5] rounded-[20px] bg-[#F0EEED] animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[24px] border border-black/10 p-14 text-center space-y-4">
          <Heart className="w-10 h-10 text-black/30 mx-auto" />
          <h2 className="font-display text-2xl font-bold">Your wishlist is empty</h2>
          <Link to="/shop" className="inline-block px-7 py-3 rounded-full bg-black text-white text-xs font-bold">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {items.map((product) => (
            <div key={product._id} className="space-y-3">
              <Link to={`/product/${product._id}`} className="block aspect-[4/5] rounded-[20px] bg-[#F0EEED] overflow-hidden">
                <img
                  src={product.images?.[0]}
                  alt={product.title}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="space-y-2">
                <Link to={`/product/${product._id}`} className="font-bold text-sm text-black hover:underline block truncate">
                  {product.title}
                </Link>
                <p className="text-base font-extrabold text-black">{formatINR(product.price)}</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={() => handleMoveToCart(product)}
                    className="flex-1 py-2.5 rounded-full bg-black text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" /> Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(product._id)}
                    className="p-2.5 rounded-full border border-black/15 hover:border-rose-500 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
