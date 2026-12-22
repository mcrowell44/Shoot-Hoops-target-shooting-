/**
 * Synthesized Web Audio engine for Shoot Hoops App.
 * Produces zero-dependency, low-latency court audio:
 * - Shot release whoosh
 * - Amplified echoing net swish
 * - Crushed soda can / rim clank multi-bounce
 * - Progressive atomic sub-bass ignition on 3x+ streaks
 * - Steam hiss on streak break
 * - Victory fanfare chime
 */

class HoopsAudioEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public unlock(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = Math.floor(sampleRate * 0.6);
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public playShoot(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(340, now);
    filter.frequency.exponentialRampToValueAtTime(900, now + 0.09);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.12);
  }

  public playSwish(streak: number): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;

    // Amplified echoing net whip (main + subtle court echo taps)
    const delays = [0, 0.095, 0.21];
    const gains = [0.28, 0.11, 0.045];
    delays.forEach((delay, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer!;

      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(1950 - idx * 250, now + delay);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, now + delay);
      env.gain.linearRampToValueAtTime(gains[idx], now + delay + 0.015);
      env.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.19);

      src.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);
      src.start(now + delay);
      src.stop(now + delay + 0.22);
    });

    // Subtle crisp nylon snap chime
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = 520 + Math.min(streak, 6) * 48;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.12);
    oscGain.gain.setValueAtTime(0.08, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // Progressive atomic sub-bass ignition for 3x+ streak
    if (streak >= 3) {
      const sub = ctx.createOscillator();
      const subGain = ctx.createGain();
      sub.type = 'sine';
      const startFreq = streak >= 5 ? 150 : 120;
      const endFreq = streak >= 5 ? 36 : 44;
      sub.frequency.setValueAtTime(startFreq, now);
      sub.frequency.exponentialRampToValueAtTime(endFreq, now + 0.36);

      const peak = Math.min(0.42, 0.2 + (streak - 3) * 0.07);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(peak, now + 0.012);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      sub.connect(subGain);
      subGain.connect(ctx.destination);
      sub.start(now);
      sub.stop(now + 0.46);
    }
  }

  public playClank(hadStreak: boolean): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;

    // Multi-bounce crushed soda can / iron rim metallic rattle
    const hits = [
      { delay: 0, freq: 523, mod: 1380, dur: 0.15, vol: 0.16 },
      { delay: 0.075, freq: 392, mod: 1090, dur: 0.11, vol: 0.11 },
      { delay: 0.16, freq: 587, mod: 1620, dur: 0.08, vol: 0.07 },
    ];

    hits.forEach((h) => {
      const carrier = ctx.createOscillator();
      const modulator = ctx.createOscillator();
      const modGain = ctx.createGain();
      const env = ctx.createGain();

      carrier.type = 'square';
      carrier.frequency.setValueAtTime(h.freq, now + h.delay);
      modulator.type = 'sine';
      modulator.frequency.setValueAtTime(h.mod, now + h.delay);
      modGain.gain.setValueAtTime(280, now + h.delay);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(2400, now + h.delay);
      bp.Q.value = 3.2;

      env.gain.setValueAtTime(0.001, now + h.delay);
      env.gain.linearRampToValueAtTime(h.vol, now + h.delay + 0.004);
      env.gain.exponentialRampToValueAtTime(0.001, now + h.delay + h.dur);

      modulator.connect(modGain);
      modGain.connect(carrier.frequency);
      carrier.connect(bp);
      bp.connect(env);
      env.connect(ctx.destination);

      carrier.start(now + h.delay);
      modulator.start(now + h.delay);
      carrier.stop(now + h.delay + h.dur + 0.02);
      modulator.stop(now + h.delay + h.dur + 0.02);
    });

    // Steam hiss when a hot streak is extinguished
    if (hadStreak && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100, now + 0.04);
      filter.frequency.exponentialRampToValueAtTime(480, now + 0.42);
      filter.Q.value = 1.6;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, now + 0.04);
      env.gain.linearRampToValueAtTime(0.14, now + 0.07);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

      src.connect(filter);
      filter.connect(env);
      env.connect(ctx.destination);
      src.start(now + 0.04);
      src.stop(now + 0.45);
    }
  }

  public playVictory(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.08;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }
}

export const hoopsAudio = new HoopsAudioEngine();
