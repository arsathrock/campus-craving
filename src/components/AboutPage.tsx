import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Github, Globe, Send, ShieldCheck, X, ZoomIn } from 'lucide-react';

interface AboutPageProps {
  isDarkMode: boolean;
  viewMode: 'phone' | 'website';
}

export default function AboutPage({ isDarkMode, viewMode }: AboutPageProps) {
  // Use the exact generated image path
  const founderImage = '/src/assets/images/founder_arsath_suhail_1782396166817.jpg';
  const [isImageOpen, setIsImageOpen] = useState(false);

  const textColor = 'text-white';
  const textMuted = 'text-white/60';
  const textSubtle = 'text-white/40';
  const cardBg = isDarkMode ? 'bg-[#1E1E1E] border-white/5' : 'bg-white border-stone-200 shadow-md';

  return (
    <div className="space-y-4">
      {/* Page Header - Extremely Compact */}
      <div className={`flex flex-col items-center justify-center border-b pb-2 gap-2 ${isDarkMode ? 'border-white/5' : 'border-stone-100'}`}>
        <div className="text-center">
          <h2 className={`text-base font-black tracking-tight ${textColor}`}>About the Creator</h2>
          <p className={`text-[10px] ${textMuted}`}>The mind behind Semmaaa Cravings</p>
        </div>
        
      </div>

      {/* Founder Interactive Showcase Card - Sleek, Compact & Space-Efficient */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className={`rounded-2xl p-4 border ${cardBg} overflow-hidden relative`}
      >
        {/* Subtle decorative ambient lights */}
        <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-red-500/5 rounded-full blur-xl pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 relative">
          
          {/* Portrait with sleek ring */}
          <div className="relative shrink-0">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="absolute -inset-1 rounded-full bg-gradient-to-tr from-amber-500 via-orange-500 to-red-500 blur-[2px] opacity-60"
            />
            <div 
              onClick={() => setIsImageOpen(true)}
              className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-white shadow-lg bg-stone-100 cursor-pointer group/img"
            >
              <img
                src={founderImage}
                alt="Arsath Suhail - Founder"
                className="w-full h-full object-cover transform group-hover/img:scale-105 transition-transform duration-500"
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = "src\\assets\\images\\Screenshot_2026-02-05-15-54-17-68_6012fa4d4ddec268fc5c7112cbb265e7.jpg";
                }}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                <ZoomIn className="w-5 h-5 text-amber-400" />
              </div>
            </div>
            
            <div className="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 bg-red-600 text-white font-mono font-black text-[7px] uppercase tracking-widest px-2 py-0.5 rounded-full border border-white shadow shadow-black/20 whitespace-nowrap">
              FOUNDER
            </div>
          </div>

          {/* Bio Info - Space-efficient typography */}
          <div className="flex-1 space-y-2 text-center sm:text-left">
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5">
                <h3 className={`text-base font-black tracking-tight ${textColor}`}>Arsath Suhail</h3>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </div>
              <p className="text-[9px] text-amber-500 font-mono font-black uppercase tracking-wider">Lead Software Architect</p>
            </div>

            <p className={`text-[11px] leading-relaxed ${textMuted} font-medium`}>
              Hey there! As a campus foodie, I built <strong className="text-amber-500 font-bold">Semmaaa Cravings</strong> to end long canteen lines and disappointing stock-outs. By fusing real-time availability with custom budget-planning, this platform ensures you get your favorite comfort eats faster.
            </p>

            {/* Micro Actions Row */}
            <div className="flex items-center justify-center sm:justify-start gap-2.5 pt-1">
              <span className={`text-[10px] font-bold font-sans ${textSubtle} mr-1`}>Connect:</span>
              <a
                href="https://github.com/arsathrock"
                target="_blank"
                rel="noreferrer"
                className="w-6.5 h-6.5 rounded-lg bg-stone-800 text-white flex items-center justify-center hover:bg-stone-700 transition-colors shadow border border-white/5"
                title="GitHub Profile"
              >
                <Github className="w-3 h-3" />
              </a>
              <a
                href="https://arsath.dev"
                target="_blank"
                rel="noreferrer"
                className="w-6.5 h-6.5 rounded-lg bg-amber-500 text-black flex items-center justify-center hover:bg-amber-400 transition-colors shadow border border-amber-400/20"
                title="Portfolio Website"
              >
                <Globe className="w-3 h-3" />
              </a>
              <a
                href="mailto:founder@semmaaa-cravings.edu"
                className="w-6.5 h-6.5 rounded-lg bg-blue-600 text-white flex items-center justify-center hover:bg-blue-500 transition-colors shadow border border-blue-500/20"
                title="Contact Email"
              >
                <Send className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Bottom Footer - Ultra compact */}
      <div className="text-center py-2">
        <p className={`text-[9px] font-mono font-bold uppercase tracking-widest ${textSubtle}`}>Semmaaa Cravings © 2026</p>
        <p className={`text-[8px] font-sans font-medium ${textSubtle} mt-0.5`}>Crafted with pride by students for students</p>
      </div>

      {/* Enlarged High-Fidelity Creator Profile Modal */}
      <AnimatePresence>
        {isImageOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-md flex items-center justify-center z-[100] p-4"
            onClick={() => setIsImageOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="relative max-w-md sm:max-w-lg w-full bg-[#161618] border border-white/10 rounded-[36px] p-6 sm:p-8 text-center shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Glowing Ambient Background Lights */}
              <div className="absolute top-[-50px] left-1/2 transform -translate-x-1/2 w-80 h-80 bg-gradient-to-tr from-amber-500/20 via-orange-600/10 to-red-600/20 rounded-full blur-3xl pointer-events-none" />

              {/* Close Button */}
              <button
                onClick={() => setIsImageOpen(false)}
                className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-white/70 hover:text-white transition-all cursor-pointer"
                title="Close View"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header Title */}
              <div className="mb-6 relative text-center">
                <span className="text-[10px] font-black font-mono tracking-widest text-amber-500 uppercase bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full inline-block">
                  CREATOR PROFILE
                </span>
              </div>

              {/* Big High-Fidelity Image Frame */}
              <div className="relative mx-auto w-56 h-56 sm:w-72 sm:h-72 mb-6">
                {/* Spinning premium boundary halo */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 25, repeat: Infinity, ease: 'linear' }}
                  className="absolute -inset-2 rounded-full bg-gradient-to-tr from-amber-500 via-orange-500 to-red-600 blur-sm opacity-80"
                />
                
                {/* Actual Image cutout box */}
                <div className="relative w-full h-full rounded-full overflow-hidden border-4 border-white shadow-2xl bg-stone-100">
                  <img
                    src={founderImage}
                    alt="Arsath Suhail - Founder & Lead Creator"
                    className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "src\\assets\\images\\Screenshot_2026-02-05-15-54-17-68_6012fa4d4ddec268fc5c7112cbb265e7.jpg";
                    }}
                  />
                </div>
              </div>

              {/* Creator details */}
              <div className="space-y-1 relative">
                <h3 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center justify-center gap-2">
                  <span>Arsath Suhail</span>
                  <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
                </h3>
                <p className="text-xs sm:text-sm text-amber-500 font-mono font-black uppercase tracking-widest">
                  Founder & Lead Software Architect
                </p>
                
             
              </div>

            
              
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

