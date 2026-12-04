import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import API from '../services/api';
import { formatINR } from '../utils/currency';

const STEPS = ['Placed', 'Confirmed', 'Shipped', 'Delivered'];

export default function OrderDetailsPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmCancel, setConfirmCancel] = useState(false);

  const loadOrder = useCallback(async () => {
    try {
      const { data } = await API.get(`/api/orders/${id}`);
      setOrder(data);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadOrder();
  }, [loadOrder]);

  const handleCancel = async () => {
    try {
      const { data } = await API.patch(`/api/orders/${id}/cancel`);
      setOrder(data);
      setConfirmCancel(false);
      toast.success('Order cancelled and stock restored');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot cancel order');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 rounded-full border-2 border-black/15 border-t-black animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-md mx-auto my-16 text-center space-y-3">
        <h2 className="font-display text-2xl font-bold">Order Not Found</h2>
        <Link to="/my-orders" className="text-sm underline font-semibold">Back to Orders</Link>
      </div>
    );
  }

  const activeIdx =
    order.orderStatus === 'Delivered'
      ? 3
      : order.orderStatus === 'Shipped'
      ? 2
      : ['Confirmed', 'Processing'].includes(order.orderStatus)
      ? 1
      : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-black/10">
        <div>
          <Link to="/my-orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-black/60 hover:text-black mb-2">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Orders
          </Link>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase">
            Order {order.orderRef || order._id.slice(-8)}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-4 py-1.5 rounded-full bg-[#F0F0F0] text-xs font-bold">
            {order.orderStatus}
          </span>
          {['Placed', 'Confirmed'].includes(order.orderStatus) && !confirmCancel && (
            <button
              type="button"
              onClick={() => setConfirmCancel(true)}
              className="px-4 py-1.5 rounded-full bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {confirmCancel && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-rose-800">Cancel this order and restore inventory?</p>
          <div className="flex gap-2">
            <button type="button" onClick={() => setConfirmCancel(false)} className="px-3 py-1.5 rounded-full bg-white text-xs font-bold">
              Keep
            </button>
            <button type="button" onClick={handleCancel} className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-xs font-bold cursor-pointer">
              Confirm Cancel
            </button>
          </div>
        </div>
      )}

      {order.orderStatus === 'Cancelled' ? (
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-800 text-sm font-semibold">
          <XCircle className="w-5 h-5" /> This order was cancelled and inventory has been restored.
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2 p-6 rounded-[20px] border border-black/10">
          {STEPS.map((st, idx) => (
            <div key={st} className="text-center space-y-2">
              <div
                className={`w-8 h-8 mx-auto rounded-full flex items-center justify-center text-xs font-bold ${
                  idx <= activeIdx ? 'bg-black text-white' : 'bg-[#F0F0F0] text-black/40'
                }`}
              >
                {idx <= activeIdx ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <p className={`text-xs font-bold ${idx <= activeIdx ? 'text-black' : 'text-black/40'}`}>{st}</p>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-[20px] border border-black/10 p-6 space-y-4">
        <h2 className="font-bold text-base">Items</h2>
        <div className="divide-y divide-black/10">
          {order.orderItems.map((it, i) => (
            <div key={i} className="py-3 flex items-center justify-between text-sm">
              <div className="flex items-center gap-3">
                <img src={it.image} alt={it.title} className="w-12 h-14 rounded-xl bg-[#F0EEED] object-cover" />
                <div>
                  <p className="font-bold text-black">{it.title}</p>
                  <p className="text-xs text-black/55">
                    Qty: {it.quantity} {[it.selectedSize, it.selectedColor].filter(Boolean).join(' · ')}
                  </p>
                </div>
              </div>
              <span className="font-bold tabular-nums">{formatINR(it.price * it.quantity)}</span>
            </div>
          ))}
        </div>
        <div className="pt-3 border-t border-black/10 space-y-1.5 text-xs text-black/65">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="font-semibold text-black tabular-nums">{formatINR(order.itemsPrice)}</span>
          </div>
          {order.discountPrice > 0 && (
            <div className="flex justify-between text-[#FF3333]">
              <span>Promo Discount {order.promoCode ? `(${order.promoCode})` : ''}</span>
              <span className="font-semibold tabular-nums">-{formatINR(order.discountPrice)}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span>Delivery Fee</span>
            <span className="font-semibold text-black tabular-nums">
              {order.shippingPrice === 0 ? 'Free' : formatINR(order.shippingPrice)}
            </span>
          </div>
          <div className="flex justify-between">
            <span>GST (12%)</span>
            <span className="font-semibold text-black tabular-nums">{formatINR(order.taxPrice)}</span>
          </div>
        </div>
        <div className="pt-3 border-t border-black/10 flex justify-between font-extrabold text-base">
          <span>{order.isPaid ? 'Total Paid' : 'Amount Due (COD)'}</span>
          <span className="tabular-nums">{formatINR(order.totalPrice)}</span>
        </div>
      </div>
    </div>
  );
}
