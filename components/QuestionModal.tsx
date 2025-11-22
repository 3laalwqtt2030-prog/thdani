
import React, { useState, useEffect } from 'react';
import { Question, GameSession, Lifelines } from '../types';
import { TIMER_SECONDS } from '../constants';

interface QuestionModalProps {
  question: Question;
  session: GameSession;
  onClose: (isCorrect: boolean, passedToOtherTeam: boolean, multiplier: number) => void;
  onUseLifeline: (teamIndex: number, lifeline: keyof Lifelines) => void;
  onSwapQuestion: (question: Question) => Promise<Question | null>;
  onMysteryEffect: (effect: string) => void;
}

// --- Icons & Assets ---

const CheckIcon = () => (
  <div className="bg-white/20 rounded-full p-2 backdrop-blur-sm animate-popIn">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  </div>
);

const XIcon = () => (
  <div className="bg-white/20 rounded-full p-2 backdrop-blur-sm animate-popIn">
    <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-white drop-shadow-md" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  </div>
);

const LIFELINE_INFO: Record<keyof Lifelines, { label: string; icon: string; color: string }> = {
  changeQuestion: { label: 'تبديل', icon: '🔄', color: 'text-cyan-600' },
  deleteTwo: { label: 'حذف 2', icon: '✂️', color: 'text-orange-600' },
  passQuestion: { label: 'تحويل', icon: '🎁', color: 'text-pink-600' },
  doublePoints: { label: 'دبل x2', icon: '✨', color: 'text-amber-500' },
  mystery: { label: 'صندوق', icon: '🎲', color: 'text-purple-600' }
};

const Tooltip = ({ text }: { text: string }) => (
  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-3 w-max max-w-[180px] px-4 py-2 bg-slate-800 text-white text-sm font-bold rounded-xl opacity-0 group-hover:opacity-100 transition-all duration-300 pointer-events-none shadow-2xl z-50 text-center translate-y-2 group-hover:translate-y-0">
    {text}
    <div className="absolute top-full left-1/2 -translate-x-1/2 border-8 border-transparent border-t-slate-800"></div>
  </div>
);

