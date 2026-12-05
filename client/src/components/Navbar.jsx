import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  Heart,
  User as UserIcon,
  Search,
  Menu,
  X,
  LayoutDashboard,
  PackageCheck,
  LogOut,
  ChevronDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const { cartCount, setDrawerOpen } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchTerm, setSearchTerm] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [dropdownOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/shop?keyword=${encodeURIComponent(searchTerm.trim())}`);
      setMobileOpen(false);
    }
  };

  const wishlistCount = user?.wishlist?.length || 0;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-black/10">
      <div className="bg-black text-white text-[11px] sm:text-xs py-2 px-4 text-center">
        Sign up & enjoy 15% off (Code: WELCOME15) &middot; Free express delivery across India above ₹2,999.{' '}
        <Link to="/register" className="underline font-semibold ml-1">
          Sign Up Now
        </Link>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-1.5 text-black cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/" className="font-display font-extrabold text-2xl sm:text-[26px] tracking-tight text-black">
            VELOUR.CO
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-black/80">
          {[
            { label: 'Shop', to: '/shop', active: location.pathname === '/shop' && !location.search },
            { label: 'New Arrivals', to: '/shop?newArrivals=true', active: location.search.includes('newArrivals=true') },
            { label: 'Outerwear', to: '/shop?category=outerwear', active: location.search.includes('category=outerwear') },
            { label: 'Tailoring', to: '/shop?style=Formal', active: location.search.includes('style=Formal') },
            { label: 'Streetwear', to: '/shop?style=Streetwear', active: location.search.includes('style=Streetwear') },
          ].map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className={`relative py-1 transition-colors ${item.active ? 'text-black font-bold' : 'hover:text-black'}`}
            >
              {item.label}
              {item.active && (
                <motion.span
                  layoutId="navActiveIndicator"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute left-0 right-0 -bottom-0.5 h-0.5 rounded-full bg-black"
                />
              )}
            </Link>
          ))}
        </nav>

        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-black/40 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search for coats, tees, footwear..."
            className="w-full pl-11 pr-4 py-2.5 rounded-full bg-[#F0F0F0] text-xs sm:text-sm text-black placeholder:text-black/45 focus:outline-none focus:ring-2 focus:ring-black/15"
          />
        </form>

        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <Link
              to="/wishlist"
              className="relative p-2 rounded-full hover:bg-[#F0F0F0] text-black transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center px-1">
                  {wishlistCount}
                </span>
              )}
            </Link>
          )}

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="relative p-2 rounded-full hover:bg-[#F0F0F0] text-black transition-colors cursor-pointer"
            aria-label="Shopping Bag"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.6 }}
                animate={{ scale: 1 }}
                className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] rounded-full bg-black text-white text-[10px] font-bold flex items-center justify-center px-1"
              >
                {cartCount}
              </motion.span>
            )}
          </button>

          {user ? (
            <div ref={dropdownRef} className="relative">
              <button
                type="button"
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full border border-black/15 hover:border-black text-xs font-semibold text-black cursor-pointer"
              >
                <div className="w-6 h-6 rounded-full bg-black text-white flex items-center justify-center text-[11px] font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:inline max-w-[85px] truncate">{user.name.split(' ')[0]}</span>
                <ChevronDown className="w-3.5 h-3.5 text-black/50" />
              </button>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-black/10 shadow-xl py-2 z-50 overflow-hidden"
                  >
                    <div className="px-4 py-2 border-b border-black/10 bg-[#F7F6F5]">
                      <p className="text-xs font-bold text-black truncate">{user.name}</p>
                      <p className="text-[11px] text-black/50 uppercase tracking-wider">{user.role}</p>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setDropdownOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-black hover:bg-[#F0F0F0]"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Suite
                      </Link>
                    )}
                    <Link
                      to="/wishlist"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-black/80 hover:bg-[#F0F0F0]"
                    >
                      <Heart className="w-4 h-4" /> Saved Wishlist
                    </Link>
                    <Link
                      to="/my-orders"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-black/80 hover:bg-[#F0F0F0]"
                    >
                      <PackageCheck className="w-4 h-4" /> My Orders
                    </Link>
                    <Link
                      to="/profile"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-black/80 hover:bg-[#F0F0F0]"
                    >
                      <UserIcon className="w-4 h-4" /> Profile Settings
                    </Link>
                    <div className="border-t border-black/10 my-1" />
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 text-left cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-4 py-2 rounded-full bg-black hover:bg-black/85 text-white text-xs font-semibold transition-colors"
            >
              Sign In
            </Link>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-t border-black/10 px-4 py-4 space-y-3 bg-white overflow-hidden"
          >
            <form onSubmit={handleSearch} className="relative">
              <Search className="w-4 h-4 text-black/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2 rounded-full bg-[#F0F0F0] text-sm"
              />
            </form>
            <div className="flex flex-col gap-2 text-sm font-medium">
              <Link to="/shop" onClick={() => setMobileOpen(false)} className="py-1">Shop All</Link>
              <Link to="/shop?newArrivals=true" onClick={() => setMobileOpen(false)} className="py-1">New Arrivals</Link>
              <Link to="/shop?style=Formal" onClick={() => setMobileOpen(false)} className="py-1">Formal Tailoring</Link>
              <Link to="/shop?style=Streetwear" onClick={() => setMobileOpen(false)} className="py-1">Streetwear</Link>
              {isAdmin && (
                <Link to="/admin" onClick={() => setMobileOpen(false)} className="py-1 font-bold">
                  Admin Control Suite
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
