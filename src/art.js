// Paper-plane sprites, liveries and contrail styles. All drawn in code (no image assets).
export const INK = '#2b2a33';
export const LIVERIES = {
  classic: { name: 'Classic', tint: true },
  stripes: { name: 'Racing Stripes', tint: true },
  checker: { name: 'Checker', tint: true },
  polka: { name: 'Polka', tint: true },
  shark: { name: 'Shark Mouth', base: '#9fb3c8' },
  storm: { name: 'Storm', base: '#5d6b8a' },
  gold: { name: 'Gold Leaf', base: '#e9b949' },
  sunburst: { name: 'Sunburst', base: '#f4a261' },
  navy: { name: 'Navy Star', base: '#264653' },
  mint: { name: 'Mint', base: '#9fe0c4' },
  zeppelin: { name: 'Zeppelin', base: '#c9b8e8' },
  midnight: { name: 'Midnight', base: '#1d1b2e' },
  thunder: { name: 'Thunderhead', base: '#4a5578' },
  medal: { name: 'Daily Medal', base: '#f7f1e3' },
  owl: { name: 'Night Owl', base: '#2f3560' },
  wings: { name: 'Campaign Wings', base: '#264653' },
  crest: { name: 'Giant Killer', base: '#7a2418' },
};
export const TRAILS = {
  classic: { name: 'Smoke' }, puff: { name: 'Puffs' }, confetti: { name: 'Confetti' }, sparkle: { name: 'Sparkle' },
  ribbon: { name: 'Ribbon' }, flame: { name: 'Flame' }, rainbow: { name: 'Rainbow' }, ink: { name: 'Ink' }, hearts: { name: 'Hearts' }, bolt: { name: 'Lightning' }, rain: { name: 'Raindrops' }, lantern: { name: 'Lanterns' }, dust: { name: 'Canyon Dust' },
};
export const COLORS = ['#f7f1e3', '#e4572e', '#2a9d8f', '#e9c46a', '#3d8bd9', '#d94f8a', '#7b6cd9', '#58a55c'];

