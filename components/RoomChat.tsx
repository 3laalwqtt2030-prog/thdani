
import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, User } from '../types';

interface RoomChatProps {
  currentUser: User;
  isOpen: boolean;
  onClose: () => void;
}

export const RoomChat: React.FC<RoomChatProps> = ({ currentUser, isOpen, onClose }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  // Simulate receiving system messages
  useEffect(() => {
      const sysMsg: ChatMessage = { id: 'sys1', senderId: 'sys', senderName: 'System', text: 'بدأت المباراة! بالتوفيق للجميع 🎮', timestamp: Date.now(), isSystem: true, avatar: '📢' };
      setMessages([sysMsg]);
  }, []);

  const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      if(!inputValue.trim()) return;
      const newMsg: ChatMessage = {
          id: Date.now().toString(),
          senderId: currentUser.id,
          senderName: currentUser.username,
          text: inputValue,
          timestamp: Date.now(),
          avatar: currentUser.avatar
      };
      setMessages(prev => [...prev, newMsg]);
      setInputValue('');
      
      // Simulate opponent reply
      setTimeout(() => {
          const oppMsg: ChatMessage = {
            id: Date.now().toString(),
            senderId: 'opp',
            senderName: 'الخصم',
            text: ['حظاً موفقاً!', 'سؤال صعب!', 'أحسنت 👍', 'ههه'][Math.floor(Math.random() * 4)],
            timestamp: Date.now(),
            avatar: '👽'
          };
          setMessages(prev => [...prev, oppMsg]);
      }, 2000);
  };

  useEffect(() => {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="absolute bottom-20 right-4 w-80 h-96 bg-slate-900/90 backdrop-blur-md rounded-3xl border border-slate-700 shadow-2xl flex flex-col overflow-hidden z-50 animate-popIn">
        <div className="p-3 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
            <h4 className="text-white font-bold text-sm">💬 شات الغرفة</h4>
            <button onClick={onClose} className="text-slate-400 hover:text-white">✕</button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
            {messages.map(msg => (
                 <div key={msg.id} className={`flex flex-col ${msg.isSystem ? 'items-center' : msg.senderId === currentUser.id ? 'items-start' : 'items-end'}`}>
                     {msg.isSystem ? (
                         <span className="bg-slate-700 text-slate-300 text-[10px] px-2 py-1 rounded-full">{msg.text}</span>
                     ) : (
                         <div className={`max-w-[85%] p-2 rounded-xl text-xs font-bold ${msg.senderId === currentUser.id ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-slate-700 text-slate-200 rounded-tl-none'}`}>
                             {msg.text}
                         </div>
                     )}
                 </div>
            ))}
            <div ref={endRef} />
        </div>

        <form onSubmit={handleSend} className="p-2 bg-slate-800 border-t border-slate-700 flex gap-2">
            <input 
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-white text-xs focus:outline-none focus:border-indigo-500"
                placeholder="اكتب هنا..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit" className="text-indigo-400 hover:text-white font-bold text-lg">➤</button>
        </form>
    </div>
  );
};
