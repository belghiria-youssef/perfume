import React, { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, Plus, X, Edit3, Trash2, ChevronLeft, ChevronRight, ShieldAlert } from 'lucide-react';
import axios from 'axios';

interface PerfumeItem {
  id: string;
  name: string;
  brand: string;
  image: string;
  accords: string[];
  gender: string;
  year: string;
  description: string;
  pyramid_top?: string[];
  pyramid_middle?: string[];
  pyramid_base?: string[];
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const LIMIT = 30;

const EMPTY_FORM = {
  name: '', brand: '', image: '', accords: '', description: '',
  gender: 'unisex', year: '', url: '',
  pyramid_top: '', pyramid_middle: '', pyramid_base: ''
};

export const AdminDashboardStep: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const [adminKey, setAdminKey] = useState(() => sessionStorage.getItem('admin_key') || '');
  const [authenticated, setAuthenticated] = useState(false);
  const [items, setItems] = useState<PerfumeItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [keyError, setKeyError] = useState('');
  const [importing, setImporting] = useState(false);
  const [scrapeUrl, setScrapeUrl] = useState('');
  const [scrapeError, setScrapeError] = useState('');
  const keyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (adminKey) {
      verifyKey(adminKey);
    }
    keyInputRef.current?.focus();
  }, []);

  const verifyKey = async (key: string) => {
    try {
      const res = await axios.post(`${API_BASE}/admin/verify`, { key });
      if (res.data.valid) {
        setAuthenticated(true);
        sessionStorage.setItem('admin_key', key);
        setKeyError('');
      } else {
        setKeyError('Invalid admin key');
        sessionStorage.removeItem('admin_key');
      }
    } catch {
      setKeyError('Verification failed');
    }
  };

  const fetch = useCallback(async (q: string, p: number) => {
    if (!adminKey) return;
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/admin/perfumes`, {
        params: { search: q, page: p, limit: LIMIT, key: adminKey }
      });
      setItems(res.data.items);
      setTotal(res.data.total);
      setPage(res.data.page);
      setPages(res.data.pages);
    } catch (err: any) {
      if (err.response?.status === 401) {
        setAuthenticated(false);
        sessionStorage.removeItem('admin_key');
      }
    } finally {
      setLoading(false);
    }
  }, [adminKey]);

  useEffect(() => {
    if (authenticated) fetch(search, page);
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated) return;
    const t = setTimeout(() => { setPage(1); fetch(search, 1); }, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        name: form.name,
        brand: form.brand,
        image: form.image,
        accords: form.accords.split(',').map(s => s.trim()).filter(Boolean),
        description: form.description,
        gender: form.gender,
        year: form.year,
        url: form.url,
        pyramid_top: form.pyramid_top.split(',').map(s => s.trim()).filter(Boolean),
        pyramid_middle: form.pyramid_middle.split(',').map(s => s.trim()).filter(Boolean),
        pyramid_base: form.pyramid_base.split(',').map(s => s.trim()).filter(Boolean),
      };

      if (editingId) {
        await axios.put(`${API_BASE}/admin/perfumes/${editingId}`, payload, { params: { key: adminKey } });
      } else {
        await axios.post(`${API_BASE}/admin/perfumes`, payload, { params: { key: adminKey } });
      }
      setShowForm(false);
      setEditingId(null);
      setForm(EMPTY_FORM);
      fetch(search, page);
    } catch (err) {
      console.error("Save error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await axios.delete(`${API_BASE}/admin/perfumes/${deleteId}`, { params: { key: adminKey } });
      setDeleteId(null);
      fetch(search, page);
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const openEdit = (item: PerfumeItem) => {
    setForm({
      name: item.name,
      brand: item.brand,
      image: item.image,
      accords: (item.accords || []).join(', '),
      description: item.description || '',
      gender: item.gender || 'unisex',
      year: item.year || '',
      url: '',
      pyramid_top: (item.pyramid_top || []).join(', '),
      pyramid_middle: (item.pyramid_middle || []).join(', '),
      pyramid_base: (item.pyramid_base || []).join(', '),
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  if (!authenticated) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="w-screen h-screen flex items-center justify-center p-8"
      >
        <div className="max-w-sm w-full text-center space-y-8">
          <ShieldAlert size={48} className="text-amber-600/60 mx-auto" strokeWidth={1.5} />
          <h1 className="text-2xl font-extralight uppercase tracking-[0.3em] text-gray-900">Admin Access</h1>
          <input
            ref={keyInputRef}
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && verifyKey(adminKey)}
            placeholder="Enter admin key"
            className="w-full bg-gray-100 border border-gray-300 rounded-full py-4 px-6 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all text-center tracking-wider"
          />
          {keyError && <p className="text-red-600 text-xs uppercase tracking-[0.3em]">{keyError}</p>}
          <button
            onClick={() => verifyKey(adminKey)}
            className="px-10 py-3 bg-gray-200 border border-gray-300 rounded-full text-xs uppercase tracking-[0.3em] text-gray-700 hover:text-gray-900 hover:border-amber-500/30 transition-all"
          >
            Unlock
          </button>
          <button onClick={onBack} className="block mx-auto text-[10px] text-gray-600 hover:text-gray-900 uppercase tracking-[0.3em] transition-colors">
            Back
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-screen h-screen flex flex-col p-8 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6 shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-3 text-gray-600 hover:text-gray-900 transition-all p-3 glass-morphism rounded-full hover:border-amber-500/30"
        >
          <ArrowLeft size={20} strokeWidth={1.5} />
        </button>
        <h1 className="text-2xl font-extralight uppercase tracking-[0.3em] text-gray-900 flex items-center gap-3">
          <ShieldAlert size={22} className="text-amber-600/70" strokeWidth={1.5} />
          Admin Dashboard
        </h1>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-gray-600 uppercase tracking-[0.3em]">{total} perfumes</span>
        </div>
      </div>

      {/* Search + Add */}
      <div className="flex items-center gap-4 mb-6 shrink-0 max-w-2xl">
        <div className="relative grow">
          <Search size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 pointer-events-none" strokeWidth={1.5} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search..."
            className="w-full bg-gray-100 border border-gray-300 rounded-full py-3 pl-10 pr-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all"
          />
        </div>
        <button
          onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true); }}
          className="flex items-center gap-2 px-5 py-3 bg-amber-100 border border-amber-300 rounded-full text-xs uppercase tracking-[0.2em] text-amber-700 hover:bg-amber-200 transition-all shrink-0"
        >
          <Plus size={14} strokeWidth={2} />
          Add
        </button>
      </div>

      {/* Table */}
      <div className="grow overflow-y-auto custom-scrollbar">
        {loading ? (
          <div className="flex items-center justify-center h-full text-gray-600 text-xs uppercase tracking-[0.3em]">Loading...</div>
        ) : items.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-600 text-xs uppercase tracking-[0.3em]">No perfumes found</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="text-[9px] uppercase tracking-[0.3em] text-gray-700 sticky top-0 bg-gray-50 border-b border-gray-300">
              <tr className="border-b border-white/5">
                <th className="py-3 pr-4 font-medium w-16">Image</th>
                <th className="py-3 pr-4 font-medium">Name</th>
                <th className="py-3 pr-4 font-medium">Brand</th>
                <th className="py-3 pr-4 font-medium hidden md:table-cell">Gender</th>
                <th className="py-3 pr-4 font-medium hidden md:table-cell">Accords</th>
                <th className="py-3 pr-4 font-medium w-24">Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-gray-200 hover:bg-gray-50 transition-colors">
                  <td className="py-2 pr-4">
                    {item.image ? (
                      <img src={item.image} alt="" className="w-10 h-12 object-contain rounded" />
                    ) : (
                      <div className="w-10 h-12 bg-gray-200 rounded flex items-center justify-center text-gray-600 text-[8px]">N/A</div>
                    )}
                  </td>
                  <td className="py-2 pr-4 text-gray-900 text-xs truncate max-w-48">{item.name}</td>
                  <td className="py-2 pr-4 text-gray-700 text-[11px]">{item.brand}</td>
                  <td className="py-2 pr-4 text-gray-600 text-[10px] hidden md:table-cell uppercase">{item.gender}</td>
                  <td className="py-2 pr-4 hidden md:table-cell">
                    <div className="flex flex-wrap gap-1">
                      {(item.accords || []).slice(0, 3).map(a => (
                        <span key={a} className="text-[8px] text-gray-700 bg-gray-200 px-1.5 py-0.5 rounded">{a}</span>
                      ))}
                    </div>
                  </td>
                  <td className="py-2">
                    <div className="flex items-center gap-1.5">
                      <button onClick={() => openEdit(item)} className="p-1.5 text-gray-600 hover:text-amber-600 transition-colors" title="Edit">
                        <Edit3 size={14} strokeWidth={1.5} />
                      </button>
                      <button onClick={() => setDeleteId(item.id)} className="p-1.5 text-gray-600 hover:text-red-600 transition-colors" title="Delete">
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6 shrink-0">
          <button onClick={() => fetch(search, page - 1)} disabled={page <= 1}
            className="p-2 glass-morphism rounded-full disabled:opacity-20 disabled:cursor-not-allowed hover:border-amber-500/30 transition-all">
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
          <span className="text-[10px] text-gray-600 uppercase tracking-[0.3em]">{page} / {pages}</span>
          <button onClick={() => fetch(search, page + 1)} disabled={page >= pages}
            className="p-2 glass-morphism rounded-full disabled:opacity-20 disabled:cursor-not-allowed hover:border-amber-500/30 transition-all">
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Add/Edit Modal */}
      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowForm(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-lg max-h-[90vh] glass-morphism rounded-3xl border border-gray-300 overflow-y-auto custom-scrollbar p-8 space-y-5 bg-white shadow-lg">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-light uppercase tracking-[0.2em] text-gray-900">{editingId ? 'Edit' : 'Add'} Perfume</h2>
                <button onClick={() => setShowForm(false)} className="p-1.5 text-gray-600 hover:text-gray-900 transition-colors">
                  <X size={18} strokeWidth={1.5} />
                </button>
              </div>

              {!editingId && (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="grow relative">
                      <input value={scrapeUrl} onChange={e => { setScrapeUrl(e.target.value); setScrapeError(''); }}
                        placeholder="Paste Fragrantica URL to auto-fill..."
                        className={`w-full bg-gray-100 border rounded-xl py-2.5 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none transition-all ${scrapeError ? 'border-red-400' : 'border-gray-300 focus:border-amber-500/50'}`} />
                      {scrapeError && (
                        <p className="absolute -bottom-5 left-0 text-red-500 text-[10px] tracking-wider whitespace-nowrap">{scrapeError}</p>
                      )}
                    </div>
                    <button onClick={async () => {
                      if (!scrapeUrl.trim()) return;
                      setImporting(true);
                      setScrapeError('');
                      try {
                        const res = await axios.post(`${API_BASE}/admin/scrape-fragrantica`,
                          { url: scrapeUrl.trim() },
                          { params: { key: adminKey } }
                        );
                        const d = res.data;
                        setForm({
                          name: d.name || '',
                          brand: d.brand || '',
                          image: d.image || '',
                          accords: (d.accords || []).join(', '),
                          description: d.description || '',
                          gender: d.gender || 'unisex',
                          year: d.year || '',
                          url: d.url || '',
                          pyramid_top: (d.pyramid_top || []).join(', '),
                          pyramid_middle: (d.pyramid_middle || []).join(', '),
                          pyramid_base: (d.pyramid_base || []).join(', '),
                        });
                        setScrapeUrl('');
                      } catch (err: any) {
                        setScrapeError(err.response?.data?.detail || 'Scraping failed');
                      } finally {
                        setImporting(false);
                      }
                    }} disabled={importing}
                      className="px-4 py-2 bg-blue-600/80 hover:bg-blue-600 disabled:bg-gray-300 text-white rounded-xl text-xs uppercase tracking-[0.2em] transition-all shrink-0">
                      {importing ? '...' : 'Import'}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <input placeholder="Name" value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                <input placeholder="Brand" value={form.brand} onChange={e => setForm({...form, brand: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                <div className="col-span-2 flex gap-2">
                  <input placeholder="Image URL" value={form.image} onChange={e => setForm({...form, image: e.target.value})}
                    className="grow bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                  <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploading(true);
                      try {
                        const fd = new FormData();
                        fd.append('file', file);
                        const res = await axios.post(`${API_BASE}/admin/upload-image`, fd, {
                          params: { key: adminKey },
                          headers: { 'Content-Type': 'multipart/form-data' },
                        });
                        setForm(p => ({...p, image: res.data.url}));
                      } catch (err: any) {
                        console.error('Upload failed', err);
                      } finally {
                        setUploading(false);
                        if (fileInputRef.current) fileInputRef.current.value = '';
                      }
                    }}
                    className="hidden" />
                  <button onClick={() => fileInputRef.current?.click()} disabled={uploading}
                    className="px-3 py-3 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-200 text-gray-700 rounded-xl text-xs uppercase tracking-[0.2em] transition-all shrink-0">
                    {uploading ? '...' : 'Upload'}
                  </button>
                </div>
                <select value={form.gender} onChange={e => setForm({...form, gender: e.target.value})}
                  className="bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 focus:outline-none focus:border-amber-500/50 transition-all">
                  <option value="unisex">Unisex</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
                <input placeholder="Year" value={form.year} onChange={e => setForm({...form, year: e.target.value})}
                  className="bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                <input placeholder="URL (Fragrantica)" value={form.url} onChange={e => setForm({...form, url: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                <input placeholder="Accords (comma separated)" value={form.accords} onChange={e => setForm({...form, accords: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                <textarea placeholder="Description" value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all resize-none h-20" />
                <input placeholder="Top notes (comma separated)" value={form.pyramid_top} onChange={e => setForm({...form, pyramid_top: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                <input placeholder="Middle notes (comma separated)" value={form.pyramid_middle} onChange={e => setForm({...form, pyramid_middle: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
                <input placeholder="Base notes (comma separated)" value={form.pyramid_base} onChange={e => setForm({...form, pyramid_base: e.target.value})}
                  className="col-span-2 bg-gray-100 border border-gray-300 rounded-xl py-3 px-4 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all" />
              </div>

              <button onClick={handleSave} disabled={saving || !form.name || !form.brand}
                className="w-full py-3 bg-amber-600 hover:bg-amber-700 disabled:bg-gray-300 disabled:text-gray-500 text-white rounded-xl text-xs uppercase tracking-[0.3em] transition-all font-medium">
                {saving ? 'Saving...' : editingId ? 'Update Perfume' : 'Add Perfume'}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteId && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setDeleteId(null)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="relative glass-morphism rounded-2xl border border-gray-300 p-8 text-center max-w-sm w-full space-y-5 bg-white shadow-lg">
              <Trash2 size={36} className="text-red-600/70 mx-auto" strokeWidth={1.5} />
              <p className="text-sm text-gray-700">Delete this perfume? This cannot be undone.</p>
              <div className="flex gap-3 justify-center">
                <button onClick={() => setDeleteId(null)}
                  className="px-6 py-2 border border-gray-300 rounded-full text-xs text-gray-600 hover:text-gray-900 transition-all uppercase tracking-[0.2em]">
                  Cancel
                </button>
                <button onClick={handleDelete}
                  className="px-6 py-2 bg-red-100 border border-red-300 rounded-full text-xs text-red-700 hover:bg-red-200 transition-all uppercase tracking-[0.2em]">
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
