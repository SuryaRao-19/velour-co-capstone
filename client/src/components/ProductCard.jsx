import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, Heart, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';
import { formatINR } from '../utils/currency';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&auto=format&fit=crop&q=85';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user, toggleWishlist, isInWishlist } = useAuth();
  const [imgError, setImgError] = useState(false);

  const isFavorited = isInWishlist(product._id);
  const primaryImage = imgError ? FALLBACK_IMAGE : product.images?.[0] || FALLBACK_IMAGE;
  const secondaryImage = !imgError && product.images?.[1] ? product.images[1] : null;

  const discountPercent =
    product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stock <= 0) return;
    const defaultColor = product.colors?.[0]?.name || '';
    const defaultSize = product.sizes?.[0] || '';
    try {
      await addToCart(product, 1, defaultColor, defaultSize, true);
      toast.success(`Added "${product.title}" to bag`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add item to bag');
    }
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.error('Please sign in to save items');
      return;
    }
    try {
      const res = await toggleWishlist(product._id);
      toast.success(res?.added ? 'Saved to wishlist' : 'Removed from wishlist');
    } catch {
      toast.error('Could not update wishlist');
    }
  };

  return (
    <div className="group flex flex-col transition-transform duration-300 ease-out hover:-translate-y-1">
      <Link
        to={`/product/${product._id}`}
        className="relative aspect-[4/5] rounded-[20px] bg-[#F0EEED] overflow-hidden mb-3.5 shadow-xs group-hover:shadow-md transition-shadow duration-300"
      >
        <img
          src={primaryImage}
          alt={product.title}
          onError={() => setImgError(true)}
          loading="lazy"
          className={cn(
            'w-full h-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105',
            secondaryImage ? 'group-hover:opacity-0' : ''
          )}
        />

        {secondaryImage && (
          <img
            src={secondaryImage}
            alt={`${product.title} alternate angle`}
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-0 group-hover:opacity-100 scale-105 group-hover:scale-100 transition-all duration-700 ease-out"
          />
        )}

        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-3 right-3 p-2 rounded-full bg-white/90 backdrop-blur-xs text-black hover:scale-110 active:scale-95 transition-transform shadow-xs z-10 cursor-pointer"
        >
          <Heart className={cn('w-4 h-4', isFavorited ? 'fill-rose-500 text-rose-500' : '')} />
        </button>

        {product.stock > 0 ? (
          <div className="absolute inset-x-3 bottom-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 z-10">
            <button
              type="button"
              onClick={handleQuickAdd}
              className="w-full py-2.5 rounded-full bg-black/90 hover:bg-black text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-lg cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Quick Add &bull; {formatINR(product.price)}</span>
            </button>
          </div>
        ) : (
          <div className="absolute inset-0 bg-black/45 flex items-center justify-center">
            <span className="px-4 py-1.5 rounded-full bg-white text-black text-xs font-bold uppercase tracking-wider">
              Sold Out
            </span>
          </div>
        )}
      </Link>

      <Link to={`/product/${product._id}`} className="space-y-1.5">
        <h3 className="font-bold text-sm sm:text-base text-black group-hover:underline line-clamp-1">
          {product.title}
        </h3>

        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={cn(
                  'w-3.5 h-3.5',
                  s <= Math.round(product.rating || 4.8)
                    ? 'fill-[#FFC633] text-[#FFC633]'
                    : 'fill-black/10 text-black/10'
                )}
              />
            ))}
          </div>
          <span className="text-xs text-black/60 font-medium tabular-nums">
            {product.rating || 4.8}/<span className="text-black/40">5</span>
          </span>
        </div>

        <div className="flex items-center justify-between pt-0.5">
          <div className="flex items-center gap-2 tabular-nums">
            <span className="text-lg font-extrabold text-black">{formatINR(product.price)}</span>
            {product.compareAtPrice > product.price && (
              <>
                <span className="text-sm font-bold text-black/40 line-through">
                  {formatINR(product.compareAtPrice)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-[#FF3333]/10 text-[#FF3333] text-[11px] font-bold">
                  -{discountPercent}%
                </span>
              </>
            )}
          </div>

          {product.colors?.length > 0 && (
            <div className="flex items-center gap-1">
              {product.colors.slice(0, 3).map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  style={{ backgroundColor: c.hex }}
                  className="w-3 h-3 rounded-full border border-black/15"
                />
              ))}
            </div>
          )}
        </div>
      </Link>
    </div>
  );
}
