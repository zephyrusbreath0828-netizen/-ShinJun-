import React, { useState, useEffect } from 'react';
import { VisitLog, Mission } from './types';
import {
  getSavedLogs,
  saveLogs,
  getSavedMissions,
  saveMissions,
  getSavedInterests,
  saveInterests,
  updateMissionsProgress
} from './lib/state';
import { drawFallbackGoshuin } from './lib/goshuinGenerator';

// Views
import HomeView from './components/HomeView';
import MapView from './components/MapView';
import RecordView from './components/RecordView';
import EncyclopediaView from './components/EncyclopediaView';
import MyPageView from './components/MyPageView';
import DevDocsView from './components/DevDocsView';
import ChatView from './components/ChatView';
import SettingsView from './components/SettingsView';

// Icons
import { Home, Map, Camera, BookOpen, User, Code, Bell, Check, Sparkles, MessageSquare, Sliders, Menu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('home');
  const [logs, setLogs] = useState<VisitLog[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [userInterests, setUserInterests] = useState<string[]>([]);
  const [preselectedShrineId, setPreselectedShrineId] = useState<string | undefined>(undefined);
  const [settingsTrigger, setSettingsTrigger] = useState<number>(0);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  
  // Notification banner state for completed missions
  const [completedNotification, setCompletedNotification] = useState<string | null>(null);

  // Load state on mount
  useEffect(() => {
    let savedLogs = getSavedLogs();
    if (savedLogs.length === 0) {
      // Seed a beautiful Ise Jingu visit log!
      const dateStr = '2026-05-15';
      const goshuinUrl = drawFallbackGoshuin('伊勢神宮 (内宮)', '伊勢系 (神明)', dateStr);
      const seedLog: VisitLog = {
        id: 'seed_ise_jingu',
        shrineId: 'ise_jingu',
        shrineName: '伊勢神宮 (内宮)',
        date: dateStr,
        photoUrl: goshuinUrl, // Dynamic traditional Goshuin Base64 image
        goshuinStampUrl: goshuinUrl,
        emotionalTags: ['神聖', '荘厳', '静寂'],
        memo: 'お伊勢参り。早朝の宇治橋を渡ると、ひんやりとした神聖な空気が立ち込めていました。五十鈴川の清らかな水で手を清め、木々に守られた参道を進んで内宮正宮へ。日本の大祖神である天照大御神の前に立ち、深い感謝と平和への祈りを捧げました。拝受した御朱印の墨書きと朱印が非常に美しく、心洗われる素晴らしい時間を過ごせました。',
        createdAt: new Date().toISOString()
      };
      savedLogs = [seedLog];
      saveLogs(savedLogs);
      
      const defaultMissions = getSavedMissions();
      const { updatedMissions } = updateMissionsProgress(savedLogs, defaultMissions);
      setMissions(updatedMissions);
      saveMissions(updatedMissions);
    } else {
      setMissions(getSavedMissions());
    }
    setLogs(savedLogs);
    setUserInterests(getSavedInterests());
  }, []);

  // Sync state & verify mission achievements when logs change
  const handleAddLog = (newLogData: Omit<VisitLog, 'id' | 'createdAt'>) => {
    const newLog: VisitLog = {
      ...newLogData,
      id: `log_${Date.now()}`,
      createdAt: new Date().toISOString()
    };

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    saveLogs(updatedLogs);

    // Evaluate missions
    const { updatedMissions, newlyCompleted } = updateMissionsProgress(updatedLogs, missions);
    setMissions(updatedMissions);
    saveMissions(updatedMissions);

    // Trigger toast notification for newly completed missions
    if (newlyCompleted.length > 0) {
      const badgeTitles = newlyCompleted.map(m => `称号「${m.badgeName}」`).join(', ');
      setCompletedNotification(`🎉 祝・達成！${badgeTitles}を獲得しました！`);
      setTimeout(() => {
        setCompletedNotification(null);
      }, 5000);
    }
  };

  const handleDeleteLog = (id: string) => {
    const updatedLogs = logs.filter(l => l.id !== id);
    setLogs(updatedLogs);
    saveLogs(updatedLogs);

    // Re-evaluate missions progress
    const { updatedMissions } = updateMissionsProgress(updatedLogs, getSavedMissions().map(m => ({ ...m, isCompleted: false })));
    setMissions(updatedMissions);
    saveMissions(updatedMissions);
  };

  const handleClearAll = () => {
    localStorage.clear();
    setLogs([]);
    setMissions(getSavedMissions());
    setUserInterests(['縁結び', '商売繁盛']);
    setActiveTab('home');
  };

  const handleNavigateWithShrine = (tab: string, shrineId?: string) => {
    if (shrineId) {
      setPreselectedShrineId(shrineId);
    } else {
      setPreselectedShrineId(undefined);
    }
    setActiveTab(tab);
  };

  const handleInterestChange = (interests: string[]) => {
    setUserInterests(interests);
    saveInterests(interests);
  };

  return (
    <div id="shinjunj_root_wrapper" className="min-h-screen bg-[#FDFBF7] text-[#2C2E2E] font-sans selection:bg-[#C93B2B]/20 selection:text-[#C93B2B]">
      {/* Visual background textures and Torii grid patterns */}
      <div className="absolute top-0 inset-x-0 h-64 bg-radial from-[#C93B2B]/5 to-transparent pointer-events-none" />

      {/* Top Banner Branding Header */}
      <header className="sticky top-0 bg-[#FDFBF7]/90 backdrop-blur-md border-b border-slate-150 z-40 px-4 py-3 shadow-2xs">
        <div className="max-w-md mx-auto flex items-center justify-between relative">
          <div className="flex items-center gap-2">
            <span className="text-xl">⛩️</span>
            <div>
              <h1 className="text-sm font-bold text-slate-800 tracking-wider">神巡ログ <span className="text-xs font-medium text-slate-500 font-mono">ShinJun Log</span></h1>
              <p className="text-[10px] text-[#C93B2B] font-semibold tracking-widest leading-none mt-0.5">神社参拝・神話・つながり記録</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                handleNavigateWithShrine('devdocs');
                setIsMenuOpen(false);
              }}
              className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                activeTab === 'devdocs'
                  ? 'bg-slate-900 border-slate-900 text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Code className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">仕様書</span>
            </button>

            {/* Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className={`p-1.5 rounded-lg border text-xs font-semibold flex items-center justify-center transition-all cursor-pointer ${
                isMenuOpen
                  ? 'bg-[#C93B2B] border-[#C93B2B] text-white'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
              }`}
              aria-label="メニュー"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Dropdown Menu */}
          <AnimatePresence>
            {isMenuOpen && (
              <>
                {/* Backdrop to close menu on click outside */}
                <div 
                  className="fixed inset-0 z-40" 
                  onClick={() => setIsMenuOpen(false)} 
                />
                
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 top-12 w-48 bg-[#FDFBF7] border border-slate-200 rounded-xl shadow-lg py-1.5 z-50 overflow-hidden"
                >
                  <button
                    onClick={() => {
                      handleNavigateWithShrine('mypage');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                      activeTab === 'mypage'
                        ? 'bg-[#C93B2B]/10 text-[#C93B2B]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>マイページ</span>
                  </button>

                  <button
                    onClick={() => {
                      handleNavigateWithShrine('settings');
                      setIsMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-xs font-semibold flex items-center gap-2.5 transition-colors cursor-pointer ${
                      activeTab === 'settings'
                        ? 'bg-[#C93B2B]/10 text-[#C93B2B]'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Sliders className="w-4 h-4" />
                    <span>設定</span>
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </header>

      {/* Main app container formatted like a premium smartphone viewport, centered */}
      <main className="max-w-md mx-auto px-4 pt-5 min-h-[calc(100vh-120px)] flex flex-col justify-start relative z-10">
        
        {/* Unlocked Badge Alert notification banner */}
        <AnimatePresence>
          {completedNotification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="mb-4 bg-amber-500 text-slate-950 p-4 rounded-2xl shadow-lg border border-amber-400 flex items-center gap-3 z-50 relative"
            >
              <div className="w-8 h-8 rounded-full bg-slate-950 text-amber-400 flex items-center justify-center text-sm font-bold flex-shrink-0 animate-bounce">
                🏆
              </div>
              <p className="text-xs font-bold flex-1 leading-tight">{completedNotification}</p>
              <button
                onClick={() => setCompletedNotification(null)}
                className="text-slate-900 font-bold hover:text-slate-950 text-xs px-2"
              >
                閉じる
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Displaying selected view */}
        <div className="flex-1">
          {activeTab === 'home' && (
            <HomeView
              logs={logs}
              missions={missions}
              onNavigateTo={handleNavigateWithShrine}
              userInterests={userInterests}
              onChangeInterests={handleInterestChange}
            />
          )}

          {activeTab === 'map' && (
            <MapView
              logs={logs}
              onNavigateTo={handleNavigateWithShrine}
              focusedShrineId={preselectedShrineId}
            />
          )}

          {activeTab === 'record' && (
            <RecordView
              onAddLog={handleAddLog}
              onNavigateTo={handleNavigateWithShrine}
              preselectedShrineId={preselectedShrineId}
            />
          )}

          {activeTab === 'encyclopedia' && (
            <EncyclopediaView
              logs={logs}
              onNavigateTo={handleNavigateWithShrine}
            />
          )}

          {activeTab === 'mypage' && (
            <MyPageView
              logs={logs}
              missions={missions}
              onDeleteLog={handleDeleteLog}
              onClearAll={handleClearAll}
            />
          )}

          {activeTab === 'chat' && (
            <ChatView
              onNavigateTo={handleNavigateWithShrine}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              onProfileUpdate={() => setSettingsTrigger(p => p + 1)}
              onGuidesUpdate={() => setSettingsTrigger(p => p + 1)}
            />
          )}

          {activeTab === 'devdocs' && (
            <DevDocsView />
          )}
        </div>
      </main>

      {/* Floating Bottom Nav bar styled like native mobile tabs */}
      <nav id="shinjunj_bottom_navbar" className="fixed bottom-0 inset-x-0 bg-[#FDFBF7]/95 backdrop-blur-md border-t border-slate-150 py-2.5 px-4 z-40 shadow-md">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <button
            onClick={() => handleNavigateWithShrine('home')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-colors ${
              activeTab === 'home' ? 'text-[#C93B2B]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Home className="w-5 h-5" />
            <span className="text-[10px] font-semibold leading-none">ホーム</span>
          </button>

          <button
            onClick={() => handleNavigateWithShrine('map')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-colors ${
              activeTab === 'map' ? 'text-[#C93B2B]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <Map className="w-5 h-5" />
            <span className="text-[10px] font-semibold leading-none">地図</span>
          </button>

          {/* Centered highlighted primary Action Button */}
          <div className="flex-1 flex justify-center -mt-6">
            <button
              onClick={() => handleNavigateWithShrine('record')}
              className="w-13 h-13 rounded-full bg-[#C93B2B] hover:bg-[#B23022] active:scale-95 text-white flex items-center justify-center shadow-lg transition-transform cursor-pointer relative border-4 border-[#FDFBF7]"
            >
              <Camera className="w-6 h-6" />
            </button>
          </div>

          <button
            onClick={() => handleNavigateWithShrine('encyclopedia')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-colors ${
              activeTab === 'encyclopedia' ? 'text-[#C93B2B]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <BookOpen className="w-5 h-5" />
            <span className="text-[10px] font-semibold leading-none">図鑑</span>
          </button>

          <button
            onClick={() => handleNavigateWithShrine('chat')}
            className={`flex flex-col items-center gap-1 flex-1 cursor-pointer transition-colors ${
              activeTab === 'chat' ? 'text-[#C93B2B]' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <MessageSquare className="w-5 h-5" />
            <span className="text-[10px] font-semibold leading-none">相談</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
