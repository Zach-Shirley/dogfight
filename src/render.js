import { planeSprite, shadowSprite, drawTrail, makeCanvas, INK, star, shade } from './art.js';
import { TEAM_COLORS, P, NIGHT } from './sim.js';

const GS = 0.3; // ground canvas scale
const DESERT = ['#ecd0a0', '#e3b98a', '#efd9b0', '#dcb48c', '#e9c497', '#f1dcb6'];
const FIELDS = ['#dfe5c2', '#efdca6', '#f3cfa8', '#cbe2d6', '#e5dbee', '#d6e3bd', '#f2e2bd'];

export class Renderer {
  constructor(canvas, mini) {
    this.cv = canvas; this.c = canvas.getContext('2d'); this.mini = mini; this.mc = mini.getContext('2d');
    this.cam = { x: 0, y: 0, z: 1 }; this.marks = []; this.dmgDirs = []; this.aimHeading = null; this.parts = []; this.shake = 0; this.cloudImgs = new Map(); this.floaters = []; this.rockImgs = new Map();
    this.resize();
  }
  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2); this.dpr = dpr;
    const w = window.innerWidth, h = window.innerHeight; this.w = w; this.h = h;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.baseZ = Math.max(0.6, Math.min(1.05, Math.min(w, h) / 600 + (Math.max(w, h) > 1100 ? 0.05 : 0)));
    const ms = this.mini.clientWidth || 110; this.mini.width = ms * dpr; this.mini.height = ms * dpr;
  }
  setWorld(w) {
    this.world = w; this.parts = []; this.floaters = []; this.cloudImgs.clear(); this.rockImgs.clear();
    // ground: patchwork fields, rivers, halftone
    const gs = Math.ceil(w.size * GS); const g = makeCanvas(gs, gs), c = g.getContext('2d'); this.ground = g;
    let seed = w.size * 13 + 7; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const PAL = w.canyon ? DESERT : FIELDS; c.fillStyle = w.canyon ? '#efd8ad' : '#f3e6c8'; c.fillRect(0, 0, gs, gs);
    const cell = 340 * GS;
    for (let x = -cell; x < gs + cell; x += cell) for (let y = -cell; y < gs + cell; y += cell) {
      const jx = (R() - 0.5) * cell * 0.5, jy = (R() - 0.5) * cell * 0.5;
      for (let k = 0; k < 3; k++) {
        c.fillStyle = PAL[(R() * PAL.length) | 0]; const fw = cell * (0.35 + R() * 0.5), fh = cell * (0.3 + R() * 0.5);
        rr(c, x + jx + R() * cell * 0.5, y + jy + R() * cell * 0.5, fw, fh, 10 * GS * 3); c.fill();
        if (R() < 0.3) { c.strokeStyle = 'rgba(43,42,51,0.05)'; c.lineWidth = 2; for (let i = 1; i < 5; i++) { c.beginPath(); c.moveTo(x + jx, y + jy + fh * i / 5); c.lineTo(x + jx + fw, y + jy + fh * i / 5); c.stroke(); } }
      }
    }
    // lakes and a river
    if (w.canyon) c.globalAlpha = 0; // dry country: no lakes or river
    for (let i = 0; i < 6; i++) { c.fillStyle = '#9cc9d9'; c.beginPath(); c.ellipse(R() * gs, R() * gs, 40 + R() * 90, 30 + R() * 60, R() * 3, 0, 7); c.fill(); }
    c.strokeStyle = '#9cc9d9'; c.lineWidth = 22 * GS * 2; c.lineCap = 'round'; c.beginPath(); let rx = 0, ry = R() * gs; c.moveTo(rx, ry);
    while (rx < gs) { rx += 60 + R() * 80; ry += (R() - 0.5) * 140; c.lineTo(rx, ry); } c.stroke(); c.globalAlpha = 1;
    // halftone dots for a printed look
    // night: farmhouse and village lights (drawn above the dark)
    this.lights = [];
    if (w.night) for (let i = 0; i < w.size * w.size / 90000; i++) { const x = R() * w.size, y = R() * w.size, n = R() < 0.25 ? 3 + (R() * 6 | 0) : 1; for (let j = 0; j < n; j++) this.lights.push({ x: x + (R() - 0.5) * 90, y: y + (R() - 0.5) * 90, r: 2 + R() * 2.5, ph: R() * 7 }); }
    c.fillStyle = 'rgba(43,42,51,0.05)'; for (let x = 0; x < gs; x += 9) for (let y = (x / 9 & 1) * 4.5; y < gs; y += 9) { c.beginPath(); c.arc(x, y, 1.3, 0, 7); c.fill(); }
  }
  cloudImg(cl) {
    let im = this.cloudImgs.get(cl); if (im) return im;
    const pad = 16, size = Math.ceil(cl.r * 2 + pad * 2), sc = 0.5; im = makeCanvas(Math.ceil(size * sc), Math.ceil(size * sc)); const c = im.getContext('2d');
    c.scale(sc, sc); c.translate(size / 2, size / 2);
    c.fillStyle = 'rgba(43,42,51,0.35)'; for (const q of cl.puffs) { c.beginPath(); c.arc(q.dx, q.dy, q.r + 3, 0, 7); c.fill(); }
    c.fillStyle = '#c8d6e5'; for (const q of cl.puffs) { c.beginPath(); c.arc(q.dx, q.dy, q.r, 0, 7); c.fill(); }
    c.fillStyle = '#fbfaf5'; for (const q of cl.puffs) { c.beginPath(); c.arc(q.dx - q.r * 0.12, q.dy - q.r * 0.16, q.r * 0.86, 0, 7); c.fill(); }
    im.size = size; this.cloudImgs.set(cl, im); return im;
  }
  // a sandstone spire seen from above: cast shadow, dark flank, lit top with strata rings
  rockImg(k) {
    let im = this.rockImgs.get(k); if (im) return im;
    const pad = 48, size = Math.ceil(k.r * 2 + pad * 2), sc = 0.6; im = makeCanvas(Math.ceil(size * sc), Math.ceil(size * sc)); const c = im.getContext('2d');
    c.scale(sc, sc); c.translate(size / 2, size / 2);
    let seed = k.seed % 2147483646 + 1; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const n = 13, pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, rr = k.r * (0.86 + R() * 0.16); pts.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
    const poly = (dx, dy, f) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x * f + dx, y * f + dy) : c.moveTo(x * f + dx, y * f + dy)); c.closePath(); };
    c.fillStyle = 'rgba(43,42,51,0.22)'; poly(22, 30, 1); c.fill();
    c.fillStyle = '#9a5a36'; poly(0, 0, 1); c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#d4864f'; poly(-6, -9, 0.9); c.fill(); c.stroke();
    c.strokeStyle = '#b86d3e'; c.lineWidth = 2; for (const f of [0.66, 0.42]) { poly(-6, -9, f); c.stroke(); }
    c.fillStyle = 'rgba(255,226,180,0.45)'; c.beginPath(); c.ellipse(-6 - k.r * 0.28, -9 - k.r * 0.3, k.r * 0.32, k.r * 0.18, -0.6, 0, 7); c.fill();
    im.size = size; this.rockImgs.set(k, im); return im;
  }
  burst(x, y, n, cols, spd = 180, life = 0.8, kind = 'scrap') {
    for (let i = 0; i < n && this.parts.length < 700; i++) { const a = Math.random() * 7, s = spd * (0.3 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life, max: life, col: cols[i % cols.length], r: kind === 'smoke' ? 6 + Math.random() * 10 : 2 + Math.random() * 3, kind, rot: Math.random() * 7 }); }
  }
  floater(x, y, text, col) { this.floaters.push({ x, y, text, col, t: 1.2 }); }
  update(dt) {
    for (const q of this.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vx *= 0.95; q.vy *= 0.95; q.life -= dt; q.rot += dt * 6; }
    this.parts = this.parts.filter(q => q.life > 0);
    for (const f of this.floaters) { f.t -= dt; f.y -= 30 * dt; } this.floaters = this.floaters.filter(f => f.t > 0);
    this.shake = Math.max(0, this.shake - dt * 2);
    for (const m of this.marks) m.t -= dt; this.marks = this.marks.filter(m => m.t > 0);
    for (const m of this.dmgDirs) m.t -= dt; this.dmgDirs = this.dmgDirs.filter(m => m.t > 0);
  }
  follow(p, dt, snap) {
    const look = 0.35; const tx = p.x + p.vx * look, ty = p.y + p.vy * look;
    const z = this.baseZ * (p.boosting ? 0.94 : 1);
    if (snap) { this.cam.x = tx; this.cam.y = ty; this.cam.z = z; return; }
    const k = 1 - Math.exp(-dt * 4); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k; this.cam.z += (z - this.cam.z) * (1 - Math.exp(-dt * 2));
  }
  draw(w, me, opt) {
    const c = this.c, d = this.dpr, cam = this.cam, z = cam.z, W = this.w, H = this.h;
    const sx = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 14 : 0, sy = this.shake > 0 ? (Math.random() - 0.5) * this.shake * 14 : 0;
    c.setTransform(d, 0, 0, d, 0, 0);
    const vx0 = cam.x - W / 2 / z, vy0 = cam.y - H / 2 / z, vw = W / z, vh = H / z;
    // ground
    c.fillStyle = '#e7d6b0'; c.fillRect(0, 0, W, H);
    c.imageSmoothingEnabled = true;
    { const gx = vx0 * GS, gy = vy0 * GS, gw = vw * GS, gh = vh * GS; const cx0 = Math.max(0, gx), cy0 = Math.max(0, gy), cx1 = Math.min(this.ground.width, gx + gw), cy1 = Math.min(this.ground.height, gy + gh);
      if (cx1 > cx0 && cy1 > cy0) c.drawImage(this.ground, cx0, cy0, cx1 - cx0, cy1 - cy0, (cx0 - gx) / GS * z + sx, (cy0 - gy) / GS * z + sy, (cx1 - cx0) / GS * z, (cy1 - cy0) / GS * z); }
    c.setTransform(d * z, 0, 0, d * z, d * (W / 2 - cam.x * z + sx), d * (H / 2 - cam.y * z + sy));
    // arena edge
    c.strokeStyle = 'rgba(228,87,46,0.7)'; c.lineWidth = 6; c.setLineDash([30, 20]); c.strokeRect(0, 0, w.size, w.size); c.setLineDash([]);
    c.fillStyle = 'rgba(43,42,51,0.12)'; c.fillRect(-2000, -2000, w.size + 4000, 2000); c.fillRect(-2000, w.size, w.size + 4000, 2000); c.fillRect(-2000, 0, 2000, w.size); c.fillRect(w.size, 0, 2000, w.size);
    const inView = (x, y, m) => x > vx0 - m && x < vx0 + vw + m && y > vy0 - m && y < vy0 + vh + m;
    const t = w.t;
    // pickups
    for (const k of w.pickups) if (k.live && inView(k.x, k.y, 40)) this.drawPickup(c, k, t);
    // blimps (below planes, they fly lower)
    for (const b of w.blimps) if (inView(b.x, b.y, 200)) this.drawBlimp(c, b, t, w);
    // shadows
    const ss = 48;
    for (const p of w.planes) if (p.alive && inView(p.x, p.y, 80)) { const sh = shadowSprite(1, p.frame); c.save(); c.translate(p.x + 18, p.y + 26); c.rotate(p.a); c.drawImage(sh, -ss, -ss, ss * 2, ss * 2); c.restore();
      for (const g of p.wings) { c.save(); c.translate(g.x + 14, g.y + 21); c.rotate(g.a); c.drawImage(sh, -26, -26, 52, 52); c.restore(); } }
    // canyon spires (planes fly among them, so they sit under the planes)
    if (w.canyon) for (const k of w.rocks) if (inView(k.x, k.y, k.r + 60)) { const im = this.rockImg(k); c.drawImage(im, k.x - im.size / 2, k.y - im.size / 2, im.size, im.size); }
    // contrails
    for (const p of w.planes) if (p.alive && inView(p.x, p.y, 300)) drawTrail(c, p, p.isPlayer ? p.trail : 'classic', t, p.isPlayer);
    // flares
    for (const f of w.flares) { if (!inView(f.x, f.y, 40)) continue; const a = f.life / P.flareLife; c.globalAlpha = Math.min(1, a * 1.5); c.fillStyle = '#ffd166'; c.beginPath(); c.arc(f.x, f.y, 9 + Math.sin(t * 40) * 2, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, 4, 0, 7); c.fill(); c.globalAlpha = 1; }
    // bullets
    c.lineCap = 'round';
    for (const b of w.bullets) {
      if (!inView(b.x, b.y, 20)) continue; const mine = b.owner === me;
      c.strokeStyle = b.turret ? TEAM_COLORS[b.team] : mine ? '#e4572e' : INK; c.lineWidth = mine ? 3.2 : 2.4;
      c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.014, b.y - b.vy * 0.014); c.stroke();
    }
    // missiles
    for (const m of w.missiles) {
      if (!inView(m.x, m.y, 40)) continue; c.save(); c.translate(m.x, m.y); c.rotate(m.a);
      c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-16 - Math.random() * 6, -3); c.lineTo(-16 - Math.random() * 6, 3); c.fill();
      c.fillStyle = m.target === me ? '#e4572e' : '#fbfaf5'; c.strokeStyle = INK; c.lineWidth = 1.5; c.beginPath(); c.moveTo(9, 0); c.lineTo(-8, -3); c.lineTo(-8, 3); c.closePath(); c.fill(); c.stroke(); c.restore();
      if (Math.random() < 0.5) this.parts.push({ x: m.x, y: m.y, vx: 0, vy: 0, life: 0.6, max: 0.6, col: '#ffffff', r: 4, kind: 'smoke', rot: 0 });
    }
    // planes
    for (const p of w.planes) {
      if (!p.alive || !inView(p.x, p.y, 60)) continue;
      const spr = planeSprite(p.livery, p.color, 1, p.frame), s = 48;
      if (w.teamed) { c.strokeStyle = TEAM_COLORS[p.team]; c.globalAlpha = 0.65; c.lineWidth = 3; c.beginPath(); c.arc(p.x, p.y, 25, 0, 7); c.stroke(); c.globalAlpha = 1; }
      for (const g of p.wings) {
        c.save(); c.translate(g.x, g.y); c.rotate(g.a); c.drawImage(spr, -27, -27, 54, 54); c.restore();
        if (t - g.hitT < 0.08) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(g.x, g.y, 9, 0, 7); c.fill(); }
      }
      const blink = p.invuln > 0 && (t * 10 | 0) % 2 === 0;
      c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.globalAlpha = blink ? 0.4 : 1;
      if (p.boosting) { c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(-14, -5); c.lineTo(-28 - Math.random() * 8, 0); c.lineTo(-14, 5); c.fill(); }
      c.drawImage(spr, -s, -s, s * 2, s * 2); c.restore(); c.globalAlpha = 1;
      if (t - p.lastDmgT < 0.08) { c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.arc(p.x, p.y, 14, 0, 7); c.fill(); }
      if (p.hp < 35 && Math.random() < 0.3) this.parts.push({ x: p.x - Math.cos(p.a) * 12, y: p.y - Math.sin(p.a) * 12, vx: 0, vy: 0, life: 0.9, max: 0.9, col: '#55525e', r: 5, kind: 'smoke', rot: 0 });
    }
    // particles
    for (const q of this.parts) {
      const f = q.life / q.max; c.globalAlpha = Math.min(1, f * 1.4);
      if (q.kind === 'smoke') { c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * (1.6 - f * 0.6), 0, 7); c.fill(); }
      else if (q.kind === 'fire') { c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * (0.5 + f), 0, 7); c.fill(); }
      else { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillStyle = q.col; c.fillRect(-q.r, -q.r * 0.6, q.r * 2, q.r * 1.2); c.restore(); }
    }
    c.globalAlpha = 1;
    // clouds (above planes)
    for (const cl of w.clouds) {
      if (!inView(cl.x, cl.y, cl.r + 20)) continue; const im = this.cloudImg(cl);
      const near = me && me.alive && Math.hypot(me.x - cl.x, me.y - cl.y) < cl.r + 10 && me.inCloud;
      c.globalAlpha = near ? 0.4 : w.flash ? 0.55 : 0.86; c.drawImage(im, cl.x - im.size / 2, cl.y - im.size / 2, im.size, im.size);
    }
    c.globalAlpha = 1;
    if (w.night) this.drawNight(c, w, me, inView, t, z);
    const shown = p => !w.night || p === me || !me || Math.hypot(p.x - me.x, p.y - me.y) < w.youSee || w.lit(p);
    // names, ace star, lock reticle (on top of clouds only when visible)
    c.textAlign = 'center'; const fs = Math.round(12 / Math.min(1, z)); c.font = `700 ${fs}px "Trebuchet MS", system-ui, sans-serif`;
    const tags = [];
    for (const p of w.planes) {
      if (!p.alive || !inView(p.x, p.y, 60)) continue;
      if ((p.inCloud && p !== me && !w.flash) || !shown(p)) continue;
      if (p === me && p.inCloud) { c.strokeStyle = INK; c.lineWidth = 2; c.setLineDash([4, 4]); c.beginPath(); c.arc(p.x, p.y, 24, 0, 7); c.stroke(); c.setLineDash([]); }
      if (p !== me) {
        c.fillStyle = p.ace ? '#a8321c' : w.teamed ? shade(TEAM_COLORS[p.team], -0.3) : INK; tags.push({ p, txt: p.ace ? '✦ ' + p.name : p.name, col: c.fillStyle });
        if (p.ace) { c.strokeStyle = 'rgba(168,50,28,0.6)'; c.lineWidth = 2; c.setLineDash([5, 5]); c.beginPath(); c.arc(p.x, p.y, 28, t * 2, t * 2 + 6.283); c.stroke(); c.setLineDash([]); }
        if (p.hp < p.maxHp) { c.fillStyle = 'rgba(43,42,51,0.25)'; c.fillRect(p.x - 16, p.y + 26, 32, 4); c.fillStyle = p.hp < 35 ? '#e4572e' : '#2a9d8f'; c.fillRect(p.x - 16, p.y + 26, 32 * p.hp / p.maxHp, 4); }
      }
      if (w.aceId === p.id) { star(c, p.x, p.y - (p === me ? 30 : 46), 9, INK); star(c, p.x, p.y - (p === me ? 30 : 46), 7, '#ffd166'); }
    }
    // name tags: most important first (named aces, lock target, the ace, then nearest); a tag that
    // would overlap one already drawn is skipped, so crowds on a phone don't stack into a smear
    const lockQ = me && me.lockOn, pri = g => (g.p.ace ? 0 : g.p === lockQ ? 1 : g.p.id === w.aceId ? 2 : 3) * 1e7 + (me ? Math.hypot(g.p.x - me.x, g.p.y - me.y) : 0);
    tags.sort((a, b) => pri(a) - pri(b)); const placed = [];
    for (const g of tags) {
      const hw = c.measureText(g.txt).width / 2 + fs / 4, y = g.p.y - 34, top = y - fs * 1.05, bot = y + fs * 0.45;
      if (placed.some(b => g.p.x - hw < b.r && g.p.x + hw > b.l && top < b.b && bot > b.t)) { g.hid = true; continue; }
      placed.push({ l: g.p.x - hw, r: g.p.x + hw, t: top, b: bot }); c.fillStyle = g.col; c.fillText(g.txt, g.p.x, y);
    }
    this.tagStats = { n: tags.length, shown: placed.length };
    if (me && me.alive && me.lockOn && me.missiles > 0) {
      const q = me.lockOn, f = Math.min(1, me.lockT / P.lockTime), r = 40 - 18 * f;
      c.strokeStyle = me.locked ? '#e4572e' : INK; c.lineWidth = 2.5;
      for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4 + (me.locked ? 0 : t * 3); c.beginPath(); c.arc(q.x, q.y, r, a - 0.35, a + 0.35); c.stroke(); }
      if (me.locked) { const fs2 = Math.round(11 / Math.min(1, z)); c.font = `900 ${fs2}px "Trebuchet MS", system-ui, sans-serif`; c.textAlign = 'center'; const lt = this.touch ? 'LOCKED · MISSILE' : 'LOCKED · E', ly = q.y + r + fs2 + 4; c.lineWidth = 3; c.strokeStyle = 'rgba(251,250,245,0.9)'; c.strokeText(lt, q.x, ly); c.fillStyle = '#e4572e'; c.fillText(lt, q.x, ly); }
    }
    // steering intent (touch): dashed arc from the nose toward where the thumb points
    if (me && me.alive && this.aimHeading != null && Math.abs(Math.atan2(Math.sin(this.aimHeading - me.a), Math.cos(this.aimHeading - me.a))) > 0.08) {
      const a0 = me.a, d = Math.atan2(Math.sin(this.aimHeading - a0), Math.cos(this.aimHeading - a0));
      c.strokeStyle = 'rgba(43,42,51,0.55)'; c.lineWidth = 3; c.setLineDash([6, 6]); c.beginPath(); c.arc(me.x, me.y, 44, a0, a0 + d, d < 0); c.stroke(); c.setLineDash([]);
      const ex = me.x + Math.cos(this.aimHeading) * 44, ey = me.y + Math.sin(this.aimHeading) * 44; c.fillStyle = '#e4572e'; c.beginPath(); c.arc(ex, ey, 5, 0, 7); c.fill();
    }
    // hit markers
    for (const m of this.marks) {
      const p = m.p, x = p ? p.x : m.x, y = p ? p.y : m.y, f = m.t / m.max, r0 = m.kill ? 20 + (1 - f) * 26 : 16, r1 = r0 + (m.kill ? 14 : 9);
      c.globalAlpha = Math.min(1, f * 2); c.lineCap = 'round';
      for (const pass of [0, 1]) { c.strokeStyle = pass ? (m.kill ? '#e4572e' : '#fbfaf5') : INK; c.lineWidth = pass ? (m.kill ? 4 : 3) : (m.kill ? 7 : 5.5);
        c.beginPath(); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); } c.stroke(); }
      if (m.kill) { c.strokeStyle = '#e4572e'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 10 + (1 - f) * 60, 0, 7); c.stroke(); }
    }
    c.globalAlpha = 1;
    // floaters:
    c.font = `800 ${Math.round(16 / Math.min(1, z))}px "Trebuchet MS", system-ui, sans-serif`;
    for (const f of this.floaters) { c.globalAlpha = Math.min(1, f.t * 2); c.lineWidth = 4; c.strokeStyle = '#fbfaf5'; c.strokeText(f.text, f.x, f.y); c.fillStyle = f.col; c.fillText(f.text, f.x, f.y); }
    c.globalAlpha = 1;
    // screen-space: missile warning arrows
    c.setTransform(d, 0, 0, d, 0, 0);
    if (me && me.alive) for (const m of w.missiles) {
      if (m.target !== me) continue; const ax = (m.x - cam.x) * z + W / 2, ay = (m.y - cam.y) * z + H / 2;
      if (ax > 0 && ax < W && ay > 0 && ay < H) continue;
      const a = Math.atan2(ay - H / 2, ax - W / 2), ex = W / 2 + Math.cos(a) * (W / 2 - 30), ey = H / 2 + Math.sin(a) * (H / 2 - 30);
      c.save(); c.translate(Math.max(24, Math.min(W - 24, ex)), Math.max(24, Math.min(H - 24, ey))); c.rotate(a); c.fillStyle = '#e4572e'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-8, -10); c.lineTo(-8, 10); c.fill(); c.restore();
    }
    if (w.storm) { // storm: slate tint, slanted rain along the wind, lightning flash
      c.fillStyle = 'rgba(44,52,78,0.22)'; c.fillRect(0, 0, W, H);
      const ga = w.gust.s > 5 ? w.gust.a : w.wind.a, gs = 0.35 + Math.min(1, w.gust.s / 150), rx = Math.cos(ga) * 26 * gs, ry = 30;
      c.strokeStyle = 'rgba(230,236,250,0.5)'; c.lineWidth = 1.5; c.beginPath();
      for (let i = 0; i < 90; i++) { const x = ((i * 137.5 + w.t * (90 + rx * 9)) % (W + 80)) - 40, y = ((i * 91.3 + w.t * 640) % (H + 80)) - 40; c.moveTo(x, y); c.lineTo(x + rx, y + ry); }
      c.stroke();
      if (w.flash > 0) { c.fillStyle = `rgba(255,255,240,${Math.min(0.6, w.flash * 1.6)})`; c.fillRect(0, 0, W, H); }
    }
    // damage direction wedges
    for (const m of this.dmgDirs) { const f = m.t / m.max, R0 = Math.min(W, H) * 0.36; c.globalAlpha = f * 0.85; c.strokeStyle = '#e4572e'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.arc(W / 2, H / 2, R0, m.a - 0.28, m.a + 0.28); c.stroke(); c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H / 2, R0 + 7, m.a - 0.28, m.a + 0.28); c.stroke(); }
    c.globalAlpha = 1;
    if (opt && opt.edge) { c.fillStyle = 'rgba(228,87,46,0.12)'; c.fillRect(0, 0, W, H); }
  }
  // Night: a dark layer with a pool of moonlight around you; lights (tracers, flares, exhaust, nav lights, towns, pickups) shine through it.
  drawNight(c, w, me, inView, t, z) {
    const cx = me && me.alive ? me.x : this.cam.x, cy = me && me.alive ? me.y : this.cam.y, R0 = w.youSee;
    // cached moonlight pool at exact pixel size (unscaled blits are cheap): clear-ish middle fading to night at the edge
    const D = R0 * 0.95, px = Math.max(16, Math.round(D * 2 * z * this.dpr / 8) * 8);
    this.nightMasks = this.nightMasks || new Map(); let m = this.nightMasks.get(px);
    if (!m) { if (this.nightMasks.size > 4) this.nightMasks.clear(); m = makeCanvas(px, px); const g2 = m.getContext('2d'), g = g2.createRadialGradient(px / 2, px / 2, px / 2 * 0.3, px / 2, px / 2, px / 2);
      g.addColorStop(0, 'rgba(16,20,50,0.32)'); g.addColorStop(0.55, 'rgba(14,17,44,0.55)'); g.addColorStop(0.85, 'rgba(11,13,36,0.8)'); g.addColorStop(1, 'rgba(10,12,34,0.88)'); g2.fillStyle = g; g2.fillRect(0, 0, px, px); this.nightMasks.set(px, m); }
    { // whole dark layer in device pixels on integer edges, so the mask and the fill meet without seams
      const tr = c.getTransform(), sx = Math.round(tr.a * cx + tr.e - px / 2), sy = Math.round(tr.d * cy + tr.f - px / 2), CW = this.cv.width, CH = this.cv.height;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(m, sx, sy); c.fillStyle = 'rgba(10,12,34,0.88)';
      if (sy > 0) c.fillRect(0, 0, CW, sy);
      if (sy + px < CH) c.fillRect(0, sy + px, CW, CH - sy - px);
      const ya = Math.max(0, sy), yb = Math.min(CH, sy + px);
      if (yb > ya) { if (sx > 0) c.fillRect(0, ya, sx, yb - ya); if (sx + px < CW) c.fillRect(sx + px, ya, CW - sx - px, yb - ya); }
      c.restore();
    }
    if (w.canyon) { c.strokeStyle = 'rgba(236,190,150,0.55)'; c.lineWidth = 3; for (const k of w.rocks) if (inView(k.x, k.y, k.r + 10)) { c.beginPath(); c.arc(k.x - 4, k.y - 6, k.r * 0.92, 0, 7); c.stroke(); } } // spires stay faintly visible at night
    c.strokeStyle = 'rgba(255,138,107,0.85)'; c.lineWidth = 5; c.setLineDash([30, 20]); c.strokeRect(0, 0, w.size, w.size); c.setLineDash([]); // arena edge stays visible at night
    for (const L of this.lights) if (inView(L.x, L.y, 10)) { c.fillStyle = (L.ph * 10 | 0) % 3 ? '#ffd88a' : '#fff1c4'; c.globalAlpha = 0.55 + 0.25 * Math.sin(t * 1.3 + L.ph); c.beginPath(); c.arc(L.x, L.y, L.r, 0, 7); c.fill(); }
    c.globalAlpha = 1;
    for (const k of w.pickups) if (k.live && inView(k.x, k.y, 40)) { const col = { missile: '#ff8a6b', flare: '#ffe08a', repair: '#6fe0cf', star: '#b7a8ff' }[k.kind]; c.globalAlpha = 0.5 + 0.3 * Math.sin(t * 4 + k.id); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.arc(k.x, k.y, 18, 0, 7); c.stroke(); }
    c.globalAlpha = 1; c.lineCap = 'round';
    for (const b of w.bullets) { if (!inView(b.x, b.y, 20)) continue; c.strokeStyle = b.owner === me ? '#ff9a6b' : '#ffe6a0'; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.02, b.y - b.vy * 0.02); c.stroke(); }
    for (const f of w.flares) if (inView(f.x, f.y, 60)) { c.globalAlpha = 0.35 * f.life / P.flareLife; c.fillStyle = '#ffd166'; c.beginPath(); c.arc(f.x, f.y, 46, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(f.x, f.y, 5, 0, 7); c.fill(); }
    for (const m of w.missiles) if (inView(m.x, m.y, 30)) { c.fillStyle = '#ffd166'; c.beginPath(); c.arc(m.x - Math.cos(m.a) * 12, m.y - Math.sin(m.a) * 12, 4 + Math.random() * 2, 0, 7); c.fill(); }
    for (const q of this.parts) if (q.kind === 'fire') { c.globalAlpha = Math.min(1, q.life / q.max * 1.4); c.fillStyle = q.col; c.beginPath(); c.arc(q.x, q.y, q.r * (0.5 + q.life / q.max), 0, 7); c.fill(); }
    c.globalAlpha = 1;
    for (const p of w.planes) {
      if (!p.alive || !inView(p.x, p.y, 60) || (p.inCloud && p !== me)) continue;
      const ca = Math.cos(p.a), sa = Math.sin(p.a), lit = w.lit(p);
      if (lit && t - (p.shotT ?? -99) < 0.08) { c.fillStyle = '#fff3b0'; c.beginPath(); c.arc(p.x + ca * 24, p.y + sa * 24, 7, 0, 7); c.fill(); }
      if (p.boosting) { c.fillStyle = '#ffd166'; c.beginPath(); c.arc(p.x - ca * 20, p.y - sa * 20, 5 + Math.random() * 3, 0, 7); c.fill(); }
      if (p !== me && !(w.teamed && me && p.team === me.team)) continue; // enemies run dark; you and your wingmen show nav lights
      // nav lights: red port, green starboard, white tail blink
      const wx = -sa * 17, wy = ca * 17;
      c.fillStyle = '#ff5a4e'; c.beginPath(); c.arc(p.x - wx - ca * 4, p.y - wy - sa * 4, 2.6, 0, 7); c.fill();
      c.fillStyle = '#5dff9a'; c.beginPath(); c.arc(p.x + wx - ca * 4, p.y + wy - sa * 4, 2.6, 0, 7); c.fill();
      if ((t * 1.5 + p.id * 0.37) % 1 < 0.15) { c.fillStyle = '#fff'; c.beginPath(); c.arc(p.x - ca * 18, p.y - sa * 18, 2.6, 0, 7); c.fill(); }
    }
  }
  drawPickup(c, k, t) {
    const bob = Math.sin(t * 3 + k.id) * 3; c.save(); c.translate(k.x, k.y + bob);
    c.fillStyle = 'rgba(43,42,51,0.18)'; c.beginPath(); c.ellipse(6, 14 - bob, 14, 6, 0, 0, 7); c.fill();
    const col = { missile: '#e4572e', flare: '#e9c46a', repair: '#2a9d8f', star: '#7b6cd9' }[k.kind];
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, 14, 0, 7); c.fill(); c.stroke();
    c.fillStyle = '#fbfaf5'; c.strokeStyle = '#fbfaf5';
    if (k.kind === 'missile') { c.beginPath(); c.moveTo(8, 0); c.lineTo(-6, -4); c.lineTo(-6, 4); c.fill(); }
    else if (k.kind === 'flare') { c.beginPath(); c.arc(0, 0, 5, 0, 7); c.fill(); c.lineWidth = 2; for (let i = 0; i < 6; i++) { const a = i * 1.047 + t; c.beginPath(); c.moveTo(Math.cos(a) * 7, Math.sin(a) * 7); c.lineTo(Math.cos(a) * 10, Math.sin(a) * 10); c.stroke(); } }
    else if (k.kind === 'repair') { c.fillRect(-7, -2.5, 14, 5); c.fillRect(-2.5, -7, 5, 14); }
    else star(c, 0, 0, 8, '#fbfaf5');
    c.restore();
  }
  drawBlimp(c, b, t, w) {
    if (!b.alive) return;
    c.save(); c.translate(b.x + 30, b.y + 44); c.rotate(b.a); c.fillStyle = 'rgba(43,42,51,0.18)'; c.beginPath(); c.ellipse(0, 0, 120, 46, 0, 0, 7); c.fill(); c.restore();
    c.save(); c.translate(b.x, b.y); c.rotate(b.a);
    const col = TEAM_COLORS[b.team], hit = t - b.hitT < 0.06;
    c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 3;
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-90, s * 20); c.lineTo(-128, s * 52); c.lineTo(-112, s * 14); c.fill(); c.stroke(); }
    c.fillStyle = hit ? '#fff' : '#f7f1e3'; c.beginPath(); c.ellipse(0, 0, 120, 44, 0, 0, 7); c.fill(); c.stroke();
    c.save(); c.beginPath(); c.ellipse(0, 0, 120, 44, 0, 0, 7); c.clip(); c.fillStyle = col; for (let x = -100; x < 120; x += 40) c.fillRect(x, -50, 18, 100); c.restore();
    c.beginPath(); c.ellipse(0, 0, 120, 44, 0, 0, 7); c.stroke();
    c.fillStyle = INK; c.fillRect(-20, -7, 40, 14);
    c.restore();
    // hp bar
    c.fillStyle = 'rgba(43,42,51,0.3)'; c.fillRect(b.x - 80, b.y - 70, 160, 9); c.fillStyle = col; c.fillRect(b.x - 80, b.y - 70, 160 * b.hp / b.maxHp, 9); c.strokeStyle = INK; c.lineWidth = 2; c.strokeRect(b.x - 80, b.y - 70, 160, 9);
  }
  drawMini(w, me) {
    const c = this.mc, s = this.mini.width, k = s / w.size; c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = w.night ? 'rgba(38,44,74,0.94)' : 'rgba(243,230,200,0.92)'; c.fillRect(0, 0, s, s);
    c.fillStyle = w.night ? 'rgba(150,160,200,0.5)' : 'rgba(255,255,255,0.9)'; for (const cl of w.clouds) { c.beginPath(); c.arc(cl.x * k, cl.y * k, cl.r * k * 0.8, 0, 7); c.fill(); }
    if (w.canyon) { c.fillStyle = w.night ? 'rgba(190,140,110,0.75)' : '#b8794a'; for (const q of w.rocks) { c.beginPath(); c.arc(q.x * k, q.y * k, Math.max(this.dpr, q.r * k), 0, 7); c.fill(); } }
    for (const b of w.blimps) if (b.alive) { c.fillStyle = TEAM_COLORS[b.team]; c.beginPath(); c.ellipse(b.x * k, b.y * k, 7 * this.dpr, 3 * this.dpr, b.a, 0, 7); c.fill(); }
    const r = 2 * this.dpr;
    for (const p of w.planes) {
      if (!p.alive || p === me || (p.inCloud && !w.flash) || (w.night && !(me && me.alive && Math.hypot(p.x - me.x, p.y - me.y) < w.youSee) && !w.lit(p))) continue;
      c.fillStyle = w.teamed ? TEAM_COLORS[p.team] : w.aceId === p.id ? '#e9b949' : p.ace ? '#c0392b' : 'rgba(43,42,51,0.7)';
      c.fillRect(p.x * k - r, p.y * k - r, r * 2, r * 2);
      if (w.aceId === p.id) { c.strokeStyle = '#e9b949'; c.lineWidth = this.dpr; c.beginPath(); c.arc(p.x * k, p.y * k, r * 2.6, 0, 7); c.stroke(); }
    }
    if (me && me.alive) { c.save(); c.translate(me.x * k, me.y * k); c.rotate(me.a); c.fillStyle = '#e4572e'; c.strokeStyle = INK; c.lineWidth = this.dpr; c.beginPath(); c.moveTo(6 * this.dpr, 0); c.lineTo(-4 * this.dpr, -4 * this.dpr); c.lineTo(-4 * this.dpr, 4 * this.dpr); c.closePath(); c.fill(); c.stroke(); c.restore(); }
    if (w.night) { c.fillStyle = 'rgba(255,241,196,0.85)'; c.font = `700 ${9 * this.dpr}px "Trebuchet MS", sans-serif`; c.textAlign = 'center'; c.fillText('lit guns only', s / 2, s - 5 * this.dpr); }
    c.strokeStyle = INK; c.lineWidth = this.dpr * 1.5; c.strokeRect(0, 0, s, s);
  }
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
