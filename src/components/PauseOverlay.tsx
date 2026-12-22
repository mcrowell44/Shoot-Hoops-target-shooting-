import { Home, Play, RotateCcw } from 'lucide-react';

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
  onMainMenu: () => void;
}

export function PauseOverlay({
  onResume,
  onRestart,
  onMainMenu,
}: PauseOverlayProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-title"
    >
      <div className="w-full max-w-xs rounded-3xl border border-white/15 bg-slate-950/95 p-6 text-center shadow-2xl">
        <h2
          id="pause-title"
          className="font-display text-3xl font-extrabold tracking-wide text-white"
        >
          PAUSED
        </h2>
        <p className="mt-1 text-xs text-slate-400">
          Catch your breath on the sideline
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onResume}
            className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-orange-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <Play className="h-4 w-4 fill-slate-950" aria-hidden="true" />
            <span>Resume</span>
          </button>
          <button
            type="button"
            onClick={onRestart}
            className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-400"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>Restart Match</span>
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-rose-500/25 bg-rose-500/15 px-5 py-3 text-sm font-semibold text-rose-200 transition hover:bg-rose-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Main Menu</span>
          </button>
        </div>
      </div>
    </div>
  );
}
