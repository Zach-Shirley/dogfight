// node tools/badges.mjs (needs playwright; muted) <url> : stages every badge through game paths, fresh save each, muted
import { createRequire } from 'node:module'; import path from 'node:path';
const url = process.argv[2]; const { chromium } = createRequire(path.resolve('../Chess 960', 'package.json'))('playwright');
const b = await chromium.launch({ args: ['--mute-audio'] }); const errs = [];
const cases = {
  first: ['ffa', 'normal', `K(1)`], double: ['ffa', 'normal', `K(2)`], hat: ['ffa', 'normal', `K(3)`], five: ['ffa', 'normal', `K(5)`], ten: ['ffa', 'normal', `K(10)`],
  cool: ['ffa', 'normal', `K(5)`], score2k: ['ffa', 'normal', `K(10)`],
  fox: ['ffa', 'normal', `K(1,'missile')`], clutch: ['ffa', 'normal', `me.hp=10; me.lastDmgT=w.t; K(1)`],
  acedown: ['ffa', 'normal', `me.invuln=99; const v=E()[0]; v.score=5000; v.invuln=99; for(let i=0;i<30&&w.aceId!==v.id;i++) await T(50); v.invuln=0; w.kill(v, me, 'gun')`],
  ace: ['ffa', 'normal', `me.score=9000; await T(400)`], hardace: ['ffa', 'hard', `me.score=9000; await T(400)`],
  vet: ['ffa', 'normal', `__dog.S.stats.kills=49; K(1)`],
  flare: ['ffa', 'normal', `const e=E()[0]; for(let i=0;i<10&&!me.life.flareSaves;i++){ w.missiles.push({x:me.x+300,y:me.y,a:3.14,spd:400,life:4,owner:e,team:-1,target:me}); me.flareCd=0; me.flares=3; w.dropFlare(me);} await T(100)`],
  collect: ['ffa', 'normal', `for(let i=0;i<40&&(me.life.pickups||0)<15;i++){ const k=w.pickups.find(k=>k.live); me.invuln=99; me.hp=50; me.missiles=0; me.flares=0; me.x=k.x; me.y=k.y; await T(80);} `],
  draft: ['ffa', 'normal', `const e=E()[0]; e.invuln=99; me.invuln=99; for(let i=0;i<70;i++){ e.ctl.heading=0; e.ai.next=1e9; e.ai.mode='roam'; e.a=0; e.y=me.y; e.x=me.x+70; me.a=0; me.ctl.heading=0; await T(200); if(me.life.draftT>=10) break; }`],
  cloud: ['ffa', 'normal', `const c=w.clouds[0]; for(let i=0;i<400;i++){ const q=c.puffs[0]; me.x=c.x+q.dx; me.y=c.y+q.dy; me.invuln=99; await T(90); if(me.life.cloudT>=30) break; }`],
  team: ['teams', 'normal', `w.teamScore=[10,2]; w.endRound(); await T(2200)`],
  blimp: ['blimp', 'normal', `w.hitBlimp(w.blimps[1], 99999, me); await T(2200)`],
  guard: ['blimp', 'normal', `w.hitBlimp(w.blimps[1], 99999, me); await T(2200)`],
  storm: ['ffa', 'normal', `__dog.start(); const w2 = __dog.world; if (!w2.storm) { __dog.S.weather = 'storm'; __dog.start(); } const W = __dog.world, M = __dog.me; for (let i = 0; i < 3; i++) W.kill(W.planes.find(q => q.alive && q !== M), M, 'gun')`],
  boltkill: ['ffa', 'normal', `__dog.S.weather = 'storm'; __dog.start(); const W = __dog.world, M = __dog.me; M.invuln = 99; await T(150); W.nextBolt = W.t + 0.05; for (let i = 0; i < 40 && W.lastBoltT == null; i++) await T(50); W.kill(W.planes.find(q => q.alive && q !== M), M, 'gun')`],
  daily: ['ffa', 'normal', `__dog.start(true); const W = __dog.world, M = __dog.me; M.invuln = 99; if (W.mode === 'ffa') { for (let i = 0; i < 10; i++) W.kill(W.planes.find(q => q.alive && q !== M && W.enemies(M, q)), M, 'gun'); } else { if (W.mode === 'blimp') W.hitBlimp(W.blimps[1], 99999, M); else { W.teamScore = [9, 1]; W.endRound(); } await T(2200); }`],
  streak3: ['ffa', 'normal', `for (const k of [1, 2]) { const t = new Date(); t.setDate(t.getDate() - k); __dog.S.daily[t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0')] = { done: true }; } __dog.start(true); const W = __dog.world, M = __dog.me; M.invuln = 99; if (W.mode === 'ffa') { for (let i = 0; i < 10; i++) W.kill(W.planes.find(q => q.alive && q !== M && W.enemies(M, q)), M, 'gun'); } else { if (W.mode === 'blimp') W.hitBlimp(W.blimps[1], 99999, M); else { W.teamScore = [9, 1]; W.endRound(); } await T(2200); }`],
  campaign: ['ffa', 'normal', `for (let i = 0; i < 7; i++) __dog.S.campaign[i] = 1; __dog.start(false, 7); const W = __dog.world, M = __dog.me; M.invuln = 99; await T(300); for (let i = 0; i < 2; i++) W.kill(W.planes.find(q => q.alive && q !== M), M, 'gun')`],
  named: ['ffa', 'normal', `me.invuln = 99; const v = w.planes.find(q => q.ace); v.invuln = 0; v.alive = true; w.kill(v, me, 'gun')`],
  canyon: ['ffa', 'normal', `__dog.S.map = 'canyon'; __dog.start(); const W = __dog.world, M = __dog.me; M.invuln = 99; for (let i = 0; i < 3; i++) W.kill(W.planes.find(q => q.alive && q !== M), M, 'gun')`],
  owl: ['ffa', 'normal', `__dog.S.weather = 'night'; __dog.start(); const W = __dog.world, M = __dog.me; for (let i = 0; i < 3; i++) W.kill(W.planes.find(q => q.alive && q !== M), M, 'gun')`],
};
let pass = 0;
let retried = 0;
for (const [id, [mode, diff, code]] of Object.entries(cases)) for (let attempt = 0; attempt < 2; attempt++) {
  const p = await b.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  p.on('pageerror', e => errs.push(id + ': ' + e.message));
  await p.goto(url); await p.evaluate(() => localStorage.clear()); await p.reload(); await p.waitForTimeout(300);
  const got = await p.evaluate(async ([mode, diff, code]) => {
    const S = __dog.S; S.mode = mode; S.diff = diff; S.muted = true; __dog.start(); const w = __dog.world, me = __dog.me; me.invuln = 0;
    const T = ms => new Promise(r => setTimeout(r, ms)); const E = () => w.planes.filter(q => q.alive && w.enemies(me, q));
    const K = (n, kind = 'gun') => { for (let i = 0; i < n; i++) { const v = E()[0]; w.kill(v, me, kind); } };
    await new Function('w', 'me', 'T', 'E', 'K', '__dog', `return (async()=>{ ${code} })()`)(w, me, T, E, K, __dog);
    await T(1500); return Object.keys(JSON.parse(localStorage.getItem('dogfight.save')).badges);
  }, [mode, diff, code]);
  const ok = got.includes(id); await p.close();
  if (!ok && attempt === 0) { retried++; console.log('retry', id); continue; }
  if (ok) pass++; console.log(ok ? 'PASS' : 'FAIL', id.padEnd(8), 'badges now:', got.join(',')); break;
}
console.log(`${pass}/${Object.keys(cases).length} badges staged (${retried} needed a retry)`, 'errors', errs); await b.close();
