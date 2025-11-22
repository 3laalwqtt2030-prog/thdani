import { GoogleGenAI } from "@google/genai";
import { Question, Category, AppConfig } from "../types";
import { SecurityService } from "./securityService";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Global Configuration State ---
let AI_CONFIG: AppConfig = {
  aiModel: "gemini-2.5-flash",
  aiTemperature: 0.8,
  enableSearch: true,
  maxUsers: 1000,
  maintenanceMode: false,
  backgroundStyle: 'blobs',
  primaryColor: 'indigo',
  security: {
      adminPin: '1234',
      maxRequestsPerMinute: 10,
      enableCaptcha: true,
      bannedIPs: []
  },
  ads: {
      globalEnabled: true,
      interstitialFrequency: 1,
      campaigns: []
  }
};

export const configureAI = (config: AppConfig) => {
  AI_CONFIG = { ...AI_CONFIG, ...config };
  console.log("AI Service Updated:", AI_CONFIG);
};

// --- Smart Caching Configuration (The 40/10/30 Rule) ---
const TARGET_POOL_SIZE = 40;      // Target storage per topic
const REFILL_THRESHOLD = 10;      // Trigger refill when below this
const BATCH_SIZE = 30;            // Fetch 30 new questions at once
const MIN_PLAYABLE = 6;           // Minimum needed to start a game
const HISTORY_LIMIT = 200;        // Keep track of last 200 used questions hash

const LOCAL_STORAGE_PREFIX = 'azzouz_pool_v12_'; 
const USED_QUESTIONS_KEY = 'azzouz_history_hashes_v12';

// --- Types for Local Storage ---
interface StoredQuestion extends Question {
  _difficulty: 'easy' | 'medium' | 'hard';
}

