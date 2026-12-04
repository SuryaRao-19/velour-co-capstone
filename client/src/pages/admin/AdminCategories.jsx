import React, { useState, useEffect } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import API from '../../services/api';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  const loadCats = () => {
    API.get('/api/categories')
      .then(({ data }) => setCategories(data))
      .catch(() => toast.error('Could not load categories'));
  };

  useEffect(() => {
    loadCats();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await API.post('/api/categories', { name, description });
      toast.success('Category created');
      setName('');
      setDescription('');
      loadCats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create category');
    }
  };

  const handleDelete = async (id) => {
    try {
      await API.delete(`/api/categories/${id}`);
      toast.success('Category deleted');
      loadCats();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete category');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-extrabold uppercase">Categories</h1>
      <form onSubmit={handleAdd} className="flex flex-wrap gap-2">
        <input required placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} className="px-4 py-2.5 rounded-full bg-white border border-black/10 text-xs" />
        <input placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="px-4 py-2.5 rounded-full bg-white border border-black/10 text-xs flex-1" />
        <button type="submit" className="px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold flex items-center gap-1 cursor-pointer">
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
      </form>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((c) => (
          <div key={c._id} className="bg-white rounded-[20px] border border-black/10 p-5 flex justify-between items-start">
            <div>
              <h3 className="font-bold text-sm">{c.name}</h3>
              <p className="text-xs text-black/50 font-mono">{c.slug}</p>
              <p className="text-xs text-black/65 mt-1">{c.description}</p>
            </div>
            <button type="button" onClick={() => handleDelete(c._id)} className="text-black/40 hover:text-rose-600 cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