export const QuestionModal: React.FC<QuestionModalProps> = ({ 
  question: initialQuestion, 
  session, 
  onClose,
  onUseLifeline,
  onSwapQuestion,
  onMysteryEffect
}) => {
  const [question, setQuestion] = useState(initialQuestion);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasAnswered, setHasAnswered] = useState(false);
  const [isPassedTurn, setIsPassedTurn] = useState(false); 
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [isSwapping, setIsSwapping] = useState(false);
  const [multiplier, setMultiplier] = useState(1);
  const [pendingLifeline, setPendingLifeline] = useState<keyof Lifelines | null>(null);
  const [pendingAnswerIndex, setPendingAnswerIndex] = useState<number | null>(null);
  
  // Mystery Box State
  const [showMysterySpinner, setShowMysterySpinner] = useState(false);
  const [mysteryEffectName, setMysteryEffectName] = useState("");

  const originalTeam = session.currentTeamTurn;
  const currentActingTeam = isPassedTurn ? (originalTeam === 0 ? 1 : 0) : originalTeam;
  const teamLifelines = session.lifelines[originalTeam]; 
  const isTeam1Acting = currentActingTeam === 0;

  // Check for active timer effects
  useEffect(() => {
     const shortTimerEffect = session.activeEffects.find(e => e.type === 'short_timer' && e.targetTeam === currentActingTeam);
     if (shortTimerEffect && !hasAnswered && !isSwapping) {
         setTimeLeft(5);
     }
  }, [currentActingTeam, session.activeEffects, hasAnswered, isSwapping]);

  useEffect(() => {
    if (hasAnswered || isSwapping || pendingLifeline || showMysterySpinner || pendingAnswerIndex !== null) return;
    if (timeLeft <= 0) {
      handleFinish(false);
      return;
    }
    const timer = setInterval(() => setTimeLeft(p => p - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, hasAnswered, isSwapping, pendingLifeline, showMysterySpinner, pendingAnswerIndex]);

  const handleFinish = (correct: boolean) => {
    setHasAnswered(true);
    setTimeout(() => {
      onClose(correct, isPassedTurn, multiplier);
    }, 2500);
  };

  const handleOptionClick = (idx: number) => {
    if (hasAnswered || isSwapping || pendingLifeline || showMysterySpinner) return;
    // Instead of finishing immediately, set as pending for confirmation
    setPendingAnswerIndex(idx);
  };

  const submitAnswer = () => {
    if (pendingAnswerIndex === null) return;
    setSelectedOption(pendingAnswerIndex);
    const isCorrect = pendingAnswerIndex === question.correctIndex;
    setPendingAnswerIndex(null);
    handleFinish(isCorrect);
  };

  // --- Execution Logic ---
  const executeSwap = async () => {
    setIsSwapping(true);
    const newQ = await onSwapQuestion(question);
    if (newQ) {
      let cleanOptions = Array.isArray(newQ.options) ? newQ.options.filter(o => o && o.trim().length > 0) : [];
      const placeholders = ["الخيار الأول", "الخيار الثاني", "الخيار الثالث", "الخيار الرابع"];
      while (cleanOptions.length < 4) cleanOptions.push(placeholders[cleanOptions.length]);
      newQ.options = cleanOptions.slice(0, 4);
      setQuestion(newQ);
      setTimeLeft(TIMER_SECONDS);
      onUseLifeline(originalTeam, 'changeQuestion');
    }
    setIsSwapping(false);
  };

  const executeDeleteTwo = () => {
    const wrongIndices = question.options.map((_, idx) => idx).filter(idx => idx !== question.correctIndex);
    const toHide = wrongIndices.sort(() => 0.5 - Math.random()).slice(0, 2);
    setHiddenOptions(toHide);
    onUseLifeline(originalTeam, 'deleteTwo');
  };

  const executePass = () => {
    setIsPassedTurn(true);
    setTimeLeft(TIMER_SECONDS);
    onUseLifeline(originalTeam, 'passQuestion');
  };

  const executeDouble = () => {
    setMultiplier(2);
    onUseLifeline(originalTeam, 'doublePoints');
  };

  const executeMystery = () => {
    setShowMysterySpinner(true);
    const effects = [
        { id: 'swap_score', label: '🔁 تبديل النقاط' },
        { id: 'short_timer', label: '⏳ وقت قصير للخصم' },
        { id: 'immunity', label: '🛡️ حصانة' },
        { id: 'steal_next', label: '🥷 سرقة النقاط' },
    ];
    let i = 0;
    const spinInterval = setInterval(() => { setMysteryEffectName(effects[i % effects.length].label); i++; }, 100);
    setTimeout(() => {
        clearInterval(spinInterval);
        const finalEffect = effects[Math.floor(Math.random() * effects.length)];
        setMysteryEffectName(finalEffect.label);
        setTimeout(() => {
            setShowMysterySpinner(false);
            onMysteryEffect(finalEffect.id);
            onUseLifeline(originalTeam, 'mystery');
        }, 1500);
    }, 2000);
  };

  const handleLifelineClick = (lifeline: keyof Lifelines) => {
    if (hasAnswered || isPassedTurn || showMysterySpinner || pendingAnswerIndex !== null) return; 
    if (teamLifelines[lifeline]) return; 
    if (lifeline === 'changeQuestion' && isSwapping) return;
    setPendingLifeline(lifeline);
  };

  const confirmLifeline = () => {
    if (!pendingLifeline) return;
    switch (pendingLifeline) {
      case 'changeQuestion': executeSwap(); break;
      case 'deleteTwo': executeDeleteTwo(); break;
      case 'passQuestion': executePass(); break;
      case 'doublePoints': executeDouble(); break;
      case 'mystery': executeMystery(); break;
    }
    setPendingLifeline(null);
  };

  // --- Render Helpers ---
  const letters = ['A', 'B', 'C', 'D'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-md p-4 animate-fadeIn font-cairo">
      
      {/* Main Modal Container */}
      <div className="bg-slate-50 w-full max-w-6xl h-[95vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col relative ring-4 ring-white/30">
        
        {/* 1. Top Bar: Status & Stats */}
        <div className="bg-white px-8 py-5 flex justify-between items-center shadow-sm z-20 shrink-0 border-b border-slate-100">
            {/* Team Indicator */}
            <div className={`flex items-center gap-4 px-6 py-3 rounded-2xl border-b-4 transition-all duration-500 ${isTeam1Acting ? 'bg-blue-50 border-blue-200 text-blue-900 border-b-blue-400' : 'bg-purple-50 border-purple-200 text-purple-900 border-b-purple-400'}`}>
                <div className={`w-4 h-4 rounded-full shadow-sm animate-pulse ${isTeam1Acting ? 'bg-blue-600' : 'bg-purple-600'}`}></div>
                <span className="font-black text-xl tracking-wide">{isTeam1Acting ? 'الفريق الأول' : 'الفريق الثاني'}</span>
                {isPassedTurn && <span className="bg-rose-500 text-white text-xs px-3 py-1 rounded-full font-bold shadow-sm animate-pulse">محول من الخصم</span>}
            </div>
            
            {/* Points Badge */}
            <div className={`px-10 py-3 rounded-2xl font-black text-4xl tracking-tight flex items-center gap-2 shadow-inner border border-slate-200 ${multiplier > 1 ? 'bg-amber-100 text-amber-600 ring-2 ring-amber-400 shadow-amber-100' : 'bg-slate-100 text-slate-800'}`}>
                {question.points * multiplier}
                <span className="text-sm font-bold opacity-60 mt-2 text-slate-500">نقطة</span>
                {multiplier > 1 && <span className="text-sm bg-amber-500 text-white px-3 py-1 rounded-lg ml-2 shadow-sm animate-bounce">x2</span>}
            </div>

            {/* Circular Timer */}
            <div className="relative w-20 h-20 flex items-center justify-center bg-white rounded-full shadow-lg border border-slate-100">
                <svg className="w-full h-full -rotate-90 transform p-1" viewBox="0 0 36 36">
                    <path className="text-slate-100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                    <path className={`${timeLeft < 10 ? 'text-rose-500 shadow-rose-500' : 'text-indigo-500'} transition-all duration-1000 ease-linear drop-shadow-sm`} strokeDasharray={`${(timeLeft / TIMER_SECONDS) * 100}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
                </svg>
                <span className={`absolute font-black text-3xl ${timeLeft < 10 ? 'text-rose-600 animate-pulse' : 'text-slate-800'}`}>{timeLeft}</span>
            </div>
        </div>

        {/* 2. Lifelines Dock (Floating) */}
        {!hasAnswered && !isPassedTurn && !showMysterySpinner && pendingAnswerIndex === null && (
            <div className="relative z-10 -mt-8 mb-4 flex justify-center px-4">
                <div className="bg-white shadow-[0_20px_50px_rgb(0,0,0,0.1)] border border-white rounded-[2rem] p-3 flex gap-3 md:gap-6 animate-slideUp ring-4 ring-slate-50/50">
                    {(Object.keys(LIFELINE_INFO) as Array<keyof Lifelines>).map((key) => {
                        const info = LIFELINE_INFO[key];
                        const isDisabled = teamLifelines[key] || (key === 'changeQuestion' && isSwapping);
                        const isActiveDouble = key === 'doublePoints' && multiplier === 2;
                        
                        return (
                            <div key={key} className="relative group">
                                <button 
                                    onClick={() => handleLifelineClick(key)}
                                    disabled={isDisabled}
                                    className={`
                                        flex flex-col items-center justify-center w-16 h-16 md:w-24 md:h-24 rounded-2xl transition-all duration-300 relative overflow-hidden
                                        ${isActiveDouble 
                                            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg scale-110 ring-4 ring-amber-200' 
                                            : isDisabled 
                                                ? 'bg-slate-100 text-slate-300 cursor-not-allowed grayscale shadow-inner' 
                                                : 'bg-gradient-to-b from-white to-slate-50 hover:from-indigo-50 hover:to-white text-slate-600 hover:text-indigo-600 hover:scale-110 hover:shadow-xl border border-slate-200 border-b-4 border-b-slate-300 hover:border-b-indigo-400 active:border-b-0 active:translate-y-1'
                                        }
                                    `}
                                >
                                    <span className={`text-2xl md:text-4xl mb-1 drop-shadow-sm ${isDisabled ? 'opacity-40' : ''}`}>{info.icon}</span>
                                    <span className={`text-[10px] md:text-sm font-bold ${isActiveDouble ? 'text-white' : isDisabled ? 'text-slate-300' : 'text-slate-500'}`}>{info.label}</span>
                                </button>
                                <Tooltip text={key === 'mystery' ? 'صندوق العجائب' : info.label} />
                            </div>
                        );
                    })}
                </div>
            </div>
        )}

        {/* 3. Content Area: Question & Answers */}
        <div className="flex-1 overflow-y-auto p-6 md:p-10 custom-scrollbar flex flex-col items-center justify-center bg-slate-50 relative">
             {/* Subtle Pattern */}
             <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(#475569_1px,transparent_1px)] [background-size:20px_20px]"></div>

             {/* Loading State (Swap) */}
             {isSwapping && (
                 <div className="flex flex-col items-center animate-pulse z-10">
                     <div className="w-24 h-24 border-8 border-indigo-500 border-t-transparent rounded-full animate-spin mb-8 shadow-2xl shadow-indigo-200"></div>
                     <span className="text-2xl font-black text-slate-600 tracking-wide">جاري تجهيز السؤال البديل...</span>
                 </div>
             )}

             {/* Main Content */}
             {!isSwapping && !showMysterySpinner && (
                 <div className="w-full max-w-5xl flex flex-col items-center gap-10 z-10">
                    
                    {/* Question Text/Image */}
                    <div className="w-full text-center space-y-8">
                        {question.imageUrl && (
                             <div className="relative inline-block rounded-[2rem] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-8 border-white group transition-transform hover:scale-[1.02] duration-500">
                                 <img src={question.imageUrl} alt="Visual" className="max-h-[35vh] object-contain bg-slate-100" />
                             </div>
                        )}
                        <h2 className={`font-black text-slate-800 leading-tight drop-shadow-sm ${question.text.length > 50 ? 'text-3xl md:text-4xl' : 'text-4xl md:text-6xl'}`}>
                            {question.text}
                        </h2>
                    </div>

                    {/* Answer Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 md:gap-8 w-full">
                        {question.options.map((opt, i) => {
                            const isHidden = hiddenOptions.includes(i);
                            const isCorrect = i === question.correctIndex;
                            const isSelected = selectedOption === i;
                            const isPending = pendingAnswerIndex === i;
                            
                            // State Styles (3D Button Look)
                            let cardStyle = "bg-white text-slate-800 border border-slate-200 border-b-[6px] border-b-slate-300 hover:border-indigo-300 hover:border-b-indigo-400 hover:shadow-xl hover:-translate-y-1"; // Default
                            
                            if (hasAnswered) {
                                if (isCorrect) cardStyle = "bg-gradient-to-r from-emerald-500 to-green-500 border border-emerald-600 border-b-[6px] border-b-emerald-800 text-white shadow-2xl shadow-emerald-200 scale-[1.02] ring-4 ring-emerald-100 z-10";
                                else if (isSelected) cardStyle = "bg-gradient-to-r from-rose-500 to-red-600 border border-rose-600 border-b-[6px] border-b-rose-800 text-white shadow-xl opacity-100";
                                else cardStyle = "bg-slate-100 border-slate-200 border-b-[4px] border-b-slate-300 text-slate-400 opacity-40 grayscale shadow-none transform scale-95";
                            } else if (isPending) {
                                cardStyle = "bg-amber-50 text-amber-900 border border-amber-300 border-b-[6px] border-b-amber-400 shadow-lg scale-[1.01]";
                            }

                            if (isHidden) return <div key={i} className="invisible"></div>;

                            return (
                                <button
                                    key={i}
                                    disabled={hasAnswered || !!pendingLifeline || pendingAnswerIndex !== null}
                                    onClick={() => handleOptionClick(i)}
                                    className={`
                                        relative w-full min-h-[100px] md:min-h-[120px] rounded-[2rem] px-8 py-4 flex items-center gap-6 transition-all duration-200 group active:border-b-0 active:translate-y-2
                                        ${cardStyle}
                                    `}
                                >
                                    {/* Badge (A/B/C/D) */}
                                    <div className={`
                                        w-14 h-14 rounded-xl flex items-center justify-center text-2xl font-black shrink-0 transition-transform duration-300 shadow-inner
                                        ${hasAnswered 
                                            ? (isCorrect || isSelected ? 'bg-white/25 text-white shadow-none' : 'bg-slate-200/50 text-slate-400')
                                            : isPending 
                                                ? 'bg-amber-200 text-amber-700' 
                                                : 'bg-slate-100 text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600 group-hover:scale-110'
                                        }
                                    `}>
                                        {hasAnswered && isCorrect ? <CheckIcon /> : hasAnswered && isSelected ? <XIcon /> : letters[i]}
                                    </div>

                                    {/* Text */}
                                    <span className={`text-2xl md:text-3xl font-black text-right leading-tight flex-1 ${hasAnswered && (isCorrect || isSelected) ? 'text-white drop-shadow-md' : ''}`}>
                                        {opt}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                 </div>
             )}
        </div>

        {/* 4. Overlays (Confirmation / Mystery) */}
        {pendingLifeline && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md animate-fadeIn">
                <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl text-center max-w-md w-full animate-popIn border-4 border-white ring-4 ring-indigo-50">
                    <div className="text-7xl mb-6 drop-shadow-md filter grayscale-0">{LIFELINE_INFO[pendingLifeline].icon}</div>
                    <h3 className="text-3xl font-black text-slate-800 mb-2">تأكيد الاستخدام</h3>
                    <p className="text-slate-500 mb-8 font-semibold text-lg">هل أنت متأكد من استخدام <span className="text-indigo-600 font-bold">{LIFELINE_INFO[pendingLifeline].label}</span>؟</p>
                    <div className="grid grid-cols-2 gap-4">
                        <button onClick={confirmLifeline} className="bg-indigo-600 text-white text-xl font-bold py-4 rounded-2xl hover:bg-indigo-700 shadow-lg hover:shadow-indigo-300 transition-all transform hover:-translate-y-1">نعم، استخدمها</button>
                        <button onClick={() => setPendingLifeline(null)} className="bg-slate-100 text-slate-600 text-xl font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all">تراجع</button>
                    </div>
                </div>
            </div>
        )}

        {/* Answer Confirmation Overlay */}
        {pendingAnswerIndex !== null && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md animate-fadeIn">
                <div className="bg-white p-8 md:p-10 rounded-[2.5rem] shadow-2xl text-center max-w-lg w-full animate-popIn border-4 border-white ring-4 ring-indigo-50 mx-4">
                    <div className="text-6xl mb-6 drop-shadow-md">🤔</div>
                    <h3 className="text-3xl font-black text-slate-800 mb-4">تأكيد الإجابة</h3>
                    <p className="text-slate-500 mb-2 font-medium text-lg">لقد اخترت:</p>
                    <div className="bg-slate-100 p-4 rounded-xl mb-8 border border-slate-200">
                        <span className="text-xl md:text-2xl font-black text-slate-800 block leading-tight">
                            {question.options[pendingAnswerIndex]}
                        </span>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                        <button 
                            onClick={submitAnswer} 
                            className="bg-emerald-500 text-white text-xl font-bold py-4 rounded-2xl hover:bg-emerald-600 shadow-lg hover:shadow-emerald-200 transition-all transform hover:-translate-y-1"
                        >
                            تثبيت الإجابة
                        </button>
                        <button 
                            onClick={() => setPendingAnswerIndex(null)} 
                            className="bg-slate-200 text-slate-600 text-xl font-bold py-4 rounded-2xl hover:bg-slate-300 transition-all"
                        >
                            تغيير رأيي
                        </button>
                    </div>
                </div>
            </div>
        )}

        {showMysterySpinner && (
             <div className="absolute inset-0 z-50 flex items-center justify-center bg-indigo-900/95 backdrop-blur-xl">
                 <div className="text-center animate-popIn flex flex-col items-center">
                     <div className="text-9xl mb-8 animate-spin drop-shadow-2xl">🎲</div>
                     <h3 className="text-5xl font-black text-white mb-12 tracking-tight">جاري سحب الحظ...</h3>
                     <div className="bg-white/10 border-2 border-white/30 text-yellow-300 text-4xl font-black px-12 py-8 rounded-[2rem] backdrop-blur-md shadow-[0_0_50px_rgba(253,224,71,0.3)] animate-pulse">
                         {mysteryEffectName}
                     </div>
                 </div>
             </div>
        )}

      </div>
    </div>
  );
}
