// Dogfight.io simulation: pure logic, no DOM. Runs in the browser and in node (tools/sim.mjs).
export const MODES = {
  ffa: { name: 'Free-for-all', short: 'FFA' },
  teams: { name: 'Teams', short: 'Teams', time: 240 },
  blimp: { name: 'Protect the Blimp', short: 'Blimp', time: 300 },
};
export const DIFFS = {
  easy: { name: 'Easy', mix: [0.62, 0.32, 0.06] },
  normal: { name: 'Normal', mix: [0.3, 0.55, 0.15] },
  hard: { name: 'Hard', mix: [0, 0.35, 0.65] },
};
export const SKIES = {
  light: { name: 'Light', bots: 20, size: 4200 },
  busy: { name: 'Busy', bots: 30, size: 5000 },
  swarm: { name: 'Swarm', bots: 40, size: 5800 },
};
export const SKILL = [
  { name: 'Rookie', spread: 0.3, react: 0.62, aimErr: 0.35, lead: 0.15, cone: 0.24, fireRange: 760, flare: 0.15, sight: 720, breakHp: 0.15, boostChase: 0.15, missileRate: 0.25, heatCap: 1.01, jink: 0.1, evade: 0.25 },
  { name: 'Veteran', spread: 0.22, react: 0.26, aimErr: 0.2, lead: 0.8, cone: 0.13, fireRange: 690, flare: 0.6, sight: 1050, breakHp: 0.28, boostChase: 0.6, missileRate: 0.7, heatCap: 0.86, jink: 0.6, evade: 0.7 },
  { name: 'Ace', spread: 0.02, react: 0.1, aimErr: 0.015, lead: 1, cone: 0.08, fireRange: 760, flare: 0.92, sight: 1300, breakHp: 0.18, boostChase: 1, missileRate: 1, heatCap: 0.78, jink: 0.9, evade: 0.95 },
  // 3: fixed yardstick pilot for tools/probe.mjs only (never spawned in games)
  { name: 'Probe', spread: 0.08, react: 0.26, aimErr: 0.1, lead: 0.8, cone: 0.13, fireRange: 690, flare: 0.6, sight: 1050, breakHp: 0.28, boostChase: 0.6, missileRate: 0.7, heatCap: 0.86, jink: 0.6, evade: 0.7 },
];
export const WEATHER = { clear: { name: 'Clear', sub: 'calm skies' }, storm: { name: 'Storm', sub: 'gusts + lightning' }, night: { name: 'Night', sub: 'run dark, guns give you away' } };
export const NIGHT = { see: 520, litFor: 1.4, youSee: { easy: 780, normal: 520, hard: 520 } }; // youSee: how far the player sees dark planes (Easy is kinder)
// Airframes: a free choice, not an upgrade. spd scales cruise/boost/brake speeds, turn scales turn rate, hp is hull, dmg scales gun damage.
export const FRAMES = {
  dart: { name: 'Dart', sub: 'all-rounder', spd: 1, turn: 1, hp: 100, dmg: 1 },
  glider: { name: 'Glider', sub: 'tighter turns, slower, tougher', spd: 0.95, turn: 1.04, hp: 105, dmg: 0.92 },
  jet: { name: 'Jet', sub: 'faster, wider turns, hits harder', spd: 1.08, turn: 0.98, hp: 95, dmg: 1.12 },
}; // at night a plane is seen past `see` px only while its guns or boost are lit
export const MAPS = { open: { name: 'Open sky', sub: 'farmland, nothing to hit' }, canyon: { name: 'Canyon', sub: 'rock spires stop bullets' } };
export const ROCK = { dmg: 30, cd: 0.6 }; // hitting a spire: damage, bounce, and a short grace before it can hurt again
// Named aces: one per Free-for-all round on Normal and Hard (two on Hard Swarm). Same Ace skill, each with a flying style.
export const ACES = [
  { id: 'hammer', name: 'Hammerhead', sub: 'loves a head-on pass', frame: 'glider', livery: 'shark' },
  { id: 'wisp', name: 'Wisp', sub: 'strikes out of the clouds', frame: 'dart', livery: 'storm' },
  { id: 'kingfisher', name: 'Kingfisher', sub: 'locks missiles from long range', frame: 'jet', livery: 'checker', color: '#2a9d8f' },
  { id: 'vesper', name: 'Vesper', sub: 'dives in fast, then climbs away', frame: 'jet', livery: 'midnight' },
  { id: 'magpie', name: 'Magpie', sub: 'hunts whoever leads the board', frame: 'dart', livery: 'sunburst' },
];
export const P = {
  cruise: 300, boost: 430, slow: 205, accel: 230, turn: 2.7, hp: 100,
  energyDrain: 30, energyRegen: 11, draftRegen: 36, draftSpeed: 70,
  bulletSpd: 780, bulletLife: 0.8, bulletDmg: 3, fireInt: 0.1, heatShot: 0.06, heatCool: 0.5, heatResume: 0.3,
  missileSpd: 660, missileTurn: 2.45, missileLife: 4.6, missileDmg: 62, lockRange: 780, lockCone: 0.42, lockTime: 0.65,
  flareCd: 1.4, flareLife: 1.7, radius: 15, maxMissiles: 4, maxFlares: 5, startFlares: 3,
  regenDelay: 4, regen: 7, invuln: 2, assistWindow: 6,
};
// Wingmen: shoot planes down in one life and small planes join you, up to three. They fire when you fire and take bullets meant for you.
export const WING = { at: [1, 3, 5], botAt: [2, 4, 7], hp: 26, r: 11, fireInt: 0.3, dmg: 2, slots: [[-34, -34], [-34, 34], [-62, 0]] };
export const NAMES = ['Biscuit', 'Nimbus', 'Kestrel', 'Paper Tiger', 'Loopy', 'Zephyr', 'Gusty', 'Flapjack', 'Comet', 'Skylark', 'Dart', 'Origami', 'Crane', 'Pip', 'Ruckus', 'Mango', 'Pinwheel', 'Blink', 'Sprocket', 'Tumble', 'Wren', 'Nova', 'Halo', 'Breeze', 'Jinx', 'Kite', 'Fizz', 'Rook', 'Swoop', 'Bandit', 'Sundog', 'Pepper', 'Scout', 'Ziggy', 'Moth', 'Tango', 'Willow', 'Ember', 'Drift', 'Echo', 'Hornet', 'Taffy', 'Noodle', 'Gale', 'Sparrow', 'Pickle'];
export const BOT_COLORS = ['#c2b8a3', '#2a9d8f', '#e9c46a', '#f4a261', '#7b6cd9', '#3d8bd9', '#d94f8a', '#58a55c', '#f7f1e3', '#ef8354'];
export const TEAM_COLORS = ['#3d8bd9', '#e4572e'];
export const TEAM_NAMES = ['Skyblue', 'Sunset'];

export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const angDiff = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const clamp = (v, lo, hi) => v < lo ? lo : v > hi ? hi : v;
export const turnRate = (spd, f = FRAMES.dart) => P.turn * f.turn * Math.pow(P.cruise * f.spd / spd, 0.85);

