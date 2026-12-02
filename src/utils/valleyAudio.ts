/**
 * Procedural Web Audio ambient night-valley soundscape for the Quadra 12 Hero.
 * Zero external audio dependencies: synthesizes a warm nocturnal harmonic pad,
 * gentle breeze noise, and soft bell harmonics routed through a low-pass filter
 * that muffles smoothly on CTA hover transitions.
 */

export class ValleyAmbientAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private muffleFilter: BiquadFilterNode | null = null;
  private stopFns: Array<() => void> = [];
  private shimmerTimer: number | null = null;
  private initialized = false;
  private muted = true;
  private muffled = false;
  private disposed = false;

  public get isInitialized(): boolean {
    return this.initialized;
  }

  public get isMuted(): boolean {
    return this.muted;
  }

  public init(): void {
    if (this.initialized || this.disposed || typeof window === 'undefined') return;
    const AudioCtxClass =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtxClass) return;

    try {
      const ctx = new AudioCtxClass();
      this.ctx = ctx;

      const muffleFilter = ctx.createBiquadFilter();
      muffleFilter.type = 'lowpass';
      muffleFilter.frequency.setValueAtTime(this.muffled ? 420 : 16000, ctx.currentTime);
      muffleFilter.Q.setValueAtTime(0.75, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(0, ctx.currentTime);

      muffleFilter.connect(masterGain);
      masterGain.connect(ctx.destination);

      this.muffleFilter = muffleFilter;
      this.masterGain = masterGain;

      // 1. Warm nocturnal harmonic drone (D2, A2, F#3/E3 gentle chord)
      const droneFreqs = [73.42, 110.0, 164.81, 220.0, 293.66];
      const droneLevels = [0.16, 0.12, 0.08, 0.05, 0.03];

      droneFreqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const oscGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        // Slow organic pitch detune LFO
        const lfo = ctx.createOscillator();
        const lfoDepth = ctx.createGain();
        lfo.type = 'sine';
        lfo.frequency.setValueAtTime(0.07 + idx * 0.023, ctx.currentTime);
        lfoDepth.gain.setValueAtTime(0.45, ctx.currentTime);
        lfo.connect(lfoDepth);
        lfoDepth.connect(osc.frequency);

        // Slow amplitude breathing
        const ampLfo = ctx.createOscillator();
        const ampDepth = ctx.createGain();
        ampLfo.type = 'sine';
        ampLfo.frequency.setValueAtTime(0.05 + idx * 0.017, ctx.currentTime);
        ampDepth.gain.setValueAtTime(droneLevels[idx] * 0.35, ctx.currentTime);
        ampLfo.connect(ampDepth);
        ampDepth.connect(oscGain.gain);

        oscGain.gain.setValueAtTime(droneLevels[idx], ctx.currentTime);

        const padFilter = ctx.createBiquadFilter();
        padFilter.type = 'lowpass';
        padFilter.frequency.setValueAtTime(680 + idx * 140, ctx.currentTime);

        osc.connect(padFilter);
        padFilter.connect(oscGain);
        oscGain.connect(muffleFilter);

        osc.start();
        lfo.start();
        ampLfo.start();

        this.stopFns.push(() => {
          try {
            osc.stop();
            lfo.stop();
            ampLfo.stop();
            osc.disconnect();
            lfo.disconnect();
            ampLfo.disconnect();
            oscGain.disconnect();
            padFilter.disconnect();
          } catch {
            // Ignore cleanup errors
          }
        });
      });

      // 2. Soft night-valley wind noise layer (pink-tinted noise loop)
      const bufferSeconds = 4;
      const sampleRate = ctx.sampleRate;
      const noiseBuffer = ctx.createBuffer(1, sampleRate * bufferSeconds, sampleRate);
      const data = noiseBuffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < data.length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
      }

      const noiseSource = ctx.createBufferSource();
      noiseSource.buffer = noiseBuffer;
      noiseSource.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = 'bandpass';
      windFilter.frequency.setValueAtTime(340, ctx.currentTime);
      windFilter.Q.setValueAtTime(1.1, ctx.currentTime);

      const windLfo = ctx.createOscillator();
      const windLfoGain = ctx.createGain();
      windLfo.type = 'sine';
      windLfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      windLfoGain.gain.setValueAtTime(140, ctx.currentTime);
      windLfo.connect(windLfoGain);
      windLfoGain.connect(windFilter.frequency);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.18, ctx.currentTime);

      noiseSource.connect(windFilter);
      windFilter.connect(windGain);
      windGain.connect(muffleFilter);

      noiseSource.start();
      windLfo.start();

      this.stopFns.push(() => {
        try {
          noiseSource.stop();
          windLfo.stop();
          noiseSource.disconnect();
          windLfo.disconnect();
          windFilter.disconnect();
          windGain.disconnect();
        } catch {
          // Ignore cleanup errors
        }
      });

      // 3. Delicate ambient blossom chime pulses when unmuted
      const pentatonic = [440, 493.88, 587.33, 659.25, 739.99, 880];
      const scheduleNextChime = () => {
        if (this.disposed) return;
        const delayMs = 2600 + Math.random() * 3400;
        this.shimmerTimer = window.setTimeout(() => {
          if (!this.disposed && !this.muted && this.ctx && this.muffleFilter) {
            this.triggerSoftChime(pentatonic[Math.floor(Math.random() * pentatonic.length)]);
          }
          scheduleNextChime();
        }, delayMs);
      };
      scheduleNextChime();

      this.initialized = true;
    } catch {
      this.initialized = false;
    }
  }

  private triggerSoftChime(freq: number): void {
    if (!this.ctx || !this.muffleFilter || this.muted) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.032, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);

      osc.connect(gain);
      gain.connect(this.muffleFilter);

      osc.start(now);
      osc.stop(now + 2.9);
    } catch {
      // Ignore transient audio errors
    }
  }

  public toggleMute(): boolean {
    if (!this.initialized) {
      this.init();
    }
    if (!this.ctx || !this.masterGain) {
      this.muted = !this.muted;
      return this.muted;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    this.muted = !this.muted;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);

    if (this.muted) {
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.45);
    } else {
      this.masterGain.gain.linearRampToValueAtTime(0.36, now + 0.85);
    }
    return this.muted;
  }

  public setMuffled(muffled: boolean): void {
    this.muffled = muffled;
    if (!this.ctx || !this.muffleFilter) return;
    const now = this.ctx.currentTime;
    this.muffleFilter.frequency.cancelScheduledValues(now);
    this.muffleFilter.frequency.setValueAtTime(this.muffleFilter.frequency.value, now);
    this.muffleFilter.frequency.exponentialRampToValueAtTime(
      muffled ? 420 : 16000,
      now + 0.65,
    );
  }

  public dispose(): void {
    this.disposed = true;
    if (this.shimmerTimer !== null) {
      window.clearTimeout(this.shimmerTimer);
      this.shimmerTimer = null;
    }
    this.stopFns.forEach((fn) => fn());
    this.stopFns = [];
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.muffleFilter = null;
    this.initialized = false;
  }
}
