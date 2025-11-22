import React, { useState } from 'react';
import { CATEGORIES } from '../constants';

interface TopicSelectorProps {
  onComplete: (selectedIds: string[]) => void;
}

export const TopicSelector: React.FC<TopicSelectorProps> = ({ onComplete }) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const handleToggle = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(sid => sid !== id));
      return;
    }
    if (selectedIds.length >= 6) return;
    setSelectedIds(prev => [...prev, id]);
  };

  const isTeam1Turn = selectedIds.length < 3;
  const remainingPicks = 6 - selectedIds.length;
  const teamPicksLeft = isTeam1Turn ? (3 - selectedIds.length) : (3 - (selectedIds.length - 3));

  const handleConfirm = () => {
    if (selectedIds.length === 6) {
      onComplete(selectedIds);
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-4 animate-slideIn flex flex-col h-[90vh] relative z-10">
      <div className="flex justify-between items-end mb-6 bg-white/60 backdrop-blur-xl p-6 rounded-3xl shadow-sm border border-white/50">
        <div>
            <h2 className="text-3xl font-black text-slate-800 mb-1">اختيار الأندية والمواضيع</h2>
            <p className="text-slate-600 font-medium">يجب اختيار 6 مواضيع للبدء (3 لكل فريق)</p>
        </div>
        <div className="text-left">
            <div className={`text-xl font-bold px-6 py-3 rounded-2xl shadow-sm transition-colors backdrop-blur-md ${isTeam1Turn ? 'bg-blue-100/80 text-blue-900 border border-blue-200' : 'bg-purple-100/80 text-purple-900 border border-purple-200'}`}>
                {remainingPicks > 0 ? (
                   <>دور {isTeam1Turn ? 'الفريق الأول' : 'الفريق الثاني'} (باقي {teamPicksLeft})</>
                ) : (
                    <>اكتمل الاختيار ✅</>
                )}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-y-auto pb-24 px-2 custom-scrollbar">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedIds.includes(cat.id);
          const selectionIndex = selectedIds.indexOf(cat.id);
          const pickedByTeam1 = selectionIndex !== -1 && selectionIndex < 3;

          return (
            <button
              key={cat.id}
              onClick={() => handleToggle(cat.id)}
              disabled={!isSelected && selectedIds.length >= 6}
              className={`relative flex flex-col items-center justify-center p-4 h-40 rounded-3xl border-2 transition-all duration-300 group backdrop-blur-md ${
                isSelected
                  ? pickedByTeam1 
                    ? 'bg-blue-50/90 border-blue-500 shadow-lg scale-95' 
                    : 'bg-purple-50/90 border-purple-500 shadow-lg scale-95'
                  : 'bg-white/40 border-white/60 hover:bg-white/70 hover:border-indigo-300 hover:shadow-xl hover:-translate-y-1 animate-float'
              } ${!isSelected && selectedIds.length >= 6 ? 'opacity-40 grayscale cursor-not-allowed' : ''}`}
              style={{ animationDelay: `${Math.random() * 2}s` }}
            >
              <div className="text-5xl mb-3 transform group-hover:scale-110 transition-transform duration-300 drop-shadow-sm">{cat.icon}</div>
              <span className={`text-lg font-bold text-center leading-tight ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{cat.name}</span>
              
              {isSelected && (
                 <div className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-md ${pickedByTeam1 ? 'bg-blue-500' : 'bg-purple-500'}`}>
                    {selectionIndex + 1}
                 </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="absolute bottom-6 left-0 right-0 flex justify-center z-20 pointer-events-none">
        <button
          onClick={handleConfirm}
          disabled={selectedIds.length !== 6}
          className={`pointer-events-auto px-16 py-5 rounded-2xl font-black text-2xl shadow-2xl transition-all duration-300 transform backdrop-blur-sm border border-white/20 ${
            selectedIds.length === 6
              ? 'bg-slate-900/90 text-white hover:scale-105 hover:bg-slate-800'
              : 'bg-slate-200/50 text-slate-400 cursor-not-allowed translate-y-20 opacity-0'
          }`}
        >
          بدء المسابقة
        </button>
      </div>
    </div>
  );
};