// --- Storage Service ---
const StorageService = {
  getPool: (categoryId: string): StoredQuestion[] => {
    try {
      const data = localStorage.getItem(`${LOCAL_STORAGE_PREFIX}${categoryId}`);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  },

  savePool: (categoryId: string, questions: StoredQuestion[]) => {
    try {
      localStorage.setItem(`${LOCAL_STORAGE_PREFIX}${categoryId}`, JSON.stringify(questions));
    } catch (e) {
      console.error("Error saving pool", e);
    }
  },

  getUsedHashes: (): Set<string> => {
    try {
      const data = localStorage.getItem(USED_QUESTIONS_KEY);
      return new Set(data ? JSON.parse(data) : []);
    } catch {
      return new Set();
    }
  },

  addToHistory: (questions: Question[]) => {
    const used = StorageService.getUsedHashes();
    questions.forEach(q => used.add(btoa(encodeURIComponent(q.text.trim())).slice(0, 30))); 
    
    // Maintain history limit
    if (used.size > HISTORY_LIMIT) {
        const arr = Array.from(used);
        const trimmed = arr.slice(arr.length - HISTORY_LIMIT);
        localStorage.setItem(USED_QUESTIONS_KEY, JSON.stringify(trimmed));
    } else {
        localStorage.setItem(USED_QUESTIONS_KEY, JSON.stringify(Array.from(used)));
    }
  },

  isDuplicate: (text: string, currentPool: StoredQuestion[]): boolean => {
    const hash = btoa(encodeURIComponent(text.trim())).slice(0, 30);
    const history = StorageService.getUsedHashes();
    
    // Check global history (previously played)
    if (history.has(hash)) return true;
    
    // Check current pool (waiting to be played)
    if (currentPool.some(q => btoa(encodeURIComponent(q.text.trim())).slice(0, 30) === hash)) return true;
    
    return false;
  }
};

// --- Helper Functions ---
const generateId = () => Math.random().toString(36).substr(2, 9);
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const cleanAndParseJSON = (text: string) => {
  try {
    let cleanText = text.trim();
    cleanText = cleanText.replace(/^```json\s*/, '').replace(/^```\s*/, '').replace(/\s*```$/, '');
    return JSON.parse(cleanText);
  } catch (e) {
    console.warn("JSON Parse Warning, attempting fix...", e);
    return null;
  }
};

// --- Fallback Logic ---
const generateFallbackQuestions = (category: Category, count: number = 6): StoredQuestion[] => {
  console.warn(`[FALLBACK] Generating emergency questions for ${category.name}`);
  const difficulties = ['easy', 'medium', 'hard'] as const;
  const result: StoredQuestion[] = [];
  
  for (let i = 0; i < count; i++) {
      result.push({
        id: `fallback_${category.id}_${Date.now()}_${i}`,
        categoryId: category.id,
        text: `سؤال احتياطي (${category.name}): هذا سؤال مؤقت لضمان استمرار اللعبة. ما هو الخيار الصحيح؟`,
        options: ["الإجابة الصحيحة", "خيار خاطئ 1", "خيار خاطئ 2", "خيار خاطئ 3"],
        correctIndex: 0,
        points: 0,
        isAnswered: false,
        _difficulty: difficulties[i % 3],
        imageUrl: undefined
      });
  }
  return result;
};

// --- AI Logic ---

const fetchBatchFromAI = async (category: Category, qty: number = BATCH_SIZE): Promise<StoredQuestion[]> => {
  if (AI_CONFIG.maintenanceMode) return [];
  
  // SECURITY CHECK: Rate Limiting
  if (!SecurityService.canMakeRequest(AI_CONFIG.security?.maxRequestsPerMinute || 10)) {
      console.warn("Security Block: Rate limit exceeded for this client.");
      return [];
  }

  const visualCategories = [
    'celebration', 'jersey', 'where_ball', 'career', 'match_scene', 
    'flags', 'landmarks', 'maps_shapes', 
    'car_logos', 'brand_logos', 'food_guess', 'zoom_in', 
    'player_childhood', 'stadiums'
  ];
  
  const strictSearchCategories = ['where_player_now', 'fifa_26', 'fifa_25'];
  
  const isVisual = visualCategories.includes(category.id);
  const needsSearch = AI_CONFIG.enableSearch && (isVisual || strictSearchCategories.includes(category.id));
  
  // Optimization: Visual questions are heavier, fetch fewer if visual
  const actualQty = isVisual ? Math.min(qty, 15) : qty; 

  const selectedModel = AI_CONFIG.aiModel || "gemini-2.5-flash";

  // Explicitly ask for balanced difficulty in the prompt
  const prompt = `
    Generate ${actualQty} trivia questions about "${category.promptKeyword}" in Arabic JSON.
    
    DISTRIBUTION REQUIREMENTS:
    - ~33% Easy (General knowledge)
    - ~33% Medium (Specific details)
    - ~33% Hard (Rare facts/stats)

    STRICT JSON FORMAT:
    {
      "questions": [
        {
          "text": "Question text here?",
          "options": ["CorrectAnswer", "Wrong1", "Wrong2", "Wrong3"],
          "correctIndex": 0,
          "difficulty": "easy" 
        },
        ...
      ]
    }
    
    RULES:
    1. "options" MUST be exactly 4 strings.
    2. "difficulty" MUST be exactly 'easy', 'medium', or 'hard'.
    ${isVisual ? `3. FIND IMAGE URL using Google Search and add "imageUrl": "URL".` : `3. "imageUrl": null.`}
    4. Ensure NO DUPLICATES in this batch.
  `;

  try {
    const response = await ai.models.generateContent({
      model: selectedModel,
      contents: prompt,
      config: {
        tools: needsSearch ? [{ googleSearch: {} }] : undefined,
        temperature: AI_CONFIG.aiTemperature,
      }
    });

    const json = cleanAndParseJSON(response.text || "{}");
    if (!json || !json.questions) throw new Error("Invalid JSON");

    return json.questions.map((q: any) => {
        // Validation & Cleaning
        let safeOptions = Array.isArray(q.options) ? q.options : ["-", "-", "-", "-"];
        safeOptions = safeOptions.map((o: any) => String(o || "")).filter((s: string) => s.trim() !== "");
        
        const placeholders = ["خيار أ", "خيار ب", "خيار ج", "خيار د"];
        while (safeOptions.length < 4) safeOptions.push(placeholders[safeOptions.length]);

        return {
            id: generateId(),
            categoryId: category.id,
            text: q.text || "سؤال",
            options: safeOptions.slice(0, 4),
            correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
            points: 0,
            isAnswered: false,
            imageUrl: q.imageUrl || undefined,
            _difficulty: (q.difficulty || 'medium').toLowerCase() as 'easy'|'medium'|'hard'
        };
    });

  } catch (error: any) {
    console.error(`AI Fetch Error for ${category.name}:`, error);
    return []; 
  }
};

// --- Main Exported Functions ---

// Background Refill Process (The "Smart" Part)
const checkAndRefillInBackground = async (category: Category, currentPoolSize: number) => {
    if (currentPoolSize >= REFILL_THRESHOLD) return;

    console.log(`[BACKGROUND] Pool low for ${category.name} (${currentPoolSize}/${TARGET_POOL_SIZE}). Refilling...`);
    
    try {
        const newQuestions = await fetchBatchFromAI(category, BATCH_SIZE);
        if (newQuestions.length > 0) {
            const currentPool = StorageService.getPool(category.id);
            // Strict duplicate check before saving
            const uniqueNew = newQuestions.filter(q => !StorageService.isDuplicate(q.text, currentPool));
            
            const updatedPool = [...currentPool, ...uniqueNew];
            StorageService.savePool(category.id, updatedPool);
            console.log(`[BACKGROUND] Refill complete for ${category.name}. New Size: ${updatedPool.length}`);
        }
    } catch (e) {
        console.warn(`[BACKGROUND] Refill failed for ${category.name}, will try next game.`);
    }
};


export const fetchCategoryQuestions = async (category: Category): Promise<Question[]> => {
  let pool = StorageService.getPool(category.id);
  
  // Check if we have enough questions (Total count check)
  let validCount = pool.length;

  // STRICT Mode: Force refill if critical low (prevents broken game board)
  let retryCount = 0;
  while (validCount < MIN_PLAYABLE && retryCount < 2) {
      console.log(`[CRITICAL] Pool empty for ${category.name}. Force fetch attempt ${retryCount + 1}`);
      try {
          const newBatch = await fetchBatchFromAI(category, BATCH_SIZE);
          const uniqueNew = newBatch.filter(q => !StorageService.isDuplicate(q.text, pool));
          pool = [...pool, ...uniqueNew];
          StorageService.savePool(category.id, pool);
          validCount = pool.length;
          if (validCount >= MIN_PLAYABLE) break;
      } catch (e) { console.error(e); }
      retryCount++;
      await wait(1000);
  }

  // Emergency Fallback if AI fails completely
  if (validCount < MIN_PLAYABLE) {
      console.warn(`[EMERGENCY] Using fallback generator for ${category.name}`);
      const fallback = generateFallbackQuestions(category, MIN_PLAYABLE - validCount + 2);
      pool = [...pool, ...fallback];
  }

  // Selection Logic: 2 Easy, 2 Medium, 2 Hard
  const selectedQuestions: Question[] = [];
  
  const grabStrict = (targetPoints: number, targetDiff: 'easy'|'medium'|'hard') => {
      // Find best match
      let index = pool.findIndex(q => q._difficulty === targetDiff);
      
      // Fallback to any difficulty if specific not found
      if (index === -1) index = 0;
      
      if (index !== -1 && pool[index]) {
          const q = pool[index];
          pool.splice(index, 1); // Remove from pool (CONSUME)
          q.points = targetPoints;
          selectedQuestions.push(q);
      }
  };

  // Game Board Structure
  grabStrict(200, 'easy');
  grabStrict(200, 'easy');
  grabStrict(400, 'medium');
  grabStrict(400, 'medium');
  grabStrict(600, 'hard');
  grabStrict(600, 'hard');

  // Save updated pool (questions removed)
  StorageService.savePool(category.id, pool);
  
  // Mark used in history to prevent re-generation later
  StorageService.addToHistory(selectedQuestions);

  // Trigger refill for next time
  checkAndRefillInBackground(category, pool.length);

  return selectedQuestions;
};


export const fetchSingleQuestion = async (category: Category, points: number): Promise<Question> => {
  let pool = StorageService.getPool(category.id);
  
  // Try to grab from local pool first (Fastest)
  if (pool.length > 0) {
    const q = pool.shift()!;
    StorageService.savePool(category.id, pool);
    StorageService.addToHistory([q]);
    q.points = points;
    // Check/Refill if we dropped low
    checkAndRefillInBackground(category, pool.length);
    return q;
  }

  // If pool empty, force single fetch (Slower but necessary)
  try {
      const batch = await fetchBatchFromAI(category, 5); // Small batch
      if (batch.length > 0) {
          const q = batch[0];
          const rest = batch.slice(1);
          StorageService.savePool(category.id, rest);
          
          q.points = points;
          StorageService.addToHistory([q]);
          return q;
      }
  } catch (e) { /* Silent */ }

  return {
    id: generateId(),
    categoryId: category.id,
    text: "سؤال بديل (احتياطي)",
    options: ["الخيار 1", "الخيار 2", "الخيار 3", "الخيار 4"],
    correctIndex: 0,
    points,
    isAnswered: false,
    imageUrl: undefined
  };
};