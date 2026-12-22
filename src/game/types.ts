export type ArchetypeId = 'girl_pigtails' | 'boy' | 'adult_20s' | 'gentleman_30s';

export type LightingMode = 'day' | 'sunset';

export type GameState = 'MENU' | 'READY' | 'PLAYING' | 'PAUSED' | 'GAMEOVER';

export interface Archetype {
  id: ArchetypeId;
  label: string;
  jersey: string;
  trim: string;
  number: string;
  hair: string;
  scale: number;
}

export interface PlayerProfile {
  archetypeId: ArchetypeId;
  skinIndex: number;
  lighting: LightingMode;
  audioEnabled: boolean;
}

export interface MatchRecord {
  id: string;
  date: string;
  result: 'WIN' | 'LOSS';
  makes: number;
  misses: number;
  pct: string;
  bestStreak: number;
}

export interface CareerStats {
  wins: number;
  losses: number;
  totalMakes: number;
  totalMisses: number;
  allTimeBestStreak: number;
  matchHistory: MatchRecord[];
}

export interface SaveData {
  profile: PlayerProfile;
  stats: CareerStats;
}

export interface LiveMatchState {
  makes: number;
  misses: number;
  currentStreak: number;
  bestMatchStreak: number;
}

export interface MatchOutcome extends LiveMatchState {
  won: boolean;
  pct: number;
}

export const TARGET_MAKES = 10;
export const MAX_MISSES = 5;

export const ARCHETYPES: Archetype[] = [
  {
    id: 'girl_pigtails',
    label: 'Girl (Pigtails)',
    jersey: '#ec4899',
    trim: '#fbcfe8',
    number: '11',
    hair: '#271710',
    scale: 0.9,
  },
  {
    id: 'boy',
    label: 'Boy',
    jersey: '#3b82f6',
    trim: '#bfdbfe',
    number: '7',
    hair: '#1c1917',
    scale: 0.92,
  },
  {
    id: 'adult_20s',
    label: '20s Hooper',
    jersey: '#f97316',
    trim: '#fed7aa',
    number: '23',
    hair: '#18181b',
    scale: 1.0,
  },
  {
    id: 'gentleman_30s',
    label: '30s OG',
    jersey: '#10b981',
    trim: '#a7f3d0',
    number: '34',
    hair: '#374151',
    scale: 1.04,
  },
];

export const SKIN_TONES: { hex: string; name: string }[] = [
  { hex: '#fce0c8', name: 'Fair' },
  { hex: '#e6b89c', name: 'Light-Medium' },
  { hex: '#c68652', name: 'Medium' },
  { hex: '#8d5524', name: 'Deep' },
  { hex: '#4a2c18', name: 'Rich Dark' },
];

export const DEFAULT_SAVE: SaveData = {
  profile: {
    archetypeId: 'girl_pigtails',
    skinIndex: 2,
    lighting: 'day',
    audioEnabled: true,
  },
  stats: {
    wins: 0,
    losses: 0,
    totalMakes: 0,
    totalMisses: 0,
    allTimeBestStreak: 0,
    matchHistory: [],
  },
};

export function getHeatTier(streak: number): 0 | 1 | 2 | 3 {
  if (streak >= 5) return 3;
  if (streak === 4) return 2;
  if (streak === 3) return 1;
  return 0;
}
