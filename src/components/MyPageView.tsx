import React, { useState } from 'react';
import { VisitLog, Mission, UserStats } from '../types';
import { calculateStats, getUserProfile } from '../lib/state';
import { Calendar, Award, Database, Trash2, MapPin, Smile, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import PageGuide from './PageGuide';
import { ImageLightbox } from './ImageLightbox';

interface MyPageViewProps {
  logs: VisitLog[];
  missions: Mission[];
  onDeleteLog: (id: string) => void;
  onClearAll: () => void;
}

export default function MyPageView({ logs, missions, onDeleteLog, onClearAll }: MyPageViewProps) {
  const [selectedLog, setSelectedLog] = useState<VisitLog | null>(null);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string } | null>(null);
  const [deleteConfirmLogId, setDeleteConfirmLogId] = useState<string | null>(null);
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);
  const stats = calculateStats(logs);
  const profile = getUserProfile();

  const completedMissions = missions.filter(m => m.isCompleted);
  const totalMissions = missions.length;

  return (
    <div id="mypage_view_container" className="flex flex-col gap-5 pb-24">
      <PageGuide
        tabKey="mypage"
        title="マイページの使い方"
        bullets={[
          "巡礼実績の確認：総参拝数や登録した御朱印、出会って図鑑に解放された神仏の総数が、ビジュアルなスタッツカードで一目で確認できます。",
          "称号コレクション：ミッション（周遊ルートや系統巡り）の達成状況を確認し、獲得した由緒ある「称号バッジ」が一覧で並びます。",
          "歴史ログ管理：登録されたすべての参拝履歴を時系列リストで表示。日付、お社の写真、気づきのメモなどを振り返ったり削除できます。"
        ]}
      />

      {/* 1. Header Profile & Overall Stats Card */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-3xl p-5 text-white flex flex-col gap-4 border border-slate-800 shadow">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-amber-400 text-slate-900 flex items-center justify-center font-extrabold text-xl shadow">
            ⛩️
          </div>
          <div>
            <h2 className="text-sm font-bold text-amber-300">{profile.name}</h2>
            <p className="text-xs text-slate-350">目標参拝: {profile.targetVisits}社 / 地域: {profile.favRegion}</p>
          </div>
        </div>

        {/* Bento Grid Stats */}
        <div className="grid grid-cols-3 gap-2 bg-white/5 p-3 rounded-2xl border border-white/10 text-center">
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">総参拝数</p>
            <p className="text-lg font-extrabold text-amber-300">{stats.totalVisits}</p>
          </div>
          <div className="border-x border-white/10">
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">御朱印</p>
            <p className="text-lg font-extrabold text-amber-300">{stats.goshuinCount}</p>
          </div>
          <div>
            <p className="text-[10px] text-slate-400 uppercase tracking-wider">出会った神様</p>
            <p className="text-lg font-extrabold text-amber-300">{stats.unlockedDeityCount}</p>
          </div>
        </div>
      </div>

      {/* 2. Lineage Completion Progression Rates */}
      <div className="bg-white rounded-2xl p-4 border border-slate-150 flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">系列別コンプリート率</h3>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(stats.lineageProgress).map(([lineage, progress]) => {
            const pct = progress.total > 0 ? (progress.visited / progress.total) * 100 : 0;
            return (
              <div key={lineage} className="p-2.5 bg-slate-50 border border-slate-100 rounded-xl">
                <div className="flex justify-between items-center text-[10px] font-bold text-slate-700">
                  <span>{lineage}</span>
                  <span className="text-[#C93B2B]">{progress.visited}/{progress.total}</span>
                </div>
                <div className="mt-1.5 h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div className="h-full bg-[#C93B2B] transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Badges Gallery */}
      <div className="bg-white rounded-2xl p-4 border border-slate-150 flex flex-col gap-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">獲得バッジ・称号</h3>
          <span className="text-[10px] text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full font-bold">
            {completedMissions.length} / {totalMissions} 解放
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {missions.map(mission => {
            const unlocked = mission.isCompleted;
            return (
              <div
                key={mission.id}
                className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center gap-1 min-h-20 transition-all ${
                  unlocked
                    ? 'bg-amber-50/50 border-amber-200 text-slate-800'
                    : 'bg-slate-50 border-slate-200 text-slate-400 opacity-60'
                }`}
              >
                <div className={`p-2 rounded-full ${unlocked ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-400'}`}>
                  <Award className="w-4 h-4" />
                </div>
                <span className="text-[9px] font-bold leading-tight line-clamp-1">{mission.badgeName}</span>
                <span className="text-[8px] text-slate-400 scale-90">{unlocked ? '称号獲得' : '未達成'}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Full Visit History Log Timeline */}
      <div id="full_history_section" className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">全参拝履歴・タイムライン</h3>
        {logs.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 text-center border border-slate-150">
            <p className="text-xs text-slate-400">参拝の歴史はここから始まります。</p>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            {[...logs]
              .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
              .map(log => (
                <div
                  key={log.id}
                  onClick={() => setSelectedLog(log)}
                  className="bg-white p-3 rounded-xl border border-slate-100 hover:border-[#C93B2B] transition-all flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-lg overflow-hidden bg-slate-50 border border-slate-100 flex-shrink-0">
                      <img
                        src={log.photoUrl}
                        alt={log.shrineName}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900">{log.shrineName}</h4>
                      <p className="text-[9px] text-slate-400 mt-0.5">{log.date} 参拝</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      #{log.emotionalTags[0] || '参拝'}
                    </span>
                    {deleteConfirmLogId === log.id ? (
                      <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg p-1 animate-pulse">
                        <span className="text-[9px] text-red-600 font-bold px-1">削除？</span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteLog(log.id);
                            setDeleteConfirmLogId(null);
                          }}
                          className="bg-red-500 hover:bg-red-600 text-white font-bold text-[8px] px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                        >
                          はい
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteConfirmLogId(null);
                          }}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[8px] px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                        >
                          いいえ
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeleteConfirmLogId(log.id);
                        }}
                        className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* 5. Clear Database button */}
      {logs.length > 0 && (
        <div className="mt-4">
          {showClearConfirm ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center flex flex-col gap-3 animate-fade-in">
              <p className="text-[11px] font-bold text-red-700">本当にすべての参拝ログデータを消去し、リセットしますか？この操作は戻せません。</p>
              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => {
                    onClearAll();
                    setShowClearConfirm(false);
                  }}
                  className="bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] px-4 py-2 rounded-xl transition-colors cursor-pointer uppercase tracking-wider"
                >
                  はい、すべてリセットする
                </button>
                <button
                  onClick={() => setShowClearConfirm(false)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-[10px] px-4 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  キャンセル
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="w-full py-2 bg-slate-50 hover:bg-red-50 border border-slate-200 hover:border-red-200 text-slate-400 hover:text-red-500 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer"
            >
              全データを消去・初期状態にリセット
            </button>
          )}
        </div>
      )}

      {/* ================= VISIT DETAIL MODAL POPUP ================= */}
      <AnimatePresence>
        {selectedLog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedLog(null)}
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-[#FDFBF7] rounded-3xl max-w-sm w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col text-slate-800"
              onClick={(e) => e.stopPropagation()}
            >
              {selectedLog.photoUrl.startsWith('data:image') ? (
                <div className="relative p-5 bg-[#FAF7F0] border-b border-amber-100 flex flex-col items-center gap-3">
                  <button
                    onClick={() => setSelectedLog(null)}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 hover:bg-black/60 text-white flex items-center justify-center text-xs font-bold cursor-pointer z-10 animate-fade-in"
                  >
                    ✕
                  </button>
                  <div 
                    onClick={() => setLightboxImage({ src: selectedLog.photoUrl, title: selectedLog.shrineName })}
                    title="画像をタップして拡大"
                    className="relative w-48 h-48 bg-[#fbf9f3] rounded-2xl border border-amber-200/60 shadow-md p-3 flex items-center justify-center overflow-hidden cursor-zoom-in group hover:brightness-95 hover:border-amber-400 hover:shadow-lg transition-all"
                  >
                    <img
                      src={selectedLog.photoUrl}
                      alt={selectedLog.shrineName}
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-amber-900/5 transition-all flex items-center justify-center">
                      <span className="text-[9px] text-white bg-[#C93B2B] px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-all font-bold tracking-wider shadow-md">
                        タップして拡大 🔍
                      </span>
                    </div>
                    <div className="absolute bottom-1.5 right-1.5 bg-[#C93B2B] text-white font-bold text-[7px] px-1 py-0.5 rounded-sm opacity-90 tracking-wide group-hover:opacity-0 transition-opacity">
                      御朱印・スタンプ
                    </div>
                  </div>
                  <div className="bg-[#C93B2B] text-white text-xs font-bold px-4 py-1 rounded-full shadow-sm">
                    {selectedLog.shrineName}
                  </div>
                </div>
              ) : (
                <div 
                  onClick={() => setLightboxImage({ src: selectedLog.photoUrl, title: selectedLog.shrineName })}
                  title="画像をタップして拡大"
                  className="relative aspect-video w-full cursor-zoom-in group overflow-hidden"
                >
                  <img
                    src={selectedLog.photoUrl}
                    alt={selectedLog.shrineName}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all flex items-center justify-center">
                    <span className="text-[10px] text-white bg-black/75 px-3 py-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all font-bold tracking-wider shadow-md">
                      タップして拡大 🔍
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedLog(null);
                    }}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 hover:bg-black/75 text-white flex items-center justify-center text-xs font-bold cursor-pointer z-10"
                  >
                    ✕
                  </button>
                  <div className="absolute bottom-2 left-3 bg-[#C93B2B] text-white text-[9px] font-bold px-2.5 py-0.5 rounded-sm z-10 group-hover:opacity-0 transition-opacity">
                    {selectedLog.shrineName}
                  </div>
                </div>
              )}

              <div className="p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#C93B2B]" />
                    {selectedLog.date}
                  </span>
                  <span className="bg-amber-50 text-amber-800 font-semibold px-2.5 py-0.5 rounded border border-amber-200">
                    御朱印拝受済
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">参拝時の感情</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedLog.emotionalTags.map((tag, idx) => (
                      <span key={idx} className="text-xs bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-lg border border-slate-200">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-1 mt-1">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold">私の参拝記・メモ</span>
                  <p className="text-xs leading-relaxed text-slate-700 bg-white p-3 rounded-xl border border-slate-100 italic">
                    {selectedLog.memo || '（参拝記の記載はありません。ただ静かに祈りを捧げました。）'}
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reusable Image Zoom Lightbox Overlay */}
      <AnimatePresence>
        {lightboxImage && (
          <ImageLightbox
            isOpen={!!lightboxImage}
            src={lightboxImage.src}
            alt={lightboxImage.title}
            title={lightboxImage.title}
            onClose={() => setLightboxImage(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