export class World {
  constructor(opts = {}) {
    this.weather = WEATHER[opts.weather] ? opts.weather : 'clear'; this.storm = this.weather === 'storm'; this.night = this.weather === 'night'; this.youSee = NIGHT.youSee[opts.diff] || NIGHT.see;
    this.gust = { a: 0, s: 0, phase: 'calm', t: 0, warn: 0 }; this.flash = 0; this.nextBolt = 0;
    this.mode = opts.mode || 'ffa'; this.diff = opts.diff || 'normal'; this.sky = opts.sky || 'busy';
    this.seed = opts.seed ?? (Math.random() * 1e9) | 0; this.R = rng(this.seed);
    this.map = MAPS[opts.map] ? opts.map : 'open'; this.canyon = this.map === 'canyon'; this.rocks = []; this.rockGrid = new Map();
    const sky = SKIES[this.sky]; this.size = opts.size || sky.size; this.t = 0; this.stepN = 0; this.nextId = 1;
    this.planes = []; this.bullets = []; this.missiles = []; this.flares = []; this.pickups = []; this.clouds = []; this.blimps = []; this.events = [];
    this.teamScore = [0, 0]; this.aceId = 0; this.over = false; this.winner = -1;
    this.timeLeft = MODES[this.mode].time || 0;
    this.WR = rng(this.seed ^ 0x77196); // wingmen have their own random stream, so the sky itself is unchanged
    this.wind = { a: this.R() * Math.PI * 2, s: 10 + this.R() * 8 };
    this.teamed = this.mode !== 'ffa';
    this.makeClouds();
    if (this.mode === 'blimp') this.makeBlimps();
    if (this.canyon) this.makeRocks();
    this.makePickups(Math.round(sky.bots * 0.75));
    const nBots = opts.bots ?? sky.bots, mix = opts.mix || DIFFS[this.diff].mix; // missions may set their own pilot mix
    const names = NAMES.slice(); for (let i = names.length - 1; i > 0; i--) { const j = (this.R() * (i + 1)) | 0;[names[i], names[j]] = [names[j], names[i]]; }
    this.player = null;
    if (!opts.noPlayer) this.player = this.addPlane({ name: opts.name || 'You', isPlayer: true, team: 0, skill: 1, livery: opts.livery || 'classic', trail: opts.trail || 'classic', color: opts.color || '#f7f1e3', frame: opts.frame, startMissiles: opts.startMissiles });
    const teamN = {}; let lastSkill = 1;
    for (let i = 0; i < nBots; i++) {
      // teams: bots come in pairs, one per side, with the same skill, so neither side is luckier
      const r = this.teamed && i % 2 ? -1 : this.R(); const skill = opts.skills ? opts.skills[i % opts.skills.length] : r < 0 ? lastSkill : r < mix[0] ? 0 : r < mix[0] + mix[1] ? 1 : 2; lastSkill = skill;
      const team = this.teamed ? (this.player ? (i % 2 === 0 ? 1 : 0) : i % 2) : -1;
      const ti = this.teamed ? (teamN[team] = (teamN[team] ?? -1) + 1) : i; // frames cycle within each team so both sides get the same mix
      const fr = opts.frames ? opts.frames[i % opts.frames.length] : ['dart', 'jet', 'dart', 'glider'][ti % 4];
      this.addPlane({ frame: fr, name: names[i % names.length] + (i >= names.length ? ' ' + (1 + (i / names.length | 0)) : ''), skill, team, color: this.teamed ? TEAM_COLORS[team] : BOT_COLORS[i % BOT_COLORS.length] });
    }
    this.tutorial = !!opts.tutorial; if (this.tutorial && this.player) this.player.tutor = true;
    if (this.player) this.player.dmgTaken = opts.dmgTaken ?? (this.tutorial ? 0.6 : 1); // missions can soften what the player takes // tutorial fight: gentle rookies, gun assist, kill to whoever did most damage
    if (opts.calm) { let k = 0; for (const p of this.planes) if (!p.isPlayer && k++ % 3) p.calm = true; if (this.player) this.player.calmTarget = true; } // calm missions: two in three pilots leave you alone
    this.makeNamedAces(opts);
    for (const p of this.planes) this.spawn(p, true);
    this.assignRoles();
  }
  makeClouds() {
    const n = Math.round(this.size * this.size / (this.storm ? 450000 : 700000));
    for (let i = 0; i < n; i++) {
      const c = { x: this.R() * this.size, y: this.R() * this.size, puffs: [], r: 0, seed: (this.R() * 1e9) | 0 };
      const k = 4 + ((this.R() * 5) | 0), w = 80 + this.R() * 160;
      for (let j = 0; j < k; j++) { const pr = 45 + this.R() * 55; const px = (this.R() - 0.5) * w * 2, py = (this.R() - 0.5) * w * 0.9; c.puffs.push({ dx: px, dy: py, r: pr }); c.r = Math.max(c.r, Math.hypot(px, py) + pr); }
      this.clouds.push(c);
    }
  }
  makeNamedAces(opts) {
    const n = opts.namedAces ?? (this.mode === 'ffa' && this.diff !== 'easy' ? (this.diff === 'hard' && this.sky === 'swarm' ? 2 : 1) : 0);
    if (!n) return; const R = rng(this.seed ^ 0x5eed), bots = this.planes.filter(p => !p.isPlayer); if (!bots.length) return;
    const pool = ACES.slice(); for (let i = pool.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0;[pool[i], pool[j]] = [pool[j], pool[i]]; }
    if (opts.aceStyle) { const k = pool.findIndex(a => a.id === opts.aceStyle); if (k > 0) pool.unshift(pool.splice(k, 1)[0]); }
    for (let i = 0; i < Math.min(n, bots.length); i++) {
      const A = pool[i], p = bots[(bots.length - 1 - i * 7) % bots.length]; // stable pick from the back of the list
      p.ace = A; p.name = A.name; p.skill = opts.aceSkill ?? 2; p.livery = A.livery; if (A.color) p.color = A.color;
      p.frame = A.frame; p.F = FRAMES[A.frame]; p.maxHp = p.F.hp; p.hp = p.maxHp; p.startMissiles = A.id === 'kingfisher' ? 1 : 0;
      if (opts.aceHunts) p.prey = this.player; this.emit({ type: 'namedAce', p });
    }
  }
  // Canyon: ridges of rock spires with gaps to fly through. Team maps are point-mirrored so neither side gets the easier ground.
  makeRocks() {
    const s = this.size, mir = this.teamed, ridges = Math.round(s * s / 2.3e6 / (mir ? 2 : 1));
    const clearOf = (x, y, r) => {
      if (x < r + 280 || y < r + 280 || x > s - r - 280 || y > s - r - 280) return false;
      for (const b of this.blimps) if (Math.hypot(x - b.cx, y - b.cy) < r + 620) return false;
      for (const k of this.rocks) if (Math.hypot(x - k.x, y - k.y) < (r + k.r) * 0.55) return false;
      return true;
    };
    const add = (x, y, r) => { if (!clearOf(x, y, r)) return; this.rocks.push({ x, y, r, seed: (this.R() * 1e9) | 0 }); if (mir) { const mx = s - x, my = s - y; if (Math.hypot(mx - x, my - y) > r * 2.2) this.rocks.push({ x: mx, y: my, r, seed: (this.R() * 1e9) | 0 }); } };
    for (let i = 0; i < ridges; i++) {
      let x = this.R() * s, y = this.R() * s, a = this.R() * 6.283; const k = 3 + ((this.R() * 5) | 0);
      for (let j = 0; j < k; j++) { const r = 55 + this.R() * 85; add(x, y, r); const gap = this.R() < 0.3 ? 150 + this.R() * 60 : 0; x += Math.cos(a) * (r * 1.3 + gap); y += Math.sin(a) * (r * 1.3 + gap); a += (this.R() - 0.5) * 0.9; }
    }
    for (let i = 0; i < ridges; i++) add(this.R() * s, this.R() * s, 40 + this.R() * 40); // lone spires
    for (const k of this.rocks) { const c0 = Math.floor((k.x - k.r - 60) / 400), c1 = Math.floor((k.x + k.r + 60) / 400), r0 = Math.floor((k.y - k.r - 60) / 400), r1 = Math.floor((k.y + k.r + 60) / 400);
      for (let cx = c0; cx <= c1; cx++) for (let cy = r0; cy <= r1; cy++) { const key = cx * 4096 + cy; let l = this.rockGrid.get(key); if (!l) this.rockGrid.set(key, l = []); l.push(k); } }
  }
  rockAt(x, y, pad = 0) {
    const l = this.rockGrid.get(Math.floor(x / 400) * 4096 + Math.floor(y / 400)); if (!l) return null;
    for (const k of l) { const dx = x - k.x, dy = y - k.y, rr = k.r + pad; if (dx * dx + dy * dy < rr * rr) return k; }
    return null;
  }
  rocksNear(x, y, R) { const out = new Set(); for (let cx = Math.floor((x - R) / 400); cx <= Math.floor((x + R) / 400); cx++) for (let cy = Math.floor((y - R) / 400); cy <= Math.floor((y + R) / 400); cy++) { const l = this.rockGrid.get(cx * 4096 + cy); if (l) for (const k of l) out.add(k); } return out; }
  // first rock a segment from (x,y) along angle a for length L (fattened by pad) runs into, or null
  rayRock(x, y, a, L, pad, near) {
    const ux = Math.cos(a), uy = Math.sin(a); let best = null, bt = L;
    for (const k of near || this.rocksNear(x + ux * L / 2, y + uy * L / 2, L / 2 + 200)) { const dx = k.x - x, dy = k.y - y, t = dx * ux + dy * uy; if (t < -k.r || t > bt + k.r) continue; const tc = Math.max(0, Math.min(L, t)), ex = dx - ux * tc, ey = dy - uy * tc; if (ex * ex + ey * ey < (k.r + pad) ** 2 && tc < bt) { bt = tc; best = k; } }
    return best;
  }
  clearShot(p, q) { if (!this.canyon) return true; const dx = q.x - p.x, dy = q.y - p.y; return !this.rayRock(p.x, p.y, Math.atan2(dy, dx), Math.hypot(dx, dy), 4); }
  makePickups(n) { for (let i = 0; i < n; i++) { const p = { x: 0, y: 0, kind: 'missile', live: true, t: 0, id: i }; this.placePickup(p); this.pickups.push(p); } }
  placePickup(p) {
    const r = this.R(); p.kind = r < 0.36 ? 'missile' : r < 0.6 ? 'flare' : r < 0.86 ? 'repair' : 'star';
    p.x = 200 + this.R() * (this.size - 400); p.y = 200 + this.R() * (this.size - 400); p.live = true;
    for (let i = 0; i < 12 && this.canyon && this.rockAt(p.x, p.y, 50); i++) { p.x = 200 + this.R() * (this.size - 400); p.y = 200 + this.R() * (this.size - 400); }
  }
  makeBlimps() {
    for (let t = 0; t < 2; t++) {
      const cx = this.size * (t ? 0.75 : 0.25), cy = this.size * 0.5;
      this.blimps.push({ team: t, x: cx, y: cy, cx, cy, orbit: 260, ph: t * Math.PI, a: 0, hp: 1300, maxHp: 1300, fireCd: 0, alive: true, hitT: -9 });
    }
  }
  addPlane(o) {
    const p = {
      id: this.nextId++, name: o.name, isPlayer: !!o.isPlayer, team: o.team ?? -1, skill: o.skill ?? 1, livery: o.livery || 'classic', trail: o.trail || 'classic', color: o.color, frame: FRAMES[o.frame] ? o.frame : 'dart',
      x: 0, y: 0, a: 0, spd: P.cruise, vx: 0, vy: 0, hp: 100, energy: 100, heat: 0, overheated: false, missiles: 0, flares: P.startFlares,
      fireCd: 0, missileCd: 0, flareCd: 0, lockT: 0, lockOn: null, locked: false, alive: false, respawnT: 0, invuln: 0,
      score: 0, kills: 0, deaths: 0, streak: 0, bestStreak: 0, inCloud: false, drafting: false, boosting: false, lastDmgT: -99, hitters: new Map(),
      trailPts: [], trailT: 0, ctl: { heading: null, turn: 0, boost: false, fire: false, missile: false, flare: false, brake: false },
      F: null, maxHp: 100,
      ai: { next: 0, mode: 'roam', target: null, wp: null, err: 0, jinkT: 0, jinkDir: 1, boost: false, missileOk: false, role: 'fight' },
      life: null, wings: [],
    };
    p.startMissiles = o.startMissiles || 0; p.F = FRAMES[p.frame]; p.maxHp = p.F.hp; p.hp = p.maxHp; p.spd = P.cruise * p.F.spd;
    this.planes.push(p); return p;
  }
  spawn(p, first) {
    let best = null, bd = -1;
    for (let k = 0; k < 10; k++) {
      let x, y;
      if (this.teamed && this.mode === 'blimp' && this.blimps[p.team]) { const b = this.blimps[p.team]; x = b.x + (this.R() - 0.5) * 900; y = b.y + (this.R() - 0.5) * 900; }
      else if (this.teamed) { x = (p.team ? 0.62 + this.R() * 0.3 : 0.08 + this.R() * 0.3) * this.size; y = (0.1 + this.R() * 0.8) * this.size; }
      else { x = 300 + this.R() * (this.size - 600); y = 300 + this.R() * (this.size - 600); }
      x = clamp(x, 200, this.size - 200); y = clamp(y, 200, this.size - 200);
      if (this.canyon && this.rockAt(x, y, p.isPlayer ? 300 : 160) && k < 9) continue;
      let nd = 1e9; for (const q of this.planes) if (q !== p && q.alive && this.enemies(p, q)) nd = Math.min(nd, Math.hypot(q.x - x, q.y - y));
      if (nd > bd) { bd = nd; best = [x, y]; }
    }
    if (!best) best = [this.size / 2, this.size / 2];
    p.x = best[0]; p.y = best[1]; p.a = Math.atan2(this.size / 2 - p.y, this.size / 2 - p.x) + (this.R() - 0.5);
    if (this.canyon && this.rayRock(p.x, p.y, p.a, 600, 40)) for (let i = 1; i <= 10; i++) { const h = p.a + (i & 1 ? 1 : -1) * Math.ceil(i / 2) * 0.35; if (!this.rayRock(p.x, p.y, h, 600, 40)) { p.a = h; break; } } // don't start nose-first into a spire
    p.spd = P.cruise * p.F.spd; p.hp = p.maxHp; p.energy = 100; p.heat = 0; p.overheated = false; p.missiles = p.startMissiles || 0; p.flares = P.startFlares;
    p.alive = true; p.invuln = first ? 3 : P.invuln; p.streak = 0; p.trailPts = []; p.hitters.clear(); p.dmgBy = new Map(); p.lockT = 0; p.lockOn = null; p.locked = false;
    p.ai.mode = 'roam'; p.ai.target = null; p.ai.next = this.t + 0.2;
    if (!this.teamed) { p.score = 0; p.kills = 0; }
    p.wings = [];
    p.life = { t0: this.t, kills: 0, bestStreak: 0, draftT: 0, cloudT: 0, pickups: 0, missileKills: 0, overheated: false, aceT: 0, flareSaves: 0, blimpDmg: 0, lowHpKill: false, coolKills: 0, aceKill: false, namedKill: null, rockHits: 0 };
  }
  enemies(a, b) { return a !== b && (!this.teamed || a.team !== b.team); }
  lit(q) { return q.boosting || this.t - (q.shotT ?? -99) < NIGHT.litFor; }
  seen(q, d, by) { return !this.night || d < (by && by.isPlayer ? this.youSee : NIGHT.see) || this.lit(q); }
  inCloud(x, y) {
    for (const c of this.clouds) {
      const dx = x - c.x, dy = y - c.y; if (dx * dx + dy * dy > c.r * c.r) continue;
      for (const q of c.puffs) { const ex = dx - q.dx, ey = dy - q.dy, rr = q.r * 0.82; if (ex * ex + ey * ey < rr * rr) return true; }
    }
    return false;
  }
  emit(e) { this.events.push(e); }

