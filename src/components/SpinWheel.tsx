import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RotateCw, Sparkles, ShoppingCart, HelpCircle, X, Check } from 'lucide-react';
import { MenuItem } from '../types';

interface SpinWheelProps {
    items: MenuItem[];
    onAddToCart:(item:MenuItem)=>void;
    viewMode:'phone'|'website';
}

export default function SpinWheel({items,onAddToCart,viewMode}: SpinWheelProps) {
    const getWheelItems = (sourceItems: MenuItem[]) => {
    const availableItems = sourceItems.filter((item) => !item.isStationery);
    if (availableItems.length <= 8) return availableItems;
const shuffledItems = [...availableItems];

for (let i = shuffledItems.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));

  [shuffledItems[i], shuffledItems[j]] =
    [shuffledItems[j], shuffledItems[i]];
}    return shuffledItems.slice(0, 8);
  };

  const [wheelItems, setWheelItems] = useState<MenuItem[]>(() => getWheelItems(items));
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showResult, setShowResult] = useState(false);

useEffect(() => {
  if (wheelItems.length === 0 && items.length > 0) {
    setWheelItems(getWheelItems(items));
  }
}, [items]);
  
  const currentRotationRef = useRef(0);

  const spin = () => {
    if (isSpinning || wheelItems.length === 0) return;
    
    setIsSpinning(true);
    setShowResult(false);
    setSelectedItem(null);

    // Generate random index
    const randomIndex = Math.floor(Math.random() * wheelItems.length);

    // Compute angle per segment (360 / 8 = 45 degrees)
    const segmentDegrees = 360 / wheelItems.length;
    
    // The SVG is pre-rotated by -90°, and the pointer sits at the top (270° in screen coordinates).
    // We compute the wheel rotation needed to bring the chosen segment center to the top pointer.
    const centerAngle = randomIndex * segmentDegrees + segmentDegrees / 2;
    const targetAngle = 360 - centerAngle;
    const normalizedTarget = ((targetAngle % 360) + 360) % 360;
    const spinDegrees = 1800 + normalizedTarget;
    
    // Cumulative rotation to avoid snapping backwards
    const finalRotation = currentRotationRef.current + spinDegrees;
    currentRotationRef.current = finalRotation;
    
    setRotation(finalRotation);

   // Wait for the transition to finish (4s)
  };

