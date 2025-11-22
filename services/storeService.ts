
import { StoreItem, UserWallet, InventoryItem, Transaction, User, SubscriptionPlan, UserSubscription } from "../types";

// --- Database Simulation Keys ---
const WALLET_KEY = 'azzouz_wallet_v2_';
const INVENTORY_KEY = 'azzouz_inventory_v2_';
const TRANSACTION_KEY = 'azzouz_transactions_v2_';
const SUBSCRIPTION_KEY = 'azzouz_subscription_v2_';

// --- Economy Constants ---
const MAX_CROWNS_CAP = 50; // Rare currency cap to prevent inflation

// --- Catalog Data (Static Database) ---
export const STORE_CATALOG: StoreItem[] = [
    // 0. Voice Cards (NEW)
    { id: 'vc_single', name: 'بطاقة صوتية', description: 'تسمح بإنشاء أو دخول روم صوتي لمرة واحدة', type: 'voice_card', price: 500, currency: 'coins', icon: '🎙️' },
    { id: 'vc_pack_5', name: 'حزمة صوتية (5)', description: '5 بطاقات صوتية (خصم 20%)', type: 'voice_card', price: 2000, currency: 'coins', icon: '📻', discount: 20 },
    { id: 'vc_pack_10', name: 'حزمة الهواة (10)', description: '10 بطاقات للدخول السريع', type: 'voice_card', price: 20, currency: 'gems', icon: '🗣️' },

    // 1. Subscriptions (Real Money)
    { id: 'sub_bronze', name: 'الاشتراك البرونزي', description: 'إزالة الإعلانات + 5 جواهر يومياً + مساعدة إضافية', type: 'subscription', price: 15, currency: 'real_money', icon: '🥉', duration: 30 },
    { id: 'sub_silver', name: 'الاشتراك الفضي', description: 'كل مزايا البرونزي + 15 جوهرة يومياً + تقرير أداء + أولوية بطولات', type: 'subscription', price: 29, currency: 'real_money', icon: '🥈', duration: 30, isPopular: true },
    { id: 'sub_gold', name: 'الاشتراك الذهبي', description: 'كل مزايا الفضي + 30 جوهرة يومياً + صندوق غامض مجاني + شارة ذهبية', type: 'subscription', price: 49, currency: 'real_money', icon: '🥇', duration: 30 },

    // 2. Rare Items (Crowns)
    { id: 'title_legend', name: 'لقب "ملك اللعبة"', description: 'لقب أسطوري يظهر بجانب اسمك في كل مكان', type: 'rare', price: 10, currency: 'crowns', icon: '👑', rarity: 'legendary' },
    { id: 'frame_animated', name: 'إطار ذهبي متحرك', description: 'إطار للصورة الشخصية بتأثيرات نارية', type: 'rare', price: 15, currency: 'crowns', icon: '🔥', rarity: 'legendary' },
    { id: 'box_legendary', name: 'صندوق الأساطير', description: 'يحتوي على عناصر نادرة جداً ومكافآت ضخمة', type: 'rare', price: 5, currency: 'crowns', icon: '🎁', rarity: 'rare' },

    // 3. Special Packs (Deals)
    { id: 'starter_pack', name: 'حزمة البداية', description: '1000 كوينز + 50 جوهرة + ثيم النيون', type: 'currency_pack', price: 15, currency: 'real_money', icon: '📦', isPopular: true, discount: 50 },
    
    // 4. Cosmetics
    { id: 'theme_neon', name: 'ثيم النيون', description: 'خلفية متوهجة وألوان ساطعة للوحة اللعب', type: 'cosmetic', price: 2000, currency: 'coins', icon: '🎆' },
    { id: 'theme_space', name: 'ثيم الفضاء', description: 'رحلة بين الكواكب والنجوم', type: 'cosmetic', price: 2500, currency: 'coins', icon: '🌌' },
    { id: 'sound_pack_funny', name: 'أصوات مضحكة', description: 'مؤثرات صوتية كوميدية عند الإجابة', type: 'cosmetic', price: 100, currency: 'gems', icon: '😂' },

    // 5. Boosts (Consumables)
    { id: 'boost_time', name: 'وقت إضافي', description: 'أضف 15 ثانية للإجابة (يستخدم مرة واحدة)', type: 'boost', price: 200, currency: 'coins', icon: '⏳' },
    { id: 'boost_shield', name: 'درع الحماية', description: 'يحميك من تأثيرات الصندوق العشوائي لمباراة واحدة', type: 'boost', price: 50, currency: 'gems', icon: '🛡️' },
    { id: 'boost_double', name: 'مضاعف النقاط x2', description: 'ضاعف نقاطك في المباراة القادمة', type: 'boost', price: 300, currency: 'coins', icon: '🚀' },

    // 6. Gems Packs
    { id: 'gems_small', name: 'حفنة جواهر', description: '100 جوهرة', type: 'currency_pack', price: 5, currency: 'real_money', icon: '💎' },
    { id: 'gems_medium', name: 'كيس جواهر', description: '550 جوهرة', type: 'currency_pack', price: 20, currency: 'real_money', icon: '💰', isPopular: true },
    { id: 'gems_large', name: 'صندوق كنز', description: '1200 جوهرة', type: 'currency_pack', price: 50, currency: 'real_money', icon: '🏰' },
];

