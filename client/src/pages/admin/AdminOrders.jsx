import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import API from '../../services/api';
import { formatINR } from '../../utils/currency';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);

  const loadOrders = () => {
    API.get('/api/orders')
      .then(({ data }) => setOrders(data))
      .catch(() => toast.error('Could not load orders'));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const updateStatus = async (id, status) => {
    try {
      await API.patch(`/api/orders/${id}/status`, { status });
      toast.success(`Order marked ${status}`);
      loadOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update order status');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold uppercase">Orders ({orders.length})</h1>
      <div className="bg-white rounded-[20px] border border-black/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#F7F6F5] border-b border-black/10 text-black/55 uppercase">
              <th className="py-3 px-4">Order Ref</th>
              <th className="py-3 px-4">Customer</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {orders.map((o) => (
              <tr key={o._id}>
                <td className="py-3 px-4 font-mono font-bold">{o.orderRef || o._id.slice(-8)}</td>
                <td className="py-3 px-4">{o.customer?.name} ({o.customer?.email})</td>
                <td className="py-3 px-4 font-bold tabular-nums">{formatINR(o.totalPrice)}</td>
                <td className="py-3 px-4">
                  <select
                    value={o.orderStatus}
                    onChange={(e) => updateStatus(o._id, e.target.value)}
                    className="px-3 py-1.5 rounded-full bg-[#F0F0F0] text-xs font-semibold"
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
  );
}