function shade(hex, f) { // f<0 darker, f>0 lighter
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}
export { shade };
const cache = new Map();
const S = 2; // sprite supersample
// plane points to +x; sprite is 80x80, center 40,40
const SHAPES = { dart: [30, -22, 21, -13], glider: [25, -15, 28, -10], jet: [35, -22, 15, -16] }; // nose x, wingtip x, half-span, tail notch x
function planePath(c, f = 'dart') { const [n, wx, wy, tx] = SHAPES[f] || SHAPES.dart; c.beginPath(); c.moveTo(n, 0); c.lineTo(wx, -wy); c.lineTo(tx, 0); c.lineTo(wx, wy); c.closePath(); }
export function planeSprite(livery, color, scale = 1, frame = 'dart') {
  const key = livery + color + scale + frame; let cv = cache.get(key); if (cv) return cv;
  const L = LIVERIES[livery] || LIVERIES.classic, base = L.tint ? color : L.base;
  const size = Math.ceil(80 * scale * S); cv = makeCanvas(size, size); const c = cv.getContext('2d');
  c.scale(S * scale, S * scale); c.translate(40, 40); c.lineJoin = 'round';
  // top half lighter, bottom half (fold shadow) darker
  planePath(c, frame); c.fillStyle = base; c.fill();
  c.save(); planePath(c, frame); c.clip();
  c.fillStyle = shade(base, -0.22); c.beginPath(); c.moveTo(30, 0); c.lineTo(-13, 0); c.lineTo(-30, 30); c.lineTo(36, 30); c.fill();
  pattern(c, livery, base);
  c.restore();
  planePath(c, frame); c.strokeStyle = INK; c.lineWidth = 2.2; c.stroke();
  { const [n, , , tx] = SHAPES[frame] || SHAPES.dart; c.beginPath(); c.moveTo(n - 2, 0); c.lineTo(tx, 0); } c.lineWidth = 1.4; c.stroke();
  cache.set(key, cv); return cv;
}
export function shadowSprite(scale = 1, frame = 'dart') {
  const key = 'shadow' + scale + frame; let cv = cache.get(key); if (cv) return cv;
  const size = Math.ceil(80 * scale * S); cv = makeCanvas(size, size); const c = cv.getContext('2d');
  c.scale(S * scale, S * scale); c.translate(40, 40); planePath(c, frame); c.fillStyle = 'rgba(43,42,51,0.2)'; c.fill(); cache.set(key, cv); return cv;
}
function pattern(c, l, base) {
  const dark = shade(base, -0.45), light = shade(base, 0.55);
  switch (l) {
    case 'stripes': c.fillStyle = INK; c.fillRect(-30, -4, 70, 3); c.fillRect(-30, 2, 70, 3); c.fillStyle = '#fff'; c.fillRect(-30, -1, 70, 2); break;
    case 'checker': c.fillStyle = dark; for (let x = -24; x < 32; x += 6) for (let y = -24; y < 24; y += 6) if (((x + y) / 6 & 1) === 0) c.fillRect(x, y, 6, 6); break;
    case 'polka': c.fillStyle = light; for (let x = -22; x < 30; x += 8) for (let y = -22; y < 24; y += 8) { c.beginPath(); c.arc(x + ((y / 8) & 1) * 4, y, 2.2, 0, 7); c.fill(); } break;
    case 'shark': c.fillStyle = '#fff'; c.beginPath(); c.moveTo(30, 0); c.lineTo(14, -6); c.lineTo(14, 6); c.closePath(); c.fill(); c.fillStyle = '#d33'; c.beginPath(); c.moveTo(26, 0); c.lineTo(16, -3); c.lineTo(16, 3); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(10, -6, 1.6, 0, 7); c.arc(10, 6, 1.6, 0, 7); c.fill(); break;
    case 'storm': c.strokeStyle = '#ffe066'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(22, -2); c.lineTo(8, -8); c.lineTo(2, 0); c.lineTo(-10, -6); c.lineTo(-18, 4); c.stroke(); c.beginPath(); c.moveTo(12, 6); c.lineTo(0, 12); c.lineTo(-8, 8); c.lineTo(-16, 16); c.stroke(); break;
    case 'gold': c.fillStyle = '#fff6c9'; for (const [x, y] of [[10, -4], [-4, -10], [-10, 8], [4, 10], [-16, -14], [18, 3]]) { c.beginPath(); c.arc(x, y, 1.6, 0, 7); c.fill(); } c.strokeStyle = '#a87a12'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-14, -16); c.lineTo(22, -3); c.moveTo(-14, 16); c.lineTo(22, 3); c.stroke(); break;
    case 'sunburst': c.fillStyle = '#ffd166'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; c.beginPath(); c.moveTo(-4, 0); c.lineTo(-4 + Math.cos(a) * 40, Math.sin(a) * 40); c.lineTo(-4 + Math.cos(a + 0.22) * 40, Math.sin(a + 0.22) * 40); c.fill(); } c.fillStyle = '#e4572e'; c.beginPath(); c.arc(-4, 0, 5, 0, 7); c.fill(); break;
    case 'navy': star(c, -4, -9, 5, '#fff'); star(c, -4, 9, 5, '#fff'); c.fillStyle = '#e4572e'; c.fillRect(-30, -1.5, 60, 3); break;
    case 'mint': c.fillStyle = '#fff'; c.fillRect(-30, -12, 70, 3); c.fillRect(-30, 9, 70, 3); c.fillStyle = '#2a9d8f'; c.fillRect(18, -20, 4, 40); break;
    case 'zeppelin': c.strokeStyle = '#7b6cd9'; c.lineWidth = 2; for (let r = 6; r < 40; r += 7) { c.beginPath(); c.arc(-6, 0, r, 0, 7); c.stroke(); } break;
    case 'thunder': c.fillStyle = '#c8d6e5'; for (const [x, y, r] of [[-12, -10, 7], [-4, -13, 6], [-14, 9, 6], [-5, 12, 6]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#ffd166'; c.strokeStyle = '#2b2a33'; c.lineWidth = 1; c.beginPath(); c.moveTo(14, -6); c.lineTo(4, 1); c.lineTo(10, 1); c.lineTo(0, 9); c.lineTo(6, 0); c.lineTo(0, 0); c.closePath(); c.fill(); c.stroke(); break;
    case 'medal': c.fillStyle = '#3d8bd9'; c.fillRect(-30, -6, 60, 4); c.fillStyle = '#e4572e'; c.fillRect(-30, 2, 60, 4); c.fillStyle = '#e9b949'; c.beginPath(); c.arc(-2, 0, 7, 0, 7); c.fill(); star(c, -2, 0, 5, '#fff6c9'); break;
    case 'wings': c.fillStyle = '#e9b949'; c.strokeStyle = '#a87a12'; c.lineWidth = 1; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(4, s * 3); c.quadraticCurveTo(-8, s * 6, -18, s * 16); c.quadraticCurveTo(-8, s * 10, -10, s * 4); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.arc(5, 0, 4, 0, 7); c.fill(); c.stroke(); c.fillStyle = '#e4572e'; c.fillRect(-30, -1, 60, 2); break;
    case 'owl': c.fillStyle = '#e9c46a'; c.beginPath(); c.arc(4, -7, 5, 0, 7); c.arc(4, 7, 5, 0, 7); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(5, -7, 2.4, 0, 7); c.arc(5, 7, 2.4, 0, 7); c.fill(); c.fillStyle = '#f4a261'; c.beginPath(); c.moveTo(14, 0); c.lineTo(9, -2.5); c.lineTo(9, 2.5); c.fill(); c.strokeStyle = '#8c93c9'; c.lineWidth = 1.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-6, s * 10); c.lineTo(-16, s * 16); c.moveTo(-10, s * 6); c.lineTo(-20, s * 10); c.stroke(); } break;
    case 'crest': c.fillStyle = '#e9b949'; c.strokeStyle = '#2b2a33'; c.lineWidth = 1; c.beginPath(); c.moveTo(14, 0); c.lineTo(2, -7); c.lineTo(-10, 0); c.lineTo(2, 7); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7a2418'; c.beginPath(); c.moveTo(7, 0); c.lineTo(2, -3); c.lineTo(-3, 0); c.lineTo(2, 3); c.closePath(); c.fill(); c.fillStyle = '#e9b949'; c.fillRect(-30, -12, 60, 2); c.fillRect(-30, 10, 60, 2); break;
    case 'midnight': c.fillStyle = '#fff'; for (const [x, y] of [[8, -5], [-6, -12], [-12, 10], [2, 9], [-17, -3], [16, 2], [-2, -2]]) { c.beginPath(); c.arc(x, y, 1.1, 0, 7); c.fill(); } star(c, -8, 2, 4, '#ffd166'); break;
  }
}
function star(c, x, y, r, col) { c.fillStyle = col; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i & 1 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
export { star };
export function makeCanvas(w, h) { if (typeof OffscreenCanvas !== 'undefined' && !globalThis.document) return new OffscreenCanvas(w, h); const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// Contrails. pts: [{x,y,t,b}], drawn in world space (ctx already transformed). now = world time.
const CONF = ['#e4572e', '#2a9d8f', '#e9c46a', '#3d8bd9', '#d94f8a', '#7b6cd9'];
export function drawTrail(c, p, style, now, own) {
  const pts = p.trailPts; const n = pts.length; if (n < 2) return;
  const head = { x: p.x - Math.cos(p.a) * 14, y: p.y - Math.sin(p.a) * 14 };
  const life = 1.3;
  if (style === 'classic' || !own && style !== 'team') {
    c.lineCap = 'round'; c.strokeStyle = '#ffffff';
    for (let k = 0; k < 3; k++) { // three chunks with fading alpha
      const a0 = Math.floor(n * k / 3), a1 = Math.min(n - 1, Math.floor(n * (k + 1) / 3));
      c.globalAlpha = 0.18 + 0.22 * k; c.lineWidth = own ? 5 : 4; c.beginPath(); c.moveTo(pts[a0].x, pts[a0].y);
      for (let i = a0 + 1; i <= a1; i++) c.lineTo(pts[i].x, pts[i].y); if (k === 2) c.lineTo(head.x, head.y); c.stroke();
    }
    c.globalAlpha = 1; return;
  }
  if (style === 'ribbon' || style === 'flame' || style === 'rainbow' || style === 'ink' || style === 'bolt') {
    c.lineCap = 'round';
    for (let i = 1; i < n; i++) {
      const f = i / n, q = pts[i - 1], r = pts[i];
      c.globalAlpha = 0.15 + 0.75 * f;
      if (style === 'ribbon') { c.strokeStyle = i & 1 ? '#e4572e' : '#f7f1e3'; c.lineWidth = 3 + 5 * f; }
      else if (style === 'flame') { c.strokeStyle = f > 0.7 ? '#ffd166' : f > 0.4 ? '#f4a261' : '#e4572e'; c.lineWidth = 2 + 7 * f; }
      else if (style === 'rainbow') { c.strokeStyle = `hsl(${(r.t * 240 + i * 14) % 360},85%,60%)`; c.lineWidth = 3 + 5 * f; }
      else if (style === 'ink') { if (i % 3 === 0) continue; c.strokeStyle = INK; c.lineWidth = 2 + 2 * f; }
      else { c.strokeStyle = i & 1 ? '#ffe066' : '#fff'; c.lineWidth = 2 + 3 * f; }
      c.beginPath();
      if (style === 'bolt') { const off = (i & 1 ? 6 : -6); c.moveTo(q.x, q.y); c.lineTo((q.x + r.x) / 2 + off, (q.y + r.y) / 2 - off); c.lineTo(r.x, r.y); }
      else { c.moveTo(q.x, q.y); c.lineTo(r.x, r.y); }
      c.stroke();
    }
    c.globalAlpha = 1; return;
  }
  for (let i = 0; i < n; i++) {
    const r = pts[i], age = now - r.t, f = Math.max(0, 1 - age / life); if (f <= 0) continue; c.globalAlpha = f;
    if (style === 'puff') { c.fillStyle = '#fff'; c.beginPath(); c.arc(r.x, r.y, 3 + (1 - f) * 8, 0, 7); c.fill(); }
    else if (style === 'confetti') { c.fillStyle = CONF[i % CONF.length]; c.save(); c.translate(r.x + Math.sin(i * 7) * 6, r.y + Math.cos(i * 5) * 6); c.rotate(i + age * 4); c.fillRect(-3, -1.5, 6, 3); c.restore(); }
    else if (style === 'sparkle') { star(c, r.x + Math.sin(i * 3) * 4, r.y + Math.cos(i * 3) * 4, 2 + 3 * f, i & 1 ? '#fff' : '#ffd166'); }
    else if (style === 'rain') { c.strokeStyle = i & 1 ? '#6fa8dc' : '#cfe2f3'; c.lineWidth = 2; c.beginPath(); const ox = Math.sin(i * 5) * 6, oy = Math.cos(i * 3) * 6; c.moveTo(r.x + ox, r.y + oy); c.lineTo(r.x + ox - 3, r.y + oy + 8 + 6 * (1 - f)); c.stroke(); }
    else if (style === 'lantern') { if (i % 3) continue; const sw = Math.sin(age * 3 + i) * 4; c.fillStyle = 'rgba(255,209,102,0.35)'; c.beginPath(); c.arc(r.x + sw, r.y, 7 + 3 * f, 0, 7); c.fill(); c.fillStyle = i % 2 ? '#ffd166' : '#ff9f6b'; c.fillRect(r.x + sw - 3, r.y - 4, 6, 8); c.fillStyle = INK; c.fillRect(r.x + sw - 3, r.y - 5, 6, 1.5); }
    else if (style === 'dust') { const g = 1 - f; c.fillStyle = i & 1 ? 'rgba(201,140,92,0.55)' : 'rgba(231,196,151,0.6)'; c.beginPath(); c.arc(r.x + Math.sin(i * 7) * 7 * g, r.y + Math.cos(i * 5) * 7 * g, 3 + g * 9, 0, 7); c.fill(); }
    else if (style === 'hearts') { if (i & 1) continue; heart(c, r.x, r.y, 3 + 3 * f, '#e05780'); }
  }
  c.globalAlpha = 1;
}
function heart(c, x, y, s, col) { c.fillStyle = col; c.beginPath(); c.moveTo(x, y + s * 0.9); c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.4, x, y - s * 0.4); c.bezierCurveTo(x + s * 0.6, y - s * 1.4, x + s * 1.6, y - s * 0.2, x, y + s * 0.9); c.fill(); }
