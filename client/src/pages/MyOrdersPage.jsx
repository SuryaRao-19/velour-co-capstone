import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronRight } from 'lucide-react';
import API from '../services/api';
import { formatINR } from '../utils/currency';

export default function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/api/orders/my-orders')
      .then(({ data }) => setOrders(data))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <h1 className="font-display text-3xl font-extrabold uppercase">My Orders</h1>

      {loading ? (
        <div className="h-44 rounded-2xl bg-[#F0EEED] animate-pulse" />
      ) : orders.length === 0 ? (
        <div className="rounded-[20px] border border-black/10 p-12 text-center space-y-3">
          <Package className="w-9 h-9 text-black/35 mx-auto" />
          <p className="font-bold">No orders placed yet</p>
          <Link to="/shop" className="inline-block px-6 py-2.5 rounded-full bg-black text-white text-xs font-bold">
            Shop Collection
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((ord) => (
            <Link
              key={ord._id}
              to={`/order/${ord._id}`}
              className="block p-5 rounded-[20px] border border-black/10 hover:border-black transition-colors"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-xs font-bold text-black/60">{ord.orderRef || ord._id}</p>
                  <p className="text-sm font-bold text-black mt-0.5">
                    {ord.orderItems?.length || 0} item(s) &bull; {formatINR(ord.totalPrice)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="px-3.5 py-1 rounded-full bg-[#F0F0F0] text-xs font-bold">
                    {ord.orderStatus}
                  </span>
                  <ChevronRight className="w-4 h-4 text-black/40" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
