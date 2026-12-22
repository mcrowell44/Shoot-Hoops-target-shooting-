import { ARCHETYPES, ArchetypeId, LightingMode, SKIN_TONES } from './types';

export interface Spectator {
  side: 'left' | 'right';
  offset: number;
  yOff: number;
  color: string;
  skin: string;
  phase: number;
  cheer: number;
}

export interface HoopEntity {
  x: number;
  y: number;
  vx: number;
  dir: 1 | -1;
  rimWidth: number;
  boardWidth: number;
  boardHeight: number;
  netSway: number;
  rimFlash: number;
}

export interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

export interface FloatingCallout {
  active: boolean;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export function createSpectators(): Spectator[] {
  return [
    { side: 'left', offset: 0.14, yOff: 0.56, color: '#ef4444', skin: SKIN_TONES[1].hex, phase: 0, cheer: 0 },
    { side: 'left', offset: 0.08, yOff: 0.63, color: '#3b82f6', skin: SKIN_TONES[3].hex, phase: 1.5, cheer: 0 },
    { side: 'left', offset: 0.19, yOff: 0.51, color: '#10b981', skin: SKIN_TONES[0].hex, phase: 2.3, cheer: 0 },
    { side: 'right', offset: 0.14, yOff: 0.56, color: '#f59e0b', skin: SKIN_TONES[4].hex, phase: 0.7, cheer: 0 },
    { side: 'right', offset: 0.08, yOff: 0.63, color: '#8b5cf6', skin: SKIN_TONES[2].hex, phase: 3.1, cheer: 0 },
    { side: 'right', offset: 0.19, yOff: 0.51, color: '#ec4899', skin: SKIN_TONES[1].hex, phase: 4.0, cheer: 0 },
  ];
}

export function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  lighting: LightingMode,
  spectators: Spectator[],
  now: number,
  dt: number
): void {
  const isSunset = lighting === 'sunset';
  const horizonY = height * 0.46;

  // Sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY + 40);
  if (isSunset) {
    skyGrad.addColorStop(0, '#1e1b4b');
    skyGrad.addColorStop(0.45, '#9a3412');
    skyGrad.addColorStop(0.82, '#ea580c');
    skyGrad.addColorStop(1, '#fbbf24');
  } else {
    skyGrad.addColorStop(0, '#0369a1');
    skyGrad.addColorStop(0.55, '#38bdf8');
    skyGrad.addColorStop(1, '#e0f2fe');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, horizonY + 40);

  // Sun / Sunset disc
  const sunX = isSunset ? width * 0.74 : width * 0.82;
  const sunY = isSunset ? horizonY - 46 : Math.max(76, height * 0.14);
  const sunR = isSunset ? 42 : 30;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, sunR * 0.2, sunX, sunY, sunR * 2.8);
  if (isSunset) {
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    sunGlow.addColorStop(0.4, 'rgba(251, 146, 60, 0.45)');
    sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
  } else {
    sunGlow.addColorStop(0, 'rgba(255, 255, 240, 0.92)');
    sunGlow.addColorStop(0.45, 'rgba(254, 249, 195, 0.35)');
    sunGlow.addColorStop(1, 'rgba(254, 249, 195, 0)');
  }
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, sunR * 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Gentle drifting clouds
  ctx.fillStyle = isSunset ? 'rgba(253, 186, 116, 0.22)' : 'rgba(255, 255, 255, 0.55)';
  const cloudDrift = (now * 0.008) % (width + 260);
  for (let i = 0; i < 4; i++) {
    const cx = ((cloudDrift + i * (width * 0.32)) % (width + 260)) - 130;
    const cy = 54 + (i % 2) * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 48, 15, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 24, cy + 4, 28, 12, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 26, cy + 4, 30, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant NYC Skyline silhouettes & rooftop water towers
  const bWidths = [56, 74, 44, 88, 60, 78, 50, 96, 68, 54, 84, 62, 70, 58, 92, 64];
  let bx = -10;
  let bIdx = 0;
  while (bx < width + 40) {
    const bw = bWidths[bIdx % bWidths.length];
    const bh = 72 + ((bIdx * 47) % 105);
    const topY = horizonY - bh;

    ctx.fillStyle = isSunset ? 'rgba(30, 27, 75, 0.72)' : 'rgba(51, 65, 85, 0.32)';
    ctx.fillRect(bx, topY, bw, bh + 30);

    // Subtle rooftop water tower on select buildings
    if (bIdx % 3 === 1) {
      const tx = bx + bw * 0.5;
      ctx.fillRect(tx - 8, topY - 16, 16, 12);
      ctx.beginPath();
      ctx.moveTo(tx - 10, topY - 16);
      ctx.lineTo(tx, topY - 24);
      ctx.lineTo(tx + 10, topY - 16);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(tx - 5, topY - 4, 2, 4);
      ctx.fillRect(tx + 3, topY - 4, 2, 4);
    }

    // Warm sunset window lights
    if (isSunset) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.32)';
      for (let wy = topY + 10; wy < horizonY - 24; wy += 14) {
        for (let wx = bx + 8; wx < bx + bw - 10; wx += 12) {
          if ((wx + wy + bIdx) % 3 !== 0) {
            ctx.fillRect(wx, wy, 4, 6);
          }
        }
      }
    }

    bx += bw - 4;
    bIdx++;
  }

  // Lush Open NYC Park Tree Canopy (two layered depths, zero chain-link fence)
  ctx.fillStyle = isSunset ? '#14291d' : '#166534';
  for (let tx = -30; tx < width + 80; tx += 82) {
    ctx.beginPath();
    ctx.arc(tx, horizonY - 12, 54, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = isSunset ? '#1f3d2b' : '#15803d';
  for (let tx = 10; tx < width + 80; tx += 74) {
    ctx.beginPath();
    ctx.arc(tx, horizonY, 46, 0, Math.PI * 2);
    ctx.fill();
  }

  // Open Park Promenade Walkway
  ctx.fillStyle = isSunset ? '#57534e' : '#cbd5e1';
  ctx.fillRect(0, horizonY, width, height * 0.05);

  // Low Wrought-Iron Park Railing
  const railTop = horizonY + 4;
  const railBottom = horizonY + 18;
  ctx.strokeStyle = isSunset ? '#0f172a' : '#1e293b';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, railTop);
  ctx.lineTo(width, railTop);
  ctx.moveTo(0, railBottom);
  ctx.lineTo(width, railBottom);
  ctx.stroke();

  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (let px = 8; px < width; px += 22) {
    ctx.moveTo(px, railTop);
    ctx.lineTo(px, railBottom);
  }
  ctx.stroke();

  // 3D Perspective Asphalt Court Surface
  const courtTop = horizonY + height * 0.035;
  const courtGrad = ctx.createLinearGradient(0, courtTop, 0, height);
  if (isSunset) {
    courtGrad.addColorStop(0, '#334155');
    courtGrad.addColorStop(0.55, '#1e293b');
    courtGrad.addColorStop(1, '#0f172a');
  } else {
    courtGrad.addColorStop(0, '#475569');
    courtGrad.addColorStop(0.55, '#334155');
    courtGrad.addColorStop(1, '#1e293b');
  }
  ctx.fillStyle = courtGrad;
  ctx.fillRect(0, courtTop, width, height - courtTop);

  // Court Markings (Sidelines, Painted Key, Free Throw Circle, 3-Point Arc)
  const centerX = width / 2;
  const keyTopHalf = Math.min(width * 0.14, 150);
  const keyBotHalf = Math.min(width * 0.24, 240);
  const keyBotY = courtTop + (height - courtTop) * 0.48;

  // Painted Key Trapezoid
  ctx.fillStyle = isSunset ? 'rgba(194, 65, 12, 0.42)' : 'rgba(234, 88, 12, 0.34)';
  ctx.beginPath();
  ctx.moveTo(centerX - keyTopHalf, courtTop);
  ctx.lineTo(centerX + keyTopHalf, courtTop);
  ctx.lineTo(centerX + keyBotHalf, keyBotY);
  ctx.lineTo(centerX - keyBotHalf, keyBotY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Baseline
  ctx.beginPath();
  ctx.moveTo(0, courtTop + 1);
  ctx.lineTo(width, courtTop + 1);
  ctx.stroke();

  // Perspective Sidelines
  const sideTopOffset = Math.min(width * 0.32, 390);
  const sideBotOffset = Math.min(width * 0.62, 690);
  ctx.beginPath();
  ctx.moveTo(centerX - sideTopOffset, courtTop);
  ctx.lineTo(centerX - sideBotOffset, height);
  ctx.moveTo(centerX + sideTopOffset, courtTop);
  ctx.lineTo(centerX + sideBotOffset, height);
  ctx.stroke();

  // Free Throw Arc
  ctx.beginPath();
  ctx.ellipse(centerX, keyBotY, keyBotHalf * 0.56, 26, 0, 0, Math.PI);
  ctx.stroke();

  // Three-Point Arc
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(
    centerX,
    courtTop + 6,
    Math.min(width * 0.42, 430),
    (height - courtTop) * 0.64,
    0,
    0.12 * Math.PI,
    0.88 * Math.PI
  );
  ctx.stroke();

  // Draw Sideline NYC Park Spectators
  spectators.forEach((s) => {
    const edgeMargin = Math.max(width * s.offset, 34);
    const sx = s.side === 'left' ? Math.min(edgeMargin, centerX - keyBotHalf - 28) : Math.max(width - edgeMargin, centerX + keyBotHalf + 28);
    const idleBob = Math.sin(now * 0.0025 + s.phase) * 1.4;
    const bounce =
      s.cheer > 0
        ? Math.abs(Math.sin(now * 0.017 + s.phase)) * 15 * s.cheer
        : idleBob;
    const baseY = height * s.yOff;
    const sy = baseY - bounce;

    // Ground shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.beginPath();
    ctx.ellipse(sx, baseY + 19, 13, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cheering raised arms
    if (s.cheer > 0.15) {
      ctx.strokeStyle = s.skin;
      ctx.lineWidth = 3.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx - 8, sy - 2);
      ctx.lineTo(sx - 15, sy - 16 - s.cheer * 6);
      ctx.moveTo(sx + 8, sy - 2);
      ctx.lineTo(sx + 15, sy - 16 - s.cheer * 6);
      ctx.stroke();
    }

    // Torso
    ctx.fillStyle = s.color;
    ctx.beginPath();
    ctx.roundRect(sx - 9, sy - 6, 18, 22, 6);
    ctx.fill();

    // Head
    ctx.fillStyle = s.skin;
    ctx.beginPath();
    ctx.arc(sx, sy - 14, 7.5, 0, Math.PI * 2);
    ctx.fill();

    if (s.cheer > 0) {
      s.cheer = Math.max(0, s.cheer - dt * 1.15);
    }
  });
}

export function drawHoopBack(
  ctx: CanvasRenderingContext2D,
  hoop: HoopEntity,
  courtTopY: number
): void {
  const { x, y, boardWidth, boardHeight, rimWidth, rimFlash } = hoop;

  // Stanchion Pole
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - 6, y - 6, 12, Math.max(40, courtTopY - y + 8));
  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 2, y - 6, 4, Math.max(40, courtTopY - y + 8));

  // Backboard outer frame & glass
  ctx.fillStyle = 'rgba(248, 250, 252, 0.92)';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(x - boardWidth / 2, y - boardHeight / 2, boardWidth, boardHeight, 8);
  ctx.fill();
  ctx.stroke();

  // Subtle backboard diagonal reflection
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.beginPath();
  ctx.moveTo(x - boardWidth / 2 + 12, y - boardHeight / 2 + 4);
  ctx.lineTo(x - boardWidth / 2 + 34, y - boardHeight / 2 + 4);
  ctx.lineTo(x - boardWidth / 2 + 10, y + boardHeight / 2 - 4);
  ctx.lineTo(x - boardWidth / 2 + 4, y + boardHeight / 2 - 4);
  ctx.closePath();
  ctx.fill();

  // Orange Shooter's Square
  ctx.strokeStyle = '#ea580c';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 21, y - 4, 42, 30);

  // Back half of Rim (drawn behind ball when swishing)
  const rimY = y + 26;
  ctx.strokeStyle = rimFlash > 0 ? '#fde047' : '#c2410c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(x, rimY, rimWidth / 2, 8.5, 0, Math.PI, Math.PI * 2);
  ctx.stroke();
}

