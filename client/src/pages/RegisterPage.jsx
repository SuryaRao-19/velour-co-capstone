import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await register(name, email, password);
      toast.success('Account created! Use WELCOME15 for 15% off.');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-black/10 p-8 space-y-6 bg-white">
        <div className="space-y-1">
          <h1 className="font-display text-3xl font-extrabold uppercase">Create Account</h1>
          <p className="text-xs text-black/60">Join VELOUR.CO and unlock 15% off with code WELCOME15.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1.5">Full Name</label>
            <input
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Surya Rao"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="surya@velour.co"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1.5">Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 rounded-full bg-black text-white text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <p className="text-center text-xs text-black/60">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-black underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
