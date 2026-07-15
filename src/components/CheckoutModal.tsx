import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Clock, X, ArrowRight, ShieldCheck, QrCode, ClipboardList, Utensils, Flame, UtensilsCrossed, Coffee, BookOpen } from 'lucide-react';
import { MenuItem } from '../types';

interface CheckoutModalProps {
  cart: Record<string, number>;
  items: MenuItem[];
  totalPrice: number;
  onClose: () => void;
  onClearCart: () => void;
}

type OrderStatus = 'received' | 'preparing' | 'ready';

const getCategoryDetails = (cat: string) => {
  switch (cat) {
    case 'Snacks':
      return {
        label: 'Snacks QR',
        sub: 'Samosas & Puffs Counter',
        color: 'text-amber-400',
        borderColor: 'border-amber-500/20',
        glowColor: 'shadow-[0_0_15px_rgba(245,158,11,0.15)]',
        bg: 'bg-amber-500/5',
        iconColor: 'text-amber-400',
      };
    case 'Fast Food':
      return {
        label: 'Fast Food QR',
        sub: 'Burger & Momo Counter',
        color: 'text-orange-400',
        borderColor: 'border-orange-500/20',
        glowColor: 'shadow-[0_0_15px_rgba(234,88,12,0.15)]',
        bg: 'bg-orange-500/5',
        iconColor: 'text-orange-400',
      };
    case 'Juices':
      return {
        label: 'Fruit Juice QR',
        sub: 'Beverages & Shakes Bar',
        color: 'text-rose-400',
        borderColor: 'border-rose-500/20',
        glowColor: 'shadow-[0_0_15px_rgba(244,63,94,0.15)]',
        bg: 'bg-rose-500/5',
        iconColor: 'text-rose-400',
      };
    case 'Stationery':
      return {
        label: 'Stationery QR',
        sub: 'Stationery Counter',
        color: 'text-sky-400',
        borderColor: 'border-sky-500/20',
        glowColor: 'shadow-[0_0_15px_rgba(14,165,233,0.15)]',
        iconColor: 'text-sky-400',
      };
    default:
      return {
        label: 'Counter QR',
        sub: 'Pickup Counter',
        color: 'text-stone-400',
        borderColor: 'border-stone-500/20',
        glowColor: 'shadow-[0_0_15px_rgba(120,113,108,0.15)]',
        bg: 'bg-stone-500/5',
        iconColor: 'text-stone-400',
      };
  }
};

const getCategoryIcon = (category: string) => {
  switch (category) {
    case 'Snacks':
      return UtensilsCrossed;
    case 'Fast Food':
      return Flame;
    case 'Juices':
      return Coffee;
    case 'Stationery':
      return BookOpen;
    default:
      return Utensils;
  }
};

