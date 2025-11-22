
import { AppConfig } from "../types";

const RATE_LIMIT_KEY = 'azzouz_sec_rate_limit';
const ATTEMPT_LOG_KEY = 'azzouz_sec_admin_attempts';

export const SecurityService = {
  
  // 1. Input Sanitization (Anti-XSS)
  sanitizeInput: (input: string): string => {
    if (!input) return '';
    // Remove potential HTML tags and scripts
    return input
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .trim()
      .slice(0, 50); // Limit length
  },

  // 2. Rate Limiting (Client-Side Leaky Bucket)
  // Prevent a single user from spamming the API key
  canMakeRequest: (limitPerMinute: number = 5): boolean => {
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute
    
    try {
      const data = localStorage.getItem(RATE_LIMIT_KEY);
      let requests: number[] = data ? JSON.parse(data) : [];
      
      // Filter out requests older than the window
      requests = requests.filter(time => now - time < windowMs);
      
      if (requests.length >= limitPerMinute) {
        console.warn("Security: Rate limit exceeded.");
        return false;
      }
      
      requests.push(now);
      localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(requests));
      return true;
    } catch (e) {
      return true; // Fail open if storage error
    }
  },

  // 3. Admin PIN Authentication with Brute Force Protection
  verifyAdminPin: (inputPin: string, configPin: string): { success: boolean; locked?: boolean; waitTime?: number } => {
    const now = Date.now();
    const lockDuration = 5 * 60 * 1000; // 5 minutes lock
    
    try {
      const logData = localStorage.getItem(ATTEMPT_LOG_KEY);
      const log = logData ? JSON.parse(logData) : { attempts: 0, lockUntil: 0 };

      // Check if locked
      if (log.lockUntil > now) {
        return { success: false, locked: true, waitTime: Math.ceil((log.lockUntil - now) / 1000) };
      }

      if (inputPin === configPin) {
        // Reset on success
        localStorage.removeItem(ATTEMPT_LOG_KEY);
        return { success: true };
      } else {
        // Increment attempts
        log.attempts += 1;
        if (log.attempts >= 5) {
           log.lockUntil = now + lockDuration;
           localStorage.setItem(ATTEMPT_LOG_KEY, JSON.stringify(log));
           return { success: false, locked: true, waitTime: 300 };
        }
        localStorage.setItem(ATTEMPT_LOG_KEY, JSON.stringify(log));
        return { success: false };
      }
    } catch (e) {
      return { success: false };
    }
  },

  // 4. Bot Check Simulation (Simple)
  // In a real app, this would verify a token with a backend
  verifyCaptcha: (): boolean => {
    // Simulate checking user interaction signals
    // For now, we assume true if invoked correctly
    return true;
  }
};
