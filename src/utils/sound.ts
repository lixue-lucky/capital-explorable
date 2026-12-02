// Warm acoustic-inspired Web Audio API foley engine (zero external assets)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private lastTickTime = 0;

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(next: boolean): void {
    this.muted = next;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Helper: warm low-pass filtered pluck/marimba note */
  private playWarmTone(
    freq: number,
    startTime: number,
    duration: number,
    peakGain = 0.08,
    type: OscillatorType = 'sine',
    endFreq?: number
  ): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1800, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  /** Soft wooden marimba tap */
  public playClick(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(440, now, 0.055, 0.07, 'sine', 310);
  }

  /** Gentle throttled tick for range sliders */
  public playTick(): void {
    const nowMs = Date.now();
    if (nowMs - this.lastTickTime < 60) return;
    this.lastTickTime = nowMs;
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(620, now, 0.03, 0.035, 'sine', 480);
  }

  /** Warm bell-like coin chime (pentatonic sweet overtone) */
  public playCoin(pitchShift = 1): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(880 * pitchShift, now, 0.16, 0.065, 'sine');
    this.playWarmTone(1318.5 * pitchShift, now + 0.045, 0.22, 0.055, 'sine');
  }

  /** Gentle cascading coin chimes */
  public playCoinCascade(count = 5): void {
    const ratios = [1, 1.122, 1.26, 1.498, 1.682, 2];
    for (let i = 0; i < count; i++) {
      const ratio = ratios[i % ratios.length];
      window.setTimeout(() => {
        this.playCoin(ratio * 0.85);
      }, i * 70);
    }
  }

  /** Soft mechanical wooden lever clunk */
  public playLever(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(240, now, 0.09, 0.09, 'triangle', 125);
    this.playWarmTone(360, now + 0.06, 0.06, 0.05, 'sine', 260);
  }

  /** Plucked string snap for 130% tightrope break (dramatic without harshness) */
  public playSnap(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(420, now, 0.24, 0.12, 'triangle', 95);
    this.playWarmTone(210, now + 0.02, 0.28, 0.1, 'sine', 68);
  }

  /** Soft low rumble for storm / drawdown */
  public playStorm(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(155, now, 0.28, 0.11, 'sine', 78);
    this.playWarmTone(116, now + 0.05, 0.3, 0.08, 'triangle', 64);
  }

  /** Gentle warm two-note marimba page transition */
  public playPageTurn(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(392, now, 0.12, 0.055, 'sine'); // G4
    this.playWarmTone(523.25, now + 0.055, 0.16, 0.055, 'sine'); // C5
  }

  /** Tactile soft stamp thud + warm tonal cue */
  public playStamp(tone: 'good' | 'bad' | 'warn' = 'warn'): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playWarmTone(140, now, 0.14, 0.15, 'sine', 52);

    if (tone === 'good') {
      this.playWarmTone(523.25, now + 0.04, 0.18, 0.065, 'sine');
      this.playWarmTone(659.25, now + 0.1, 0.24, 0.065, 'sine');
    } else if (tone === 'bad') {
      this.playWarmTone(246.94, now + 0.03, 0.2, 0.075, 'triangle', 174.61);
    } else {
      this.playWarmTone(349.23, now + 0.04, 0.16, 0.065, 'sine', 293.66);
    }
  }

  /** Warm pentatonic victory chime */
  public playFanfare(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      this.playWarmTone(freq, now + i * 0.085, 0.28, 0.075, 'sine');
    });
  }
}

export const sound = new SoundEngine();