export default function CheckoutModal({
  cart,
  items,
  totalPrice,
  onClose,
  onClearCart
}: CheckoutModalProps) {
  const [status, setStatus] = useState<OrderStatus>('received');
  const [progress, setProgress] = useState(20);
  const [tokenNumber, setTokenNumber] = useState('');

  // State to track if static QR images fail to load, falling back to clean default SVGs
  const [failedQrs, setFailedQrs] = useState<Record<string, boolean>>({});

  // Helper to map category name to file path within source project public folder
  const getStaticQrPath = (cat: string) => {
  switch (cat) {
    case "Snacks":
      return "/qrcodes/qrcode.jpeg";

    case "Fast Food":
      return "/qrcodes/qrcode.jpeg";

    case "Juices":
      return "/qrcodes/qrcode.jpeg";

    case "Stationery":
      return "/qrcodes/qrcode.jpeg";

    default:
      return "/qrcodes/qrcode.jpeg";
  }
};

  // Generate a random token number when loaded
  useEffect(() => {
    const num = Math.floor(100 + Math.random() * 900);
    setTokenNumber(`CC-${num}`);
  }, []);

  // Simulate kitchen cooking progress triggers
  useEffect(() => {
    // Stage 1: Received -> Preparing (After 4s)
    const timer1 = setTimeout(() => {
      setStatus('preparing');
      setProgress(60);
    }, 4000);

    // Stage 2: Preparing -> Ready (After 10s)
    const timer2 = setTimeout(() => {
      setStatus('ready');
      setProgress(100);
    }, 12000);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  // Compute cart items list
  const orderedItems = Object.entries(cart)
    .map(([id, qty]) => {
      const found = items.find(item => item.id === id);
      return found ? { item: found, quantity: qty } : null;
    })
    .filter((entry): entry is { item: MenuItem; quantity: number } => entry !== null);

  // Compute unique categories represented in the order
  const uniqueCategories = Array.from(new Set(orderedItems.map(entry => entry.item.category)));

  const handleFinish = () => {
    onClearCart();
    onClose();
  };

  return (
    <div id="checkout-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 30 }}
        className="bg-[#121212] w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-white/5 flex flex-col max-h-[90vh]"
      >
        {/* Top Header */}
        <div className="bg-[#0A0A0A] text-white p-5 flex items-center justify-between relative border-b border-white/5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-amber-500" />
            <span className="font-mono text-xs uppercase tracking-wider font-extrabold text-amber-400">Digital Token System</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#1E1E1E] flex items-center justify-center text-white/60 hover:text-white hover:bg-stone-800 transition-all cursor-pointer border border-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Receipt Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* 1. Detailed Bill Receipt Breakdowns (First!) */}
          <div className="space-y-3">
            <h3 className="font-bold text-white text-xs uppercase tracking-wider flex items-center gap-1.5 px-1 font-mono text-white/70">
              <ClipboardList className="w-4 h-4 text-amber-400" />
              <span>Bill Receipt</span>
            </h3>

            <div className="bg-[#1E1E1E] border border-white/5 rounded-2xl p-4 space-y-2.5 shadow-md">
              {orderedItems.map(({ item, quantity }) => (
                <div key={item.id} className="flex justify-between items-center text-xs font-medium">
                  <div className="flex items-center gap-1.5 text-white/80 min-w-0">
                    <span className="font-mono text-white/40">{quantity}x</span>
                    <span className="truncate">{item.name}</span>
                  </div>
                  <span className="font-mono text-amber-500 font-bold">₹{item.price * quantity}</span>
                </div>
              ))}

              <div className="border-t border-dashed border-white/10 pt-2.5 flex justify-between items-center text-sm font-bold">
                <span className="text-white">Grand Total</span>
                <span className="text-amber-500 font-mono text-base font-black">₹{totalPrice}</span>
              </div>
            </div>
          </div>

          {/* 2. Kitchen Timeline Status Tracker (Next) */}
          <div className="space-y-3 border-t border-white/5 pt-4">
            <div className="flex justify-between items-center px-1">
              <span className="text-xs text-white/40 font-mono">Live Prep Status</span>
              <span className="text-xs font-black text-amber-500 uppercase">
                {status === 'received' && 'Queueing order'}
                {status === 'preparing' && 'In the wok'}
                {status === 'ready' && 'Ready for pickup'}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="h-2 w-full bg-[#1A1A1A] rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-1000 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Step Milestones */}
            <div className="grid grid-cols-3 text-center">
              <div className="flex flex-col items-center">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mb-1 ${
                  progress >= 20 ? 'bg-amber-500 text-black' : 'bg-[#1E1E1E] text-white/40 border border-white/5'
                }`}>
                  1
                </div>
                <span className={`text-[9px] font-bold ${progress >= 20 ? 'text-white' : 'text-white/40'}`}>Received</span>
              </div>

              <div className="flex flex-col items-center">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mb-1 ${
                  progress >= 60 ? 'bg-amber-500 text-black' : 'bg-[#1E1E1E] text-white/40 border border-white/5'
                }`}>
                  2
                </div>
                <span className={`text-[9px] font-bold ${progress >= 60 ? 'text-white' : 'text-white/40'}`}>Cooking</span>
              </div>

              <div className="flex flex-col items-center">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold mb-1 ${
                  progress >= 100 ? 'bg-green-600 text-white animate-bounce' : 'bg-[#1E1E1E] text-white/40 border border-white/5'
                }`}>
                  3
                </div>
                <span className={`text-[9px] font-black ${progress >= 100 ? 'text-green-400' : 'text-white/40'}`}>Collect</span>
              </div>
            </div>
          </div>

          {/* 3. Dynamic Category Claim QR Codes (One-by-one at the bottom, big & gorgeous!) */}
          <div className="border-t border-white/5 pt-4 space-y-4">
            <div className="space-y-4">
              {uniqueCategories.map((category) => {
                const details = getCategoryDetails(category);
                const IconComponent = getCategoryIcon(category);
                
                return (
                  <div
                    key={category}
                    className={`flex flex-col items-center justify-center p-6 rounded-3xl bg-[#1E1E1E] border-2 ${details.borderColor} ${details.glowColor} w-full transition-all`}
                  >
                    <div className="flex items-center gap-2 mb-3.5">
                      <IconComponent className={`w-5 h-5 ${details.color}`} />
                      <span className={`text-sm font-black uppercase tracking-wider ${details.color}`}>
                        {category === 'Juices' ? 'Fruit Juice & Shake' : category} Counter
                      </span>
                    </div>
                    
                    {/* Premium QR Code Slot - BIG AND DISTINCTIVE */}
                    <div className="relative w-52 h-52 bg-black/40 rounded-2xl border border-white/10 flex items-center justify-center overflow-hidden group">
                      {!failedQrs[category] ? (
                        <img
                          src={getStaticQrPath(category)}
                          alt={`${category} Counter QR`}
                          className="w-full h-full object-contain p-2 rounded-2xl animate-in fade-in zoom-in duration-300"
                          onError={() => setFailedQrs(prev => ({ ...prev, [category]: true }))}
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center p-4 text-center">
                          <QrCode className={`w-32 h-32 ${details.iconColor} opacity-95 stroke-[1.0] group-hover:scale-105 transition-transform mb-2`} />
                          <span className="text-[9px] text-white/40 font-mono">No Custom QR Uploaded Yet</span>
                        </div>
                      )}
                    </div>
                    
                    <span className="text-[11px] font-mono text-white/50 mt-3.5 uppercase tracking-widest text-center leading-tight">
                      {details.sub}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom Actions Footer */}
        <div className="p-6 border-t border-white/5 bg-[#1A1A1A]">
          {status === 'ready' ? (
            <button
              onClick={handleFinish}
              className="w-full py-4 px-6 rounded-2xl bg-green-600 hover:bg-green-500 text-white font-extrabold text-sm tracking-wide shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Collected My Order</span>
              <CheckCircle2 className="w-5 h-5" />
            </button>
          ) : (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-center gap-1.5 text-white/50 text-[10px] text-center font-bold uppercase py-1">
                <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              </div>
              <button
                onClick={handleFinish}
                className="w-full py-3.5 px-6 rounded-2xl bg-[#ffcc00] hover:bg-[#ffdd33] border-2 border-white text-black font-display text-base uppercase tracking-widest transition-all cursor-pointer shadow-[0_4px_0_#996600] active:translate-y-[2px] active:shadow-[0_2px_0_#996600]"
              >
                Return to Menu
              </button>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
