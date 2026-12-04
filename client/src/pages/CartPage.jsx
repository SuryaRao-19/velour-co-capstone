import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { useCart } from '../context/CartContext';
import { formatINR } from '../utils/currency';

export default function CartPage() {
  const {
    cartItems,
    promoCode,
    discountPrice,
    applyPromoCode,
    updateQuantity,
    removeFromCart,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
  } = useCart();
  const navigate = useNavigate();
  const [codeInput, setCodeInput] = useState(promoCode || '');

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const res = applyPromoCode(codeInput);
    if (res.valid) toast.success(res.message);
    else toast.error(res.message);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-black">
        Your Cart
      </h1>

      {cartItems.length === 0 ? (
        <div className="rounded-[24px] border border-black/10 p-14 text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#F0EEED] flex items-center justify-center text-black/50">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <h2 className="font-display text-2xl font-bold">Your shopping bag is empty</h2>
          <p className="text-sm text-black/60 max-w-md mx-auto">
            Browse our collection of outerwear, heavyweight tees, denim, and leather footwear.
          </p>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-black text-white text-sm font-semibold"
          >
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 rounded-[20px] border border-black/10 p-5 sm:p-6 divide-y divide-black/10">
            {cartItems.map((item, idx) => (
              <div
                key={item._id || `${item.product}-${idx}`}
                className="py-5 first:pt-0 last:pb-0 flex gap-4 sm:gap-5"
              >
                <Link
                  to={`/product/${item.product?._id || item.product}`}
                  className="w-24 h-28 sm:w-28 sm:h-32 rounded-2xl bg-[#F0EEED] overflow-hidden shrink-0"
                >
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Link
                        to={`/product/${item.product?._id || item.product}`}
                        className="font-bold text-base text-black hover:underline"
                      >
                        {item.title}
                      </Link>
                      <p className="text-xs text-black/60 mt-1">
                        Size: <span className="text-black">{item.selectedSize || 'Standard'}</span>
                      </p>
                      {item.selectedColor && (
                        <p className="text-xs text-black/60">
                          Color: <span className="text-black">{item.selectedColor}</span>
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item)}
                      className="text-rose-500 hover:text-rose-600 p-1 cursor-pointer"
                      aria-label="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-3">
                    <span className="text-xl font-extrabold text-black tabular-nums">
                      {formatINR(item.price * item.quantity)}
                    </span>

                    <div className="flex items-center gap-4 px-4 py-2 rounded-full bg-[#F0F0F0]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item, item.quantity - 1)}
                        className="text-black cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-xs font-bold tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item, item.quantity + 1)}
                        className="text-black cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 rounded-[20px] border border-black/10 p-6 space-y-5">
            <h2 className="font-bold text-xl text-black">Order Summary</h2>

            <div className="space-y-3 text-sm pb-4 border-b border-black/10">
              <div className="flex justify-between">
                <span className="text-black/60">Subtotal</span>
                <span className="font-bold tabular-nums">{formatINR(itemsPrice)}</span>
              </div>
              {discountPrice > 0 && (
                <div className="flex justify-between text-[#FF3333]">
                  <span>Discount ({promoCode})</span>
                  <span className="font-bold tabular-nums">-{formatINR(discountPrice)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-black/60">Delivery Fee</span>
                <span className="font-bold tabular-nums">
                  {shippingPrice === 0 ? 'Free' : formatINR(shippingPrice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-black/60">GST (12%)</span>
                <span className="font-bold tabular-nums">{formatINR(taxPrice)}</span>
              </div>
            </div>

            <div className="flex justify-between items-center text-lg">
              <span className="font-semibold text-black">Total</span>
              <span className="text-2xl font-extrabold tabular-nums">{formatINR(totalPrice)}</span>
            </div>

            <form onSubmit={handleApplyPromo} className="flex gap-2.5">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-black/40 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  placeholder="Add promo code (VELOUR10)"
                  className="w-full pl-10 pr-4 py-3 rounded-full bg-[#F0F0F0] text-xs font-medium outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-full bg-black hover:bg-black/85 text-white text-xs font-semibold cursor-pointer"
              >
                Apply
              </button>
            </form>

            <button
              type="button"
              onClick={() => navigate('/checkout')}
              className="w-full py-4 rounded-full bg-black hover:bg-black/85 text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Go to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
