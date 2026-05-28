import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import type { RecommendationData } from '../App';

interface RevealStepProps {
  recommendations: RecommendationData[];
  carouselIndex: number;
  setCarouselIndex: React.Dispatch<React.SetStateAction<number>>;
  onConclude: () => void;
}

export const RevealStep: React.FC<RevealStepProps> = ({
  recommendations,
  carouselIndex,
  setCarouselIndex,
  onConclude
}) => {
  const [direction, setDirection] = useState(0);

  const goNext = () => {
    setDirection(1);
    setCarouselIndex((prev) => (prev + 1) % recommendations.length);
  };

  const goPrev = () => {
    setDirection(-1);
    setCarouselIndex((prev) => (prev - 1 + recommendations.length) % recommendations.length);
  };

  const variants = {
    enter: (dir: number) => ({ x: dir > 0 ? 300 : -300, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? -300 : 300, opacity: 0 }),
  };

  return (
    <motion.div 
      key="reveal" 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-screen h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden"
    >
      
      {/* 2. Main Signature Card */}
      <div className="w-full max-w-300 flex items-center justify-center relative">
        <AnimatePresence mode="popLayout" custom={direction}>
          <motion.div
            key={carouselIndex}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: 'spring', stiffness: 260, damping: 30, mass: 1 }}
            className="w-full glass-morphism rounded-[4rem] overflow-hidden border border-gray-300 shadow-lg flex items-stretch h-150 relative bg-white"
          >
            {/* Left Image Container */}
            <div className="w-lg h-128 min-w-lg m-auto ml-10 flex items-center justify-center relative bg-gray-100 rounded-3xl border border-gray-300 overflow-hidden">
              <div className="w-full h-full p-12 flex items-center justify-center">
                {recommendations[carouselIndex].image ? (
                  <img 
                    src={recommendations[carouselIndex].image} 
                    alt={recommendations[carouselIndex].name} 
                    className="max-w-full max-h-full object-contain drop-shadow-[0_40px_80px_rgba(0,0,0,0.1)]" 
                  />
                ) : (
                  <Sparkles size={160} className="text-amber-500/20" />
                )}
              </div>
            </div>

            {/* Right: Detailed Content */}
            <div className="grow p-16 flex flex-col justify-between overflow-hidden">
              <div className="space-y-10">
                <div className="space-y-1">
                  <h4 className="text-3xl font-extralight uppercase text-gray-900 leading-tight truncate">
                    {recommendations[carouselIndex].name}
                  </h4>
                  <p className="text-base text-gray-600 tracking-[0.3em] uppercase font-light">
                    {recommendations[carouselIndex].brand}
                  </p>
                </div>
                
                <div className="space-y-8">
                  <p className="text-[10px] uppercase tracking-[0.5em] text-amber-600/70 font-bold border-b border-gray-300 pb-2 inline-block">Olfactive Architecture</p>
                  <div className="grid grid-cols-3 gap-6 text-left">
                    {(['top', 'middle', 'base'] as const).map((level) => (
                      <div key={level} className="space-y-2">
                        <p className="text-[9px] text-gray-600 uppercase font-black tracking-widest">{level}</p>
                        <div className="flex flex-col gap-2">
                          {(recommendations[carouselIndex].pyramid?.[level] || []).slice(0, 3).map((note: string) => (
                            <span key={note} className="text-[12px] font-light text-gray-700 block truncate">{note}</span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="space-y-4 pt-4 border-t border-white/5 text-left">
                    <p className="text-[10px] uppercase tracking-[0.5em] text-amber-600/70 font-bold border-b border-gray-300 pb-2 inline-block">Key Accords</p>
                    <div className="flex flex-wrap gap-2">
                      {recommendations[carouselIndex].accords?.slice(0, 5).map((accord: string) => (
                        <span key={accord} className="px-4 py-1.5 bg-gray-100 border border-gray-300 rounded-lg text-[9px] uppercase tracking-widest text-gray-600 hover:text-gray-900 transition-all">
                          {accord}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Conclude Button Inside Card */}
              <button 
                onClick={onConclude} 
                className="w-fit py-4 px-12 border border-gray-300 hover:border-amber-500/30 text-gray-600 hover:text-amber-600 transition-all uppercase tracking-[0.6em] text-[10px] rounded-full font-bold self-end bg-gray-50 hover:bg-gray-100"
              >
                Conclude Journey
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Arrows - vertically centered on card edges */}
        <button 
          onClick={goPrev}
          className="absolute -left-6 top-1/2 -translate-y-1/2 p-4 glass-morphism rounded-full hover:bg-gray-100 hover:border-amber-500/40 hover:text-amber-600 z-50 text-gray-600 border border-gray-300 transition-all duration-300 hover:scale-110 hover:shadow-[0_0_25px_rgba(217,119,6,0.2)]"
        >
          <ChevronLeft size={24} strokeWidth={1.5} />
        </button>
        
        <button 
          onClick={goNext}
          className="absolute -right-6 top-1/2 -translate-y-1/2 p-4 glass-morphism rounded-full hover:bg-gray-100 hover:border-amber-500/40 hover:text-amber-600 z-50 text-gray-600 border border-gray-300 transition-all duration-300 hover:scale-110 hover:shadow-[0_0_25px_rgba(217,119,6,0.2)]"
        >
          <ChevronRight size={24} strokeWidth={1.5} />
        </button>
      </div>
    </motion.div>
  );
};
