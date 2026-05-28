import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Library, Bot, ChevronRight } from 'lucide-react';
import logoImg from '../assets/logo.png';

interface WelcomeStepProps {
  onStart: () => void;
  onCollections: () => void;
  onAskAI: () => void;
}

export const WelcomeStep: React.FC<WelcomeStepProps> = ({ onStart, onCollections, onAskAI }) => {
  return (
    <motion.div
      key="welcome"
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      className="relative w-full text-center px-6"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-24 -left-28 h-72 w-72 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="absolute top-0 right-0 h-96 w-96 rounded-full bg-rose-100/70 blur-3xl" />
        <div className="absolute bottom-0 left-10 h-60 w-60 rounded-full bg-emerald-100/60 blur-3xl" />
        <div className="absolute bottom-0 right-16 h-80 w-80 rounded-full bg-amber-100/60 blur-3xl" />
      </div>

      <div className="mx-auto flex flex-col items-center justify-center w-full max-w-2xl py-2">
        <motion.div 
          animate={{ y: [0, -10, 0] }} 
          transition={{ repeat: Infinity, duration: 6 }} 
          className="mb-4 mx-auto flex justify-center"
        >
          <img src={logoImg} alt="Perfume Logo" className="h-32 sm:h-40 w-auto" />
        </motion.div>

        <div className="mb-6 space-y-2">
          <h1 className="text-3xl sm:text-4xl text-slate-800 font-display">
            Welcome{' '}
            <span className="font-script text-amber-500 text-4xl sm:text-5xl align-middle">back!</span>
          </h1>
          <div className="flex items-center justify-center gap-4 text-amber-400/80">
            <span className="h-px w-10 bg-amber-200/80" />
            <span className="text-xs">*</span>
            <span className="h-px w-10 bg-amber-200/80" />
          </div>
          <p className="text-sm text-slate-500 font-body">
            Experience a personalized journey to uncover your signature scent.
          </p>
        </div>

        <div className="mx-auto flex w-full flex-col gap-3">
          <button 
            onClick={onStart} 
            className="group flex items-center justify-between rounded-3xl border border-amber-200/70 bg-white/90 px-5 py-4 text-left shadow-lg shadow-amber-100/60 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-xl"
          >
            <span className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                <Sparkles size={18} strokeWidth={1.5} />
              </span>
              <span className="flex flex-col">
                <span className="text-base font-semibold text-slate-800">Scan Your Face</span>
                <span className="text-sm text-slate-500">Find fragrances that match your vibe</span>
              </span>
            </span>
            <ChevronRight size={22} className="text-amber-500 transition-transform group-hover:translate-x-1" />
          </button>

          <button 
            onClick={onCollections}
            className="group flex items-center justify-between rounded-3xl border border-gray-200/80 bg-white/90 px-5 py-4 text-left shadow-lg shadow-gray-200/60 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-xl"
          >
            <span className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                <Library size={18} strokeWidth={1.5} />
              </span>
              <span className="flex flex-col">
                <span className="text-base font-semibold text-slate-800">Collections</span>
                <span className="text-sm text-slate-500">Explore our premium collections</span>
              </span>
            </span>
            <ChevronRight size={22} className="text-emerald-500 transition-transform group-hover:translate-x-1" />
          </button>

          <button 
            onClick={onAskAI}
            className="group flex items-center justify-between rounded-3xl border border-gray-200/80 bg-white/90 px-5 py-4 text-left shadow-lg shadow-gray-200/60 backdrop-blur transition duration-300 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-xl"
          >
            <span className="flex items-center gap-4">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100 text-violet-600">
                <Bot size={18} strokeWidth={1.5} />
              </span>
              <span className="flex flex-col">
                <span className="text-base font-semibold text-slate-800">Ask AI</span>
                <span className="text-sm text-slate-500">Get personalized fragrance advice</span>
              </span>
            </span>
            <ChevronRight size={22} className="text-violet-500 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};
