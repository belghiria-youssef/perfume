import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Brain } from 'lucide-react';
import type { AnalysisData } from '../App';

interface ConsultantStepProps {
  analysis: AnalysisData;
  onPreference: (pref: string) => void;
  isRecommending: boolean;
}

export const ConsultantStep: React.FC<ConsultantStepProps> = ({
  analysis,
  onPreference,
  isRecommending
}) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);

  const handleClick = (option: string) => {
    setSelectedOption(option);
    onPreference(option);
  };

  return (
    <motion.div 
      key="consultant" 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      transition={{ duration: 0.8 }}
      className="w-full max-w-7xl max-h-[90vh] overflow-y-auto custom-scrollbar pr-6 grid grid-cols-12 gap-12 items-start py-8 relative z-10"
    >
      {/* Left Column: Profile Card & Insights */}
      <div className="col-span-5 space-y-8 sticky top-0">
        <div className="glass-morphism rounded-[2.5rem] p-10 flex flex-col items-center space-y-6 border border-gray-300 relative overflow-hidden text-center bg-white shadow-md">
          <div className="w-36 h-36 rounded-full border border-amber-500/30 overflow-hidden bg-amber-100 relative z-10 mx-auto">
            <img src={analysis.face_url} alt="Profile" className="w-full h-full object-cover grayscale-[0.2]" />
          </div>
          <div className="space-y-2 relative z-10">
            <p className="text-amber-600 text-[9px] uppercase tracking-[0.4em] font-bold opacity-80">Olfactive DNA</p>
            <h2 className="text-3xl font-extralight uppercase text-gray-900">{analysis.profile}</h2>
            <p className="text-gray-600 text-[10px] tracking-widest italic">{analysis.luxury_archetype}</p>
          </div>
          <div className="w-full pt-6 border-t border-gray-300">
            <p className="text-gray-600 text-[8px] uppercase tracking-widest font-bold">Emotional Spectrum</p>
            <p className="text-sm font-light text-gray-800 capitalize">{analysis.emotion}</p>
          </div>
        </div>
        
        <div className="glass-morphism rounded-4xl p-8 space-y-8 border border-gray-300 bg-gray-50 shadow-sm">
          <div className="space-y-3 text-left">
            <p className="text-[9px] uppercase tracking-[0.3em] text-amber-600 font-bold opacity-70">Traits</p>
            <div className="flex flex-wrap gap-2">
              {analysis.traits?.map((t: string) => (
                <span key={t} className="px-4 py-1.5 bg-gray-100 border border-gray-300 rounded-full text-[9px] text-gray-600 uppercase tracking-widest">{t}</span>
              ))}
            </div>
          </div>
          <div className="space-y-2 border-l border-amber-500/20 pl-4 text-left">
            <p className="text-[9px] uppercase tracking-[0.3em] text-amber-600 font-bold opacity-70">Scent Style</p>
            <p className="text-xs font-light text-gray-700 italic leading-relaxed">{analysis.fragrance_style}</p>
          </div>
        </div>
      </div>

      {/* Right Column: The Inquiry */}
      <div className="col-span-7 space-y-12 pt-4 relative z-20">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-3 px-4 py-1 rounded-full border border-amber-500/20 bg-amber-100/50">
            <div className="w-1.5 h-1.5 bg-amber-600 rounded-full animate-pulse" />
            <p className="text-amber-700 font-bold uppercase tracking-[0.4em] text-[8px]">Curator Inquiry</p>
          </div>
          <h3 className="text-5xl font-extralight leading-[1.2] text-gray-900">{analysis.question}</h3>
        </div>
        
        <div className="grid gap-5">
          {analysis.options?.map((option: string) => {
            const isSelected = selectedOption === option;
            const isOtherSelected = selectedOption !== null && !isSelected;
            return (
              <button 
                key={option} 
                onClick={() => handleClick(option)} 
                disabled={isRecommending}
                className={`flex items-center justify-between p-8 glass-morphism rounded-2xl border transition-all duration-500 text-left group relative z-30 ${
                  isSelected
                    ? 'border-amber-500/40 bg-amber-100 shadow-[0_0_30px_rgba(217,119,6,0.15)] scale-[1.02]'
                    : 'border-gray-300 hover:bg-gray-50'
                } ${isOtherSelected ? 'opacity-30 blur-[1px] pointer-events-none' : ''} ${isRecommending ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <span className={`text-lg font-light uppercase tracking-[0.2em] transition-colors duration-500 ${
                  isSelected ? 'text-amber-700' : 'text-gray-600 group-hover:text-gray-900'
                }`}>
                  {option}
                </span>
                {isSelected ? (
                  <Brain size={22} className="text-amber-600 animate-spin" />
                ) : (
                  <ArrowRight size={20} className={`transition-all ${
                    isRecommending || isOtherSelected ? 'text-gray-400' : 'text-gray-500 group-hover:text-amber-600 group-hover:translate-x-1'
                  }`} />
                )}
              </button>
            );
          })}
        </div>
        
        <div className="h-20" />
      </div>
    </motion.div>
  );
};
