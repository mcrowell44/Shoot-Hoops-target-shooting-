import { Flame, Pause, X } from 'lucide-react';
import {
  GameState,
  LiveMatchState,
  MAX_MISSES,
  TARGET_MAKES,
  getHeatTier,
} from '../game/types';

interface GameHudProps {
  gameState: GameState;
  match: LiveMatchState;
  onStartShooting: () => void;
  onPause: () => void;
}

export function GameHud({
  gameState,
  match,
  onStartShooting,
  onPause,
}: GameHudProps) {
  const attempts = match.makes + match.misses;
  const fgPct = attempts > 0 ? Math.round((match.makes / attempts) * 100) : 0;
  const heatTier = getHeatTier(match.currentStreak);

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
      {/* Top Scoreboard Bar */}
      <div className="mx-auto flex w-full max-w-xl items-start justify-between gap-3">
        {/* Baskets Score Panel */}
        <div className="rounded-2xl border border-white/15 bg-slate-950/80 px-4 py-2.5 shadow-xl backdrop-blur-md">
          <div className="text-[11px] font-semibold tracking-wide text-orange-400">
            Baskets
          </div>
          <div className="mt-0.5 flex items-baseline gap-1 font-mono tabular-nums">
            <span className="text-2xl font-bold leading-none text-white">
              {match.makes}
            </span>
            <span className="text-sm font-semibold text-slate-400">
              /{TARGET_MAKES}
            </span>
          </div>
          <div className="mt-0.5 font-mono text-[11px] font-semibold text-slate-300 tabular-nums">
            {fgPct}% FG
          </div>
        </div>

        {/* Center Heat / Streak Indicator (only visible on 3x+ streaks) */}
        <div
          className={`flex items-center gap-1.5 rounded-xl border px-3.5 py-2 shadow-xl backdrop-blur-md transition-opacity duration-200 ${
            heatTier >= 3
              ? 'animate-fire border-amber-400/60 bg-orange-950/90 text-amber-200'
              : heatTier >= 1
                ? 'border-orange-500/50 bg-slate-950/85 text-orange-300'
                : 'border-transparent bg-transparent opacity-0'
          }`}
          aria-live="polite"
        >
          <Flame className="h-4 w-4 shrink-0 text-orange-400" aria-hidden="true" />
          <span className="whitespace-nowrap font-mono text-sm font-bold tabular-nums">
            {heatTier >= 3
              ? `${match.currentStreak}x On Fire`
              : heatTier === 2
                ? `${match.currentStreak}x Heating`
                : `${match.currentStreak}x Streak`}
          </span>
        </div>

        {/* Misses Tracker & Pause Button */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className="rounded-2xl border border-white/15 bg-slate-950/80 px-3.5 py-2.5 shadow-xl backdrop-blur-md">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold tracking-wide text-rose-400">
                Misses
              </span>
              <span className="font-mono text-[11px] font-bold text-slate-300 tabular-nums">
                {match.misses}/{MAX_MISSES}
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-1.5" aria-label={`${match.misses} of ${MAX_MISSES} misses`}>
              {Array.from({ length: MAX_MISSES }).map((_, idx) => {
                const missed = idx < match.misses;
                return (
                  <span
                    key={idx}
                    className={`flex h-4 w-4 items-center justify-center rounded-full border transition-colors ${
                      missed
                        ? 'border-rose-400 bg-rose-500/90 text-white'
                        : 'border-white/25 bg-white/10 text-transparent'
                    }`}
                  >
                    <X className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />
                  </span>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={onPause}
            aria-label="Pause match"
            className="flex h-12 w-12 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-white/15 bg-slate-950/80 text-white shadow-xl backdrop-blur-md transition hover:bg-slate-800/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400 active:scale-95"
          >
            <Pause className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Ready State CTA */}
      {gameState === 'READY' && (
        <div className="pointer-events-auto mb-28 flex flex-col items-center">
          <button
            type="button"
            onClick={onStartShooting}
            className="cursor-pointer whitespace-nowrap rounded-2xl border border-orange-300/40 bg-gradient-to-r from-orange-500 to-amber-500 px-10 py-4 font-display text-3xl font-extrabold tracking-wide text-slate-950 shadow-[0_12px_36px_rgba(249,115,22,0.45)] transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-95"
          >
            TAP GO!
          </button>
          <p className="mt-3 rounded-lg bg-slate-950/75 px-3.5 py-1.5 text-xs font-medium text-slate-100 backdrop-blur-sm">
            Tap anywhere or press Space to shoot when the rim lines up
          </p>
        </div>
      )}
    </div>
  );
}
