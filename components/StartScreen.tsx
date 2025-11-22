
import React, { useState } from 'react';
import { SecurityService } from '../services/securityService';

interface StartScreenProps {
  onStart: () => void;
  onOnline: () => void;
  onAdmin?: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart, onOnline, onAdmin }) => {
  const [showPinModal, setShowPinModal] = useState(false);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleAdminClick = () => { setShowPinModal(true); setError(''); setPin(''); };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const savedConfig = localStorage.getItem('azzouz_app_config');
    const storedPin = savedConfig ? JSON.parse(savedConfig).security?.adminPin : '1234';
    const result = SecurityService.verifyAdminPin(pin, storedPin || '1234');
    if (result.success) { setShowPinModal(false); if (onAdmin) onAdmin(); } 
    else if (result.locked) { setError(`محاولات كثيرة. انتظر ${result.waitTime} ثانية.`); } 
    else { setError('رمز المرور خاطئ'); }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full animate-fadeIn text-center px-4 relative z-10 w-full max-w-4xl mx-auto">
      
      {/* Settings Button (Floating Top Left) */}
      {onAdmin && (
          <button onClick={handleAdminClick} className="absolute top-6 left-6 text-slate-300 hover:text-white transition-colors p-3 bg-slate-800/80 rounded-full hover:bg-slate-700 border border-slate-600 shadow-lg z-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
      )}

      {/* Main Brand Section */}
      <div className="mb-12 relative flex flex-col items-center">
         {/* Subtle Glow Behind Logo */}
         <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-violet-600/30 blur-[60px] rounded-full pointer-events-none"></div>
         
         {/* Logo Icon */}
         <div className="relative z-10 w-40 h-40 mb-6 flex items-center justify-center">
             <div className="w-full h-full bg-gradient-to-tr from-violet-600 to-indigo-500 clip-hexagon flex items-center justify-center shadow-2xl border-[6px] border-white/10 backdrop-blur-sm">
                 <svg className="w-24 h-24 text-white drop-shadow-md" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                     <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
                 </svg>
             </div>
         </div>
         
         {/* Title Text */}
         <h1 className="text-7xl md:text-9xl font-black text-white tracking-tighter drop-shadow-2xl mb-2">
            تحداني
         </h1>
         <div className="h-1 w-24 bg-gradient-to-r from-transparent via-cyan-400 to-transparent mb-4 opacity-80"></div>
         <p className="text-cyan-300 text-lg md:text-xl font-bold tracking-[0.2em] uppercase bg-slate-900/40 px-4 py-1 rounded-full border border-cyan-500/20">
            منصة المسابقات الذكية
         </p>
      </div>
      
      {/* Action Buttons */}
      <div className="flex flex-col gap-6 w-full max-w-sm relative z-20">
        
        {/* Local Play Button */}
        <button onClick={onStart} className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-[2px] shadow-lg shadow-violet-900/40 transition-all hover:scale-[1.03] hover:shadow-violet-600/60 active:scale-95">
           <div className="relative h-full w-full bg-gradient-to-r from-violet-600 to-indigo-600 flex items-center justify-center gap-4 px-8 py-5 rounded-2xl border-t border-white/20">
              <span className="text-3xl filter drop-shadow-md">🎮</span>
              <span className="text-2xl font-black text-white drop-shadow-md">لعب محلي</span>
           </div>
        </button>

        {/* Online Play Button */}
        <button onClick={onOnline} className="group relative w-full overflow-hidden rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 p-[2px] shadow-lg shadow-cyan-900/40 transition-all hover:scale-[1.03] hover:shadow-cyan-500/60 active:scale-95">
           <div className="relative h-full w-full bg-gradient-to-r from-cyan-500 to-blue-600 flex items-center justify-center gap-4 px-8 py-5 rounded-2xl border-t border-white/20">
              <span className="text-3xl filter drop-shadow-md">🌍</span>
              <span className="text-2xl font-black text-white drop-shadow-md">أونلاين</span>
           </div>
        </button>
      </div>

      {/* Footer Badges */}
      <div className="mt-16 flex gap-10 opacity-70">
         <div className="flex flex-col items-center gap-2">
             <div className="text-2xl text-violet-400">🧠</div>
             <span className="text-xs font-bold text-slate-400">ذكاء Gemini</span>
         </div>
         <div className="w-px h-10 bg-slate-700"></div>
         <div className="flex flex-col items-center gap-2">
             <div className="text-2xl text-cyan-400">⚡</div>
             <span className="text-xs font-bold text-slate-400">سرعة فائقة</span>
         </div>
      </div>

      {/* Admin PIN Modal */}
      {showPinModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-800 p-8 rounded-3xl border border-slate-600 w-full max-w-sm text-center shadow-2xl relative">
            <h3 className="text-2xl font-black text-white mb-6">🔒 الدخول للمسؤول</h3>
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <input type="password" maxLength={4} value={pin} onChange={(e) => setPin(e.target.value)} className="w-full text-center text-3xl font-black tracking-[1rem] px-4 py-4 bg-slate-900 border border-slate-600 rounded-xl text-white focus:border-violet-500 focus:outline-none transition-all placeholder:tracking-normal" placeholder="••••" autoFocus />
              {error && <p className="text-rose-500 font-bold text-sm bg-rose-500/10 py-2 rounded-lg">{error}</p>}
              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-violet-600 hover:bg-violet-500 text-white py-3 rounded-xl font-bold shadow-lg transition-colors">دخول</button>
                <button type="button" onClick={() => setShowPinModal(false)} className="flex-1 bg-slate-700 hover:bg-slate-600 text-white py-3 rounded-xl font-bold transition-colors">إلغاء</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`.clip-hexagon { clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%); }`}</style>
    </div>
  );
};
