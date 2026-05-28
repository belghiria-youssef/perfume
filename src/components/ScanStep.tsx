import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Brain, Sparkles } from 'lucide-react';

import type { AnalysisData } from '../App';

interface ScanStepProps {
  image: string | null;
  isScanning: boolean;
  analysis: AnalysisData | null;
  stream: MediaStream | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  analysisMessages: string[];
  analysisStep: number;
  onCapture: () => void;
  showManualCapture: boolean;
}

export const ScanStep: React.FC<ScanStepProps> = ({
  image,
  isScanning,
  analysis,
  stream,
  videoRef,
  analysisMessages,
  analysisStep,
  onCapture,
  showManualCapture
}) => {
  return (
    <motion.div 
      key="scan" 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative w-full max-w-5xl aspect-video bg-white rounded-[2.5rem] overflow-hidden shadow-2xl border border-gray-300"
    >
      {image ? (
        <img src={image} alt="Captured" className="w-full h-full object-cover" />
      ) : (
        <video
          ref={(el) => { 
            if (el && stream) { 
              el.srcObject = stream; 
              if (videoRef.current !== el) {

                videoRef.current = el; 
              }
            } 
          }}
          autoPlay playsInline muted className="w-full h-full object-cover" style={{ transform: 'scaleX(-1)' }}
        />
      )}
      
      {!image && !isScanning && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-72 h-96 border border-gray-400 rounded-[120px] relative overflow-hidden">
            <motion.div 
              animate={{ top: ['0%', '100%', '0%'] }} 
              transition={{ repeat: Infinity, duration: 3 }} 
              className="absolute inset-x-0 h-0.5 bg-amber-500/60 z-10 shadow-[0_0_15px_rgba(245,158,11,0.5)]" 
            />
          </div>
        </div>
      )}

      {!isScanning && analysis && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-amber-500/5 flex flex-col items-center justify-center backdrop-blur-[2px]">
          <div className="bg-white/80 backdrop-blur-md px-12 py-6 rounded-2xl border border-amber-500/20 flex flex-col items-center gap-4 shadow-lg">
            <Sparkles size={40} className="text-amber-600 animate-pulse" />
            <p className="text-2xl font-extralight tracking-[0.4em] uppercase text-gray-900">Profile Identified</p>
          </div>
        </motion.div>
      )}

      {isScanning && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-xl flex flex-col items-center justify-center">
          <Brain size={100} className="text-amber-600 mb-8 animate-pulse" />
          <AnimatePresence mode="wait">
            <motion.p 
              key={analysisMessages[analysisStep]} 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="text-lg font-extralight uppercase text-white tracking-[0.5em] text-center px-12"
            >
              {analysisMessages[analysisStep]}
            </motion.p>
          </AnimatePresence>
        </div>
      )}

      <div className="absolute top-12 left-12 pointer-events-none">
        <div className="flex items-center gap-3 bg-black/50 backdrop-blur-md px-5 py-2.5 rounded-full border border-gray-400">
          <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
          <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-white">
            {isScanning ? "Processing Analysis" : "Neural Scan Active"}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {showManualCapture && !isScanning && !image && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-12 inset-x-0 flex justify-center"
          >
            <button
              onClick={onCapture}
              className="group flex flex-col items-center gap-4"
            >
              <div className="w-20 h-20 bg-gray-100 hover:bg-gray-200 border border-gray-400 rounded-full flex items-center justify-center transition-all duration-500 p-1">
                <div className="w-full h-full rounded-full border-2 border-gray-400 flex items-center justify-center group-hover:scale-90 transition-transform">
                  <div className="w-12 h-12 bg-gray-900 rounded-full group-active:scale-75 transition-transform shadow-[0_0_20px_rgba(0,0,0,0.2)]" />
                </div>
              </div>
              <span className="text-[9px] uppercase tracking-[0.4em] text-gray-600 font-bold group-hover:text-gray-900 transition-colors">Capture</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
