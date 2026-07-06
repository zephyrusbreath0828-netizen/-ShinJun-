import React, { useState } from 'react';
import { SHRINES, THEME_ROUTES } from '../data/shrines';
import { VisitLog, Mission, Shrine } from '../types';
import { getAllShrines } from '../lib/state';
import { MapPin, Compass, ArrowRight, Award, Flame, Star, Heart, Target, Sparkles, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import PageGuide from './PageGuide';

interface HomeViewProps {
  logs: VisitLog[];
  missions: Mission[];
  onNavigateTo: (view: string, shrineId?: string) => void;
  userInterests: string[];
  onChangeInterests: (interests: string[]) => void;
}

const ALL_INTERESTS = [
  { id: '縁結び', label: '縁結び・良縁', icon: Heart, color: 'text-rose-500 bg-rose-50' },
  { id: '商売繁盛', label: '金運・商売繁盛', icon: Flame, color: 'text-amber-500 bg-amber-50' },
  { id: '厄除開運', label: '厄除け・魔除け', icon: ShieldIcon, color: 'text-indigo-500 bg-indigo-50' },
  { id: '学業成就', label: '学問・合格祈願', icon: Star, color: 'text-cyan-500 bg-cyan-50' },
  { id: '勝負運', label: '勝負運・出世', icon: Target, color: 'text-red-500 bg-red-50' }
];

// Fallback icon for shield
function ShieldIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 13c0 5-3.5 7.5-7.66 9.7a1 1 0 0 1-.68 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 .76-.97l8-2a1 1 0 0 1 .48 0l8 2A1 1 0 0 1 20 6z" />
    </svg>
  );
}

