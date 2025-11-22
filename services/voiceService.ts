import { VoiceRoom, User, VoiceParticipant, AdConfig } from "../types";
import { StoreService } from "./storeService";

const ACTIVE_ROOMS_KEY = 'azzouz_voice_rooms_v1';

export const VoiceService = {
    
    // --- Ad & Reward Logic (Legacy Helper - Now AdService is preferred) ---
    
    canWatchAd: (user: User, config: AdConfig): boolean => {
        const campaign = config.campaigns.find(c => c.rewardType === 'voice_card' && c.isActive);
        if (!campaign) return false;

        const today = new Date().toISOString().split('T')[0];
        const stats = user.adStats || { dailyAdsClaimed: 0, lastAdRewardDate: today, campaignViews: {} };
        
        if (stats.lastAdRewardDate !== today) {
            return true;
        }
        
        const views = stats.campaignViews?.[campaign.id] || 0;
        return views < campaign.dailyLimitPerUser;
    },

    claimAdReward: (user: User, config: AdConfig): { success: boolean; updatedUser?: User; message: string } => {
        const campaign = config.campaigns.find(c => c.rewardType === 'voice_card' && c.isActive);
        if (!campaign) return { success: false, message: 'لا يوجد عرض متاح حالياً' };

        // Check limit again just in case
        const today = new Date().toISOString().split('T')[0];
        const stats = user.adStats || { dailyAdsClaimed: 0, lastAdRewardDate: today, campaignViews: {} };
        const views = stats.campaignViews?.[campaign.id] || 0;
        
        if (stats.lastAdRewardDate === today && views >= campaign.dailyLimitPerUser) {
             return { success: false, message: 'لقد وصلت للحد اليومي لهذا الإعلان' };
        }

        // Grant Reward
        const wallet = StoreService.getWallet(user.id);
        wallet.voiceCards += campaign.rewardAmount;
        StoreService.updateWallet(user.id, wallet);

        // Update Stats
        if (stats.lastAdRewardDate !== today) {
            stats.dailyAdsClaimed = 0;
            stats.campaignViews = {};
            stats.lastAdRewardDate = today;
        }

        stats.dailyAdsClaimed += 1;
        stats.campaignViews = {
            ...stats.campaignViews,
            [campaign.id]: (stats.campaignViews?.[campaign.id] || 0) + 1
        };

        const updatedUser = {
            ...user,
            wallet,
            adStats: stats
        };
        
        return { success: true, updatedUser, message: `تم إضافة ${campaign.rewardAmount} بطاقة صوتية! 🎉` };
    },

    // --- Room Logic ---

    getActiveRooms: (): VoiceRoom[] => {
        try {
            const data = localStorage.getItem(ACTIVE_ROOMS_KEY);
            return data ? JSON.parse(data) : [];
        } catch { return []; }
    },

    createRoom: (user: User): { success: boolean; room?: VoiceRoom; message: string; updatedWallet?: any } => {
        const wallet = StoreService.getWallet(user.id);
        
        if (wallet.voiceCards < 1) {
            return { success: false, message: 'لا تملك بطاقة شات صوتي! شاهد إعلاناً أو اشترِ من المتجر.' };
        }

        // Deduct Card
        wallet.voiceCards -= 1;
        StoreService.updateWallet(user.id, wallet);

        const newRoom: VoiceRoom = {
            id: Math.random().toString(36).substr(2, 6).toUpperCase(),
            ownerId: user.id,
            name: `روم ${user.username}`,
            maxParticipants: 8,
            isActive: true,
            participants: [{
                id: user.id,
                username: user.username,
                avatar: user.avatar,
                isMuted: false,
                isSpeaking: false,
                volume: 0
            }]
        };

        const rooms = VoiceService.getActiveRooms();
        rooms.push(newRoom);
        localStorage.setItem(ACTIVE_ROOMS_KEY, JSON.stringify(rooms));

        return { success: true, room: newRoom, message: 'تم إنشاء الروم بنجاح 🎙️', updatedWallet: wallet };
    },

    joinRoom: (user: User, roomId: string): { success: boolean; room?: VoiceRoom; message: string; updatedWallet?: any } => {
        const wallet = StoreService.getWallet(user.id);
        const rooms = VoiceService.getActiveRooms();
        const roomIndex = rooms.findIndex(r => r.id === roomId);

        if (roomIndex === -1) return { success: false, message: 'الروم غير موجود' };
        const room = rooms[roomIndex];

        if (room.participants.length >= room.maxParticipants) {
            return { success: false, message: 'الروم ممتلئ' };
        }

        // Deduct Card for joining too
        if (wallet.voiceCards < 1) {
            return { success: false, message: 'دخول الروم يتطلب بطاقة صوتية!' };
        }
        wallet.voiceCards -= 1;
        StoreService.updateWallet(user.id, wallet);

        // Add Participant
        room.participants.push({
            id: user.id,
            username: user.username,
            avatar: user.avatar,
            isMuted: false,
            isSpeaking: false,
            volume: 0
        });

        rooms[roomIndex] = room;
        localStorage.setItem(ACTIVE_ROOMS_KEY, JSON.stringify(rooms));

        return { success: true, room, message: 'تم الانضمام', updatedWallet: wallet };
    },

    leaveRoom: (userId: string, roomId: string) => {
        let rooms = VoiceService.getActiveRooms();
        const roomIndex = rooms.findIndex(r => r.id === roomId);
        if (roomIndex === -1) return;

        let room = rooms[roomIndex];
        room.participants = room.participants.filter(p => p.id !== userId);

        // If owner leaves or empty, close room
        if (room.participants.length === 0 || room.ownerId === userId) {
            rooms = rooms.filter(r => r.id !== roomId);
        } else {
            rooms[roomIndex] = room;
        }

        localStorage.setItem(ACTIVE_ROOMS_KEY, JSON.stringify(rooms));
    },

    // --- Simulation (WebRTC Mock) ---
    
    simulateAudioLevels: (room: VoiceRoom): VoiceRoom => {
        // Randomly make people speak
        const updatedParticipants = room.participants.map(p => {
            if (p.isMuted) return { ...p, isSpeaking: false, volume: 0 };
            
            // 20% chance to change speaking state
            let speaking = p.isSpeaking;
            if (Math.random() > 0.8) speaking = !speaking;
            
            return {
                ...p,
                isSpeaking: speaking,
                volume: speaking ? Math.floor(Math.random() * 60) + 40 : 0
            };
        });

        return { ...room, participants: updatedParticipants };
    }
};