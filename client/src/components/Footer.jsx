import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { toast } from 'sonner';
import { ScrollReveal } from './ScrollReveal';

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    toast.success('Subscribed to VELOUR.CO seasonal dispatches');
    setEmail('');
  };

  return (
    <footer className="mt-28">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 -mb-20">
        <ScrollReveal>
          <div className="bg-black text-white rounded-[20px] px-6 sm:px-14 py-9 sm:py-10 flex flex-col lg:flex-row items-center justify-between gap-6 shadow-xl">
            <h3 className="font-display text-2xl sm:text-4xl font-extrabold uppercase leading-tight max-w-lg text-center lg:text-left">
              Stay up to date about our latest drops
            </h3>

            <form onSubmit={handleSubscribe} className="w-full max-w-sm space-y-3">
              <div className="relative">
                <Mail className="w-4 h-4 text-black/40 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full pl-11 pr-4 py-3 rounded-full bg-white text-black text-xs sm:text-sm placeholder:text-black/45 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-white hover:bg-white/90 text-black text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                Subscribe to Newsletter
              </button>
            </form>
          </div>
        </ScrollReveal>
      </div>

      <div className="bg-[#F0F0F0] pt-32 pb-12 border-t border-black/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-black/10">
            <div className="md:col-span-4 space-y-4">
              <Link to="/" className="font-display font-extrabold text-3xl tracking-tight text-black block">
                VELOUR.CO
              </Link>
              <p className="text-xs sm:text-sm text-black/60 leading-relaxed max-w-xs">
                We craft garments that bridge architectural tailoring and effortless everyday movement—designed in Mumbai & Bengaluru, milled from fine global fabrics.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-black">Shop</h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-black/60">
                <li><Link to="/shop" className="hover:text-black">All Products</Link></li>
                <li><Link to="/shop?newArrivals=true" className="hover:text-black">New Arrivals</Link></li>
                <li><Link to="/shop?category=outerwear" className="hover:text-black">Outerwear</Link></li>
                <li><Link to="/shop?category=footwear" className="hover:text-black">Footwear</Link></li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-black">Dress Style</h4>
              <ul className="space-y-2.5 text-xs sm:text-sm text-black/60">
                <li><Link to="/shop?style=Casual" className="hover:text-black">Casual</Link></li>
                <li><Link to="/shop?style=Formal" className="hover:text-black">Formal</Link></li>
                <li><Link to="/shop?style=Streetwear" className="hover:text-black">Streetwear</Link></li>
                <li><Link to="/shop?style=Athletic" className="hover:text-black">Athletic</Link></li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-widest text-black">Evaluator Access</h4>
              <div className="bg-white rounded-2xl p-4 border border-black/10 text-xs space-y-1.5">
                <p><span className="font-bold">Customer:</span> <span className="font-mono">customer@velour.co</span></p>
                <p><span className="font-bold">Admin:</span> <span className="font-mono">admin@velour.co</span></p>
                <p className="text-black/60 pt-1">Password: <span className="font-mono text-black font-semibold">demo1234</span> &bull; Promo: <span className="font-mono text-black font-semibold">VELOUR10</span></p>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-black/55">
            <p>VELOUR.CO &copy; 2026. All Rights Reserved.</p>
            <div className="flex items-center gap-2">
              {['UPI', 'RuPay', 'Visa', 'Mastercard', 'COD'].map((badge) => (
                <span
                  key={badge}
                  className="px-2.5 py-1 rounded-md bg-white border border-black/10 text-[10px] font-bold text-black/75"
                >
                  {badge}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
