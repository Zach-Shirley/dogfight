// Tiny Web Audio synth: every sound is generated, no audio files.
export class Sfx {
  constructor() { this.ctx = null; this.muted = false; this.last = {}; }
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.5; this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 0.6, buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; this.noise = buf;
  }
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.value = m ? 0 : 0.5; }
  ok(name, gap) { if (!this.ctx || this.muted) return false; const t = this.ctx.currentTime; if (this.last[name] && t - this.last[name] < gap) return false; this.last[name] = t; return true; }
  tone(f0, f1, dur, type = 'square', vol = 0.15) {
    const c = this.ctx, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  hiss(dur, freq, vol = 0.2, q = 1) {
    const c = this.ctx, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur);
  }
  gun() { if (this.ok('gun', 0.07)) { this.hiss(0.06, 1800, 0.12, 2); this.tone(220, 90, 0.05, 'square', 0.04); } }
  hit() { if (this.ok('hit', 0.05)) this.tone(900, 400, 0.05, 'triangle', 0.08); }
  hurt() { if (this.ok('hurt', 0.12)) { this.hiss(0.12, 500, 0.25, 1); this.tone(160, 60, 0.12, 'sawtooth', 0.08); } }
  boom(big) { if (this.ok('boom', 0.06)) { this.hiss(big ? 0.9 : 0.5, big ? 260 : 400, 0.5, 0.7); this.tone(120, 30, big ? 0.6 : 0.35, 'sine', 0.3); } }
  missile() { if (this.ok('missile', 0.1)) this.hiss(0.5, 1200, 0.2, 0.6); }
  flare() { if (this.ok('flare', 0.1)) { this.tone(1400, 700, 0.2, 'triangle', 0.08); this.hiss(0.25, 3000, 0.1, 1); } }
  lock() { if (this.ok('lock', 0.25)) this.tone(1320, 1320, 0.08, 'square', 0.05); }
  locked() { if (this.ok('locked', 0.5)) { this.tone(1760, 1760, 0.12, 'square', 0.06); } }
  warn() { if (this.ok('warn', 0.32)) this.tone(880, 660, 0.14, 'sawtooth', 0.08); }
  pickup() { if (this.ok('pickup', 0.05)) { this.tone(660, 990, 0.08, 'triangle', 0.1); setTimeout(() => this.ctx && this.tone(990, 1320, 0.1, 'triangle', 0.1), 70); } }
  streak(n) { if (!this.ok('streak', 0.2)) return; [523, 659, 784, 1047].slice(0, Math.min(4, n)).forEach((f, i) => setTimeout(() => this.ctx && this.tone(f, f, 0.12, 'square', 0.07), i * 80)); }
  overheat() { if (this.ok('oh', 0.5)) this.hiss(0.5, 6000, 0.12, 0.5); }
  gust() { if (this.ok('gust', 1)) this.hiss(1.4, 400, 0.18, 0.4); }
  thunder() { if (this.ok('thunder', 2)) { this.hiss(1.6, 120, 0.5, 0.5); this.tone(70, 30, 1.2, 'sine', 0.25); } }
  wing() { if (!this.ok('wing', 0.3)) return; [587, 880].forEach((f, i) => setTimeout(() => this.ctx && this.tone(f, f * 1.02, 0.16, 'triangle', 0.1), i * 110)); }
  badge() { if (!this.ok('badge', 0.3)) return; [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => this.ctx && this.tone(f, f, 0.15, 'triangle', 0.09), i * 90)); }
}
