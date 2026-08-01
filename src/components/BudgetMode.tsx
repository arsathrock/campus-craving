import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Coins, Plus, Check  } from 'lucide-react';
import { MenuItem } from '../types';

interface BudgetModeProps {
  items: MenuItem[];
  onAddToCart: (item: MenuItem) => void;
  viewMode?: 'phone' | 'website';
}

interface Combo {
  id: string;
  name: string;
  tag: 'Snack Feast' | 'Meal & Sip' | 'Study Companion' | 'Exam Hero' | 'Pastry Pair';
  items: MenuItem[];
  totalPrice: number;
}

export default function BudgetMode({ items, onAddToCart, viewMode = 'website' }: BudgetModeProps) {
  const [budgetInput, setBudgetInput] = useState<string>('50');
  const budgetValue = parseFloat(budgetInput) || 0;

  // Handles fast quick-select triggers
  const handleQuickBudget = (value: number) => {
    setBudgetInput(value.toString());
  };

  // Find single items that fit within budget
  const matchingSingles = useMemo(() => {
    if (budgetValue <= 0) return [];
    return items
      .filter(item => item.price <= budgetValue)
      .sort((a, b) => b.rating - a.rating);
  }, [items, budgetValue]);

  // Generates smart combinations on the fly
  const smartCombos = useMemo(() => {
    if (budgetValue < 25) return [];

    const foodItems = items.filter(item => !item.isStationery);
    
    const combosList: Combo[] = [];

    // Category 1: Meal & Sip (1 baked savory + 1 drink)
    const drinks = foodItems.filter(item => item.category === 'Beverages');
    const mains = foodItems.filter(item => item.category === 'Breads' || item.category === 'Pastries');

    mains.forEach(main => {
      drinks.forEach(drink => {
        const cost = main.price + drink.price;
        if (cost <= budgetValue && cost > budgetValue - 20) {
          combosList.push({
            id: `combo-ms-${main.id}-${drink.id}`,
            name: `${main.name} & ${drink.name.replace('Fresh ', '').replace('Iced ', '')}`,
            tag: 'Meal & Sip',
            items: [main, drink],
            totalPrice: cost
          });
        }
      });
    });

    // Category 3: Pastry Pair (2 pastries)
    const pastries = foodItems.filter(item => item.category === 'Pastries');
    for (let i = 0; i < pastries.length; i++) {
      for (let j = i + 1; j < pastries.length; j++) {
        const cost = pastries[i].price + pastries[j].price;
        if (cost <= budgetValue && cost > budgetValue - 15) {
          combosList.push({
            id: `combo-pp-${pastries[i].id}-${pastries[j].id}`,
            name: `Pastry Pack: ${pastries[i].name.split(' ').pop()} & ${pastries[j].name.split(' ').pop()}`,
            tag: 'Pastry Pair',
            items: [pastries[i], pastries[j]],
            totalPrice: cost
          });
        }
      }
    }

    // Sort to show the best value-for-money combo (closest to budget but within it)
    return combosList
      .sort((a, b) => b.totalPrice - a.totalPrice)
      .slice(0, 6); // Limit to top 6 combos
  }, [items, budgetValue]);

  // Fast helper to add all items in a combo to the shopping cart
  const [addedCombos, setAddedCombos] = useState<Record<string, boolean>>({});
  const handleAddComboToCart = (combo: Combo) => {
    combo.items.forEach(item => onAddToCart(item));
    setAddedCombos(prev => ({ ...prev, [combo.id]: true }));
    setTimeout(() => {
      setAddedCombos(prev => ({ ...prev, [combo.id]: false }));
    }, 1500);
  };

  return (
    <div id="budget-mode-wrapper" className="flex flex-col gap-6 items-center">
      {/* Budget Selector Header Box */}
      <div className="bg-[#121212] text-white rounded-3xl p-6 shadow-2xl relative overflow-hidden border-2 border-amber-500/30 w-full max-w-5xl">
        {/* Glow circles */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-orange-600/10 rounded-full blur-2xl pointer-events-none" />

      
        <div className="text-center mb-5 flex flex-col items-center justify-center">
          <h1 className="text-3xl md:text-4xl font-display uppercase tracking-wider font-black hunter-text">Smart Budget Dining</h1>
          <p className="text-white/60 text-sm md:text-base mt-2 max-w-2xl">
            Enter what you want to spend, and we will find what you can buy, plus custom combinations!
          </p>
        </div>

        {/* Currency Input Box */}
        <div className="relative flex items-center mb-5">
          <span className="absolute left-4 text-2xl font-bold text-amber-500 font-mono">₹</span>
          <input
            id="budget-input-field"
            type="number"
            min="1"
            max="1000"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            placeholder="Enter budget..."
            className="w-full bg-[#1E1E1E] text-white font-bold text-2xl py-3.5 pl-10 pr-4 rounded-2xl border border-white/5 focus:outline-none focus:border-amber-500 font-mono transition-all"
          />
        </div>

        {/* Presets Chips */}
        <div className="flex justify-center items-center gap-4">
          {[20, 30, 50, 100].map((preset) => (
            <button
              key={preset}
              onClick={() => handleQuickBudget(preset)}
              className={`py-2 px-5 rounded-full text-xs font-mono font-bold transition-all cursor-pointer ${
                budgetValue === preset
                  ? 'bg-amber-500 text-black shadow-md'
                  : 'bg-[#1E1E1E] text-white/80 border border-white/5 hover:bg-[#2A2A2A]'
              }`}
            >
              ₹{preset}
            </button>
          ))}
        </div>
      </div>

      {/* Main Results Container */}
      <div id="budget-results" className="space-y-6">
        {budgetValue <= 0 ? (
          <div className="text-center py-12 bg-[#1E1E1E] rounded-3xl border border-white/5">
            <Coins className="w-12 h-12 text-white/20 mx-auto mb-3" />
            <h3 className="text-white font-bold">Please Enter a Budget</h3>
            
          </div>
        ) : (
          <>
            {/* Dynamic Combinations Section */}
            <div>
              <div className="flex items-center justify-between mb-4 px-1">
                <div>
                  <h2 className="text-lg font-black text-amber-400 uppercase tracking-widest font-sans flex items-center gap-1.5">
                    <span className="w-1.5 h-3.5 bg-red-600 rounded-full inline-block" />
                    <span>Favourite Combos</span>
                  </h2>
                </div>
                <span className="text-white/50 text-xs font-mono font-bold bg-[#1E1E1E] px-2.5 py-1 rounded-lg border border-white/5">
                  {smartCombos.length} Combos
                </span>
              </div>

              {smartCombos.length === 0 ? (
                <div className="bg-[#1E1E1E] rounded-3xl p-6 text-center border border-white/5">
                  <p className="text-white/50 text-xs">
                    No combos available for this budget. Try entering ₹50 or ₹100 for premium custom pairings!
                  </p>
                </div>
              ) : (
                <div className={`grid gap-4 ${
                  viewMode === 'phone' ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
                }`}>
                  {smartCombos.map((combo) => (
                    <motion.div
                      key={combo.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-[#121212] rounded-3xl p-4 shadow-2xl border border-white/5 flex flex-col justify-between"
                    >
                    

                      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 mb-4">
                        {combo.items.slice(0, 1).map((item) => (
                          <div key={item.id} className="group bg-[#161616] rounded-3xl overflow-hidden border border-white/10 shadow-inner">
                            <div className="relative h-36 overflow-hidden">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80";
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <p className="text-sm font-bold text-white truncate">{item.name}</p>
                              </div>
                              <div className="absolute top-3 left-3 rounded-full bg-black/60 px-2 py-1 text-[10px] text-white uppercase tracking-[0.2em]">
                                {item.category}
                              </div>
                            </div>
                            <div className="p-3 flex flex-col gap-1">
                              <span className="text-[11px] text-white/50">₹{item.price}</span>
                            </div>
                          </div>
                        ))}

                        <div className="flex items-center justify-center">
                          <div className="rounded-full bg-[#1E1E1E] border border-white/10 px-4 py-3 flex items-center justify-center text-white text-base font-black shadow-md">
                            ₹{combo.totalPrice}
                          </div>
                        </div>

                        {combo.items.slice(1, 2).map((item) => (
                          <div key={item.id} className="group bg-[#161616] rounded-3xl overflow-hidden border border-white/10 shadow-inner">
                            <div className="relative h-36 overflow-hidden">
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                                onError={(e) => {
                                  e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80";
                                }}
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent" />
                              <div className="absolute inset-x-0 bottom-0 p-3 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                <p className="text-sm font-bold text-white truncate">{item.name}</p>
                              </div>
                              <div className="absolute top-3 left-3 rounded-full bg-black/60 px-2 py-1 text-[10px] text-white uppercase tracking-[0.2em]">
                                {item.category}
                              </div>
                            </div>
                            <div className="p-3 flex flex-col gap-1">
                              <span className="text-[11px] text-white/50">₹{item.price}</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <button
                        onClick={() => handleAddComboToCart(combo)}
                        className={`w-full py-3 rounded-2xl text-sm font-bold transition-all cursor-pointer ${
                          addedCombos[combo.id]
                            ? 'bg-emerald-500 text-black'
                            : 'bg-amber-500 text-black hover:bg-amber-400'
                        }`}
                      >
                        {addedCombos[combo.id] ? (
                          <>
                            <Check className="w-4 h-4 inline-block mr-2" />
                            Combo Added!
                          </>
                        ) : (
                          <>Add Combo to Cart</>
                        )}
                      </button>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Matching Singles Section */}
            <div>
              <div className="flex items-center justify-between mb-4 px-1">
                <div>
                  <h2 className="text-lg font-black text-amber-400 uppercase tracking-widest font-sans flex items-center gap-1.5">
                    <span className="w-1.5 h-3.5 bg-red-600 rounded-full inline-block" />
                    <span>Single Items</span>
                  </h2>
                  <p className="text-xs text-white/50">Individual foods costing ≤ ₹{budgetValue}</p>
                </div>
                <span className="text-white/50 text-xs font-mono font-bold bg-[#1E1E1E] px-2.5 py-1 rounded-lg border border-white/5">
                  {matchingSingles.length} Found
                </span>
              </div>

              {matchingSingles.length === 0 ? (
                <div className="bg-[#1E1E1E] rounded-3xl p-12 text-center border border-white/5">
                  <Coins className="w-10 h-10 text-white/20 mx-auto mb-3" />
                  <h4 className="text-white font-bold text-sm">Pocket too light!</h4>
                  <p className="text-white/40 text-xs max-w-xs mx-auto mt-1">
                    Cravings start from ₹10. Try upgrading your budget to ₹15 or ₹20 to view options.
                  </p>
                </div>
              ) : (
                <div className={`grid gap-3.5 ${
                  viewMode === 'phone' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5'
                }`}>
                  {matchingSingles.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      className="bg-[#1E1E1E] rounded-2xl p-3 shadow-xl border border-white/5 flex flex-col justify-between"
                    >
                      <div className="relative mb-2.5">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-24 rounded-xl object-cover"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80";
                          }}
                        />
                        <span className="absolute bottom-1.5 right-1.5 bg-black/80 border border-white/5 text-amber-500 font-mono font-bold text-[10px] px-2 py-0.5 rounded-md shadow-md">
                          ₹{item.price}
                        </span>

                        {/* Veg / Non-Veg Tag */}
                        {!item.isStationery && (
                          <div className="absolute top-1.5 left-1.5 bg-[#121212]/90 backdrop-blur-md p-1 rounded-md border border-white/5">
                            <div className={`w-2.5 h-2.5 border ${item.isVeg ? 'border-green-600/60 bg-green-950/20' : 'border-red-600/60 bg-red-950/20'} flex items-center justify-center`}>
                              <div className={`w-1.5 h-1.5 rounded-full ${item.isVeg ? 'bg-green-500' : 'bg-red-500'}`} />
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="text-xs font-bold text-white truncate mb-1">{item.name}</h4>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-[10px] text-white/40 font-mono font-bold">{item.category}</span>
                          <button
                            onClick={() => onAddToCart(item)}
                            className="p-1 rounded-lg bg-[#1A1A1A] border border-white/5 text-amber-500 hover:bg-amber-500 hover:text-black transition-all active:scale-90 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
