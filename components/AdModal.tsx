
import React, { useState, useEffect } from 'react';
import { AdCampaign } from '../types';

interface AdModalProps {
  campaign?: AdCampaign | null; // Pass the campaign info
  onComplete: () => void;
  onClose: () => void; 
}

export const AdModal: React.FC<AdModalProps> = ({ campaign, onComplete, onClose }) => {
  const duration = 10; // Fixed duration for demo or from campaign
  const [timeLeft, setTimeLeft] = useState(duration);
  const [canClose, setCanClose] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          setCanClose(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const getNetworkLogo = (net?: string) => {
      switch(net) {
          case 'google_admob': return <span className="text-blue-500 font-black">AdMob</span>;
          case 'unity_ads': return <span className="text-white font-black">Unity Ads</span>;
          default: return <span className="text-slate-400">Ad Network</span>;
      }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm">
      <div className="relative w-full max-w-lg aspect-[9/16] bg-slate-900 flex flex-col items-center justify-center border border-slate-700 shadow-2xl">
        
        {/* Network Label */}
        <div className="absolute top-4 left-4 bg-black/50 px-2 py-1 rounded text-xs border border-white/10">
            Powered by {getNetworkLogo(campaign?.network)}
        </div>

        {/* Ad Content Simulation */}
        <div className="absolute inset-0 flex flex-col items-center justify-center animate-pulse z-0">
             <div className="text-6xl mb-4 text-white opacity-80">📺</div>
             <h2 className="text-white text-3xl font-black mb-2 text-center px-4">
                 {campaign ? campaign.title : 'إعلان رعائي'}
             </h2>
             <p className="text-slate-400">
                 {canClose ? 'انتهى العرض' : `سيتم إغلاق الإعلان خلال ${timeLeft}`}
             </p>
        </div>

        {/* Timer Ring */}
        <div className="absolute top-4 right-4 flex flex-col items-end gap-2 z-10">
             <div className="w-10 h-10 rounded-full border-4 border-slate-700 flex items-center justify-center text-white font-bold bg-slate-800 relative">
                 <span className="z-10">{timeLeft > 0 ? timeLeft : '✓'}</span>
                 <svg className="absolute inset-0 w-full h-full -rotate-90">
                     <circle cx="50%" cy="50%" r="16" stroke="white" strokeWidth="4" fill="none" 
                        strokeDasharray="100" strokeDashoffset={((duration - timeLeft)/duration) * 100} 
                        className="transition-all duration-1000"
                     />
                 </svg>
             </div>
        </div>

        {/* Bottom Bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800">
             <div 
                className="h-full bg-emerald-500 transition-all duration-1000 ease-linear" 
                style={{ width: `${((duration - timeLeft) / duration) * 100}%` }}
             ></div>
        </div>
        
        {/* Reward Button */}
        {canClose && (
            <div className="absolute bottom-20 left-0 right-0 flex justify-center z-20">
                 <button 
                    onClick={onComplete}
                    className="bg-emerald-500 text-white font-black px-8 py-4 rounded-full shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:scale-105 transition-transform animate-popIn flex items-center gap-2"
                 >
                     <span>استلام المكافأة</span>
                     {campaign?.rewardType !== 'none' && <span>🎁</span>}
                 </button>
            </div>
        )}
        
        {!canClose && (
            <button 
                onClick={() => { if(confirm("هل أنت متأكد؟ ستخسر المكافأة.")) onClose(); }}
                className="absolute top-4 right-16 text-white/50 text-xs hover:text-white mt-2"
            >
                تخطي ✕
            </button>
        )}

      </div>
    </div>
  );
};
