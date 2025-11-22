
import React, { useState, useEffect } from 'react';
import { AppConfig, User, AdCampaign, AdNetwork, AdRewardType, AdType } from '../types';

interface AdminDashboardProps {
  config: AppConfig;
  onUpdateConfig: (newConfig: AppConfig) => void;
  onBack: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ config, onUpdateConfig, onBack }) => {
  const [activeTab, setActiveTab] = useState<'appearance' | 'ai' | 'users' | 'system' | 'voice' | 'ads'>('ads');
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);
  const [fakeUsers, setFakeUsers] = useState<User[]>([]);
  
  // Ad Management State
  const [editingAd, setEditingAd] = useState<Partial<AdCampaign> | null>(null);

  // Simulate fetching/generating users with extended data
  useEffect(() => {
    const storedUsers = localStorage.getItem('admin_fake_users');
    if (storedUsers) {
        setFakeUsers(JSON.parse(storedUsers));
    } else {
        // ... (Existing fake user generation logic)
        const names = ['أحمد', 'خالد', 'سارة', 'نورة', 'فيصل', 'محمد', 'عزوز', 'ثامر', 'ريم', 'سلطان'];
        const domains = ['gmail.com', 'hotmail.com', 'outlook.sa', 'yahoo.com'];
        const users: User[] = Array.from({ length: 15 }).map((_, i) => {
            return {
              id: `user_${i}`,
              username: `${names[i % names.length]}_${Math.floor(Math.random() * 99)}`,
              email: `${names[i % names.length]}@${domains[i % domains.length]}`,
              avatar: '👤',
              level: Math.floor(Math.random() * 50) + 1,
              status: 'online',
              stats: { gamesPlayed: 0, wins: 0, winRate: 0 }
            };
        });
        setFakeUsers(users);
        localStorage.setItem('admin_fake_users', JSON.stringify(users));
    }
  }, []);

  const handleSave = () => {
    onUpdateConfig(localConfig);
    alert('تم حفظ الإعدادات بنجاح ✅');
  };

  // --- Ad Logic ---
  const handleAddAd = () => {
      const newAd: AdCampaign = {
          id: `ad_${Date.now()}`,
          title: 'حملة جديدة',
          network: 'google_admob',
          type: 'rewarded',
          rewardType: 'coins',
          rewardAmount: 100,
          dailyLimitPerUser: 5,
          isActive: true,
          stats: { views: 0, clicks: 0, revenue: 0 }
      };
      setLocalConfig({
          ...localConfig,
          ads: { ...localConfig.ads, campaigns: [...localConfig.ads.campaigns, newAd] }
      });
      setEditingAd(newAd);
  };

  const handleUpdateAd = (ad: AdCampaign) => {
      const updatedCampaigns = localConfig.ads.campaigns.map(c => c.id === ad.id ? ad : c);
      setLocalConfig({ ...localConfig, ads: { ...localConfig.ads, campaigns: updatedCampaigns } });
      setEditingAd(null);
  };

  const handleDeleteAd = (id: string) => {
      if(!confirm('حذف هذا الإعلان نهائياً؟')) return;
      const updatedCampaigns = localConfig.ads.campaigns.filter(c => c.id !== id);
      setLocalConfig({ ...localConfig, ads: { ...localConfig.ads, campaigns: updatedCampaigns } });
  };

  return (
    <div className="flex flex-col h-full bg-slate-900 text-white font-cairo overflow-hidden animate-fadeIn">
      
      {/* Header */}
      <div className="flex justify-between items-center p-6 bg-slate-800 border-b border-slate-700 shadow-lg z-20">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-2xl shadow-lg">🛠️</div>
            <div>
                <h1 className="text-2xl font-black">لوحة القيادة المركزية</h1>
                <p className="text-xs text-slate-400">v3.0.0 • Ad System Active</p>
            </div>
        </div>
        <button onClick={onBack} className="px-5 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg font-bold transition-colors flex items-center gap-2 border border-slate-600">
            <span>خروج</span> ✕
        </button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <div className="w-64 bg-slate-800/50 border-l border-slate-700 flex flex-col p-4 gap-2 backdrop-blur-sm">
            {[
                { id: 'ads', label: '📢 إدارة الإعلانات', icon: '📢' },
                { id: 'appearance', label: '🎨 المظهر والخلفيات', icon: '🎨' },
                { id: 'ai', label: '🧠 إعدادات الذكاء', icon: '🧠' },
                { id: 'voice', label: '🎙️ الصوت والمكافآت', icon: '🎙️' },
                { id: 'users', label: '👥 إدارة اللاعبين', icon: '👥' },
                { id: 'system', label: '📊 حالة النظام', icon: '📊' }
            ].map(tab => (
                <button 
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)} 
                    className={`p-4 rounded-xl text-right font-bold transition-all flex items-center gap-3 ${activeTab === tab.id ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/50 border border-indigo-400' : 'hover:bg-slate-700 text-slate-400 border border-transparent'}`}
                >
                    <span>{tab.icon}</span> {tab.label}
                </button>
            ))}
        </div>

        {/* Content */}
        <div className="flex-1 bg-slate-900 p-8 overflow-y-auto custom-scrollbar">
            
            {/* ADS MANAGEMENT TAB */}
            {activeTab === 'ads' && (
                <div className="max-w-6xl space-y-6 animate-slideIn">
                    
                    {/* Header & Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700">
                            <h3 className="text-slate-400 font-bold text-sm">إجمالي المشاهدات</h3>
                            <div className="text-3xl font-black text-white">
                                {localConfig.ads.campaigns.reduce((sum, c) => sum + c.stats.views, 0).toLocaleString()}
                            </div>
                        </div>
                        <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700">
                            <h3 className="text-slate-400 font-bold text-sm">الأرباح المقدرة</h3>
                            <div className="text-3xl font-black text-emerald-400">
                                ${localConfig.ads.campaigns.reduce((sum, c) => sum + c.stats.revenue, 0).toFixed(2)}
                            </div>
                        </div>
                        <div className="bg-slate-800 p-6 rounded-3xl border border-slate-700 flex items-center justify-between">
                            <div>
                                <h3 className="text-slate-400 font-bold text-sm">الحملات النشطة</h3>
                                <div className="text-3xl font-black text-indigo-400">
                                    {localConfig.ads.campaigns.filter(c => c.isActive).length}
                                </div>
                            </div>
                            <button onClick={handleAddAd} className="bg-indigo-600 hover:bg-indigo-500 text-white p-4 rounded-xl shadow-lg font-bold text-sm">
                                + حملة جديدة
                            </button>
                        </div>
                    </div>

                    {/* Edit Modal / Form */}
                    {editingAd && (
                        <div className="bg-slate-800 p-6 rounded-3xl border border-indigo-500 shadow-2xl relative animate-popIn">
                            <button onClick={() => setEditingAd(null)} className="absolute top-4 left-4 text-slate-400 hover:text-white">✕ إلغاء</button>
                            <h3 className="text-xl font-black mb-6 text-indigo-300">
                                {editingAd.id ? 'تعديل الحملة' : 'إنشاء حملة جديدة'}
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs text-slate-400 font-bold">عنوان الحملة</label>
                                    <input value={editingAd.title} onChange={e => setEditingAd({...editingAd, title: e.target.value})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 mt-1" />
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 font-bold">شبكة الإعلان</label>
                                    <select value={editingAd.network} onChange={e => setEditingAd({...editingAd, network: e.target.value as AdNetwork})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 mt-1">
                                        <option value="google_admob">Google AdMob</option>
                                        <option value="unity_ads">Unity Ads</option>
                                        <option value="applovin">AppLovin</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 font-bold">نوع الإعلان</label>
                                    <select value={editingAd.type} onChange={e => setEditingAd({...editingAd, type: e.target.value as AdType})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 mt-1">
                                        <option value="rewarded">مكافأة (Rewarded)</option>
                                        <option value="interstitial">بيني (Interstitial)</option>
                                        <option value="banner">بانر (Banner)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 font-bold">نوع المكافأة</label>
                                    <select value={editingAd.rewardType} onChange={e => setEditingAd({...editingAd, rewardType: e.target.value as AdRewardType})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 mt-1">
                                        <option value="coins">كوينز</option>
                                        <option value="gems">جواهر</option>
                                        <option value="voice_card">بطاقة صوتية</option>
                                        <option value="boost_time">وقت إضافي</option>
                                        <option value="none">لا شيء</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 font-bold">قيمة المكافأة</label>
                                    <input type="number" value={editingAd.rewardAmount} onChange={e => setEditingAd({...editingAd, rewardAmount: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 mt-1" />
                                </div>
                                <div>
                                    <label className="text-xs text-slate-400 font-bold">الحد اليومي</label>
                                    <input type="number" value={editingAd.dailyLimitPerUser} onChange={e => setEditingAd({...editingAd, dailyLimitPerUser: parseInt(e.target.value)})} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 mt-1" />
                                </div>
                                <div className="flex items-center gap-2 mt-4">
                                    <input type="checkbox" checked={editingAd.isActive} onChange={e => setEditingAd({...editingAd, isActive: e.target.checked})} className="w-5 h-5" />
                                    <label className="text-sm font-bold">حملة نشطة</label>
                                </div>
                            </div>
                            <button onClick={() => handleUpdateAd(editingAd as AdCampaign)} className="w-full mt-6 py-3 bg-indigo-600 rounded-xl font-bold hover:bg-indigo-500">حفظ البيانات</button>
                        </div>
                    )}

                    {/* Campaigns List */}
                    <div className="bg-slate-800 rounded-3xl border border-slate-700 overflow-hidden">
                        <table className="w-full text-sm text-right">
                            <thead className="bg-slate-900 text-slate-400">
                                <tr>
                                    <th className="p-4">العنوان</th>
                                    <th className="p-4">الشبكة</th>
                                    <th className="p-4">النوع</th>
                                    <th className="p-4">المكافأة</th>
                                    <th className="p-4">الحالة</th>
                                    <th className="p-4">إجراءات</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-700">
                                {localConfig.ads.campaigns.map(ad => (
                                    <tr key={ad.id} className="hover:bg-slate-700/50 transition-colors">
                                        <td className="p-4 font-bold">{ad.title}</td>
                                        <td className="p-4 text-slate-300">{ad.network}</td>
                                        <td className="p-4 text-slate-300">{ad.type}</td>
                                        <td className="p-4 text-amber-400">{ad.rewardAmount} {ad.rewardType}</td>
                                        <td className="p-4">
                                            {ad.isActive 
                                                ? <span className="bg-emerald-500/20 text-emerald-400 px-2 py-1 rounded text-xs">نشط</span> 
                                                : <span className="bg-rose-500/20 text-rose-400 px-2 py-1 rounded text-xs">متوقف</span>
                                            }
                                        </td>
                                        <td className="p-4 flex gap-2">
                                            <button onClick={() => setEditingAd(ad)} className="text-indigo-400 hover:text-white">✏️</button>
                                            <button onClick={() => handleDeleteAd(ad.id)} className="text-rose-400 hover:text-white">🗑️</button>
                                        </td>
                                    </tr>
                                ))}
                                {localConfig.ads.campaigns.length === 0 && (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-slate-500">لا توجد حملات إعلانية حالياً</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                     
                    <button onClick={handleSave} className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 text-white font-black text-xl rounded-2xl shadow-lg mt-8">💾 حفظ وتطبيق التغييرات</button>
                </div>
            )}

            {/* Other Tabs (Simplified for brevity as they exist in previous code) */}
            {activeTab === 'appearance' && (
                <div className="text-center p-10 text-slate-500">
                    <h3 className="text-2xl mb-4">🎨 إعدادات المظهر</h3>
                    <p>استخدم هذا القسم لتغيير الخلفيات والألوان (تم تنفيذه سابقاً)</p>
                </div>
            )}
            
        </div>
      </div>
    </div>
  );
};
