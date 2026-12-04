import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const data = await login(email, password);
      toast.success(`Welcome back, ${data.name}`);
      navigate(data.role === 'admin' ? '/admin' : from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async (demoEmail) => {
    setSubmitting(true);
    try {
      const data = await login(demoEmail, 'demo1234');
      toast.success(`Signed in as ${data.name}`);
      navigate(data.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch {
      toast.error('Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-black/10 p-8 space-y-6 bg-white shadow-xs">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-extrabold uppercase">Sign In</h1>
          <p className="text-xs text-black/60">Access your saved bag, wishlist, and order history.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@velour.co"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm outline-none"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1.5">
              <label className="text-xs font-bold">Password</label>
              <Link to="/forgot-password" className="text-xs text-black/60 hover:text-black underline">
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-black hover:bg-black/85 text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="pt-4 border-t border-black/10 space-y-2.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-black/50">
            1-Click Evaluator Login (Pass: demo1234)
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDemo('customer@velour.co')}
              className="py-2.5 rounded-full border border-black/15 hover:border-black text-xs font-bold cursor-pointer"
            >
              Customer Demo
            </button>
            <button
              type="button"
              onClick={() => handleDemo('admin@velour.co')}
              className="py-2.5 rounded-full bg-[#F0F0F0] hover:bg-black hover:text-white text-xs font-bold transition-colors cursor-pointer"
            >
              Admin Demo
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-black/60">
          New to VELOUR.CO?{' '}
          <Link to="/register" className="font-bold text-black underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
