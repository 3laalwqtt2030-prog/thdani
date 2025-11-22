
import React, { useState } from 'react';
import { User } from '../types';
import { SecurityService } from '../services/securityService';

interface AuthScreenProps {
  onLogin: (user: User) => void;
  onBack: () => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onLogin, onBack }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [captchaChecked, setCaptchaChecked] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. Sanitization
    const cleanUsername = SecurityService.sanitizeInput(username);
    if (!cleanUsername || cleanUsername.length < 3) {
      setError('اسم المستخدم يجب أن يكون 3 أحرف على الأقل');
      return;
    }

    // 2. Captcha Check
    if (!captchaChecked) {
      setError('الرجاء تأكيد أنك لست روبوت (Captcha)');
      return;
    }

    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockUser: User = {
        id: Math.random().toString(36).substr(2, 9),
        username: cleanUsername,
        avatar: '👤',
        level: 1
      };
      onLogin(mockUser);
      setLoading(false);
    }, 1000);
  };

  const handleGoogleLogin = () => {
    setLoading(true);
    // Simulate Google Auth Flow
    setTimeout(() => {
        const mockGoogleUser: User = {
            id: 'google_' + Math.random().toString(36).substr(2, 9),
            username: 'Google_Player',
            email: 'player@gmail.com',
            avatar: '🇬',
            level: 1,
            status: 'online'
        };
        onLogin(mockGoogleUser);
        setLoading(false);
    }, 1500);
  };

  const handleFacebookLogin = () => {
    setLoading(true);
    // Simulate Facebook Auth Flow
    setTimeout(() => {
        const mockFbUser: User = {
            id: 'fb_' + Math.random().toString(36).substr(2, 9),
            username: 'Facebook_Player',
            email: 'player@facebook.com',
            avatar: '🇫',
            level: 1,
            status: 'online'
        };
        onLogin(mockFbUser);
        setLoading(false);
    }, 1500);
  };

  return (
    <div className="flex flex-col items-center justify-center h-full animate-fadeIn px-4 w-full max-w-md mx-auto">
      <button onClick={onBack} className="absolute top-6 left-6 text-slate-500 hover:text-slate-800 font-bold flex items-center gap-2 z-50">
        <span className="text-xl">➜</span> عودة
      </button>

      <div className="bg-white/80 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-2xl w-full border border-white/50 relative overflow-hidden">
        
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center text-4xl mx-auto mb-4 shadow-inner border-4 border-white">
             🔐
          </div>
          <h2 className="text-3xl font-black text-slate-800">{isRegister ? 'إنشاء حساب جديد' : 'تسجيل الدخول'}</h2>
          <p className="text-slate-500 mt-2 font-medium">سجل دخولك لتتحدى أصدقاءك أونلاين</p>
        </div>

        {/* Social Login Buttons */}
        <div className="flex flex-col gap-3 mb-6">
            {/* Google */}
            <button 
                type="button"
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-lg font-bold py-3 rounded-2xl shadow-sm transition-all flex justify-center items-center gap-3 hover:shadow-md active:scale-95"
            >
                {loading ? (
                    <div className="w-6 h-6 border-4 border-slate-200 border-t-blue-500 rounded-full animate-spin"></div>
                ) : (
                    <>
                        <svg className="w-6 h-6" viewBox="0 0 24 24">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        <span>Google</span>
                    </>
                )}
            </button>

            {/* Facebook */}
            <button 
                type="button"
                onClick={handleFacebookLogin}
                disabled={loading}
                className="w-full bg-[#1877F2] hover:bg-[#166fe5] text-white border border-transparent text-lg font-bold py-3 rounded-2xl shadow-sm transition-all flex justify-center items-center gap-3 hover:shadow-md active:scale-95"
            >
                {loading ? (
                    <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                    <>
                        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.791-4.647 4.535-4.647 1.317 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                        </svg>
                        <span>Facebook</span>
                    </>
                )}
            </button>
        </div>

        <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
                <span className="px-4 bg-white text-slate-500 font-bold rounded-full">أو باستخدام البريد</span>
            </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-slate-700 font-bold mb-2 mr-1 text-sm">اسم المستخدم</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg font-bold text-slate-800 transition-colors placeholder:font-normal"
              placeholder="أدخل اسمك..."
              required
              maxLength={15}
            />
          </div>

          {isRegister && (
             <div>
               <label className="block text-slate-700 font-bold mb-2 mr-1 text-sm">كلمة المرور</label>
               <input 
                 type="password" 
                 className="w-full px-5 py-4 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg font-bold text-slate-800 transition-colors placeholder:font-normal"
                 placeholder="••••••••"
               />
             </div>
          )}
          
          {/* Simulated ReCAPTCHA */}
          <div className="bg-white border border-slate-200 rounded-xl p-3 flex items-center justify-between shadow-sm">
              <div className="flex items-center gap-3">
                  <input 
                    type="checkbox" 
                    id="captcha"
                    checked={captchaChecked}
                    onChange={(e) => setCaptchaChecked(e.target.checked)}
                    className="w-5 h-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                  />
                  <label htmlFor="captcha" className="text-xs font-bold text-slate-600 cursor-pointer select-none">
                      أنا لست برنامج روبوت
                  </label>
              </div>
              <div className="w-8 h-8 bg-blue-50 rounded flex items-center justify-center">
                   <img src="https://www.gstatic.com/recaptcha/api2/logo_48.png" className="w-6 h-6 opacity-80" alt="recaptcha" />
              </div>
          </div>

          {error && <p className="text-rose-500 text-sm font-bold text-center bg-rose-50 py-2 rounded-lg">{error}</p>}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xl font-black py-4 rounded-2xl shadow-lg shadow-indigo-200 transition-all transform hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed flex justify-center items-center"
          >
            {loading && !isRegister && username ? (
              <div className="w-6 h-6 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              isRegister ? 'إنشاء حساب' : 'دخول'
            )}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsRegister(!isRegister)}
            className="text-indigo-600 font-bold hover:underline text-sm"
          >
            {isRegister ? 'لديك حساب بالفعل؟ تسجيل دخول' : 'لا تملك حساباً؟ سجل الآن'}
          </button>
        </div>
      </div>
    </div>
  );
};
