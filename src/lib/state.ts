import { VisitLog, Mission, UserStats, Shrine } from '../types';
import { DEFAULT_MISSIONS, SHRINES, DEITIES } from '../data/shrines';

const STORAGE_KEYS = {
  VISIT_LOGS: 'shinjunj_visit_logs',
  MISSIONS: 'shinjunj_missions',
  USER_INTERESTS: 'shinjunj_interests',
  CUSTOM_SHRINES: 'shinjunj_custom_shrines',
  USER_PROFILE: 'shinjunj_user_profile',
  GUIDES_DISABLED: 'shinjunj_guides_disabled'
};

export interface UserProfile {
  name: string;
  targetVisits: number;
  favRegion: string;
}

export interface GuidesDisabled {
  home: boolean;
  map: boolean;
  record: boolean;
  chat: boolean;
  encyclopedia: boolean;
  mypage: boolean;
  settings: boolean;
}

export function getUserProfile(): UserProfile {
  const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      // fallback
    }
  }
  return {
    name: '神巡 参拝者',
    targetVisits: 10,
    favRegion: '全国'
  };
}

export function saveUserProfile(profile: UserProfile) {
  localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
}

export function getGuidesDisabled(): GuidesDisabled {
  const data = localStorage.getItem(STORAGE_KEYS.GUIDES_DISABLED);
  if (data) {
    try {
      return JSON.parse(data);
    } catch (e) {
      // fallback
    }
  }
  return {
    home: false,
    map: false,
    record: false,
    chat: false,
    encyclopedia: false,
    mypage: false,
    settings: false
  };
}

export function saveGuidesDisabled(guides: GuidesDisabled) {
  localStorage.setItem(STORAGE_KEYS.GUIDES_DISABLED, JSON.stringify(guides));
}

export function setGuideDisabled(tab: string, isDisabled: boolean) {
  const current = getGuidesDisabled();
  const updated = { ...current, [tab]: isDisabled };
  saveGuidesDisabled(updated);
}


export function getSavedCustomShrines(): Shrine[] {
  const data = localStorage.getItem(STORAGE_KEYS.CUSTOM_SHRINES);
  return data ? JSON.parse(data) : [];
}

export function saveCustomShrines(shrines: Shrine[]) {
  localStorage.setItem(STORAGE_KEYS.CUSTOM_SHRINES, JSON.stringify(shrines));
}

export function addCustomShrine(shrine: Shrine) {
  const current = getSavedCustomShrines();
  if (!current.some(s => s.id === shrine.id)) {
    saveCustomShrines([...current, shrine]);
  }
}

export function getAllShrines(): Shrine[] {
  return [...SHRINES, ...getSavedCustomShrines()];
}

export function getSavedLogs(): VisitLog[] {
  const data = localStorage.getItem(STORAGE_KEYS.VISIT_LOGS);
  return data ? JSON.parse(data) : [];
}

export function saveLogs(logs: VisitLog[]) {
  localStorage.setItem(STORAGE_KEYS.VISIT_LOGS, JSON.stringify(logs));
}

export function getSavedMissions(): Mission[] {
  const data = localStorage.getItem(STORAGE_KEYS.MISSIONS);
  if (data) {
    return JSON.parse(data);
  }
  return DEFAULT_MISSIONS;
}

export function saveMissions(missions: Mission[]) {
  localStorage.setItem(STORAGE_KEYS.MISSIONS, JSON.stringify(missions));
}

export function getSavedInterests(): string[] {
  const data = localStorage.getItem(STORAGE_KEYS.USER_INTERESTS);
  return data ? JSON.parse(data) : []; // defaults
}

export function saveInterests(interests: string[]) {
  localStorage.setItem(STORAGE_KEYS.USER_INTERESTS, JSON.stringify(interests));
}

export function calculateStats(logs: VisitLog[]): UserStats {
  const totalVisits = logs.length;
  const uniqueShrines = new Set(logs.map(l => l.shrineId));
  const goshuinCount = uniqueShrines.size;

  // Find which deities have been "encountered" (at least one visited shrine contains their id)
  const encounteredDeities = new Set<string>();
  const visitedShrineIds = Array.from(uniqueShrines);
  const allShrines = getAllShrines();
  
  visitedShrineIds.forEach(shrineId => {
    const shrine = allShrines.find(s => s.id === shrineId);
    if (shrine) {
      shrine.mainDeityIds.forEach(deityId => {
        encounteredDeities.add(deityId);
      });
    }
  });

  const unlockedDeityCount = encounteredDeities.size;

  // Calculate lineage completion using actual national shrine counts as total (分母)
  const lineageCounts: { [key: string]: { visited: number; total: number } } = {
    '稲荷系': { visited: 0, total: 32000 },
    '伊勢系 (神明)': { visited: 0, total: 18000 },
    '出雲系': { visited: 0, total: 3000 },
    '天神系': { visited: 0, total: 12000 },
    '八幡系': { visited: 0, total: 24000 },
    '宗像・厳島系': { visited: 0, total: 8500 }
  };

  // Populate visited values
  visitedShrineIds.forEach(shrineId => {
    const shrine = allShrines.find(s => s.id === shrineId);
    if (shrine && lineageCounts[shrine.lineage]) {
      lineageCounts[shrine.lineage].visited += 1;
    }
  });

  return {
    totalVisits,
    goshuinCount,
    unlockedDeityCount,
    lineageProgress: lineageCounts
  };
}

export function updateMissionsProgress(logs: VisitLog[], currentMissions: Mission[]): { updatedMissions: Mission[], newlyCompleted: Mission[] } {
  const stats = calculateStats(logs);
  const uniqueShrines = new Set(logs.map(l => l.shrineId));
  const visitedShrineIds = Array.from(uniqueShrines);
  const allShrines = getAllShrines();

  const newlyCompleted: Mission[] = [];
  const updated = currentMissions.map(mission => {
    if (mission.isCompleted) return mission;

    let currentProgress = 0;

    if (mission.type === 'total_visits') {
      currentProgress = logs.length;
    } else if (mission.type === 'lineage_complete' && mission.targetLineage) {
      // Find how many unique shrines of this lineage have been visited
      const targetLineage = mission.targetLineage;
      currentProgress = visitedShrineIds.filter(id => {
        const s = allShrines.find(shrine => shrine.id === id);
        return s && s.lineage === targetLineage;
      }).length;
    } else if (mission.type === 'emotional_diversity') {
      // Find unique emotional tags used in any logs
      const allTags = new Set<string>();
      logs.forEach(l => l.emotionalTags.forEach(t => allTags.add(t)));
      currentProgress = allTags.size;
    }

    const isCompleted = currentProgress >= mission.targetCount;
    if (isCompleted && !mission.isCompleted) {
      newlyCompleted.push({ ...mission, currentCount: currentProgress, isCompleted: true });
    }

    return {
      ...mission,
      currentCount: Math.min(currentProgress, mission.targetCount),
      isCompleted
    };
  });

  return {
    updatedMissions: updated,
    newlyCompleted
  };
}
