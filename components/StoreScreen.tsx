import React, { useState, useEffect } from 'react';
import { User, StoreItem, UserWallet, UserSubscription } from '../types';
import { StoreService, STORE_CATALOG } from '../services/storeService';

interface StoreScreenProps {
  currentUser: User;
  onBack: () => void;
  onUpdateUser: (user: User) => void;
}

export const StoreScreen: React.FC<StoreScreenProps> = ({ currentUser, onBack, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState('featured');
  const [wallet, setWallet] = useState<UserWallet>(StoreService.getWallet(currentUser.id));
  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null);

  useEffect(() => { setWallet(StoreService.getWallet(currentUser.id)); }, [currentUser.id]);

  const items = STORE_CATALOG.filter(item => {
      if (activeTab === 'featured') return item.isPopular || item.discount;
      if (activeTab === 'vip') return item.type === 'subscription';
      if (activeTab === 'rare') return item.type === 'rare';
      if (activeTab === 'gems') return item.id.startsWith('gems_');
      return item.type !== 'subscription';
  });

  const handleBuy = (item: StoreItem) => {
      const result = StoreService.processPurchase(currentUser, item);
      if (result.success && result.newWallet) {
          setWallet(result.newWallet);
          onUpdateUser({ ...currentUser, wallet: result.newWallet });
          alert(result.message);
      } else { alert(result.message); }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white font-cairo">
      
      {/* Dark Header */}
      <div className="bg-slate-900/90 border-b border-slate-800 p-4 flex justify-between items-center sticky top-0 z-20 backdrop-blur-md">
         <button onClick={onBack} className="text-slate-400 hover:text-white font-bold flex gap-2"><span className="text-xl">➜</span> HUB</button>
         <div className="flex gap-4">
             <div className="bg-black/40 px-3 py-1 rounded-lg border border-amber-500/30 text-amber-400 font-mono">🪙 {wallet.coins.toLocaleString()}</div>
             <div className="bg-black/40 px-3 py-1 rounded-lg border border-cyan-500/30 text-cyan-400 font-mono">💎 {wallet.gems.toLocaleString()}</div>
         </div>
      </div>

      {/* Cyber Banner */}
      <div className="relative h-40 overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-r from-violet-900 to-fuchsia-900"></div>
          <div className="absolute inset-0 bg-grid opacity-30"></div>
          <div className="relative z-10 h-full flex flex-col justify-center px-8">
              <h1 className="text-4xl font-black italic tracking-tighter neon-text">STORE_V2.0</h1>
              <p className="text-violet-200 text-sm font-mono mt-1">UPGRADE YOUR ARSENAL // RARE ITEMS</p>
          </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-4 overflow-x-auto border-b border-slate-800 bg-slate-900/50">
          {['featured', 'vip', 'rare', 'cosmetics', 'gems'].map(id => (
              <button key={id} onClick={() => setActiveTab(id)} className={`px-4 py-2 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors ${activeTab === id ? 'bg-white text-black' : 'bg-slate-800 text-slate-400 hover:text-white'}`}>
                  {id}
              </button>
          ))}
      </div>

      {/* Items Grid */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-slate-950">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {items.map(item => (
                  <div key={item.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-4 hover:border-violet-500 transition-all hover:shadow-[0_0_20px_rgba(124,58,237,0.2)] group relative flex flex-col">
                      {item.rarity === 'legendary' && <div className="absolute top-0 right-0 bg-amber-500 text-black text-[9px] font-black px-2 py-0.5 rounded-bl-lg">LEGENDARY</div>}
                      <div className="w-16 h-16 bg-slate-800 rounded-xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform self-center border border-slate-700 group-hover:border-violet-500/50">
                          {item.icon}
                      </div>
                      <h3 className="font-bold text-slate-200">{item.name}</h3>
                      <p className="text-xs text-slate-500 mt-1 mb-4 line-clamp-2">{item.description}</p>
                      <button onClick={() => handleBuy(item)} className="mt-auto w-full py-2 bg-slate-800 hover:bg-violet-600 text-white font-bold rounded-lg text-sm border border-slate-700 hover:border-violet-500 transition-colors">
                          {item.price} {item.currency === 'coins' ? '🪙' : item.currency === 'gems' ? '💎' : '💵'}
                      </button>
                  </div>
              ))}
          </div>
      </div>
    </div>
  );
};