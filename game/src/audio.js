// Gobble Dash — sound: every effect is synthesised with WebAudio, no audio files.
// One job: gobbles, jumps, clinks, alarms and fanfares, with a mute toggle.
export function createSounds() {
  const sounds = {
    ctx: null,
    muted: false,
    ensure() {
      if (!this.ctx) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          this.ctx = new AudioCtx();
        } catch (error) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
      return this.ctx;
    },
    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    },
    play(name) {
      if (this.muted) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      switch (name) {
        case 'jump': this.tone(ctx, now, 320, 520, 0.14, 'triangle', 0.18); break;
        case 'dodge': this.tone(ctx, now, 660, 880, 0.08, 'sine', 0.12); break;
        case 'corn': this.tone(ctx, now, 880, 1320, 0.1, 'sine', 0.15); break;
        case 'hide': this.tone(ctx, now, 240, 160, 0.18, 'sine', 0.12); break;
        case 'hit': this.noise(ctx, now, 0.22, 0.3); this.tone(ctx, now, 180, 60, 0.25, 'sawtooth', 0.2); break;
        case 'gobble': this.gobble(ctx, now); break;
        case 'alarm': this.tone(ctx, now, 520, 520, 0.12, 'square', 0.1); this.tone(ctx, now + 0.14, 660, 660, 0.12, 'square', 0.1); break;
        case 'caught': this.tone(ctx, now, 300, 90, 0.6, 'sawtooth', 0.22); break;
        case 'escape': this.fanfare(ctx, now); break;
        case 'click': this.tone(ctx, now, 700, 700, 0.05, 'sine', 0.1); break;
        default: break;
      }
    },
    tone(ctx, start, from, to, duration, type, volume) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), start + duration);
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    },
    noise(ctx, start, duration, volume) {
      const length = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      source.buffer = buffer;
      gain.gain.setValueAtTime(volume, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(start);
    },
    gobble(ctx, start) {
      // Three quick low "gob-gob-gob" blurps.
      for (let i = 0; i < 3; i += 1) {
        this.tone(ctx, start + i * 0.11, 220 - i * 20, 140 - i * 10, 0.09, 'square', 0.12);
      }
    },
    fanfare(ctx, start) {
      const notes = [523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        this.tone(ctx, start + i * 0.13, freq, freq, 0.22, 'triangle', 0.18);
      });
    },
  };
  return sounds;
}
