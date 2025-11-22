
import React, { useState, useEffect } from 'react';
import { StartScreen } from './components/StartScreen';
import { TopicSelector } from './components/TopicSelector';
import { GameBoard } from './components/GameBoard';
import { QuestionModal } from './components/QuestionModal';
import { ResultScreen } from './components/ResultScreen';
import { AuthScreen } from './components/AuthScreen';
import { LobbyScreen } from './components/LobbyScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { StoreScreen } from './components/StoreScreen'; 
import { VoiceRoomModal } from './components/VoiceRoomModal';
import { AdModal } from './components/AdModal';
import { TeamLobby } from './components/TeamLobby';

import { fetchCategoryQuestions, fetchSingleQuestion, configureAI } from './services/geminiService';
import { VoiceService } from './services/voiceService';
import { AdService } from './services/adService'; 
import { MatchService } from './services/matchService';
import { GameState, GameSession, Question, Lifelines, User, AppConfig, VoiceRoom, AdCampaign, AdSlotType, GameMode, MatchRoom } from './types';
import { CATEGORIES } from './constants';

const PARTICLES = Array.from({ length: 15 }).map((_, i) => ({
  id: i,
  left: `${Math.floor(Math.random() * 100)}%`,
  size: Math.floor(Math.random() * 4 + 2), 
  duration: Math.floor(Math.random() * 20 + 10), 
  delay: Math.floor(Math.random() * 10),
  opacity: Math.random() * 0.5 + 0.2,
  color: i % 2 === 0 ? 'bg-cyan-400' : 'bg-violet-500' 
}));

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.START);
  
  const [appConfig, setAppConfig] = useState<AppConfig>(() => {
      const defaultCampaigns: AdCampaign[] = [
          {
              id: 'camp_welcome', title: 'مكافأة ترحيبية', network: 'google_admob', type: 'rewarded', 
              rewardType: 'coins', rewardAmount: 100, dailyLimitPerUser: 5, isActive: true, stats: {views:0,clicks:0,revenue:0}
          }
      ];

      const defaultConfig: AppConfig = {
          aiModel: "gemini-2.5-flash",
          aiTemperature: 0.8,
          enableSearch: true,
          maxUsers: 1000,
          maintenanceMode: false,
          backgroundStyle: 'particles', 
          primaryColor: 'violet',
          security: {
            adminPin: '1234',
            maxRequestsPerMinute: 10,
            enableCaptcha: true,
            bannedIPs: []
          },
          ads: {
            globalEnabled: true,
            interstitialFrequency: 1,
            campaigns: defaultCampaigns
          }
      };

      try {
          const saved = localStorage.getItem('azzouz_app_config');
          if (saved) {
              const parsed = JSON.parse(saved);
              if (!parsed.ads || !parsed.ads.campaigns) { parsed.ads = defaultConfig.ads; }
              if (!parsed.security) { parsed.security = defaultConfig.security; }
              return parsed;
          }
      } catch (e) {
          localStorage.removeItem('azzouz_app_config');
      }
      return defaultConfig;
  });

  useEffect(() => {
      localStorage.setItem('azzouz_app_config', JSON.stringify(appConfig));
      configureAI(appConfig);
  }, [appConfig]);

  const [session, setSession] = useState<GameSession>({
    teamScores: [0, 0],
    currentTeamTurn: 0,
    selectedCategoryIds: [],
    questions: [],
    activeQuestionId: null,
    lifelines: [
      { changeQuestion: false, deleteTwo: false, passQuestion: false, doublePoints: false, mystery: false },
      { changeQuestion: false, deleteTwo: false, passQuestion: false, doublePoints: false, mystery: false }
    ],
    activeEffects: []
  });
  const [loadingMsg, setLoadingMsg] = useState("");
  const [lastConfig, setLastConfig] = useState<{selectedIds: string[]} | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [activeVoiceRoom, setActiveVoiceRoom] = useState<VoiceRoom | null>(null);
  const [activeAdCampaign, setActiveAdCampaign] = useState<AdCampaign | null>(null);
  const [activeMatchRoom, setActiveMatchRoom] = useState<MatchRoom | null>(null);

  const handleUpdateConfig = (newConfig: AppConfig) => { setAppConfig(newConfig); };

  const handleStartLocal = () => {
    if (appConfig.maintenanceMode) { alert("النظام في وضع الصيانة حالياً ⚠️"); return; }
    setSession(prev => ({ ...prev, onlineMode: false }));
    setGameState(GameState.TOPIC_SELECTION);
  };

  const handleStartOnline = () => {
    if (appConfig.maintenanceMode) { alert("النظام في وضع الصيانة حالياً ⚠️"); return; }
    if (currentUser) {
      setGameState(GameState.LOBBY);
    } else {
      setGameState(GameState.AUTH);
    }
  };

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setGameState(GameState.LOBBY);
  };

  // Updated to handle Match Creation / Waiting Room
  const handleOnlineGameStart = (matchType: 'random' | 'create' | 'join', mode: GameMode = GameMode.SOLO, code?: string) => {
    if (matchType === 'create') {
        if (!currentUser) return;
        const room = MatchService.createRoom(currentUser, mode);
        setActiveMatchRoom(room);
        setGameState(GameState.WAITING_ROOM);
    } else if (matchType === 'random') {
        // Fast track for demo - direct to topics
        const opponent = { id: 'opp_bot', username: 'خصم عشوائي', avatar: '🤺', level: Math.floor(Math.random() * 10) + 1 };
        setSession(prev => ({ 
            ...prev, 
            onlineMode: true,
            gameMode: GameMode.SOLO,
            roomCode: 'RANDOM',
            players: [currentUser!, opponent],
            team1: [currentUser!],
            team2: [opponent]
        }));
        setGameState(GameState.TOPIC_SELECTION);
    }
  };

  // Transition from Waiting Room to Game
  const handleTeamGameStart = (team1: User[], team2: User[]) => {
      if (!activeMatchRoom || !currentUser) return;
      
      setSession(prev => ({
          ...prev,
          onlineMode: true,
          gameMode: activeMatchRoom.mode,
          roomCode: activeMatchRoom.id,
          team1: team1,
          team2: team2,
          players: [team1[0], team2[0]] // Legacy support
      }));
      setGameState(GameState.TOPIC_SELECTION);
  };

  const handleTopicsSelected = async (selectedIds: string[]) => {
    setLastConfig({ selectedIds });
    setSession(prev => ({ ...prev, selectedCategoryIds: selectedIds }));
    setGameState(GameState.LOADING_BOARD);
    
    const allQuestions: Question[] = [];
    try {
      for (let i = 0; i < selectedIds.length; i++) {
        const id = selectedIds[i];
        const cat = CATEGORIES.find(c => c.id === id);
        if (cat) {
          setLoadingMsg(`جاري تجهيز أسئلة: ${cat.name} (${i + 1}/${selectedIds.length})`);
          const questions = await fetchCategoryQuestions(cat);
          allQuestions.push(...questions);
          if (i < selectedIds.length - 1) await new Promise(resolve => setTimeout(resolve, 1500));
        }
      }
      if (allQuestions.length === 0) throw new Error("No questions loaded");

      const validatedQuestions = allQuestions.map(q => {
        let cleanOptions = Array.isArray(q.options) ? q.options.filter(o => o && o.trim().length > 0) : [];
        const placeholders = ["الخيار الأول", "الخيار الثاني", "الخيار الثالث", "الخيار الرابع"];
        while (cleanOptions.length < 4) cleanOptions.push(placeholders[cleanOptions.length]);
        return { ...q, options: cleanOptions.slice(0, 4) };
      });

      setSession(prev => ({
        ...prev,
        questions: validatedQuestions,
        teamScores: [0, 0],
        currentTeamTurn: 0,
        lifelines: [
          { changeQuestion: false, deleteTwo: false, passQuestion: false, doublePoints: false, mystery: false },
          { changeQuestion: false, deleteTwo: false, passQuestion: false, doublePoints: false, mystery: false }
        ],
        activeEffects: []
      }));
      setGameState(GameState.GAME_BOARD);

    } catch (e) {
      console.error("Global Loading Error:", e);
      setGameState(GameState.ERROR); 
    }
  };

  const handleRetry = () => { if (lastConfig) handleTopicsSelected(lastConfig.selectedIds); else setGameState(GameState.START); };
  const handleQuestionSelect = (question: Question) => { setSession(prev => ({ ...prev, activeQuestionId: question.id })); setGameState(GameState.QUESTION_MODAL); };
  const handleUseLifeline = (teamIndex: number, lifeline: keyof Lifelines) => { setSession(prev => { const newLifelines = [...prev.lifelines] as [Lifelines, Lifelines]; newLifelines[teamIndex] = { ...newLifelines[teamIndex], [lifeline]: true }; return { ...prev, lifelines: newLifelines }; }); };
  const handleSwapQuestion = async (question: Question) => { const cat = CATEGORIES.find(c => c.id === question.categoryId); if (!cat) return null; try { return await fetchSingleQuestion(cat, question.points); } catch (e) { return null; } };
  const handleMysteryEffect = (effectType: string) => { /* ... */ };

  const handleQuestionClosed = (isCorrect: boolean, passedToOtherTeam: boolean, multiplier: number = 1) => {
    setSession(prev => {
      const activeQ = prev.questions.find(q => q.id === prev.activeQuestionId);
      if (!activeQ) return prev;
      const newScores: [number, number] = [prev.teamScores[0], prev.teamScores[1]];
      const originalTurn = prev.currentTeamTurn;
      const nextTurn = prev.currentTeamTurn === 0 ? 1 : 0;
      const actingTeam = passedToOtherTeam ? (originalTurn === 0 ? 1 : 0) : originalTurn;
      const nonActingTeam = actingTeam === 0 ? 1 : 0;
      const pointsToAward = activeQ.points * multiplier;
      
      const immunityEffect = prev.activeEffects.find(e => e.type === 'immunity' && e.targetTeam === actingTeam);
      const stealEffect = prev.activeEffects.find(e => e.type === 'steal_points' && e.targetTeam === nonActingTeam);

      if (isCorrect) {
        if (stealEffect) newScores[nonActingTeam] += pointsToAward;
        else newScores[actingTeam] += pointsToAward;
      } else {
        if (!immunityEffect) newScores[nonActingTeam] += pointsToAward;
      }
      
      const newQuestions = prev.questions.map(q => q.id === prev.activeQuestionId ? { ...q, isAnswered: true } : q);
      const updatedEffects = prev.activeEffects.map(e => ({ ...e, duration: e.duration - 1 })).filter(e => e.duration > 0);

      return { ...prev, teamScores: newScores, questions: newQuestions, activeQuestionId: null, currentTeamTurn: nextTurn, activeEffects: updatedEffects };
    });
    setTimeout(() => { setGameState(GameState.GAME_BOARD); }, 100);
  };
  
  useEffect(() => {
      if (gameState === GameState.GAME_BOARD && session.questions.length > 0) {
          const allAnswered = session.questions.every(q => q.isAnswered);
          if (allAnswered) {
              const interstitial = AdService.getActiveCampaign('interstitial', 'none');
              if (interstitial && currentUser) {
                  setActiveAdCampaign(interstitial);
                  setGameState(GameState.INTERSTITIAL_AD);
              } else {
                  setTimeout(() => setGameState(GameState.RESULT), 500);
              }
          }
      }
  }, [session.questions, gameState, currentUser]);

  const handleRestart = () => {
    setSession({
        teamScores: [0, 0],
        currentTeamTurn: 0,
        selectedCategoryIds: [],
        questions: [],
        activeQuestionId: null,
        lifelines: [ { changeQuestion: false, deleteTwo: false, passQuestion: false, doublePoints: false, mystery: false }, { changeQuestion: false, deleteTwo: false, passQuestion: false, doublePoints: false, mystery: false } ],
        activeEffects: []
    });
    setGameState(GameState.TOPIC_SELECTION);
  };

  const handleJoinVoice = (roomId?: string) => {
      if (!currentUser) return;
      let result;
      if (roomId) result = VoiceService.joinRoom(currentUser, roomId);
      else result = VoiceService.createRoom(currentUser);

      if (result.success && result.room) {
          setActiveVoiceRoom(result.room);
          if (result.updatedWallet) setCurrentUser({...currentUser, wallet: result.updatedWallet});
      } else {
          alert(result.message);
      }
  };

  const handleWatchAd = (slotType?: AdSlotType) => {
      let campaign;
      if (slotType) {
          campaign = AdService.getCampaignForSlot(slotType);
      } else {
          campaign = AdService.getActiveCampaign('rewarded', 'coins') || AdService.getActiveCampaign('rewarded');
      }
      if (campaign) { setActiveAdCampaign(campaign); } 
      else { alert('لا توجد إعلانات متاحة لهذا العرض حالياً'); }
  };

  const handleAdComplete = () => {
      if (!currentUser || !activeAdCampaign) return;
      const result = AdService.claimReward(currentUser, activeAdCampaign);
      if (result.success && result.updatedUser) {
          setCurrentUser(result.updatedUser);
          alert(result.message);
      }
      setActiveAdCampaign(null);
      if (gameState === GameState.INTERSTITIAL_AD) { setGameState(GameState.RESULT); }
  };

  return (
    <div className="h-screen w-full font-cairo overflow-hidden relative text-white bg-gradient-to-br from-slate-900 to-slate-800">
       <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
           <div className="absolute inset-0 z-0 opacity-30">
             {PARTICLES.map((p) => (
               <div key={p.id} className={`absolute rounded-full animate-particle ${p.color}`} style={{left: p.left, width: `${p.size}px`, height: `${p.size}px`, animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`, opacity: p.opacity, bottom: '-20px', boxShadow: `0 0 10px currentColor`}} />
             ))}
           </div>
       </div>
       
       {/* Screens */}
       {gameState === GameState.START && (
           <StartScreen onStart={handleStartLocal} onOnline={handleStartOnline} onAdmin={() => setGameState(GameState.ADMIN_DASHBOARD)} />
       )}

       {gameState === GameState.ADMIN_DASHBOARD && (
           <AdminDashboard config={appConfig} onUpdateConfig={handleUpdateConfig} onBack={() => setGameState(GameState.START)} />
       )}

       {gameState === GameState.AUTH && <AuthScreen onLogin={handleLogin} onBack={() => setGameState(GameState.START)} />}
       
       {gameState === GameState.LOBBY && currentUser && (
          <LobbyScreen 
             currentUser={currentUser} 
             onGameStart={handleOnlineGameStart} 
             onBack={() => setGameState(GameState.START)} 
             onOpenStore={() => setGameState(GameState.STORE)}
             onWatchAd={handleWatchAd}
             onJoinVoice={handleJoinVoice}
             adConfig={appConfig.ads}
          />
       )}

       {/* New Waiting Room (TeamLobby) */}
       {gameState === GameState.WAITING_ROOM && activeMatchRoom && currentUser && (
           <TeamLobby 
              room={activeMatchRoom}
              currentUser={currentUser}
              onStart={handleTeamGameStart}
              onLeave={() => setGameState(GameState.LOBBY)}
           />
       )}

       {gameState === GameState.STORE && currentUser && (
          <StoreScreen currentUser={currentUser} onBack={() => setGameState(GameState.LOBBY)} onUpdateUser={(u) => setCurrentUser(u)} />
       )}
       
       {gameState === GameState.TOPIC_SELECTION && <TopicSelector onComplete={handleTopicsSelected} />}
       
       {gameState === GameState.LOADING_BOARD && (
           <div className="flex flex-col items-center justify-center h-full animate-pulse relative z-10">
               <div className="w-24 h-24 border-8 border-violet-500 border-t-transparent rounded-full animate-spin mb-8 shadow-lg shadow-violet-500/50"></div>
               <h2 className="text-4xl font-black drop-shadow-md text-center px-4 text-white neon-text">{loadingMsg}</h2>
           </div>
       )}

        {gameState === GameState.ERROR && (
           <div className="flex flex-col items-center justify-center h-full text-center p-4 relative z-10">
               <div className="text-6xl mb-4 animate-bounce">⚠️</div>
               <h2 className="text-3xl font-bold text-rose-500 mb-4">عذراً، حدث خطأ في الاتصال</h2>
               <button onClick={handleRetry} className="px-8 py-3 text-white rounded-xl font-bold shadow-lg bg-violet-600 hover:bg-violet-700">إعادة المحاولة</button>
           </div>
       )}

       {gameState === GameState.GAME_BOARD && (
           <GameBoard session={session} onQuestionSelect={handleQuestionSelect} onExit={handleRestart} currentUser={session.onlineMode ? currentUser : undefined} />
       )}

       {gameState === GameState.QUESTION_MODAL && session.activeQuestionId && (
           <QuestionModal 
             question={session.questions.find(q => q.id === session.activeQuestionId)!}
             session={session}
             onClose={handleQuestionClosed}
             onUseLifeline={handleUseLifeline}
             onSwapQuestion={handleSwapQuestion}
             onMysteryEffect={handleMysteryEffect}
           />
       )}

       {gameState === GameState.INTERSTITIAL_AD && activeAdCampaign && (
           <div className="absolute inset-0 z-50 bg-black">
               <AdModal 
                   campaign={activeAdCampaign}
                   onComplete={handleAdComplete} 
                   onClose={handleAdComplete}
               />
           </div>
       )}

       {gameState === GameState.RESULT && <ResultScreen session={session} onRestart={handleRestart} />}

       {activeVoiceRoom && currentUser && (
           <VoiceRoomModal 
              room={activeVoiceRoom} 
              currentUser={currentUser}
              onLeave={() => { VoiceService.leaveRoom(currentUser.id, activeVoiceRoom.id); setActiveVoiceRoom(null); }}
           />
       )}

       {activeAdCampaign && gameState !== GameState.INTERSTITIAL_AD && (
           <AdModal 
             campaign={activeAdCampaign}
             onComplete={handleAdComplete} 
             onClose={() => setActiveAdCampaign(null)} 
           />
       )}
    </div>
  );
};

export default App;
