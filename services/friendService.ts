
import { Friend } from "../types";

const FRIENDS_KEY = 'azzouz_friends_v1_';

export const FriendService = {
  
  getFriends: (userId: string): Friend[] => {
    try {
      const data = localStorage.getItem(`${FRIENDS_KEY}${userId}`);
      if (data) return JSON.parse(data);
      
      // Return some fake friends for demo
      return [
          { id: 'f1', username: 'أحمد_برو', avatar: '🦁', status: 'online' },
          { id: 'f2', username: 'سارة_جيمر', avatar: '🐱', status: 'in-game' },
          { id: 'f3', username: 'فيصل', avatar: '🦊', status: 'offline' }
      ];
    } catch {
      return [];
    }
  },

  addFriend: (userId: string, friend: Friend) => {
    const friends = FriendService.getFriends(userId);
    if (!friends.find(f => f.id === friend.id)) {
        friends.push(friend);
        localStorage.setItem(`${FRIENDS_KEY}${userId}`, JSON.stringify(friends));
    }
  },

  removeFriend: (userId: string, friendId: string) => {
    const friends = FriendService.getFriends(userId);
    const updated = friends.filter(f => f.id !== friendId);
    localStorage.setItem(`${FRIENDS_KEY}${userId}`, JSON.stringify(updated));
    return updated;
  },

  inviteFriend: (friendId: string, roomCode: string) => {
      console.log(`Invite sent to ${friendId} for room ${roomCode}`);
      // In a real app, this would emit a socket event
      alert(`تم إرسال الدعوة إلى اللاعب! 📩`);
  }
};