export default function HomeView({ logs, missions, onNavigateTo, userInterests, onChangeInterests }: HomeViewProps) {
  const [showInterestSelector, setShowInterestSelector] = useState(false);

  // Recommendation logic:
  // 1. Filter shrines not visited yet
  // 2. Score them based on matches with userInterests
  // 3. Pick the highest score, fallback to standard shrine
  const getRecommendation = (): Shrine => {
    const allShrines = getAllShrines();
    const visitedIds = new Set(logs.map(l => l.shrineId));
    const unvisited = allShrines.filter(s => !visitedIds.has(s.id));
    const candidates = unvisited.length > 0 ? unvisited : allShrines;

    let bestShrine = candidates[0];
    let maxScore = -1;

    candidates.forEach(s => {
      let score = 0;
      s.benefits.forEach(b => {
        if (userInterests.includes(b)) {
          score += 2;
        }
      });
      // also match some keyword lineage
      if (score > maxScore) {
        maxScore = score;
        bestShrine = s;
      }
    });

    return bestShrine;
  };

  const recommendedShrine = getRecommendation();

  const toggleInterest = (interest: string) => {
    if (userInterests.includes(interest)) {
      if (userInterests.length > 1) {
        onChangeInterests(userInterests.filter(i => i !== interest));
      }
    } else {
      onChangeInterests([...userInterests, interest]);
    }
  };

  const getRecentLogs = () => {
    return [...logs].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 3);
  };

  const activeMissions = missions.filter(m => !m.isCompleted).slice(0, 2);
  const completedMissions = missions.filter(m => m.isCompleted);

  return (
    <div id="home_view_container" className="flex flex-col gap-6 pb-24">
      {/* Home Page Guide */}
      <PageGuide
        tabKey="home"
        title="ホーム画面の使い方"
        bullets={[
          "本日のおすすめ社：あなたのご利益（関心）や参拝履歴に基づいて、今日訪れるべき神社を1社自動で選定して提示します。",
          "関心（ご利益）の選択：ご利益タグを選択すると、そのご利益を持つ神社が優先的におすすめされるようになります。",
          "巡礼ミッション：特定のテーマや御祭神の系統、参拝の数に応じて自動的にミッションが進行し、称号を獲得できます。"
        ]}
      />

      {/* Welcome Hero */}
      <div className="flex justify-between items-center bg-radial from-amber-50 to-[#FDFBF7] p-5 rounded-2xl border border-amber-100 shadow-2xs">
        <div>
          <div className="flex items-center gap-1">
            <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
            <span className="text-xs font-semibold text-amber-700 tracking-wider">今日の巡礼</span>
          </div>
          <h1 className="text-xl font-bold text-slate-800 mt-1 font-sans">神巡ログへようこそ</h1>
          <p className="text-xs text-slate-500 mt-1">
            これまでに <span className="font-bold text-[#C93B2B]">{logs.length}</span> 社参拝しました。
          </p>
        </div>
        <div className="w-14 h-14 rounded-full bg-[#C93B2B]/10 border-2 border-[#C93B2B]/20 flex items-center justify-center text-[#C93B2B] font-extrabold text-lg shadow-inner">
          ⛩️
        </div>
      </div>

      {/* User Interest Preferences */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-xs font-bold text-slate-500 tracking-wider">あなたの参拝ご利益関心</h3>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {userInterests.map(i => {
                const interestObj = ALL_INTERESTS.find(ai => ai.id === i);
                return (
                  <span key={i} className="text-xs px-2.5 py-1 bg-slate-50 text-slate-700 rounded-lg font-medium border border-slate-100 flex items-center gap-1">
                    {interestObj && <interestObj.icon className="w-3 h-3 text-[#C93B2B]" />}
                    {i}
                  </span>
                );
              })}
            </div>
          </div>
          <button
            onClick={() => setShowInterestSelector(!showInterestSelector)}
            className="text-xs text-[#C93B2B] hover:text-[#B23022] font-semibold cursor-pointer"
          >
            {showInterestSelector ? '閉じる' : '設定'}
          </button>
        </div>

        {showInterestSelector && (
          <div className="mt-4 pt-4 border-t border-slate-100 flex flex-col gap-2">
            <p className="text-[11px] text-slate-400">関心を選択すると、おすすめ神社が変化します：</p>
            <div className="flex flex-wrap gap-2">
              {ALL_INTERESTS.map(item => {
                const isSelected = userInterests.includes(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => toggleInterest(item.id)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#C93B2B] text-white border-[#C93B2B]'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <item.icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* AI Counselor Banner (Zeta Style / Jinja Blend) */}
      <div className="bg-[#FAF7F2] border border-slate-150 p-4 rounded-2xl flex items-center justify-between shadow-xs">
        <div className="flex gap-3 items-start">
          <div className="w-10 h-10 rounded-xl bg-[#C93B2B] text-white flex items-center justify-center text-lg flex-shrink-0 shadow">
            ⛩️
          </div>
          <div>
            <span className="text-[9px] uppercase tracking-wider text-[#C93B2B] font-extrabold flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 animate-pulse" />
              AIご神職相談
            </span>
            <h4 className="text-xs font-extrabold text-slate-800 mt-0.5">神巡コンシェルジュの相談室</h4>
            <p className="text-[10px] text-slate-500 mt-1 leading-tight">ご利益の悩み、神様のつながり、参拝の作法をGeminiに尋ねてみましょう。</p>
          </div>
        </div>
        <button
          onClick={() => onNavigateTo('chat')}
          className="p-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow transition-colors cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" />
        </button>
      </div>

      {/* Recommended Shrine Card */}
      <div id="recommended_shrine_card" className="bg-white rounded-3xl overflow-hidden border border-slate-150 shadow-sm flex flex-col">
        <div className="relative h-44 w-full">
          <img
            src={recommendedShrine.imageUrl}
            alt={recommendedShrine.name}
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
          <div className="absolute top-3 left-3 bg-[#C93B2B] text-white text-[10px] uppercase tracking-wider font-extrabold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
            <span>💡 本日のおすすめ社</span>
          </div>
          <div className="absolute bottom-3 left-4 right-4">
            <span className="text-[10px] text-amber-200 font-bold uppercase tracking-widest">{recommendedShrine.lineage} • {recommendedShrine.region}</span>
            <h2 className="text-xl font-bold text-white mt-0.5 font-sans flex items-center gap-1.5">
              {recommendedShrine.kanjiName}
            </h2>
          </div>
        </div>
        <div className="p-5 flex flex-col gap-3">
          <p className="text-xs text-slate-600 line-clamp-2">{recommendedShrine.description}</p>
          
          <div className="flex flex-wrap gap-1.5">
            {recommendedShrine.benefits.map((benefit, idx) => (
              <span key={idx} className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-md font-semibold">
                {benefit}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2 pt-2 border-t border-slate-100">
            <button
              onClick={() => onNavigateTo('record', recommendedShrine.id)}
              className="py-2.5 bg-[#C93B2B] hover:bg-[#B23022] text-white text-xs font-semibold rounded-xl text-center shadow-xs transition-colors cursor-pointer"
            >
              参拝を記録する
            </button>
            <button
              onClick={() => onNavigateTo('map', recommendedShrine.id)}
              className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl text-center transition-colors cursor-pointer flex items-center justify-center gap-1"
            >
              <MapPin className="w-3.5 h-3.5 text-[#C93B2B]" />
              地図で確認する
            </button>
          </div>
        </div>
      </div>

      {/* Theme Tour Card - Quick Link */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl flex flex-col gap-3 border border-slate-800">
        <div>
          <span className="text-[10px] uppercase tracking-wider text-amber-300 font-bold">特集ルート</span>
          <h3 className="text-sm font-bold mt-0.5">同一の神様を巡る、ご神威・テーマ別ルート</h3>
          <p className="text-xs text-slate-400 mt-1">神々の物語やつながりをたどり、より深い知識を得る旅へ出かけましょう。</p>
        </div>
        <div className="flex flex-col gap-2 mt-1">
          {THEME_ROUTES.slice(0, 1).map(route => (
            <div key={route.id} className="p-3 bg-white/5 rounded-xl border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-amber-200">{route.title}</p>
                <p className="text-[10px] text-slate-400 mt-0.5">報酬: バッジ 「{route.badgeReward}」</p>
              </div>
              <button
                onClick={() => onNavigateTo('map', route.shrineIds[0])}
                className="p-1.5 bg-amber-400 text-slate-900 rounded-lg hover:bg-amber-300 transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Active Missions */}
      <div id="missions_section" className="flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-500 tracking-wider">ミッション進捗</h3>
          <span className="text-[10px] text-[#C93B2B] bg-red-50 px-2 py-0.5 rounded-full font-bold">達成済: {completedMissions.length}</span>
        </div>
        
        {activeMissions.length === 0 ? (
          <div className="bg-white rounded-2xl p-4 border border-dashed border-slate-200 text-center text-xs text-slate-400">
            すべてのミッションを達成しました！素晴らしい信仰心です。
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {activeMissions.map(m => {
              const progressPct = (m.currentCount / m.targetCount) * 100;
              return (
                <div key={m.id} className="bg-white p-4 rounded-xl border border-slate-100 flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      <h4 className="text-xs font-semibold text-slate-800 truncate">{m.title}</h4>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1 line-clamp-1">{m.description}</p>
                    {/* Progress Bar */}
                    <div className="mt-2 flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 transition-all duration-500" style={{ width: `${progressPct}%` }} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-600 flex-shrink-0">
                        {m.currentCount}/{m.targetCount}
                      </span>
                    </div>
                  </div>
                  <div className="text-center p-2 bg-slate-50 border border-slate-100 rounded-xl flex flex-col items-center justify-center w-16 h-16">
                    <span className="text-xs">🏆</span>
                    <span className="text-[9px] text-slate-500 font-semibold leading-tight mt-1 line-clamp-2">{m.badgeName}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Recent Visits */}
      <div id="recent_visits_section" className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-500 tracking-wider">最近の参拝ログ</h3>
        {logs.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-slate-100 flex flex-col items-center justify-center gap-2">
            <span className="text-2xl text-slate-300">📔</span>
            <p className="text-xs text-slate-400">参拝記録がまだありません。</p>
            <button
              onClick={() => onNavigateTo('record')}
              className="mt-2 px-4 py-2 bg-[#C93B2B] text-white text-xs font-semibold rounded-lg shadow-sm hover:bg-[#B23022] cursor-pointer"
            >
              最初の参拝を記録する
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {getRecentLogs().map(log => (
              <div key={log.id} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                  <img
                    src={log.photoUrl}
                    alt={log.shrineName}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-800">{log.shrineName}</h4>
                  <p className="text-[10px] text-slate-400 mt-0.5">{log.date} 参拝</p>
                  {log.memo && <p className="text-[11px] text-slate-600 mt-1 line-clamp-1 italic">"{log.memo}"</p>}
                </div>
                <div className="flex flex-wrap gap-1 max-w-24 justify-end">
                  {log.emotionalTags.map((tag, idx) => (
                    <span key={idx} className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
