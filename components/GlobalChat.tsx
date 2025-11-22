
import React, { useState, useEffect, useRef } from 'react';
import { User, ChatMessage } from '../types';
import { ChatService } from '../services/chatService';
import { StoreService } from '../services/storeService';

interface GlobalChatProps {
  user: User;
}

export const GlobalChat: React.FC<GlobalChatProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [wallet, setWallet] = useState(StoreService.getWallet(user.id));
  const [selectedUser, setSelectedUser] = useState<string | null>(null); // For profile popup
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Simulated Pinned Announcements (Hardcoded for UI demo as per request)
  const pinnedAnnouncements = [
      { id: 'pin1', title: 'سواليف اللعيبة', body: 'مساحة مفتوحة للنقاش حول التحديات', icon: '🏟️', date: 'منذ 6 أشهر', bg: 'bg-slate-200 text-slate-900' },
      { id: 'pin2', title: 'تنبيه من إدارة تحداني', body: 'نود إعلامكم بأنه تم تحديث الجوائز اليومية...', icon: '📢', date: 'منذ 3 أشهر', bg: 'bg-slate-200 text-slate-900' },
      { id: 'pin3', title: 'دوري أخير 🔥', body: 'المنافسة تشتعل في اللحظات الأخيرة!', icon: '👑', date: 'الآن', bg: 'bg-[#2d1b4e] text-white border border-purple-500/50' }
  ];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    // Initial Load
    setMessages(ChatService.getGlobalMessages());
    setWallet(StoreService.getWallet(user.id));
    scrollToBottom();

    // Poll for new messages & updates
    const interval = setInterval(() => {
        const current = ChatService.getGlobalMessages();
        
        // Simulate incoming traffic
        if (Math.random() > 0.85) {
            const botMsg = ChatService.generateFakeMessage();
            const updated = [...current, botMsg].slice(-100); // Keep last 100
            localStorage.setItem('azzouz_global_chat_v1', JSON.stringify(updated));
            setMessages(updated);
        } else {
            setMessages(current);
        }
        setWallet(StoreService.getWallet(user.id));
    }, 3000);

    return () => clearInterval(interval);
  }, [user.id]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    // Rate limiting simulation could go here
    const updated = ChatService.sendGlobalMessage(user, inputValue);
    setMessages(updated);
    setInputValue('');
  };

  const formatTime = (timestamp: number) => {
      const diff = Date.now() - timestamp;
      const min = Math.floor(diff / 60000);
      if (min < 1) return 'الآن';
      if (min < 60) return `قبل ${min} دقيقة`;
      const hours = Math.floor(min / 60);
      if (hours < 24) return `قبل ${hours} ساعة`;
      return 'منذ يوم';
  };

  return (
    <div className="flex flex-col h-full bg-[#150825] text-white font-cairo relative overflow-hidden">
        
        {/* 1. Top Bar (Wallet & Notifications) */}
        <div className="bg-[#1a0b2e]/90 backdrop-blur-md p-4 flex justify-between items-center border-b border-white/5 shadow-lg z-20">
             <div className="flex gap-3 overflow-x-auto custom-scrollbar pb-1">
                 {/* Voice Cards */}
                 <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-cyan-500/30">
                     <span className="text-cyan-400 text-lg">🎙️</span>
                     <span className="font-bold text-white">{wallet.voiceCards}</span>
                     <button className="w-5 h-5 bg-cyan-600 rounded-full flex items-center justify-center text-xs font-bold text-white hover:bg-cyan-500">+</button>
                 </div>
                 {/* Gems */}
                 <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-fuchsia-500/30">
                     <span className="text-fuchsia-400 text-lg">💎</span>
                     <span className="font-bold text-white">{wallet.gems}</span>
                     <button className="w-5 h-5 bg-fuchsia-600 rounded-full flex items-center justify-center text-xs font-bold text-white hover:bg-fuchsia-500">+</button>
                 </div>
                 {/* Coins */}
                 <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-full border border-amber-500/30">
                     <span className="text-amber-400 text-lg">🪙</span>
                     <span className="font-bold text-white">{wallet.coins}</span>
                     <button className="w-5 h-5 bg-amber-600 rounded-full flex items-center justify-center text-xs font-bold text-white hover:bg-amber-500">+</button>
                 </div>
             </div>
             
             <div className="relative">
                 <button className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center border border-white/10">
                     🔔
                 </button>
                 <span className="absolute top-0 right-0 w-3 h-3 bg-rose-500 rounded-full border-2 border-[#1a0b2e]"></span>
             </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar pb-20">
            
            {/* 2. Main Action Button (New Topic) */}
            <div className="p-4">
                <button className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 py-4 rounded-2xl shadow-[0_0_20px_rgba(139,92,246,0.4)] flex items-center justify-center gap-3 transition-transform active:scale-95 group">
                    <span className="text-xl font-black text-white">موضوع جديد</span>
                    <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white font-bold group-hover:rotate-90 transition-transform">+</div>
                </button>
            </div>

            {/* 3. Pinned Announcements */}
            <div className="px-4 space-y-3 mb-6">
                {pinnedAnnouncements.map(pin => (
                    <div key={pin.id} className={`p-4 rounded-2xl flex items-start gap-4 shadow-sm relative overflow-hidden ${pin.bg}`}>
                        <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center text-2xl shrink-0">
                            {pin.icon}
                        </div>
                        <div className="flex-1">
                            <h3 className="font-black text-base mb-1">{pin.title}</h3>
                            <p className="text-xs font-bold opacity-70 leading-relaxed">{pin.body}</p>
                            <span className="text-[10px] font-bold mt-2 block opacity-50">{pin.date}</span>
                        </div>
                        {pin.id === 'pin3' && <div className="absolute top-2 left-2 w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>}
                    </div>
                ))}
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 px-4 mb-4">
                <div className="h-px bg-white/10 flex-1"></div>
                <span className="text-xs text-slate-400 font-bold">المحادثات الحية</span>
                <div className="h-px bg-white/10 flex-1"></div>
            </div>

            {/* 4. Chat Feed */}
            <div className="px-4 space-y-3">
                {messages.map((msg) => {
                    const isMe = msg.senderId === user.id;
                    const isVip = Math.random() > 0.8; // Simulated VIP status

                    return (
                        <div key={msg.id} className={`relative group ${isMe ? 'flex flex-row-reverse' : 'flex'} items-start gap-3`}>
                            {/* Avatar */}
                            <button onClick={() => !isMe && setSelectedUser(msg.senderName)} className="relative shrink-0">
                                <div className="w-12 h-12 rounded-full bg-slate-800 border-2 border-white/10 flex items-center justify-center text-2xl overflow-hidden">
                                    {msg.avatar || '👤'}
                                </div>
                                {isVip && <div className="absolute -top-2 -right-1 text-sm">👑</div>}
                            </button>

                            {/* Message Card */}
                            <div className={`flex-1 max-w-[85%] p-4 rounded-2xl border shadow-sm relative ${isMe ? 'bg-indigo-600/20 border-indigo-500/30 rounded-tr-none' : 'bg-white/5 border-white/10 rounded-tl-none'}`}>
                                <div className="flex justify-between items-start mb-1">
                                    <span className={`text-sm font-bold ${isMe ? 'text-indigo-300' : 'text-slate-300'} flex items-center gap-1`}>
                                        {msg.senderName}
                                        {isVip && <span className="text-[10px] bg-amber-500/20 text-amber-400 px-1.5 rounded border border-amber-500/30">VIP</span>}
                                    </span>
                                    <span className="text-[9px] text-slate-500">{formatTime(msg.timestamp)}</span>
                                </div>
                                <p className="text-sm text-slate-200 leading-relaxed font-medium">
                                    {msg.text}
                                </p>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>
        </div>

        {/* 5. Input Bar */}
        <div className="p-4 bg-[#1a0b2e]/95 border-t border-white/10 backdrop-blur-lg absolute bottom-0 left-0 right-0 z-30">
            <form onSubmit={handleSend} className="flex items-center gap-3">
                <button type="button" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-slate-400 hover:text-white transition-colors">
                    😊
                </button>
                <div className="flex-1 relative">
                    <input 
                        type="text" 
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder="اكتب رسالتك هنا..." 
                        className="w-full bg-black/30 border border-white/10 rounded-full py-3 px-5 text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/50 transition-all text-sm font-bold"
                        maxLength={200}
                    />
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[10px] text-slate-600">
                        {200 - inputValue.length}
                    </span>
                </div>
                <button 
                    type="submit" 
                    disabled={!inputValue.trim()}
                    className="w-12 h-12 rounded-full bg-gradient-to-tr from-violet-600 to-fuchsia-600 flex items-center justify-center text-white shadow-[0_0_15px_rgba(139,92,246,0.5)] disabled:opacity-50 disabled:shadow-none transition-all hover:scale-105 active:scale-95"
                >
                    ➤
                </button>
            </form>
        </div>

        {/* Profile Popup (Simulated) */}
        {selectedUser && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fadeIn" onClick={() => setSelectedUser(null)}>
                <div className="bg-[#1e1235] w-full max-w-xs rounded-[2rem] p-6 border border-white/10 text-center shadow-2xl transform scale-100 transition-transform" onClick={e => e.stopPropagation()}>
                    <div className="w-20 h-20 mx-auto bg-slate-800 rounded-full flex items-center justify-center text-4xl mb-4 border-4 border-[#150825]">👤</div>
                    <h3 className="text-xl font-black text-white mb-1">{selectedUser}</h3>
                    <p className="text-slate-400 text-xs mb-6">مستوى 15 • محترف</p>
                    <div className="grid grid-cols-2 gap-3">
                        <button className="bg-indigo-600 text-white py-2 rounded-xl font-bold text-sm">إضافة صديق</button>
                        <button className="bg-white/10 text-white py-2 rounded-xl font-bold text-sm">تحدي</button>
                        <button className="col-span-2 text-rose-400 text-xs font-bold py-2 hover:bg-rose-500/10 rounded-xl">⚠️ إبلاغ / كتم</button>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};
