class SoundEngine {
  constructor() {
    this.muted = localStorage.getItem('ck_muted') === '1';
    this.ctx = null;
  }

  ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('ck_muted', this.muted ? '1' : '0');
    return this.muted;
  }

  tone(freq, dur = 0.12, type = 'sine', gainVal = 0.08, delay = 0) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainVal, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur);
  }

  swap() { this.tone(420, 0.08, 'triangle', 0.06); }
  invalid() { this.tone(180, 0.14, 'sawtooth', 0.05); }
  pop(combo = 1) {
    const base = 520 + Math.min(combo, 6) * 75;
    this.tone(base, 0.11, 'sine', 0.08);
    this.tone(base * 1.25, 0.12, 'triangle', 0.05, 0.05);
  }
  boom() {
    this.tone(130, 0.25, 'sawtooth', 0.11);
    this.tone(75, 0.3, 'square', 0.07, 0.04);
  }
  win() {
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.09, i * 0.09));
  }
}
