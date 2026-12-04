import React, { useState, useEffect } from 'react';
import { Plus, Edit3, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import API from '../../services/api';
import { formatINR } from '../../utils/currency';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    price: '',
    compareAtPrice: '',
    category: '',
    dressStyle: 'Casual',
    stock: 10,
    imageUrl: '',
    isNewArrival: true,
    isFeatured: false,
  });

  const loadAll = () => {
    Promise.all([API.get('/api/products?limit=100'), API.get('/api/categories')])
      .then(([p, c]) => {
        setProducts(p.data.products || []);
        setCategories(c.data || []);
      })
      .catch(() => toast.error('Could not load inventory'));
  };

  useEffect(() => {
    loadAll();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      title: '',
      description: '',
      price: '',
      compareAtPrice: '',
      category: categories[0]?._id || '',
      dressStyle: 'Casual',
      stock: 15,
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=900',
      isNewArrival: true,
      isFeatured: false,
    });
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({
      title: p.title,
      description: p.description,
      price: p.price,
      compareAtPrice: p.compareAtPrice || '',
      category: p.category?._id || p.category,
      dressStyle: p.dressStyle || 'Casual',
      stock: p.stock,
      imageUrl: p.images?.[0] || '',
      isNewArrival: Boolean(p.isNewArrival),
      isFeatured: Boolean(p.isFeatured),
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        compareAtPrice: Number(form.compareAtPrice) || 0,
        stock: Number(form.stock),
        images: [form.imageUrl],
      };
      if (editing) {
        await API.put(`/api/products/${editing._id}`, payload);
        toast.success('Product updated');
      } else {
        await API.post('/api/products', payload);
        toast.success('Product added');
      }
      setModalOpen(false);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save product');
    }
  };

  const confirmDelete = async () => {
    try {
      await API.delete(`/api/products/${deleteTarget._id}`);
      toast.success('Product deleted');
      setDeleteTarget(null);
      loadAll();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete product');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-extrabold uppercase">Inventory ({products.length})</h1>
        <button
          type="button"
          onClick={openCreate}
          className="px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Garment
        </button>
      </div>

      {deleteTarget && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between text-xs">
          <span>Delete <strong>{deleteTarget.title}</strong>?</span>
          <div className="flex gap-2">
            <button type="button" onClick={() => setDeleteTarget(null)} className="px-3 py-1.5 rounded-full bg-white font-bold">Cancel</button>
            <button type="button" onClick={confirmDelete} className="px-3 py-1.5 rounded-full bg-rose-600 text-white font-bold cursor-pointer">Delete</button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-[20px] border border-black/10 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="bg-[#F7F6F5] border-b border-black/10 text-black/55 uppercase">
              <th className="py-3 px-4">Garment</th>
              <th className="py-3 px-4">Style</th>
              <th className="py-3 px-4">Price</th>
              <th className="py-3 px-4">Stock</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-black/5">
            {products.map((p) => (
              <tr key={p._id}>
                <td className="py-3 px-4 flex items-center gap-3">
                  <img src={p.images?.[0]} alt={p.title} className="w-10 h-12 rounded-lg bg-[#F0EEED] object-cover" />
                  <span className="font-bold text-black">{p.title}</span>
                </td>
                <td className="py-3 px-4">{p.dressStyle}</td>
                <td className="py-3 px-4 font-bold tabular-nums">{formatINR(p.price)}</td>
                <td className="py-3 px-4">{p.stock}</td>
                <td className="py-3 px-4 text-right space-x-2">
                  <button type="button" onClick={() => openEdit(p)} className="p-1.5 hover:bg-[#F0F0F0] rounded-lg cursor-pointer"><Edit3 className="w-4 h-4" /></button>
                  <button type="button" onClick={() => setDeleteTarget(p)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded-lg cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-display text-xl font-bold">{editing ? 'Edit Product' : 'Add Product'}</h3>
              <button type="button" onClick={() => setModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3 text-xs">
              <input required placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-4 py-2.5 rounded-full bg-[#F0F0F0]" />
              <textarea required rows={2} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-4 py-2.5 rounded-2xl bg-[#F0F0F0]" />
              <div className="grid grid-cols-3 gap-2">
                <input required type="number" min="1" placeholder="Price (₹)" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="px-4 py-2.5 rounded-full bg-[#F0F0F0]" />
                <input type="number" min="0" placeholder="MRP (₹)" value={form.compareAtPrice} onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })} className="px-4 py-2.5 rounded-full bg-[#F0F0F0]" />
                <input required type="number" min="0" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} className="px-4 py-2.5 rounded-full bg-[#F0F0F0]" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-4 py-2.5 rounded-full bg-[#F0F0F0]">
                  {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
                <select value={form.dressStyle} onChange={(e) => setForm({ ...form, dressStyle: e.target.value })} className="px-4 py-2.5 rounded-full bg-[#F0F0F0]">
                  {['Casual', 'Formal', 'Streetwear', 'Athletic'].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <input placeholder="Image URL" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full px-4 py-2.5 rounded-full bg-[#F0F0F0]" />
              <button type="submit" className="w-full py-3 rounded-full bg-black text-white font-bold cursor-pointer">Save</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
