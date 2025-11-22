import React, { useState } from 'react';
import { GameSession, Question, Category, User } from '../types';
import { CATEGORIES, POINTS_TIERS } from '../constants';
import { RoomChat } from './RoomChat';

interface GameBoardProps {
  session: GameSession;
  onQuestionSelect: (question: Question) => void;
  onExit: () => void;
  currentUser?: User; 
}

export const GameBoard: React.FC<GameBoardProps> = ({ session, onQuestionSelect, onExit, currentUser }) => {
  const [isChatOpen, setIsChatOpen] = useState(false);
  const activeCategories = session.selectedCategoryIds.map(id => CATEGORIES.find(c => c.id === id)).filter((c): c is Category => !!c);
  const isTeam1Turn = session.currentTeamTurn === 0;

  const getQuestion = (catId: string, rowIndex: number) => {
    return session.questions.filter(q => q.categoryId === catId)[rowIndex];
  };

  return (
    <div className="w-full h-full flex flex-col animate-fadeIn overflow-hidden relative font-cairo text-white">
      {/* Digital HUD Header */}
      <div className="glass-panel mx-4 mt-4 p-4 rounded-2xl flex justify-between items-center z-20 shrink-0">
        <div className={`flex flex-col items-center px-6 py-2 rounded-xl border border-blue-500/30 ${isTeam1Turn ? 'bg-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.3)]' : 'bg-slate-900/50 opacity-50'}`}>
            <span className="text-blue-400 font-mono text-xs mb-1">TEAM_01</span>
            <span className="text-4xl font-black text-blue-400 font-mono tracking-widest">{session.teamScores[0].toString().padStart(4, '0')}</span>
        </div>

        <div className="text-center">
            <h1 className="text-2xl font-black italic tracking-tighter neon-text">TAHADDANI</h1>
            <div className={`mt-1 text-[10px] font-bold px-4 py-0.5 rounded-full border ${isTeam1Turn ? 'border-blue-500 text-blue-400' : 'border-purple-500 text-purple-400'}`}>
                 TURN: {isTeam1Turn ? 'TEAM 01' : 'TEAM 02'}
            </div>
        </div>

        <div className={`flex flex-col items-center px-6 py-2 rounded-xl border border-purple-500/30 ${!isTeam1Turn ? 'bg-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'bg-slate-900/50 opacity-50'}`}>
            <span className="text-purple-400 font-mono text-xs mb-1">TEAM_02</span>
            <span className="text-4xl font-black text-purple-400 font-mono tracking-widest">{session.teamScores[1].toString().padStart(4, '0')}</span>
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-auto p-6 custom-scrollbar">
          <div className="grid grid-cols-6 gap-3 h-full min-w-[1000px] mx-auto max-w-[1600px]">
              {activeCategories.map(cat => (
                  <div key={cat.id} className="flex flex-col gap-2 h-full">
                      <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-center h-24 flex flex-col items-center justify-center shadow-lg">
                          <span className="text-3xl mb-1 filter drop-shadow-[0_0_5px_rgba(255,255,255,0.5)]">{cat.icon}</span>
                          <span className="text-[10px] font-bold text-slate-300 uppercase tracking-wide leading-tight">{cat.name}</span>
                      </div>
                      
                      <div className="flex-1 flex flex-col gap-2">
                        {POINTS_TIERS.map((points, rowIndex) => {
                            const q = getQuestion(cat.id, rowIndex);
                            if (!q) return <div key={rowIndex} className="flex-1 bg-slate-800/30 rounded-lg animate-pulse"></div>;
                            
                            const tierColor = points === 200 ? 'text-cyan-400 border-cyan-500/30 hover:bg-cyan-500/10' : points === 400 ? 'text-violet-400 border-violet-500/30 hover:bg-violet-500/10' : 'text-rose-400 border-rose-500/30 hover:bg-rose-500/10';
                            
                            return (
                                <button
                                    key={q.id}
                                    disabled={q.isAnswered}
                                    onClick={() => onQuestionSelect(q)}
                                    className={`flex-1 rounded-lg border flex items-center justify-center font-mono font-bold text-2xl transition-all relative overflow-hidden group ${q.isAnswered ? 'border-transparent bg-slate-900/50 opacity-20' : `bg-slate-800/60 ${tierColor} hover:shadow-[0_0_15px_currentColor]`}`}
                                >
                                    {!q.isAnswered && <span className="relative z-10 group-hover:scale-110 transition-transform">{points}</span>}
                                </button>
                            );
                        })}
                      </div>
                  </div>
              ))}
          </div>
      </div>
      
      {session.onlineMode && currentUser && (
          <button onClick={() => setIsChatOpen(!isChatOpen)} className="absolute bottom-6 right-6 w-14 h-14 bg-cyan-600 rounded-full flex items-center justify-center text-2xl shadow-[0_0_20px_cyan] hover:scale-110 transition-transform z-50">💬</button>
      )}
      {session.onlineMode && currentUser && <RoomChat currentUser={currentUser} isOpen={isChatOpen} onClose={() => setIsChatOpen(false)} />}
      
      <button onClick={onExit} className="absolute top-6 left-6 text-rose-500 hover:text-white font-mono text-xs z-30">EXIT_GAME [X]</button>
    </div>
  );
};