
export enum GameState {
  START = 'START',
  AUTH = 'AUTH',
  LOBBY = 'LOBBY',
  STORE = 'STORE',
  WAITING_ROOM = 'WAITING_ROOM',
  TOPIC_SELECTION = 'TOPIC_SELECTION',
  LOADING_BOARD = 'LOADING_BOARD',
  GAME_BOARD = 'GAME_BOARD',
  QUESTION_MODAL = 'QUESTION_MODAL',
  RESULT = 'RESULT',
  ERROR = 'ERROR',
  ADMIN_DASHBOARD = 'ADMIN_DASHBOARD',
  INTERSTITIAL_AD = 'INTERSTITIAL_AD'
}

export enum GameMode {
  SOLO = '1v1',
  DUO = '2v2',
  TRIO = '3v3'
}

export interface MatchRoom {
  id: string;
  hostId: string;
  hostName: string;
  mode: GameMode;
  playersCount: number;
  maxPlayers: number;
  status: 'waiting' | 'playing';
  isPrivate: boolean;
}

export interface SecurityConfig {
  adminPin: string;
  maxRequestsPerMinute: number;
  enableCaptcha: boolean;
  bannedIPs: string[]; 
}

// --- Advanced Ad System Types ---

export type AdNetwork = 'google_admob' | 'unity_ads' | 'applovin' | 'ironsource';
export type AdType = 'rewarded' | 'interstitial' | 'banner' | 'playable';
export type AdRewardType = 'coins' | 'gems' | 'voice_card' | 'boost_time' | 'temp_bg' | 'none';

export interface AdCampaign {
  id: string;
  title: string;
  network: AdNetwork;
  type: AdType;
  rewardType: AdRewardType;
  rewardAmount: number;
  dailyLimitPerUser: number;
  isActive: boolean;
  stats: {
    views: number;
    clicks: number;
    revenue: number; // Simulated
  };
}

export type AdSlotType = 'coins_reward' | 'boost_time' | 'temp_bg' | 'voice_card';

export interface AdConfig {
  globalEnabled: boolean;
  interstitialFrequency: number; // e.g., every 1 game
  campaigns: AdCampaign[]; // List of all managed ads
}

export interface AppConfig {
  aiModel: string;
  aiTemperature: number;
  enableSearch: boolean;
  maxUsers: number;
  maintenanceMode: boolean;
  backgroundStyle: 'particles' | 'blobs' | 'static';
  primaryColor: string;
  security: SecurityConfig; 
  ads: AdConfig;
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  promptKeyword: string;
}

export interface Question {
  id: string;
  categoryId: string;
  text: string;
  options: string[];
  correctIndex: number;
  points: number;
  isAnswered: boolean;
  imageUrl?: string;
}

export interface Lifelines {
  changeQuestion: boolean;
  deleteTwo: boolean;
  passQuestion: boolean;
  doublePoints: boolean;
  mystery: boolean;
}

export interface GameEffect {
  type: string;
  targetTeam: number;
  duration: number;
}

// --- Store & Economy Types ---

export type Currency = 'coins' | 'gems' | 'crowns';
export type ItemType = 'cosmetic' | 'boost' | 'smart' | 'subscription' | 'currency_pack' | 'rare' | 'voice_card';

export type SubscriptionTier = 'bronze' | 'silver' | 'gold';

export interface SubscriptionPlan {
  id: string;
  tier: SubscriptionTier;
  name: string;
  price: number;
  durationDays: number;
  features: string[];
  dailyGems: number;
}

export interface UserSubscription {
  tier: SubscriptionTier;
  startDate: number;
  expiresAt: number;
  autoRenew: boolean;
}

export interface StoreItem {
  id: string;
  name: string;
  description: string;
  type: ItemType;
  price: number;
  currency: Currency | 'real_money';
  icon: string;
  duration?: number;
  isPopular?: boolean;
  discount?: number;
  rarity?: 'common' | 'rare' | 'legendary';
}

export interface UserWallet {
  coins: number;
  gems: number;
  crowns: number;
  voiceCards: number; // Exclusive Voice Cards
}

export interface InventoryItem {
  itemId: string;
  purchaseDate: number;
  expiresAt?: number;
  isActive: boolean;
  quantity: number;
}

export interface Transaction {
  id: string;
  userId: string;
  itemId: string;
  amount: number;
  currency: Currency | 'real_money';
  date: number;
  type: 'purchase' | 'deposit' | 'reward';
}

// --- Social & Chat Types ---

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
  avatar?: string;
}

export interface Friend {
  id: string;
  username: string;
  avatar: string;
  status: 'online' | 'offline' | 'in-game';
  isFavorite?: boolean;
  level?: number;
}

// --- Voice Chat Types ---

export interface VoiceParticipant {
  id: string;
  username: string;
  avatar: string;
  isMuted: boolean;
  isSpeaking: boolean;
  volume: number; // 0-100 simulation
}

export interface VoiceRoom {
  id: string;
  ownerId: string;
  name: string;
  participants: VoiceParticipant[];
  maxParticipants: number;
  isActive: boolean;
}

// -----------------------------

export interface UserStats {
  gamesPlayed: number;
  wins: number;
  winRate: number;
}

export interface User {
  id: string;
  username: string;
  email?: string;
  avatar: string;
  level: number;
  xp?: number;
  status?: 'online' | 'in-game' | 'offline';
  stats?: UserStats;
  wallet?: UserWallet;
  subscription?: UserSubscription;
  
  // Ad Tracking for Daily Limits
  adStats?: {
    dailyAdsClaimed: number;
    lastAdRewardDate: string; // YYYY-MM-DD
    slotsClaimed?: Record<string, number>; // Track specific slots (Legacy)
    campaignViews?: Record<string, number>; // Track specific campaign views
  }
}

export interface GameSession {
  teamScores: [number, number];
  currentTeamTurn: number; 
  selectedCategoryIds: string[];
  questions: Question[]; 
  activeQuestionId: string | null;
  lifelines: [Lifelines, Lifelines]; 
  activeEffects: GameEffect[];
  onlineMode?: boolean;
  roomCode?: string;
  
  // Multiplayer Support
  gameMode?: GameMode;
  team1?: User[];
  team2?: User[];
  
  // Legacy 1v1 support
  players?: [User, User]; 
  
  chatMessages?: ChatMessage[]; // Room chat
}
