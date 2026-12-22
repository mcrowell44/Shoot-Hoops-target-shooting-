import { Flame, Home, RotateCcw, Share2, Trophy } from 'lucide-react';
import { MAX_MISSES, MatchOutcome, TARGET_MAKES } from '../game/types';

interface EndOverlayProps {
  outcome: MatchOutcome;
  onPlayAgain: () => void;
  onShareResult: () => void;
  onMainMenu: () => void;
}

export function EndOverlay({
  outcome,
  onPlayAgain,
  onShareResult,
  onMainMenu,
}: EndOverlayProps) {
  const roundedPct = Math.round(outcome.pct);

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="end-title"
    >
      <div className="w-full max-w-sm rounded-3xl border border-white/15 bg-slate-950/95 p-6 text-center shadow-2xl">
        <div
          className={`inline-flex items-center gap-1.5 text-xs font-bold tracking-wide ${
            outcome.won ? 'text-emerald-400' : 'text-rose-400'
          }`}
        >
          {outcome.won && <Trophy className="h-4 w-4" aria-hidden="true" />}
          <span>{outcome.won ? 'Victory' : 'Eliminated'}</span>
        </div>

        <h2
          id="end-title"
          className="mt-1 font-display text-4xl font-extrabold tracking-wide text-white"
        >
          {outcome.won ? 'MATCH WON' : 'GAME OVER'}
        </h2>
        <p className="mt-1 text-xs text-slate-300">
          {outcome.won
            ? `You sunk ${TARGET_MAKES} baskets before ${MAX_MISSES} misses.`
            : `You reached ${MAX_MISSES} misses. Run it back!`}
        </p>

        {/* Match Summary Stats */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80">
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-400">Score</div>
            <div className="mt-1 font-mono text-xl font-bold text-white tabular-nums">
              {outcome.makes}/{TARGET_MAKES}
            </div>
          </div>
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-400">FG %</div>
            <div className="mt-1 font-mono text-xl font-bold text-orange-400 tabular-nums">
              {roundedPct}%
            </div>
          </div>
          <div className="p-3">
            <div className="text-[11px] font-medium text-slate-400">Streak</div>
            <div className="mt-1 flex items-center justify-center gap-1 font-mono text-xl font-bold text-amber-400 tabular-nums">
              <span>{outcome.bestMatchStreak}</span>
              <Flame className="h-4 w-4 text-orange-400" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-6 py-3.5 font-display text-2xl font-extrabold tracking-wide text-slate-950 shadow-lg transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:scale-[0.99]"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            <span>PLAY AGAIN</span>
          </button>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={onShareResult}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-400/25 bg-sky-500/15 px-4 py-2.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Share Score</span>
            </button>
            <button
              type="button"
              onClick={onMainMenu}
              className="flex flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Main Menu</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