const refreshWheelItems = () => {
  if (isSpinning) return;

  const newItems = getWheelItems(items);

  setWheelItems(newItems);
  setSelectedItem(null);
  setShowResult(false);
};

  // High-contrast, premium color palette for segments: Gold, Charcoal Dark, Crimson Red, Vivid Orange
  const colors = [
    '#ffcc00', // Vibrant Gold
    '#1c1c1e', // Charcoal Dark
    '#cc1111', // Crimson Red
    '#121212', // Obsidian Dark
    '#ff9500', // Vivid Orange
    '#1c1c1e', // Charcoal Dark
    '#ffcc00', // Vibrant Gold
    '#cc1111'  // Crimson Red
  ];

  return (
    <div id="spin-wheel-section" className="bg-gradient-to-br from-[#3b2300] via-[#1c1208] to-[#141414] rounded-3xl p-6 shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/[0.08] relative overflow-hidden flex flex-col items-center">
      {/* Background ambient neon glow effects */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-red-600/5 rounded-full blur-3xl pointer-events-none" />

      <div className="text-center mb-5 relative z-10">
        <h1 className="text-xl font-display uppercase tracking-wider text-amber-400 flex items-center justify-center gap-2">
          <RotateCw className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span className="hunter-text text-lg text-[25px]">{items && items.length ? 'Bakery MENU' : 'Craving Roulette'}</span>
        </h1>
  
      </div>

      <div className="relative w-72 h-72 mb-6 flex items-center justify-center z-10">
        {/* Premium Gold Metallic Outer Chassis Ring */}
        <div className="absolute inset-0 rounded-full border-[6px] border-amber-500/80 bg-[#121212] shadow-[0_0_30px_rgba(245,158,11,0.25)] flex items-center justify-center">
          {/* Light bulbs / dots on rim with advanced glow animation */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className={`absolute w-2 h-2 rounded-full transition-all duration-300 ${
                isSpinning 
                  ? i % 2 === 0 ? 'bg-amber-400 shadow-[0_0_10px_#f59e0b]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'
                  : 'bg-amber-500/40'
              }`}
              style={{
                transform: `rotate(${i * 30}deg) translateY(-141px)`
              }}
            />
          ))}
        </div>

        {/* Top Pointer Indicator */}
        <div className="absolute -top-3.5 z-20 flex flex-col items-center">
          <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center shadow-lg border border-white">
            <div className="w-2 h-2 bg-white rounded-full" />
          </div>
          <div className="w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-t-[12px] border-t-red-600 -mt-1" />
        </div>

        {/* Inner Rotating Wheel */}
       <div
  className="w-64 h-64 rounded-full overflow-hidden shadow-2xl relative"
  onTransitionEnd={() => {

    if (!isSpinning) return;

    const segmentDegrees = 360 / wheelItems.length;

    const normalized =
      ((currentRotationRef.current % 360) + 360) % 360;

    const pointerAngle =
      (360 - normalized) % 360;

    const winnerIndex =
      Math.floor(pointerAngle / segmentDegrees);

    setSelectedItem(wheelItems[winnerIndex]);

    setIsSpinning(false);

    setShowResult(true);

  }}
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: isSpinning ? 'transform 4000ms cubic-bezier(0.25, 0.1, 0.1, 1)' : 'transform 100ms ease-out'
          }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
            {wheelItems.map((item, idx) => {
              const count = wheelItems.length;
              const angle = 360 / count;
              const startAngle = idx * angle;
              const endAngle = (idx + 1) * angle;
              
              // Draw slice path
              const radStart = (startAngle * Math.PI) / 180;
              const radEnd = (endAngle * Math.PI) / 180;
              
              const x1 = 50 + 50 * Math.cos(radStart);
              const y1 = 50 + 50 * Math.sin(radStart);
              const x2 = 50 + 50 * Math.cos(radEnd);
              const y2 = 50 + 50 * Math.sin(radEnd);
              
              const largeArcFlag = angle > 180 ? 1 : 0;
              const pathData = `M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`;

              // Labels positioning
              const labelAngle = startAngle + angle / 2;
              const radLabel = (labelAngle * Math.PI) / 180;
              const labelX = 50 + 28 * Math.cos(radLabel);
              const labelY = 50 + 28 * Math.sin(radLabel);

              const isDarkSlot = idx === 1 || idx === 3 || idx === 5;

              return (
                <g key={item.id}>
                  <path d={pathData} fill={colors[idx]} stroke="#121212" strokeWidth="0.4" />
                  <text
                    x={labelX}
                    y={labelY}
                    transform={`rotate(${labelAngle}, ${labelX}, ${labelY})`}
                    fill={isDarkSlot ? '#ffffff' : '#000000'}
                    fontSize="4.5"
                    fontWeight="900"
                    fontFamily="Outfit, sans-serif"
                    textAnchor="middle"
                    alignmentBaseline="middle"
                    className="tracking-tight uppercase"
                  >
{item.name.length > 10
  ? item.name.substring(0, 10) + ".."
  : item.name}                  </text>
                </g>
              );
            })}
          </svg>

          {/* Inner Golden Center Hub - Premium 3D Beveled Pin */}
          <div className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-amber-700 border-4 border-[#121212] flex items-center justify-center shadow-[0_5px_15px_rgba(0,0,0,0.5)] z-10">
            <div className="w-6 h-6 rounded-full bg-gradient-to-tl from-[#111111] to-[#333333] border-2 border-amber-400 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* Spin Trigger Button */}
<div
  className={
    viewMode === "website"
      ? "flex flex-row items-start justify-center gap-6 w-full mt-6 relative z-10"
      : "flex flex-col items-center gap-3 w-full max-w-xs relative z-10"
  }
>        <button
          id="btn-spin-wheel"
          onClick={spin}
          disabled={isSpinning}
          className={`w-full py-4 px-6 rounded-2xl font-display text-base uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
            isSpinning
              ? 'bg-[#1A1A1A] text-white/40 border border-white/5 cursor-not-allowed shadow-none'
              : 'bg-[#ffcc00] text-black hover:bg-[#ffdd33] border-2 border-white shadow-[0_4px_0_#996600] active:translate-y-[2px] active:shadow-[0_2px_0_#996600]'
          }`}
        >
          <RotateCw className={`w-5 h-5 - ${isSpinning ? 'animate-spin text-white/40' : 'text-black stroke-[2.5]'}`} />
          <span className='text-[20px] font-bold uppercase'>{isSpinning ? 'Selecting...' : 'SPIN THE WHEEL'}</span>
        </button>

        <button
          type="button"
          onClick={refreshWheelItems}
          disabled={isSpinning}
          className={`text-[20px] font-bold uppercase tracking-[0.2em] px-45 py-4 rounded-xl transition-all ${
            isSpinning
              ? 'bg-white/10 text-white/40 cursor-not-allowed border border-white/10'
              : 'bg-white/10 text-white hover:bg-white/20 border border-white/10'
          }`}
        >
          REFRESH
        </button>
      </div>

      {/* Result Display Dialog */}
      <AnimatePresence>
        {showResult && selectedItem && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            className="w-full max-w-xs mt-6 bg-[#121212] border border-amber-500/20 rounded-2xl p-4 flex flex-col items-center text-center shadow-xl"
          >
            <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 px-2.5 py-1 rounded-full text-xs font-semibold mb-2">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Perfect Choice!</span>
            </div>
            
            <img
              src={selectedItem.image}
              alt={selectedItem.name}
              className="w-16 h-16 rounded-xl object-cover shadow-sm mb-2 border border-white/5"
              referrerPolicy="no-referrer"
              onError={(e) => {
                e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80";
              }}
            />
            
            <span className="text-white font-extrabold text-lg">{selectedItem.name}</span>
            <span className="text-amber-500 font-mono text-sm font-black mt-0.5">₹{selectedItem.price}</span>

            <button
              onClick={() => {
                onAddToCart(selectedItem);
                setShowResult(false);
              }}
              className="mt-3.5 w-full bg-amber-500 text-black font-extrabold py-3 px-4 rounded-xl text-xs hover:bg-amber-400 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md active:scale-98"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Cart</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
