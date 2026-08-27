// Web Audio API Synthesizer & Ambient Soundscapes Engine

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.ambientSource = null;
    this.ambientGain = null;
    this.currentAmbientType = 'none';
    this.ambientVolume = 0.35;
    this.isMuted = false;
  }

  initContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Play a gentle melodic focus chime
  playTimerChime() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (major arpeggio)

      notes.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.12);

        gain.gain.setValueAtTime(0.001, now + i * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.18, now + i * 0.12 + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now + i * 0.12);
        osc.stop(now + i * 0.12 + 1.3);
      });
    } catch (e) {
      console.warn('Audio chime playback notice:', e.message);
    }
  }

  // Play a soft bell for check-in intervals
  playIntervalBell() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(440, now); // A4
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.15);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.15, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 1.6);
    } catch (e) {
      console.warn('Interval bell error:', e.message);
    }
  }

  // Play subtle tick/click for task toggle
  playClick() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.06);
    } catch (e) {
      // ignore
    }
  }

  // Play warm intervention attention sound
  playInterventionCue() {
    if (this.isMuted) return;
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(329.63, now); // E4
      osc.frequency.exponentialRampToValueAtTime(493.88, now + 0.2); // B4

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.12, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.9);
    } catch (e) {
      // ignore
    }
  }

  // Start continuous ambient background soundscape
  startAmbient(type = 'binaural-40hz') {
    this.stopAmbient();
    if (type === 'none' || this.isMuted) {
      this.currentAmbientType = 'none';
      return;
    }

    try {
      this.initContext();
      if (!this.ctx) return;

      this.currentAmbientType = type;
      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.setValueAtTime(this.ambientVolume, this.ctx.currentTime);
      this.ambientGain.connect(this.ctx.destination);

      if (type === 'binaural-40hz') {
        // Gamma wave focus: 200Hz base + 240Hz right = 40Hz binaural beat
        const merger = this.ctx.createChannelMerger(2);
        
        const oscL = this.ctx.createOscillator();
        oscL.type = 'sine';
        oscL.frequency.setValueAtTime(200, this.ctx.currentTime);
        oscL.connect(merger, 0, 0);

        const oscR = this.ctx.createOscillator();
        oscR.type = 'sine';
        oscR.frequency.setValueAtTime(240, this.ctx.currentTime);
        oscR.connect(merger, 0, 1);

        merger.connect(this.ambientGain);

        oscL.start();
        oscR.start();
        this.ambientSource = { oscL, oscR };
      } else if (type === 'white-noise' || type === 'rain') {
        // Synthesize filtered noise buffer
        const bufferSize = this.ctx.sampleRate * 2;
        const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);

        let lastOut = 0.0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          // Pink/brown filter integration
          lastOut = (lastOut + 0.02 * white) / 1.02;
          output[i] = lastOut * 3.5;
        }

        const whiteNoise = this.ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = type === 'rain' ? 'lowpass' : 'bandpass';
        filter.frequency.setValueAtTime(type === 'rain' ? 800 : 1200, this.ctx.currentTime);
        filter.Q.setValueAtTime(1, this.ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(this.ambientGain);

        whiteNoise.start();
        this.ambientSource = whiteNoise;
      } else if (type === 'deep-focus') {
        // Warm deep drone
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, this.ctx.currentTime); // A2 deep hum

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(350, this.ctx.currentTime);

        osc.connect(filter);
        filter.connect(this.ambientGain);

        osc.start();
        this.ambientSource = osc;
      }
    } catch (e) {
      console.warn('Ambient start error:', e.message);
    }
  }

  stopAmbient() {
    if (this.ambientSource) {
      try {
        if (this.ambientSource.oscL && this.ambientSource.oscR) {
          this.ambientSource.oscL.stop();
          this.ambientSource.oscR.stop();
        } else if (typeof this.ambientSource.stop === 'function') {
          this.ambientSource.stop();
        }
      } catch (e) {
        // ignore
      }
      this.ambientSource = null;
    }
    this.currentAmbientType = 'none';
  }

  setAmbientVolume(volume) {
    this.ambientVolume = Math.max(0, Math.min(1, volume));
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(this.ambientVolume, this.ctx.currentTime);
    }
  }

  setMuted(muted) {
    this.isMuted = muted;
    if (muted) {
      this.stopAmbient();
    }
  }
}

export const soundEngine = new SoundEngine();
export default soundEngine;
