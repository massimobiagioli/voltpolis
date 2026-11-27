export class AudioManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  unlock() {
    if (!this.enabled) return;
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return;
    if (!this.ctx) this.ctx = new Context();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  tone(frequency, duration, { type = 'sine', gain = 0.05, delay = 0 } = {}) {
    if (!this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const oscillator = this.ctx.createOscillator();
    const volume = this.ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    volume.gain.setValueAtTime(0.0001, start);
    volume.gain.exponentialRampToValueAtTime(gain, start + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(volume);
    volume.connect(this.ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  noise(duration, { gain = 0.2, from = 1800, to = 120, delay = 0 } = {}) {
    if (!this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const length = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let index = 0; index < length; index += 1) {
      data[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 2;
    }
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(from, start);
    filter.frequency.exponentialRampToValueAtTime(to, start + duration);
    const volume = this.ctx.createGain();
    volume.gain.setValueAtTime(gain, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(volume);
    volume.connect(this.ctx.destination);
    source.start(start);
    source.stop(start + duration + 0.02);
  }

  slide(from, to, duration, { type = 'square', gain = 0.04, delay = 0 } = {}) {
    if (!this.ctx) return;
    const start = this.ctx.currentTime + delay;
    const oscillator = this.ctx.createOscillator();
    const volume = this.ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(from, start);
    oscillator.frequency.exponentialRampToValueAtTime(to, start + duration);
    volume.gain.setValueAtTime(gain, start);
    volume.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(volume);
    volume.connect(this.ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  play(name, { pitch = 0 } = {}) {
    this.unlock();
    if (!this.ctx) return;
    const shift = 2 ** (pitch / 12);
    switch (name) {
      case 'click':
        this.tone(660, 0.06, { type: 'square', gain: 0.03 });
        break;
      case 'ding':
        this.tone(880, 0.22, { type: 'sine', gain: 0.07 });
        this.tone(1320, 0.3, { type: 'sine', gain: 0.05, delay: 0.08 });
        break;
      case 'buzz':
        this.tone(140, 0.28, { type: 'sawtooth', gain: 0.05 });
        this.tone(110, 0.22, { type: 'square', gain: 0.03, delay: 0.05 });
        break;
      case 'pop':
        this.tone(320, 0.12, { type: 'triangle', gain: 0.05 });
        break;
      case 'fail':
        this.tone(220, 0.2, { type: 'sawtooth', gain: 0.04 });
        this.tone(180, 0.3, { type: 'sawtooth', gain: 0.04, delay: 0.14 });
        break;
      case 'boom':
        this.noise(0.55, { gain: 0.32, from: 2400, to: 90 });
        this.slide(160, 40, 0.4, { type: 'sine', gain: 0.12 });
        this.slide(900, 1600, 0.12, { type: 'triangle', gain: 0.04, delay: 0.42 });
        this.slide(1600, 500, 0.22, { type: 'triangle', gain: 0.04, delay: 0.54 });
        break;
      case 'snap':
        this.tone(980 * shift, 0.05, { type: 'square', gain: 0.025 });
        this.tone(1480 * shift, 0.09, { type: 'sine', gain: 0.035, delay: 0.03 });
        break;
      case 'place':
        this.slide(420 * shift, 760 * shift, 0.09, { type: 'triangle', gain: 0.05 });
        break;
      case 'coin':
        this.tone(988 * shift, 0.08, { type: 'square', gain: 0.03 });
        this.tone(1319 * shift, 0.26, { type: 'square', gain: 0.03, delay: 0.07 });
        break;
      case 'charge':
        this.slide(180, 1200, 0.9, { type: 'sawtooth', gain: 0.025 });
        this.slide(360, 2400, 0.9, { type: 'sine', gain: 0.02 });
        break;
      case 'whoosh':
        this.noise(0.35, { gain: 0.12, from: 400, to: 3000 });
        break;
      case 'meow':
        this.slide(520, 880, 0.14, { type: 'triangle', gain: 0.05 });
        this.slide(880, 420, 0.32, { type: 'triangle', gain: 0.05, delay: 0.13 });
        break;
      case 'purr':
        this.slide(70, 60, 0.5, { type: 'sawtooth', gain: 0.04 });
        break;
      case 'success':
        [523, 659, 784, 1047].forEach((frequency, index) => {
          this.tone(frequency, 0.24, { type: 'sine', gain: 0.06, delay: index * 0.11 });
        });
        break;
      default:
        this.tone(440, 0.08, { type: 'sine', gain: 0.03 });
    }
  }
}
