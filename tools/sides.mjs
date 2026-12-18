// node tools/sides.mjs [mode=blimp] [rounds=40] [seedOffset=0] : all-bot team rounds; which team wins. Should be near 50/50.
import { World } from '../src/sim.js';
const [mode = 'blimp', n = '40', off = '0'] = process.argv.slice(2); const r = { 0: 0, 1: 0, draw: 0 };
for (let s = 0; s < +n; s++) { const w = new World({ mode, diff: 'normal', sky: 'busy', map: process.env.MAP || 'open', seed: 7000 + +off + s, noPlayer: true });
  for (let k = 0; k < 330 * 60 && !w.over; k++) { w.step(1 / 60); w.events.length = 0; } r[w.over && w.winner >= 0 ? w.winner : 'draw']++; }
console.log(`${mode} ${n} rounds: team 0 won ${r[0]}, team 1 won ${r[1]}, draws ${r.draw}`);
