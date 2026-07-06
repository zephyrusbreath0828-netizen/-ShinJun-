import React, { useState, useEffect } from 'react';
import {
  getUserProfile,
  saveUserProfile,
  getGuidesDisabled,
  saveGuidesDisabled,
  UserProfile,
  GuidesDisabled
} from '../lib/state';
import { User, Check, RotateCcw, Sliders, MapPin, Eye, EyeOff, Award, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface SettingsViewProps {
  onProfileUpdate?: () => void;
  onGuidesUpdate?: () => void;
}

export default function SettingsView({ onProfileUpdate, onGuidesUpdate }: SettingsViewProps) {
  const [profile, setProfile] = useState<UserProfile>({
    name: '神巡 参拝者',
    targetVisits: 10,
    favRegion: '全国'
  });

  const [guides, setGuides] = useState<GuidesDisabled>({
    home: false,
    map: false,
    record: false,
    chat: false,
    encyclopedia: false,
    mypage: false,
    settings: false
  });

  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load from local storage on mount
  useEffect(() => {
    setProfile(getUserProfile());
    setGuides(getGuidesDisabled());
  }, []);

  const handleProfileChange = (key: keyof UserProfile, value: any) => {
    const updated = { ...profile, [key]: value };
    setProfile(updated);
    saveUserProfile(updated);
    if (onProfileUpdate) onProfileUpdate();
    triggerSaveSuccess();
  };

  const handleGuideToggle = (key: keyof GuidesDisabled) => {
    const updated = { ...guides, [key]: !guides[key] };
    setGuides(updated);
    saveGuidesDisabled(updated);
    if (onGuidesUpdate) onGuidesUpdate();
    triggerSaveSuccess();
  };

  const handleResetGuides = () => {
    const reset: GuidesDisabled = {
      home: false,
      map: false,
      record: false,
      chat: false,
      encyclopedia: false,
      mypage: false,
      settings: false
    };
    setGuides(reset);
    saveGuidesDisabled(reset);
    if (onGuidesUpdate) onGuidesUpdate();
    triggerSaveSuccess();
    alert('すべての画面の説明ガイドを再表示するように設定しました。');
  };

  const triggerSaveSuccess = () => {
    setSaveSuccess(true);
    const timer = setTimeout(() => setSaveSuccess(false), 2000);
    return () => clearTimeout(timer);
  };

  const regionPresets = ['全国', '関東', '関西', '東海', '中四国・九州'];

  return (
    <div id="settings_view_container" className="space-y-6 pb-20">
      
      {/* Settings Title banner */}
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 rounded-full bg-[#C93B2B]/10 flex items-center justify-center text-[#C93B2B]">
          <Sliders className="w-4 h-4" />
        </div>
        <div>
          <h2 className="text-sm font-extrabold text-slate-800 tracking-wider">環境設定・プロフィール</h2>
          <p className="text-[10px] text-slate-500">アカウントの設定とアプリのガイド表示設定</p>
        </div>
      </div>

      {/* Account Profile Card */}
      <div className="bg-white border border-slate-150 rounded-2xl p-5 shadow-xs space-y-4">
        <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5 border-b border-slate-100 pb-2">
          <User className="w-4 h-4 text-[#C93B2B]" />
          <span>アカウント設定 (参拝者プロフィール)</span>
        </h3>

        {/* Name input */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-slate-600 block">参拝者のお名前（ニックネーム）</label>
          <input
            type="text"
            value={profile.name}
            onChange={(e) => handleProfileChange('name', e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 focus:border-[#C93B2B] focus:ring-1 focus:ring-[#C93B2B]/10 rounded-xl px-3 py-2 text-xs outline-none font-medium text-slate-850"
            placeholder="参拝者のお名前を入力してください"
          />
        </div>

        {/* Target visits */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-600 block">年間参拝目標数</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="1000"
                value={profile.targetVisits}
                onChange={(e) => handleProfileChange('targetVisits', parseInt(e.target.value) || 10)}
                className="w-full bg-slate-50 border border-slate-200 focus:border-[#C93B2B] rounded-xl px-3 py-2 text-xs outline-none font-bold text-slate-800"
              />
              <span className="text-xs text-slate-500 font-bold whitespace-nowrap">社</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-600 block">お気に入り・重点地域</label>
            <select
              value={profile.favRegion}
              onChange={(e) => handleProfileChange('favRegion', e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 focus:border-[#C93B2B] rounded-xl px-2 py-2 text-xs outline-none font-bold text-slate-800"
            >
              {regionPresets.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Guide Displays Card */}
      <div className="bg-white border border-slate-150 rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <h3 className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[#C93B2B]" />
            <span>各画面の使い方・ガイド表示設定</span>
          </h3>
          <button
            onClick={handleResetGuides}
            className="text-[9px] font-bold text-[#C93B2B] bg-[#C93B2B]/5 hover:bg-[#C93B2B]/10 px-2 py-1 rounded-lg border border-[#C93B2B]/10 transition-all flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-2.5 h-2.5" />
            <span>一括再表示</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-500 leading-tight">
          チェックを外すと、各ページを表示した際にその画面の上部に「使い方ガイド」が自動で表示されるようになります。表示をOFFにしたい場合はチェックをONにしてください。
        </p>

        <div className="space-y-2.5 pt-2">
          {[
            { key: 'home', label: '「ホーム」画面の使い方説明' },
            { key: 'map', label: '「地図・周遊ルート」画面の使い方説明' },
            { key: 'record', label: '「参拝記録」画面の使い方説明' },
            { key: 'chat', label: '「神巡コンシェルジュ（相談）」画面の使い方説明' },
            { key: 'encyclopedia', label: '「神社・神話図鑑」画面の使い方説明' },
            { key: 'mypage', label: '「マイページ（実績）」画面の使い方説明' }
          ].map((item) => {
            const isGuideDisabled = guides[item.key as keyof GuidesDisabled];
            return (
              <div
                key={item.key}
                onClick={() => handleGuideToggle(item.key as keyof GuidesDisabled)}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded flex items-center justify-center border text-white transition-all ${
                    isGuideDisabled ? 'bg-slate-700 border-slate-700' : 'border-slate-300 bg-white'
                  }`}>
                    {isGuideDisabled && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                  <span className="text-xs font-semibold text-slate-700">{item.label}</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  isGuideDisabled ? 'bg-slate-100 text-slate-500' : 'bg-[#C93B2B]/5 text-[#C93B2B]'
                }`}>
                  {isGuideDisabled ? '非表示' : '表示中'}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Floating Save confirmation Toast */}
      {saveSuccess && (
        <div className="fixed bottom-18 left-1/2 transform -translate-x-1/2 bg-slate-900 text-white text-[11px] font-bold px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 z-50 animate-bounce">
          <Check className="w-3.5 h-3.5 text-emerald-400" />
          <span>設定を保存しました</span>
        </div>
      )}

      {/* Shinjunj Branding signature */}
      <div className="text-center pt-4 opacity-40">
        <p className="text-[9px] font-mono font-bold tracking-widest text-slate-600">SHINJUN LOG PLATFORM v1.4.0</p>
        <p className="text-[8px] text-slate-500 mt-1">© 2026 Shinjunj Logs - Crafted for Sacred Journeys</p>
      </div>

    </div>
  );
}
