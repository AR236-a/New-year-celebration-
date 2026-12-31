class CelestialSound {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private userMuted = false;

  public isEnabled(): boolean {
    return this.enabled && !this.userMuted;
  }

  public setEnabled(next: boolean): void {
    this.enabled = next;
    this.userMuted = !next;
    if (next && typeof window !== 'undefined') {
      const ctx = this.ensureContext();
      if (ctx && ctx.state === 'running') {
        this.playChime(587.33, 0.06, 1.1);
      }
    }
  }

  public tryAutoUnlock(): void {
    if (this.userMuted || typeof window === 'undefined') return;
    this.enabled = true;
    this.ensureContext();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        try {
          this.ctx = new AudioCtx();
        } catch {
          return null;
        }
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public playChime(freq = 659.25, gainLevel = 0.055, duration = 1.4): void {
    if (!this.isEnabled()) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    const harmonicGain = ctx.createGain();
    harmonicGain.gain.value = 0.16;

    osc.connect(gain);
    harmonic.connect(harmonicGain);
    harmonicGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.05);
    harmonic.stop(now + duration + 0.05);
  }

  public playOpeningSparkle(): void {
    if (!this.isEnabled()) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      window.setTimeout(() => this.playChime(freq, 0.032, 1.5), idx * 140);
    });
  }

  public playEnvelopeOpen(): void {
    if (!this.isEnabled()) return;
    this.ensureContext();
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      window.setTimeout(() => this.playChime(freq, 0.045, 1.5), idx * 110);
    });
  }

  public playCountdownTick(step: number): void {
    if (!this.isEnabled()) return;
    const freqMap: Record<number, number> = {
      3: 440,
      2: 523.25,
      1: 659.25,
    };
    this.playChime(freqMap[step] ?? 523.25, 0.06, 0.9);
  }

  public playFireworkBloom(): void {
    if (!this.isEnabled()) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const bufferSize = Math.floor(ctx.sampleRate * 0.45);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(110, now + 0.42);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }
}

export const celestialSound = new CelestialSound();
