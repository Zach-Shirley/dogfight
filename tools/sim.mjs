// node tools/sim.mjs [mode] [diff] [sky] [seconds] [seeds]
// Headless all-bot rounds: proves skill levels separate and the economy moves.
import { World, SKILL } from '../src/sim.js';
const [, , mode = 'ffa', diff = 'normal', sky = 'busy', secs = '180', seeds = '3'] = process.argv;
const agg = { k: [0, 0, 0], d: [0, 0, 0], n: [0, 0, 0], ev: {}, ms: 0, steps: 0, draft: 0, cloud: 0, samples: 0, wins: [0, 0, 0], ace: [0, 0, 0] };
for (let s = 1; s <= +seeds; s++) {
  const w = new World({ mode, diff, sky, seed: s * 7919, noPlayer: true });
  for (const p of w.planes) agg.n[p.skill]++;
  const dt = 1 / 60; let t0 = performance.now();
  for (let i = 0; i < +secs * 60 && !w.over; i++) {
    w.step(dt);
    for (const e of w.events) agg.ev[e.type] = (agg.ev[e.type] || 0) + 1; w.events.length = 0;
    if (i % 30 === 0) { for (const p of w.planes) if (p.alive) { agg.samples++; if (p.drafting) agg.draft++; if (p.inCloud) agg.cloud++; } const a = w.planes.find(p => p.id === w.aceId); if (a) agg.ace[a.skill]++; }
    agg.steps++;
  }
  agg.ms += performance.now() - t0;
  for (const p of w.planes) { agg.k[p.skill] += p.totalKills || 0; agg.sh=agg.sh||[0,0,0]; agg.hi=agg.hi||[0,0,0]; agg.sh[p.skill]+=p.shots||0; agg.hi[p.skill]+=p.hits||0; agg.d[p.skill] += p.deaths; }
  if (w.over) { agg.wins[w.winner + 1]++; agg.ends = (agg.ends || []).concat(Math.round(w.t)); }
}
const m = +secs / 60 * +seeds;
console.log(`${mode}/${diff}/${sky} ${secs}s x${seeds}`);
for (let i = 0; i < 3; i++) if (agg.n[i]) console.log(`  ${SKILL[i].name.padEnd(8)} n=${agg.n[i]} kills/pilot/min=${(agg.k[i] / agg.n[i] / (+secs / 60)).toFixed(2)} K/D=${(agg.k[i] / Math.max(1, agg.d[i])).toFixed(2)} acc=${(agg.hi[i]/agg.sh[i]*100).toFixed(1)}% ace-time=${(agg.ace[i] / (agg.ace[0] + agg.ace[1] + agg.ace[2]) * 100 | 0)}%`);
console.log(`  kills/min=${((agg.ev.kill || 0) / m).toFixed(1)} shots/min=${((agg.ev.shot || 0) / m) | 0} missiles/min=${((agg.ev.missile || 0) / m).toFixed(1)} flares/min=${((agg.ev.flare || 0) / m).toFixed(1)} pickups/min=${((agg.ev.pickup || 0) / m).toFixed(1)} overheats/min=${((agg.ev.overheat || 0) / m).toFixed(1)}`);
console.log(`  drafting ${(agg.draft / agg.samples * 100).toFixed(1)}% of plane-time, in cloud ${(agg.cloud / agg.samples * 100).toFixed(1)}%, step ${(agg.ms / agg.steps).toFixed(3)} ms`, mode !== 'ffa' ? `wins draw/blue/red=${agg.wins} ended at ${agg.ends}` : '');
