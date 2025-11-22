import React from 'react';
import { GameSession } from '../types';

interface ResultScreenProps {
  session: GameSession;
  onRestart: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({ session, onRestart }) => {
  
  const renderTeamResult = () => {
    const [score1, score2] = session.teamScores;
    let winner = '';
    let subtext = '';
    let emoji = '';

    if (score1 > score2) {
      winner = 'الفريق الأول فاز!';
      subtext = 'أداء أسطوري يستحق الكأس 🏆';
      emoji = '🎉';
    } else if (score2 > score1) {
      winner = 'الفريق الثاني فاز!';
      subtext = 'أداء أسطوري يستحق الكأس 🏆';
      emoji = '🎉';
    } else {
      winner = 'تعادل!';
      subtext = 'مباراة قوية جداً 🔥';
      emoji = '🤝';
    }

    return (
      <>
        <div className="text-7xl mb-6">{emoji}</div>
        <h2 className="text-4xl font-black text-slate-900 mb-2">{winner}</h2>
        <p className="text-slate-500 font-medium mb-10">{subtext}</p>
        
        <div className="flex gap-6 w-full mb-10">
          <div className={`flex-1 p-6 rounded-3xl border-2 flex flex-col items-center transition-all ${score1 >= score2 ? 'bg-blue-50 border-blue-500 shadow-xl scale-105 z-10' : 'bg-white border-slate-200 opacity-80'}`}>
            <span className="text-blue-800 font-bold mb-2 text-lg">الفريق الأول</span>
            <span className="text-5xl font-black text-blue-600">{score1}</span>
          </div>
          <div className={`flex-1 p-6 rounded-3xl border-2 flex flex-col items-center transition-all ${score2 >= score1 ? 'bg-purple-50 border-purple-500 shadow-xl scale-105 z-10' : 'bg-white border-slate-200 opacity-80'}`}>
            <span className="text-purple-800 font-bold mb-2 text-lg">الفريق الثاني</span>
            <span className="text-5xl font-black text-purple-600">{score2}</span>
          </div>
        </div>
      </>
    );
  };

  return (
    <div className="flex flex-col items-center justify-center w-full h-full p-6 animate-fadeIn bg-slate-50 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-10 left-10 w-64 h-64 bg-indigo-200 rounded-full blur-3xl opacity-40"></div>
      <div className="absolute bottom-10 right-10 w-64 h-64 bg-pink-200 rounded-full blur-3xl opacity-40"></div>

      <div className="relative z-10 bg-white/80 backdrop-blur-md w-full max-w-2xl rounded-[2.5rem] p-12 shadow-2xl text-center border border-white">
        {renderTeamResult()}

        <button
          onClick={onRestart}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white text-xl font-bold py-5 px-8 rounded-2xl transition-all hover:shadow-xl hover:-translate-y-1 flex items-center justify-center gap-3"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          لعب مرة أخرى
        </button>
      </div>
    </div>
  );
};