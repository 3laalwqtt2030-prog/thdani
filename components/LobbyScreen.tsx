
import React, { useState, useEffect } from 'react';
import { User, AdConfig, VoiceRoom, AdSlotType, MatchRoom, GameMode } from '../types';
import { StoreService } from '../services/storeService';
import { VoiceService } from '../services/voiceService';
import { AdService, AD_SLOTS } from '../services/adService';
import { MatchService } from '../services/matchService';
import { GlobalChat } from './GlobalChat';
import { FriendsList } from './FriendsList';

// --- UI_VERSION_NAME = "Tahaddani Pro UI" ---

interface LobbyScreenProps {
  currentUser: User;
  onGameStart: (matchType: 'random' | 'create' | 'join', mode?: GameMode, code?: string) => void;
  onBack: () => void;
  onOpenStore: () => void;
  onWatchAd: (slot?: AdSlotType) => void;
  onJoinVoice: (roomId?: string) => void;
  adConfig: AdConfig;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({ 
    currentUser, onGameStart, onOpenStore, onJoinVoice, onWatchAd, onBack, adConfig
}) => {
  const [activeView, setActiveView] = useState<'dashboard' | 'rooms' | 'chat' | 'friends'>('dashboard');
  const [wallet, setWallet] = useState(StoreService.getWallet(currentUser.id));
  const [activeVoiceRooms, setActiveVoiceRooms] = useState<VoiceRoom[]>([]);
  const [xpProgress] = useState(65);
  
  // Game Creation State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedMode, setSelectedMode] = useState<GameMode>(GameMode.SOLO);

  useEffect(() => {
     const refresh = () => {
         setWallet(StoreService.getWallet(currentUser.id));
         setActiveVoiceRooms(VoiceService.getActiveRooms());
     };
     refresh();
     const interval = setInterval(refresh, 5000);
     return () => clearInterval(interval);
  }, [currentUser]);

  const handleWatchAdSlot = (slot: AdSlotType) => {
      if (AdService.canWatchSlot(currentUser, slot)) {
          onWatchAd(slot);
      } else {
          alert("لقد حصلت على هذه المكافأة اليوم بالفعل! عد غداً. 🎁");
      }
  };

  const handleCreateConfirm = () => {
      setShowCreateModal(false);
      onGameStart('create', selectedMode);
  };

  // --- Components ---

  const Header = () => (
    <div className="bg-[#1a0b2e]/90 backdrop-blur-md pt-safe-top pb-4 px-4 flex justify-between items-center border-b border-white/5 shadow-xl z-30 sticky top-0">
        <div className="flex items-center gap-3">
            <div className="relative group">
                <div className="w-14 h-14 rounded-full p-[2px] bg-gradient-to-b from-fuchsia-500 to-violet-600 shadow-[0_0_15px_rgba(192,38,211,0.5)]">
                    <div className="w-full h-full rounded-full bg-[#1a0b2e] flex items-center justify-center text-2xl overflow-hidden relative">
                        {currentUser.avatar}
                        <div className="absolute inset-0 bg-gradient-to-tr from-transparent to-white/20"></div>
                    </div>
                </div>
                <div className="absolute -bottom-1 -right-1 bg-violet-600 text-white text-[10px] font-black px-1.5 rounded border border-[#1a0b2e]">
                    {currentUser.level}
                </div>
            </div>
            <div className="flex flex-col">
                <span className="text-white font-bold text-sm leading-none mb-1">{currentUser.username}</span>
                <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden border border-white/10">
                    <div className="h-full bg-gradient-to-r from-fuchsia-500 to-violet-500 shadow-[0_0_10px_currentColor]" style={{ width: `${xpProgress}%` }}></div>
                </div>
                <span className="text-[9px] text-violet-300 font-mono mt-0.5">{xpProgress}/100 XP</span>
            </div>
        </div>
        <div className="flex gap-2">
            <div className="flex flex-col items-end">
                 <div className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-t border-t border-x border-white/10">
                     <span className="text-xs">💎</span>
                     <span className="text-xs font-bold text-fuchsia-400">{wallet.gems}</span>
                 </div>
                 <div className="flex items-center gap-1 bg-black/40 px-2 py-0.5 rounded-b border-b border-x border-white/10 border-t border-t-white/5">
                     <span className="text-xs">🪙</span>
                     <span className="text-xs font-bold text-amber-400">{wallet.coins}</span>
                 </div>
            </div>
            <div className="flex flex-col justify-center items-center bg-cyan-900/20 px-2 rounded border border-cyan-500/30">
                 <span className="text-xs">🎙️</span>
                 <span className="text-xs font-bold text-cyan-400">{wallet.voiceCards}</span>
            </div>
        </div>
    </div>
  );

  const BottomNav = () => (
      <div className="fixed bottom-0 left-0 right-0 w-full bg-[#150825]/95 backdrop-blur-xl border-t border-white/5 pb-safe-bottom pt-2 px-2 z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.8)]">
          <div className="flex justify-around items-center max-w-xl mx-auto">
              {[
                  { id: 'dashboard', icon: '🏠', label: 'الرئيسية' },
                  { id: 'store', icon: '🛒', label: 'المتجر', action: onOpenStore },
                  { id: 'rooms', icon: '⚔️', label: 'لعب', isMain: true },
                  { id: 'tournaments', icon: '🏆', label: 'البطولات' },
                  { id: 'chat', icon: '💬', label: 'الشات' },
              ].map((item) => {
                  const isActive = activeView === item.id;
                  if (item.isMain) {
                      return (
                          <button 
                            key={item.id}
                            onClick={() => setActiveView('rooms')}
                            className="relative -top-6 group"
                          >
                              <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-violet-600 to-fuchsia-600 p-[3px] shadow-[0_0_20px_rgba(192,38,211,0.6)] group-hover:scale-110 transition-transform">
                                  <div className="w-full h-full rounded-full bg-[#1a0b2e] flex items-center justify-center">
                                      <span className="text-2xl group-hover:animate-pulse">{item.icon}</span>
                                  </div>
                              </div>
                              <span className="absolute -bottom-4 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">{item.label}</span>
                          </button>
                      );
                  }
                  return (
                      <button 
                        key={item.id}
                        onClick={() => {
                            if (item.action) item.action();
                            else setActiveView(item.id as any);
                        }}
                        className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${isActive ? 'text-white bg-white/5' : 'text-slate-500 hover:text-slate-300'}`}
                      >
                          <span className={`text-xl ${isActive ? 'drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]' : ''}`}>{item.icon}</span>
                          <span className="text-[9px] font-bold">{item.label}</span>
                      </button>
                  );
              })}
          </div>
      </div>
  );

  // --- Views ---

  const DashboardView = () => (
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-6 pb-24">
          <div className="grid grid-cols-3 gap-3">
              {/* ... Cards (same as before) ... */}
              <button onClick={() => alert("قريباً")} className="col-span-1 h-28 bg-gradient-to-br from-indigo-900 to-violet-900 rounded-2xl p-3 relative overflow-hidden group border border-white/10 shadow-lg hover:shadow-indigo-500/20 transition-shadow">
                  <div className="relative z-10 flex flex-col h-full justify-between items-start text-right">
                      <span className="text-2xl group-hover:scale-110 transition-transform">🎯</span>
                      <div><div className="font-black text-white text-xs md:text-sm">التحديات</div><div className="text-[9px] text-violet-200">طريق الجوائز</div></div>
                  </div>
              </button>
              <button onClick={() => alert("قريباً")} className="col-span-1 h-28 bg-gradient-to-br from-blue-900 to-cyan-900 rounded-2xl p-3 relative overflow-hidden group border border-white/10 shadow-lg hover:shadow-cyan-500/20 transition-shadow">
                  <div className="relative z-10 flex flex-col h-full justify-between items-start text-right">
                      <span className="text-2xl group-hover:scale-110 transition-transform">🛡️</span>
                      <div><div className="font-black text-white text-xs md:text-sm">الدوريات</div><div className="text-[9px] text-cyan-200">المنافسة</div></div>
                  </div>
              </button>
              <button onClick={() => alert("قريباً")} className="col-span-1 h-28 bg-gradient-to-br from-amber-700 to-orange-900 rounded-2xl p-3 relative overflow-hidden group border border-white/10 shadow-lg hover:shadow-orange-500/20 transition-shadow">
                  <div className="relative z-10 flex flex-col h-full justify-between items-start text-right">
                      <span className="text-2xl group-hover:scale-110 transition-transform">👑</span>
                      <div><div className="font-black text-white text-xs md:text-sm">الموسم</div><div className="text-[9px] text-amber-200">تحداني</div></div>
                  </div>
              </button>
          </div>

          <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-fuchsia-600 to-violet-600 rounded-[2.5rem] blur opacity-40 group-hover:opacity-75 transition duration-1000"></div>
              <button onClick={() => setActiveView('rooms')} className="relative w-full h-40 bg-[#1a0b2e] rounded-[2.5rem] border border-white/10 overflow-hidden flex flex-col items-center justify-center">
                  <div className="absolute inset-0 bg-gradient-to-tr from-violet-900/50 via-transparent to-fuchsia-900/50 opacity-50"></div>
                  <div className="relative z-10 text-center">
                      <span className="text-6xl mb-2 block filter drop-shadow-[0_0_10px_rgba(255,255,255,0.5)] group-hover:scale-110 transition-transform duration-300">🎮</span>
                      <h1 className="text-4xl font-black text-white tracking-tight drop-shadow-lg">العب الآن</h1>
                      <div className="mt-2 inline-block bg-white/10 backdrop-blur-md rounded-full px-4 py-1 border border-white/10"><span className="text-xs font-bold text-fuchsia-200">غرف التحدي المباشر</span></div>
                  </div>
              </button>
          </div>

          <button onClick={() => onGameStart('random')} className="w-full py-4 bg-slate-800/50 hover:bg-slate-800 border border-white/5 rounded-2xl flex items-center justify-center gap-3 transition-colors group">
               <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
               <span className="font-bold text-slate-300 group-hover:text-white">لعب سريع (عشوائي)</span>
               <span className="text-xl group-hover:translate-x-1 transition-transform">⚡</span>
          </button>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
               {(Object.entries(AD_SLOTS) as [AdSlotType, typeof AD_SLOTS['coins_reward']][]).map(([key, slot]) => (
                   <button key={key} onClick={() => handleWatchAdSlot(key)} className={`bg-gradient-to-br ${slot.color} bg-opacity-20 border border-white/10 rounded-2xl p-3 relative overflow-hidden group hover:scale-[1.02] transition-all shadow-lg`}>
                       <div className="absolute inset-0 bg-black/60 group-hover:bg-black/40 transition-colors"></div>
                       <div className="absolute top-2 right-2 text-xs bg-red-500 text-white px-1.5 rounded animate-pulse">!</div>
                       <div className="relative z-10 flex flex-col items-center justify-center h-full py-2">
                           <span className="text-3xl mb-2 group-hover:rotate-12 transition-transform filter drop-shadow-md">{slot.icon}</span>
                           <span className="font-bold text-white text-xs mb-0.5">{slot.title}</span>
                           <span className="text-[9px] text-white/80 bg-white/10 px-2 py-0.5 rounded-full">{slot.rewardDesc}</span>
                       </div>
                   </button>
               ))}
          </div>
      </div>
  );

  const RoomsView = () => {
      const [search, setSearch] = useState('');
      const [filter, setFilter] = useState('all');
      const rooms = MatchService.getMockRooms().filter(r => 
          r.hostName.toLowerCase().includes(search.toLowerCase()) || r.id.includes(search)
      );

      return (
        <div className="flex-1 flex flex-col bg-[#0f0618] relative pb-28">
            {/* Header Search */}
            <div className="p-4 flex items-center gap-4 border-b border-white/10 bg-[#1a0b2e]/50 backdrop-blur-sm sticky top-0 z-20">
                <button onClick={() => setActiveView('dashboard')} className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white hover:bg-white/10">➜</button>
                <div className="flex-1 relative">
                    <input value={search} onChange={e => setSearch(e.target.value)} placeholder="بحث عن غرفة..." className="w-full bg-white/10 border border-white/10 rounded-full py-2 px-4 pl-10 text-sm text-white focus:outline-none focus:border-violet-500" />
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex p-2 gap-2 bg-[#150825]">
                <button onClick={() => setFilter('all')} className={`flex-1 py-2 rounded-xl text-xs font-bold ${filter === 'all' ? 'bg-amber-500 text-black' : 'bg-white/5 text-slate-400'}`}>الكل</button>
                <button onClick={() => setFilter('1v1')} className={`flex-1 py-2 rounded-xl text-xs font-bold ${filter === '1v1' ? 'bg-violet-500 text-white' : 'bg-white/5 text-slate-400'}`}>1v1</button>
                <button onClick={() => setFilter('team')} className={`flex-1 py-2 rounded-xl text-xs font-bold ${filter === 'team' ? 'bg-fuchsia-500 text-white' : 'bg-white/5 text-slate-400'}`}>فرق</button>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-3">
                {rooms.map(room => (
                    <div key={room.id} className="bg-[#1e1235] border border-white/5 rounded-2xl p-3 flex items-center justify-between group hover:border-fuchsia-500/30 transition-all">
                        <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center text-xl border border-white/10 relative">
                                {room.mode === GameMode.SOLO ? '👤' : room.mode === GameMode.DUO ? '👥' : '👨‍👩‍👦'}
                                <span className="absolute -top-1 -right-1 bg-violet-600 text-[8px] px-1 rounded font-bold">{room.mode}</span>
                            </div>
                            <div>
                                <div className="text-sm font-bold text-white">{room.hostName}</div>
                                <div className="text-[10px] text-slate-400">ID: {room.id}</div>
                            </div>
                        </div>
                        
                        <div className="flex items-center gap-4">
                            <div className="flex gap-1">
                                {Array.from({ length: room.maxPlayers }).map((_, i) => (
                                    <div key={i} className={`w-2 h-4 rounded-full ${i < room.playersCount ? 'bg-cyan-500' : 'bg-slate-700'}`}></div>
                                ))}
                            </div>
                            <button className={`px-6 py-2 rounded-xl font-bold text-xs shadow-lg ${room.status === 'waiting' ? 'bg-blue-600 text-white hover:bg-blue-500' : 'bg-slate-700 text-slate-400 border border-slate-600'}`}>
                                {room.status === 'waiting' ? 'إلعب' : 'شاهد'}
                                {room.isPrivate && <span className="ml-1">🔒</span>}
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer Buttons */}
            <div className="p-4 flex gap-4 bg-[#1a0b2e]/95 border-t border-white/10 backdrop-blur-md fixed bottom-[80px] w-full left-0 z-30">
                <button onClick={() => onGameStart('random')} className="flex-1 bg-white/10 text-white py-3 rounded-2xl font-bold text-sm border border-white/10 hover:bg-white/20">لعب سريع</button>
                <button onClick={() => setShowCreateModal(true)} className="flex-1 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3 rounded-2xl font-bold text-sm shadow-[0_0_20px_rgba(168,85,247,0.4)] hover:scale-105 transition-transform">إنشاء غرفة</button>
            </div>
        </div>
      );
  };

  return (
    <div className="flex flex-col h-full w-full bg-[#0f0618] text-white font-cairo overflow-hidden relative">
        {/* Dynamic Background Elements */}
        <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-fuchsia-900/20 to-transparent pointer-events-none z-0"></div>
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-600/10 rounded-full blur-[100px] pointer-events-none z-0"></div>
        <div className="absolute top-1/4 right-0 w-64 h-64 bg-violet-600/10 rounded-full blur-[80px] pointer-events-none z-0"></div>

        <Header />

        <div className="flex-1 flex flex-col overflow-hidden relative z-10">
            {activeView === 'dashboard' && <DashboardView />}
            {activeView === 'rooms' && <RoomsView />}
            {activeView === 'chat' && <GlobalChat user={currentUser} />}
            {activeView === 'friends' && <FriendsList user={currentUser} onInvite={() => {}} />}
        </div>

        <BottomNav />

        {/* Create Room Modal */}
        {showCreateModal && (
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md animate-fadeIn p-4">
                <div className="bg-slate-900 w-full max-w-md rounded-[2rem] border border-white/10 shadow-2xl overflow-hidden">
                    <div className="p-6 border-b border-white/10 flex justify-between items-center">
                        <h3 className="text-xl font-black text-white">إعدادات الغرفة</h3>
                        <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white">✕</button>
                    </div>
                    <div className="p-6 space-y-6">
                        <div>
                            <label className="text-sm font-bold text-slate-400 mb-3 block">نمط اللعب</label>
                            <div className="grid grid-cols-3 gap-3">
                                {[
                                    { id: GameMode.SOLO, label: '1 ضد 1', icon: '👤' },
                                    { id: GameMode.DUO, label: '2 ضد 2', icon: '👥' },
                                    { id: GameMode.TRIO, label: '3 ضد 3', icon: '👨‍👩‍👦' }
                                ].map(m => (
                                    <button 
                                        key={m.id} 
                                        onClick={() => setSelectedMode(m.id)}
                                        className={`py-4 rounded-xl border-2 transition-all flex flex-col items-center gap-2 ${selectedMode === m.id ? 'bg-violet-600/20 border-violet-500 text-violet-300 shadow-[0_0_15px_rgba(139,92,246,0.2)]' : 'bg-white/5 border-transparent text-slate-500 hover:bg-white/10'}`}
                                    >
                                        <span className="text-2xl">{m.icon}</span>
                                        <span className="text-xs font-black">{m.label}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                        <button 
                            onClick={handleCreateConfirm}
                            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 py-4 rounded-xl font-black text-white shadow-lg hover:scale-[1.02] transition-transform"
                        >
                            إنشاء واستمرار
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
