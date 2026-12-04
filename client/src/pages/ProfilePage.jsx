import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [showAddr, setShowAddr] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: '',
    addressLine: '',
    city: '',
    state: '',
    postalCode: '',
    phone: '',
  });

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = { name, email };
      if (password) payload.password = password;
      await updateProfile(payload);
      setPassword('');
      toast.success('Profile saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    }
  };

  const handleAddAddr = async (e) => {
    e.preventDefault();
    try {
      const updated = [...addresses, { ...newAddr, isDefault: addresses.length === 0 }];
      await updateProfile({ addresses: updated });
      setAddresses(updated);
      setShowAddr(false);
      setNewAddr({ fullName: '', addressLine: '', city: '', state: '', postalCode: '', phone: '' });
      toast.success('Address saved');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save address');
    }
  };

  const handleDeleteAddr = async (idx) => {
    try {
      const updated = addresses.filter((_, i) => i !== idx);
      await updateProfile({ addresses: updated });
      setAddresses(updated);
      toast.success('Address removed');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not remove address');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-black/10">
        <div>
          <h1 className="font-display text-3xl font-extrabold uppercase">{user?.name}</h1>
          <p className="text-xs text-black/60">{user?.email} &bull; {user?.role}</p>
        </div>
        <Link to="/my-orders" className="px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold">
          View Orders
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <form onSubmit={handleSaveProfile} className="rounded-[20px] border border-black/10 p-6 space-y-4 h-fit">
          <h2 className="font-bold text-lg">Account Credentials</h2>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="w-full px-4 py-2.5 rounded-full bg-[#F0F0F0] text-sm outline-none"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full px-4 py-2.5 rounded-full bg-[#F0F0F0] text-sm outline-none"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New Password (optional)"
            className="w-full px-4 py-2.5 rounded-full bg-[#F0F0F0] text-sm outline-none"
          />
          <button type="submit" className="px-6 py-2.5 rounded-full bg-black text-white text-xs font-bold cursor-pointer">
            Update Account
          </button>
        </form>

        <div className="rounded-[20px] border border-black/10 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">Saved Addresses</h2>
            <button
              type="button"
              onClick={() => setShowAddr(!showAddr)}
              className="px-3.5 py-1.5 rounded-full bg-[#F0F0F0] text-xs font-bold flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>

          {showAddr && (
            <form onSubmit={handleAddAddr} className="space-y-2.5 p-4 rounded-2xl bg-[#F7F6F5]">
              <input required placeholder="Full Name" value={newAddr.fullName} onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white text-xs" />
              <input required placeholder="House / Street Address" value={newAddr.addressLine} onChange={(e) => setNewAddr({ ...newAddr, addressLine: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white text-xs" />
              <div className="grid grid-cols-3 gap-2">
                <input required placeholder="City (e.g. Mumbai)" value={newAddr.city} onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })} className="px-3 py-2 rounded-xl bg-white text-xs" />
                <input required placeholder="State (e.g. Maharashtra)" value={newAddr.state} onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })} className="px-3 py-2 rounded-xl bg-white text-xs" />
                <input required maxLength={6} placeholder="PIN Code (400050)" value={newAddr.postalCode} onChange={(e) => setNewAddr({ ...newAddr, postalCode: e.target.value })} className="px-3 py-2 rounded-xl bg-white text-xs" />
              </div>
              <input required placeholder="Mobile (+91 98201 44510)" value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white text-xs" />
              <button type="submit" className="px-4 py-2 rounded-full bg-black text-white text-xs font-bold cursor-pointer">Save Address</button>
            </form>
          )}

          <div className="space-y-3">
            {addresses.map((a, i) => (
              <div key={i} className="p-4 rounded-2xl bg-[#F7F6F5] flex justify-between text-xs">
                <div>
                  <p className="font-bold text-black">{a.fullName}</p>
                  <p className="text-black/65">{a.addressLine || a.street}, {a.city}, {a.state} {a.postalCode}</p>
                </div>
                <button type="button" onClick={() => handleDeleteAddr(i)} className="text-black/40 hover:text-rose-600 cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
