// node tools/frames.mjs [seeds] : 1v1 duels between airframes at each bot skill (both pilots same skill), plus a free-for-all share-of-kills check
import { World } from '../src/sim.js';
const N = +(process.argv[2] || 150), F = ['dart', 'glider', 'jet'];
for (const sk of [1, 2]) for (const [a, b] of [['dart', 'glider'], ['dart', 'jet'], ['glider', 'jet']]) {
  let wa = 0, wb = 0, to = 0;
  for (let s = 1; s <= N; s++) {
    const w = new World({ seed: s * 7 + sk, noPlayer: true, skills: [sk, sk], frames: s & 1 ? [a, b] : [b, a], bots: 2, size: 1800 }); w.pickups.length = 0;
    const [A, B] = w.planes; A.x = 600; A.y = 900; B.x = 1200; B.y = 900; A.a = w.R() * 6.28; B.a = w.R() * 6.28; A.invuln = B.invuln = 0;
    for (let i = 0; i < 60 * 60; i++) { w.step(1 / 60); w.events.length = 0; if (A.deaths || B.deaths) break; }
    const win = A.deaths && !B.deaths ? B : B.deaths && !A.deaths ? A : null;
    if (!win) to++; else if (win.frame === a) wa++; else wb++;
  }
  console.log(`${['', 'Veteran', 'Ace'][sk]} ${a} vs ${b}: ${wa}-${wb} (${(100 * wa / Math.max(1, wa + wb)).toFixed(0)}% ${a}; timeouts ${to})`);
}
// FFA: kills per life by frame, Normal Busy, 12 fresh seeds x 180 s
const K = {}, D = {}; for (const f of F) { K[f] = 0; D[f] = 0; }
for (let s = 1; s <= 12; s++) { const w = new World({ seed: 900 + s, noPlayer: true, sky: 'busy' }); for (let i = 0; i < 180 * 60; i++) { w.step(1 / 60); for (const e of w.events) if (e.type === 'kill') { if (e.killer && e.killer.frame) K[e.killer.frame]++; D[e.victim.frame]++; } w.events.length = 0; } }
console.log('FFA K/D by frame:', F.map(f => `${f} ${(K[f] / Math.max(1, D[f])).toFixed(2)} (${K[f]}/${D[f]})`).join('  '));
