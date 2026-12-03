// Pure Web Audio API SoundManager (zero external assets, sine & triangle waves only)

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muted = false;
  private lastTickMs = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(next ? 0.0001 : 0.2, now);
    }
  }

  /** Lazy-init AudioContext strictly on user gesture to avoid Safari / WeChat autoplay warnings */
  private ensureReady(): { ctx: AudioContext; out: GainNode } | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.setValueAtTime(0.2, this.ctx.currentTime);
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      if (!this.masterGain) return null;
      return { ctx: this.ctx, out: this.masterGain };
    } catch {
      return null;
    }
  }

  /**
   * 1. Bubble / light wooden pop
   * sine wave sweeping 320*pitch -> 580*pitch over 80ms with clean ADSR
   */
  public playPop(pitch = 1.0): void {
    if (this.muted) return;
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(580 * pitch, now + 0.08);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.55, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  /**
   * 2. Warm wooden marimba note
   * triangle fundamental + soft sine octave overtone, ~210ms decay
   */
  public playMarimba(freq: number, delaySec = 0): void {
    if (this.muted) return;
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out } = ready;
    const start = ctx.currentTime + delaySec;

    // Fundamental triangle
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.62, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

    osc.connect(gain);
    gain.connect(out);
    osc.start(start);
    osc.stop(start + 0.235);

    // Subtle sine octave overtone
    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2, start);

    overGain.gain.setValueAtTime(0.001, start);
    overGain.gain.linearRampToValueAtTime(0.16, start + 0.008);
    overGain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

    overtone.connect(overGain);
    overGain.connect(out);
    overtone.start(start);
    overtone.stop(start + 0.155);
  }

  /**
   * 3. Playful staggered marimba chord / arpeggio
   */
  public playChord(freqs: number[], staggerMs = 55, initialDelayMs = 0): void {
    if (this.muted) return;
    const ready = this.ensureReady();
    if (!ready) return;
    freqs.forEach((f, idx) => {
      const delaySec = (initialDelayMs + idx * staggerMs) / 1000;
      this.playMarimba(f, delaySec);
    });
  }

  /**
   * 4. Low wooden thud (never harsh alarm)
   * sine wave dropping 140/intensity -> 45Hz over 140ms
   */
  public playThud(intensity = 1.0, delaySec = 0): void {
    if (this.muted) return;
    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out } = ready;
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = Math.max(70, 140 / intensity);
    osc.frequency.setValueAtTime(startFreq, start);
    osc.frequency.exponentialRampToValueAtTime(45, start + 0.14);

    const peak = Math.min(0.95, 0.65 * intensity);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(peak, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);

    osc.connect(gain);
    gain.connect(out);
    osc.start(start);
    osc.stop(start + 0.175);
  }

  /**
   * 5. Soft mechanical ratchet tick for range sliders (50ms throttle)
   */
  public playTick(): void {
    if (this.muted) return;
    const nowMs = Date.now();
    if (nowMs - this.lastTickMs < 50) return;
    this.lastTickMs = nowMs;

    const ready = this.ensureReady();
    if (!ready) return;
    const { ctx, out } = ready;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(900, now);

    // Subtle volume (0.08 absolute -> ~0.4 relative to 0.2 masterGain)
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.38, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  /** Crisp C5 -> G5 start cue */
  public playStart(): void {
    this.playChord([523.25, 783.99], 55);
  }

  /** Crisp coin/card flip E5 -> B5 (50ms) */
  public playFlip(): void {
    this.playChord([659.25, 987.77], 50);
  }

  /** Heavy double thud for 3/3 debt failure reveal */
  public playDoubleThud(): void {
    this.playThud(1.3, 0);
    this.playThud(1.45, 0.11);
  }
}

export const sound = new SoundManager();