export function drawHoopFront(ctx: CanvasRenderingContext2D, hoop: HoopEntity): void {
  const { x, y, rimWidth, netSway, rimFlash } = hoop;
  const rimY = y + 26;

  // Woven Net (sways cleanly on swish)
  ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
  ctx.lineWidth = 1.9;
  const topOffsets = [-30, -20, -10, 0, 10, 20, 30];
  topOffsets.forEach((off, idx) => {
    const startX = x + off;
    const endX = x + off * 0.56 + netSway;
    ctx.beginPath();
    ctx.moveTo(startX, rimY + 3);
    ctx.quadraticCurveTo(
      (startX + endX) / 2 + netSway * 0.35,
      rimY + 21,
      endX,
      rimY + 39
    );
    ctx.stroke();

    // Cross diamond weave
    if (idx < topOffsets.length - 1) {
      const nextStartX = x + topOffsets[idx + 1];
      const nextEndX = x + topOffsets[idx + 1] * 0.56 + netSway;
      ctx.beginPath();
      ctx.moveTo(startX, rimY + 12);
      ctx.lineTo(nextEndX, rimY + 27);
      ctx.moveTo(nextStartX, rimY + 12);
      ctx.lineTo(endX, rimY + 27);
      ctx.stroke();
    }
  });

  // Front half of Rim (overlaps ball on swish drop)
  ctx.strokeStyle = rimFlash > 0 ? '#fef08a' : '#f97316';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.ellipse(x, rimY, rimWidth / 2, 8.5, 0, 0, Math.PI);
  ctx.stroke();
}