export const StoreService = {
    
    // --- Wallet Management ---
    getWallet: (userId: string): UserWallet => {
        try {
            const data = localStorage.getItem(`${WALLET_KEY}${userId}`);
            return data ? JSON.parse(data) : { coins: 500, gems: 10, crowns: 0, voiceCards: 0 }; // Default
        } catch {
            return { coins: 500, gems: 10, crowns: 0, voiceCards: 0 };
        }
    },

    updateWallet: (userId: string, newWallet: UserWallet) => {
        // Apply Caps
        if (newWallet.crowns > MAX_CROWNS_CAP) newWallet.crowns = MAX_CROWNS_CAP;
        
        localStorage.setItem(`${WALLET_KEY}${userId}`, JSON.stringify(newWallet));
    },

    // --- Subscription Management ---
    getSubscription: (userId: string): UserSubscription | undefined => {
        try {
            const data = localStorage.getItem(`${SUBSCRIPTION_KEY}${userId}`);
            if (!data) return undefined;
            const sub: UserSubscription = JSON.parse(data);
            if (Date.now() > sub.expiresAt) return undefined; // Expired
            return sub;
        } catch {
            return undefined;
        }
    },

    activateSubscription: (userId: string, planId: string) => {
        let tier: any = 'bronze';
        if (planId === 'sub_silver') tier = 'silver';
        if (planId === 'sub_gold') tier = 'gold';

        const sub: UserSubscription = {
            tier: tier,
            startDate: Date.now(),
            expiresAt: Date.now() + (30 * 24 * 60 * 60 * 1000), // 30 days
            autoRenew: true
        };
        localStorage.setItem(`${SUBSCRIPTION_KEY}${userId}`, JSON.stringify(sub));
    },

    // --- Inventory Management ---
    getInventory: (userId: string): InventoryItem[] => {
        try {
            const data = localStorage.getItem(`${INVENTORY_KEY}${userId}`);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    },

    addToInventory: (userId: string, itemId: string, quantity: number = 1) => {
        const inventory = StoreService.getInventory(userId);
        const existingItem = inventory.find(i => i.itemId === itemId);
        const itemInfo = STORE_CATALOG.find(i => i.id === itemId);

        // Special handling for Voice Cards (Add directly to wallet, not inventory)
        if (itemInfo?.type === 'voice_card') {
            const wallet = StoreService.getWallet(userId);
            // Single = 1, Pack 5 = 5, Pack 10 = 10
            let amount = 1;
            if (itemId === 'vc_pack_5') amount = 5;
            if (itemId === 'vc_pack_10') amount = 10;
            
            wallet.voiceCards += amount;
            StoreService.updateWallet(userId, wallet);
            return;
        }

        if (existingItem) {
            if (itemInfo?.type === 'boost') {
                existingItem.quantity += quantity;
            }
        } else {
            inventory.push({
                itemId,
                purchaseDate: Date.now(),
                isActive: false,
                quantity: quantity
            });
        }
        localStorage.setItem(`${INVENTORY_KEY}${userId}`, JSON.stringify(inventory));
    },

    // --- Transaction Processing ---
    processPurchase: (user: User, item: StoreItem): { success: boolean; message: string; newWallet?: UserWallet } => {
        const wallet = StoreService.getWallet(user.id);

        if (item.currency === 'real_money') {
             return { success: false, message: 'يجب استخدام بوابة الدفع للشراء بالمال الحقيقي.' };
        }

        // 1. Check Balance
        if (wallet[item.currency] < item.price) {
            let currName = 'الكوينز';
            if (item.currency === 'gems') currName = 'الجواهر';
            if (item.currency === 'crowns') currName = 'التيجان';
            return { success: false, message: `رصيدك من ${currName} غير كافٍ!` };
        }

        // 2. Deduct Funds
        const newWallet = { ...wallet, [item.currency]: wallet[item.currency] - item.price };
        StoreService.updateWallet(user.id, newWallet);

        // 3. Grant Item
        StoreService.addToInventory(user.id, item.id);

        // 4. Log Transaction
        const transaction: Transaction = {
            id: `txn_${Date.now()}`,
            userId: user.id,
            itemId: item.id,
            amount: item.price,
            currency: item.currency,
            date: Date.now(),
            type: 'purchase'
        };
        StoreService.logTransaction(transaction);

        return { success: true, message: 'تم الشراء بنجاح! 🎉', newWallet: StoreService.getWallet(user.id) };
    },

    // --- Payment Gateway Simulation (Real Money) ---
    processPaymentGateway: (user: User, item: StoreItem, paymentMethod: string): Promise<{ success: boolean; newWallet: UserWallet }> => {
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simulate successful payment
                const wallet = StoreService.getWallet(user.id);
                const newWallet = { ...wallet };

                if (item.type === 'currency_pack') {
                    if (item.id === 'starter_pack') { newWallet.coins += 1000; newWallet.gems += 50; }
                    if (item.id === 'gems_small') newWallet.gems += 100;
                    if (item.id === 'gems_medium') newWallet.gems += 550;
                    if (item.id === 'gems_large') newWallet.gems += 1200;
                } else if (item.type === 'subscription') {
                    StoreService.activateSubscription(user.id, item.id);
                }

                StoreService.updateWallet(user.id, newWallet);

                StoreService.logTransaction({
                    id: `pay_${Date.now()}`,
                    userId: user.id,
                    itemId: item.id,
                    amount: item.price, // Amount paid
                    currency: 'real_money',
                    date: Date.now(),
                    type: 'deposit'
                });

                resolve({ success: true, newWallet });
            }, 2000); // 2 seconds delay for "processing"
        });
    },

    logTransaction: (txn: Transaction) => {
        try {
            const key = `${TRANSACTION_KEY}${txn.userId}`;
            const history = JSON.parse(localStorage.getItem(key) || '[]');
            history.push(txn);
            localStorage.setItem(key, JSON.stringify(history));
        } catch (e) { console.error(e); }
    }
};
