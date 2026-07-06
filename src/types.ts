export interface Shrine {
  id: string;
  name: string;
  kanjiName: string;
  latitude: number;
  longitude: number;
  mainDeityIds: string[];
  benefits: string[];
  history: string;
  description: string;
  imageUrl: string;
  region: string;
  lineage: string; // e.g., "稲荷系", "八幡系", "伊勢系", "天神系", "出雲系"
  address: string;
  search_keywords?: string[];
}

export interface Deity {
  id: string;
  name: string;
  kanjiName: string;
  title: string;
  story: string; // Shinto mythology story
  benefits: string[];
  lineage: string;
  parentIds?: string[];
  spouseIds?: string[];
  siblingIds?: string[];
  relatedShrineIds: string[];
}

export interface DeityRelationship {
  id: string;
  fromId: string;
  toId: string;
  type: 'parent-child' | 'spouse' | 'sibling' | 'alliance' | 'general';
  description: string;
}

export interface VisitLog {
  id: string;
  shrineId: string;
  shrineName: string;
  date: string;
  photoUrl: string; // Base64 or preset image
  emotionalTags: string[];
  memo: string;
  goshuinStampUrl?: string;
  createdAt: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  targetCount: number;
  currentCount: number;
  type: 'total_visits' | 'lineage_complete' | 'emotional_diversity' | 'theme_route';
  targetLineage?: string;
  isCompleted: boolean;
  badgeName: string;
  badgeIcon: string;
}

export interface ThemeRoute {
  id: string;
  title: string;
  description: string;
  shrineIds: string[];
  benefits: string[];
  badgeReward: string;
}

export interface UserStats {
  totalVisits: number;
  goshuinCount: number;
  unlockedDeityCount: number;
  lineageProgress: { [key: string]: { visited: number; total: number } };
}
