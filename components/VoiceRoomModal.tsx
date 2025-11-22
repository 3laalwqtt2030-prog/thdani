
import React, { useState, useEffect } from 'react';
import { VoiceRoom, User, VoiceParticipant } from '../types';
import { VoiceService } from '../services/voiceService';

interface VoiceRoomModalProps {
  room: VoiceRoom;
  currentUser: User;
  onLeave: () => void;
}

export const VoiceRoomModal: React.FC<VoiceRoomModalProps> = ({ room: initialRoom, currentUser, onLeave }) => {
  const [room, setRoom] = useState(initialRoom);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    // Simulate real-time updates (Polling)
    const interval = setInterval(() => {
      // Fetch latest room state
      const rooms = VoiceService.getActiveRooms();
      const updated = rooms.find(r => r.id === room.id);
      
      if (!updated) {
          onLeave(); // Room closed
          return;
      }

      // Simulate Audio Levels
      const simulated = VoiceService.simulateAudioLevels(updated);
      setRoom(simulated);

    }, 1000);

    return () => clearInterval(interval);
  }, [room.id, onLeave]);

  const handleToggleMute = () => {
      setIsMuted(!isMuted);
      // In real app, send socket event
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-lg animate-fadeIn">
        <div className="bg-slate-800 w-full max-w-md rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-700 flex flex-col h-[80vh]">
            
            {/* Header */}
            <div className="p-6 bg-slate-900 border-b border-slate-700 flex justify-between items-center">
                <div>
                    <h3 className="text-white font-black text-xl flex items-center gap-2">
                        🎙️ {room.name}
                    </h3>
                    <div className="text-slate-400 text-xs flex gap-2">
                        <span>ID: {room.id}</span>
                        <span>•</span>
                        <span>{room.participants.length}/{room.maxParticipants} متصل</span>
                    </div>
                </div>
                <button onClick={onLeave} className="bg-rose-500/20 text-rose-400 px-4 py-2 rounded-xl font-bold hover:bg-rose-500 hover:text-white transition-colors">
                    مغادرة
                </button>
            </div>

            {/* Grid */}
            <div className="flex-1 p-6 overflow-y-auto grid grid-cols-2 gap-4 content-start">
                {room.participants.map(p => (
                    <div key={p.id} className="flex flex-col items-center relative group">
                        <div className={`w-24 h-24 rounded-full flex items-center justify-center text-4xl border-4 transition-all duration-300 relative ${p.isSpeaking ? 'border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)] scale-105' : 'border-slate-700'}`}>
                            {p.avatar}
                            {p.isMuted && (
                                <div className="absolute bottom-0 right-0 bg-slate-700 rounded-full p-1 border border-slate-500">
                                    🚫
                                </div>
                            )}
                        </div>
                        <span className="text-white font-bold mt-2 text-sm">{p.username}</span>
                        
                        {/* Volume Visualizer */}
                        {p.isSpeaking && !p.isMuted && (
                             <div className="flex gap-1 mt-1 h-4 items-end">
                                 {[1,2,3].map(i => (
                                     <div key={i} className="w-1 bg-emerald-500 rounded-full animate-pulse" style={{ height: `${Math.random() * 100}%` }}></div>
                                 ))}
                             </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Footer Controls */}
            <div className="p-6 bg-slate-900 border-t border-slate-700 flex justify-center gap-6">
                <button 
                    onClick={handleToggleMute}
                    className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl shadow-lg transition-all ${isMuted ? 'bg-rose-500 text-white' : 'bg-slate-700 text-white hover:bg-slate-600'}`}
                >
                    {isMuted ? '🔇' : '🎤'}
                </button>
                <button className="w-16 h-16 rounded-full flex items-center justify-center text-2xl bg-slate-700 text-white hover:bg-slate-600 shadow-lg">
                    🔊
                </button>
            </div>
        </div>
    </div>
  );
};
