// node tools/wings.mjs: checks the wingmen rules.
import assert from 'node:assert/strict';
import { World, WING, P } from '../src/sim.js';
let n = 0; const check = (name, fn) => { fn(); n++; console.log('ok', name); };
const DT = 1 / 60, quiet = (o = {}) => { const w = new World({ seed: 5, bots: 6, ...o }); for (const p of w.planes) { p.invuln = 0; if (!p.isPlayer) { p.x = 200; p.y = 200; p.ai.next = 1e9; } } w.player.x = w.player.y = w.size / 2; return w; };
const kills = (w, k, c) => { for (let i = 0; i < c; i++) { const v = w.planes.find(q => q !== k && !q.isPlayer && w.enemies(k, q)); v.alive = true; v.invuln = 0; w.damage(v, 1e6, k, 'gun'); } };

check('you get one at 1, 3 and 5 kills, never more than three', () => { const w = quiet(), p = w.player, got = []; for (let i = 0; i < 9; i++) { kills(w, p, 1); got.push(p.wings.length); } assert.deepEqual(got, [1, 1, 2, 2, 3, 3, 3, 3, 3]); });
check('rivals get theirs later', () => { const w = quiet(), b = w.planes[1], got = []; for (let i = 0; i < 7; i++) { kills(w, b, 1); got.push(b.wings.length); } assert.deepEqual(got, [0, 1, 1, 2, 2, 2, 3]); });
check('they keep formation through a hard turn', () => { const w = quiet(), p = w.player; kills(w, p, 5); for (let i = 0; i < 240; i++) { p.ctl.turn = 1; w.step(DT); } for (const g of p.wings) assert.ok(Math.hypot(g.x - p.x, g.y - p.y) < 90); });
check('they fire when you fire, and the hits are yours', () => { const w = quiet(), p = w.player; kills(w, p, 5); for (let i = 0; i < 60; i++) w.step(DT); assert.equal(w.bullets.filter(b => b.wing).length, 0); p.ctl.fire = true; for (let i = 0; i < 30; i++) w.step(DT); const b = w.bullets.filter(b => b.wing); assert.ok(b.length > 2 && b.every(x => x.owner === p && x.dmg === WING.dmg)); });
check('a bullet that meets one is stopped, and enough of them bring it down', () => { const w = quiet(), p = w.player; kills(w, p, 1); for (let i = 0; i < 60; i++) w.step(DT); const g = p.wings[0], hp = p.hp; let c = 0; while (p.wings.length && c++ < 50) w.hitWing(p, g.x, g.y, P.bulletDmg); assert.equal(p.hp, hp); assert.equal(c, Math.ceil(WING.hp / P.bulletDmg)); kills(w, p, 2); assert.equal(p.wings.length, 1); });
check('they are gone after you are shot down', () => { const w = quiet(), p = w.player; kills(w, p, 5); w.damage(p, 1e6, w.planes[1], 'gun'); assert.equal(p.wings.length, 0); w.spawn(p); assert.equal(p.wings.length, 0); });
check('team bullets pass through friendly wingmen', () => { const w = quiet({ mode: 'teams' }), p = w.player, m = w.planes.find(q => q !== p && q.team === p.team); kills(w, p, 1); for (let i = 0; i < 60; i++) w.step(DT); const g = p.wings[0]; m.x = p.x; m.y = p.y + 600; w.bullets = [{ x: g.x, y: g.y, vx: 0, vy: 0, life: 1, owner: m, team: m.team, dmg: 3 }]; w.stepBullets(DT); assert.equal(g.hp, WING.hp); });
check('the sky is the same as before for a given day', () => { const a = new World({ seed: 77 }), b = new World({ seed: 77 }); assert.deepEqual(a.planes.map(p => [p.name, p.x, p.y]), b.planes.map(p => [p.name, p.x, p.y])); });
console.log(`${n} passed`);
