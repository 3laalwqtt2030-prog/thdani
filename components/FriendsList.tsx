
import React, { useState, useEffect } from 'react';
import { User, Friend } from '../types';
import { FriendService } from '../services/friendService';

interface FriendsListProps {
  user: User;
  onInvite: (code: string) => void; 
}

export const FriendsList: React.FC<FriendsListProps> = ({ user, onInvite }) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [addId, setAddId] = useState('');

  useEffect(() => {
      setFriends(FriendService.getFriends(user.id));
  }, [user.id]);

  const handleInvite = (friendId: string) => {
      // Generate a random room code for invite
      const code = Math.floor(1000 + Math.random() * 9000).toString();
      FriendService.inviteFriend(friendId, code);
      onInvite(code);
  };

  return (
    <div className="bg-white/50 backdrop-blur-md rounded-3xl border border-white/60 overflow-hidden shadow-sm h-full flex flex-col">
        <div className="p-4 border-b border-white/50 bg-white/30">
            <h3 className="font-black text-slate-800">👥 الأصدقاء</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-2 custom-scrollbar">
            {friends.map(friend => (
                <div key={friend.id} className="flex items-center justify-between p-3 hover:bg-white/60 rounded-2xl transition-colors group">
                    <div className="flex items-center gap-3">
                        <div className="relative">
                            <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-xl">{friend.avatar}</div>
                            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                                friend.status === 'online' ? 'bg-emerald-500' : friend.status === 'in-game' ? 'bg-amber-500' : 'bg-slate-400'
                            }`}></div>
                        </div>
                        <div>
                            <div className="font-bold text-slate-800 text-sm">{friend.username}</div>
                            <div className="text-[10px] text-slate-500">
                                {friend.status === 'online' ? 'متصل' : friend.status === 'in-game' ? 'يلعب الآن' : 'غير متصل'}
                            </div>
                        </div>
                    </div>
                    {friend.status !== 'offline' && (
                        <button 
                            onClick={() => handleInvite(friend.id)}
                            className="px-3 py-1 bg-indigo-100 text-indigo-700 text-xs font-bold rounded-lg hover:bg-indigo-600 hover:text-white transition-colors"
                        >
                            تحدي
                        </button>
                    )}
                </div>
            ))}
            {friends.length === 0 && (
                <div className="text-center p-6 text-slate-400 text-sm">لا يوجد أصدقاء بعد</div>
            )}
        </div>

        <div className="p-3 bg-white/40">
            <div className="flex gap-2">
                <input 
                    type="text" 
                    value={addId}
                    onChange={(e) => setAddId(e.target.value)}
                    placeholder="ID الصديق..."
                    className="flex-1 px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold"
                />
                <button className="bg-emerald-500 text-white px-3 rounded-xl hover:bg-emerald-600 text-sm">+</button>
            </div>
        </div>
    </div>
  );
};
