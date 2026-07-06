import React, { useState, useEffect } from 'react';
import { getGuidesDisabled, setGuideDisabled } from '../lib/state';
import { HelpCircle, X, Check, Sparkles, BookOpen, MapPin, Camera, MessageSquare, Award, Sliders } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface PageGuideProps {
  tabKey: 'home' | 'map' | 'record' | 'chat' | 'encyclopedia' | 'mypage' | 'settings';
  title: string;
  bullets: string[];
}

export default function PageGuide({ tabKey, title, bullets }: PageGuideProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  useEffect(() => {
    // Check if guide is permanently disabled
    const disabledState = getGuidesDisabled();
    if (!disabledState[tabKey]) {
      setIsVisible(true);
    } else {
      setIsVisible(false);
    }
  }, [tabKey]);

  const handleClose = () => {
    if (dontShowAgain) {
      setGuideDisabled(tabKey, true);
    }
    setIsVisible(false);
  };

  if (!isVisible) return null;

  // Select appropriate icon
  const getTabIcon = () => {
    switch (tabKey) {
      case 'home':
        return <Sparkles className="w-5 h-5 text-[#C93B2B]" />;
      case 'map':
        return <MapPin className="w-5 h-5 text-[#C93B2B]" />;
      case 'record':
        return <Camera className="w-5 h-5 text-[#C93B2B]" />;
      case 'chat':
        return <MessageSquare className="w-5 h-5 text-[#C93B2B]" />;
      case 'encyclopedia':
        return <BookOpen className="w-5 h-5 text-[#C93B2B]" />;
      case 'mypage':
        return <Award className="w-5 h-5 text-[#C93B2B]" />;
      case 'settings':
        return <Sliders className="w-5 h-5 text-[#C93B2B]" />;
      default:
        return <HelpCircle className="w-5 h-5 text-[#C93B2B]" />;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      id={`page_guide_${tabKey}`}
      className="bg-[#FAF7F2] border-2 border-[#C93B2B]/20 rounded-2xl p-4 shadow-sm mb-5 relative overflow-hidden"
    >
      {/* Background Torii style visual emblem */}
      <div className="absolute right-0 bottom-0 opacity-[0.03] pointer-events-none translate-x-4 translate-y-4">
        <span className="text-8xl select-none">⛩️</span>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#C93B2B]/10 pb-2 mb-2.5">
        <div className="flex items-center gap-2">
          {getTabIcon()}
          <span className="text-[11px] font-extrabold text-slate-800 tracking-wider">
            {title}
          </span>
        </div>
        <button
          onClick={handleClose}
          className="p-1 rounded-lg hover:bg-[#C93B2B]/5 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          title="閉じる"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Explanation bullets */}
      <div className="space-y-1.5 mb-3.5">
        {bullets.map((bullet, idx) => (
          <div key={idx} className="flex items-start gap-1.5 text-[10px] text-slate-600 leading-relaxed font-medium">
            <span className="text-[#C93B2B] font-bold mt-0.5">•</span>
            <span>{bullet}</span>
          </div>
        ))}
      </div>

      {/* Footer controls */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={dontShowAgain}
            onChange={(e) => setDontShowAgain(e.target.checked)}
            className="w-3.5 h-3.5 text-[#C93B2B] focus:ring-[#C93B2B]/20 border-slate-300 rounded cursor-pointer"
          />
          <span className="text-[10px] font-bold text-slate-500 hover:text-slate-700">
            今後は表示しない
          </span>
        </label>

        <button
          onClick={handleClose}
          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold rounded-lg shadow-3xs cursor-pointer transition-colors"
        >
          理解しました
        </button>
      </div>
    </motion.div>
  );
}
