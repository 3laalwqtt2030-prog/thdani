import { User, AdSlotType, AdCampaign, AdConfig, AdRewardType } from "../types";
import { StoreService } from "./storeService";

export const AD_SLOTS: Record<AdSlotType, { title: string; icon: string; rewardDesc: string; color: string }> = {
    'coins_reward': { title: 'كوينز مجانية', icon: '💰', rewardDesc: '+100 كوينز', color: 'from-amber-400 to-orange-500' },
    'boost_time': { title: 'وقت إضافي', icon: '⏳', rewardDesc: 'معزز واحد', color: 'from-blue-400 to-indigo-500' },
    'voice_card': { title: 'بطاقة صوتية', icon: '🎙️', rewardDesc: 'بطاقة واحدة', color: 'from-emerald-400 to-teal-500' },
    'temp_bg': { title: 'خلفية مؤقتة', icon: '🎨', rewardDesc: 'لمدة ساعة', color: 'from-purple-400 to-pink-500' }
};

export const AdService = {
    
    // --- Configuration Helper ---
    getAdConfig: (): AdConfig => {
        const saved = localStorage.getItem('azzouz_app_config');
        if (saved) {
            const parsed = JSON.parse(saved);
            return parsed.ads || { globalEnabled: true, interstitialFrequency: 1, campaigns: [] };
        }
        return { globalEnabled: true, interstitialFrequency: 1, campaigns: [] };
    },

    // --- Campaign Management ---

    getActiveCampaign: (type: 'rewarded' | 'interstitial', rewardType?: AdRewardType): AdCampaign | null => {
        const config = AdService.getAdConfig();
        if (!config.globalEnabled) return null;

        const candidates = config.campaigns.filter(c => 
            c.isActive && 
            c.type === type && 
            (!rewardType || c.rewardType === rewardType)
        );

        if (candidates.length === 0) return null;
        return candidates[Math.floor(Math.random() * candidates.length)];
    },

    // --- Validation ---

    canWatchCampaign: (user: User, campaignId: string): boolean => {
        const config = AdService.getAdConfig();
        const campaign = config.campaigns.find(c => c.id === campaignId);
        if (!campaign) return false;

        const today = new Date().toISOString().split('T')[0];
        const stats = user.adStats || { dailyAdsClaimed: 0, lastAdRewardDate: today, campaignViews: {} };

        if (stats.lastAdRewardDate !== today) return true; // New day

        const views = stats.campaignViews?.[campaignId] || 0;
        return views < campaign.dailyLimitPerUser;
    },

    canWatchSlot: (user: User, slot: AdSlotType): boolean => {
        const campaign = AdService.getCampaignForSlot(slot);
        if (!campaign) return false;
        return AdService.canWatchCampaign(user, campaign.id);
    },

    // --- Rewarding & Stats ---

    recordView: (campaignId: string) => {
        const saved = localStorage.getItem('azzouz_app_config');
        if (saved) {
            const config = JSON.parse(saved);
            const campaigns = config.ads.campaigns as AdCampaign[];
            const idx = campaigns.findIndex(c => c.id === campaignId);
            if (idx !== -1) {
                campaigns[idx].stats.views += 1;
                campaigns[idx].stats.revenue += 0.05; // Simulate $0.05 CPM
                config.ads.campaigns = campaigns;
                localStorage.setItem('azzouz_app_config', JSON.stringify(config));
            }
        }
    },

    claimReward: (user: User, campaign: AdCampaign): { success: boolean; updatedUser?: User; message: string } => {
        const wallet = StoreService.getWallet(user.id);
        let msg = '';

        // Grant Reward
        switch(campaign.rewardType) {
            case 'coins':
                wallet.coins += campaign.rewardAmount;
                msg = `تم إضافة ${campaign.rewardAmount} كوينز! 🪙`;
                break;
            case 'gems':
                wallet.gems += campaign.rewardAmount;
                msg = `تم إضافة ${campaign.rewardAmount} جوهرة! 💎`;
                break;
            case 'voice_card':
                wallet.voiceCards += campaign.rewardAmount;
                msg = `حصلت على ${campaign.rewardAmount} بطاقة صوتية! 🎙️`;
                break;
            case 'boost_time':
                StoreService.addToInventory(user.id, 'boost_time', campaign.rewardAmount);
                msg = 'حصلت على معزز وقت إضافي! ⏳';
                break;
            case 'temp_bg':
                 msg = 'تم تفعيل الخلفية المميزة! 🎨';
                 break;
            default:
                msg = 'شكراً للمشاهدة!';
        }

        StoreService.updateWallet(user.id, wallet);

        // Update User Stats
        const today = new Date().toISOString().split('T')[0];
        const stats = user.adStats || { dailyAdsClaimed: 0, lastAdRewardDate: today, campaignViews: {} };
        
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

        AdService.recordView(campaign.id);

        const updatedUser = { ...user, wallet, adStats: stats };
        return { success: true, updatedUser, message: msg };
    },

    // --- Helper for Lobby Slots ---
    getCampaignForSlot: (slot: AdSlotType): AdCampaign | null => {
        let rewardType: AdRewardType = 'none';
        switch(slot) {
            case 'coins_reward': rewardType = 'coins'; break;
            case 'boost_time': rewardType = 'boost_time'; break;
            case 'voice_card': rewardType = 'voice_card'; break;
            case 'temp_bg': rewardType = 'temp_bg'; break;
        }
        return AdService.getActiveCampaign('rewarded', rewardType);
    }
};