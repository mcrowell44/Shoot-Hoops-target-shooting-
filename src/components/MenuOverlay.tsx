import { useState } from 'react';
import {
  Flame,
  Play,
  RotateCcw,
  Save,
  Share2,
  Sun,
  Sunset,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ARCHETYPES,
  ArchetypeId,
  CareerStats,
  PlayerProfile,
  SKIN_TONES,
  TARGET_MAKES,
} from '../game/types';
import { CharacterPreview } from './CharacterPreview';

interface MenuOverlayProps {
  profile: PlayerProfile;
  stats: CareerStats;
  onSelectArchetype: (id: ArchetypeId) => void;
  onSelectSkin: (index: number) => void;
  onSaveProfile: () => void;
  onResetProfile: () => void;
  onToggleLighting: () => void;
  onToggleAudio: () => void;
  onClearHistory: () => void;
  onPlay: () => void;
  onInviteFriends: () => void;
}

export function MenuOverlay({
  profile,
  stats,
  onSelectArchetype,
  onSelectSkin,
  onSaveProfile,
  onResetProfile,
  onToggleLighting,
  onToggleAudio,
  onClearHistory,
  onPlay,
  onInviteFriends,
}: MenuOverlayProps) {
  const [activeTab, setActiveTab] = useState<'customize' | 'stats'>('customize');

  const totalAttempts = stats.totalMakes + stats.totalMisses;
  const careerPct =
    totalAttempts > 0
      ? `${((stats.totalMakes / totalAttempts) * 100).toFixed(1)}%`
      : '0.0%';

  const activeSkinName = SKIN_TONES[profile.skinIndex]?.name ?? 'Medium';

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-[3px]">
      <div className="hoops-scroll flex max-h-[92vh] w-full max-w-md flex-col overflow-y-auto rounded-3xl border border-white/15 bg-slate-950/90 p-5 shadow-2xl backdrop-blur-xl sm:p-6">
        {/* Header Row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-extrabold leading-none tracking-tight text-white">
              Shoot Hoops App
            </h1>
            <p className="mt-1.5 text-xs font-medium text-slate-300">
              NYC Park Court · First to 10 baskets before 5 misses
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleLighting}
            aria-label={`Switch court lighting from ${profile.lighting}`}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            {profile.lighting === 'sunset' ? (
              <>
                <Sunset className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                <span>Sunset</span>
              </>
            ) : (
              <>
                <Sun className="h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
                <span>Day</span>
              </>
            )}
          </button>
        </div>

        {/* Segmented Control Tabs */}
        <div
          className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-slate-900 p-1"
          role="tablist"
          aria-label="Menu sections"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'customize'}
            onClick={() => setActiveTab('customize')}
            className={`cursor-pointer whitespace-nowrap rounded-lg py-2 text-xs font-bold transition ${
              activeTab === 'customize'
                ? 'bg-orange-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Player Setup
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'stats'}
            onClick={() => setActiveTab('stats')}
            className={`cursor-pointer whitespace-nowrap rounded-lg py-2 text-xs font-bold transition ${
              activeTab === 'stats'
                ? 'bg-orange-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Stats &amp; History
          </button>
        </div>

        {/* Tab Panel: Player Setup */}
        {activeTab === 'customize' ? (
          <div className="mt-4 flex flex-col gap-4">
            {/* Live Preview Viewport */}
            <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-sky-950/60 via-slate-900/75 to-slate-950/95 py-2">
              <CharacterPreview
                archetypeId={profile.archetypeId}
                skinIndex={profile.skinIndex}
              />
              <span className="absolute right-3 bottom-2 text-[11px] font-medium text-slate-400">
                Live Preview
              </span>
            </div>

            {/* Archetype Selection */}
            <div>
              <div className="mb-2 text-xs font-semibold text-slate-300">
                Select Character
              </div>
              <div className="grid grid-cols-2 gap-2">
                {ARCHETYPES.map((arch) => {
                  const selected = profile.archetypeId === arch.id;
                  return (
                    <button
                      key={arch.id}
                      type="button"
                      onClick={() => onSelectArchetype(arch.id)}
                      className={`cursor-pointer whitespace-nowrap rounded-xl border px-3 py-2.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
                        selected
                          ? 'border-orange-400 bg-orange-500/20 text-white'
                          : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {arch.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Skin Tone Selection (5 Shades) */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">Skin Tone</span>
                <span className="text-slate-400">{activeSkinName}</span>
              </div>
              <div className="flex items-center justify-between gap-2 rounded-xl bg-slate-900/90 px-3 py-2.5">
                {SKIN_TONES.map((tone, idx) => {
                  const selected = profile.skinIndex === idx;
                  return (
                    <button
                      key={tone.hex}
                      type="button"
                      onClick={() => onSelectSkin(idx)}
                      aria-label={`Select ${tone.name} skin tone`}
                      aria-pressed={selected}
                      style={{ backgroundColor: tone.hex }}
                      className={`h-9 w-9 cursor-pointer rounded-full transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 ${
                        selected
                          ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-slate-900'
                          : 'opacity-85 hover:opacity-100'
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Profile Save / Reset */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onSaveProfile}
                className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Save Profile</span>
              </button>
              <button
                type="button"
                onClick={onResetProfile}
                className="flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-rose-500/25 bg-rose-500/15 px-4 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        ) : (
          /* Tab Panel: Stats & History */
          <div className="mt-4 flex flex-col gap-4">
            <div className="grid grid-cols-2 divide-x divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80">
              <div className="p-3.5 text-center">
                <div className="text-[11px] font-medium text-slate-400">
                  Record (W-L)
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
                  {stats.wins} - {stats.losses}
                </div>
              </div>
              <div className="p-3.5 text-center">
                <div className="text-[11px] font-medium text-slate-400">
                  Career FG%
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-orange-400 tabular-nums">
                  {careerPct}
                </div>
              </div>
              <div className="p-3.5 text-center">
                <div className="text-[11px] font-medium text-slate-400">
                  Total Makes
                </div>
                <div className="mt-1 font-mono text-xl font-bold text-emerald-400 tabular-nums">
                  {stats.totalMakes}
                </div>
              </div>
              <div className="p-3.5 text-center">
                <div className="text-[11px] font-medium text-slate-400">
                  Best Streak
                </div>
                <div className="mt-1 flex items-center justify-center gap-1 font-mono text-xl font-bold text-amber-400 tabular-nums">
                  <span>{stats.allTimeBestStreak}</span>
                  <Flame className="h-4 w-4 text-orange-400" aria-hidden="true" />
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-300">
                  Match History
                </span>
                {stats.matchHistory.length > 0 && (
                  <button
                    type="button"
                    onClick={onClearHistory}
                    className="flex cursor-pointer items-center gap-1 text-xs font-semibold text-rose-400 transition hover:text-rose-300"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                    <span>Clear Data</span>
                  </button>
                )}
              </div>

              <div className="hoops-scroll max-h-44 divide-y divide-white/10 overflow-y-auto rounded-xl border border-white/10 bg-slate-900/70">
                {stats.matchHistory.length === 0 ? (
                  <div className="px-4 py-6 text-center text-xs text-slate-400">
                    No matches played yet. Step onto the court to start your record.
                  </div>
                ) : (
                  stats.matchHistory.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between px-3.5 py-2.5 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-bold ${
                            m.result === 'WIN'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                          }`}
                        >
                          {m.result}
                        </span>
                        <span className="text-slate-500">·</span>
                        <span className="text-slate-400">{m.date}</span>
                      </div>
                      <div className="flex items-center gap-3 font-mono tabular-nums">
                        <span className="text-slate-200">
                          {m.makes}/{TARGET_MAKES} ({Math.round(Number(m.pct))}%)
                        </span>
                        <span className="font-bold text-amber-400">
                          {m.bestStreak}x
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* Primary Play & Utility Actions */}
        <div className="mt-5 flex flex-col gap-2.5 border-t border-white/10 pt-4">
          <button
            type="button"
            onClick={onPlay}
            className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-6 py-3.5 font-display text-2xl font-extrabold tracking-wide text-slate-950 shadow-lg transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.99]"
          >
            <Play className="h-5 w-5 fill-slate-950" aria-hidden="true" />
            <span>PLAY COURT</span>
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onInviteFriends}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-100 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Invite Friends</span>
            </button>
            <button
              type="button"
              onClick={onToggleAudio}
              className="flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-xs font-semibold text-slate-100 transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              {profile.audioEnabled ? (
                <>
                  <Volume2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                  <span>SFX On</span>
                </>
              ) : (
                <>
                  <VolumeX className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  <span>Muted</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
