// node tools/canyon.mjs [seeds] [secs]  (env MAPS=open,canyon STYLES=hammer,wisp) : canyon crash rates, rock deaths, sim cost; named-ace K/D by style vs plain aces (open and canyon)
import { World, ACES } from '../src/sim.js';
const N = +(process.argv[2] || 10), T = +(process.argv[3] || 180);
const MAPS = (process.env.MAPS || 'open,canyon').split(','), STY = process.env.STYLES ? ACES.filter(a => process.env.STYLES.split(',').includes(a.id)) : ACES;
for (const map of MAPS) {
  let rockHits = 0, rockDeaths = 0, kills = 0, botSecs = 0, ms = 0; const K = {}, D = {}; const add = (o, k) => o[k] = (o[k] || 0) + 1;
  for (let s = 1; s <= N; s++) {
    for (const A of STY) {
      const w = new World({ seed: 4000 + s, noPlayer: true, sky: 'busy', diff: 'normal', map, aceStyle: A.id });
      const t0 = performance.now();
      for (let i = 0; i < T * 60; i++) { w.step(1 / 60); for (const e of w.events) { if (e.type === 'rock') rockHits++; if (e.type === 'kill') { kills++; if (e.kind === 'rock') rockDeaths++; const kk = e.killer && (e.killer.ace ? e.killer.ace.id : e.killer.skill === 2 ? 'ace' : null); if (kk) add(K, kk); const vv = e.victim.ace ? e.victim.ace.id : e.victim.skill === 2 ? 'ace' : null; if (vv) add(D, vv); } } w.events.length = 0; }
      ms += performance.now() - t0; botSecs += w.planes.length * T;
    }
  }
  const per = x => (x / botSecs * 60).toFixed(3);
  console.log(`${map}: rock hits ${per(rockHits)}/pilot-min, rock deaths ${rockDeaths}/${kills} kills (${(100 * rockDeaths / kills).toFixed(1)}%), sim ${(ms / (N * STY.length * T * 60)).toFixed(3)} ms/step`);
  console.log('  K/D:', ['ace', ...ACES.map(a => a.id)].map(k => `${k} ${((K[k] || 0) / Math.max(1, D[k] || 0)).toFixed(2)} (${K[k] || 0}/${D[k] || 0})`).join('  '));
}
