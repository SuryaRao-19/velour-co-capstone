import React from 'react';
import { NavLink, Outlet, Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { LayoutDashboard, Package, ShoppingBag, FolderTree, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLayout() {
  const { user } = useAuth();
  const location = useLocation();
  const nav = [
    { to: '/admin', end: true, label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/products', end: false, label: 'Products', icon: Package },
    { to: '/admin/orders', end: false, label: 'Orders', icon: ShoppingBag },
    { to: '/admin/categories', end: false, label: 'Categories', icon: FolderTree },
  ];

  return (
    <div className="min-h-screen bg-[#F7F6F5] flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-black text-white flex flex-col justify-between p-5 shrink-0">
        <div className="space-y-6">
          <div className="pb-4 border-b border-white/15">
            <span className="font-display font-extrabold text-xl tracking-tight block">VELOUR.CO</span>
            <span className="text-[10px] uppercase tracking-widest text-white/50">Admin Control Suite</span>
          </div>
          <nav className="space-y-1.5 text-xs font-semibold">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className="relative flex items-center gap-3 px-4 py-2.5 rounded-full transition-colors"
                >
                  {({ isActive }) => (
                    <>
                      {isActive && (
                        <motion.span
                          layoutId="adminActivePill"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-white"
                        />
                      )}
                      <span
                        className={`relative z-10 flex items-center gap-3 ${
                          isActive ? 'text-black' : 'text-white/75 hover:text-white'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </span>
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/15 space-y-3">
          <div className="text-xs">
            <p className="font-bold truncate">{user?.name}</p>
            <p className="text-white/50 text-[11px] truncate">{user?.email}</p>
          </div>
          <Link to="/" className="flex items-center gap-2 text-xs text-white/70 hover:text-white transition-colors">
            <ArrowLeft className="w-4 h-4" /> Return to Storefront
          </Link>
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-10 max-w-7xl overflow-y-auto overflow-x-clip">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
