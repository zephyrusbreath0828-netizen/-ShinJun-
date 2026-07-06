import React, { useState, useEffect, useCallback } from 'react';
import { SHRINES, THEME_ROUTES } from '../data/shrines';
import { VisitLog, ThemeRoute, Shrine } from '../types';
import { searchLocalShrinesWithPriority } from '../lib/searchUtils';
import { MapPin, Compass, Search, Route, Navigation, Check, Clock, Globe, Loader2, AlertCircle, Plus, Trash2, X, Sparkles } from 'lucide-react';
import { APIProvider, Map, AdvancedMarker, Pin, useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import { addCustomShrine, getAllShrines } from '../lib/state';
import PageGuide from './PageGuide';

interface MapViewProps {
  logs: VisitLog[];
  onNavigateTo: (view: string, shrineId?: string) => void;
  focusedShrineId?: string;
}

// Bounding box definitions for Japanese regions (South, West, North, East)
const REGIONS_BOUNDS = {
  ALL: { minLat: 31.0, maxLat: 45.5, minLng: 129.5, maxLng: 146.0, label: '日本全体' },
  KANTO: { minLat: 34.8, maxLat: 37.0, minLng: 138.3, maxLng: 141.0, label: '関東エリア' },
  KANSAI: { minLat: 34.1, maxLat: 35.8, minLng: 134.8, maxLng: 136.5, label: '関西エリア' },
  TOKAI: { minLat: 34.2, maxLat: 36.1, minLng: 136.0, maxLng: 139.0, label: '東海エリア' },
  CHUGOKU: { minLat: 34.0, maxLat: 36.0, minLng: 131.0, maxLng: 134.5, label: '中国エリア' }
};

const API_KEY =
  process.env.GOOGLE_MAPS_PLATFORM_KEY ||
  (import.meta as any).env?.VITE_GOOGLE_MAPS_PLATFORM_KEY ||
  (globalThis as any).GOOGLE_MAPS_PLATFORM_KEY ||
  '';
const hasValidKey = Boolean(API_KEY) && API_KEY !== 'YOUR_API_KEY';

// Map controller to coordinate fitted bounds
interface MapControllerProps {
  bounds: { minLat: number; maxLat: number; minLng: number; maxLng: number } | null;
  onZoomChanged?: (zoom: number) => void;
}

function MapController({ bounds, onZoomChanged }: MapControllerProps) {
  const map = useMap();

  // Fit bounds smoothly if provided, utilizing primitive values to avoid reference change loops
  useEffect(() => {
    if (!map || !bounds) return;
    
    map.fitBounds({
      south: bounds.minLat,
      west: bounds.minLng,
      north: bounds.maxLat,
      east: bounds.maxLng
    });
  }, [map, bounds?.minLat, bounds?.maxLat, bounds?.minLng, bounds?.maxLng]);

  // Listen to zoom level changes
  useEffect(() => {
    if (!map || !onZoomChanged) return;

    // Set initial zoom
    onZoomChanged(map.getZoom() || 5);

    const listener = map.addListener('zoom_changed', () => {
      const z = map.getZoom();
      if (typeof z === 'number') {
        onZoomChanged(z);
      }
    });

    return () => {
      listener.remove();
    };
  }, [map, onZoomChanged]);

  return null;
}

const getSavedCustomRoutes = (): ThemeRoute[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem('shinjunj_custom_routes');
  return data ? JSON.parse(data) : [];
};

const saveCustomRoutes = (routes: ThemeRoute[]) => {
  localStorage.setItem('shinjunj_custom_routes', JSON.stringify(routes));
};

export default function MapView({ logs, onNavigateTo, focusedShrineId }: MapViewProps) {
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [activeRegion, setActiveRegion] = useState<keyof typeof REGIONS_BOUNDS>('ALL');
  const [currentZoom, setCurrentZoom] = useState<number>(5);
  const [customRoutes, setCustomRoutes] = useState<ThemeRoute[]>([]);
  const [routeAreaFilter, setRouteAreaFilter] = useState<'ALL' | 'KANTO' | 'KANSAI' | 'TOKAI' | 'WEST' | 'CUSTOM'>('ALL');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  
  // Custom route creator states
  const [showCreateRoute, setShowCreateRoute] = useState(false);
  const [newRouteTitle, setNewRouteTitle] = useState('');
  const [newRouteDescription, setNewRouteDescription] = useState('');
  const [newRouteShrineIds, setNewRouteShrineIds] = useState<string[]>([]);
  const [newRouteBenefits, setNewRouteBenefits] = useState<string[]>([]);
  const [newRouteBadge, setNewRouteBadge] = useState('');

  const allShrines = getAllShrines();

  // Load custom routes on mount
  useEffect(() => {
    setCustomRoutes(getSavedCustomRoutes());
  }, []);
  
  // Real Geolocation position
  const [realLat, setRealLat] = useState<number | null>(null);
  const [realLng, setRealLng] = useState<number | null>(null);
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'failed'>('idle');

  // Search and dynamic places states
  const [searchQuery, setSearchQuery] = useState('');
  const placesLib = useMapsLibrary('places');
  const [dynamicResults, setDynamicResults] = useState<Shrine[]>([]);
  const [isSearchResultsSuggestion, setIsSearchResultsSuggestion] = useState<boolean>(false);
  const [searchStatus, setSearchStatus] = useState<'idle' | 'searching' | 'success' | 'no_results' | 'error'>('idle');
  const [searchPage, setSearchPage] = useState<number>(1);
  const [isGoogleSearchActive, setIsGoogleSearchActive] = useState<boolean>(false);
  const [isGoogleSearching, setIsGoogleSearching] = useState<boolean>(false);
  
  const [selectedShrine, setSelectedShrine] = useState<Shrine | null>(null);
  const visitedShrineIds = new Set(logs.map(l => l.shrineId));

  // Try to acquire user's actual live GPS location
  useEffect(() => {
    if (navigator.geolocation) {
      setGpsStatus('loading');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setRealLat(position.coords.latitude);
          setRealLng(position.coords.longitude);
          setGpsStatus('success');
        },
        (error) => {
          console.warn('Geolocation failed:', error);
          setGpsStatus('failed');
          // Fallback to Tokyo Station coordinate if blocked
          setRealLat(35.6812);
          setRealLng(139.7671);
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    } else {
      setGpsStatus('failed');
      setRealLat(35.6812);
      setRealLng(139.7671);
    }
  }, []);

  // Handle auto-focus when preselected shrine ID is passed from parent
  useEffect(() => {
    if (focusedShrineId) {
      const allAvailable = getAllShrines();
      const shrine = allAvailable.find(s => s.id === focusedShrineId);
      if (shrine) {
        setSelectedShrine(shrine);
        // Auto select best fitting region for the shrine to trigger map focus and plot
        if (shrine.region.includes('関東')) {
          setActiveRegion('KANTO');
        } else if (shrine.region.includes('京都') || shrine.region.includes('関西')) {
          setActiveRegion('KANSAI');
        } else if (shrine.region.includes('三重') || shrine.region.includes('東海')) {
          setActiveRegion('TOKAI');
        } else if (shrine.region.includes('島根') || shrine.region.includes('広島') || shrine.region.includes('中国')) {
          setActiveRegion('CHUGOKU');
        }
      }
    }
  }, [focusedShrineId]);



  // Calculate real distance using GPS coordinates
  const getDistanceKm = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  // Perform search on local shrines with priority engine (Exact Match -> Partial Match -> Keyword Match)
  const searchLocalShrines = (query: string): { matches: Shrine[]; isSuggestion: boolean } => {
    return searchLocalShrinesWithPriority(query, allShrines);
  };

  // Live Query execution against Google Maps Platform TextSearch and Local Database with Suggestions Fallback
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchQuery.trim();
    if (!query) return;

    setSearchStatus('searching');
    setSelectedShrine(null); // Reset select state to clear card overlay
    setSearchPage(1); // Reset to page 1
    setIsGoogleSearchActive(false); // Reset Google Search Active state

    // 1. Always run local search first with priorities
    const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(query);

    if (localMatches.length > 0) {
      setDynamicResults(localMatches);
      setIsSearchResultsSuggestion(localIsSuggestion);
      setSearchStatus('success');
    } else {
      setDynamicResults([]);
      setIsSearchResultsSuggestion(false);
      setSearchStatus('no_results');
    }
  };

  // Call Google Maps Platform TextSearch on-demand (Approach C - quota saving)
  const handleGoogleSearch = async () => {
    const query = searchQuery.trim();
    if (!query) return;

    setIsGoogleSearching(true);
    setSelectedShrine(null);

    if (placesLib && placesLib.Place) {
      const hasShrineKeyword = /神社|宮|神宮|大社|東照宮|社|庵|天神|稲荷|八幡|弁財天|明神|お社|お稲荷/.test(query);
      const queryText = hasShrineKeyword ? query : `${query} 神社`;

      try {
        const response = await placesLib.Place.searchByText({
          textQuery: queryText,
          fields: ['id', 'displayName', 'formattedAddress', 'location'],
          maxResultCount: 20
        });

        const results = response.places || [];
        const parsedShrines: Shrine[] = results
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
            if (/東京都|神奈川|千葉|埼玉|茨城|栃木|群map/.test(address)) region = '関東';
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
              benefits: ['諸願成就', '家内安全'],
              history: '新全国神社検索により発見された尊いお社です。',
              description: `${name}は、日本全国の尊い崇敬を受けるお社です。位置情報・ルートが特定されました。`,
              imageUrl: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?q=80&w=300&auto=format&fit=crop',
              region,
              lineage,
              address: address.replace('日本、', '')
            };
          });

        const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(query);
        const mergedResults = [...(localIsSuggestion ? [] : localMatches)];

        parsedShrines.forEach(apiShrine => {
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
          setDynamicResults(mergedResults);
          setIsSearchResultsSuggestion(false);
          setSearchStatus('success');
        } else {
          setDynamicResults(localMatches);
          setIsSearchResultsSuggestion(true);
          setSearchStatus('success');
        }
        setIsGoogleSearchActive(true);
      } catch (err) {
        console.error('Text search failed:', err);
        const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(query);
        setDynamicResults(localMatches);
        setIsSearchResultsSuggestion(localIsSuggestion);
        setSearchStatus('success');
      } finally {
        setIsGoogleSearching(false);
      }
    } else {
      // Simulation mode fallback for preview/development when Google Maps API key is not configured yet!
      try {
        await new Promise(resolve => setTimeout(resolve, 800)); // Simulate network latency

        const simShrines: Shrine[] = [];
        const hasShrineKeyword = /神社|宮|神宮|大社|東照宮|社|庵|天神|稲荷|八幡|弁財天|明神|お社|お稲荷/.test(query);
        const baseName = hasShrineKeyword ? query.replace(/神社|宮|神宮|大社|東照宮|社|庵|天神|稲荷|八幡|弁財天|明神|お社|お稲荷/, '') : query;

        if (query.includes('香川') || query.includes('琴平') || query.includes('高松') || query.includes('讃岐')) {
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
              description: '高松の守護神。秋季大祭の「大名行列」は高松の代表的な伝統行事です。',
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
              address: `東京都千代田区（お探し中の「${query}」の一社）`
            }
          );
        }

        const { matches: localMatches, isSuggestion: localIsSuggestion } = searchLocalShrines(query);
        const mergedResults = [...(localIsSuggestion ? [] : localMatches)];

        simShrines.forEach(apiShrine => {
          const alreadyExists = mergedResults.some(s => s.kanjiName === apiShrine.kanjiName);
          if (!alreadyExists) {
            mergedResults.push(apiShrine);
          }
        });

        setDynamicResults(mergedResults);
        setIsSearchResultsSuggestion(false);
        setSearchStatus('success');
        setIsGoogleSearchActive(true);
      } catch (e) {
        console.error(e);
      } finally {
        setIsGoogleSearching(false);
      }
    }
  };

  // Determine active latitude and longitude bounds dynamically based on active region or route
  const getActiveBounds = () => {
    // 1. If a specific shrine is selected, zoom directly into its vicinity
    if (selectedShrine) {
      return {
        minLat: selectedShrine.latitude - 0.05,
        maxLat: selectedShrine.latitude + 0.05,
        minLng: selectedShrine.longitude - 0.05,
        maxLng: selectedShrine.longitude + 0.05
      };
    }

    // 2. If we have active search results, zoom to cover all search results
    if (dynamicResults.length > 0) {
      const lats = dynamicResults.map(s => s.latitude);
      const lngs = dynamicResults.map(s => s.longitude);
      return {
        minLat: Math.min(...lats) - 0.2,
        maxLat: Math.max(...lats) + 0.2,
        minLng: Math.min(...lngs) - 0.2,
        maxLng: Math.max(...lngs) + 0.2
      };
    }

    // 3. If a theme route is selected, fit the route bounding box
    if (selectedRouteId) {
      const allRoutes = [...THEME_ROUTES, ...customRoutes];
      const activeRoute = allRoutes.find(r => r.id === selectedRouteId);
      if (activeRoute) {
        const routeShrines = allShrines.filter(s => activeRoute.shrineIds.includes(s.id));
        if (routeShrines.length > 0) {
          const lats = routeShrines.map(s => s.latitude);
          const lngs = routeShrines.map(s => s.longitude);
          return {
            minLat: Math.min(...lats) - 0.5,
            maxLat: Math.max(...lats) + 0.5,
            minLng: Math.min(...lngs) - 0.5,
            maxLng: Math.max(...lngs) + 0.5
          };
        }
      }
    }

    // 4. If a specific region is selected (not ALL), zoom to fit that region
    if (activeRegion !== 'ALL') {
      const bounds = REGIONS_BOUNDS[activeRegion];
      return {
        minLat: bounds.minLat,
        maxLat: bounds.maxLat,
        minLng: bounds.minLng,
        maxLng: bounds.maxLng
      };
    }

    // 5. Default: Whole of Japan
    return REGIONS_BOUNDS.ALL;
  };

  const bounds = getActiveBounds();

  // Plot shrines dynamically on map based on user interaction (to keep the map exceptionally clean)
  const getPlottedShrines = () => {
    // 1. If we have active search results, ONLY show the selected shrine if it matches
    if (dynamicResults.length > 0) {
      if (selectedShrine && dynamicResults.some(s => s.id === selectedShrine.id)) {
        return [selectedShrine];
      }
      return []; // Do not plot other search results until selected
    }

    // 2. If a specific shrine is selected (not from search results), show that shrine
    if (selectedShrine) {
      return [selectedShrine];
    }

    // 3. If a theme route is selected, ONLY show shrines in that route
    if (selectedRouteId) {
      const allRoutes = [...THEME_ROUTES, ...customRoutes];
      const activeRoute = allRoutes.find(r => r.id === selectedRouteId);
      if (activeRoute) {
        return allShrines.filter(s => activeRoute.shrineIds.includes(s.id));
      }
    }

    // 4. If a region is specified and it is not ALL, show local shrines in that region
    if (activeRegion !== 'ALL') {
      return allShrines.filter(s => {
        if (activeRegion === 'KANTO') return s.region.includes('関東') || s.region.includes('東京') || s.region.includes('神奈川') || s.region.includes('千葉') || s.region.includes('埼玉') || s.region.includes('栃木') || s.region.includes('茨城');
        if (activeRegion === 'KANSAI') return s.region.includes('関西') || s.region.includes('京都') || s.region.includes('大阪') || s.region.includes('奈良') || s.region.includes('和歌山');
        if (activeRegion === 'TOKAI') return s.region.includes('東海') || s.region.includes('三重') || s.region.includes('長野') || s.region.includes('山梨') || s.region.includes('愛知');
        if (activeRegion === 'CHUGOKU') return s.region.includes('中国') || s.region.includes('広島') || s.region.includes('島根') || s.region.includes('四国') || s.region.includes('九州') || s.region.includes('福岡') || s.region.includes('香川') || s.region.includes('大分');
        return false;
      });
    }

    // 5. If map zoom level is high enough, show all stored shrines automatically for better exploration
    if (currentZoom >= 6.5) {
      return allShrines;
    }

    // 6. Default (ALL / Initial state): Do NOT plot any shrines (per request) - only show the live GPS Blue Pin
    return [];
  };

  const plottedShrines = getPlottedShrines();

  // Save searched dynamic shrine to local custom database before redirecting to log
  const handleRecordWithCustomSave = (shrine: Shrine) => {
    if (shrine.id.startsWith('place_')) {
      addCustomShrine(shrine);
    }
    onNavigateTo('record', shrine.id);
  };

  if (!hasValidKey) {
    return (
      <div id="gmp_key_required_splash" className="flex flex-col items-center justify-center min-h-[60vh] font-sans p-6 text-center bg-slate-50 rounded-2xl border border-slate-200">
        <div className="max-w-md bg-white p-6 rounded-2xl shadow-sm border border-slate-150 flex flex-col gap-4">
          <h2 className="text-lg font-bold text-slate-900">Google Maps APIキーの設定が必要です</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            日本地図上に現在地をプロットし、リアルタイムでの参拝ルートを表示するにはGoogle Maps PlatformのAPIキーが必要です。
          </p>
          <div className="text-left text-xs bg-slate-50 p-4 rounded-xl border border-slate-150 flex flex-col gap-2">
            <p className="font-semibold text-slate-800">🔑 設定手順:</p>
            <ol className="list-decimal pl-4 space-y-1.5 text-slate-600">
              <li>
                <a href="https://console.cloud.google.com/google/maps-apis/start?utm_campaign=gmp-code-assist-ais" target="_blank" rel="noopener noreferrer" className="text-[#C93B2B] hover:underline font-semibold">
                  Google Cloud ConsoleでAPIキーを取得します
                </a>
              </li>
              <li>画面右上の <strong>設定</strong> (⚙️ 歯車アイコン) を開きます。</li>
              <li><strong>Secrets</strong> タブを選択します。</li>
              <li>キー名に <code>GOOGLE_MAPS_PLATFORM_KEY</code> と入力し、取得したAPIキーを設定します。</li>
            </ol>
          </div>
          <p className="text-[10px] text-slate-400">※設定後、アプリは自動で再ビルドされます。手動リロードは不要です。</p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={API_KEY} version="weekly" libraries={['places']}>
      <div id="map_view_container" className="flex flex-col gap-5 pb-24 font-sans">
        <PageGuide
          tabKey="map"
          title="地図・周遊ルートの使い方"
          bullets={[
            "プロット数の制限について：日本全国には約8万の神社が鎮座していますが、これらすべてを一度に地図上にプロットすると、ブラウザの描画負荷や動作性が極めて低下し、ピンの重なりで視認性が損なわれます。そのため、初期表示（日本全体ズーム）では意図的に表示を主要な神社に制限しています。",
            "自動プロット：地図の縮尺を少し拡大（ズームイン）していただくか、エリア・周遊ルート等を選択すると、その地域の神社が地図上に自動で綺麗にプロットされます。",
            "ハイブリッド検索（クォータ最小化）：検索時はまず高速なローカルDBから即座にマッチする神社を検索します（APIクォータを消費しません）。もしローカルに未登録の全国8万社の神社情報を調べたい場合は、検索結果の画面に表示される「Googleマップでオンライン検索」ボタンを押すことで、Google Maps APIを呼び出し最新情報をマージして表示します。",
            "周遊ルート巡り：特定の御利益や神話のテーマ（例: 三貴子、出雲・国譲り、学問）に沿った、ご神徳周遊ルートを地図上に描いて巡拝できます。",
            "マイカスタム：「マイカスタム」タブから、自分が巡拝したい神社を自由に選択し、自分だけの特別なオリジナル周遊ルートを作成・保存できます。"
          ]}
        />

        {/* Map Header Search */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <h2 id="map_title" className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Navigation className="w-5 h-5 text-[#C93B2B]" />
              <span>新全国神社検索・神巡マップ</span>
            </h2>
            <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded">
              8万社超・完全対応
            </span>
          </div>

          {/* Region selector bar to apply focus zoom ranges */}
          <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-none">
            {Object.entries(REGIONS_BOUNDS).map(([key, value]) => (
              <button
                key={key}
                onClick={() => {
                  setActiveRegion(key as keyof typeof REGIONS_BOUNDS);
                  setSelectedRouteId(null); // Clear route to favor region zoom bounds
                  setSelectedShrine(null);
                  setDynamicResults([]); // Clear dynamic search on manual region switch
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer ${
                  activeRegion === key && !selectedRouteId && dynamicResults.length === 0
                    ? 'bg-[#C93B2B] text-white border-[#C93B2B]'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                {value.label}
              </button>
            ))}
          </div>

          {/* GPS location connection status indicator */}
          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            <Globe className="w-3.5 h-3.5 text-[#3B82F6]" />
            <span>
              {gpsStatus === 'loading' && 'GPS衛星からあなたの現在地を取得しています...'}
              {gpsStatus === 'success' && 'ブラウザ位置情報を取得しプロットしました（青いマーカー 🔵）'}
              {gpsStatus === 'failed' && '位置情報の取得が制限されました。デフォルト（東京）でプロットしています。'}
              {gpsStatus === 'idle' && '位置情報を取得中...'}
            </span>
          </div>

          <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 flex items-start gap-2 text-[10px] text-slate-600 leading-relaxed shadow-3xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <p className="font-bold text-slate-700">💡 検索のヒント（ハイブリッド高速検索）</p>
              <p className="text-slate-500 mt-0.5">
                まずはローカルDBから即座に結果を返します（通信量＆クォータ消費ゼロ）。ローカルに存在しない神社やより詳細な全国データを呼び出すには、検索結果の下にある<b>「Googleマップでオンライン検索」</b>を押してください。
              </p>
            </div>
          </div>

          {/* Real-time Places Search form */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3 top-3 text-slate-400 w-4.5 h-4.5" />
            <input
              type="text"
              placeholder="日本全国すべての神社を名前や地名で検索..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-20 py-2.5 text-xs bg-white rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#C93B2B] shadow-2xs"
            />
            <button
              type="submit"
              disabled={searchStatus === 'searching'}
              className="absolute right-1.5 top-1.5 px-3 py-1.5 bg-[#C93B2B] hover:bg-[#B23022] text-white rounded-lg text-[10px] font-bold transition-colors disabled:bg-slate-300 cursor-pointer flex items-center gap-1"
            >
              {searchStatus === 'searching' && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>検索</span>
            </button>
          </form>
        </div>

        {/* Google Map View Container with explicit height */}
        <div className="relative bg-white rounded-2xl overflow-hidden border border-slate-150 shadow-sm">
          <div style={{ width: '100%', height: '350px' }}>
            <Map
              defaultCenter={{ lat: 36.2048, lng: 138.2529 }}
              defaultZoom={5}
              mapId="DEMO_MAP_ID"
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
              style={{ width: '100%', height: '100%' }}
            >
              {/* Dynamic Bounds Controller */}
              <MapController
                bounds={bounds}
                onZoomChanged={setCurrentZoom}
              />

              {/* User Geolocation Pin (Always visible on Japan Map) */}
              {realLat !== null && realLng !== null && (
                <AdvancedMarker position={{ lat: realLat, lng: realLng }} title="あなたの現在地">
                  <div className="relative flex items-center justify-center w-8 h-8">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75 animate-ping"></span>
                    <span className="relative rounded-full h-4.5 w-4.5 bg-blue-600 border-2 border-white shadow-md"></span>
                  </div>
                </AdvancedMarker>
              )}

              {/* Plotted Shrine Pins */}
              {plottedShrines.map(shrine => {
                const isVisited = visitedShrineIds.has(shrine.id);
                const isSelected = selectedShrine?.id === shrine.id;

                return (
                  <AdvancedMarker
                    key={shrine.id}
                    position={{ lat: shrine.latitude, lng: shrine.longitude }}
                    title={shrine.kanjiName}
                    onClick={() => setSelectedShrine(shrine)}
                  >
                    <div className={`cursor-pointer flex flex-col items-center transition-transform hover:scale-110 ${isSelected ? 'scale-115 z-50' : 'z-10'}`}>
                      {/* Label above pin */}
                      <div className={`px-2 py-0.5 rounded-md text-[9px] font-bold shadow-xs border whitespace-nowrap mb-1 transition-colors ${
                        isSelected
                          ? 'bg-[#C93B2B] text-white border-[#C93B2B]'
                          : 'bg-white text-slate-800 border-slate-200'
                      }`}>
                        {shrine.kanjiName}
                      </div>
                      {/* Custom styled pin */}
                      <Pin
                        background={isVisited ? '#10B981' : '#C93B2B'}
                        borderColor="#FFFFFF"
                        glyphColor="#FFFFFF"
                        scale={isSelected ? 1.25 : 1.0}
                      />
                    </div>
                  </AdvancedMarker>
                );
              })}
            </Map>
          </div>

          <div className="absolute bottom-2 left-2 right-2 bg-slate-950/80 backdrop-blur-xs text-white text-[9px] px-2.5 py-1.5 rounded-lg pointer-events-none text-center leading-relaxed">
            {plottedShrines.length > 0 ? (
              <span>💡 プロットされたピンをタップすると詳細情報を確認できます。</span>
            ) : (
              <span>🗺️ 地図を拡大（ズームイン）するか、エリア/参拝ルートを選択、または上部から神社名で検索すると神社がプロットされます。</span>
            )}
          </div>
          <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-xs text-slate-700 text-[9px] font-bold px-2 py-1 rounded border border-slate-100 pointer-events-none">
            範囲: {dynamicResults.length > 0 ? '検索結果' : selectedRouteId ? 'ご利益ルート' : REGIONS_BOUNDS[activeRegion].label}
          </div>
        </div>

        {/* Selected Shrine Quick Detail Panel (Google Place aware) */}
        {selectedShrine ? (
          <div id="selected_shrine_map_card" className="bg-white rounded-2xl p-4 border-2 border-[#C93B2B] shadow-sm flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] text-amber-600 font-semibold uppercase">{selectedShrine.lineage} • {selectedShrine.region}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5">{selectedShrine.kanjiName}</h3>
                <p className="text-[11px] text-slate-500">{selectedShrine.address}</p>
              </div>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${
                visitedShrineIds.has(selectedShrine.id)
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-red-50 text-red-700 border border-red-200'
              }`}>
                {visitedShrineIds.has(selectedShrine.id) ? '✓ 訪問済' : '未訪問'}
              </span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">{selectedShrine.description}</p>

            <div className="flex items-center gap-4 text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-100">
              {realLat !== null && realLng !== null && (
                <div className="flex items-center gap-1">
                  <Navigation className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span className="text-slate-500">現在地からの直線距離:</span>
                  <span className="font-bold text-slate-800">
                    {getDistanceKm(realLat, realLng, selectedShrine.latitude, selectedShrine.longitude).toFixed(1)} km
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleRecordWithCustomSave(selectedShrine)}
                className="flex-1 py-2 bg-[#C93B2B] hover:bg-[#B23022] text-white text-xs font-semibold rounded-lg text-center cursor-pointer transition-colors"
              >
                この神社への参拝を記録
              </button>
              <button
                onClick={() => { setSelectedShrine(null); }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-semibold rounded-lg cursor-pointer transition-colors"
              >
                閉じる
              </button>
            </div>
          </div>
        ) : searchStatus === 'searching' ? (
          <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-xs flex items-center justify-center gap-2 text-slate-500 text-xs font-semibold">
            <Loader2 className="w-4 h-4 animate-spin text-[#C93B2B]" />
            <span>日本全国の「新全国神社検索」から位置情報を検索中...</span>
          </div>
        ) : searchStatus === 'no_results' ? (
          <div className="bg-white rounded-2xl p-5 border border-red-100 bg-red-50/20 shadow-xs flex flex-col gap-3">
            <div className="flex items-start gap-2 text-slate-600 text-xs leading-relaxed">
              <AlertCircle className="w-4 h-4 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-slate-800">ローカルに神社が見つかりませんでした</p>
                <p className="text-slate-500 mt-0.5">別の名称（例: 「天満宮」「八幡」など）や市区町村名を含めて再度お試しいただくか、Googleマップのオンライン検索（全国対応・クォータ最小化）から探すことができます。</p>
              </div>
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

            <button
              onClick={() => {
                setDynamicResults([]);
                setSearchStatus('idle');
                setSearchQuery('');
                setSelectedShrine(null);
                setIsSearchResultsSuggestion(false);
              }}
              className="text-xs text-slate-400 hover:text-slate-600 hover:underline cursor-pointer self-center mt-1"
            >
              結果をクリア
            </button>
          </div>
        ) : dynamicResults.length > 0 ? (
          /* Search results dynamic list of shrines loaded via Google Places */
          <div className="bg-white rounded-2xl p-4 border border-slate-150 shadow-xs flex flex-col gap-3">
            {isSearchResultsSuggestion && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex gap-2 text-slate-700 text-xs leading-relaxed">
                <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-slate-800">一致する神社が直接は見つかりませんでした</p>
                  <p className="text-slate-500 mt-0.5">
                    部分一致や登録キーワードを曖昧に検索した結果、近い神社を<b>候補提示</b>しております。
                  </p>
                </div>
              </div>
            )}

            {!isGoogleSearchActive && (
              <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-3 flex flex-col gap-2">
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  現在、ローカルDB（APIクォータ消費なし）から <b>{dynamicResults.length}社</b> の候補を表示しています。Google Maps（全国対応）のデータベースからさらにオンライン検索しますか？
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
                  <p className="text-[10px] text-amber-600 text-center bg-amber-50 rounded-lg p-1 font-medium">
                    ℹ️ APIキー未設定のため、デモ用シミュレーション検索で体験できます
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <span>{isSearchResultsSuggestion ? '💡 候補提示の神社' : '🔍 神社検索結果'}</span>
                  <span className="bg-slate-100 text-slate-600 text-[10px] px-2 py-0.5 rounded-full font-bold">
                    {dynamicResults.length}社
                  </span>
                </h3>
                <p className="text-[9px] text-slate-400 mt-0.5">
                  {isSearchResultsSuggestion
                    ? '※ご希望の神社に近い候補がリストアップされています'
                    : '※一覧からタップすると地図上にプロットされます'}
                </p>
              </div>
              <button
                onClick={() => {
                  setDynamicResults([]);
                  setSearchStatus('idle');
                  setSearchQuery('');
                  setActiveRegion('ALL');
                  setSelectedShrine(null);
                  setIsSearchResultsSuggestion(false);
                }}
                className="text-[10px] text-[#C93B2B] font-semibold hover:underline cursor-pointer"
              >
                結果をクリア
              </button>
            </div>

            {/* List of 10 paginated results */}
            <div className="flex flex-col gap-1.5 max-h-[280px] overflow-y-auto pr-1">
              {dynamicResults.slice((searchPage - 1) * 10, searchPage * 10).map((shrine, index) => {
                const isSelected = selectedShrine?.id === shrine.id;
                const globalIndex = (searchPage - 1) * 10 + index + 1;
                return (
                  <button
                    key={shrine.id}
                    onClick={() => {
                      setSelectedShrine(shrine);
                    }}
                    className={`flex items-start gap-2.5 p-2 rounded-xl text-left transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-red-50/70 border-[#C93B2B] text-[#C93B2B]'
                        : 'bg-white border-slate-100 hover:bg-slate-50 hover:border-slate-200'
                    }`}
                  >
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md flex-shrink-0 text-center min-w-[22px] ${
                      isSelected ? 'bg-[#C93B2B] text-white' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {globalIndex}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-baseline gap-1">
                        <span className="text-xs font-bold truncate">{shrine.kanjiName}</span>
                        <span className="text-[8px] text-slate-400 flex-shrink-0 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">
                          {shrine.lineage}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 truncate mt-0.5">{shrine.address || '住所情報なし'}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Pagination Controls */}
            {dynamicResults.length > 10 && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] font-medium text-slate-600">
                <button
                  type="button"
                  disabled={searchPage === 1}
                  onClick={() => setSearchPage(prev => Math.max(prev - 1, 1))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-white cursor-pointer disabled:cursor-not-allowed font-semibold text-slate-700"
                >
                  前の10件
                </button>
                <span className="text-slate-500 text-xs">
                  {searchPage} / {Math.ceil(dynamicResults.length / 10)} ページ
                </span>
                <button
                  type="button"
                  disabled={searchPage >= Math.ceil(dynamicResults.length / 10)}
                  onClick={() => setSearchPage(prev => Math.min(prev + 1, Math.ceil(dynamicResults.length / 10)))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 transition-colors disabled:opacity-40 disabled:hover:bg-white cursor-pointer disabled:cursor-not-allowed font-semibold text-slate-700"
                >
                  次の10件
                </button>
              </div>
            )}
          </div>
        ) : null}

        {/* Theme Tours routes tab */}
        <div id="theme_routes_section" className="flex flex-col gap-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <Route className="w-4.5 h-4.5 text-[#C93B2B]" />
              <span>テーマ巡り・ご神徳周遊ルート</span>
            </h3>
            {routeAreaFilter === 'CUSTOM' && !showCreateRoute && (
              <button
                onClick={() => setShowCreateRoute(true)}
                className="text-[10px] font-bold text-[#C93B2B] hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                <span>独自ルート作成</span>
              </button>
            )}
          </div>

          {/* Area Switcher Tabs */}
          <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100">
            {[
              { id: 'ALL', label: '全国' },
              { id: 'KANTO', label: '関東' },
              { id: 'KANSAI', label: '関西' },
              { id: 'TOKAI', label: '東海' },
              { id: 'WEST', label: '中四国・九州' },
              { id: 'CUSTOM', label: 'マイカスタム' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setRouteAreaFilter(tab.id as any);
                  setSelectedRouteId(null); // Clear selected route when switching tabs for clean experience
                  setShowCreateRoute(false);
                }}
                className={`text-[10px] sm:text-[11px] font-bold px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-lg whitespace-nowrap cursor-pointer transition-all ${
                  routeAreaFilter === tab.id
                    ? 'bg-[#C93B2B] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Custom Route Builder Form */}
          {routeAreaFilter === 'CUSTOM' && showCreateRoute ? (
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col gap-3">
              <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
                  <span>カスタム周遊ルートの作成</span>
                </h4>
                <button
                  onClick={() => setShowCreateRoute(false)}
                  className="text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Title input */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">ルート名 *</label>
                <input
                  type="text"
                  value={newRouteTitle}
                  onChange={e => setNewRouteTitle(e.target.value)}
                  placeholder="例: 京都五山・名水ご縁巡り"
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#C93B2B]"
                />
              </div>

              {/* Description input */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">説明・見どころ *</label>
                <textarea
                  value={newRouteDescription}
                  onChange={e => setNewRouteDescription(e.target.value)}
                  placeholder="例: 京都市内の清らかな水流と伝統が息づく五社を巡り、開運と心のデトックスを体験するルート。"
                  rows={2}
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#C93B2B] resize-none"
                />
              </div>

              {/* Shrine Multi-Selector */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">
                  巡拝する神社を選択 * (2社以上選んでください)
                </label>
                <div className="max-h-36 overflow-y-auto bg-white border border-slate-200 rounded-lg p-2 flex flex-col gap-1">
                  {allShrines.map(shrine => {
                    const isChecked = newRouteShrineIds.includes(shrine.id);
                    return (
                      <button
                        key={shrine.id}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setNewRouteShrineIds(newRouteShrineIds.filter(id => id !== shrine.id));
                          } else {
                            setNewRouteShrineIds([...newRouteShrineIds, shrine.id]);
                          }
                        }}
                        className={`flex items-center justify-between text-left p-1.5 rounded text-[10px] transition-colors ${
                          isChecked ? 'bg-amber-50/50 text-[#C93B2B]' : 'hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="font-semibold">{shrine.kanjiName}</span>
                          <span className="text-[8px] text-slate-400">{shrine.address}</span>
                        </div>
                        <div className={`w-3.5 h-3.5 rounded border flex items-center justify-center ${
                          isChecked ? 'border-[#C93B2B] bg-[#C93B2B]' : 'border-slate-300 bg-white'
                        }`}>
                          {isChecked && <Check className="w-2.5 h-2.5 text-white" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Benefit Selection */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">主なご神徳・ご利益（複数選択可）</label>
                <div className="flex flex-wrap gap-1">
                  {['縁結び', '商売繁盛', '厄除開運', '学業成就', '勝負運', '身体健全'].map(tag => {
                    const isChecked = newRouteBenefits.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => {
                          if (isChecked) {
                            setNewRouteBenefits(newRouteBenefits.filter(t => t !== tag));
                          } else {
                            setNewRouteBenefits([...newRouteBenefits, tag]);
                          }
                        }}
                        className={`text-[9px] px-2 py-1 rounded-full border cursor-pointer transition-all ${
                          isChecked
                            ? 'bg-[#C93B2B] text-white border-[#C93B2B]'
                            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Badge input */}
              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-bold text-slate-500">コンプリート特典バッジ名</label>
                <input
                  type="text"
                  value={newRouteBadge}
                  onChange={e => setNewRouteBadge(e.target.value)}
                  placeholder="例: 京水巡礼の覇者"
                  className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#C93B2B]"
                />
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (!newRouteTitle.trim()) {
                      alert('ルート名を入力してください');
                      return;
                    }
                    if (newRouteShrineIds.length < 2) {
                      alert('参拝する神社を2社以上選択してください');
                      return;
                    }
                    
                    const newRoute: ThemeRoute = {
                      id: `custom_${Date.now()}`,
                      title: newRouteTitle.trim(),
                      description: newRouteDescription.trim() || 'ユーザーが作成したカスタム周遊ルートです。',
                      shrineIds: newRouteShrineIds,
                      benefits: newRouteBenefits.length > 0 ? newRouteBenefits : ['所願成就'],
                      badgeReward: newRouteBadge.trim() || 'カスタム巡拝王'
                    };

                    const updated = [...customRoutes, newRoute];
                    setCustomRoutes(updated);
                    saveCustomRoutes(updated);

                    // Reset form and close
                    setNewRouteTitle('');
                    setNewRouteDescription('');
                    setNewRouteShrineIds([]);
                    setNewRouteBenefits([]);
                    setNewRouteBadge('');
                    setShowCreateRoute(false);
                    
                    // Auto-select newly created route
                    setSelectedRouteId(newRoute.id);
                  }}
                  className="flex-1 bg-[#C93B2B] text-white hover:bg-[#A82E21] font-bold text-xs py-2 rounded-lg cursor-pointer transition-colors"
                >
                  ルートを保存して有効化
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateRoute(false)}
                  className="bg-slate-200 text-slate-700 hover:bg-slate-300 font-bold text-xs px-4 py-2 rounded-lg cursor-pointer transition-colors"
                >
                  キャンセル
                </button>
              </div>
            </div>
          ) : null}

          {/* Empty state for custom routes */}
          {routeAreaFilter === 'CUSTOM' && !showCreateRoute && customRoutes.length === 0 ? (
            <div className="p-6 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl flex flex-col items-center gap-2">
              <Route className="w-8 h-8 text-slate-300" />
              <h4 className="text-xs font-bold text-slate-700">マイカスタムルートはありません</h4>
              <p className="text-[10px] text-slate-400 max-w-[240px] leading-relaxed">
                「新全国神社検索」などで見つけた神社やお好みの名社を組み合わせて、自分だけの特別な参拝ルートを設計しましょう！
              </p>
              <button
                onClick={() => setShowCreateRoute(true)}
                className="mt-2 text-xs font-bold text-white bg-[#C93B2B] hover:bg-[#A82E21] px-3.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>新しいルートを作る</span>
              </button>
            </div>
          ) : null}

          {/* Create button if custom routes exist */}
          {routeAreaFilter === 'CUSTOM' && !showCreateRoute && customRoutes.length > 0 ? (
            <button
              onClick={() => setShowCreateRoute(true)}
              className="w-full text-xs font-bold text-[#C93B2B] border border-dashed border-[#C93B2B]/30 hover:border-[#C93B2B] bg-amber-50/10 hover:bg-amber-50/30 py-2.5 rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>新しいオリジナルルートを作成</span>
            </button>
          ) : null}

          {/* Render Route list */}
          <div className="flex flex-col gap-2">
            {!showCreateRoute && (() => {
              if (routeAreaFilter === 'ALL') return THEME_ROUTES.filter(r => r.id.startsWith('route_japan_'));
              if (routeAreaFilter === 'KANTO') return THEME_ROUTES.filter(r => r.id.startsWith('route_kanto_'));
              if (routeAreaFilter === 'KANSAI') return THEME_ROUTES.filter(r => r.id.startsWith('route_kansai_'));
              if (routeAreaFilter === 'TOKAI') return THEME_ROUTES.filter(r => r.id.startsWith('route_tokai_'));
              if (routeAreaFilter === 'WEST') return THEME_ROUTES.filter(r => r.id.startsWith('route_west_'));
              return customRoutes;
            })().map(route => {
              const isSelected = selectedRouteId === route.id;
              const isCustom = route.id.startsWith('custom_');
              return (
                <div
                  key={route.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isSelected ? 'border-[#C93B2B] bg-amber-50/10' : 'border-slate-150 bg-white'
                  }`}
                >
                  <div className="flex justify-between items-start gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-1.5">
                        <h4 className="text-xs font-bold text-slate-900">{route.title}</h4>
                        {isCustom && (
                          <span className="text-[8px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-bold uppercase">
                            カスタム
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{route.description}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <button
                        onClick={() => {
                          setSelectedRouteId(isSelected ? null : route.id);
                          setActiveRegion('ALL'); // Reset standard region bounds to prioritize route-focused bounds
                          setSelectedShrine(null);
                          setDynamicResults([]); // Reset search
                        }}
                        className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#C93B2B] text-white' : 'bg-slate-100 text-slate-800 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? '範囲解除' : 'ルート適用'}
                      </button>
                      {isCustom && (
                        <div className="flex items-center gap-1">
                          {deleteConfirmId === route.id ? (
                            <div className="flex items-center gap-1 bg-red-50 border border-red-200 rounded-lg p-1 animate-pulse">
                              <span className="text-[9px] text-red-600 font-bold px-1">削除？</span>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  const updated = customRoutes.filter(r => r.id !== route.id);
                                  setCustomRoutes(updated);
                                  saveCustomRoutes(updated);
                                  if (selectedRouteId === route.id) {
                                    setSelectedRouteId(null);
                                  }
                                  setDeleteConfirmId(null);
                                }}
                                className="bg-red-500 hover:bg-red-600 text-white font-bold text-[8px] px-1.5 py-0.5 rounded cursor-pointer transition-colors"
                              >
                                はい
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteConfirmId(null);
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
                                setDeleteConfirmId(route.id);
                              }}
                              className="text-slate-400 hover:text-red-500 transition-colors p-1 cursor-pointer"
                              title="削除"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5 mt-3 pt-3 border-t border-slate-100">
                    {route.shrineIds.map(shrineId => {
                      const shrineObj = allShrines.find(s => s.id === shrineId);
                      const visited = visitedShrineIds.has(shrineId);
                      return (
                        <span
                          key={shrineId}
                          onClick={() => {
                            if (shrineObj) {
                              setSelectedShrine(shrineObj);
                              // Auto select matching region bounds for this shrine
                              if (shrineObj.region.includes('関東')) setActiveRegion('KANTO');
                              else if (shrineObj.region.includes('関西') || shrineObj.region.includes('京都') || shrineObj.region.includes('大阪') || shrineObj.region.includes('奈良') || shrineObj.region.includes('和歌山')) setActiveRegion('KANSAI');
                              else if (shrineObj.region.includes('東海') || shrineObj.region.includes('三重') || shrineObj.region.includes('長野') || shrineObj.region.includes('山梨') || shrineObj.region.includes('愛知')) setActiveRegion('TOKAI');
                              else if (shrineObj.region.includes('中国') || shrineObj.region.includes('広島') || shrineObj.region.includes('島根') || shrineObj.region.includes('福岡') || shrineObj.region.includes('大分') || shrineObj.region.includes('香川')) setActiveRegion('CHUGOKU');
                              setDynamicResults([]); // Clear search to focus on targeted tour shrine
                            }
                          }}
                          className={`text-[10px] px-2 py-0.5 rounded cursor-pointer flex items-center gap-1 transition-colors ${
                            visited ? 'bg-emerald-50 text-emerald-800 font-semibold' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                          }`}
                        >
                          {shrineObj ? shrineObj.kanjiName : '未知の神社'}
                          {visited && <Check className="w-2.5 h-2.5 text-emerald-600" />}
                        </span>
                      );
                    })}
                  </div>

                  {route.benefits && route.benefits.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {route.benefits.map(b => (
                        <span key={b} className="text-[8px] bg-slate-50 text-slate-400 px-1.5 py-0.2 rounded">
                          {b}
                        </span>
                      ))}
                      {route.badgeReward && (
                        <span className="text-[8px] bg-amber-50 text-amber-700 border border-amber-200/50 px-1.5 py-0.2 rounded font-medium flex items-center gap-0.5">
                          🏅 {route.badgeReward}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </APIProvider>
  );
}
