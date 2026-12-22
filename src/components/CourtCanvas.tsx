import { useEffect, useRef } from 'react';
import { hoopsAudio } from '../game/audio';
import {
  FloatingCallout,
  HoopEntity,
  Particle,
  createSpectators,
  drawBackground,
  drawBasketball,
  drawCharacter,
  drawHoopBack,
  drawHoopFront,
} from '../game/renderer';
import {
  GameState,
  LiveMatchState,
  MAX_MISSES,
  MatchOutcome,
  PlayerProfile,
  TARGET_MAKES,
  getHeatTier,
} from '../game/types';

interface CourtCanvasProps {
  gameState: GameState;
  matchKey: number;
  profile: PlayerProfile;
  onStatsChange: (stats: LiveMatchState) => void;
  onMatchEnd: (outcome: MatchOutcome) => void;
}

type BallPhase = 'IDLE' | 'RISING' | 'SWISHING' | 'BOUNCING';

interface BallEntity {
  phase: BallPhase;
  x: number;
  y: number;
  vx: number;
  vy: number;
  scale: number;
  rotation: number;
  radius: number;
  phaseTimer: number;
}

export function CourtCanvas({
  gameState,
  matchKey,
  profile,
  onStatsChange,
  onMatchEnd,
}: CourtCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const gameStateRef = useRef<GameState>(gameState);
  const profileRef = useRef<PlayerProfile>(profile);
  const onStatsChangeRef = useRef(onStatsChange);
  const onMatchEndRef = useRef(onMatchEnd);

  gameStateRef.current = gameState;
  profileRef.current = profile;
  onStatsChangeRef.current = onStatsChange;
  onMatchEndRef.current = onMatchEnd;

  const matchRef = useRef<LiveMatchState>({
    makes: 0,
    misses: 0,
    currentStreak: 0,
    bestMatchStreak: 0,
  });

  const endPendingRef = useRef<boolean>(false);
  const endTimeoutRef = useRef<number | null>(null);
  const shootTriggerRef = useRef<(() => void) | null>(null);

  // Reset match state whenever matchKey increments
  useEffect(() => {
    if (endTimeoutRef.current !== null) {
      window.clearTimeout(endTimeoutRef.current);
      endTimeoutRef.current = null;
    }
    endPendingRef.current = false;
    matchRef.current = {
      makes: 0,
      misses: 0,
      currentStreak: 0,
      bestMatchStreak: 0,
    };
    onStatsChangeRef.current({ ...matchRef.current });
  }, [matchKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hoop.y = Math.max(128, Math.min(188, height * 0.2));
      hoop.x = Math.max(90, Math.min(width - 90, hoop.x));
    };

    const BASE_HOOP_SPEED = 165;
    const MADE_SHOT_SPEED_MULTIPLIER = 1.05;

    const hoop: HoopEntity = {
      x: width / 2,
      y: Math.max(128, Math.min(188, height * 0.2)),
      vx: BASE_HOOP_SPEED,
      dir: 1,
      rimWidth: 70,
      boardWidth: 116,
      boardHeight: 74,
      netSway: 0,
      rimFlash: 0,
    };

    let targetHoopSpeed = BASE_HOOP_SPEED;
    let currentHoopSpeed = BASE_HOOP_SPEED * 0.72;

    const ball: BallEntity = {
      phase: 'IDLE',
      x: width / 2,
      y: height - 155,
      vx: 0,
      vy: 0,
      scale: 1,
      rotation: 0,
      radius: 22,
      phaseTimer: 0,
    };

    const particles: Particle[] = Array.from({ length: 90 }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 4,
      color: '#f97316',
    }));

    const callouts: FloatingCallout[] = Array.from({ length: 8 }, () => ({
      active: false,
      x: 0,
      y: 0,
      text: '',
      color: '#ffffff',
      life: 0,
      maxLife: 0.9,
    }));

    const spectators = createSpectators();
    let screenShake = 0;
    let followThrough = 0;
    let lastMatchKey = matchKey;

    const prefersReducedMotion = () =>
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const spawnParticle = (
      x: number,
      y: number,
      vx: number,
      vy: number,
      size: number,
      color: string,
      life: number
    ) => {
      for (const p of particles) {
        if (!p.active) {
          p.active = true;
          p.x = x;
          p.y = y;
          p.vx = vx;
          p.vy = vy;
          p.size = size;
          p.color = color;
          p.life = life;
          p.maxLife = life;
          return;
        }
      }
    };

    const spawnCallout = (x: number, y: number, text: string, color: string) => {
      for (const c of callouts) {
        if (!c.active) {
          c.active = true;
          c.x = x;
          c.y = y;
          c.text = text;
          c.color = color;
          c.life = 0.85;
          c.maxLife = 0.85;
          return;
        }
      }
    };

    const resetBall = () => {
      ball.phase = 'IDLE';
      ball.x = width / 2;
      ball.y = height - 155;
      ball.vx = 0;
      ball.vy = 0;
      ball.scale = 1;
      ball.phaseTimer = 0;
    };

    const shootBall = () => {
      if (
        gameStateRef.current !== 'PLAYING' ||
        ball.phase !== 'IDLE' ||
        endPendingRef.current
      ) {
        return;
      }
      hoopsAudio.unlock();
      hoopsAudio.playShoot();
      ball.phase = 'RISING';
      ball.x = width / 2;
      ball.y = height - 155;
      ball.vx = 0;
      ball.vy = -(height * 1.24);
      ball.scale = 1;
      ball.phaseTimer = 0;
      followThrough = 1.0;
    };

    shootTriggerRef.current = shootBall;

    resize();
    window.addEventListener('resize', resize);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (gameStateRef.current === 'PLAYING') {
          e.preventDefault();
          shootBall();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      // Sync reset when matchKey changes
      if (lastMatchKey !== matchKey) {
        lastMatchKey = matchKey;
        resetBall();
        hoop.netSway = 0;
        hoop.rimFlash = 0;
        followThrough = 0;
        targetHoopSpeed = BASE_HOOP_SPEED;
        currentHoopSpeed = BASE_HOOP_SPEED * 0.72;
      }

      const state = gameStateRef.current;
      const currentProfile = profileRef.current;
      const match = matchRef.current;
      const heatTier = getHeatTier(match.currentStreak);

      // Move hoop smoothly during active/ready/menu states with gradual speed ramp
      if (state === 'PLAYING' || state === 'READY' || state === 'MENU') {
        const desiredSpeed =
          state === 'PLAYING' ? targetHoopSpeed : BASE_HOOP_SPEED * 0.72;
        const rampAlpha = 1 - Math.exp(-3.2 * dt);
        currentHoopSpeed += (desiredSpeed - currentHoopSpeed) * rampAlpha;
        hoop.vx = currentHoopSpeed;
        hoop.x += currentHoopSpeed * hoop.dir * dt;
        const margin = Math.max(82, Math.min(width * 0.16, 220));
        const maxRange = Math.min(width - margin, width / 2 + 340);
        const minRange = Math.max(margin, width / 2 - 340);
        if (hoop.x > maxRange) {
          hoop.x = maxRange;
          hoop.dir = -1;
        } else if (hoop.x < minRange) {
          hoop.x = minRange;
          hoop.dir = 1;
        }
      }

      // Decay hoop feedback & player follow-through
      hoop.netSway *= Math.pow(0.04, dt);
      if (hoop.rimFlash > 0) hoop.rimFlash = Math.max(0, hoop.rimFlash - dt * 3.5);
      if (followThrough > 0) followThrough = Math.max(0, followThrough - dt * 3.2);

      // Update Ball Physics
      const rimY = hoop.y + 26;
      if (state === 'PLAYING') {
        if (ball.phase === 'RISING') {
          ball.y += ball.vy * dt;
          ball.rotation += dt * 11;
          const totalDist = Math.max(1, height - 155 - hoop.y);
          const progress = Math.max(0, Math.min(1, (height - 155 - ball.y) / totalDist));
          ball.scale = 1 - progress * 0.42;

          // Emit progressive heat trail particles
          if (heatTier > 0 && Math.random() < 0.82) {
            const pColor =
              heatTier >= 3
                ? Math.random() > 0.45
                  ? '#fde047'
                  : '#ef4444'
                : heatTier === 2
                  ? '#fb923c'
                  : '#f97316';
            spawnParticle(
              ball.x + (Math.random() - 0.5) * 14,
              ball.y + 8,
              (Math.random() - 0.5) * 45,
              45 + Math.random() * 65,
              4 + heatTier * 2.4,
              pColor,
              0.32 + heatTier * 0.08
            );
          }

          // Check Rim Intersection
          if (ball.y <= rimY + 10) {
            const dist = Math.abs(ball.x - hoop.x);
            if (dist <= hoop.rimWidth * 0.58) {
              // MAKE / SWISH!
              match.makes += 1;
              match.currentStreak += 1;
              targetHoopSpeed *= MADE_SHOT_SPEED_MULTIPLIER;
              if (match.currentStreak > match.bestMatchStreak) {
                match.bestMatchStreak = match.currentStreak;
              }
              hoop.netSway = (Math.random() > 0.5 ? 1 : -1) * (12 + Math.random() * 6);
              hoop.rimFlash = 0.65;
              hoopsAudio.playSwish(match.currentStreak);
              spectators.forEach((s) => {
                s.cheer = 1.0;
              });

              const newTier = getHeatTier(match.currentStreak);
              const burstCount = newTier >= 3 ? 28 : 18;
              for (let i = 0; i < burstCount; i++) {
                const angle = (Math.PI * 2 * i) / burstCount + Math.random() * 0.3;
                const speed = 80 + Math.random() * 170;
                spawnParticle(
                  hoop.x,
                  rimY,
                  Math.cos(angle) * speed,
                  Math.sin(angle) * speed - 30,
                  3.5 + Math.random() * 4,
                  newTier >= 3
                    ? i % 2 === 0
                      ? '#fde047'
                      : '#f97316'
                    : newTier >= 1
                      ? '#fbbf24'
                      : '#34d399',
                  0.48
                );
              }

              const calloutText =
                match.currentStreak >= 5
                  ? `${match.currentStreak}x ON FIRE!`
                  : match.currentStreak === 4
                    ? '4x HEATING UP!'
                    : match.currentStreak === 3
                      ? '3x WARMING UP!'
                      : 'SWISH!';
              const calloutColor =
                match.currentStreak >= 5
                  ? '#fde047'
                  : match.currentStreak >= 3
                    ? '#fb923c'
                    : '#34d399';
              spawnCallout(hoop.x, rimY - 26, calloutText, calloutColor);

              // Transition ball to drop cleanly through the net
              ball.phase = 'SWISHING';
              ball.x = hoop.x + (ball.x - hoop.x) * 0.35;
              ball.y = rimY + 2;
              ball.vx = hoop.vx * hoop.dir * 0.35;
              ball.vy = 210;
              ball.phaseTimer = 0.24;

              onStatsChangeRef.current({ ...match });

              if (match.makes >= TARGET_MAKES) {
                endPendingRef.current = true;
                hoopsAudio.playVictory();
                const attempts = match.makes + match.misses;
                const pct = attempts > 0 ? (match.makes / attempts) * 100 : 0;
                endTimeoutRef.current = window.setTimeout(() => {
                  onMatchEndRef.current({ ...match, won: true, pct });
                }, 320);
              }
            } else {
              // MISS / CLANK!
              const hadStreak = match.currentStreak >= 3;
              match.misses += 1;
              match.currentStreak = 0;
              if (!prefersReducedMotion()) {
                screenShake = 11;
              }
              hoopsAudio.playClank(hadStreak);

              // Clank sparks / steam burst
              for (let i = 0; i < 12; i++) {
                spawnParticle(
                  ball.x,
                  rimY,
                  (Math.random() - 0.5) * 180,
                  (Math.random() - 0.8) * 160,
                  hadStreak ? 5.5 : 3.5,
                  hadStreak ? 'rgba(226, 232, 240, 0.85)' : '#f87171',
                  0.38
                );
              }

              spawnCallout(
                ball.x,
                rimY - 22,
                hadStreak ? 'STREAK COOLED' : 'CLANK',
                '#f87171'
              );

              // Bounce off rim/backboard
              const deflectDir = ball.x < hoop.x ? -1 : 1;
              ball.phase = 'BOUNCING';
              ball.vx = deflectDir * (140 + Math.random() * 90);
              ball.vy = -120;
              ball.phaseTimer = 0.28;

              onStatsChangeRef.current({ ...match });

              if (match.misses >= MAX_MISSES) {
                endPendingRef.current = true;
                const attempts = match.makes + match.misses;
                const pct = attempts > 0 ? (match.makes / attempts) * 100 : 0;
                endTimeoutRef.current = window.setTimeout(() => {
                  onMatchEndRef.current({ ...match, won: false, pct });
                }, 320);
              }
            }
          }
        } else if (ball.phase === 'SWISHING') {
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          ball.vy += 420 * dt;
          ball.rotation += dt * 4;
          ball.phaseTimer -= dt;
          if (ball.phaseTimer <= 0) {
            resetBall();
          }
        } else if (ball.phase === 'BOUNCING') {
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          ball.vy += 980 * dt;
          ball.rotation += dt * 14 * (ball.vx >= 0 ? 1 : -1);
          ball.phaseTimer -= dt;
          if (ball.phaseTimer <= 0) {
            resetBall();
          }
        }
      }

      // Update particles & floating callouts
      for (const p of particles) {
        if (!p.active) continue;
        p.life -= dt;
        if (p.life <= 0) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }

      for (const c of callouts) {
        if (!c.active) continue;
        c.life -= dt;
        if (c.life <= 0) {
          c.active = false;
          continue;
        }
        c.y -= 44 * dt;
      }

      // RENDER FRAME
      ctx.save();
      if (screenShake > 0.2) {
        ctx.translate(
          (Math.random() - 0.5) * screenShake,
          (Math.random() - 0.5) * screenShake
        );
        screenShake *= Math.pow(0.015, dt);
      } else {
        screenShake = 0;
      }

      const courtTopY = height * 0.495;
      drawBackground(ctx, width, height, currentProfile.lighting, spectators, now, dt);
      drawHoopBack(ctx, hoop, courtTopY);

      // Draw ball behind front rim when swishing through the net
      if (ball.phase === 'SWISHING') {
        drawBasketball(ctx, ball.x, ball.y, ball.radius * ball.scale, heatTier, ball.rotation);
      }

      drawHoopFront(ctx, hoop);

      // Render Particles
      for (const p of particles) {
        if (!p.active) continue;
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Render Player Character
      const playerY = height - 102;
      drawCharacter(
        ctx,
        width / 2,
        playerY,
        currentProfile.archetypeId,
        currentProfile.skinIndex,
        1.16,
        ball.phase === 'IDLE',
        followThrough,
        heatTier
      );

      // Render Active Rising / Bouncing Ball in front of hoop/player
      if (ball.phase === 'RISING' || ball.phase === 'BOUNCING') {
        drawBasketball(
          ctx,
          ball.x,
          ball.y,
          ball.radius * ball.scale,
          ball.phase === 'BOUNCING' ? 0 : heatTier,
          ball.rotation
        );
      }

      // Render Floating Canvas Callouts
      for (const c of callouts) {
        if (!c.active) continue;
        const alpha = Math.max(0, Math.min(1, (c.life / c.maxLife) * 1.4));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '800 22px "Barlow Condensed", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
        ctx.strokeText(c.text, c.x, c.y);
        ctx.fillStyle = c.color;
        ctx.fillText(c.text, c.x, c.y);
        ctx.restore();
      }

      ctx.restore();
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      if (endTimeoutRef.current !== null) {
        window.clearTimeout(endTimeoutRef.current);
      }
    };
  }, [matchKey]);

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={() => {
        if (gameState === 'PLAYING') {
          shootTriggerRef.current?.();
        }
      }}
      className={`block h-full w-full ${gameState === 'PLAYING' ? 'cursor-pointer' : 'cursor-default'}`}
      aria-label="Shoot Hoops App basketball court"
    />
  );
}
