/**
 * Web Audio API retro casino sound synthesizer with master gain & limiting.
 * Zero external audio files required; unlocks gracefully on first user gesture.
 */
class CasinoAudioEngine {
  private ctx: AudioContext | null = null;
  private outputNode: AudioNode | null = null;
  private muted = false;

  public setMuted(muted: boolean) {
    this.muted = muted;
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private ensureContext(): { ctx: AudioContext; out: AudioNode } | null {
    if (this.muted || typeof window === 'undefined') return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();

        // Master gain boosted through a gentle limiter for loud, punchy, distortion-free sound
        const masterGain = this.ctx.createGain();
        masterGain.gain.value = 1.6;

        const compressor = this.ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-10, this.ctx.currentTime);
        compressor.knee.setValueAtTime(12, this.ctx.currentTime);
        compressor.ratio.setValueAtTime(4, this.ctx.currentTime);
        compressor.attack.setValueAtTime(0.004, this.ctx.currentTime);
        compressor.release.setValueAtTime(0.12, this.ctx.currentTime);

        masterGain.connect(compressor);
        compressor.connect(this.ctx.destination);
        this.outputNode = masterGain;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume();
      }
      return this.outputNode ? { ctx: this.ctx, out: this.outputNode } : null;
    } catch {
      return null;
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number,
  ) {
    const audio = this.ensureContext();
    if (!audio) return;

    const { ctx, out } = audio;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(out);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playButtonClick() {
    this.playTone(540, 0.06, 'triangle', 0.2, 0, 320);
  }

  public playLeverPull() {
    this.playTone(220, 0.1, 'sawtooth', 0.22, 0, 110);
    this.playTone(340, 0.08, 'square', 0.11, 0.07, 190);
    this.playTone(480, 0.09, 'triangle', 0.18, 0.14, 620);
  }

  public playSpinTick() {
    this.playTone(880 + Math.random() * 180, 0.032, 'square', 0.075, 0, 420);
  }

  public playReelStop(reelIndex: number) {
    const base = 138 - reelIndex * 8;
    // Punchy mechanical cabinet thud + crisp metallic latch click
    this.playTone(base, 0.125, 'triangle', 0.48, 0, 46);
    this.playTone(420 + reelIndex * 35, 0.04, 'square', 0.12, 0, 180);
  }

  public playSmallWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.19, 'triangle', 0.28, i * 0.075);
      this.playTone(n * 2, 0.12, 'sine', 0.1, i * 0.075);
    });
  }

  public playBigWin() {
    const fanfare = [
      { f: 523.25, d: 0.14 },
      { f: 659.25, d: 0.14 },
      { f: 783.99, d: 0.14 },
      { f: 1046.5, d: 0.24 },
      { f: 783.99, d: 0.13 },
      { f: 1046.5, d: 0.34 },
      { f: 1318.5, d: 0.46 },
    ];
    let t = 0;
    fanfare.forEach((note) => {
      this.playTone(note.f, note.d, 'triangle', 0.32, t);
      this.playTone(note.f * 0.5, note.d, 'sawtooth', 0.11, t);
      this.playTone(note.f * 2, note.d * 0.85, 'sine', 0.12, t);
      t += note.d * 0.78;
    });

    // Celebratory coin jingle sparkle
    for (let i = 0; i < 8; i++) {
      this.playTone(1800 + Math.random() * 1400, 0.09, 'sine', 0.1, 0.18 + i * 0.09);
    }
  }

  public playTopUp() {
    this.playTone(440, 0.1, 'sine', 0.22, 0);
    this.playTone(659.25, 0.13, 'sine', 0.24, 0.07);
    this.playTone(880, 0.2, 'triangle', 0.26, 0.14);
  }

  public playCoinFlipTick(pitchBoost = 0) {
    const freq = 1450 + pitchBoost * 110 + Math.random() * 140;
    this.playTone(freq, 0.055, 'sine', 0.16, 0, freq * 1.18);
    this.playTone(freq * 0.5, 0.04, 'triangle', 0.08, 0);
  }

  public playCoinWin() {
    const notes = [587.33, 739.99, 880, 1174.66];
    notes.forEach((n, i) => {
      this.playTone(n, 0.22, 'triangle', 0.3, i * 0.07);
      this.playTone(n * 2, 0.14, 'sine', 0.14, i * 0.07);
    });
    for (let i = 0; i < 6; i++) {
      this.playTone(1950 + i * 210, 0.09, 'sine', 0.11, 0.16 + i * 0.055);
    }
  }

  public playCoinLose() {
    this.playTone(392, 0.18, 'triangle', 0.26, 0, 311.13);
    this.playTone(311.13, 0.22, 'triangle', 0.26, 0.16, 220);
    this.playTone(207.65, 0.36, 'sawtooth', 0.15, 0.34, 155.56);
  }

  public playCollect() {
    this.playTone(783.99, 0.09, 'triangle', 0.26, 0);
    this.playTone(1046.5, 0.14, 'triangle', 0.28, 0.065);
    this.playTone(1567.98, 0.22, 'sine', 0.16, 0.12);
  }
}

export const casinoAudio = new CasinoAudioEngine();
