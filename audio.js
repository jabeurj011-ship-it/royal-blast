/* مؤثرات صوتية مولّدة بـ WebAudio — بدون ملفات خارجية */
const Sound = {
  ctx: null,
  muted: false,
  unlock() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!this.ctx) this.ctx = new AC();
    if (this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur = 0.12, type = 'sine', vol = 0.12, delay = 0, slide = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain).connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + dur);
  },
  swap() { this.tone(330, 0.08, 'triangle', 0.1, 0, 160); },
  invalid() { this.tone(170, 0.16, 'square', 0.05, 0, -70); },
  match(chain = 1) {
    const base = 420 * Math.pow(1.12, Math.min(chain, 10));
    this.tone(base, 0.13);
    this.tone(base * 1.5, 0.15, 'sine', 0.08, 0.04);
  },
  booster() { this.tone(520, 0.25, 'sawtooth', 0.06, 0, 700); },
  boom() { this.tone(150, 0.32, 'sawtooth', 0.13, 0, -100); },
  win() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.25, 'triangle', 0.12, i * 0.12)); },
  lose() { [392, 330, 262].forEach((f, i) => this.tone(f, 0.3, 'triangle', 0.1, i * 0.16)); },
};