  step(dt) {
    if (this.over) return;
    this.t += dt; this.stepN++;
    if (this.storm) this.stepStorm(dt);
    const gx = Math.cos(this.gust.a) * this.gust.s, gy = Math.sin(this.gust.a) * this.gust.s;
    const wvx = Math.cos(this.wind.a) * this.wind.s + gx * 0.35, wvy = Math.sin(this.wind.a) * this.wind.s + gy * 0.35;
    for (const c of this.clouds) { c.x += wvx * dt; c.y += wvy * dt; if (c.x < -300) c.x += this.size + 600; if (c.x > this.size + 300) c.x -= this.size + 600; if (c.y < -300) c.y += this.size + 600; if (c.y > this.size + 300) c.y -= this.size + 600; }
    for (const b of this.blimps) this.stepBlimp(b, dt);
    for (const p of this.planes) {
      if (!p.alive) { if (p.respawnT > 0) { p.respawnT -= dt; if (p.respawnT <= 0) this.spawn(p); } continue; }
      if (!p.isPlayer) this.think(p, dt);
      this.fly(p, dt); if (p.wings.length) this.flyWings(p, dt);
      if (this.gust.s > 0) { p.x += gx * dt; p.y += gy * dt; }
    }
    if (this.stepN % 3 === 0) this.checkDrafts();
    if (this.stepN % 6 === 0) { for (const p of this.planes) if (p.alive) p.inCloud = this.inCloud(p.x, p.y); this.updateAce(); }
    this.stepBullets(dt); this.stepMissiles(dt); this.stepFlares(dt); this.stepPickups(dt);
    if (this.timeLeft > 0) { this.timeLeft -= dt; if (this.timeLeft <= 0) { this.timeLeft = 0; this.endRound(); } }
  }

