import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import API from '../services/api';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [demoCode, setDemoCode] = useState('');

  const handleRequest = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/api/auth/forgot-password', { email });
      toast.success(data.message);
      if (data.demoResetCode) {
        setDemoCode(data.demoResetCode);
        setCode(data.demoResetCode);
      }
      setStep(2);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Request failed');
    }
  };

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/api/auth/reset-password', { email, code, newPassword });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[28px] border border-black/10 p-8 space-y-6 bg-white">
        <h1 className="font-display text-2xl font-extrabold uppercase">Reset Password</h1>
        {step === 1 ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Registered email address"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm outline-none"
            />
            <button type="submit" className="w-full py-3.5 rounded-full bg-black text-white text-sm font-semibold cursor-pointer">
              Send Recovery Code
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="space-y-4">
            {demoCode && (
              <div className="p-3 rounded-2xl bg-[#F0F0F0] text-xs">
                Demo Recovery Code: <strong className="font-mono">{demoCode}</strong>
              </div>
            )}
            <input
              type="text"
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="6-digit code"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm font-mono outline-none"
            />
            <input
              type="password"
              required
              minLength={6}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password"
              className="w-full px-4 py-3 rounded-full bg-[#F0F0F0] text-sm outline-none"
            />
            <button type="submit" className="w-full py-3.5 rounded-full bg-black text-white text-sm font-semibold cursor-pointer">
              Update Password
            </button>
          </form>
        )}
        <p className="text-center text-xs text-black/60">
          <Link to="/login" className="underline font-bold text-black">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
