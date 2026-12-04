import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, CreditCard, MapPin, ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import API from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { shippingAddressSchema } from '../utils/validators';
import { formatINR } from '../utils/currency';

export default function CheckoutPage() {
  const { user } = useAuth();
  const {
    cartItems,
    promoCode,
    discountPrice,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    clearCart,
  } = useCart();
  const navigate = useNavigate();

  const defaultAddr = user?.addresses?.[0] || {};
  const [address, setAddress] = useState({
    fullName: defaultAddr.fullName || user?.name || '',
    addressLine: defaultAddr.addressLine || defaultAddr.street || '',
    city: defaultAddr.city || '',
    state: defaultAddr.state || '',
    postalCode: defaultAddr.postalCode || '',
    phone: defaultAddr.phone || '',
  });
  const [errors, setErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('UPI (GPay / PhonePe)');
  const [submitting, setSubmitting] = useState(false);

  const selectSavedAddress = (saved) => {
    setAddress({
      fullName: saved.fullName || user?.name || '',
      addressLine: saved.addressLine || saved.street || '',
      city: saved.city || '',
      state: saved.state || '',
      postalCode: saved.postalCode || '',
      phone: saved.phone || '',
    });
    setErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (cartItems.length === 0) {
      toast.error('Your cart is empty');
      return;
    }

    const parsed = shippingAddressSchema.safeParse(address);
    if (!parsed.success) {
      const nextErrs = {};
      parsed.error.issues.forEach((i) => {
        if (i.path[0] && !nextErrs[i.path[0]]) nextErrs[i.path[0]] = i.message;
      });
      setErrors(nextErrs);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const { data } = await API.post('/api/orders', {
        orderItems: cartItems.map((it) => ({
          product: it.product?._id || it.product,
          title: it.title,
          quantity: it.quantity,
          selectedColor: it.selectedColor || '',
          selectedSize: it.selectedSize || '',
          image: it.image || '',
        })),
        shippingAddress: parsed.data,
        paymentMethod,
        promoCode,
      });

      await clearCart();
      toast.success('Order placed successfully');
      navigate(`/order-confirmation/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-black">
        Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-[20px] border border-black/10 p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-bold text-lg">
                <MapPin className="w-5 h-5" />
                <span>Delivery Address</span>
              </div>
              {user?.addresses?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {user.addresses.map((saved, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectSavedAddress(saved)}
                      className="px-3 py-1 rounded-full bg-[#F0F0F0] hover:bg-black hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                    >
                      Use: {saved.city || `Saved #${idx + 1}`}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-black/65 mb-1">Full Name</label>
                <input
                  value={address.fullName}
                  onChange={(e) => setAddress({ ...address, fullName: e.target.value })}
                  placeholder="Aarav Sharma"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F0F0F0] text-sm outline-none"
                />
                {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-black/65 mb-1">Mobile Number (+91)</label>
                <input
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  placeholder="+91 98201 44510"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F0F0F0] text-sm outline-none"
                />
                {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone}</p>}
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-black/65 mb-1">Flat / House No., Street & Locality</label>
                <input
                  value={address.addressLine}
                  onChange={(e) => setAddress({ ...address, addressLine: e.target.value })}
                  placeholder="42 Pali Hill, Bandra West"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F0F0F0] text-sm outline-none"
                />
                {errors.addressLine && <p className="text-xs text-rose-600 mt-1">{errors.addressLine}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-black/65 mb-1">City</label>
                <input
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  placeholder="Mumbai"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#F0F0F0] text-sm outline-none"
                />
                {errors.city && <p className="text-xs text-rose-600 mt-1">{errors.city}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-black/65 mb-1">State</label>
                  <input
                    value={address.state}
                    onChange={(e) => setAddress({ ...address, state: e.target.value })}
                    placeholder="Maharashtra"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F0F0F0] text-sm outline-none"
                  />
                  {errors.state && <p className="text-xs text-rose-600 mt-1">{errors.state}</p>}
                </div>
                <div>
                  <label className="block text-xs font-semibold text-black/65 mb-1">PIN Code</label>
                  <input
                    value={address.postalCode}
                    maxLength={6}
                    onChange={(e) => setAddress({ ...address, postalCode: e.target.value })}
                    placeholder="400050"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F0F0F0] text-sm outline-none"
                  />
                  {errors.postalCode && <p className="text-xs text-rose-600 mt-1">{errors.postalCode}</p>}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] border border-black/10 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-lg">
                <CreditCard className="w-5 h-5" />
                <span>Sandbox Payment Simulation</span>
              </div>
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#F0F0F0] text-black/70">
                Test Mode
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {['UPI (GPay / PhonePe)', 'Card (Razorpay Sandbox)', 'Cash on Delivery (COD)'].map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`p-3.5 rounded-2xl border text-xs font-bold text-left transition-all cursor-pointer ${
                    paymentMethod === method
                      ? 'border-black bg-black text-white'
                      : 'border-black/15 bg-white text-black'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>

            <p className="text-xs text-black/55 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" /> No real payment credentials are requested or stored.
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-[20px] border border-black/10 p-6 space-y-5">
          <h2 className="font-bold text-lg">Order Review ({cartItems.length})</h2>

          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {cartItems.map((it, idx) => (
              <div key={it._id || idx} className="flex items-center justify-between text-xs gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={it.image} alt={it.title} className="w-12 h-14 rounded-xl bg-[#F0EEED] object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="font-bold text-black truncate">{it.title}</p>
                    <p className="text-black/55">Qty: {it.quantity} · {it.selectedSize || 'Standard'}</p>
                  </div>
                </div>
                <span className="font-bold tabular-nums">{formatINR(it.price * it.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="space-y-2 text-sm pt-4 border-t border-black/10">
            <div className="flex justify-between">
              <span className="text-black/60">Subtotal</span>
              <span className="font-bold tabular-nums">{formatINR(itemsPrice)}</span>
            </div>
            {discountPrice > 0 && (
              <div className="flex justify-between text-[#FF3333]">
                <span>Promo ({promoCode})</span>
                <span className="font-bold tabular-nums">-{formatINR(discountPrice)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-black/60">Delivery</span>
              <span className="font-bold">{shippingPrice === 0 ? 'Free' : formatINR(shippingPrice)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-black/60">GST (12%)</span>
              <span className="font-bold tabular-nums">{formatINR(taxPrice)}</span>
            </div>
            <div className="flex justify-between text-lg pt-3 border-t border-black/10">
              <span className="font-bold">Total</span>
              <span className="font-extrabold tabular-nums">{formatINR(totalPrice)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || cartItems.length === 0}
            className="w-full py-4 rounded-full bg-black hover:bg-black/85 disabled:bg-black/25 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>{submitting ? 'Confirming Order...' : 'Place Test Order'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
