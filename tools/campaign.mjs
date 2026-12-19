// node tools/campaign.mjs [seeds] [missions e.g. 4,7] : how often the fixed probe pilot (SKILL[3], stand-in player) meets each mission goal.
// On named-ace goals the stand-in hunts a named ace (sim.js prey), as a player chasing the goal would.
// FFA goals are per flight (one life), so we report the share of lives that met it; Blimp/Teams report the share of rounds won.
import { World } from '../src/sim.js'; import { MISSIONS } from '../src/meta.js';
const N = +(process.argv[2] || 6);
const only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
const met = (g, pr, w) => { const l = pr.life; return !!l && ((g.kind === 'kills' && l.kills >= g.n) || (g.kind === 'streak' && pr.streak >= g.n) || (g.kind === 'draft' && l.draftT >= g.n) || (g.kind === 'missile' && l.missileKills >= g.n) || (g.kind === 'namedkill' && !!l.namedKill) || (g.kind === 'acekill' && (l.aceKill || l.namedKill || (w.aceId === pr.id && pr.score > 0))) || (g.kind === 'score' && pr.score >= g.n)); };
for (const [i, m] of MISSIONS.entries()) {
  if (only && !only.includes(i + 1)) continue;
  let lives = 0, ok = 0, rounds = 0, wins = 0;
  for (let t = 0; t < N; t++) {
    const w = new World({ mode: m.mode, diff: m.diff, sky: m.sky, weather: m.weather, map: m.map, aceStyle: m.aceStyle, namedAces: m.namedAces, aceSkill: m.aceSkill, mix: m.mix, calm: m.calm, seed: m.seed * 31 + t + +(process.env.SEED_OFF ?? 0), noPlayer: true });
    const pr = w.planes.find(q => q.team <= 0); pr.skill = +(process.env.PROBE_SKILL ?? 3); pr.startMissiles = m.missiles || 0; pr.missiles = pr.startMissiles; if (m.calm) pr.calmTarget = true; if (m.tutorial) { pr.tutor = true; w.tutorial = true; pr.dmgTaken = 0.6; } if (m.dmgTaken) pr.dmgTaken = m.dmgTaken; if (m.aceHunts) for (const q of w.planes) if (q.ace) q.prey = pr; if (m.goal.kind === 'namedkill') pr.prey = w.planes.find(q => q.ace) || null; /* the stand-in chases the goal like a player would */ let cur = pr.life, got = false;
    for (let k = 0; k < 330 * 60 && !w.over; k++) {
      w.step(1 / 60); w.events.length = 0;
      if (pr.life !== cur) { if (cur) { lives++; if (got) ok++; } cur = pr.life; got = false; }
      if (!got && m.goal.kind !== 'win' && met(m.goal, pr, w)) got = true;
    }
    if (m.goal.kind === 'win') { rounds++; if (w.over && w.winner === pr.team) wins++; }
  }
  const res = m.goal.kind === 'win' ? `won ${wins}/${rounds} rounds` : `met in ${ok}/${lives} flights (${(100 * ok / Math.max(1, lives)).toFixed(0)}%)`;
  console.log(`${i + 1}. ${m.name.padEnd(18)} ${m.goal.text.padEnd(36)} ${res}`);
}
