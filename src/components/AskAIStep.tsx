import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Sparkles, Bot, X } from 'lucide-react';
import axios from 'axios';

interface AskResult {
  id: string;
  name: string;
  brand: string;
  image: string;
  accords: string[];
  pyramid: { top: string[]; middle: string[]; base: string[] };
  explanation: string;
  description: string;
}

interface AskAIStepProps {
  onBack: () => void;
}

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000/api";

export const AskAIStep: React.FC<AskAIStepProps> = ({ onBack }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AskResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState<AskResult | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = async (overrideQuery?: string) => {
    const q = overrideQuery ?? query;
    if (!q.trim() || loading) return;
    setQuery(q);
    setLoading(true);
    setError('');
    setResults([]);
    try {
      const res = await axios.post(`${API_BASE}/ask-ai`, { query: q.trim() });
      setResults(res.data.results || []);
    } catch (err) {
      setError('Failed to get suggestions. Please try again.');
      console.error("Ask AI error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit();
  };

  return (
    <motion.div
      key="ask-ai"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="w-screen h-screen flex flex-col p-8 overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-center mb-8 shrink-0 relative">
        <button
          onClick={onBack}
          className="absolute left-0 flex items-center gap-3 text-gray-600 hover:text-gray-900 transition-all p-3 glass-morphism rounded-full hover:border-amber-500/30"
        >
          <ArrowLeft size={20} strokeWidth={1.5} />
        </button>
        <h1 className="text-2xl font-extralight uppercase tracking-[0.2em] text-gray-900">
          Ask AI Perfumer
        </h1>
      </div>

      {/* Input */}
      <div className="relative max-w-2xl w-full mx-auto mb-10 shrink-0">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask the AI perfumer... (e.g. 'a woody scent for summer nights')"
          className="w-full bg-gray-100 border border-gray-300 rounded-full py-5 pl-8 pr-20 text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:border-amber-500/50 transition-all tracking-wider"
        />
        <button
          onClick={() => handleSubmit()}
          disabled={!query.trim() || loading}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-3 bg-amber-600/80 hover:bg-amber-600 disabled:bg-zinc-800 disabled:text-zinc-600 text-white rounded-full transition-all disabled:cursor-not-allowed"
        >
          <Send size={16} strokeWidth={1.5} />
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center gap-3 text-gray-600 text-sm uppercase tracking-[0.3em] mb-10 shrink-0">
          <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}>
            <Sparkles size={16} className="text-amber-600/80" />
          </motion.div>
          The AI is composing your scent...
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-center text-red-600 text-xs uppercase tracking-[0.3em] mb-6 shrink-0">{error}</div>
      )}

      {/* Results */}
      <div className="grow overflow-y-auto custom-scrollbar px-2 max-w-5xl w-full mx-auto">
        {results.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 auto-rows-max">
            {results.map((item, i) => (
              <motion.button
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                onClick={() => setSelected(item)}
                className="glass-morphism rounded-2xl overflow-hidden border border-gray-200 hover:border-amber-500/30 transition-all duration-300 text-left w-full"
              >
                {/* Image */}
                <div className="h-56 flex items-center justify-center bg-gray-100 p-6">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="max-w-full max-h-full object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.1)]"
                    />
                  ) : (
                    <Sparkles size={60} className="text-amber-500/15" />
                  )}
                </div>

                {/* Info */}
                <div className="p-5 space-y-3">
                  <div>
                    <h3 className="text-base font-light text-gray-900 truncate">{item.name}</h3>
                    <p className="text-[10px] text-gray-600 uppercase tracking-[0.3em]">{item.brand}</p>
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-relaxed italic border-l-2 border-amber-500/20 pl-3">
                    {item.explanation}
                  </p>

                  {item.accords?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {item.accords.slice(0, 4).map((a) => (
                        <span key={a} className="px-2.5 py-0.5 bg-gray-100 border border-gray-300 rounded text-[8px] uppercase tracking-widest text-gray-600">
                          {a}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.button>
            ))}
          </div>
        )}

        {/* Empty state */}
        {!loading && results.length === 0 && !error && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
              className="mb-8"
            >
              <div className="w-20 h-20 rounded-full glass-morphism flex items-center justify-center border border-amber-500/15">
                <Bot size={36} className="text-amber-600/60" strokeWidth={1.2} />
              </div>
            </motion.div>
            <h2 className="text-lg font-light text-gray-700 mb-3 tracking-wide">
              What are you looking for?
            </h2>
            <p className="text-xs text-gray-600 max-w-lg leading-relaxed mb-10 tracking-wider">
              A scent for a season. A note you love. A feeling you want to wear. 
              <br />Tell the AI and let it compose the perfect selection for you.
            </p>
            <div className="flex flex-wrap justify-center gap-2.5 max-w-xl">
              {[
                "Summer Evening",
                "Fresh & Green",
                "Date Night",
                "Bold & Statement",
                "Winter Cozy",
                "Office Safe",
                "Warm & Sweet",
                "Aquatic Marine",
              ].map((label) => (
                <button
                  key={label}
                  onClick={() => handleSubmit(`A ${label.toLowerCase()} fragrance`)}
                  className="px-5 py-2.5 glass-morphism rounded-full border border-gray-300 hover:border-amber-500/30 hover:bg-gray-50 transition-all duration-200 text-xs text-gray-600 hover:text-gray-900 tracking-wide"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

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
                    <Sparkles size={60} className="text-amber-500/10" />
                  )}
                </div>
                <div className="grow p-8 space-y-6">
                  <div>
                    <h2 className="text-2xl font-light text-gray-900">{selected.name}</h2>
                    <p className="text-sm text-gray-600 uppercase tracking-[0.3em] mt-1">{selected.brand}</p>
                  </div>

                  <p className="text-[11px] text-zinc-400 leading-relaxed italic border-l-2 border-amber-500/20 pl-3">
                    {selected.explanation}
                  </p>

                  {selected.description && (
                    <p className="text-xs text-gray-700 leading-relaxed">{selected.description}</p>
                  )}

                  {selected.accords?.length > 0 && (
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
