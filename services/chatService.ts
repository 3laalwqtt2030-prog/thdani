
import { ChatMessage, User } from "../types";

const GLOBAL_CHAT_KEY = 'azzouz_global_chat_v1';
const MAX_MESSAGES = 100;

// Profanity filter list (Basic simulation)
const BAD_WORDS = ['كلام سيء', 'شتم', 'badword', 'spam'];

export const ChatService = {
  
  // --- Message Handling ---
  
  getGlobalMessages: (): ChatMessage[] => {
    try {
      const stored = localStorage.getItem(GLOBAL_CHAT_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  },

  sendGlobalMessage: (user: User, text: string): ChatMessage[] => {
    const currentMessages = ChatService.getGlobalMessages();
    
    // 1. Filter Profanity
    let cleanText = text;
    BAD_WORDS.forEach(word => {
        const regex = new RegExp(word, 'gi');
        cleanText = cleanText.replace(regex, '***');
    });

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      senderId: user.id,
      senderName: user.username,
      avatar: user.avatar,
      text: cleanText,
      timestamp: Date.now()
    };

    const updated = [...currentMessages, newMessage].slice(-MAX_MESSAGES);
    localStorage.setItem(GLOBAL_CHAT_KEY, JSON.stringify(updated));
    return updated;
  },

  // --- Bot Simulation (To make chat feel alive) ---
  
  generateFakeMessage: (): ChatMessage => {
    const names = ['سعد', 'خالد', 'نورة', 'Bot_King', 'Gamer99', 'عزوز_فان'];
    const msgs = [
        'من يلعب؟', 'مستوى صعب جداً!', 'فزت بـ 600 نقطة 🔥', 'أحتاج صديق للعب', 
        'متى البطولة القادمة؟', 'الكود 4432 انضموا', 'كيف أشتري جواهر؟'
    ];
    
    return {
        id: Date.now().toString(),
        senderId: 'bot_' + Math.random(),
        senderName: names[Math.floor(Math.random() * names.length)],
        avatar: ['🤖', '👽', '🦊'][Math.floor(Math.random() * 3)],
        text: msgs[Math.floor(Math.random() * msgs.length)],
        timestamp: Date.now()
    };
  }
};
