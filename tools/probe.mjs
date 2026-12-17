// node tools/probe.mjs [sky] [seconds] [seeds] [seedOffset] [weather]
// A fixed "probe" pilot (SKILL[3], the v1 Veteran) pilot (stand-in for the player) flies in each difficulty; its K/D and life length show whether Easy/Normal/Hard really differ.
import { World } from '../src/sim.js';
const [, , sky = 'busy', secs = '180', seeds = '6', off = '0', weather = 'clear'] = process.argv;
for (const diff of ['easy', 'normal', 'hard']) {
  let k = 0, d = 0, life = 0, lives = 0, sc = 0;
  for (let s = 1; s <= +seeds; s++) {
    const w = new World({ diff, sky, weather, seed: (s + +off) * 1013, noPlayer: true }); const pr = w.planes[0]; pr.skill = 3;
    let born = 0;
    for (let i = 0; i < +secs * 60; i++) {
      const wasAlive = pr.alive; w.step(1 / 60);
      for (const e of w.events) if (e.type === 'kill' && e.victim === pr) { life += w.t - born; lives++; sc += pr.score; }
      w.events.length = 0; if (!wasAlive && pr.alive) born = w.t;
    }
    k += pr.totalKills || 0; d += pr.deaths;
  }
  console.log(`${diff.padEnd(6)} probe K/D ${(k / Math.max(1, d)).toFixed(2)}  avg life ${(life / Math.max(1, lives)).toFixed(0)} s  avg score at death ${(sc / Math.max(1, lives)).toFixed(0)}  (${lives} lives)`);
}