export function drawBasketball(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  tier: 0 | 1 | 2 | 3,
  rotation = 0
): void {
  ctx.save();
  ctx.translate(x, y);

  // Heat / Fire Glow
  if (tier > 0) {
    const glowR = r * (1.55 + tier * 0.45);
    const grad = ctx.createRadialGradient(0, 0, r * 0.45, 0, 0, glowR);
    if (tier >= 3) {
      grad.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
      grad.addColorStop(0.45, 'rgba(249, 115, 22, 0.8)');
      grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    } else if (tier === 2) {
      grad.addColorStop(0, 'rgba(253, 224, 71, 0.78)');
      grad.addColorStop(0.6, 'rgba(249, 115, 22, 0.45)');
      grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    } else {
      grad.addColorStop(0, 'rgba(251, 191, 36, 0.55)');
      grad.addColorStop(1, 'rgba(249, 115, 22, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, glowR, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.rotate(rotation);

  // Ball Base Shading
  const ballGrad = ctx.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r);
  if (tier >= 3) {
    ballGrad.addColorStop(0, '#fde047');
    ballGrad.addColorStop(0.55, '#fb923c');
    ballGrad.addColorStop(1, '#c2410c');
  } else {
    ballGrad.addColorStop(0, '#fb923c');
    ballGrad.addColorStop(0.65, '#ea580c');
    ballGrad.addColorStop(1, '#9a3412');
  }
  ctx.fillStyle = ballGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Clip seams inside circle
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = Math.max(1.2, r * 0.085);

  // Horizontal & vertical seams
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.lineTo(r, 0);
  ctx.moveTo(0, -r);
  ctx.lineTo(0, r);
  ctx.stroke();

  // Curved side panels
  ctx.beginPath();
  ctx.arc(-r * 0.86, 0, r * 0.68, -Math.PI * 0.42, Math.PI * 0.42);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.86, 0, r * 0.68, Math.PI * 0.58, Math.PI * 1.42);
  ctx.stroke();

  ctx.restore();

  // Outer rim stroke
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = Math.max(1.1, r * 0.06);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawCharacter(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  archetypeId: ArchetypeId,
  skinIndex: number,
  scale = 1,
  holdingBall = true,
  shootFollowThrough = 0,
  heatTier: 0 | 1 | 2 | 3 = 0
): void {
  const arch = ARCHETYPES.find((a) => a.id === archetypeId) || ARCHETYPES[0];
  const skin = SKIN_TONES[skinIndex]?.hex || SKIN_TONES[2].hex;
  const s = scale * arch.scale;
  const jumpOffset = shootFollowThrough > 0 ? Math.sin(shootFollowThrough * Math.PI) * 14 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  // Floor Shadow (shrinks slightly during jump release)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.beginPath();
  ctx.ellipse(0, 49, 25 - jumpOffset * 0.3, 7.5 - jumpOffset * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -jumpOffset);

  // Legs / Shorts
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.roundRect(-16, 15, 32, 14, 4);
  ctx.fill();

  ctx.fillStyle = skin;
  ctx.fillRect(-12, 28, 8, 15);
  ctx.fillRect(4, 28, 8, 15);

  // Sneakers
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.roundRect(-16, 41, 15, 7.5, 3.5);
  ctx.roundRect(1, 41, 15, 7.5, 3.5);
  ctx.fill();
  ctx.fillStyle = arch.jersey;
  ctx.fillRect(-15, 45, 13, 2);
  ctx.fillRect(2, 45, 13, 2);

  // Jersey / Torso
  ctx.fillStyle = arch.jersey;
  ctx.beginPath();
  ctx.roundRect(-18, -17, 36, 36, 10);
  ctx.fill();

  // Collar trim
  ctx.strokeStyle = arch.trim;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, -16, 8, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.stroke();

  // Jersey Number
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.font = '800 15px "Barlow Condensed", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(arch.number, 0, 7);

  // Arms (raise upward during shooting follow-through)
  ctx.fillStyle = skin;
  if (shootFollowThrough > 0.05) {
    const lift = shootFollowThrough * 24;
    ctx.beginPath();
    ctx.roundRect(-24, -14 - lift, 8, 25, 4);
    ctx.roundRect(16, -14 - lift, 8, 25, 4);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.roundRect(-25, -12, 8, 26, 4);
    ctx.roundRect(17, -12, 8, 26, 4);
    ctx.fill();
  }

  // Head
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(0, -33, 15, 0, Math.PI * 2);
  ctx.fill();

  // Hair / Archetype details
  ctx.fillStyle = arch.hair;
  if (arch.id === 'girl_pigtails') {
    ctx.beginPath();
    ctx.arc(0, -36, 15.2, Math.PI, 0);
    ctx.fill();
    // Pigtails
    ctx.beginPath();
    ctx.arc(-18.5, -33, 7.5, 0, Math.PI * 2);
    ctx.arc(18.5, -33, 7.5, 0, Math.PI * 2);
    ctx.fill();
    // Hair ties
    ctx.fillStyle = arch.jersey;
    ctx.fillRect(-14, -36, 3, 6);
    ctx.fillRect(11, -36, 3, 6);
  } else if (arch.id === 'gentleman_30s') {
    ctx.beginPath();
    ctx.arc(0, -37, 14.5, Math.PI, 0);
    ctx.fill();
    // Beard/goatee
    ctx.beginPath();
    ctx.arc(0, -23.5, 6.2, 0, Math.PI);
    ctx.fill();
  } else if (arch.id === 'adult_20s') {
    // Athletic headband + hair
    ctx.beginPath();
    ctx.arc(0, -37, 15, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-14.5, -40, 29, 4);
  } else {
    ctx.beginPath();
    ctx.arc(0, -37, 15, Math.PI, 0);
    ctx.fill();
  }

  // Basketball held ready
  if (holdingBall) {
    drawBasketball(ctx, 0, -2, 15, heatTier, 0);
  }

  ctx.restore();
}
