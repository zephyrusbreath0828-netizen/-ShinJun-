import React, { useState, useEffect } from 'react';
import { SHRINES } from '../data/shrines';
import { VisitLog, Shrine } from '../types';
import { Calendar, Camera, Hash, Check, Trash2, Search, Plus, MapPin, Loader2, AlertCircle, X, Compass, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { addCustomShrine, getAllShrines } from '../lib/state';
import { APIProvider, useMapsLibrary } from '@vis.gl/react-google-maps';
import { searchLocalShrinesWithPriority } from '../lib/searchUtils';
import PageGuide from './PageGuide';
import { drawFallbackGoshuin } from '../lib/goshuinGenerator';
import { ImageLightbox } from './ImageLightbox';

interface RecordViewProps {
  onAddLog: (log: Omit<VisitLog, 'id' | 'createdAt'>) => void;
  onNavigateTo: (view: string) => void;
  preselectedShrineId?: string;
}

const PRESET_PHOTOS = [
  {
    id: 'goshuin_1',
    name: '御朱印 (通常金箔)',
    url: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?q=80&w=300&auto=format&fit=crop'
  },
  {
    id: 'goshuin_2',
    name: '御朱印 (限定絵画)',
    url: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=300&auto=format&fit=crop'
  },
  {
    id: 'shrine_torii',
    name: '朱塗りの鳥居',
    url: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=300&auto=format&fit=crop'
  },
  {
    id: 'shrine_nature',
    name: '新緑の参道',
    url: 'https://images.unsplash.com/photo-1610366398516-43bf68600122?q=80&w=300&auto=format&fit=crop'
  }
];

const EMOTIONAL_TAGS = [
  { id: 'quiet', label: '静寂', color: 'bg-teal-50 text-teal-800 border-teal-200' },
  { id: 'sacred', label: '神聖', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  { id: 'healing', label: '癒やし', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  { id: 'grand', label: '荘厳', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  { id: 'energetic', label: '活気', color: 'bg-orange-50 text-orange-800 border-orange-200' },
  { id: 'refreshing', label: '爽快', color: 'bg-sky-50 text-sky-800 border-sky-200' }
];

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

// Embedded logic to execute dynamic shrine discovery inside RecordView
function DynamicShrineSearchModal({
  onSelectShrine,
  onClose
}: {
  onSelectShrine: (shrine: Shrine) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Shrine[]>([]);
  const [isSuggestion, setIsSuggestion] = useState<boolean>(false);
  const [status, setStatus] = useState<'idle' | 'searching' | 'success' | 'no_results' | 'error'>('idle');
  const [isGoogleSearchActive, setIsGoogleSearchActive] = useState<boolean>(false);
  const [isGoogleSearching, setIsGoogleSearching] = useState<boolean>(false);

  const placesLib = useMapsLibrary('places');

  const searchLocalShrines = (q: string): { matches: Shrine[]; isSuggestion: boolean } => {
    const allShrines = getAllShrines();
    return searchLocalShrinesWithPriority(q, allShrines);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const queryStr = query.trim();
    if (!queryStr) return;

    setStatus('searching');
    setIsGoogleSearchActive(false);

    // 1. Get local database matches with priorities
    const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(queryStr);

    if (localMatches.length > 0) {
      setResults(localMatches);
      setIsSuggestion(localIsSuggestion);
      setStatus('success');
    } else {
      setResults([]);
      setIsSuggestion(false);
      setStatus('no_results');
    }
  };

  const handleGoogleSearch = async () => {
    const queryStr = query.trim();
    if (!queryStr) return;

    setIsGoogleSearching(true);

    if (placesLib && placesLib.Place) {
      try {
        const hasShrineKeyword = /神社|宮|神宮|大社|東照宮|社|庵|天神|稲荷|八幡|弁財天|明神|お社|お稲荷/.test(queryStr);
        const queryText = hasShrineKeyword ? queryStr : `${queryStr} 神社`;

        const response = await placesLib.Place.searchByText({
          textQuery: queryText,
          fields: ['id', 'displayName', 'formattedAddress', 'location'],
          maxResultCount: 20
        });

        const resultsList = response.places || [];
        const apiShrines: Shrine[] = resultsList
          .filter(place => {
            const name = place.displayName || '';
            return /神社|宮|神宮|大社|東照宮|社|庵|天神|稲荷|八幡|弁財天|明神|お社|お稲荷/.test(name);
          })
          .map(place => {
            const name = place.displayName || '不明な神社';
            const lat = (typeof place.location?.lat === 'function' ? place.location.lat() : place.location?.lat) as number || 35.6812;
            const lng = (typeof place.location?.lng === 'function' ? place.location.lng() : place.location?.lng) as number || 139.7671;
            const address = place.formattedAddress || '';

            let region = '全国';
            if (/東京都|神奈川|千葉|埼玉|茨城|栃木|群馬/.test(address)) region = '関東';
            else if (/京都|大阪|兵庫|奈良|滋賀|和歌山/.test(address)) region = '関西';
            else if (/愛知|静岡|岐阜|三重/.test(address)) region = '東海';
            else if (/鳥取|島根|岡山|広島|山口/.test(address)) region = '中国';
            else if (/香川|徳島|愛媛|高知/.test(address)) region = '四国';

            let lineage = 'その他';
            if (name.includes('稲荷')) lineage = '稲荷系';
            else if (/神明|大神宮|伊勢/.test(name)) lineage = '伊勢系 (神明)';
            else if (/出雲|大社/.test(name)) lineage = '出雲系';
            else if (/天神|天満/.test(name)) lineage = '天神系';
            else if (name.includes('八幡')) lineage = '八幡系';
            else if (/厳島|宗像|弁財天/.test(name)) lineage = '宗像・厳島系';

            return {
              id: `place_${place.id}`,
              name: name,
              kanjiName: name,
              latitude: lat,
              longitude: lng,
              mainDeityIds: ['unknown_deity'],
              benefits: ['諸願成就'],
              history: '新全国神社検索によって記録された神社。',
              description: `${name}は、日本全国の尊い崇敬を受けるお社です。`,
              imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=300&auto=format&fit=crop',
              region,
              lineage,
              address: address.replace('日本、', '')
            };
          });

        const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(queryStr);
        const mergedResults = [...(localIsSuggestion ? [] : localMatches)];
        const allShrines = getAllShrines();

        apiShrines.forEach(apiShrine => {
          const matchedLocalShrine = allShrines.find(s => 
            s.kanjiName === apiShrine.kanjiName || 
            s.name === apiShrine.name ||
            (s.address && apiShrine.address && (
              s.address.includes(apiShrine.kanjiName) || 
              apiShrine.address.includes(s.kanjiName) || 
              s.address.replace(/\s+/g, '') === apiShrine.address.replace(/\s+/g, '')
            ))
          );

          if (matchedLocalShrine) {
            const alreadyExists = mergedResults.some(s => s.id === matchedLocalShrine.id);
            if (!alreadyExists) {
              mergedResults.push(matchedLocalShrine);
            }
          } else {
            const alreadyExists = mergedResults.some(s => s.kanjiName === apiShrine.kanjiName);
            if (!alreadyExists) {
              mergedResults.push(apiShrine);
            }
          }
        });

        if (mergedResults.length > 0) {
          setResults(mergedResults);
          setIsSuggestion(false);
          setStatus('success');
        } else {
          setResults(localMatches);
          setIsSuggestion(true);
          setStatus('success');
        }
        setIsGoogleSearchActive(true);
      } catch (err) {
        console.error('Places Search Error:', err);
        const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(queryStr);
        setResults(localMatches);
        setIsSuggestion(localIsSuggestion);
        setStatus('success');
      } finally {
        setIsGoogleSearching(false);
      }
    } else {
      // Simulation mode fallback for preview/development when Google Maps API key is not configured yet!
      try {
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network latency

        const simShrines: Shrine[] = [];
        const hasShrineKeyword = /神社|宮|神宮|大社|東照宮|社|庵|天神|稲荷|八幡|弁財天|明神|お社|お稲荷/.test(queryStr);
        const baseName = hasShrineKeyword ? queryStr.replace(/神社|宮|神宮|大社|東照宮|社|庵|天神|稲荷|八幡|弁財天|明神|お社|お稲荷/, '') : queryStr;

        if (queryStr.includes('香川') || queryStr.includes('琴平') || queryStr.includes('高松') || queryStr.includes('讃岐')) {
          simShrines.push(
            {
              id: 'sim_kagawa_1',
              name: '金刀比羅宮',
              kanjiName: '金刀比羅宮',
              latitude: 34.1848,
              longitude: 133.8129,
              mainDeityIds: ['o_mono_nushi'],
              benefits: ['商売繁盛', '交通安全', '厄除け'],
              history: '香川県琴平町に鎮座する「さぬきのこんぴらさん」として親しまれる、全国の金刀比羅神社の総本宮。',
              description: '一生に一度はこんぴら参り。長い参道階段が有名な海上守護の神様です。',
              imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=300&auto=format&fit=crop',
              region: '四国 (香川)',
              lineage: 'その他',
              address: '香川県仲多度郡琴平町892-1'
            },
            {
              id: 'sim_kagawa_2',
              name: '田村神社',
              kanjiName: '田村神社',
              latitude: 34.2965,
              longitude: 134.0371,
              mainDeityIds: ['yamashiro_no_miko'],
              benefits: ['五穀豊穣', '縁結び', '交通安全'],
              history: '香川県高松市一宮町に鎮座する、讃岐国一宮。奥殿の床下には深淵があり、龍神が棲むという伝説があります。',
              description: '讃岐一宮として崇敬される由緒正しきお社。広大な境内には多くの見どころがあります。',
              imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=300&auto=format&fit=crop',
              region: '四国 (香川)',
              lineage: 'その他',
              address: '香川県高松市一宮町286'
            },
            {
              id: 'sim_kagawa_3',
              name: '石清尾八幡宮',
              kanjiName: '石清尾八幡宮',
              latitude: 34.3392,
              longitude: 134.0354,
              mainDeityIds: ['emperor_ojin'],
              benefits: ['厄除け', '家内安全', '必勝祈願'],
              history: '香川県高松市宮脇町に鎮座する八幡宮。高松の氏神・総鎮守として深く崇敬されています。',
              description: '高松 of 氏神。秋季大祭の「大名行列」は高松の代表的な伝統行事です。',
              imageUrl: 'https://images.unsplash.com/photo-1542044896530-05d85be9b11a?q=80&w=300&auto=format&fit=crop',
              region: '四国 (香川)',
              lineage: '八幡系',
              address: '香川県高松市宮脇町一丁目30-3'
            }
          );
        } else {
          const name1 = `${baseName || '全国総本宮'}神社`;
          simShrines.push(
            {
              id: `sim_generic_1`,
              name: name1,
              kanjiName: name1,
              latitude: 35.6812 + (Math.random() - 0.5) * 0.1,
              longitude: 139.7671 + (Math.random() - 0.5) * 0.1,
              mainDeityIds: ['unknown_deity'],
              benefits: ['家内安全', '諸願成就'],
              history: '全国8万社のデータベースより検出されたお社です。',
              description: `${name1}は古くから地域の人々に守られてきた静寂に包まれたお社です。`,
              imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=300&auto=format&fit=crop',
              region: '全国',
              lineage: 'その他',
              address: `東京都千代田区（お探し中の「${queryStr}」の一社）`
            }
          );
        }

        const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(queryStr);
        const mergedResults = [...(localIsSuggestion ? [] : localMatches)];

        simShrines.forEach(apiShrine => {
          const alreadyExists = mergedResults.some(s => s.kanjiName === apiShrine.kanjiName);
          if (!alreadyExists) {
            mergedResults.push(apiShrine);
          }
        });

        setResults(mergedResults);
        setIsSuggestion(false);
        setStatus('success');
        setIsGoogleSearchActive(true);
      } catch (e) {
        console.error(e);
      } finally {
        setIsGoogleSearching(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 font-sans backdrop-blur-xs">
      <div className="bg-white rounded-2xl max-w-md w-full p-5 shadow-xl border border-slate-150 flex flex-col gap-4 max-h-[85vh]">
        <div className="flex justify-between items-center pb-2 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <Search className="w-4 h-4 text-[#C93B2B]" />
            <span>日本全国すべての神社から検索・追加</span>
          </h3>
          <button onClick={onClose} className="p-1 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition-colors cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-amber-50/70 border border-amber-100 rounded-xl p-2.5 flex items-start gap-1.5 text-[10px] text-slate-600 leading-relaxed">
          <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5 animate-pulse" />
          <div>
            <p className="font-bold text-slate-700">💡 検索の流れ</p>
            <p className="text-slate-500 mt-0.5">
              キーワードを入力して検索すると、まず高速なローカルDBから結果が表示されます。お探しの神社が見つからない場合は、検索後に表示される<b>「Googleマップでオンライン検索」</b>を押して全国8万社から見つけ出すことができます。
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            placeholder="神社名や地名（例: 戸隠神社、京都 八幡）"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 px-3 py-2 text-xs bg-[#FDFBF7] border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#C93B2B]"
            autoFocus
          />
          <button
            type="submit"
            disabled={status === 'searching'}
            className="px-4 py-2 bg-[#C93B2B] text-white text-xs font-semibold rounded-xl hover:bg-[#B23022] transition-colors disabled:bg-slate-300 cursor-pointer"
          >
            {status === 'searching' ? '検索中...' : '検索'}
          </button>
        </form>

        <div className="flex-1 overflow-y-auto min-h-48 max-h-80 flex flex-col gap-1.5 pr-1">
          {status === 'searching' && (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400 gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-[#C93B2B]" />
              <p className="text-xs">新全国神社検索のデータベースに接続中...</p>
            </div>
          )}

          {status === 'no_results' && (
            <div className="flex flex-col gap-3 py-6 px-1">
              <div className="text-center text-slate-400 flex flex-col items-center gap-2">
                <AlertCircle className="w-6 h-6 text-slate-300" />
                <p className="text-xs">ローカルにお探しの神社が見つかりませんでした。</p>
              </div>

            {!isGoogleSearchActive && (
              <div className="flex flex-col gap-1.5 w-full">
                <button
                  onClick={handleGoogleSearch}
                  disabled={isGoogleSearching}
                  className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:from-slate-300 disabled:to-slate-400 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all animate-pulse"
                >
                  {isGoogleSearching ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Google Mapsから検索中...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Googleマップでオンライン検索する</span>
                    </>
                  )}
                </button>
                {!placesLib && (
                  <p className="text-[10px] text-amber-600 text-center bg-amber-50 rounded-lg p-1 font-medium">
                    ℹ️ APIキー未設定のため、デモ用シミュレーション検索で体験できます
                  </p>
                )}
              </div>
            )}
            </div>
          )}

          {status === 'error' && (
            <div className="text-center py-12 text-red-500 flex flex-col items-center gap-2">
              <AlertCircle className="w-6 h-6" />
              <p className="text-xs">Google Maps APIのロードに失敗しました。KEYを確認してください。</p>
            </div>
          )}

          {status === 'success' && isSuggestion && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2 text-slate-700 text-[11px] leading-relaxed mb-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-800">一致する神社が見つかりませんでした</p>
                <p className="text-slate-500 mt-0.5">近い名前の神社や、主要な神社を<b>候補提示</b>しております。</p>
              </div>
            </div>
          )}

          {!isGoogleSearchActive && (
            <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3 flex flex-col gap-2 mb-2">
              <p className="text-[11px] text-slate-600 leading-relaxed">
                現在、ローカルDB（APIクォータ消費なし）から <b>{results.length}社</b> の候補を表示しています。Google Maps（全国対応）のデータベースからさらにオンライン検索しますか？
              </p>
              <button
                onClick={handleGoogleSearch}
                disabled={isGoogleSearching}
                className="w-full py-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:from-slate-300 disabled:to-slate-400 text-white text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 cursor-pointer transition-all shadow-xs animate-pulse"
              >
                {isGoogleSearching ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Google Mapsオンライン検索中...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Googleマップでオンライン検索（クォータ最小化）</span>
                  </>
                )}
              </button>
              {!placesLib && (
                <p className="text-[10px] text-amber-600 text-center bg-amber-50 rounded-lg p-1 font-medium font-sans">
                  ℹ️ APIキー未設定のため、デモ用シミュレーション検索で体験できます
                </p>
              )}
            </div>
          )}

          {status === 'success' && results.map(shrine => (
            <button
              key={shrine.id}
              onClick={() => onSelectShrine(shrine)}
              className="w-full p-3 rounded-xl border border-slate-100 hover:border-[#C93B2B] hover:bg-amber-50/10 text-left transition-all cursor-pointer flex flex-col gap-0.5"
            >
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                {isSuggestion && <span className="text-[9px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold uppercase font-sans">候補</span>}
                <span>{shrine.kanjiName}</span>
              </span>
              <span className="text-[10px] text-slate-400 leading-none mt-1">{shrine.address}</span>
              <div className="flex gap-2 mt-2">
                <span className="text-[8px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold">{shrine.lineage}</span>
                <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-100 px-1.5 py-0.5 rounded font-bold">{shrine.region}</span>
              </div>
            </button>
          ))}

          {status === 'idle' && (
            <div className="text-center py-12 text-slate-400 text-xs flex flex-col items-center gap-1.5">
              <Compass className="w-6 h-6 text-slate-200" />
              <span>「新全国神社検索」に対応し、約8万社以上の神社の検索・追加が可能です。</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function RecordView({ onAddLog, onNavigateTo, preselectedShrineId }: RecordViewProps) {
  const [allShrines, setAllShrines] = useState<Shrine[]>([]);
  const [shrineId, setShrineId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [photoUrl, setPhotoUrl] = useState(PRESET_PHOTOS[0].url);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [memo, setMemo] = useState('');
  const [customPhotoName, setCustomPhotoName] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{ src: string; title: string } | null>(null);

  // States for Goshuin Generator
  const [isGeneratingGoshuin, setIsGeneratingGoshuin] = useState(false);
  const [goshuinGenError, setGoshuinGenError] = useState<string | null>(null);
  const [generatingPhase, setGeneratingPhase] = useState('');

  const handleGenerateGoshuin = async (method: 'ai' | 'canvas') => {
    const selectedShrine = allShrines.find(s => s.id === shrineId);
    if (!selectedShrine) {
      setGoshuinGenError('神社が選択されていません。');
      return;
    }

    setIsGeneratingGoshuin(true);
    setGoshuinGenError(null);
    setGeneratingPhase('墨を磨っています...');

    const phases = [
      { text: '墨を磨（す）っています...', delay: 800 },
      { text: '神社の歴史や由緒を読み解いています...', delay: 1000 },
      { text: '朱肉に印章を馴染ませています...', delay: 1000 },
      { text: '和紙に魂を込めて押印しています...', delay: 800 }
    ];

    let phaseIndex = 0;
    const interval = setInterval(() => {
      if (phaseIndex < phases.length - 1) {
        phaseIndex++;
        setGeneratingPhase(phases[phaseIndex].text);
      }
    }, 900);

    if (method === 'ai') {
      try {
        const response = await fetch('/api/generate-goshuin', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            shrineName: selectedShrine.kanjiName,
            lineage: selectedShrine.lineage,
            benefits: selectedShrine.benefits,
            address: selectedShrine.address
          })
        });

        clearInterval(interval);

        if (!response.ok) {
          const errData = await response.json().catch(() => ({}));
          throw new Error(errData.error || 'AI画像生成サービスが一時的に利用できません。');
        }

        const data = await response.json();
        if (data.imageUrl) {
          setPhotoUrl(data.imageUrl);
          setCustomPhotoName(`AI御朱印_${selectedShrine.kanjiName}.png`);
        } else {
          throw new Error('画像データが返されませんでした。');
        }
      } catch (err: any) {
        clearInterval(interval);
        console.error(err);
        setGoshuinGenError('AI生成が利用できないため、伝統的な書体で手書き風御朱印を自動描画しました。');
        const fallbackUrl = drawFallbackGoshuin(selectedShrine.kanjiName, selectedShrine.lineage, date);
        setPhotoUrl(fallbackUrl);
        setCustomPhotoName(`手書き風御朱印_${selectedShrine.kanjiName}.png`);
      } finally {
        setIsGeneratingGoshuin(false);
      }
    } else {
      // High-precision canvas drawing
      try {
        await new Promise(resolve => setTimeout(resolve, 1500));
        clearInterval(interval);
        const stampUrl = drawFallbackGoshuin(selectedShrine.kanjiName, selectedShrine.lineage, date);
        setPhotoUrl(stampUrl);
        setCustomPhotoName(`手書き風御朱印_${selectedShrine.kanjiName}.png`);
      } catch (err) {
        clearInterval(interval);
        setGoshuinGenError('キャンバス描画に失敗しました。');
      } finally {
        setIsGeneratingGoshuin(false);
      }
    }
  };

  // Sync state and load initial merge list
  useEffect(() => {
    const list = getAllShrines();
    setAllShrines(list);

    // Prefer preselected shrine ID
    if (preselectedShrineId) {
      setShrineId(preselectedShrineId);
    } else if (list.length > 0) {
      setShrineId(list[0].id);
    }
  }, [preselectedShrineId]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCustomPhotoName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setPhotoUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTag = (label: string) => {
    if (selectedTags.includes(label)) {
      setSelectedTags(selectedTags.filter(t => t !== label));
    } else {
      setSelectedTags([...selectedTags, label]);
    }
  };

  const handleSave = () => {
    const selectedShrine = allShrines.find(s => s.id === shrineId);
    if (!selectedShrine) return;

    onAddLog({
      shrineId,
      shrineName: selectedShrine.kanjiName,
      date,
      photoUrl,
      emotionalTags: selectedTags,
      memo
    });

    onNavigateTo('home');
  };

  // Called when user selects a dynamically searched shrine
  const handleAddNewCustomShrine = (newShrine: Shrine) => {
    addCustomShrine(newShrine); // Persist securely
    const updatedList = getAllShrines();
    setAllShrines(updatedList);
    setShrineId(newShrine.id); // Swap select value
    setShowSearchModal(false); // Close modal
  };

  const currentShrine = allShrines.find(s => s.id === shrineId);

  return (
    <APIProvider apiKey={API_KEY} version="weekly" libraries={['places']}>
      <div id="record_view_container" className="flex flex-col gap-6 pb-24 font-sans">
        <PageGuide
          tabKey="record"
          title="参拝記録の使い方"
          bullets={[
            "神社の選択と検索：参拝した神社をリストから選択するか、「全国すべての神社を検索」から検索して追加・選択できます。",
            "ハイブリッド神社検索：参拝した神社を探す際、まずは即時にローカル検索を行います。該当がない場合や、全国からさらに多くのお社を検索・追加したい場合は、Googleマップのオンラインデータベースから最新データを呼び出してマージすることができます。",
            "体験の記録：参拝した日付、いただいた御朱印や境内で撮影した写真（プリセット画像も選択可）をアップロードして登録できます。",
            "心境タグとメモ：参拝の瞬間に感じた「静寂」「神聖」「癒やし」などの心境タグを選び、心に留まったメモを言葉として記録します。"
          ]}
        />

        <div className="flex flex-col">
          <h2 id="record_title" className="text-xl font-bold tracking-tight text-slate-900">参拝を記録する</h2>
          <p className="text-xs text-slate-500 mt-1">
            神聖な一歩を神巡ログに保存し、あなただけのご朱印帳・旅路を記しましょう。
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-150 shadow-sm flex flex-col gap-5">
          {/* 1. Shrine Select & Global Search */}
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <label htmlFor="shrine_select" className="text-xs font-bold text-slate-700 tracking-wider">参拝した神社</label>
              <button
                type="button"
                onClick={() => setShowSearchModal(true)}
                className="text-[10px] text-[#C93B2B] hover:text-[#B23022] font-bold flex items-center gap-1 cursor-pointer bg-red-50 px-2 py-1 rounded-lg border border-red-100"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>全国すべての神社を検索して追加</span>
              </button>
            </div>
            
            <select
              id="shrine_select"
              value={shrineId}
              onChange={(e) => setShrineId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-[#FDFBF7] text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#C93B2B]"
            >
              {allShrines.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.kanjiName} ({s.region})
                </option>
              ))}
            </select>
            
            {currentShrine && (
              <div className="flex flex-col gap-1 mt-1 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-[#C93B2B]">{currentShrine.lineage}</span>
                  <span>•</span>
                  <span>主神: {currentShrine.mainDeityIds && currentShrine.mainDeityIds.map(id => id.toUpperCase()).join(', ')}</span>
                </div>
                <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3 h-3 text-slate-400" />
                  <span>{currentShrine.address}</span>
                </div>
              </div>
            )}
          </div>

          {/* 2. Date Picker */}
          <div className="flex flex-col gap-2">
            <label htmlFor="date_select" className="text-xs font-bold text-slate-700 tracking-wider">参拝日</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-2.5 text-slate-400 w-4 h-4" />
              <input
                id="date_select"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-[#FDFBF7] text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#C93B2B]"
              />
            </div>
          </div>

          {/* 3. Photo selection/upload */}
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-center">
              <label className="text-xs font-bold text-slate-700 tracking-wider">写真 ＆ 架空の御朱印スタンプ</label>
              {photoUrl && (
                <span className="text-[10px] text-slate-400 font-medium">現在選択中の画像プレビュー ⬇️</span>
              )}
            </div>

            {/* Current Selected Image Large Preview */}
            {photoUrl && (
              <div className="w-full flex justify-center bg-[#F8F6F0] p-4 rounded-xl border border-slate-200/85 shadow-inner">
                <div 
                  onClick={() => {
                    const selectedShrine = allShrines.find(s => s.id === shrineId);
                    setLightboxImage({ 
                      src: photoUrl, 
                      title: selectedShrine ? `${selectedShrine.kanjiName} 御朱印` : (customPhotoName || "選択中画像") 
                    });
                  }}
                  title="画像をタップして拡大"
                  className="relative max-w-[240px] aspect-square rounded-xl overflow-hidden border border-slate-300 shadow-md bg-white cursor-zoom-in group hover:border-[#C93B2B] hover:shadow-lg transition-all"
                >
                  <img
                    src={photoUrl}
                    alt="選択された画像または御朱印"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-amber-900/5 transition-all flex items-center justify-center">
                    <span className="text-[9px] text-white bg-[#C93B2B] px-2 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-all font-bold tracking-wider shadow-md">
                      タップして拡大 🔍
                    </span>
                  </div>
                  <div className="absolute bottom-0 inset-x-0 bg-black/60 px-2.5 py-1 text-center group-hover:opacity-0 transition-opacity">
                    <p className="text-[10px] text-white font-bold tracking-wider truncate">
                      {customPhotoName || "通常選択画像"} (タップで拡大)
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* AI and Canvas Goshuin Generation Tool Panel */}
            <div className="border border-amber-200 bg-amber-50/10 rounded-2xl p-4 flex flex-col gap-3 shadow-xs">
              <div className="flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                <div className="flex flex-col">
                  <h4 className="text-xs font-bold text-slate-800">参拝記念：AI架空御朱印スタンプ生成</h4>
                  <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                    参拝した神社の「特徴（由緒、系統、ご神職）」に基づいて、あなただけの架空の御朱印スタンプを生成します。
                  </p>
                </div>
              </div>

              {isGeneratingGoshuin ? (
                <div className="bg-white/80 border border-amber-100 rounded-xl p-6 flex flex-col items-center justify-center gap-3 text-center min-h-[140px] animate-pulse">
                  <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
                  <div className="flex flex-col gap-1">
                    <p className="text-xs font-bold text-[#C93B2B]">{generatingPhase}</p>
                    <p className="text-[9px] text-slate-400">これには数秒かかる場合があります。しばらくお待ちください。</p>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleGenerateGoshuin('ai')}
                      disabled={isGeneratingGoshuin}
                      className="py-2.5 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:from-slate-300 disabled:to-slate-400 text-white text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all hover:scale-[1.01]"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AIで本格御朱印生成</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGenerateGoshuin('canvas')}
                      disabled={isGeneratingGoshuin}
                      className="py-2.5 px-3 bg-[#2D2A26] hover:bg-[#1E1C1A] disabled:bg-slate-300 text-amber-50 text-[11px] font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-xs transition-all hover:scale-[1.01]"
                    >
                      <Compass className="w-3.5 h-3.5 text-amber-400" />
                      <span>手書き風瞬間描画</span>
                    </button>
                  </div>

                  {goshuinGenError && (
                    <div className="bg-amber-50/70 border border-amber-200 rounded-xl p-2.5 text-slate-700 text-[10px] leading-relaxed flex gap-1.5 mt-1 items-start">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <p>{goshuinGenError}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Preset Grid Title */}
            <p className="text-[10px] text-slate-400 font-bold mt-1 tracking-wider uppercase">またはプリセット写真から選択</p>

            {/* Preset Grid */}
            <div className="grid grid-cols-4 gap-2 mb-1">
              {PRESET_PHOTOS.map((photo) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setPhotoUrl(photo.url);
                    setCustomPhotoName('');
                  }}
                  className={`relative aspect-square rounded-xl overflow-hidden border-2 ${
                    photoUrl === photo.url ? 'border-[#C93B2B]' : 'border-transparent'
                  }`}
                >
                  <img
                    src={photo.url}
                    alt={photo.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {photoUrl === photo.url && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <Check className="w-4 h-4 text-white font-bold" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {/* File Upload Button */}
            <div className="flex items-center gap-3 mt-1">
              <label className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 text-xs text-slate-600 cursor-pointer hover:bg-slate-50 transition-colors bg-[#FDFBF7]/30">
                <Camera className="w-4 h-4 text-slate-500" />
                <span>スマートフォンから独自の写真を登録</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
            {customPhotoName && !customPhotoName.startsWith('AI御朱印_') && !customPhotoName.startsWith('手書き風御朱印_') && (
              <p className="text-[11px] text-emerald-600 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> アップロード選択済: {customPhotoName}
              </p>
            )}
          </div>

          {/* 4. Emotional Tags */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-700 tracking-wider">感じた感情（複数選択）</label>
            <div className="flex flex-wrap gap-2">
              {EMOTIONAL_TAGS.map((tag) => {
                const isSelected = selectedTags.includes(tag.label);
                return (
                  <button
                    key={tag.id}
                    type="button"
                    onClick={() => toggleTag(tag.label)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-all flex items-center gap-1 cursor-pointer ${
                      isSelected
                        ? 'bg-[#C93B2B] text-white border-[#C93B2B] shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <Hash className="w-3 h-3 opacity-60" />
                    {tag.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 5. Memo */}
          <div className="flex flex-col gap-2">
            <label htmlFor="memo_input" className="text-xs font-bold text-slate-700 tracking-wider">参拝メモ（感想や由緒、受けた感覚）</label>
            <textarea
              id="memo_input"
              rows={3}
              placeholder="例：とても静かな境内で、杉の香りに包まれて心が浄化されました。歴史ある佇まいに感動しました。"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-[#FDFBF7] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#C93B2B]"
            />
          </div>

          {/* Save button */}
          <button
            id="btn_save_record"
            onClick={handleSave}
            className="w-full py-3 bg-[#C93B2B] hover:bg-[#B23022] active:bg-[#9B271C] text-white rounded-xl text-sm font-semibold tracking-wider shadow-sm transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>参拝ログを保存する</span>
          </button>
        </div>

        {/* Global Search Dialog Modal popup overlay */}
        <AnimatePresence>
          {showSearchModal && (
            <DynamicShrineSearchModal
              onSelectShrine={handleAddNewCustomShrine}
              onClose={() => setShowSearchModal(false)}
            />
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
    </APIProvider>
  );
}
