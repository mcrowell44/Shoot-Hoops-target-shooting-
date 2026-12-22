import { useCallback, useEffect, useRef, useState } from 'react';
import { CourtCanvas } from './components/CourtCanvas';
import { EndOverlay } from './components/EndOverlay';
import { GameHud } from './components/GameHud';
import { MenuOverlay } from './components/MenuOverlay';
import { PauseOverlay } from './components/PauseOverlay';
import { hoopsAudio } from './game/audio';
import { cloneDefaultSave, loadSaveData, persistSaveData } from './game/storage';
import {
  ArchetypeId,
  DEFAULT_SAVE,
  GameState,
  LiveMatchState,
  MatchOutcome,
  SaveData,
  TARGET_MAKES,
} from './game/types';

export default function App() {
  const [saveData, setSaveData] = useState<SaveData>(() => loadSaveData());
  const [gameState, setGameState] = useState<GameState>('MENU');
  const [prePauseState, setPrePauseState] = useState<'READY' | 'PLAYING'>('PLAYING');
  const [matchKey, setMatchKey] = useState<number>(0);
  const [liveMatch, setLiveMatch] = useState<LiveMatchState>({
    makes: 0,
    misses: 0,
    currentStreak: 0,
    bestMatchStreak: 0,
  });
  const [lastOutcome, setLastOutcome] = useState<MatchOutcome | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Sync audio preference with Web Audio engine
  useEffect(() => {
    hoopsAudio.setEnabled(saveData.profile.audioEnabled);
  }, [saveData.profile.audioEnabled]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Keyboard shortcuts for Pause (Escape / P) and Ready start (Enter / Space)
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'p') {
        if (gameState === 'PLAYING' || gameState === 'READY') {
          setPrePauseState(gameState);
          setGameState('PAUSED');
        } else if (gameState === 'PAUSED') {
          setGameState(prePauseState);
        }
      } else if (
        gameState === 'READY' &&
        (e.code === 'Space' || e.code === 'Enter')
      ) {
        e.preventDefault();
        hoopsAudio.unlock();
        setGameState('PLAYING');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [gameState, prePauseState]);

  const updateAndPersist = useCallback((updater: (prev: SaveData) => SaveData) => {
    setSaveData((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const handleSelectArchetype = useCallback((archetypeId: ArchetypeId) => {
    setSaveData((prev) => ({
      ...prev,
      profile: { ...prev.profile, archetypeId },
    }));
  }, []);

  const handleSelectSkin = useCallback((skinIndex: number) => {
    setSaveData((prev) => ({
      ...prev,
      profile: { ...prev.profile, skinIndex },
    }));
  }, []);

  const handleSaveProfile = useCallback(() => {
    persistSaveData(saveData);
    showToast('Player profile saved');
  }, [saveData, showToast]);

  const handleResetProfile = useCallback(() => {
    updateAndPersist((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        archetypeId: DEFAULT_SAVE.profile.archetypeId,
        skinIndex: DEFAULT_SAVE.profile.skinIndex,
      },
    }));
    showToast('Profile reset to default');
  }, [updateAndPersist, showToast]);

  const handleToggleLighting = useCallback(() => {
    updateAndPersist((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        lighting: prev.profile.lighting === 'day' ? 'sunset' : 'day',
      },
    }));
  }, [updateAndPersist]);

  const handleToggleAudio = useCallback(() => {
    updateAndPersist((prev) => {
      const nextEnabled = !prev.profile.audioEnabled;
      hoopsAudio.setEnabled(nextEnabled);
      if (nextEnabled) hoopsAudio.unlock();
      return {
        ...prev,
        profile: { ...prev.profile, audioEnabled: nextEnabled },
      };
    });
  }, [updateAndPersist]);

  const handleClearHistory = useCallback(() => {
    updateAndPersist((prev) => ({
      ...prev,
      stats: cloneDefaultSave().stats,
    }));
    showToast('Match history cleared');
  }, [updateAndPersist, showToast]);

  const startNewMatch = useCallback(() => {
    hoopsAudio.unlock();
    persistSaveData(saveData);
    setLastOutcome(null);
    setLiveMatch({
      makes: 0,
      misses: 0,
      currentStreak: 0,
      bestMatchStreak: 0,
    });
    setMatchKey((k) => k + 1);
    setGameState('READY');
  }, [saveData]);

  const handleStartShooting = useCallback(() => {
    hoopsAudio.unlock();
    setGameState('PLAYING');
  }, []);

  const handlePause = useCallback(() => {
    if (gameState === 'PLAYING' || gameState === 'READY') {
      setPrePauseState(gameState);
      setGameState('PAUSED');
    }
  }, [gameState]);

  const handleResume = useCallback(() => {
    setGameState(prePauseState);
  }, [prePauseState]);

  const handleMainMenu = useCallback(() => {
    setGameState('MENU');
  }, []);

  const handleMatchEnd = useCallback(
    (outcome: MatchOutcome) => {
      setLastOutcome(outcome);
      setGameState('GAMEOVER');

      updateAndPersist((prev) => {
        const nextHistory = [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            date: new Date().toLocaleDateString(),
            result: outcome.won ? ('WIN' as const) : ('LOSS' as const),
            makes: outcome.makes,
            misses: outcome.misses,
            pct: outcome.pct.toFixed(1),
            bestStreak: outcome.bestMatchStreak,
          },
          ...prev.stats.matchHistory,
        ].slice(0, 50);

        return {
          ...prev,
          stats: {
            wins: prev.stats.wins + (outcome.won ? 1 : 0),
            losses: prev.stats.losses + (outcome.won ? 0 : 1),
            totalMakes: prev.stats.totalMakes + outcome.makes,
            totalMisses: prev.stats.totalMisses + outcome.misses,
            allTimeBestStreak: Math.max(
              prev.stats.allTimeBestStreak,
              outcome.bestMatchStreak
            ),
            matchHistory: nextHistory,
          },
        };
      });
    },
    [updateAndPersist]
  );

  const shareText = useCallback(
    async (text: string) => {
      if (typeof navigator !== 'undefined' && navigator.share) {
        try {
          await navigator.share({ title: 'Shoot Hoops App', text });
          return;
        } catch {
          // Fall through to clipboard copy if user cancels or share fails
        }
      }

      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(text);
          showToast('Copied to clipboard');
          return;
        }
      } catch {
        // Fallback below
      }

      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('Copied to clipboard');
    },
    [showToast]
  );

  const handleInviteFriends = useCallback(() => {
    void shareText(
      'Come shoot hoops with me in Shoot Hoops App! First to 10 baskets before 5 misses.'
    );
  }, [shareText]);

  const handleShareResult = useCallback(() => {
    if (!lastOutcome) return;
    const pct = Math.round(lastOutcome.pct);
    void shareText(
      `I just finished a match in Shoot Hoops App: ${lastOutcome.makes}/${TARGET_MAKES} baskets (${pct}% FG) with a ${lastOutcome.bestMatchStreak}x streak!`
    );
  }, [lastOutcome, shareText]);

  return (
    <main className="relative h-full w-full overflow-hidden bg-slate-950 text-slate-50">
      {/* Live Full-Viewport NYC Park Court Canvas */}
      <CourtCanvas
        gameState={gameState}
        matchKey={matchKey}
        profile={saveData.profile}
        onStatsChange={setLiveMatch}
        onMatchEnd={handleMatchEnd}
      />

      {/* Non-Blocking Toast */}
      <div
        role="status"
        aria-live="polite"
        className={`pointer-events-none fixed top-16 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-xl border border-orange-300/30 bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-2xl transition-opacity duration-200 ${
          toastMessage ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {toastMessage ?? ''}
      </div>

      {/* Gameplay HUD */}
      {(gameState === 'READY' || gameState === 'PLAYING' || gameState === 'PAUSED') && (
        <GameHud
          gameState={gameState}
          match={liveMatch}
          onStartShooting={handleStartShooting}
          onPause={handlePause}
        />
      )}

      {/* Main Menu / Character Select / Stats Overlay */}
      {gameState === 'MENU' && (
        <MenuOverlay
          profile={saveData.profile}
          stats={saveData.stats}
          onSelectArchetype={handleSelectArchetype}
          onSelectSkin={handleSelectSkin}
          onSaveProfile={handleSaveProfile}
          onResetProfile={handleResetProfile}
          onToggleLighting={handleToggleLighting}
          onToggleAudio={handleToggleAudio}
          onClearHistory={handleClearHistory}
          onPlay={startNewMatch}
          onInviteFriends={handleInviteFriends}
        />
      )}

      {/* Pause Modal */}
      {gameState === 'PAUSED' && (
        <PauseOverlay
          onResume={handleResume}
          onRestart={startNewMatch}
          onMainMenu={handleMainMenu}
        />
      )}

      {/* Match Summary / Game Over Modal */}
      {gameState === 'GAMEOVER' && lastOutcome && (
        <EndOverlay
          outcome={lastOutcome}
          onPlayAgain={startNewMatch}
          onShareResult={handleShareResult}
          onMainMenu={handleMainMenu}
        />
      )}
    </main>
  );
}
