import React, { useState } from 'react';
import { DEITIES, DEITY_RELATIONSHIPS, SHRINES } from '../data/shrines';
import { VisitLog, Deity } from '../types';
import { BookOpen, Network, Lock, HelpCircle, ArrowRight, Heart, Sparkles, UserCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PageGuide from './PageGuide';

interface EncyclopediaViewProps {
  logs: VisitLog[];
  onNavigateTo: (view: string, shrineId?: string) => void;
}

export default function EncyclopediaView({ logs, onNavigateTo }: EncyclopediaViewProps) {
  const [activeTab, setActiveTab] = useState<'zukan' | 'network'>('zukan');
  const [selectedDeity, setSelectedDeity] = useState<Deity | null>(null);
  
  const visitedShrineIds = new Set(logs.map(l => l.shrineId));

  // Determine if a deity is unlocked:
  // An deity is unlocked if the user has visited AT LEAST one shrine that has this deity in its mainDeityIds list
  const isDeityUnlocked = (deityId: string) => {
    // Find all shrines that house this deity
    const hostingShrineIds = SHRINES.filter(s => s.mainDeityIds.includes(deityId)).map(s => s.id);
    // Check if any of these shrines have been visited
    return hostingShrineIds.some(shrineId => visitedShrineIds.has(shrineId));
  };

  const getUnlockShrineName = (deityId: string) => {
    const hostingShrines = SHRINES.filter(s => s.mainDeityIds.includes(deityId));
    if (hostingShrines.length > 0) {
      return hostingShrines[0].kanjiName;
    }
    return '関連する神社';
  };

  // Deity relationships graph data
  const handleSelectNetworkDeity = (deityId: string) => {
    const deity = DEITIES.find(d => d.id === deityId);
    if (deity && isDeityUnlocked(deityId)) {
      setSelectedDeity(deity);
    }
  };

  return (
    <div id="encyclopedia_view_container" className="flex flex-col gap-5 pb-24">
      <PageGuide
        tabKey="encyclopedia"
        title="神社・神話図鑑の使い方"
        bullets={[
          "神様図鑑：日本神話に登場する様々な神様をカード形式で閲覧できます。参拝ログを保存することで、該当する神社に祀られている神様が図鑑に自動的に解放されます。",
          "神話相関マップ：神々の親子、夫婦、盟友といった関係性をビジュアルな家系図（相関図）で可視化し、神話のストーリーやつながりを楽しく学べます。",
          "詳細エピソード：解放された神様をタップすると、その神様が持つ御利益、神道上の尊称、神話の有名な活躍エピソードやゆかりの神社を逆引きできます。"
        ]}
      />

      {/* View Header Tabs */}
      <div className="flex flex-col gap-1">
        <h2 id="encyclopedia_title" className="text-xl font-bold text-slate-900 font-sans">神仏・御神霊図鑑</h2>
        <p className="text-xs text-slate-500 mt-0.5">参拝することでご祭神のストーリーが解放されます。</p>
      </div>

      <div className="flex bg-slate-100 p-1 rounded-xl">
        <button
          onClick={() => setActiveTab('zukan')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'zukan' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>神様図鑑</span>
        </button>
        <button
          onClick={() => setActiveTab('network')}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
            activeTab === 'network' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          <Network className="w-3.5 h-3.5" />
          <span>神様のつながり（相関図）</span>
        </button>
      </div>

      {activeTab === 'zukan' ? (
        /* ================= 1. ZUKAN VIEW ================= */
        <div className="flex flex-col gap-4">
          <div className="flex justify-between items-center bg-amber-50/50 p-3 rounded-xl border border-amber-100 text-[11px] text-slate-600">
            <span>💡 参拝ログに記録されたご祭神が自動的に解放されます</span>
            <span className="font-bold text-[#C93B2B]">
              解放数: {DEITIES.filter(d => isDeityUnlocked(d.id)).length} / {DEITIES.length}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {DEITIES.map(deity => {
              const unlocked = isDeityUnlocked(deity.id);
              return (
                <button
                  key={deity.id}
                  onClick={() => {
                    if (unlocked) setSelectedDeity(deity);
                  }}
                  disabled={!unlocked}
                  className={`p-4 rounded-2xl border text-left flex flex-col gap-2 transition-all ${
                    unlocked
                      ? 'bg-white border-slate-150 hover:border-[#C93B2B] hover:shadow-xs active:bg-slate-50 cursor-pointer'
                      : 'bg-slate-50 border-slate-200 opacity-80 cursor-not-allowed'
                  }`}
                >
                  <div className="flex justify-between items-start w-full">
                    <span className="text-[9px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded-sm font-semibold">
                      {unlocked ? deity.lineage : '？？？系'}
                    </span>
                    {unlocked ? (
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                    ) : (
                      <Lock className="w-3.5 h-3.5 text-slate-400" />
                    )}
                  </div>

                  <div className="flex flex-col mt-1">
                    <h3 className="text-sm font-bold text-slate-900 font-sans">
                      {unlocked ? deity.kanjiName : '？？？？？'}
                    </h3>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                      {unlocked ? deity.name : 'Unknown Deity'}
                    </p>
                  </div>

                  {unlocked ? (
                    <p className="text-[10px] text-slate-600 line-clamp-2 leading-relaxed mt-1">
                      {deity.title}
                    </p>
                  ) : (
                    <div className="mt-2 bg-slate-100 px-2 py-1.5 rounded-lg border border-slate-200">
                      <p className="text-[9px] text-slate-500 leading-normal flex items-start gap-1">
                        <HelpCircle className="w-3 h-3 text-[#C93B2B] flex-shrink-0 mt-0.5" />
                        <span>「{getUnlockShrineName(deity.id)}」を記録すると解放</span>
                      </p>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* ================= 2. NETWORK VIEW ================= */
        <div className="bg-white p-4 rounded-2xl border border-slate-150 flex flex-col gap-4">
          <div className="text-center p-2.5 bg-slate-50 rounded-xl border border-slate-100">
            <h3 className="text-xs font-bold text-slate-700">神話相関マップ (日本神話・関係性)</h3>
            <p className="text-[10px] text-slate-500 mt-1">
              高天原と出雲にまつわる、親子・夫婦・盟友の絆。参拝済みの神様をタップして詳細を学べます。
            </p>
          </div>

          {/* Interactive HTML/SVG Tree Container */}
          <div className="relative w-full aspect-square border border-slate-100 rounded-xl bg-slate-50 overflow-hidden p-3 flex flex-col justify-between">
            {/* 1. Izanagi/Izanami row (Parents) */}
            <div className="flex justify-around">
              {['izanagi', 'izanami'].map(id => {
                const unlocked = isDeityUnlocked(id);
                const deityObj = DEITIES.find(d => d.id === id);
                return (
                  <button
                    key={id}
                    onClick={() => handleSelectNetworkDeity(id)}
                    className={`p-2.5 rounded-lg border text-center transition-all w-24 shadow-xs ${
                      unlocked
                        ? 'bg-amber-50 border-amber-300 text-amber-900 cursor-pointer'
                        : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <p className="text-[10px] font-bold">{unlocked ? deityObj?.kanjiName : '伊邪那岐・美'}</p>
                    <p className="text-[8px] text-slate-400 mt-0.5">{id === 'izanagi' ? '父神 (国産み)' : '母神 (神産み)'}</p>
                  </button>
                );
              })}
            </div>

            {/* Connecting arrows representation in text/HTML blocks for simplicity and clean responsiveness */}
            <div className="text-center text-[10px] text-slate-400 font-bold">⬇️ 生誕と誓約 (生み出された神々) ⬇️</div>

            {/* 2. Amaterasu/Susanoo/Ichikishimahime row */}
            <div className="flex justify-between gap-1">
              {['amaterasu', 'ichikishimahime', 'susanoo'].map(id => {
                const unlocked = isDeityUnlocked(id);
                const deityObj = DEITIES.find(d => d.id === id);
                return (
                  <button
                    key={id}
                    onClick={() => handleSelectNetworkDeity(id)}
                    className={`p-2 rounded-lg border text-center transition-all w-24 shadow-xs ${
                      unlocked
                        ? 'bg-red-50 border-[#C93B2B]/40 text-slate-900 cursor-pointer'
                        : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <p className="text-[10px] font-bold">{unlocked ? deityObj?.kanjiName : '？？？'}</p>
                    <p className="text-[8px] text-slate-400 mt-0.5">
                      {id === 'amaterasu' ? '天照大御神' : id === 'susanoo' ? '須佐之男命' : '市杵島姫命'}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="text-center text-[10px] text-slate-400 font-bold">⬇️ 出雲と国づくり ⬇️</div>

            {/* 3. Okuninushi / Sukunabikona / Ukanomitama */}
            <div className="flex justify-around">
              {['okuninushi', 'sukunabikona', 'ukanomitama'].map(id => {
                const unlocked = isDeityUnlocked(id);
                const deityObj = DEITIES.find(d => d.id === id);
                return (
                  <button
                    key={id}
                    onClick={() => handleSelectNetworkDeity(id)}
                    className={`p-2.5 rounded-lg border text-center transition-all w-24 shadow-xs ${
                      unlocked
                        ? 'bg-teal-50 border-teal-300 text-teal-900 cursor-pointer'
                        : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <p className="text-[10px] font-bold">{unlocked ? deityObj?.kanjiName : '？？？'}</p>
                    <p className="text-[8px] text-slate-400 mt-0.5">
                      {id === 'okuninushi' ? '大国主 (縁結び)' : id === 'sukunabikona' ? '少彦名 (医薬)' : '宇迦之御魂 (稲荷)'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ================= STORY / POPUP DETAIL SHEET ================= */}
      <AnimatePresence>
        {selectedDeity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-end justify-center p-4"
            onClick={() => setSelectedDeity(null)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="bg-[#FDFBF7] rounded-t-3xl max-w-md w-full max-h-[85vh] overflow-y-auto p-6 flex flex-col gap-4 text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] bg-[#C93B2B] text-white px-2.5 py-0.5 rounded-sm font-bold uppercase tracking-widest">
                    {selectedDeity.lineage}
                  </span>
                  <h3 className="text-xl font-bold font-sans text-slate-900 mt-1.5">{selectedDeity.kanjiName}</h3>
                  <p className="text-xs text-slate-400 font-mono">{selectedDeity.name}</p>
                </div>
                <button
                  onClick={() => setSelectedDeity(null)}
                  className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-sm cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {/* Title & Mythology story */}
              <div className="bg-amber-50/50 p-3.5 rounded-xl border border-amber-100">
                <p className="text-xs font-semibold text-[#C93B2B] flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{selectedDeity.title}</span>
                </p>
              </div>

              <div className="flex flex-col gap-1">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">御神徳・ご利益</h4>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {selectedDeity.benefits.map((benefit, idx) => (
                    <span key={idx} className="text-xs bg-white border border-slate-200 text-slate-700 px-3 py-1 rounded-md font-medium">
                      {benefit}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 mt-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">神話エピソード</h4>
                <p className="text-xs leading-relaxed text-slate-700 text-justify bg-white p-3 rounded-xl border border-slate-100">
                  {selectedDeity.story}
                </p>
              </div>

              <div className="flex flex-col gap-2 mt-2">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest">この神様を祀る神社</h4>
                <div className="flex flex-col gap-1.5">
                  {selectedDeity.relatedShrineIds.map(shrineId => {
                    const shrine = SHRINES.find(s => s.id === shrineId);
                    if (!shrine) return null;
                    return (
                      <button
                        key={shrineId}
                        onClick={() => {
                          setSelectedDeity(null);
                          onNavigateTo('map', shrineId);
                        }}
                        className="flex justify-between items-center p-2.5 bg-white rounded-xl border border-slate-150 hover:bg-slate-50 text-left transition-colors cursor-pointer"
                      >
                        <div>
                          <p className="text-xs font-bold text-slate-900">{shrine.kanjiName}</p>
                          <p className="text-[10px] text-slate-400">{shrine.region}</p>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#C93B2B]" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
