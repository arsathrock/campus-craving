import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Utensils } from 'lucide-react';

interface SplashScreenProps {
  onDismiss: () => void;
}

// Creative Cartoon Fire Component with Waving Flame Layers & Floating Glowing Embers
const CartoonFire = () => {
  return (
    <div className="relative w-40 h-40 flex items-center justify-center mb-4">
      {/* Sparkles / Glowing Embers floating up from the fire */}
      {[...Array(8)].map((_, i) => {
        const randomXOffset = (i - 3.5) * 12; // Spread across the base
        const duration = 1.2 + Math.random() * 1.4;
        const delay = i * 0.25;
        const size = Math.random() * 7 + 4;
        return (
          <motion.div
            key={i}
            className="absolute bg-amber-400 rounded-full shadow-[0_0_12px_#ffcc00] pointer-events-none"
            style={{
              width: size,
              height: size,
              bottom: '24%',
              x: randomXOffset,
            }}
            animate={{
              y: [-10, -95 - Math.random() * 60],
              x: [randomXOffset, randomXOffset + (Math.random() - 0.5) * 45],
              opacity: [0, 1, 0.9, 0],
              scale: [0.4, 1.3, 0.4],
            }}
            transition={{
              duration: duration,
              repeat: Infinity,
              delay: delay,
              ease: 'easeOut',
            }}
          />
        );
      })}

      {/* SVG Stylized Cartoon Fire */}
      <svg
        viewBox="0 0 100 120"
        className="w-36 h-36 filter drop-shadow-[0_8px_20px_rgba(239,68,68,0.55)] pointer-events-none"
      >
        <defs>
          {/* Flame Gradients for ultra-polished look */}
          <linearGradient id="outerFlameGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#b91c1c" />
          </linearGradient>
          <linearGradient id="midFlameGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f97316" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
          <linearGradient id="innerFlameGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#facc15" />
            <stop offset="100%" stopColor="#ca8a04" />
          </linearGradient>
        </defs>

        {/* 1. Outer Flame (Red-Orange, slower waving) */}
        <motion.path
          d="M50,15 C66,42 76,62 76,86 C76,101 64,113 50,113 C36,113 24,101 24,86 C24,62 34,42 50,15 Z"
          fill="url(#outerFlameGrad)"
          animate={{
            scaleY: [1, 1.08, 0.94, 1.05, 1],
            scaleX: [1, 0.94, 1.06, 0.92, 1],
            skewX: [0, 3, -3, 1.5, 0],
            y: [0, -3, 2, -1, 0],
          }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: 'bottom center' }}
        />

        {/* 2. Middle Flame (Vibrant Orange, faster waving offset) */}
        <motion.path
          d="M50,32 C61,52 69,68 69,89 C69,101 61,111 50,111 C39,111 31,101 31,89 C31,68 39,52 50,32 Z"
          fill="url(#midFlameGrad)"
          animate={{
            scaleY: [1, 1.05, 0.92, 1.08, 1],
            scaleX: [1, 1.08, 0.92, 1.04, 1],
            skewX: [0, -3, 4, -2, 0],
            y: [0, 2, -2, 1, 0],
          }}
          transition={{
            duration: 1.3,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.1,
          }}
          style={{ transformOrigin: 'bottom center' }}
        />

        {/* 3. Inner Flame (Bright Yellow, hot core waving) */}
        <motion.path
          d="M50,48 C57,63 62,74 62,91 C62,99 57,106 50,106 C43,106 38,99 38,91 C38,74 43,63 50,48 Z"
          fill="url(#innerFlameGrad)"
          animate={{
            scaleY: [1, 1.12, 0.88, 1.06, 1],
            scaleX: [1, 0.88, 1.12, 0.94, 1],
            y: [0, -4, 3, -1, 0],
          }}
          transition={{
            duration: 1.0,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 0.2,
          }}
          style={{ transformOrigin: 'bottom center' }}
        />

        {/* 4. White-hot core hotspot */}
        <motion.path
          d="M50,68 C54,78 56,84 56,94 C56,98 53,102 50,102 C47,102 44,98 44,94 C44,84 46,78 50,68 Z"
          fill="#FFFFFF"
          opacity={0.95}
          animate={{
            scale: [1, 1.15, 0.9, 1.08, 1],
            y: [0, -1, 1, 0],
          }}
          transition={{
            duration: 0.7,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ transformOrigin: 'bottom center' }}
        />
      </svg>

      {/* Embedded Brand Icon in the middle of the fire for cartoon fun */}
      <motion.div
        animate={{
          y: [-2, 2, -2],
          rotate: [-3, 3, -3],
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className="absolute w-14 h-14 rounded-2xl bg-black/80 backdrop-blur-sm flex items-center justify-center border-2 border-amber-400 shadow-2xl z-10 -mt-2"
      >
        <Utensils className="w-7 h-7 text-[#ffcc00] stroke-[2.5]" />
      </motion.div>
    </div>
  );
};

export default function SplashScreen({ onDismiss }: SplashScreenProps) {
  return (
    <div id="splash-container" className="fixed inset-0 z-50 flex flex-col justify-between hunter-bg text-white overflow-hidden">
      {/* Decorative background grid and warm glow */}
      <div className="absolute inset-0 bg-black/10 pointer-events-none" />
      
      {/* Upper floating food photography element */}
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/4 -right-16 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />

      {/* Top Bar / Brand Tag */}
      <div id="splash-header" className="relative z-10 px-6 pt-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-amber-300 font-mono tracking-widest text-xs uppercase font-extrabold bg-black/30 px-3 py-1 rounded-full border border-white/10">Campus Exclusive</span>
        </div>
     
      </div>

      {/* Center Logo & Cartoon Fire Centerpiece */}
      <div id="splash-core" className="relative z-10 px-6 flex flex-col items-center justify-center text-center py-4">
        {/* Animated Brand Graphic - Replaced with our amazing Cartoon Fire */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        >
          <CartoonFire />
        </motion.div>

        {/* Brand Name with HUNTER-styled 3D sticker effect */}
        <div className="flex flex-col gap-1 items-center justify-center mb-4">
          <motion.span
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="text-6xl uppercase tracking-wider hunter-text"
          >
            Semmaaa
          </motion.span>
          <motion.span
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="text-3xl uppercase tracking-widest hunter-text-white"
          >
            Cravings
          </motion.span>
        </div>

        {/* Tagline / Purpose */}
        <motion.p
          initial={{ y: 15, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="text-white text-sm sm:text-base font-bold font-comic tracking-widest mb-3 bg-black/20 px-4 py-1.5 rounded-full"
        >
          ★ FOOD • DRINKS • CAMPUS LIFE ★
        </motion.p>

      </div>

      {/* Bottom Button Action & Imagery */}
      <div id="splash-footer" className="relative z-10 px-6 pb-12 flex flex-col items-center">

        {/* Action Button - Big Game Style */}
        <motion.button
          id="btn-get-started"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ delay: 0.9, duration: 0.4 }}
          onClick={onDismiss}
          className="w-full text-lg tracking-widest text-red font-display uppercase hunter-text-red -mt-1 max-w-xs py-4 px-6 rounded-2xl bg-[#ffcc00] hover:bg-[#ffdd33] text-black font-display text-2xl uppercase tracking-widest shadow-[0_8px_0_#996600,0_15px_20px_rgba(0,0,0,0.5)] border-4 border-white flex items-center justify-center gap-2 transition-all cursor-pointer text-[40px]"
        >
          <span>LET'S EAT!</span>
          <ArrowRight className="w-6 h-6 stroke-[3]" />
        </motion.button>
      </div>
    </div>
  );
}

