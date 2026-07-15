import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {Search,Heart,ShoppingCart,Home,UtensilsCrossed,Coins, Coffee,BookOpen,ShoppingBag, Trash2,ChevronRight,TrendingUp, Flame,Sun, Moon,  Smartphone,Laptop,Play,User } from 'lucide-react';

import SplashScreen from './components/SplashScreen';
import SpinWheel from './components/SpinWheel';
import BudgetMode from './components/BudgetMode';
import MenuCard from './components/MenuCard';
import CheckoutModal from './components/CheckoutModal';
import AboutPage from './components/AboutPage';
import type {MenuItem} from './types'

import { getMenuItems , voteMenuItem } from "./services/api";



export default function App() {
  // Splash Screen State
  const [showSplash, setShowSplash] = useState<boolean>(true);

  const handleDismissSplash = () => {
    setShowSplash(false);
  };

  // Theme State (Defaulting to Dark)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('cc_dark_mode');
    return saved === null ? true : saved === 'true';
  });

  const toggleTheme = () => {
    setIsDarkMode((prev) => {
      const newVal = !prev;
      localStorage.setItem('cc_dark_mode', String(newVal));
      return newVal;
    });
  };

  // Main menu items list stored in state to enable interactive community voting
  //new 

const [items, setItems] = useState<MenuItem[]>([]);

const loadMenu = async () => {
  try {
    const menu = await getMenuItems();
    setItems(menu);
  } catch (err) {
    console.error(err);
  }
};

