
import React, { useState } from 'react';
import { User, MatchRoom, GameMode } from '../types';

interface TeamLobbyProps {
  room: MatchRoom;
  currentUser: User;
  onStart: (team1: User[], team2: User[]) => void;
  onLeave: () => void;
}

export const TeamLobby: React.FC<TeamLobbyProps> = ({ room, currentUser, onStart, onLeave }) => {
  // Determine team size based on mode
  const teamSize = room.mode === GameMode.TRIO ? 3 : room.mode === GameMode.DUO ? 2 : 1;
  
  const [team1, setTeam1] = useState<User[]>([currentUser]);
  const [team2, setTeam2] = useState<User[]>([]);

  const handleInvite = (teamIdx: number) => {
    // Simulate invite accept
    const botUser: User = {
      id: `bot_${Date.now()}_${Math.random()}`,
      username: `Guest_${Math.floor(Math.random()*100)}`,
      avatar: '👾',
      level: Math.floor(Math.random() * 10) + 1
    };
    
    if (teamIdx === 1 && team1.length < teamSize) setTeam1([...team1, botUser]);
    if (teamIdx === 2 && team2.length < teamSize) setTeam2([...team2, botUser]);
  };

  const isReady = team1.length === teamSize && team2.length === teamSize;

  const renderSlot = (user: User | undefined, teamIdx: number, index: number) => {
    if (user) {
      return (
        <div key={index} className="bg-[#1e1235] border border-white/10 rounded-2xl p-3 flex items-center gap-3 animate-popIn">
          <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xl border border-white/20">
            {user.avatar}
          </div>
          <div className="overflow-hidden">
            <div className="text-white font-bold text-xs truncate">{user.username}</div>
            <div className="text-[9px] text-slate-400">Lv.{user.level}</div>
          </div>
          {user.id === currentUser.id && <span className="ml-auto text-[10px] bg-indigo-600 px-2 rounded text-white">أنت</span>}
        </div>
      );
    }
    return (
      <button 
        key={index} 
        onClick={() => handleInvite(teamIdx)}
        className="bg-white/5 border border-dashed border-white/20 rounded-2xl p-3 flex items-center justify-center gap-2 text-slate-500 hover:bg-white/10 hover:text-white transition-all group"
      >
        <span className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">+</span>
        <span className="text-xs font-bold">دعوة</span>
      </button>
    );
  };

  return (
    <div className="flex flex-col h-full bg-[#0f0618] text-white font-cairo relative overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-[#1a0b2e]/90 backdrop-blur-md border-b border-white/5 flex justify-between items-center z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-xl shadow-lg">🎮</div>
          <div>
            <h2 className="font-black text-lg leading-none mb-1">تجهيز الغرفة</h2>
            <div className="flex gap-2 text-[10px] font-bold text-slate-400 uppercase">
              <span className="bg-white/10 px-2 py-0.5 rounded">{room.mode}</span>
              <span className="bg-white/10 px-2 py-0.5 rounded">ID: {room.id}</span>
            </div>
          </div>
        </div>
        <button onClick={onLeave} className="bg-rose-500/20 text-rose-400 px-4 py-2 rounded-xl font-bold text-xs hover:bg-rose-500 hover:text-white transition-colors">
          خروج
        </button>
      </div>

      {/* Teams Display */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-8 items-center justify-center relative z-10">
        
        {/* VS Badge */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-slate-900 rounded-full border-4 border-[#0f0618] flex items-center justify-center z-20 shadow-[0_0_30px_rgba(139,92,246,0.5)]">
          <span className="text-2xl font-black italic text-transparent bg-clip-text bg-gradient-to-br from-violet-400 to-fuchsia-400">VS</span>
        </div>

        {/* Team 1 (Blue) */}
        <div className="w-full max-w-md bg-blue-900/10 border border-blue-500/20 rounded-[2rem] p-6 relative">
          <div className="absolute -top-3 left-6 bg-blue-600 text-white px-4 py-1 rounded-full text-xs font-black shadow-lg">الفريق الأول (أنت)</div>
          <div className="grid gap-3 mt-2">
            {Array.from({ length: teamSize }).map((_, i) => renderSlot(team1[i], 1, i))}
          </div>
        </div>

        {/* Team 2 (Red/Purple) */}
        <div className="w-full max-w-md bg-fuchsia-900/10 border border-fuchsia-500/20 rounded-[2rem] p-6 relative">
          <div className="absolute -top-3 right-6 bg-fuchsia-600 text-white px-4 py-1 rounded-full text-xs font-black shadow-lg">الفريق الثاني (الخصم)</div>
          <div className="grid gap-3 mt-2">
            {Array.from({ length: teamSize }).map((_, i) => renderSlot(team2[i], 2, i))}
          </div>
        </div>

      </div>

      {/* Footer Actions */}
      <div className="p-4 bg-[#1a0b2e]/90 border-t border-white/5 backdrop-blur-md z-10">
        <button 
          onClick={() => onStart(team1, team2)}
          disabled={!isReady}
          className={`w-full py-4 rounded-2xl font-black text-xl shadow-lg flex items-center justify-center gap-2 transition-all ${
            isReady 
              ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-white hover:scale-[1.02] shadow-emerald-500/20' 
              : 'bg-slate-800 text-slate-500 cursor-not-allowed'
          }`}
        >
          {isReady ? 'ابدأ المباراة 🚀' : `بانتظار اكتمال اللاعبين (${team1.length + team2.length}/${teamSize * 2})`}
        </button>
        <p className="text-center text-[10px] text-slate-500 mt-3 font-bold">
          {isReady ? 'الجميع جاهز! يمكن للمضيف البدء.' : 'قم بدوة أصدقاء أو انتظر انضمام لاعبين'}
        </p>
      </div>
    </div>
  );
};
