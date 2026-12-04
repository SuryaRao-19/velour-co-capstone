import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import API from '../services/api';
import { formatINR } from '../utils/currency';

export default function OrderConfirmationPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    API.get(`/api/orders/${id}`).then(({ data }) => setOrder(data)).catch(() => {});
  }, [id]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
      <div className="w-16 h-16 mx-auto rounded-full bg-[#01AB31]/15 text-[#01AB31] flex items-center justify-center">
        <CheckCircle2 className="w-9 h-9" />
      </div>
      <h1 className="font-display text-3xl sm:text-4xl font-extrabold uppercase">Order Confirmed</h1>
      <p className="text-sm text-black/65">
        Thank you for your order. Reference:{' '}
        <span className="font-mono font-bold text-black">{order?.orderRef || id}</span>
      </p>

      {order && (
        <div className="rounded-[20px] border border-black/10 p-6 text-left space-y-3 bg-[#F7F6F5]">
          <div className="flex justify-between text-xs text-black/60">
            <span>Payment Method</span>
            <span className="font-bold text-black">{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between text-sm font-bold pt-2 border-t border-black/10">
            <span>{order.isPaid ? 'Total Paid' : 'Amount Payable on Delivery'}</span>
            <span className="tabular-nums">{formatINR(order.totalPrice)}</span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap justify-center gap-3 pt-2">
        <Link to={`/order/${id}`} className="px-7 py-3.5 rounded-full bg-black text-white text-xs font-bold">
          Track Order
        </Link>
        <Link
          to="/shop"
          className="px-7 py-3.5 rounded-full border border-black/15 text-xs font-bold inline-flex items-center gap-1.5"
        >
          Continue Shopping <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
