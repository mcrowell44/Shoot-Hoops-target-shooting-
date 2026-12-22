import {
  ARCHETYPES,
  CareerStats,
  DEFAULT_SAVE,
  MatchRecord,
  PlayerProfile,
  SKIN_TONES,
  SaveData,
} from './types';

const STORAGE_KEY = 'nyc_park_hoops_save_v1';

export function cloneDefaultSave(): SaveData {
  return {
    profile: { ...DEFAULT_SAVE.profile },
    stats: {
      ...DEFAULT_SAVE.stats,
      matchHistory: [],
    },
  };
}

export function loadSaveData(): SaveData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultSave();
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const rawProfile: Partial<PlayerProfile> = parsed.profile ?? {};
    const validArch =
      rawProfile.archetypeId &&
      ARCHETYPES.some((a) => a.id === rawProfile.archetypeId)
        ? rawProfile.archetypeId
        : DEFAULT_SAVE.profile.archetypeId;
    const rawSkin =
      typeof rawProfile.skinIndex === 'number' &&
      rawProfile.skinIndex >= 0 &&
      rawProfile.skinIndex < SKIN_TONES.length
        ? rawProfile.skinIndex
        : DEFAULT_SAVE.profile.skinIndex;
    const lighting = rawProfile.lighting === 'sunset' ? 'sunset' : 'day';
    const audioEnabled =
      typeof rawProfile.audioEnabled === 'boolean'
        ? rawProfile.audioEnabled
        : DEFAULT_SAVE.profile.audioEnabled;

    const rawStats: Partial<CareerStats> = parsed.stats ?? {};
    const history: MatchRecord[] = Array.isArray(rawStats.matchHistory)
      ? rawStats.matchHistory.slice(0, 50).map((entry: Partial<MatchRecord>, index: number) => ({
          id: entry.id || `match-${index}-${entry.date || 'old'}`,
          date: String(entry.date || ''),
          result: entry.result === 'WIN' ? 'WIN' : 'LOSS',
          makes: Number(entry.makes) || 0,
          misses: Number(entry.misses) || 0,
          pct: String(entry.pct ?? '0.0'),
          bestStreak: Number(entry.bestStreak) || 0,
        }))
      : [];

    return {
      profile: {
        archetypeId: validArch,
        skinIndex: rawSkin,
        lighting,
        audioEnabled,
      },
      stats: {
        wins: Number(rawStats.wins) || 0,
        losses: Number(rawStats.losses) || 0,
        totalMakes: Number(rawStats.totalMakes) || 0,
        totalMisses: Number(rawStats.totalMisses) || 0,
        allTimeBestStreak: Number(rawStats.allTimeBestStreak) || 0,
        matchHistory: history,
      },
    };
  } catch {
    return cloneDefaultSave();
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}
