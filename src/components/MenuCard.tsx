import React from 'react';
import { motion } from 'motion/react';
import { Heart, Plus, Minus, ThumbsUp, ThumbsDown, CheckCircle2, AlertTriangle, MessageSquare, Star, Utensils, Flame, Coffee, BookOpen } from 'lucide-react';
import { MenuItem } from '../types';

interface MenuCardProps {
  key?: string | number;
  item: MenuItem;
  cartQuantity: number;
  isFavorite: boolean;
  onToggleFavorite: (itemId: string) => void;
  onUpdateCart: (itemId: string, action: 'add' | 'remove') => void;
  onVote: (itemId: string, type: 'available' | 'unavailable') => void;
}

export default function MenuCard({
  item,
  cartQuantity,
  isFavorite,
  onToggleFavorite,
  onUpdateCart,
  onVote
}: MenuCardProps) {
  // Determine availability status based on community reports
  const isAvailable = item.votesAvailable >= item.votesUnavailable;
  const totalVotes = item.votesAvailable + item.votesUnavailable;
  const [imgError, setImgError] = React.useState(false);

  return (
    <motion.div
      id={`menu-card-${item.id}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      className="bg-[#1E1E1E] rounded-xl overflow-hidden shadow-lg border border-white/5 flex flex-col justify-between hover:border-white/10 transition-all duration-300"
    >
      {/* Top Media Area - Compacted */}
      <div className="relative aspect-[16/10] overflow-hidden bg-stone-900">
        {imgError ? (
          <div className="w-full h-full bg-gradient-to-br from-[#1C1C1E] to-[#121214] flex flex-col items-center justify-center p-3 text-center border-b border-white/5">
            {item.category === 'Snacks' && <Utensils className="w-6 h-6 text-amber-500/80 mb-1" />}
            {item.category === 'Fast Food' && <Flame className="w-6 h-6 text-orange-500/80 mb-1" />}
            {item.category === 'Juices' && <Coffee className="w-6 h-6 text-rose-500/80 mb-1" />}
            {item.category === 'Stationery' && <BookOpen className="w-6 h-6 text-sky-500/80 mb-1" />}
            <span className="text-[9.5px] text-white/50 font-black tracking-wide leading-tight truncate w-full uppercase">{item.name}</span>
          </div>
        ) : (
          <img
            src={item.image}
            alt={item.name}
            className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
          />
        )}

        {/* Favorite Icon Overlay */}
        <button
          onClick={() => onToggleFavorite(item.id)}
          className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#121212]/90 backdrop-blur-md flex items-center justify-center shadow-md text-white/80 hover:text-red-500 hover:scale-110 active:scale-95 transition-all cursor-pointer border border-white/5"
        >
          <Heart className={`w-3 h-3 ${isFavorite ? 'fill-red-500 text-red-500' : 'text-white/60'}`} />
        </button>

        {/* Veg / Non-Veg Badge */}
        {!item.isStationery && (
          <div className="absolute top-2 left-2 bg-[#121212]/90 backdrop-blur-md p-0.5 rounded border border-white/5 shadow-sm">
            <div className={`w-2.5 h-2.5 border flex items-center justify-center ${
              item.isVeg ? 'border-green-600/60 bg-green-950/20' : 'border-red-600/60 bg-red-950/20'
            }`}>
              <div className={`w-1 h-1 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
            </div>
          </div>
        )}

        {/* Category Pill Tag Overlay */}
        <div className="absolute bottom-2 left-2 bg-amber-500 text-black px-1.5 py-0.5 rounded text-[7px] font-black tracking-wider uppercase shadow-md">
          {item.category}
        </div>

        {/* Rating Star Badge */}
        <div className="absolute bottom-2 right-2 bg-[#121212]/90 backdrop-blur-md text-white px-1.5 py-0.5 rounded text-[8.5px] font-extrabold flex items-center gap-0.5 shadow-sm border border-white/5">
          <Star className="w-2 h-2 fill-amber-500 text-amber-500" />
          <span>{item.rating}</span>
        </div>
      </div>

      {/* Info & Action Body - Tighter Padding */}
      <div className="p-2 flex flex-col justify-between flex-1">
        <div>
          <div className="flex justify-between items-start gap-1 mb-2">
            <h3 className="font-bold text-white text-[12px] leading-tight tracking-tight truncate flex-1">{item.name}</h3>
            <span className="font-mono font-black text-amber-500 text-[12px]">₹{item.price}</span>
          </div>
        </div>

        {/* Availability Status Indicators */}
        <div className="border-t border-white/5 pt-1.5 mt-auto">
          <div className="flex items-center justify-between mb-2 bg-[#1A1A1A] p-1.5 rounded-lg border border-white/5">
            {/* Live indicator pill */}
            <div className="flex items-center gap-1">
              {isAvailable ? (
                <>
                  <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-green-400 text-[9.5px] font-bold font-sans">Available</span>
                </>
              ) : (
                <>
                  <div className="w-1 h-1 rounded-full bg-amber-500" />
                  <span className="text-amber-500/80 text-[9.5px] font-bold font-sans">Busy</span>
                </>
              )}
            </div>

            {/* Voting triggers */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => onVote(item.id, 'available')}
                className="flex items-center gap-0.5 py-0.5 px-1.5 rounded text-[8px] font-bold font-mono bg-[#1E1E1E] text-white/80 border border-white/5 hover:bg-[#2A2A2A] hover:text-white active:scale-90 transition-all cursor-pointer"
                title="Vote available"
              >
                <ThumbsUp className="w-2 h-2 text-green-400" />
                <span>{item.votesAvailable > 0 ? item.votesAvailable : 'Vote'}</span>
              </button>
              <button
                onClick={() => onVote(item.id, 'unavailable')}
                className="flex items-center gap-0.5 py-0.5 px-1.5 rounded text-[8px] font-bold font-mono bg-[#1E1E1E] text-white/80 border border-white/5 hover:bg-[#2A2A2A] hover:text-white active:scale-90 transition-all cursor-pointer"
                title="Vote unavailable"
              >
                <ThumbsDown className="w-2 h-2 text-red-400" />
                <span>{item.votesUnavailable > 0 ? item.votesUnavailable : 'Vote'}</span>
              </button>
            </div>
          </div>

          {/* Cart Add / Incrementor */}
          {cartQuantity === 0 ? (
            <button
              onClick={() => onUpdateCart(item.id, 'add')}
              className="w-full py-2 px-2.5 rounded-lg bg-amber-500 text-black font-extrabold text-[10px] tracking-wider uppercase hover:bg-amber-400 transition-all cursor-pointer flex items-center justify-center gap-1 active:scale-98 shadow-sm"
            >
              <Plus className="w-3 h-3 stroke-[2.5]" />
              <span>Add to Basket</span>
            </button>
          ) : (
            <div className="flex items-center justify-between bg-amber-500 text-black rounded-lg overflow-hidden p-0.5 shadow-sm">
              <button
                onClick={() => onUpdateCart(item.id, 'remove')}
                className="w-7 h-7 flex items-center justify-center text-black/70 hover:text-black hover:bg-amber-400 active:scale-90 transition-all cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
              <span className="font-mono font-black text-[11px] select-none">{cartQuantity}</span>
              <button
                onClick={() => onUpdateCart(item.id, 'add')}
                className="w-7 h-7 flex items-center justify-center text-black/70 hover:text-black hover:bg-amber-400 active:scale-90 transition-all cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