useEffect(() => {
  loadMenu();
}, []);


  // Favorites state list
  const [favorites, setFavorites] = useState<string[]>(() => {
    const saved = localStorage.getItem('cc_favorites');
    return saved ? JSON.parse(saved) : [];
  });

  // Cart state: record of ID to quantity
  const [cart, setCart] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('cc_cart');
    if (!saved) return {};
    try {
  const parsed = JSON.parse(saved) as Record<string, number>;
return parsed;
    } catch (e) {
      return {};
    }
  });

  // Tab state: 'home' | 'menu' | 'budget' | 'favorites' | 'about'
  const [activeTab, setActiveTab] = useState<'home' | 'menu' | 'budget' | 'favorites' | 'about'>('home');

  // View mode for desktop users: 'phone' | 'website' (defaults to 'website' to showcase full desktop/laptop utility, can toggle to phone simulation)
  const [viewMode, setViewMode] = useState<'phone' | 'website'>(() => {
    const saved = localStorage.getItem('cc_view_mode');
    return (saved === 'phone' || saved === 'website') ? saved : 'website';
  });

  // Auto-trigger splash screen when view mode changes (phone vs website)
  useEffect(() => {
    setShowSplash(true);
  }, [viewMode]);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [foodTypeFilter, setFoodTypeFilter] = useState<'all' | 'veg' | 'non-veg'>('all');
  const [priceLimit, setPriceLimit] = useState<'all' | '40' | '50' | '100'>('all');

  // Order modal trigger
  const [showCheckout, setShowCheckout] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  // Sidebar visibility (used to show/hide the left nav on phone and to allow toggling on desktop)
  // Start closed so navigation appears only when the logo is clicked
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Sync to LocalStorage
 
  // NOTE: Intentionally do not auto-open the sidebar when viewMode changes.
  // The sidebar should open only on explicit user clicks of the logo.

  useEffect(() => {
    localStorage.setItem('cc_favorites', JSON.stringify(favorites));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem('cc_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('cc_view_mode', viewMode);
  }, [viewMode]);

  // Cart helper functions
  const handleUpdateCart = (itemId: string, action: 'add' | 'remove') => {
    setCart((prev) => {
      const currentQty = prev[itemId] || 0;
      const updated = { ...prev };
      if (action === 'add') {
        updated[itemId] = currentQty + 1;
      } else {
        if (currentQty <= 1) {
          delete updated[itemId];
        } else {
          updated[itemId] = currentQty - 1;
        }
      }
      return updated;
    });
  };

  const handleClearCart = () => {
    setCart({});
    setIsCartOpen(false);
  };

  const totalCartCount = useMemo(() => {
    return (Object.values(cart) as number[]).reduce((sum: number, qty: number) => sum + qty, 0);
  }, [cart]);

  const totalCartPrice = useMemo(() => {
    return Object.entries(cart).reduce((sum: number, [id, qty]) => {
      const found = items.find((item) => item.id === id);
      return sum + (found ? found.price : 0) * (qty as number);
    }, 0);
  }, [cart, items]);

  // Toggle favorite helper
  const handleToggleFavorite = (itemId: string) => {
    setFavorites((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
  };

  // Vote helper
const handleVote = async (
  itemId: string,
  type: "available" | "unavailable"
) => {
  try {
    await voteMenuItem(itemId, type);

    await loadMenu();
  } catch (err) {
    console.error(err);
  }
};

  // Quick navigation helpers for home page shortcuts
  const handleCategoryShortcut = (categoryName: string) => {
    setSelectedCategory(categoryName);
    setActiveTab('menu');
  };

  // Filtered Menu Items
  const filteredMenuItems = useMemo(() => {
    return items.filter((item) => {
      // 1. Search Query
      const matchesSearch =
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.category.toLowerCase().includes(searchQuery.toLowerCase());

      // 2. Category
      const matchesCategory = !selectedCategory || item.category === selectedCategory;

      // 3. Food Type (Veg / Non-veg / Stationery excluded from filter constraints)
      let matchesType = true;
      if (foodTypeFilter === 'veg') {
        matchesType = item.isVeg || item.isStationery;
      } else if (foodTypeFilter === 'non-veg') {
        matchesType = !item.isVeg && !item.isStationery;
      }

      // 4. Price Limit
      let matchesPrice = true;
      if (priceLimit === '40') {
        matchesPrice = item.price <= 40;
      } else if (priceLimit === '50') {
        matchesPrice = item.price <= 50;
      } else if (priceLimit === '100') {
        matchesPrice = item.price <= 100;
      }

      return matchesSearch && matchesCategory && matchesType && matchesPrice;
    });
  }, [items, searchQuery, selectedCategory, foodTypeFilter, priceLimit]);

  // Favorite Items list
  const favoriteItemsList = useMemo(() => {
    return items.filter((item) => favorites.includes(item.id));
  }, [items, favorites]);

  // Top 3 Recommended Items for Spotlight section
  const recommendedItems = useMemo(() => {
    return [...items].sort((a, b) => b.popularity - a.popularity).slice(0, 3);
  }, [items]);

  return (
    <div id="app-root-wrapper" className="min-h-screen hunter-bg flex justify-center items-center text-white font-sans p-0 sm:p-4 md:p-6 select-none selection:bg-amber-500/20 selection:text-white relative overflow-hidden">
      
      {/* Background glow effects for the desktop viewpoint */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none hidden sm:block">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-amber-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-600/10 rounded-full blur-[120px]" />
      </div>

      {/* Branding Element on Side for Desktop View IN THE SPLASH SCREEN*/}
      <div className="absolute left-12 bottom-12 hidden lg:block pointer-events-none">
        <div className="w-16 h-1 bg-[#ffcc00] mb-3"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-white/60 mb-1">Premium Student Tech</p>
        <p className="text-4xl tracking-wider text-white font-display uppercase hunter-text">Semmaaa</p>
        <p className="text-lg tracking-widest text-white font-display uppercase hunter-text-white -mt-1">Cravings</p>
      </div>

      {/* Splash Screen */}
      <AnimatePresence>
        {showSplash && <SplashScreen onDismiss={handleDismissSplash} />}
      </AnimatePresence>

      {/* Floating Layout Controller for Desktop/Laptop Viewports */}
      <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 bg-[#161618]/90 backdrop-blur-md border border-white/10 rounded-full p-1 hidden sm:flex items-center gap-1 shadow-[0_12px_24px_rgba(0,0,0,0.5)]">
        <button
          onClick={() => setViewMode('phone')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
            viewMode === 'phone'
              ? 'bg-amber-500 text-black shadow-md font-black'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Smartphone className="w-5 h-5" />
          <span>Phone View</span>
        </button>
        <button
          onClick={() => setViewMode('website')}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
            viewMode === 'website'
              ? 'bg-amber-500 text-black shadow-md font-black'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Laptop className="w-5 h-5" />
          <span>Website View</span>
        </button>
      </div>

      {/* Main visual chassis container - dynamically switches between phone frame and full website dashboard layout */}
      <div
        id="phone-chassis"
        className={`w-full transition-all duration-500 ease-out overflow-hidden relative flex ${
          viewMode === 'phone'
            ? 'sm:max-w-[440px] h-screen sm:h-[840px] sm:rounded-[40px] sm:shadow-2xl sm:border-[8px] sm:border-[#262626] flex-col'
            : 'sm:max-w-[1360px] h-screen sm:h-[880px] sm:rounded-3xl sm:border sm:border-white/10 sm:shadow-2xl flex-row'
        } ${
          isDarkMode ? 'bg-[#121212]' : 'light-mode'
        }`}
      >
        {/* Left Sidebar (Only in Website View on Larger Screens) */}
        {viewMode === 'website' && (
          <aside className={`${isSidebarOpen ? 'md:flex' : 'md:hidden'} hidden flex-col w-64 p-5 justify-between shrink-0 z-20 border-r transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-[#141416] border-white/5 text-white' 
              : 'bg-white border-stone-200 text-stone-950'
          }`}>
            <div className="space-y-6">
              {/* Brand Logo */}
              <div className="flex items-center gap-2.5">
                <div onClick={() => setIsSidebarOpen(prev => !prev)} className="w-9 h-9 rounded-xl bg-[#ffcc00] flex items-center justify-center text-black font-black shadow-lg border border-white/10 shrink-0 cursor-pointer">
                  <span className="text-sm font-display tracking-tighter">AS</span>
                </div>
                <div>
                  <div className="flex flex-col">
                    <span className={`text-sm uppercase tracking-wider font-extrabold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Semmaaa</span>
                    <span className={`text-[9px] font-display uppercase tracking-widest -mt-1 font-semibold ${isDarkMode ? 'text-white/60' : 'text-white/-500'}`}>Cravings</span>
                  </div>
                </div>
              </div>

              {/* Sidebar Navigation Links */}
              <div className="space-y-1">
                <span className={`text-[9px] font-bold uppercase tracking-widest block px-2 mb-2 ${isDarkMode ? 'text-white/40' : 'text-stone-400'}`}>Navigation</span>
                <button
                  onClick={() => setActiveTab('home')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'home'
                      ? 'bg-amber-500 text-black shadow-md font-black'
                      : isDarkMode ? 'text-white/60 hover:text-white hover:bg-white/5' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <Home className="w-4 h-4" />
                  <span>Home Dashboard</span>
                </button>
                <button
                  onClick={() => setActiveTab('menu')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'menu'
                      ? 'bg-amber-500 text-black shadow-md font-black'
                      : isDarkMode ? 'text-white/60 hover:text-white hover:bg-white/5' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <UtensilsCrossed className="w-4 h-4" />
                  <span>Live Catalogue</span>
                </button>
                <button
                  onClick={() => setActiveTab('budget')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'budget'
                      ? 'bg-amber-500 text-black shadow-md font-black'
                      : isDarkMode ? 'text-white/60 hover:text-white hover:bg-white/5' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <Coins className="w-4 h-4" />
                  <span>Pocket Planner</span>
                </button>
                <button
                  onClick={() => setActiveTab('favorites')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'favorites'
                      ? 'bg-amber-500 text-black shadow-md font-black'
                      : isDarkMode ? 'text-white/60 hover:text-white hover:bg-white/5' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <Heart className="w-4 h-4" />
                  <span>Favorites ({favorites.length})</span>
                </button>
                <button
                  onClick={() => setActiveTab('about')}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === 'about'
                      ? 'bg-amber-500 text-black shadow-md font-black'
                      : isDarkMode ? 'text-white/60 hover:text-white hover:bg-white/5' : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  <User className="w-4 h-4" />
                  <span>About Creator</span>
                </button>
              </div>

              {/* Splash Screen Controls */}
              <div className={`space-y-2 pt-2 border-t ${isDarkMode ? 'border-white/5' : 'border-stone-200'}`}>
                <span className={`text-[9px] font-bold uppercase tracking-widest block px-2 ${isDarkMode ? 'text-white/40' : 'text-stone-400'}`}>Presentation</span>
                <button
                  onClick={() => setShowSplash(true)}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[10px] font-bold text-amber-500 hover:text-amber-400 hover:bg-amber-500/10 border border-amber-500/20 transition-all cursor-pointer uppercase tracking-wider justify-center "
                >
                  <Play className="w-3.5 h-3.5 fill-amber-500 " />
                  <span>Watch Splash Screen</span>
                </button>
              </div>
            </div>
           
          </aside>
        )}

        {/* Mobile overlay sidebar (opens when logo toggled in Phone view) */}
        {viewMode === 'phone' && isSidebarOpen && (
          <aside className="fixed inset-0 z-40 md:hidden flex">
            <div className="absolute inset-0 bg-black/60" onClick={() => setIsSidebarOpen(false)} />
            <div className={`relative w-72 p-5 h-full overflow-y-auto ${isDarkMode ? 'bg-[#141416] text-white' : 'bg-white text-stone-900'} shadow-2xl`}>
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#ffcc00] flex items-center justify-center text-black font-black shadow-lg border border-white/10 shrink-0">
                    <span className="text-sm font-display tracking-tighter">AS</span>
                  </div>
                  <div>
                    <div className="flex flex-col">
                      <span className={`text-sm uppercase tracking-wider font-extrabold ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Semmaaa</span>
                      <span className={`text-[8px] font-display uppercase tracking-widest -mt-1 font-extrabold ${isDarkMode ? 'text-white/60' : 'text-stone-500' }`}>Cravings</span>
                    </div>
                  </div>
                </div>
                <button onClick={() => setIsSidebarOpen(false)} className="text-white/60 hover:text-white">Close</button>
              </div>

              <div className="space-y-2">
                <button onClick={() => { setActiveTab('home'); setIsSidebarOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg bg-transparent hover:bg-white/5">Home Dashboard</button>
                <button onClick={() => { setActiveTab('menu'); setIsSidebarOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg bg-transparent hover:bg-white/5">Live Catalogue</button>
                <button onClick={() => { setActiveTab('budget'); setIsSidebarOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg bg-transparent hover:bg-white/5">Pocket Planner</button>
                <button onClick={() => { setActiveTab('favorites'); setIsSidebarOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg bg-transparent hover:bg-white/5">Favorites ({favorites.length})</button>
                <button onClick={() => { setActiveTab('about'); setIsSidebarOpen(false); }} className="w-full text-left px-3 py-2 rounded-lg bg-transparent hover:bg-white/5">About Creator</button>
              </div>

            </div>
          </aside>
        )}

        {/* Central Core Workspace Column */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          {/* Dynamic Island Header simulation on desktop screens */}
          {viewMode === 'phone' && (
            <div className="hidden sm:flex absolute top-0 left-1/2 transform -translate-x-1/2 w-32 h-6 bg-[#0A0A0A] rounded-b-2xl z-40 items-center justify-center border-b border-white/5">
              <div className="w-16 h-1 bg-white/10 rounded-full" />
              <div className="w-2.5 h-2.5 bg-white/10 rounded-full ml-2" />
            </div>
          )}

          {/* Top Header App Bar */}
          <header id="app-header" className={`bg-[#121212] px-6 pb-4 border-b border-white/5 flex justify-between items-center z-30 shrink-0 shadow-2xl transition-all duration-300 ${
            viewMode === 'phone' ? 'pt-8 sm:pt-10' : 'pt-5 sm:pt-6'
          }`}>
              <div className="flex items-center gap-2.5">
                <div onClick={() => setIsSidebarOpen(prev => !prev)} className="w-9 h-9 rounded-xl bg-[#ffcc00] flex items-center justify-center text-black font-black shadow-lg border border-white/10 cursor-pointer">
                  <span className="text-sm font-display tracking-tighter">AS</span>
                </div>

                {viewMode === 'phone' ? (
                  <div className="ml-0">
                    <div className="flex items-center gap-1">
                      <span className="text-[25px] uppercase tracking-wider hunter-text">Semmaaa</span>
                      <span className="text-[14px] tracking-widest text-white font-display uppercase hunter-text-white -mb-3">Cravings</span>
                    </div>
                  </div>
                ) : (
                  <div className="ml-3 flex flex-col">
                    <h2 className="text-3xl font-black text-white tracking-tight">Canteen Dashboard</h2>
                  </div>
                )}
              </div>

            <div className="flex items-center gap-3">
              {/* Dark & White Mode Toggle Button */}
              <button
                onClick={toggleTheme}
                id="btn-theme-toggle"
                className="w-10 h-10 rounded-xl bg-[#1E1E1E] border border-white/5 flex items-center justify-center hover:bg-[#2A2A2A] transition-all cursor-pointer text-white -mr-1"
                title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              >
                {isDarkMode ? (
                  <Sun className="w-4.5 h-4.5 text-amber-400" />
                ) : (
                  <Moon className="w-4.5 h-4.5 text-indigo-600" />
                )}
              </button>

              {/* Budget Shortcut Button */}
              <button
                onClick={() => setActiveTab('budget')}
                id="btn-budget-shortcut"
                className="w-10 h-10 rounded-xl bg-[#1E1E1E] border border-white/5 flex items-center justify-center hover:bg-[#2A2A2A] transition-all cursor-pointer text-amber-500 -mr-5"
                title="Open Budget Mode"
              >
                <Coins className="w-4.5 h-4.5" />
              </button>

              {/* Quick Cart Button - Hide on Website view since Cart is persistent in Right Sidebar! */}
              <button
                id="btn-cart"
                onClick={() => setIsCartOpen(true)}
                className={`w-10 h-10 rounded-xl bg-[#1E1E1E] border border-white/5 flex items-center justify-center relative hover:bg-[#2A2A2A] transition-all cursor-pointer text-white  ${
                  viewMode === 'website' ? 'lg:hidden' : ''
                }`}
              >
                <ShoppingCart className="w-4.5 h-4.5 text-white" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-amber-500 text-black font-mono font-black text-[9px] w-5 h-5 rounded-full flex items-center justify-center shadow-md">
                    {totalCartCount}
                  </span>
                )}
              </button>
            </div>
          </header>

          {/* Scrollable Core Screen Content */}
          <main id="app-main-content" className="flex-1 overflow-y-auto px-4 py-5 pb-24 space-y-6 scrollbar-none">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
              <motion.div
                key="home-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                className="space-y-6"
              >
                {/* Search Shortcut Header bar */}
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/40 w-4.5 h-4.5" />
                  <input
                    type="text"
                    placeholder="Search food, drinks, milkshakes..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setActiveTab('menu');
                    }}
                    className="w-full bg-[#1E1E1E] text-white border border-white/5 rounded-2xl py-3.5 pl-11 pr-4 text-xs font-semibold focus:outline-none focus:border-amber-500 shadow-xl transition-all placeholder-white/40"
                  />
                </div>

                {/* Swiggy / Starbucks inspired Hero Promo Banner */}
                <div className={`relative w-full rounded-3xl overflow-hidden bg-gradient-to-br from-amber-600 to-orange-800 p-5 flex flex-col justify-end shadow-2xl transition-all duration-300 ${
                  viewMode === 'phone' ? 'h-36' : 'h-36 sm:h-44'
                }`}>
                  <div className="absolute top-0 right-0 w-36 h-36 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-600/10 rounded-full blur-3xl pointer-events-none" />
                  
                

                  {/* Aesthetic food layout decoration background element */}
                  <div className="absolute ">
                    <img
                      src="src\assets\images\Spicy-Food-Items-PNG-Image.png"
                      className="w-full h-full object-cover rounded-2xl scale-110 "
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>

                {/* Categories Showcase Grid */}
                <div>
                  <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest font-sans mb-3 px-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-3.5 bg-red-600 rounded-full inline-block" />
                    <span>Canteen Categories</span>
                  </h3>
                  <div className={`grid gap-3.5 ${
                    viewMode === 'phone' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
                  }`}>
                    {/* Snacks category */}
                    <button
                      onClick={() => handleCategoryShortcut('Snacks')}
                      className="relative h-28 rounded-2xl overflow-hidden border border-white/5 text-left hover:border-amber-400/40 transition-all cursor-pointer group shadow-xl"
                    >
                      {/* Background Image */}
                      <img
                        src="src\assets\images\pexels-chutney-indian-584962565-17050759.jpg"
                        alt="Snacks Category"
                        className="w-full h-full object-cover absolute inset-0 group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      {/* Deep Premium Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/10 to-black/10" />
                      
                      {/* Inner Content */}
                      <div className="relative h-full flex flex-col justify-between p-3.5 z-10">
                        <div className="self-end w-7 h-7 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-black transition-all">
                          <UtensilsCrossed className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider text-white drop-shadow-md">Snacks</h4>
                        </div>
                      </div>
                    </button>

                    {/* Fast Food category */}
                    <button
                      onClick={() => handleCategoryShortcut('Fast Food')}
                      className="relative h-28 rounded-2xl overflow-hidden border border-white/5 text-left hover:border-amber-400/40 transition-all cursor-pointer group shadow-xl"
                    >
                      {/* Background Image */}
                      <img
                        src="src\assets\images\Spicy-Food-Items-PNG-Image.png"
                        alt="Fast Food Category"
                        className="w-full h-full object-cover absolute inset-0 group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      {/* Deep Premium Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/10" />
                      
                      {/* Inner Content */}
                      <div className="relative h-full flex flex-col justify-between p-3.5 z-10">
                        <div className="self-end w-7 h-7 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-orange-400 group-hover:bg-orange-500 group-hover:text-black transition-all">
                          <Flame className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider text-white drop-shadow-md">Fast Food</h4>
                        </div>
                      </div>
                    </button>

                    {/* Juices category */}
                    <button
                      onClick={() => handleCategoryShortcut('Juices')}
                      className="relative h-28 rounded-2xl overflow-hidden border border-white/5 text-left hover:border-amber-400/40 transition-all cursor-pointer group shadow-xl"
                    >
                      {/* Background Image */}
                      <img
                        src="src\assets\images\l-intro-1681303146.jpg"
                        alt="Juices Category"
                        className="w-full h-full object-cover absolute inset-0 group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      {/* Deep Premium Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/10" />
                      
                      {/* Inner Content */}
                      <div className="relative h-full flex flex-col justify-between p-3.5 z-10">
                        <div className="self-end w-7 h-7 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-rose-400 group-hover:bg-rose-500 group-hover:text-black transition-all">
                          <Coffee className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider text-white drop-shadow-md">Juices & Shakes</h4>
                        </div>
                      </div>
                    </button>

                    {/* Stationery category */}
                    <button
                      onClick={() => handleCategoryShortcut('Stationery')}
                      className="relative h-28 rounded-2xl overflow-hidden border border-white/5 text-left hover:border-amber-400/40 transition-all cursor-pointer group shadow-xl"
                    >
                      {/* Background Image */}
                      <img
                        src="src\assets\images\depositphotos_6794011-stock-photo-stationery-isolated-on-white.jpg"
                        alt="Stationery Category"
                        className="w-full h-full object-cover absolute inset-0 group-hover:scale-110 transition-transform duration-500"
                        referrerPolicy="no-referrer"
                      />
                      {/* Deep Premium Gradient Overlay */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/10" />
                      
                      {/* Inner Content */}
                      <div className="relative h-full flex flex-col justify-between p-3.5 z-10">
                        <div className="self-end w-7 h-7 rounded-lg bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-sky-400 group-hover:bg-sky-500 group-hover:text-white transition-all">
                          <BookOpen className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-black uppercase tracking-wider text-white drop-shadow-md">Stationery</h4>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Embedded Spinning Roulette Wheel Option */}
                <SpinWheel items={items} onAddToCart={(item) => handleUpdateCart(item.id, 'add')}     viewMode={viewMode} />
       
       
       
       
          {/* Spotlight Items Panel */}
                <div>
                  <div className="flex items-center gap-1.5 mb-3 px-1">
                    <TrendingUp className="w-4 h-4 text-[#ffcc00] animate-bounce" />
                    <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest font-sans flex items-center gap-1.5">
                      <span className="w-1.5 h-3.5 bg-red-600 rounded-full inline-block" />
                      <span>Today's Student Spotlight</span>
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {recommendedItems.map((item) => {
                      return (
                        <div
                          key={item.id}
                          className="bg-[#1E1E1E] border border-white/5 rounded-2xl p-3 flex items-center justify-between hover:border-white/10 transition-all shadow-md"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-12 h-12 rounded-xl object-cover border border-white/5"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=150&q=80";
                              }}
                            />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-white truncate">{item.name}</h4>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="font-mono text-[11px] font-bold text-amber-500">₹{item.price}</span>
                                <span className="text-white/20">•</span>
                                <span className="text-[9px] text-white/40 font-mono font-bold uppercase">{item.category}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={() => handleUpdateCart(item.id, 'add')}
                            className="bg-amber-500 hover:bg-amber-400 text-black font-black text-[10px] tracking-wider py-1.5 px-3.5 rounded-lg transition-all cursor-pointer"
                          >
                            ADD
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* Menu Tab screen */}
            {activeTab === 'menu' && (
              <motion.div
                key="menu-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                className="space-y-5"
              >
                {/* Search Bar for filtering */}
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/40 w-4.5 h-4.5" />
                  <input
                    type="text"
                    placeholder="Search food, drinks, milkshakes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-[#1E1E1E] text-white border border-white/5 rounded-2xl py-3.5 pl-11 pr-4 text-xs font-semibold focus:outline-none focus:border-amber-500 shadow-xl transition-all placeholder-white/40"
                  />
                </div>

                {/* Filters Row */}
                <div className="space-y-3.5">
                  {/* Category Chips Scroll */}
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-4 px-4 scrollbar-none">
                    <button
                      onClick={() => setSelectedCategory(null)}
                      className={`py-1.5 px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                        selectedCategory === null
                          ? 'bg-amber-500 text-black border-amber-500 font-extrabold'
                          : 'bg-[#1E1E1E] text-white/80 border-white/5 hover:bg-[#2A2A2A]'
                      }`}
                    >
                      All Categories
                    </button>
                    {['Snacks', 'Fast Food', 'Juices', 'Stationery'].map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`py-1.5 px-3.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                          selectedCategory === cat
                            ? 'bg-amber-500 text-black border-amber-500 font-extrabold'
                            : 'bg-[#1E1E1E] text-white/80 border-white/5 hover:bg-[#2A2A2A]'
                        }`}
                      >
                        {cat === 'Juices' ? 'Juices & Milkshakes' : cat}
                      </button>
                    ))}
                  </div>

                  {/* Food Type Toggles (Veg / Non-veg) */}
                  <div className="flex items-center justify-between gap-2.5 bg-[#1E1E1E] p-1 rounded-xl border border-white/5">
                    {(['all', 'veg', 'non-veg'] as const).map((type) => (
                      <button
                        key={type}
                        onClick={() => setFoodTypeFilter(type)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                          foodTypeFilter === type
                            ? 'bg-amber-500 text-black font-extrabold shadow-md'
                            : 'text-white/50 hover:text-white'
                        }`}
                      >
                        {type === 'all' ? 'All Types' : type === 'veg' ? 'Veg Only' : 'Non-Veg'}
                      </button>
                    ))}
                  </div>

                  {/* Price Limit Chips */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-white/40 font-mono font-bold uppercase tracking-wider">Prices:</span>
                    {(['all', '40', '50', '100'] as const).map((limit) => (
                      <button
                        key={limit}
                        onClick={() => setPriceLimit(limit)}
                        className={`py-1 px-2.5 rounded-lg text-[10px] font-mono font-bold transition-all cursor-pointer border ${
                          priceLimit === limit
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                            : 'bg-[#1E1E1E] text-white/60 border-white/5 hover:bg-[#2A2A2A]'
                        }`}
                      >
                        {limit === 'all' ? 'Any Price' : `≤ ₹${limit}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Items Grid */}
                {filteredMenuItems.length === 0 ? (
                  <div className="bg-[#1E1E1E] rounded-3xl p-12 text-center border border-white/5">
                    <UtensilsCrossed className="w-12 h-12 text-white/20 mx-auto mb-3" />
                    <h3 className="text-white font-extrabold text-sm">No Cravings Match</h3>
                    <p className="text-white/40 text-xs max-w-xs mx-auto mt-1">
                      We couldn't find items matching your search criteria. Try clearing some filters.
                    </p>
                  </div>
                ) : (
                  <div className={`grid gap-3.5 transition-all duration-300 ${
                    viewMode === 'phone' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`}>
                    {filteredMenuItems.map((item) => (
                      <MenuCard
                        key={item.id}
                        item={item}
                        cartQuantity={cart[item.id] || 0}
                        isFavorite={favorites.includes(item.id)}
                        onToggleFavorite={handleToggleFavorite}
                        onUpdateCart={handleUpdateCart}
                        onVote={handleVote}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* Budget Matcher screen */}
            {activeTab === 'budget' && (
              <motion.div
                key="budget-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
              >
                <BudgetMode items={items} onAddToCart={(item) => handleUpdateCart(item.id, 'add')} viewMode={viewMode} />
              </motion.div>
            )}

            {/* Favorites Tab screen */}
            {activeTab === 'favorites' && (
              <motion.div
                key="favorites-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <div>
                  <h2 className="text-lg font-black text-white tracking-tight">Your Saved Favorites</h2>
                  <p className="text-xs text-white/50">Fast order shortcuts for items you love most</p>
                </div>

                {favoriteItemsList.length === 0 ? (
                  <div className="bg-[#1E1E1E] rounded-3xl p-12 text-center border border-white/5">
                    <Heart className="w-12 h-12 text-white/20 mx-auto mb-3" />
                    <h3 className="text-white font-extrabold text-sm">Your Favorites is Empty</h3>
                    <p className="text-white/40 text-xs max-w-xs mx-auto mt-1">
                      Tap the heart icon on any food item to add shortcuts here.
                    </p>
                    <button
                      onClick={() => setActiveTab('menu')}
                      className="mt-4 bg-amber-500 text-black font-extrabold text-xs py-2.5 px-5 rounded-xl hover:bg-amber-400 cursor-pointer"
                    >
                      Browse Menu Now
                    </button>
                  </div>
                ) : (
                  <div className={`grid gap-3.5 transition-all duration-300 ${
                    viewMode === 'phone' ? 'grid-cols-2' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
                  }`}>
                    {favoriteItemsList.map((item) => (
                      <MenuCard
                        key={item.id}
                        item={item}
                        cartQuantity={cart[item.id] || 0}
                        isFavorite={true}
                        onToggleFavorite={handleToggleFavorite}
                        onUpdateCart={handleUpdateCart}
                        onVote={handleVote}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}

            {/* About Creator Tab screen */}
            {activeTab === 'about' && (
              <motion.div
                key="about-screen"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 10 }}
                transition={{ duration: 0.25 }}
              >
                <AboutPage isDarkMode={isDarkMode} viewMode={viewMode} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Sticky Floating Bottom Navigation Bar */}
        <nav id="app-bottom-nav" className={`absolute bottom-0 left-0 right-0 bg-[#1A1A1A]/95 backdrop-blur-md border-t border-white/5 py-3 px-5 flex justify-between items-center z-30 shrink-0 ${
          viewMode === 'website' ? 'md:hidden' : ''
        }`}>
          {/* Home Tab */}
          <button
            onClick={() => setActiveTab('home')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-all ${
              activeTab === 'home' ? 'text-amber-500 font-black' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Home className="w-5 h-5 stroke-[2]" />
            <span className="text-[10px] font-bold font-sans">Home</span>
          </button>

          {/* Menu Tab */}
          <button
            onClick={() => setActiveTab('menu')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-all ${
              activeTab === 'menu' ? 'text-amber-500 font-black' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <UtensilsCrossed className="w-5 h-5 stroke-[2]" />
            <span className="text-[10px] font-bold font-sans">Menu</span>
          </button>

          {/* Budget Matcher Tab */}
          <button
            onClick={() => setActiveTab('budget')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-all ${
              activeTab === 'budget' ? 'text-amber-500 font-black' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Coins className="w-5 h-5 stroke-[2]" />
            <span className="text-[10px] font-bold font-sans">Budget</span>
          </button>

          {/* Favorites Tab */}
          <button
            onClick={() => setActiveTab('favorites')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-all ${
              activeTab === 'favorites' ? 'text-amber-500 font-black' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <Heart className="w-5 h-5 stroke-[2]" />
            <span className="text-[10px] font-bold font-sans">Favorites</span>
          </button>

          {/* About Creator Tab */}
          <button
            onClick={() => setActiveTab('about')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-all ${
              activeTab === 'about' ? 'text-amber-500 font-black' : 'text-white/40 hover:text-white/75'
            }`}
          >
            <User className="w-5 h-5 stroke-[2]" />
            <span className="text-[10px] font-bold font-sans">About</span>
          </button>
        </nav>

        </div> {/* Ends Central Core Workspace Column */}

        {/* Right Sidebar (Only in Website View on Larger Screens) */}
        {viewMode === 'website' && (
          <aside className={`hidden lg:flex flex-col w-80 shrink-0 z-20 h-full overflow-y-auto scrollbar-none border-l transition-colors duration-300 ${
            isDarkMode 
              ? 'bg-[#141416] border-white/5 text-white' 
              : 'bg-white border-stone-200 text-stone-900'
          }`}>
            {/* Live Cart Integration */}
            <div className="p-5 flex flex-col h-full justify-between flex-1">
              <div className="space-y-4">
                <div className="bg-[#1E1E1E] border border-white/5 rounded-3xl p-4 shadow-inner">
                  <div className="flex items-center justify-between gap-3">
                    <div className="max-w-[170px]">
                      <span className="text-[10px] text-amber-500 font-bold font-mono tracking-wider uppercase mb-1 block">Pocket Matcher</span>
                      <h4 className="text-sm font-black text-white mb-1">Find budget combos</h4>
                      <p className="text-[11px] text-white/60 leading-relaxed">
                        Tap to explore wallet-friendly food pairings instantly.
                      </p>
                    </div>
                    <button
                      onClick={() => setActiveTab('budget')}
                      className="w-11 h-11 rounded-2xl bg-amber-500 flex items-center justify-center text-black hover:bg-amber-400 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-md"
                    >
                      <Coins className="w-5 h-5 text-black" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-col flex-1 min-h-0">
                  <div className="flex justify-between items-center mb-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-amber-500 animate-pulse" />
                      <span className={`font-extrabold text-xs uppercase tracking-wider ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>Cravings Basket</span>
                    </div>
                  {Object.keys(cart).length > 0 && (
                    <button
                      onClick={handleClearCart}
                      className={`text-[9px] flex items-center gap-1 cursor-pointer transition-colors uppercase font-bold ${
                        isDarkMode ? 'text-white/40 hover:text-white' : 'text-stone-400 hover:text-stone-700'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Clear</span>
                    </button>
                  )}
                </div>
              </div>

                {/* Cart List Inside Sidebar */}
                <div className="space-y-2.5 flex-1 overflow-y-auto scrollbar-none pr-1">
                  {Object.keys(cart).length === 0 ? (
                    <div className={`text-center py-12 rounded-2xl border border-dashed ${
                      isDarkMode ? 'bg-black/10 border-white/5' : 'bg-stone-50 border-stone-200'
                    }`}>
                      <ShoppingBag className={`w-8 h-8 mx-auto mb-1.5 ${isDarkMode ? 'text-white/15' : 'text-stone-300'}`} />
                      <p className={`text-[10px] ${isDarkMode ? 'text-white/40' : 'text-stone-400'}`}>Your basket is empty.</p>
                      <button
                        onClick={() => setActiveTab('menu')}
                        className="text-[10px] text-amber-500 underline mt-1 font-bold inline-block animate-pulse"
                      >
                        Browse live menu
                      </button>
                    </div>
                  ) : (
                    Object.entries(cart).map(([id, quantity]) => {
                      const item = items.find((i) => i.id === id);
                      if (!item) return null;
                      return (
                        <div key={item.id} className={`flex items-center justify-between gap-2.5 p-2.5 rounded-xl border ${
                          isDarkMode ? 'bg-black/20 border-white/5' : 'bg-stone-50 border-stone-200 shadow-sm'
                        }`}>
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-8 h-8 rounded-lg object-cover border border-white/5 shrink-0"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80";
                              }}
                            />
                            <div className="min-w-0 flex-1">
                              <h4 className={`text-[11px] font-bold truncate leading-tight ${isDarkMode ? 'text-white' : 'text-stone-900'}`}>{item.name}</h4>
                              <p className="text-[9px] text-amber-500 font-mono">₹{item.price} each</p>
                            </div>
                          </div>

                          {/* Incrementor */}
                          <div className={`flex items-center gap-1.5 rounded-md p-0.5 shrink-0 ${
                            isDarkMode ? 'bg-[#121212] border border-white/5 text-white' : 'bg-stone-100 border border-stone-200 text-stone-900'
                          }`}>
                            <button
                              onClick={() => handleUpdateCart(item.id, 'remove')}
                              className={`w-4 h-4 flex items-center justify-center font-extrabold text-[9px] rounded cursor-pointer ${
                                isDarkMode ? 'hover:bg-white/10' : 'hover:bg-stone-200'
                              }`}
                            >
                              -
                            </button>
                            <span className="font-mono text-[9px] font-bold w-3 text-center">{quantity}</span>
                            <button
                              onClick={() => handleUpdateCart(item.id, 'add')}
                              className={`w-4 h-4 flex items-center justify-center font-extrabold text-[9px] rounded cursor-pointer ${
                                isDarkMode ? 'hover:bg-white/10' : 'hover:bg-stone-200'
                              }`}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {Object.keys(cart).length > 0 && (
                <div className={`mt-4 pt-4 border-t space-y-2.5 shrink-0 ${isDarkMode ? 'border-white/5' : 'border-stone-200'}`}>
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className={isDarkMode ? 'text-white' : 'text-stone-800'}>Grand Total</span>
                    <span className="font-mono text-xs font-extrabold text-amber-500">₹{totalCartPrice}</span>
                  </div>
                  <button
                    onClick={() => setShowCheckout(true)}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-[10px] tracking-widest uppercase flex items-center justify-center gap-1 transition-all cursor-pointer shadow-md animate-pulse"
                  >
                    <span>Instant Checkout</span>
                    <ChevronRight className="w-3.5 h-3.5 stroke-[2.5]" />
                  </button>
                </div>
              )}
            </div>
          </aside>
        )}

        {/* Slide-Up Bottom Cart drawer panel */}
        <AnimatePresence>
          {isCartOpen && (
            <div id="cart-overlay-background" className="absolute inset-0 bg-black/80 backdrop-blur-md z-40">
              {/* Tap backdrop to close */}
              <div className="absolute inset-0" onClick={() => setIsCartOpen(false)} />

              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                className="absolute bottom-0 left-0 right-0 bg-[#121212] rounded-t-[32px] border-t border-white/5 max-h-[85%] flex flex-col z-50 overflow-hidden shadow-2xl"
              >
                {/* Drawer drag handle indicator */}
                <div className="w-12 h-1 bg-white/10 rounded-full mx-auto my-3" />

                <div className="px-5 pb-4 flex justify-between items-center border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <ShoppingBag className="w-5 h-5 text-amber-500" />
                    <h3 className="font-extrabold text-white text-lg">Your Cravings Basket</h3>
                  </div>
                  <button
                    onClick={handleClearCart}
                    className="p-1 rounded-lg text-white/40 hover:text-white cursor-pointer transition-colors"
                    title="Clear Cart"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Cart items list */}
                <div className="p-5 overflow-y-auto space-y-4 flex-1 max-h-[280px]">
                  {Object.keys(cart).length === 0 ? (
                    <div className="text-center py-10">
                      <ShoppingBag className="w-12 h-12 text-white/20 mx-auto mb-2" />
                      <p className="text-white/40 text-xs">Your basket is completely empty.</p>
                    </div>
                  ) : (
                    Object.entries(cart).map(([id, quantity]) => {
                      const item = items.find((i) => i.id === id);
                      if (!item) return null;
                      return (
                        <div key={item.id} className="flex items-center justify-between gap-3 bg-[#1E1E1E] p-3 rounded-2xl border border-white/5">
                          <div className="flex items-center gap-3 min-w-0">
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-10 h-10 rounded-xl object-cover border border-white/5"
                              referrerPolicy="no-referrer"
                              onError={(e) => {
                                e.currentTarget.src = "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=100&q=80";
                              }}
                            />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold text-white truncate">{item.name}</h4>
                              <p className="text-[10px] text-amber-500 font-mono">₹{item.price} each</p>
                            </div>
                          </div>

                          {/* Incrementor */}
                          <div className="flex items-center gap-2.5 bg-[#121212] text-white border border-white/5 rounded-lg p-1">
                            <button
                              onClick={() => handleUpdateCart(item.id, 'remove')}
                              className="w-6 h-6 flex items-center justify-center font-extrabold text-xs hover:bg-white/10 rounded-md cursor-pointer transition-all"
                            >
                              -
                            </button>
                            <span className="font-mono text-xs font-bold w-4 text-center">{quantity}</span>
                            <button
                              onClick={() => handleUpdateCart(item.id, 'add')}
                              className="w-6 h-6 flex items-center justify-center font-extrabold text-xs hover:bg-white/10 rounded-md cursor-pointer transition-all"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Bill details and Checkout Button */}
                <div className="p-5 border-t border-white/5 bg-[#1A1A1A]">
                  <div className="flex justify-between items-center mb-4 text-sm font-bold text-white">
                    <span>Grand Total</span>
                    <span className="font-mono text-base font-black text-amber-500">
                      ₹{totalCartPrice}
                    </span>
                  </div>

                  <button
                    disabled={Object.keys(cart).length === 0}
                    onClick={() => {
                      setIsCartOpen(false);
                      setShowCheckout(true);
                    }}
                    className={`w-full py-4 rounded-2xl font-black text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer ${
                      Object.keys(cart).length === 0
                        ? 'bg-[#1E1E1E] text-white/20 border border-white/5 cursor-not-allowed'
                        : 'bg-amber-500 text-black hover:bg-amber-400 active:scale-98'
                    }`}
                  >
                    <span>Place Digital Order</span>
                    <ChevronRight className="w-4 h-4 stroke-[2.5]" />
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Digital Receipt Checkout Modal Overlay */}
        <AnimatePresence>
          {showCheckout && (
            <CheckoutModal
              cart={cart}
              items={items}
              totalPrice={totalCartPrice}
              onClose={() => setShowCheckout(false)}
              onClearCart={handleClearCart}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