  fly(p, dt) {
    const c = p.ctl;
    p.invuln = Math.max(0, p.invuln - dt);
    let turn = c.turn || 0;
    if (c.heading != null) turn = clamp(angDiff(c.heading, p.a) * 3, -1, 1);
    // edges: soft wall pushes heading back to the middle
    const m = 120, s = this.size; p.outside = p.x < m || p.y < m || p.x > s - m || p.y > s - m;
    if (p.outside) { const home = Math.atan2(s / 2 - p.y, s / 2 - p.x); const d = angDiff(home, p.a); if (Math.abs(d) > 0.4 || p.x < -150 || p.y < -150 || p.x > s + 150 || p.y > s + 150) turn = clamp(d * 3, -1, 1); }
    const wantBoost = c.boost && p.energy > 0.5;
    p.boosting = wantBoost;
    const F = p.F; let tgt = (wantBoost ? P.boost : c.brake ? P.slow : P.cruise) * F.spd;
    const at = Math.abs(turn); if (at > 0.5 && !wantBoost) tgt -= (at - 0.5) * 2 * (tgt - P.slow * F.spd) * 0.75;
    if (p.drafting) tgt += P.draftSpeed;
    p.spd += clamp(tgt - p.spd, -P.accel * dt * 1.3, P.accel * dt);
    p.a += turn * turnRate(p.spd, F) * dt;
    p.vx = Math.cos(p.a) * p.spd; p.vy = Math.sin(p.a) * p.spd; p.x += p.vx * dt; p.y += p.vy * dt;
    if (this.canyon) { const k = this.rockAt(p.x, p.y, P.radius); if (k) this.hitRock(p, k); }
    if (wantBoost) p.energy = Math.max(0, p.energy - P.energyDrain * dt); else p.energy = Math.min(100, p.energy + P.energyRegen * dt);
    if (p.drafting) { p.energy = Math.min(100, p.energy + P.draftRegen * dt); p.life.draftT += dt; }
    if (p.inCloud) p.life.cloudT += dt;
    if (this.aceId === p.id) p.life.aceT += dt;
    // heat
    p.heat = Math.max(0, p.heat - P.heatCool * dt * (p.overheated ? 0.8 : 1));
    if (p.overheated && p.heat <= P.heatResume) p.overheated = false;
    p.fireCd -= dt; p.missileCd -= dt; p.flareCd -= dt;
    if (c.fire && !p.overheated && p.fireCd <= 0) this.shoot(p);
    // regen
    if (this.t - p.lastDmgT > P.regenDelay && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + P.regen * dt);
    // lock-on
    if (p.missiles > 0) this.updateLock(p, dt); else { p.lockT = 0; p.lockOn = null; p.locked = false; }
    if (c.missile) { c.missile = false; this.fireMissile(p); }
    if (c.flare) { c.flare = false; this.dropFlare(p); }
    // contrail
    p.trailT -= dt; if (p.trailT <= 0) { p.trailT = 0.05; p.trailPts.push({ x: p.x - Math.cos(p.a) * 14, y: p.y - Math.sin(p.a) * 14, t: this.t, b: p.boosting }); if (p.trailPts.length > 26) p.trailPts.shift(); }
  }
  // the wingman slots a pilot has earned this life, and the kills the next one takes
  nextWing(p) { const n = p.life ? p.life.kills : 0, at = (p.isPlayer ? WING.at : WING.botAt).find(k => k > n); return at || n + 2 - n % 2; } // after the list, every second kill replaces a lost one
  addWing(p) {
    if (!p.alive || p.wings.length >= WING.slots.length) return;
    const slot = [0, 1, 2].find(i => !p.wings.some(g => g.slot === i));
    p.wings.push({ slot, x: p.x - Math.cos(p.a) * 220, y: p.y - Math.sin(p.a) * 220, a: p.a, hp: WING.hp, cd: slot * 0.1, hitT: -9 }); this.emit({ type: 'wingJoin', p, n: p.wings.length });
  }
  flyWings(p, dt) {
    const ca = Math.cos(p.a), sa = Math.sin(p.a), k = 1 - Math.exp(-dt * 7);
    for (const g of p.wings) {
      const [bx, by] = WING.slots[g.slot], tx = p.x + ca * bx - sa * by, ty = p.y + sa * bx + ca * by;
      g.x += p.vx * dt; g.y += p.vy * dt; g.x += (tx - g.x) * k; g.y += (ty - g.y) * k; g.a += angDiff(p.a, g.a) * k; g.cd -= dt;
      if (g.cd > 0 || !p.ctl.fire || p.overheated) continue;
      g.cd = WING.fireInt; const a = g.a + (this.WR() - 0.5) * 0.08, sp = P.bulletSpd + p.spd * 0.6;
      this.bullets.push({ x: g.x + Math.cos(g.a) * 12, y: g.y + Math.sin(g.a) * 12, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: P.bulletLife, owner: p, team: p.team, dmg: WING.dmg, turret: false, wing: true });
    }
  }
  hitWing(q, x, y, dmg) { // true if a bullet at x,y struck one of q's wingmen
    if (q.invuln > 0) return false;
    for (const g of q.wings) {
      if ((g.x - x) ** 2 + (g.y - y) ** 2 > WING.r * WING.r) continue;
      g.hp -= dmg; g.hitT = this.t;
      if (g.hp <= 0) { q.wings.splice(q.wings.indexOf(g), 1); this.emit({ type: 'explode', x: g.x, y: g.y, small: true }); this.emit({ type: 'wingLost', p: q, x: g.x, y: g.y }); }
      return true;
    }
    return false;
  }
  hitRock(p, k) {
    const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d;
    p.x = k.x + nx * (k.r + P.radius + 1); p.y = k.y + ny * (k.r + P.radius + 1);
    const vn = Math.cos(p.a) * nx + Math.sin(p.a) * ny; if (vn < 0) p.a = Math.atan2(Math.sin(p.a) - 2 * vn * ny, Math.cos(p.a) - 2 * vn * nx);
    p.spd = Math.max(P.slow * p.F.spd, p.spd * 0.6);
    if (this.t < (p.rockT ?? -9)) return; p.rockT = this.t + ROCK.cd; if (p.life) p.life.rockHits++;
    let src = null, st = this.t - 4; for (const [id, t] of p.hitters) if (t > st) { st = t; src = id; } // the last pilot to hit you gets the credit
    src = src ? this.planes.find(q => q.id === src && q.alive) || null : null;
    this.emit({ type: 'rock', p, x: p.x - nx * P.radius, y: p.y - ny * P.radius });
    if (p.invuln > 0) return; p.hp -= ROCK.dmg; p.lastDmgT = this.t; this.emit({ type: 'hit', p, src: null, dmg: ROCK.dmg, kind: 'rock' });
    if (p.hp <= 0) this.kill(p, src, 'rock');
  }
  shoot(p) {
    if (p.invuln > 0) p.invuln = 0;
    p.fireCd = P.fireInt; p.shotT = this.t; p.heat += P.heatShot; p.shots = (p.shots || 0) + 1;
    if (p.heat >= 1) { p.heat = 1; p.overheated = true; if (p.life) p.life.overheated = true; this.emit({ type: 'overheat', p }); }
    let spread = (this.R() - 0.5) * (p.isPlayer ? 0.04 : SKILL[p.skill].spread), a = p.a + spread; const sp = P.bulletSpd + p.spd * 0.6;
    if (p.tutor && this.tutorial) { let best = null, bo = 0.32; for (const q of this.planes) { if (q === p || !q.alive || !this.enemies(p, q)) continue; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d > 650) continue; const tt = d / sp, o = angDiff(Math.atan2(dy + q.vy * tt, dx + q.vx * tt), p.a); if (Math.abs(o) < bo) { bo = Math.abs(o); best = o; } } if (best !== null) a = p.a + Math.max(-0.2, Math.min(0.2, best)); } // gentle gun assist
    const side = (this.stepN & 1) ? 6 : -6, nx = p.x + Math.cos(p.a) * 18 - Math.sin(p.a) * side, ny = p.y + Math.sin(p.a) * 18 + Math.cos(p.a) * side;
    this.bullets.push({ x: nx, y: ny, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: P.bulletLife, owner: p, team: p.team, dmg: P.bulletDmg * p.F.dmg, turret: false, big: !!(p.tutor && this.tutorial) });
    this.emit({ type: 'shot', p });
  }
  updateLock(p, dt) {
    let best = null, bd = 1e9;
    for (const q of this.planes) {
      if (!q.alive || !this.enemies(p, q) || q.inCloud || q.invuln > 0) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d > P.lockRange || !this.seen(q, d, p)) continue;
      if (this.canyon && this.rayRock(p.x, p.y, Math.atan2(dy, dx), d, 0)) continue;
      const off = Math.abs(angDiff(Math.atan2(dy, dx), p.a)); if (off > P.lockCone) continue;
      const sc = d + off * 600; if (sc < bd) { bd = sc; best = q; }
    }
    if (best && best === p.lockOn) p.lockT += dt; else { p.lockOn = best; p.lockT = 0; }
    p.locked = !!best && p.lockT >= P.lockTime;
  }
  fireMissile(p) {
    if (p.missiles <= 0 || p.missileCd > 0) return false;
    p.missiles--; p.missileCd = 0.6; if (p.invuln > 0) p.invuln = 0;
    const target = p.locked ? p.lockOn : (p.isPlayer ? p.lockOn : null);
    this.missiles.push({ x: p.x + Math.cos(p.a) * 16, y: p.y + Math.sin(p.a) * 16, a: p.a, spd: p.spd + 60, life: P.missileLife, owner: p, team: p.team, target, decoyed: false, smokeT: 0 });
    if (target && target.isPlayer !== undefined) this.emit({ type: 'missileAt', p: target, from: p });
    this.emit({ type: 'missile', p }); return true;
  }
  dropFlare(p) {
    if (p.flares <= 0 || p.flareCd > 0) return false;
    p.flares--; p.flareCd = P.flareCd;
    const f = { x: p.x - Math.cos(p.a) * 16, y: p.y - Math.sin(p.a) * 16, vx: -Math.cos(p.a) * 60 + (this.R() - 0.5) * 80, vy: -Math.sin(p.a) * 60 + (this.R() - 0.5) * 80, life: P.flareLife, owner: p, isFlare: true };
    this.flares.push(f);
    let saved = 0;
    for (const m of this.missiles) if (m.target === p && Math.hypot(m.x - p.x, m.y - p.y) < 950 && this.R() < (p.isPlayer ? 0.95 : 0.9)) { m.target = f; m.decoyed = true; saved++; }
    if (saved && p.life) p.life.flareSaves += saved;
    this.emit({ type: 'flare', p, saved }); return true;
  }
  checkDrafts() {
    const t = this.t;
    for (const p of this.planes) {
      if (!p.alive) continue; let d = false;
      for (const q of this.planes) {
        if (q === p || !q.alive) continue; const dx = q.x - p.x, dy = q.y - p.y; if (dx * dx + dy * dy > 520 * 520) continue;
        if (Math.abs(angDiff(p.a, q.a)) > 0.75) continue;
        for (const pt of q.trailPts) { const age = t - pt.t; if (age < 0.12 || age > 1.25) continue; const ex = pt.x - p.x, ey = pt.y - p.y; if (ex * ex + ey * ey < 40 * 40) { d = true; break; } }
        if (d) break;
      }
      p.drafting = d;
    }
    // soft separation: planes can't sit inside each other
    const n = this.planes.length;
    for (let i = 0; i < n; i++) { const a = this.planes[i]; if (!a.alive) continue;
      for (let j = i + 1; j < n; j++) { const b = this.planes[j]; if (!b.alive) continue; const dx = b.x - a.x, dy = b.y - a.y, dd = dx * dx + dy * dy;
        if (dd < 26 * 26 && dd > 0.01) { const d = Math.sqrt(dd), push = (26 - d) / 2; a.x -= dx / d * push; a.y -= dy / d * push; b.x += dx / d * push; b.y += dy / d * push; } } }
  }
  updateAce() {
    let best = null; for (const p of this.planes) if (p.alive && p.score > 0 && (!best || p.score > best.score)) best = p;
    const id = best ? best.id : 0; if (id !== this.aceId) { this.aceId = id; if (best) this.emit({ type: 'ace', p: best }); }
  }
  damage(target, dmg, src, kind) {
    if (!target.alive || target.invuln > 0) return;
    if (target.dmgTaken != null) dmg *= target.dmgTaken;
    target.hp -= dmg; target.lastDmgT = this.t; if (src) { target.hitters.set(src.id, this.t); if (target.dmgBy) target.dmgBy.set(src.id, (target.dmgBy.get(src.id) || 0) + dmg); }
    this.emit({ type: 'hit', p: target, src, dmg, kind });
    if (!target.isPlayer && kind === 'gun' && target.ai.mode !== 'jink' && target.ai.mode !== 'evade') {
      const sk = SKILL[target.skill]; if (src && target.energy > 25 && this.t > (target.ai.breakCd || 0) && this.R() < sk.jink * 0.25) { target.ai.breakCd = this.t + 3; target.energy -= 25; target.ai.mode = 'jink'; target.ai.threat = src; target.ai.jinkT = 0.4 + this.R() * 0.4; target.ai.next = this.t + 0.5 + sk.react; }
    }
    if (target.hp <= 0) this.kill(target, src, kind);
  }
  kill(v, k, kind) {
    if (this.tutorial && v.dmgBy && v.dmgBy.size) { let bid = 0, bd = 0; for (const [id, d] of v.dmgBy) if (d > bd) { const q = this.planes.find(o => o.id === id); if (q && q.alive) { bd = d; bid = id; } } if (bid) k = this.planes.find(o => o.id === bid); } // tutorial: the kill goes to whoever did most of the damage
    v.alive = false; v.deaths++; v.hp = 0; v.wings = [];
    const wasAce = this.aceId === v.id;
    this.emit({ type: 'explode', x: v.x, y: v.y, p: v });
    let pts = 0;
    if (k && k !== v && k.alive !== undefined) {
      k.kills++; k.totalKills = (k.totalKills || 0) + 1; k.streak++; k.bestStreak = Math.max(k.bestStreak, k.streak);
      pts = Math.round(100 * (1 + 0.25 * Math.min(k.streak - 1, 8))) + (wasAce ? 150 : 0) + (v.ace ? 200 : 0);
      k.score += pts;
      if (k.life) {
        const due = this.nextWing(k); k.life.kills++; if (k.life.kills === due) this.addWing(k);
        k.life.bestStreak = Math.max(k.life.bestStreak, k.streak);
        if (kind === 'missile') k.life.missileKills++;
        if (k.hp < k.maxHp * 0.2) k.life.lowHpKill = true;
        if (this.storm && this.t - (this.lastBoltT ?? -99) < 3) k.life.boltKill = true;
        if (!k.life.overheated) k.life.coolKills++;
        if (wasAce) k.life.aceKill = true;
        if (v.ace) k.life.namedKill = v.ace.id;
        if (this.canyon) k.life.canyonKills = (k.life.canyonKills || 0) + 1;
      }
      if (this.teamed) this.teamScore[k.team]++;
      if (k.streak >= 2) this.emit({ type: 'streak', p: k, n: k.streak });
      for (const [id, t] of v.hitters) { if (id === k.id || this.t - t > P.assistWindow) continue; const a = this.planes.find(q => q.id === id); if (a && a.alive) { a.score += 40; this.emit({ type: 'assist', p: a, v }); } }
    }
    this.emit({ type: 'kill', killer: k, victim: v, kind, pts, wasAce, named: v.ace || null });
    if (v.isPlayer && !this.teamed) { this.emit({ type: 'playerDead', p: v, killer: k }); v.respawnT = 0; }
    else v.respawnT = v.isPlayer ? 3 : 2.5 + this.R() * 2.5;
  }
  stepBullets(dt) {
    const out = [];
    for (const b of this.bullets) {
      b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (this.gust.s > 0) { b.x += Math.cos(this.gust.a) * this.gust.s * 0.5 * dt; b.y += Math.sin(this.gust.a) * this.gust.s * 0.5 * dt; } if (b.life <= 0) continue;
      if (this.canyon && this.rockAt(b.x, b.y)) { this.emit({ type: 'chip', x: b.x, y: b.y }); continue; }
      let hit = false;
      for (const q of this.planes) {
        if (!q.alive || q === b.owner) continue; if (this.teamed ? q.team === b.team : false) continue;
        if (q.wings.length && this.hitWing(q, b.x, b.y, b.dmg)) { if (b.owner === this.player) this.emit({ type: 'wingHit', x: b.x, y: b.y }); hit = true; break; }
        const dx = q.x - b.x, dy = q.y - b.y; if (dx * dx + dy * dy < (P.radius + (b.big ? 9 : 1)) ** 2) { if (b.owner) b.owner.hits = (b.owner.hits || 0) + 1; this.damage(q, b.dmg, b.owner, 'gun'); hit = true; break; }
      }
      if (!hit) for (const bl of this.blimps) { if (!bl.alive || bl.team === b.team) continue; if (this.inBlimp(bl, b.x, b.y)) { this.hitBlimp(bl, b.dmg, b.owner); hit = true; break; } }
      if (!hit) out.push(b);
    }
    this.bullets = out;
  }
  stepMissiles(dt) {
    const out = [];
    for (const m of this.missiles) {
      m.life -= dt; if (m.life <= 0) { this.emit({ type: 'fizz', x: m.x, y: m.y }); continue; }
      const t = m.target;
      if (t && !t.isFlare && (!t.alive || t.inCloud)) m.target = null;
      if (t && t.isFlare && t.life <= 0) m.target = null;
      if (m.target) { const want = Math.atan2(m.target.y - m.y, m.target.x - m.x); m.a += clamp(angDiff(want, m.a), -P.missileTurn * dt, P.missileTurn * dt); }
      m.spd = Math.min(P.missileSpd, m.spd + 500 * dt);
      m.x += Math.cos(m.a) * m.spd * dt; m.y += Math.sin(m.a) * m.spd * dt;
      if (this.canyon && this.rockAt(m.x, m.y)) { this.emit({ type: 'explode', x: m.x, y: m.y, small: true }); continue; }
      let hit = false;
      if (m.target && m.target.isFlare) { if (Math.hypot(m.target.x - m.x, m.target.y - m.y) < 24) { hit = true; this.emit({ type: 'explode', x: m.x, y: m.y, small: true }); } }
      if (!hit) for (const q of this.planes) {
        if (!q.alive || q === m.owner || (this.teamed && q.team === m.team)) continue;
        if (Math.hypot(q.x - m.x, q.y - m.y) < 22) { this.damage(q, P.missileDmg, m.owner, 'missile'); this.emit({ type: 'explode', x: m.x, y: m.y, small: true }); hit = true; break; }
      }
      if (!hit) for (const bl of this.blimps) { if (bl.alive && bl.team !== m.team && this.inBlimp(bl, m.x, m.y)) { this.hitBlimp(bl, P.missileDmg * 1.5, m.owner); this.emit({ type: 'explode', x: m.x, y: m.y, small: true }); hit = true; break; } }
      if (!hit) out.push(m);
    }
    this.missiles = out;
  }
  stepFlares(dt) { for (const f of this.flares) { f.x += f.vx * dt; f.y += f.vy * dt; f.vx *= 0.98; f.vy *= 0.98; f.life -= dt; } this.flares = this.flares.filter(f => f.life > 0); }
  stepPickups(dt) {
    for (const k of this.pickups) {
      if (!k.live) { k.t -= dt; if (k.t <= 0) this.placePickup(k); continue; }
      for (const p of this.planes) {
        if (!p.alive) continue; const dx = p.x - k.x, dy = p.y - k.y; if (dx * dx + dy * dy > 34 * 34) continue;
        let used = true;
        if (k.kind === 'missile') { if (p.missiles >= P.maxMissiles) used = false; else p.missiles = Math.min(P.maxMissiles, p.missiles + 2); }
        else if (k.kind === 'flare') { if (p.flares >= P.maxFlares) used = false; else p.flares = Math.min(P.maxFlares, p.flares + 2); }
        else if (k.kind === 'repair') { if (p.hp >= p.maxHp) used = false; else p.hp = Math.min(p.maxHp, p.hp + 45); }
        else { p.score += 25; p.energy = 100; }
        if (!used) continue;
        k.live = false; k.t = 5 + this.R() * 4; if (p.life) p.life.pickups++;
        this.emit({ type: 'pickup', p, kind: k.kind, x: k.x, y: k.y }); break;
      }
    }
  }
  // ---- blimps ----
  inBlimp(b, x, y) { const dx = x - b.x, dy = y - b.y, c = Math.cos(-b.a), s = Math.sin(-b.a), lx = dx * c - dy * s, ly = dx * s + dy * c; return (lx / 118) ** 2 + (ly / 44) ** 2 < 1; }
  hitBlimp(b, dmg, src) {
    if (!b.alive) return; b.hp -= dmg; b.hitT = this.t; if (src) b.lastAttacker = src;
    if (src && src.life) { src.life.blimpDmg += dmg; src.blimpBank = (src.blimpBank || 0) + dmg; while (src.blimpBank >= 25) { src.blimpBank -= 25; src.score += 10; } }
    this.emit({ type: 'blimpHit', b, src });
    if (b.hp <= 0) { b.hp = 0; b.alive = false; this.emit({ type: 'explode', x: b.x, y: b.y, big: true }); this.emit({ type: 'blimpDown', b, src }); if (src) src.score += 300; this.endRound(1 - b.team); }
  }
  stepBlimp(b, dt) {
    if (!b.alive) return;
    b.ph += dt * 0.09; const nx = b.cx + Math.cos(b.ph) * b.orbit, ny = b.cy + Math.sin(b.ph) * b.orbit * 0.7;
    b.a = Math.atan2(ny - b.y, nx - b.x) || b.a; b.x = nx; b.y = ny;
    b.fireCd -= dt; if (b.fireCd > 0) return;
    let best = null, bd = 560;
    for (const q of this.planes) { if (!q.alive || q.team === b.team || q.invuln > 0) continue; const d = Math.hypot(q.x - b.x, q.y - b.y); if (d < bd) { bd = d; best = q; } }
    if (!best) { b.fireCd = 0.3; return; }
    b.fireCd = 0.32; const sp = 620, tt = bd / sp, ax = best.x + best.vx * tt * 0.8, ay = best.y + best.vy * tt * 0.8, a = Math.atan2(ay - b.y, ax - b.x) + (this.R() - 0.5) * 0.18;
    this.bullets.push({ x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1.0, owner: null, team: b.team, dmg: 5, turret: true });
  }
  // Storm: a gust is announced, ramps up, blows for a few seconds and dies; lightning flashes reveal cloud-hidden planes.
  stepStorm(dt) {
    const g = this.gust; g.t -= dt;
    if (g.phase === 'calm' && g.t <= 0) { g.phase = 'warn'; g.t = 1.6; g.a = this.R() * Math.PI * 2; this.emit({ type: 'gustWarn', a: g.a }); }
    else if (g.phase === 'warn' && g.t <= 0) { g.phase = 'blow'; g.t = 2.5 + this.R() * 2; g.peak = 120 + this.R() * 70; }
    else if (g.phase === 'blow') { const k = Math.min(1, g.t / 0.8); g.s += ((g.peak * k) - g.s) * Math.min(1, dt * 4); if (g.t <= 0) { g.phase = 'calm'; g.t = 7 + this.R() * 7; } }
    else if (g.phase === 'calm') g.s = Math.max(0, g.s - dt * 160);
    this.flash = Math.max(0, this.flash - dt);
    if (this.t >= this.nextBolt) { if (this.nextBolt > 0) { this.flash = 0.45; this.lastBoltT = this.t; this.emit({ type: 'lightning' }); } this.nextBolt = this.t + 9 + this.R() * 9; }
  }
  endRound(winner) {
    if (this.over || this.mode === 'ffa') return;
    if (winner === undefined) {
      if (this.mode === 'blimp') { const a = this.blimps[0].hp / this.blimps[0].maxHp, b = this.blimps[1].hp / this.blimps[1].maxHp; winner = a > b ? 0 : b > a ? 1 : -1; }
      else winner = this.teamScore[0] > this.teamScore[1] ? 0 : this.teamScore[1] > this.teamScore[0] ? 1 : -1;
    }
    this.over = true; this.winner = winner; this.emit({ type: 'roundEnd', winner });
  }

  // ---- bots ----
  think(p, dt) {
    const sk = SKILL[p.skill], ai = p.ai, c = p.ctl;
    // incoming missiles: react every step (aces) but only decide on flares once per missile
    let inc = null, incD = 1e9;
    for (const m of this.missiles) if (m.target === p) { const d = Math.hypot(m.x - p.x, m.y - p.y); if (d < incD) { incD = d; inc = m; } }
    if (inc && !inc.seenBy) {
      inc.seenBy = true;
      if (incD < 900 && p.flares > 0 && this.R() < sk.flare) { ai.flareAt = this.t + sk.react * (0.6 + this.R()); }
    }
    if (ai.flareAt && this.t >= ai.flareAt) { ai.flareAt = 0; c.flare = true; }
    if (this.t >= ai.next) this.decide(p, sk, inc, incD);
    const s = this.size;
    c.boost = false; c.fire = false; c.brake = false; c.turn = 0; c.heading = null;
    if (ai.mode === 'evade' && inc) {
      const away = Math.atan2(p.y - inc.y, p.x - inc.x); c.heading = away + ai.jinkDir * 1.45; c.boost = incD > 260; c.brake = incD <= 260;
    } else if (ai.mode === 'jink') {
      // break turn: brake hard toward the attacker so it overshoots
      ai.jinkT -= dt; const th = ai.threat;
      if (th && th.alive) { c.turn = Math.sign(angDiff(Math.atan2(th.y - p.y, th.x - p.x), p.a)) || 1; c.brake = true; }
      else c.turn = ai.jinkDir;
      if (ai.jinkT <= 0) { ai.mode = 'roam'; ai.next = this.t; }
    } else if (ai.mode === 'break') {
      const th = ai.threat; const tgt = ai.wp;
      if (tgt) c.heading = Math.atan2(tgt.y - p.y, tgt.x - p.x); else if (th) c.heading = Math.atan2(p.y - th.y, p.x - th.x);
      c.boost = p.energy > 30 && !!th && Math.hypot(th.x - p.x, th.y - p.y) < 600;
    } else if (ai.mode === 'extend') {
      ai.extT -= dt; c.heading = ai.extA; c.boost = p.energy > 5;
      if (ai.extT <= 0) { ai.mode = 'chase'; ai.circleT = 0; }
    } else if (ai.mode === 'chase' && ai.target) {
      const t = ai.target, isB = !!t.maxHp && t.orbit !== undefined;
      if (isB ? !t.alive : !t.alive) { ai.mode = 'roam'; ai.target = null; }
      else {
        const dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy);
        if (ai.role === 'defend' && this.mode === 'blimp') { const mine = this.blimps[p.team]; if (mine.alive && Math.hypot(p.x - mine.x, p.y - mine.y) > 1700) { ai.mode = 'roam'; ai.target = null; ai.wp = null; return; } }
        const tvx = isB ? 0 : t.vx, tvy = isB ? 0 : t.vy;
        const tt = d / (P.bulletSpd + p.spd * 0.6) * sk.lead, ax = t.x + tvx * tt, ay = t.y + tvy * tt;
        const aimA = Math.atan2(ay - p.y, ax - p.x), off = Math.abs(angDiff(aimA + ai.err, p.a));
        c.heading = aimA + ai.err;
        if (isB && d < 260) c.heading = aimA + 1.2; // don't ram the blimp
        const range = isB ? 650 : sk.fireRange, cone = isB ? 0.25 : sk.cone + 9 / Math.max(d, 60);
        c.fire = d < range && off < cone && p.heat < sk.heatCap && !p.overheated && (!this.canyon || ((this.stepN + p.id) % 4 ? ai.clear !== false : (ai.clear = this.clearShot(p, t))));
        c.boost = ai.boost && d > 480 && p.energy > 30;
        const st = p.ace && p.ace.id;
        if (st === 'vesper') { c.boost = d > 300 && off < 0.5 && p.energy > 25; if (d < 110 && off > 1.2 && p.energy > 40) { ai.mode = 'extend'; ai.extA = p.a; ai.extT = 1.1; ai.circleT = 0; } }
        else if (st === 'wisp' && d > 380) c.boost = p.energy > 20;
        else if (st === 'hammer' && !isB && t.ai && Math.abs(angDiff(Math.atan2(-dy, -dx), t.a)) < 0.6) { c.fire = c.fire || (d < 860 && off < 0.12 && !p.overheated); c.boost = false; }
        // stuck circling? good pilots extend out and come back nose-on
        if (!isB && d < 500 && off > 0.7) ai.circleT = (ai.circleT || 0) + dt; else ai.circleT = Math.max(0, (ai.circleT || 0) - dt * 2);
        const lim = [99, 5, 8, 5][p.skill];
        if (ai.circleT > lim && p.energy > 30) { ai.mode = 'extend'; ai.extA = p.a; ai.extT = 1.3 + this.R() * 0.6; ai.circleT = 0; }
        c.brake = !isB && p.skill > 0 && (p.skill === 2 ? d < 300 && off > 0.7 : d < 240 && off > 0.9);
        // throttle discipline: hang back at gun range instead of overrunning the target
        if (!isB && p.skill > 0 && off < 0.6 && d < (p.skill === 2 ? 150 : p.skill === 3 ? 140 : 230)) { c.brake = true; c.boost = false; } // tighten the turn when overshooting
        if (st === 'kingfisher' && !isB && d < 380 && off < 0.5 && p.missiles > 0 && !p.locked) { c.brake = true; c.boost = false; } // hang back for the lock
        if (p.locked && ai.missileOk && p.lockOn === t) { c.missile = true; ai.missileOk = false; }
      }
    } else {
      if (!ai.wp || Math.hypot(ai.wp.x - p.x, ai.wp.y - p.y) < 80 || (ai.wp.kind && !ai.wp.live) || (ai.wp.follow && this.t > (ai.wpT || 0))) { ai.wp = this.pickWaypoint(p); ai.wpT = this.t + 0.8; }
      c.heading = Math.atan2(ai.wp.y - p.y, ai.wp.x - p.x);
    }
    if (this.canyon) this.avoidRocks(p, c);
    if (p.x < 220 || p.y < 220 || p.x > s - 220 || p.y > s - 220) { const home = Math.atan2(s / 2 - p.y, s / 2 - p.x); if (c.heading == null || Math.abs(angDiff(home, c.heading)) > 1.4) { c.heading = home; c.turn = 0; } }
  }
  // look ahead along the wanted heading; if a spire is in the way, take the nearest clear heading instead
  avoidRocks(p, c) {
    const want = c.heading != null ? c.heading : p.a + c.turn * 0.9, L = 90 + p.spd * 0.7, near = this.rocksNear(p.x, p.y, L + 160);
    if (!near.size) return;
    // hugging a wall: slide along it, away from the face
    for (const k of near) { const dx = p.x - k.x, dy = p.y - k.y, d = Math.hypot(dx, dy); if (d - k.r > 75) continue; const out = Math.atan2(dy, dx); if (Math.abs(angDiff(out, p.a)) < 1.6) continue;
      const tan = out + Math.sign(angDiff(p.a, out) || 1) * 1.45; c.heading = Math.abs(angDiff(want, out)) < 1.4 ? want : tan; c.turn = 0; c.brake = d - k.r < 45; c.boost = false; return; }
    if (!this.rayRock(p.x, p.y, want, L, 44, near) && !this.rayRock(p.x, p.y, p.a, L * 0.6, 36, near)) return;
    const side = p.ai.avoidSide || 1;
    for (let i = 1; i <= 7; i++) for (const sg of [side, -side]) {
      const h = want + sg * i * 0.3; if (!this.rayRock(p.x, p.y, h, L, 44, near)) { p.ai.avoidSide = sg; c.heading = h; c.turn = 0; if (i > 3) { c.brake = true; c.boost = false; } return; }
    }
    const k = this.rayRock(p.x, p.y, p.a, L, 30, near); if (k) { c.heading = Math.atan2(p.y - k.y, p.x - k.x); c.turn = 0; c.brake = true; c.boost = false; }
  }
  decide(p, sk, inc, incD) {
    const ai = p.ai; ai.next = this.t + sk.react * (0.7 + this.R() * 0.6);
    ai.err = (this.R() - 0.5) * 2 * sk.aimErr;
    if ((ai.mode === 'extend' && ai.extT > 0) || (ai.mode === 'jink' && ai.jinkT > 0)) { if (!inc || incD > 700) return; }
    if (inc && incD < 700 && this.R() < sk.evade) { ai.mode = 'evade'; if (this.R() < 0.5) ai.jinkDir *= -1; return; }
    // someone on my tail?
    let tail = null;
    for (const q of this.planes) {
      if (!q.alive || !this.enemies(p, q)) continue; const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy); if (d > 430) continue;
      const behind = Math.abs(angDiff(Math.atan2(-dy, -dx), p.a)) > 2.1, pointing = Math.abs(angDiff(Math.atan2(dy, dx), q.a)) < 0.35;
      if (behind && pointing) { tail = q; break; }
    }
    if (tail && p.energy > 25 && this.t > (ai.breakCd || 0) && this.R() < sk.jink * (p.hp < p.maxHp * 0.95 ? 1 : 0.5)) { ai.breakCd = this.t + 3; p.energy -= 25; ai.mode = 'jink'; ai.threat = tail; ai.jinkT = 0.5 + this.R() * 0.5; return; }
    // break off when hurt
    const st = p.ace && p.ace.id;
    if (p.hp < p.maxHp * (st === 'hammer' ? 0.08 : sk.breakHp)) {
      ai.mode = 'break'; ai.threat = this.nearestEnemy(p, 900); ai.wp = null;
      let bd = 1300; for (const k of this.pickups) if (k.live && k.kind === 'repair') { const d = Math.hypot(k.x - p.x, k.y - p.y); if (d < bd) { bd = d; ai.wp = k; } }
      return;
    }
    // choose target (tutorial: a pilot that has chased you for 3 s breaks off and leaves you alone for 7 s)
    const prevT = ai.target;
    if (this.tutorial && prevT && prevT.tutor && ai.mode === 'chase' && this.t - (ai.chaseT0 ?? this.t) > 3) ai.bored = { q: prevT, until: this.t + 7 };
    let best = null, bs = 1e9;
    const teamBlimp = this.mode === 'blimp';
    for (const q of this.planes) {
      if (!q.alive || !this.enemies(p, q) || (p.calm && q.calmTarget) || (ai.bored && ai.bored.q === q && this.t < ai.bored.until)) continue;
      const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
      const hunt = (st === 'magpie' && q.id === this.aceId) || q === p.prey; // prey: a mission ace that comes looking for you
      if (d > (hunt ? 2600 : sk.sight) || (q.inCloud && d > 200 && !this.flash) || !this.seen(q, d, p)) continue;
      if (st === 'wisp' && d > 650 && q !== ai.target) continue; // waits in cloud for someone to come close
      const off = Math.abs(angDiff(Math.atan2(dy, dx), p.a)), facing = Math.abs(angDiff(Math.atan2(-dy, -dx), q.a)) < 0.5;
      let sc = d + off * 260 + (facing ? [0, 150, 150, 150][p.skill] : 0) - (this.aceId === q.id ? 220 : 0) - (q.hp < 40 ? 160 : 0) + (q.invuln > 0 ? 600 : 0) - (q === ai.target ? 180 : 0) - (q.isPlayer ? [0, 20, 50, 20][p.skill] : 0);
      if (st === 'hammer' && facing) sc -= 320;
      if (hunt) sc -= 900;
      if (p.skill === 2) { // aces third-party: prefer pilots busy with someone else, avoid crowds
        if (q.ai && q.ai.target && q.ai.target !== p) sc -= 200;
        let crowd = 0; for (const o of this.planes) if (o !== q && o.alive && this.enemies(p, o) && Math.abs(o.x - q.x) < 350 && Math.abs(o.y - q.y) < 350) crowd++;
        sc += crowd * 120;
      }
      if (teamBlimp) {
        const mine = this.blimps[p.team], dm = mine && mine.alive ? Math.hypot(q.x - mine.x, q.y - mine.y) : 1e9;
        if (dm < 900) sc -= 250;
        if (ai.role === 'defend') { if (dm > 1500) continue; sc -= 300; if (mine.lastAttacker === q && this.t - mine.hitT < 3) sc -= 500; }
        if (ai.role === 'escort' && ai.escort && ai.escort.alive) { const de = Math.hypot(q.x - ai.escort.x, q.y - ai.escort.y); if (de < 650) sc -= 380; if (q.ai && q.ai.target === ai.escort) sc -= 300; }
      }
      if (this.mode === 'teams' && q.ai && q.ai.target && q.ai.target !== p && q.ai.target.team === p.team && q.ai.mode === 'chase') sc -= 180; // help a wingman
      if (sc < bs) { bs = sc; best = q; }
    }
    if (teamBlimp && ai.role === 'attack') {
      const eb = this.blimps[1 - p.team]; if (eb && eb.alive && (!best || bs > 300)) best = eb;
    }
    if (teamBlimp && ai.role === 'escort' && (!ai.escort || !ai.escort.alive)) ai.escort = this.planes.find(q => q.alive && q.team === p.team && q.ai.role === 'attack') || null;
    if (best !== prevT) ai.chaseT0 = this.t;
    if (best) { ai.mode = 'chase'; ai.target = best; ai.boost = this.R() < sk.boostChase; ai.missileOk = this.R() < sk.missileRate; }
    else { ai.mode = 'roam'; ai.target = null; }
  }
  nearestEnemy(p, max) { let b = null, bd = max; for (const q of this.planes) { if (!q.alive || !this.enemies(p, q)) continue; const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; b = q; } } return b; }
  pickWaypoint(p) {
    if (p.ace && p.ace.id === 'wisp' && this.clouds.length && !(p.hp < p.maxHp * 0.6 && this.R() < 0.5)) { let bc = null, bcd = 1e9; for (const cl of this.clouds) { const d = Math.hypot(cl.x - p.x, cl.y - p.y); if (d > 150 && d < bcd && cl.x > 300 && cl.y > 300 && cl.x < this.size - 300 && cl.y < this.size - 300) { bcd = d; bc = cl; } } if (bc) return { x: bc.x, y: bc.y, follow: true }; }
    let best = null, bd = 1500;
    for (const k of this.pickups) { if (!k.live) continue; if (k.kind === 'missile' && p.missiles >= P.maxMissiles) continue; if (k.kind === 'repair' && p.hp > 80) continue; const d = Math.hypot(k.x - p.x, k.y - p.y); if (d < bd) { bd = d; best = k; } }
    if (best && this.R() < 0.75) return best;
    if (this.mode === 'blimp') {
      const eb = this.blimps[1 - p.team], mine = this.blimps[p.team], role = p.ai.role;
      if (role === 'attack' && eb && eb.alive) return { x: eb.x, y: eb.y };
      if (role === 'defend' && mine && mine.alive) { const a = this.R() * 6.283; return { x: mine.x + Math.cos(a) * 380, y: mine.y + Math.sin(a) * 300 }; }
      if (role === 'escort' && p.ai.escort && p.ai.escort.alive) { const e = p.ai.escort; return { x: e.x - Math.cos(e.a) * 160, y: e.y - Math.sin(e.a) * 160, follow: true }; }
    }
    if (this.mode === 'teams' && this.R() < 0.5) { // drift toward the nearest wingman so teams fly in loose groups
      let bw = null, bd2 = 2200; for (const q of this.planes) if (q !== p && q.alive && q.team === p.team) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d > 250 && d < bd2) { bd2 = d; bw = q; } }
      if (bw) return { x: bw.x - Math.cos(bw.a) * 200, y: bw.y - Math.sin(bw.a) * 200, follow: true };
    }
    let x = 300 + this.R() * (this.size - 600), y = 300 + this.R() * (this.size - 600);
    for (let i = 0; i < 8 && this.canyon && this.rockAt(x, y, 120); i++) { x = 300 + this.R() * (this.size - 600); y = 300 + this.R() * (this.size - 600); }
    return { x, y };
  }
  assignRoles() { // blimp: per team 2 of 5 attack, 2 defend, 1 escorts an attacker
    if (this.mode !== 'blimp') return; const n = [0, 0];
    for (const p of this.planes) if (!p.isPlayer) { const k = n[p.team]++ % 5; p.ai.role = k < 2 ? 'attack' : k < 4 ? 'defend' : 'escort'; }
  }
  leaderboard() { return this.planes.filter(p => p.alive || p.isPlayer || this.teamed).sort((a, b) => b.score - a.score); }
}
