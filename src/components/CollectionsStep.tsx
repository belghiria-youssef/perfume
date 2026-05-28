import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ArrowLeft, X, ChevronLeft, ChevronRight } from 'lucide-react';
import axios from 'axios';

interface PerfumeItem {
  id: string;
  name: string;
  brand: string;
  image: string;
  accords: string[];
  pyramid: { top: string[]; middle: string[]; base: string[] };
  description: string;
}

interface CollectionsStepProps {
  onBack: () => void;
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";
const LIMIT = 18;

export const CollectionsStep: React.FC<CollectionsStepProps> = ({ onBack }) => {
  const [items, setItems] = useState<PerfumeItem[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<PerfumeItem | null>(null);

  const fetchPerfumes = useCallback(async (q: string, p: number) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/perfumes`, {
        params: { search: q, page: p, limit: LIMIT }
      });
      setItems(res.data.items);
      setPage(res.data.page);
      setPages(res.data.pages);
    } catch (err) {
      console.error("Failed to fetch perfumes:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchPerfumes(search, 1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search, fetchPerfumes]);

  useEffect(() => {
    fetchPerfumes(search, page);
  }, []);

  return (
    <motion.div
      key="collections"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-screen h-screen flex flex-col p-8 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-8 shrink-0">
        <button
          onClick={onBack}
          className="flex items-center gap-3 text-gray-600 hover:text-gray-900 transition-all p-3 glass-morphism rounded-full hover:border-amber-500/30"
        >
          <ArrowLeft size={20} strokeWidth={1.5} />
        </button>
        <h1 className="text-2xl font-extralight uppercase tracking-[0.3em] text-gray-900">
          Collections
        </h1>
        <div className="w-14" />
      </div>

      {/* Search */}
      <div className="relative max-w-md w-full mx-auto mb-10 shrink-0">
        <Search size={16} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" strokeWidth={1.5} />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name or brand..."
          className="w-full bg-gray-100 border border-gray-300 rounded-full py-4 pl-14 pr-6 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all tracking-wider"
        />
        {search && (
          <button
            onClick={() => setSearch('')}
            className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Grid */}
      <div className="grow overflow-y-auto custom-scrollbar px-2">
        {loading && items.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-600 text-sm uppercase tracking-[0.3em]">Loading...</div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-gray-600 text-sm uppercase tracking-[0.3em]">No perfumes found</div>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 auto-rows-max">
            {items.map((item, i) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                onClick={() => setSelected(item)}
                className="glass-morphism rounded-2xl p-5 hover:border-amber-500/20 transition-all duration-300 text-left group bg-white border border-gray-300"
              >
                <div className="aspect-3/4 mb-4 flex items-center justify-center bg-gray-100 rounded-xl overflow-hidden">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="text-gray-600 text-[10px] uppercase tracking-widest">No Image</div>
                  )}
                </div>
                <h3 className="text-sm font-light truncate text-gray-900 group-hover:text-amber-600 transition-colors">{item.name}</h3>
                <p className="text-[10px] text-gray-600 uppercase tracking-wider mt-1 truncate">{item.brand}</p>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8 shrink-0">
          <button
            onClick={() => fetchPerfumes(search, page - 1)}
            disabled={page <= 1}
            className="p-2 glass-morphism rounded-full disabled:opacity-20 disabled:cursor-not-allowed hover:border-amber-500/30 transition-all"
          >
            <ChevronLeft size={18} strokeWidth={1.5} />
          </button>
          <span className="text-xs text-gray-600 uppercase tracking-[0.3em]">
            {page} / {pages}
          </span>
          <button
            onClick={() => fetchPerfumes(search, page + 1)}
            disabled={page >= pages}
            className="p-2 glass-morphism rounded-full disabled:opacity-20 disabled:cursor-not-allowed hover:border-amber-500/30 transition-all"
          >
            <ChevronRight size={18} strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setSelected(null)} />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-2xl max-h-[85vh] glass-morphism rounded-3xl border border-gray-300 overflow-hidden overflow-y-auto custom-scrollbar bg-white shadow-lg"
            >
              <button
                onClick={() => setSelected(null)}
                className="absolute top-4 right-4 z-10 p-2 glass-morphism rounded-full hover:border-amber-500/30 transition-all"
              >
                <X size={18} strokeWidth={1.5} />
              </button>

              <div className="flex flex-col md:flex-row">
                <div className="md:w-72 shrink-0 p-8 flex items-center justify-center bg-gray-100">
                  {selected.image ? (
                    <img
                      src={selected.image}
                      alt={selected.name}
                      className="w-full h-auto object-contain max-h-80"
                    />
                  ) : (
                    <div className="text-gray-600 text-xs uppercase tracking-widest">No Image</div>
                  )}
                </div>
                <div className="grow p-8 space-y-6">
                  <div>
                    <h2 className="text-2xl font-light text-gray-900">{selected.name}</h2>
                    <p className="text-sm text-gray-600 uppercase tracking-[0.3em] mt-1">{selected.brand}</p>
                  </div>

                  {selected.description && (
                    <p className="text-xs text-gray-700 leading-relaxed">{selected.description}</p>
                  )}

                  {(selected.accords?.length > 0) && (
                    <div className="space-y-2">
                      <p className="text-[9px] uppercase tracking-[0.5em] text-amber-600/70 font-bold">Accords</p>
                      <div className="flex flex-wrap gap-2">
                        {selected.accords.slice(0, 8).map((a) => (
                          <span key={a} className="px-3 py-1 bg-gray-100 border border-gray-300 rounded-lg text-[9px] uppercase tracking-widest text-gray-600">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selected.pyramid && (
                    <div className="space-y-2">
                      <p className="text-[9px] uppercase tracking-[0.5em] text-amber-600/70 font-bold">Pyramid</p>
                      <div className="grid grid-cols-3 gap-4">
                        {(['top', 'middle', 'base'] as const).map((level) => (
                          <div key={level}>
                            <p className="text-[8px] text-gray-600 uppercase font-black tracking-widest mb-1">{level}</p>
                            <div className="flex flex-col gap-0.5">
                              {(selected.pyramid?.[level] || []).slice(0, 4).map((note) => (
                                <span key={note} className="text-[11px] font-light text-gray-700 truncate">{note}</span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
