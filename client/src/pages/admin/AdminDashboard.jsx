import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, ShoppingBag, Package, Users, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import API from '../../services/api';
import { formatINR } from '../../utils/currency';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadStats = () => {
    API.get('/api/orders/stats/summary')
      .then(({ data }) => setStats(data))
      .catch(() => toast.error('Failed to load stats'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleStatus = async (orderId, status) => {
    try {
      await API.patch(`/api/orders/${orderId}/status`, { status });
      toast.success(`Updated to ${status}`);
      loadStats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status');
    }
  };

  if (loading || !stats) {
    return <div className="h-48 rounded-2xl bg-white animate-pulse" />;
  }

  const cards = [
    { label: 'Net Revenue', value: formatINR(stats.totalRevenue), icon: IndianRupee },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag },
    { label: 'Catalog SKUs', value: stats.totalProducts, icon: Package },
    { label: 'Customers', value: stats.totalCustomers, icon: Users },
  ];

  return (
    <div className="space-y-8">
      <h1 className="font-display text-3xl font-extrabold uppercase">Store Overview</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="bg-white rounded-[20px] border border-black/10 p-5 space-y-2">
              <div className="flex items-center justify-between text-black/60 text-xs font-semibold">
                <span>{c.label}</span>
                <Icon className="w-4 h-4 text-black" />
              </div>
              <p className="text-2xl font-extrabold text-black tabular-nums">{c.value}</p>
            </div>
          );
        })}
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between text-xs">
        <div className="flex items-center gap-2.5 font-semibold text-amber-900">
          <AlertTriangle className="w-4 h-4" />
          <span>{stats.lowStockProducts} SKU(s) low on stock (&le; 5 units) &bull; {stats.pendingOrders} orders pending fulfillment</span>
        </div>
        <Link to="/admin/orders" className="font-bold underline text-amber-900">Manage Orders</Link>
      </div>

      <div className="bg-white rounded-[20px] border border-black/10 overflow-hidden">
        <div className="px-6 py-4 border-b border-black/10 flex justify-between items-center">
          <h2 className="font-bold text-base">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-bold underline">View All</Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-[#F7F6F5] border-b border-black/10 text-black/55 uppercase">
                <th className="py-3 px-4">Ref</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Total</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/5">
              {stats.recentOrders?.map((o) => (
                <tr key={o._id}>
                  <td className="py-3 px-4 font-mono font-bold">{o.orderRef || o._id.slice(-8)}</td>
                  <td className="py-3 px-4 font-semibold">{o.customer?.name}</td>
                  <td className="py-3 px-4 font-bold tabular-nums">{formatINR(o.totalPrice)}</td>
                  <td className="py-3 px-4">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleStatus(o._id, e.target.value)}
                      className="px-2.5 py-1 rounded-full bg-[#F0F0F0] text-xs font-semibold"
                    >
                      {['Placed', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
