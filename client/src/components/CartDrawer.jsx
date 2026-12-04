import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatINR, FREE_SHIPPING_THRESHOLD } from '../utils/currency';

export default function CartDrawer() {
  const {
    cartItems,
    cartCount,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeFromCart,
    itemsPrice,
    shippingPrice,
  } = useCart();
  const navigate = useNavigate();

  const freeShippingRemaining = Math.max(0, FREE_SHIPPING_THRESHOLD - itemsPrice);
  const progressPct = Math.min(100, (itemsPrice / FREE_SHIPPING_THRESHOLD) * 100);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 bg-black/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="relative z-10 w-full max-w-md bg-white h-full flex flex-col shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-xl font-extrabold uppercase tracking-tight">
                  Your Bag
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-[#F0F0F0] text-xs font-bold">
                  {cartCount}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-full hover:bg-[#F0F0F0] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 py-3 bg-[#F7F6F5] border-b border-black/5 space-y-2">
              <p className="text-xs font-medium text-black/80">
                {freeShippingRemaining === 0
                  ? 'You unlocked complimentary express delivery across India.'
                  : `Add ${formatINR(freeShippingRemaining)} more for complimentary express delivery.`}
              </p>
              <div className="h-1.5 rounded-full bg-black/10 overflow-hidden">
                <div
                  style={{ width: `${progressPct}%` }}
                  className="h-full bg-black rounded-full transition-all duration-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
                  <div className="w-14 h-14 rounded-full bg-[#F0EEED] flex items-center justify-center text-black/50">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <p className="font-display text-lg font-bold">Your bag is empty</p>
                  <p className="text-xs text-black/60 max-w-xs">
                    Explore new arrivals and signature studio tailoring to begin your order.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="px-6 py-2.5 rounded-full bg-black text-white text-xs font-semibold"
                  >
                    Browse Collection
                  </Link>
                </div>
              ) : (
                cartItems.map((item, idx) => (
                  <div
                    key={item._id || `${item.product}-${idx}`}
                    className="flex gap-4 pb-4 border-b border-black/10 last:border-b-0"
                  >
                    <Link
                      to={`/product/${item.product?._id || item.product}`}
                      onClick={() => setDrawerOpen(false)}
                      className="w-22 h-24 rounded-xl bg-[#F0EEED] overflow-hidden shrink-0"
                    >
                      <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                    </Link>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={`/product/${item.product?._id || item.product}`}
                            onClick={() => setDrawerOpen(false)}
                            className="text-sm font-bold text-black hover:underline line-clamp-1"
                          >
                            {item.title}
                          </Link>
                          <p className="text-xs text-black/60 mt-0.5">
                            {[item.selectedSize, item.selectedColor].filter(Boolean).join(' · ') || 'Standard'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item)}
                          className="text-black/40 hover:text-rose-600 p-1 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm font-bold tabular-nums">
                          {formatINR(item.price * item.quantity)}
                        </span>
                        <div className="flex items-center gap-3 bg-[#F0F0F0] rounded-full px-3 py-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item, item.quantity - 1)}
                            className="text-black hover:opacity-60 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold tabular-nums">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item, item.quantity + 1)}
                            className="text-black hover:opacity-60 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cartItems.length > 0 && (
              <div className="p-6 border-t border-black/10 space-y-3 bg-white">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-black/60">Subtotal</span>
                  <span className="font-bold tabular-nums">{formatINR(itemsPrice)}</span>
                </div>
                <div className="flex items-center justify-between text-xs text-black/60">
                  <span>Estimated Shipping</span>
                  <span>{shippingPrice === 0 ? 'Complimentary' : formatINR(shippingPrice)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate('/cart');
                    }}
                    className="py-3 rounded-full border border-black/20 hover:border-black text-xs font-bold text-black transition-colors cursor-pointer"
                  >
                    View Full Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate('/checkout');
                    }}
                    className="py-3 rounded-full bg-black hover:bg-black/85 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
