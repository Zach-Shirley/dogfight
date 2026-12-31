import { World, MODES, DIFFS, SKIES, WEATHER, MAPS, FRAMES, P, TEAM_COLORS, TEAM_NAMES, angDiff } from './sim.js';
import { Renderer } from './render.js';
import { Sfx } from './audio.js';
import { load, save, BADGES, unlockedLiveries, unlockedTrails, badgeFor, todayKey, dailyFor, dailyStreak, MISSIONS, missionOpen } from './meta.js';
import { LIVERIES, TRAILS, COLORS, planeSprite, drawTrail } from './art.js';

const $ = id => document.getElementById(id);
const S = load();
const sfx = new Sfx(); sfx.setMuted(S.muted);
const R = new Renderer($('game'), $('mini'));
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window; R.touch = isTouch;
if (isTouch) document.body.classList.add('touch');

let world = null, me = null, state = 'menu', acc = 0, last = performance.now(), hudT = 0, badgeT = 0, overT = 0;
let flight = null; // per-flight tracking for the results screen
const ctl = { mouse: null, mouseActive: false, keys: new Set(), fireHeld: false, boostHeld: false, brakeHeld: false, padFire: false, padBoost: false, stick: null, stickHeading: null };

// ---------- menu ----------
function chips(el, obj, key, sub) {
  el.innerHTML = '';
  for (const [id, v] of Object.entries(obj)) {
    const b = document.createElement('button'); b.className = 'chip' + (S[key] === id ? ' on' : ''); b.dataset.v = id;
    b.innerHTML = v.name + (sub ? `<small>${sub(v, id)}</small>` : '');
    b.onclick = () => { S[key] = id; save(S); chips(el, obj, key, sub); bestLine(); };
    el.appendChild(b);
  }
}
const bestKey = () => `${S.mode}:${S.diff}:${S.sky}` + (S.weather !== 'clear' && WEATHER[S.weather] ? ':' + S.weather : '') + (S.map === 'canyon' ? ':canyon' : '');
const extras = m => (m.weather !== 'clear' ? ' · ' + WEATHER[m.weather].name : '') + (m.map === 'canyon' ? ' · Canyon' : '');
function bestLine() {
  const b = S.best[bestKey()]; const n = Object.keys(S.badges).length;
  $('bestLine').textContent = b ? `Best here: ${b.toLocaleString()}` : `${S.stats.kills} kills over ${S.stats.flights} flights`;
  $('badgeCount').textContent = `${n}/${BADGES.length}`;
}
function showMenu() {
  state = 'menu'; document.body.classList.remove('results'); for (const id of ['hud', 'over', 'pause']) $(id).classList.add('hidden'); $('menu').classList.remove('hidden');
  $('name').value = S.name;
  chips($('modes'), MODES, 'mode', v => v.time ? `${v.time / 60} min rounds` : 'endless');
  chips($('diffs'), DIFFS, 'diff', (v, id) => ({ easy: 'mostly rookies', normal: 'mixed', hard: 'many aces' })[id]);
  chips($('skies'), SKIES, 'sky', v => `${v.bots} rivals`);
  chips($('weathers'), WEATHER, 'weather', v => v.sub);
  chips($('maps'), MAPS, 'map', v => v.sub);
  bestLine();
  { const D = dailyFor(todayKey()), done = S.daily[D.key] && S.daily[D.key].done; const st = dailyStreak(S.daily); $('dailyBtn').innerHTML = `★ Daily${done ? ' ✓' : ''}${st ? ` <span class="streak">🔥 ${st}-day streak</span>` : ''}<small>${D.goal.text} · ${MODES[D.mode].short} · ${DIFFS[D.diff].name}${extras(D)}</small>`; }
  { const n = MISSIONS.filter((m, i) => S.campaign[i]).length, nx = MISSIONS.findIndex((m, i) => !S.campaign[i]); $('campBtn').innerHTML = `✈ Campaign${n === MISSIONS.length ? ' ✓' : ''}<small>${nx < 0 ? `all ${MISSIONS.length} missions flown` : `Mission ${nx + 1}/${MISSIONS.length}: ${MISSIONS[nx].name}`}</small>`; }
  if (!world) { world = new World({ mode: 'ffa', diff: 'normal', sky: 'light', noPlayer: true }); R.setWorld(world); me = null; R.follow(world.planes[0], 0, true); }
}
$('name').addEventListener('input', () => { S.name = $('name').value.trim().slice(0, 14); save(S); });
$('play').onclick = () => start();
$('again').onclick = () => { const m = flight && flight.mission; if (m != null) return start(false, S.campaign[m] && m + 1 < MISSIONS.length ? m + 1 : m); start(flight && flight.daily); };
$('campBtn').onclick = () => openPanel('campaign');
$('dailyBtn').onclick = () => start(true);
$('overMenu').onclick = () => { world = null; showMenu(); };
$('quit').onclick = () => { if (!world.teamed) { saveBest(); save(S); } world = null; showMenu(); }; // leaving an endless flight still keeps a new best
$('resume').onclick = () => resume();
$('pauseBtn').onclick = () => pause();
const toggleMute = () => { S.muted = !S.muted; sfx.setMuted(S.muted); save(S); muteLabels(); };
function muteLabels() { $('hapticBtn').textContent = 'Vibration: ' + (S.haptics ? 'on' : 'off'); $('handBtn').textContent = 'Buttons: ' + (S.hand === 'left' ? 'left' : 'right'); document.body.classList.toggle('lefty', S.hand === 'left'); $('muteBtn').textContent = S.muted ? '🔇' : '🔊'; $('muteBtn2').textContent = S.muted ? 'Sound: off' : 'Sound: on'; $('autofireBtn').textContent = 'Auto-guns: ' + ({ touch: 'touch screens', on: 'always', off: 'never' })[S.autofire]; }
$('hapticBtn').onclick = () => { S.haptics = !S.haptics; save(S); muteLabels(); if (S.haptics) buzz(30, 'test'); };
$('handBtn').onclick = () => { S.hand = S.hand === 'left' ? 'right' : 'left'; save(S); muteLabels(); };
$('muteBtn').onclick = toggleMute; $('muteBtn2').onclick = toggleMute;
$('autofireBtn').onclick = () => { S.autofire = ({ touch: 'on', on: 'off', off: 'touch' })[S.autofire]; save(S); muteLabels(); };
muteLabels();
for (const [btn, panel] of [['hangarBtn', 'hangar'], ['overHangar', 'hangar'], ['badgesBtn', 'badges'], ['helpBtn', 'help']]) $(btn).onclick = () => openPanel(panel);
for (const el of document.querySelectorAll('.panel .close')) el.onclick = () => { el.closest('.overlay').classList.add('hidden'); if (state === 'over') bestLine(); };
function openPanel(id) { if (id === 'campaign') buildCampaign(); if (id === 'hangar') buildHangar(); if (id === 'badges') buildBadges(); document.body.appendChild($(id)); $(id).classList.remove('hidden'); } // last in the page, so it opens above the results screen
function closeTopPanel() { const open = [...document.querySelectorAll('.overlay')].filter(o => ['hangar', 'badges', 'help', 'campaign'].includes(o.id) && !o.classList.contains('hidden')); if (!open.length) return false; const top = open[open.length - 1]; const x = top.querySelector('.close'); if (x) x.click(); else top.classList.add('hidden'); return true; }

function thumb(liv, col, trail) {
  const cv = document.createElement('canvas'); cv.width = 112; cv.height = 80; const c = cv.getContext('2d');
  c.fillStyle = '#f3e6c8'; c.fillRect(0, 0, 112, 80);
  if (trail) { const fake = { x: 80, y: 40, a: 0, trailPts: [] }; for (let i = 0; i < 18; i++) fake.trailPts.push({ x: 4 + i * 4, y: 40 + Math.sin(i * 0.5) * 6, t: i * 0.05, b: false }); drawTrail(c, fake, trail, 0.9, true); }
  c.drawImage(planeSprite(liv, col, 1, FRAMES[S.frame] ? S.frame : 'dart'), trail ? 40 : 6, -10, 100, 100); return cv;
}
function buildHangar() {
  const L = unlockedLiveries(S), T = unlockedTrails(S);
  const fg = $('frameGrid'); fg.innerHTML = '';
  for (const [id, f] of Object.entries(FRAMES)) {
    const b = document.createElement('button'); b.className = S.frame === id ? 'on' : '';
    const cv = document.createElement('canvas'); cv.width = 112; cv.height = 80; const c = cv.getContext('2d'); c.fillStyle = '#f3e6c8'; c.fillRect(0, 0, 112, 80); c.drawImage(planeSprite(S.livery, S.color, 1, id), 6, -10, 100, 100); b.appendChild(cv);
    const lab = document.createElement('span'); lab.textContent = f.name; b.appendChild(lab);
    const sm = document.createElement('small'); sm.textContent = f.sub; b.appendChild(sm);
    b.onclick = () => { S.frame = id; save(S); buildHangar(); }; fg.appendChild(b);
  }
  const cg = $('colorGrid'); cg.innerHTML = '';
  for (const col of COLORS) { const b = document.createElement('button'); b.style.background = col; b.className = S.color === col ? 'on' : ''; b.style.outline = S.color === col ? '3px solid #2b2a33' : ''; b.onclick = () => { S.color = col; save(S); buildHangar(); }; cg.appendChild(b); }
  const grid = (el, list, set, key, isTrail) => {
    el.innerHTML = '';
    for (const [id, v] of Object.entries(list)) {
      const b = document.createElement('button'), got = set.has(id); b.className = (S[key] === id ? 'on' : '') + (got ? '' : ' locked');
      b.appendChild(thumb(isTrail ? S.livery : id, S.color, isTrail ? id : null));
      const lab = document.createElement('span'); lab.textContent = v.name; b.appendChild(lab);
      if (!got) { const bd = badgeFor(isTrail ? 'trail' : 'livery', id); const sm = document.createElement('small'); sm.textContent = '🔒 ' + (bd ? bd.how : ''); b.appendChild(sm); }
      b.onclick = () => { if (!got) return toast('Locked', badgeFor(isTrail ? 'trail' : 'livery', id)?.how || ''); S[key] = id; save(S); buildHangar(); };
      el.appendChild(b);
    }
  };
  grid($('liveryGrid'), LIVERIES, L, 'livery', false); grid($('trailGrid'), TRAILS, T, 'trail', true);
  // preview
  const c = $('previewCv').getContext('2d'); c.clearRect(0, 0, 300, 140); c.fillStyle = '#f3e6c8'; c.fillRect(0, 0, 300, 140);
  const fake = { x: 200, y: 70, a: 0, trailPts: [] }; for (let i = 0; i < 26; i++) fake.trailPts.push({ x: 20 + i * 6.5, y: 70 + Math.sin(i * 0.35) * 14, t: i * 0.05, b: false }); drawTrail(c, fake, S.trail, 1.3, true);
  c.drawImage(planeSprite(S.livery, S.color, 1, FRAMES[S.frame] ? S.frame : 'dart'), 160, 20, 100, 100);
}
function buildBadges() {
  const el = $('badgeList'); el.innerHTML = '';
  for (const b of BADGES) { const d = document.createElement('div'); d.className = 'badge' + (S.badges[b.id] ? ' got' : ''); d.innerHTML = `<b>${b.name}</b>${b.how}<i>Unlocks ${b.livery ? 'livery: ' + LIVERIES[b.livery].name : 'contrail: ' + TRAILS[b.trail].name}</i>`; el.appendChild(d); }
  const st = S.stats; $('statLine').textContent = `${st.flights} flights · ${st.kills} kills · ${st.deaths} times shot down · best streak ${st.bestStreak} · ${st.wins} round wins`;
}
let toastTimer = 0;
function toast(t, sub) { const el = $('toast'); el.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2600); }

// ---------- game flow ----------
function start(daily, mission) {
  sfx.init();
  const D = daily ? dailyFor(todayKey()) : mission != null ? MISSIONS[mission] : null;
  world = new World({ mode: D ? D.mode : S.mode, diff: D ? D.diff : S.diff, sky: D ? D.sky : S.sky, weather: D ? D.weather : S.weather, map: D ? D.map || 'open' : S.map, aceStyle: D && D.aceStyle, namedAces: D ? D.namedAces : undefined, aceHunts: !!(D && D.aceHunts), aceSkill: D ? D.aceSkill : undefined, mix: D ? D.mix : undefined, calm: !!(D && D.calm), tutorial: !!(D && D.tutorial), dmgTaken: D ? D.dmgTaken : undefined, seed: D ? D.seed : undefined, name: S.name || 'You', livery: S.livery, trail: S.trail, color: S.color, frame: S.frame, startMissiles: mission != null ? MISSIONS[mission].missiles : 0 });
  me = world.player; R.setWorld(world); R.follow(me, 0, true);
  flight = { metAces: new Set(), peakRank: 99, newBadges: [], start: performance.now(), killedBy: null, deadAt: 0, daily: daily ? D : null, mission: mission ?? null, goal: D ? D.goal : null };
  S.stats.flights++; save(S);
  for (const id of ['menu', 'over', 'pause', 'hangar', 'badges', 'help', 'campaign']) $(id).classList.add('hidden');
  $('hud').classList.remove('hidden'); $('feed').innerHTML = ''; $('banner').innerHTML = ''; $('banner').classList.remove('show'); $('killMsg').innerHTML = '';
  $('teamBar').classList.toggle('hidden', !world.teamed); $('timer').classList.toggle('hidden', !world.teamed && mission == null);
  state = 'play'; acc = 0; last = performance.now(); document.body.classList.remove('results');
  if (mission != null) showTip(`✈ Mission ${mission + 1}: ${D.name}<br><small>${D.brief}</small><br><b>${D.goal.text}</b>`, 6000);
  else if (D) showTip(`★ Daily challenge: <b>${D.goal.text}</b>`, 5000);
  else if (!S.seenHelp) { showTip((isTouch ? 'Drag anywhere to steer. Guns fire on their own.' : 'Point the mouse to steer, click to shoot.') + '<br>Shoot a plane down and a <b>wingman</b> joins you. Contrails refill boost.', 7000); S.seenHelp = true; save(S); }
  else if (world.canyon) showTip('Canyon! Rock spires stop bullets and missiles, and clipping one hurts. Fly the gaps.' + (world.night ? '<br>Night too: the spires show as faint rims.' : ''), 4500);
  else if (world.night) showTip('Night! Enemies run dark. Firing or boosting lights you up for everyone, so pick your moment.', 4500);
  else if (world.storm) showTip('Storm! Gusts shove every plane, so lean into the arrow.<br>Lightning shows who is hiding in clouds.', 4500);
  else if (world.mode === 'blimp') showTip('Shoot the enemy blimp. Guard yours!', 3500);
  else if (world.mode === 'teams') showTip(`You fly for ${TEAM_NAMES[0]}. Most kills in ${MODES.teams.time / 60} minutes wins.`, 3500);
}
let tipTimer = 0;
function showTip(html, ms) { const el = $('tip'); el.innerHTML = html; el.classList.remove('hidden'); clearTimeout(tipTimer); tipTimer = setTimeout(() => el.classList.add('hidden'), ms); }
function pause() { if (state !== 'play') return; state = 'paused'; $('tip').classList.add('hidden'); $('pause').classList.remove('hidden'); }
function resume() { if (state !== 'paused') return; state = 'play'; $('pause').classList.add('hidden'); last = performance.now(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
// on a computer, a flight pauses when the window loses focus or the cursor leaves it (say, onto another monitor)
const hasMouse = matchMedia('(any-pointer: fine)').matches;
const pauseAway = () => { if (hasMouse) pause(); };
window.addEventListener('blur', pauseAway);
// the cursor leaving pauses only after a full second outside (brushing the window edge or tab bar doesn't), and never while steering by keyboard
let awayT = 0;
const stopAway = () => { window.clearTimeout(awayT); awayT = 0; };
const keySteer = () => ['a', 'd', 'arrowleft', 'arrowright'].some(k => ctl.keys.has(k));
document.documentElement.addEventListener('mouseleave', () => { stopAway(); if (hasMouse && !keySteer()) awayT = window.setTimeout(() => { awayT = 0; if (!keySteer()) pauseAway(); }, 1000); });
document.documentElement.addEventListener('mouseenter', (e) => { stopAway(); if (e.buttons === 0) ctl.fireHeld = ctl.boostHeld = false; });
window.addEventListener('mousemove', (e) => { if (awayT && e.clientX >= 0 && e.clientY >= 0 && e.clientX < innerWidth && e.clientY < innerHeight) stopAway(); });
window.addEventListener('blur', stopAway);
// full screen: a button on the menu and pause card where the browser allows it; leaving full screen pauses
const fsBtns = [...document.querySelectorAll('.fs-btn')];
const paintFs = () => { for (const b of fsBtns) { b.classList.toggle('hidden', !document.fullscreenEnabled); b.textContent = document.fullscreenElement ? '⛶ Leave full screen' : '⛶ Full screen'; } };
for (const b of fsBtns) b.addEventListener('click', () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); b.blur(); });
document.addEventListener('fullscreenchange', () => { paintFs(); if (!document.fullscreenElement) pause(); });
paintFs();

function saveBest() { const D = flight.daily, M = flight.mission, key = M != null ? 'mission:' + M : D ? 'daily:' + D.key : bestKey(), prev = S.best[key] || 0; if (me.score > prev) S.best[key] = me.score; return prev; }
function gameOver(kind) {
  state = 'over';
  const life = me.life, alive = (world.t - life.t0);
  S.stats.time += alive;
  const D = flight.daily, M = flight.mission, prev = saveBest(), sc = me.score;
  if (flight.goal && flight.goal.kind === 'win' && kind === 'round' && world.winner === me.team) goalDone();
  let title = kind === 'mission' ? 'Mission complete ✈' : 'Shot down', sub = kind === 'mission' ? 'goal done, flight over' : flight.killedBy ? `by ${flight.killedBy}${flight.rock ? ' (into the rocks)' : ''}` : flight.rock ? 'hit the rocks' : '';
  if (kind === 'round') {
    const w = world.winner, won = w === me.team;
    title = w < 0 ? 'Draw' : won ? 'Victory!' : 'Defeat';
    sub = world.mode === 'blimp' ? `Blimps: ${TEAM_NAMES[0]} ${pct(world.blimps[0])}% · ${TEAM_NAMES[1]} ${pct(world.blimps[1])}%` : `${TEAM_NAMES[0]} ${world.teamScore[0]} – ${world.teamScore[1]} ${TEAM_NAMES[1]}`;
    if (won) { S.stats.wins++; if (world.mode === 'teams') grant('team'); if (world.mode === 'blimp') { grant('blimp'); if (world.blimps[me.team].hp > world.blimps[me.team].maxHp / 2) grant('guard'); } }
  }
  save(S);
  $('overTitle').textContent = title; $('overSub').textContent = sub;
  const stat = (l, v) => `<div><b>${v}</b>${l}</div>`;
  const pk = flight.peakRank < 99 ? '#' + flight.peakRank : '—';
  $('overStats').innerHTML = stat('Score', me.score.toLocaleString()) + stat('Kills', world.teamed ? me.kills : life.kills) + stat('Best streak', world.teamed ? me.bestStreak : life.bestStreak) + stat(kind === 'round' ? 'Peak rank' : 'Time aloft', kind === 'round' ? pk : fmtT(alive)) + (kind !== 'round' ? stat('Peak rank', pk) + stat(sc > prev ? 'New best!' : 'Best here', (Math.max(sc, prev)).toLocaleString()) : stat('Best here', Math.max(sc, prev).toLocaleString()));
  const dd = D && S.daily[D.key];
  const mm = M != null ? `<div>✈ Mission ${M + 1}: ${flight.goal.text} — ${S.campaign[M] ? 'complete!' + (M + 1 < MISSIONS.length ? ` Next: ${MISSIONS[M + 1].name}` : ' Campaign finished ★') : '<b class="miss">not met this time. Fly again to retry.</b>'}</div>` : '';
  $('again').textContent = M != null && S.campaign[M] && M + 1 < MISSIONS.length ? 'Next mission ▸' : 'Fly again';
  $('overBadges').innerHTML = mm + (D ? `<div>★ Daily: ${D.goal.text} — ${dd && dd.done ? 'done!' : 'not yet'}${dailyStreak(S.daily) ? ` · 🔥 ${dailyStreak(S.daily)}-day streak` : ''}</div>` : '') + ( flight.newBadges.length ? 'New: ' + flight.newBadges.map(b => '★ ' + b.name).join(' · ') + '<br><small>Equip unlocks in the Hangar</small>' : '');
  $('over').classList.remove('hidden'); document.body.classList.add('results');
}
const pct = b => Math.round(b.hp / b.maxHp * 100);
const fmtT = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

function grant(id) {
  if (S.badges[id]) return; S.badges[id] = Date.now(); save(S);
  const b = BADGES.find(x => x.id === id); if (flight) flight.newBadges.push(b);
  toast('★ ' + b.name, 'Unlocked ' + (b.livery ? 'livery: ' + LIVERIES[b.livery].name : 'contrail: ' + TRAILS[b.trail].name)); sfx.badge();
}
function goalDone() { if (flight.mission != null) missionDone(); else dailyDone(); }
function missionDone() { const i = flight.mission; if (S.campaign[i]) return; S.campaign[i] = Date.now(); save(S);
  const show = () => banner('MISSION COMPLETE ✈', i + 1 < MISSIONS.length ? `Next: ${MISSIONS[i + 1].name}` : 'Campaign finished!'), wait = 1500 - (performance.now() - (flight.namedT || -9e9));
  if (wait > 0) setTimeout(show, wait); else show(); // let NAMED ACE DOWN have its moment first
  if (!world.teamed && state === 'play') flight.finishAt = performance.now() + Math.max(0, wait) + 2200; if (MISSIONS.every((m, k) => S.campaign[k])) grant('campaign'); } // free-for-all goes on forever: land the mission
function goalMet(g, l) { return (g.kind === 'score' && me.score >= g.n) || (g.kind === 'kills' && l.kills >= g.n) || (g.kind === 'streak' && me.streak >= g.n) || (g.kind === 'draft' && l.draftT >= g.n) || (g.kind === 'missile' && l.missileKills >= g.n) || (g.kind === 'namedkill' && !!l.namedKill) || (g.kind === 'acekill' && (l.aceKill || l.namedKill || (world.aceId === me.id && me.score > 0))); }
function buildCampaign() {
  const el = $('missionList'); el.innerHTML = '';
  MISSIONS.forEach((m, i) => {
    const open = missionOpen(S, i), done = !!S.campaign[i], b = document.createElement('button'); b.className = 'mission' + (done ? ' done' : '') + (open ? '' : ' locked');
    b.innerHTML = `<b>${i + 1}. ${m.name} ${done ? '✓' : open ? '' : '🔒'}</b><span>${m.goal.text}</span><small>${MODES[m.mode].short} · ${DIFFS[m.diff].name} · ${SKIES[m.sky].name}${extras(m)}</small>`;
    b.onclick = () => { if (!open) return toast('Locked', `Finish ${MISSIONS[i - 1].name} first`); start(false, i); };
    el.appendChild(b);
  });
  const nx = el.children[MISSIONS.findIndex((m, i) => !S.campaign[i])]; if (nx) requestAnimationFrame(() => nx.scrollIntoView({ block: 'center' })); // long list: show the next mission
}
function dailyDone() { const D = flight.daily; if (!D) return; const d = S.daily[D.key] || (S.daily[D.key] = {}); if (d.done) return; d.done = true; S.dailyBest = Math.max(S.dailyBest || 0, dailyStreak(S.daily)); save(S); const st = dailyStreak(S.daily); banner('DAILY COMPLETE ★', st > 1 ? `🔥 ${st}-day streak` : D.goal.text); grant('daily'); if (st >= 3) grant('streak3'); }
function checkBadges() {
  if (!me || !me.life) return; const l = me.life;
  if (l.kills >= 1) grant('first'); if (me.streak >= 2) grant('double'); if (me.streak >= 3) grant('hat'); if (me.streak >= 5) grant('five'); if (me.streak >= 10) grant('ten');
  if (world.aceId === me.id && me.score > 0) { grant('ace'); if (world.diff === 'hard') grant('hardace'); }
  if (l.aceKill) grant('acedown'); if (l.missileKills) grant('fox'); if (l.flareSaves) grant('flare');
  if (l.draftT >= 10) grant('draft'); if (l.cloudT >= 30) grant('cloud'); if (me.score >= 2000) grant('score2k');
  if (world.storm && l.kills >= 3) grant('storm'); if (l.boltKill) grant('boltkill'); if (world.night && l.kills >= 3) grant('owl');
  if (flight && flight.goal && goalMet(flight.goal, l)) { if (flight.mission != null ? !S.campaign[flight.mission] : !(S.daily[flight.daily.key] && S.daily[flight.daily.key].done)) goalDone(); }
  if (l.namedKill) grant('named'); if (world.canyon && (l.canyonKills || 0) >= 3) grant('canyon');
  if (l.coolKills >= 5) grant('cool'); if (S.stats.kills >= 50) grant('vet'); if (l.pickups >= 15) grant('collect'); if (l.lowHpKill) grant('clutch');
}

// ---------- input ----------
const cv = $('game');
cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('pointerdown', e => {
  sfx.init();
  if (e.pointerType === 'mouse') { if (e.button === 0) ctl.fireHeld = true; if (e.button === 2) ctl.boostHeld = true; ctl.mouse = { x: e.clientX, y: e.clientY }; ctl.mouseActive = true; return; }
  if (ctl.stick) return;
  ctl.stick = { id: e.pointerId, x: e.clientX, y: e.clientY }; const st = $('stick'); st.style.left = e.clientX + 'px'; st.style.top = e.clientY + 'px'; st.classList.remove('hidden'); $('knob').style.transform = '';
});
window.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') {
    if (!ctl.stick && (!ctl.mouse || e.clientX !== ctl.mouse.x || e.clientY !== ctl.mouse.y)) ctl.stickHeading = null; // the mouse really moved: it steers again after a touch
    ctl.mouse = { x: e.clientX, y: e.clientY }; ctl.mouseActive = true; return;
  }
  if (!ctl.stick || e.pointerId !== ctl.stick.id) return;
  let dx = e.clientX - ctl.stick.x, dy = e.clientY - ctl.stick.y; const d = Math.hypot(dx, dy);
  if (d > 12) ctl.stickHeading = Math.atan2(dy, dx);
  if (d > 50) { ctl.stick.x += dx * (1 - 50 / d); ctl.stick.y += dy * (1 - 50 / d); dx *= 50 / d; dy *= 50 / d; const st = $('stick'); st.style.left = ctl.stick.x + 'px'; st.style.top = ctl.stick.y + 'px'; }
  $('knob').style.transform = `translate(${dx}px,${dy}px)`;
});
const endStick = e => { if (e.pointerType === 'mouse') { if (e.button === 0) ctl.fireHeld = false; if (e.button === 2) ctl.boostHeld = false; return; } if (ctl.stick && e.pointerId === ctl.stick.id) { ctl.stick = null; $('stick').classList.add('hidden'); } };
window.addEventListener('pointerup', endStick); window.addEventListener('pointercancel', endStick);
function pad(id, down, up) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); sfx.init(); b.classList.add('on'); down(); }); const u = e => { b.classList.remove('on'); up && up(); }; b.addEventListener('pointerup', u); b.addEventListener('pointerleave', u); b.addEventListener('pointercancel', u); }
pad('btnBoost', () => ctl.padBoost = true, () => ctl.padBoost = false);
pad('btnFire', () => ctl.padFire = true, () => ctl.padFire = false);
// a missile without a lock flies straight and is usually wasted: the first press only warns, a second press within 2 s fires anyway
let noLockAt = -9; function tryMissile() { if (!me || !me.alive) return; const now = performance.now() / 1000; if (me.missiles > 0 && !me.locked && now - noLockAt > 2) { noLockAt = now; R.floater(me.x, me.y - 44, me.lockOn ? 'LOCKING… press again to fire now' : 'NO LOCK · press again to fire straight', '#2b2a33'); return; } noLockAt = -9; me.ctl.missile = true; }
pad('btnMissile', tryMissile);
pad('btnFlare', () => { if (me) me.ctl.flare = true; });
window.addEventListener('keydown', e => {
  if (e.target === $('name')) { if (e.key === 'Enter') start(); return; }
  const k = e.key.toLowerCase(); ctl.keys.add(k);
  if (['arrowleft', 'arrowright', 'a', 'd'].includes(k)) ctl.mouseActive = false;
  if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
  if (k === 'e' && !e.repeat) tryMissile();
  if ((k === 'f' || k === 'q') && me) me.ctl.flare = true;
  if (k === 'escape' && closeTopPanel()) return;
  if (k === 'p' || k === 'escape') { if (state === 'play') pause(); else if (state === 'paused') resume(); }
  if (k === 'm') toggleMute();
  if (k === 'enter' && (state === 'over' || state === 'menu') && $('hangar').classList.contains('hidden')) {
    if (state === 'menu') start();
    else if (!e.target.closest('#over button')) { e.preventDefault(); $('again').click(); } // same flight the button offers; a focused button already clicks itself
  }
  sfx.init();
});
window.addEventListener('keyup', e => ctl.keys.delete(e.key.toLowerCase()));
window.addEventListener('blur', () => { ctl.keys.clear(); ctl.fireHeld = ctl.boostHeld = false; });
window.addEventListener('resize', () => R.resize());

function autoAim(p) {
  for (const q of world.planes) {
    if (!q.alive || !world.enemies(p, q) || q.inCloud || q.invuln > 0) continue;
    const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d > 640) continue;
    const tt = d / (P.bulletSpd + p.spd * 0.6), ax = q.x + q.vx * tt, ay = q.y + q.vy * tt;
    if (Math.abs(angDiff(Math.atan2(ay - p.y, ax - p.x), p.a)) < 0.07 + 16 / Math.max(d, 50)) return true;
  }
  for (const b of world.blimps) if (b.alive && b.team !== p.team) { const d = Math.hypot(b.x - p.x, b.y - p.y); if (d < 600 && Math.abs(angDiff(Math.atan2(b.y - p.y, b.x - p.x), p.a)) < 0.3) return true; }
  return false;
}
function applyInput() {
  if (!me || !me.alive) return; const c = me.ctl, K = ctl.keys;
  const left = K.has('a') || K.has('arrowleft'), right = K.has('d') || K.has('arrowright');
  c.turn = 0; c.heading = null;
  if (left || right) c.turn = (right ? 1 : 0) - (left ? 1 : 0);
  else if (ctl.stickHeading != null && (ctl.stick || isTouch)) c.heading = ctl.stickHeading;
  else if (ctl.mouseActive && ctl.mouse) {
    const sx = (me.x - R.cam.x) * R.cam.z + R.w / 2, sy = (me.y - R.cam.y) * R.cam.z + R.h / 2, dx = ctl.mouse.x - sx, dy = ctl.mouse.y - sy;
    if (Math.hypot(dx, dy) > 18) c.heading = Math.atan2(dy, dx);
  }
  c.boost = ctl.boostHeld || ctl.padBoost || K.has('w') || K.has('arrowup') || K.has('shift');
  c.brake = K.has('s') || K.has('arrowdown');
  const auto = S.autofire === 'on' || (S.autofire === 'touch' && isTouch);
  c.fire = ctl.fireHeld || ctl.padFire || K.has(' ') || (auto && autoAim(me));
}

// ---------- events -> feedback ----------
const STREAK_NAMES = { 2: 'DOUBLE!', 3: 'TRIPLE!', 4: 'QUAD!', 5: 'FIVE ALARM!', 6: 'RAMPAGE!', 8: 'UNSTOPPABLE!', 10: 'UNTOUCHABLE!' };
let bannerTimer = 0, killTimer = 0; const buzzT = {};
function buzz(ms, key) { if (!S.haptics || !navigator.vibrate || !isTouch) return; const t = performance.now(); if (buzzT[key] && t - buzzT[key] < 250) return; buzzT[key] = t; try { navigator.vibrate(ms); } catch { } }
function killMsg(t, sub) { const el = $('killMsg'); el.innerHTML = t + `<small>${sub}</small>`; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show'); clearTimeout(killTimer); killTimer = setTimeout(() => el.classList.remove('show'), 1400); }
function banner(t, sub) { const el = $('banner'); el.innerHTML = t + (sub ? `<small>${sub}</small>` : ''); el.classList.add('show'); clearTimeout(bannerTimer); bannerTimer = setTimeout(() => el.classList.remove('show'), 1500); }
function feed(html, mine) { const el = $('feed'), d = document.createElement('div'); d.innerHTML = html; if (mine) d.className = 'mine'; el.prepend(d); while (el.children.length > (isTouch ? 3 : 5)) el.lastChild.remove(); setTimeout(() => d.remove(), 5000); }
const esc = s => String(s).replace(/[&<>]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch]);
const near = (x, y, r = 700) => Math.hypot(x - R.cam.x, y - R.cam.y) < r / R.cam.z;
function handleEvents() {
  for (const e of world.events) {
    switch (e.type) {
      case 'shot': if (e.p === me) sfx.gun(); break;
      case 'hit':
        if (e.p === me) { sfx.hurt(); R.shake = Math.min(1, R.shake + (e.kind === 'missile' ? 0.8 : 0.15)); buzz(e.kind === 'missile' ? 60 : 12, 'hurt');
          if (e.src) { const a = Math.atan2(e.src.y - me.y, e.src.x - me.x), old = R.dmgDirs.find(d => Math.abs(angDiff(d.a, a)) < 0.4); if (old) { old.t = old.max; old.a = a; } else R.dmgDirs.push({ a, t: 0.9, max: 0.9 }); } }
        else if (e.src === me) { sfx.hit(); R.burst(e.p.x, e.p.y, 3, ['#fff', '#ffd166'], 120, 0.3); const old = R.marks.find(m => m.p === e.p && !m.kill); if (old) old.t = old.max; else R.marks.push({ p: e.p, t: 0.3, max: 0.3 }); }
        break;
      case 'explode':
        if (e.big) R.burst(e.x, e.y, 60, ['#e4572e', '#ffd166', '#2b2a33', '#fbfaf5'], 400, 1.6);
        else if (e.small) R.burst(e.x, e.y, 8, ['#ffd166', '#e4572e'], 160, 0.5, 'fire');
        else { R.burst(e.x, e.y, 18, [e.p.color, '#2b2a33', '#fbfaf5'], 260, 1.1); R.burst(e.x, e.y, 8, ['#ffd166', '#f4a261', '#e4572e'], 140, 0.6, 'fire'); R.burst(e.x, e.y, 6, ['#8a8794'], 60, 1.2, 'smoke'); }
        if (near(e.x, e.y)) { sfx.boom(e.big); R.shake = Math.min(1, R.shake + (e.small ? 0.1 : 0.35)); }
        break;
      case 'kill': {
        const k = e.killer, v = e.victim, icon = e.kind === 'missile' ? '➶' : '✕';
        const nm = p => `<span style="color:${world.teamed ? TEAM_COLORS[p.team] : 'inherit'}">${esc(p === me ? 'You' : p.name)}</span>`;
        if (k) feed(`${nm(k)} ${e.kind === 'rock' ? '⛰' : icon} ${nm(v)}${e.wasAce ? ' ★' : ''}${e.named ? ' ✦' : ''}`, k === me || v === me); else feed(`${nm(v)} ${e.kind === 'rock' ? 'hit the rocks' : 'went down'}`, v === me);
        if (k === me) { R.marks = R.marks.filter(m => m.p !== v); R.marks.push({ x: v.x, y: v.y, t: 0.6, max: 0.6, kill: true }); killMsg(`SHOT DOWN ${esc(v.name)}`, '+' + e.pts + (e.kind === 'missile' ? ' · missile' : '') + (flight.wingNews ? `<b class="wing">${flight.wingNews}</b>` : '')); flight.wingNews = ''; buzz(35, 'kill'); R.floater(v.x, v.y - 20, '+' + e.pts, '#e4572e'); S.stats.kills++; if (e.kind === 'missile') S.stats.missiles++; S.stats.bestStreak = Math.max(S.stats.bestStreak, me.streak); save(S); if (e.named) { flight.namedT = performance.now(); banner('NAMED ACE DOWN ✦', `${esc(e.named.name)} · +200`); } else if (e.wasAce) banner('ACE DOWN!', '+150'); }
        if (v === me) { flight.rock = e.kind === 'rock'; flight.killedBy = k ? k.name : null; flight.killer = k && k !== me ? k : null; buzz(120, 'dead'); S.stats.deaths++; save(S); if (world.teamed) { $('respawn').classList.remove('hidden'); } }
        break;
      }
      case 'namedAce': feed(`✦ Named ace aloft: <b>${esc(e.p.name)}</b>, ${e.p.ace.sub}`); break;
      case 'rock': if (near(e.x, e.y)) R.burst(e.x, e.y, 6, ['#c98c5c', '#e7c497', '#8a5a3a'], 90, 0.6, 'smoke'); if (e.p === me) { R.shake = Math.min(1, R.shake + 0.6); R.floater(me.x, me.y - 40, me.invuln > 0 ? 'ROCKS!' : 'ROCKS! −30', '#a8321c'); R.dmgDirs.push({ a: Math.atan2(e.y - me.y, e.x - me.x), t: 1.1, max: 1.1 }); buzz(50, 'rock'); } break;
      case 'chip': if (near(e.x, e.y, 520) && R.parts.length < 500) R.burst(e.x, e.y, 2, ['#c98c5c', '#e7c497'], 70, 0.35); break;
      case 'assist': if (e.p === me) R.floater(me.x, me.y - 40, '+40 assist', '#2a9d8f'); break;
      case 'wingJoin': if (e.p === me) { sfx.wing(); $('tip').classList.add('hidden'); // the tip would sit right on top of the newcomer
        flight.wingNews = e.n === 1 ? 'A wingman joins you' : 'Another wingman joins you'; } break; // the kill that earned it comes next, and says so
      case 'wingLost': if (e.p === me) R.floater(e.x, e.y - 14, 'WINGMAN DOWN', '#a8321c'); break;
      case 'wingHit': R.burst(e.x, e.y, 2, ['#fbfaf5', '#2b2a33'], 80, 0.3); break;
      case 'streak': if (e.p === me) { const n = e.n; banner(STREAK_NAMES[n] || (n >= 10 ? n + ' STREAK!' : STREAK_NAMES[Math.max(...Object.keys(STREAK_NAMES).map(Number).filter(x => x <= n))]), `×${(1 + 0.25 * Math.min(n - 1, 8)).toFixed(2)} score`); sfx.streak(n); } else if (e.n === 5 || e.n === 10) feed(`${esc(e.p.name)} is on a ${e.n}-streak!`); break;
      case 'ace': if (e.p === me) { if (performance.now() - (flight.namedT || 0) < 1600) feed('★ You are the ace now: everyone is hunting you', true); else banner('YOU ARE THE ACE ★', 'everyone is hunting you'); } else if (world.t > 5) feed(`★ ${esc(e.p.name)} is the new ace`); break;
      case 'flare': if (e.p === me) { sfx.flare(); if (e.saved) R.floater(me.x, me.y - 36, 'SHAKEN!', '#2a9d8f'); } break;
      case 'missile': if (e.p === me || near(e.p.x, e.p.y, 500)) sfx.missile(); break;
      case 'pickup': if (e.p === me) { sfx.pickup(); R.floater(e.x, e.y - 20, { missile: '+2 MISSILES', flare: '+2 FLARES', repair: 'REPAIRED', star: '+25 · BOOST FULL' }[e.kind], '#2b2a33'); } break;
      case 'overheat': if (e.p === me) sfx.overheat(); break;
      case 'playerDead': flight.deadAt = performance.now(); if (flight.killer) { $('respawn').textContent = `Shot down by ${flight.killer.name}`; $('respawn').classList.remove('hidden'); } break;
      case 'blimpDown': banner(e.b.team === me.team ? 'OUR BLIMP IS DOWN' : 'ENEMY BLIMP DOWN!'); break;
      case 'gustWarn': { const el = $('gust'); el.querySelector('i').style.transform = `rotate(${e.a}rad)`; el.classList.remove('hidden'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.add('hidden'), 3200); sfx.gust(); break; }
      case 'lightning': sfx.thunder(); buzz(25, 'bolt'); break;
      case 'roundEnd': flight.roundEndAt = performance.now(); break;
    }
  }
  world.events.length = 0;
}

// ---------- HUD ----------
function hud() {
  const board = world.leaderboard(); const rank = board.indexOf(me) + 1;
  if ((me.alive || world.teamed) && me.score > 0) flight.peakRank = Math.min(flight.peakRank, rank || 99);
  $('score').textContent = me.score.toLocaleString(); $('rank').textContent = `#${rank} of ${board.length}`;
  { const n = me.wings.length, el = $('wings'), key = n + '/' + (me.life ? me.life.kills : 0); if (el.dataset.k !== key) { el.dataset.k = key; const left = n < 3 && me.life ? world.nextWing(me) - me.life.kills : 0; el.innerHTML = [0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}"></i>`).join('') + (left ? `<small>next in ${left} ${left === 1 ? 'kill' : 'kills'}</small>` : ''); } }
  $('streak').textContent = me.streak >= 2 ? `${me.streak} streak ×${(1 + 0.25 * Math.min(me.streak - 1, 8)).toFixed(2)}` : '';
  const rows = isTouch || R.w < 600 ? 5 : 8; let html = '';
  const row = (p, i) => `<li class="${p === me ? 'me' : ''} ${world.aceId === p.id ? 'ace' : ''}"><span class="${world.teamed ? 't' + p.team : ''}">${i + 1}. ${esc((p === me ? (S.name || 'You') : p.name).slice(0, 11))}</span><b>${p.score}</b></li>`;
  board.slice(0, rows).forEach((p, i) => html += row(p, i)); if (rank > rows) html += row(me, rank - 1);
  $('board').innerHTML = html;
  setBar('hpBar', me.hp / me.maxHp); $('hpBar').classList.toggle('low', me.hp < 35);
  setBar('enBar', me.energy / 100); $('enBar').classList.toggle('draft', me.drafting);
  setBar('heatBar', 1 - me.heat); $('heatBar').classList.toggle('hot', me.overheated);
  $('heatBar').querySelector('span').textContent = me.overheated ? 'OVERHEAT' : 'GUNS';
  $('missN').textContent = me.missiles; $('flareN').textContent = me.flares; $('deskAmmo').innerHTML = `<b class="${me.missiles ? (me.locked ? 'lockd' : 'has') : ''}">Missiles ${me.missiles}</b> · Flares ${me.flares} │ `;
  if (flight.mission != null && !world.teamed) { const g = flight.goal, l = me.life; $('timer').textContent = g.kind === 'draft' ? `Slipstream ${Math.min(g.n, l.draftT).toFixed(1)} / ${g.n} s${me.drafting ? ' ⟫' : ''}` : g.kind === 'kills' ? `Kills ${Math.min(g.n, l.kills)} / ${g.n}` : g.kind === 'streak' ? `Streak ${Math.min(g.n, me.streak)} / ${g.n}` : g.kind === 'missile' ? `Missile kills ${Math.min(g.n, l.missileKills)} / ${g.n}` : g.kind === 'namedkill' ? 'Goal: a named ace ✦' : g.kind === 'acekill' ? 'Goal: the ace ★ or ✦' : 'Goal: ' + g.text; $('timer').classList.toggle('draft', g.kind === 'draft' && me.drafting); }
  $('btnMissile').classList.toggle('dim', me.missiles === 0); $('btnMissile').classList.toggle('ready', me.locked && me.missiles > 0);
  $('btnFlare').classList.toggle('dim', me.flares === 0 || me.flareCd > 0);
  const auto = S.autofire === 'on' || (S.autofire === 'touch' && isTouch); $('btnFire').textContent = auto ? 'GUNS·A' : 'GUNS';
  if (world.teamed) {
    if (world.mode === 'blimp') $('teamBar').innerHTML = `<span style="color:${TEAM_COLORS[0]}">▬ ${pct(world.blimps[0])}%</span> <span class="tn">&nbsp;blimps&nbsp;</span> <span style="color:${TEAM_COLORS[1]}">${pct(world.blimps[1])}% ▬</span>`;
    else $('teamBar').innerHTML = `<span style="color:${TEAM_COLORS[0]}"><span class="tn">${TEAM_NAMES[0]} </span>${world.teamScore[0]}</span> – <span style="color:${TEAM_COLORS[1]}">${world.teamScore[1]}<span class="tn"> ${TEAM_NAMES[1]}</span></span>`;
    $('timer').textContent = fmtT(world.timeLeft);
  }
  if (!me.alive && world.teamed && !world.over) { $('respawn').textContent = (flight.killer ? `Shot down by ${flight.killer.name} · ` : '') + `back in ${Math.ceil(me.respawnT)}…`; $('respawn').classList.remove('hidden'); } else if (world.teamed || me.alive) $('respawn').classList.add('hidden');
  if (me.alive) flight.killer = null;
  if (me.alive) for (const p of world.planes) if (p.ace && p.alive && !flight.metAces.has(p.id) && Math.hypot(p.x - me.x, p.y - me.y) < 650 && world.seen(p, Math.hypot(p.x - me.x, p.y - me.y), me)) { flight.metAces.add(p.id); banner(`✦ ${esc(p.name.toUpperCase())}`, p.ace.sub); }
  const lf = me.missiles > 0 && me.lockOn ? Math.min(1, me.lockT / P.lockTime) : 0; $('btnMissile').style.setProperty('--lock', (lf * 360) + 'deg');
  if (me.alive && !me.ctl._wasAlive) $('respawn').classList.add('hidden');
}
function setBar(id, f) { $(id).querySelector('i').style.width = Math.max(0, Math.min(1, f)) * 100 + '%'; }

// ---------- loop ----------
const DT = 1 / 60;
let lockWas = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (state === 'play' || state === 'over' || state === 'menu') {
    acc += dt; let n = 0;
    while (acc >= DT && n < 4) { if (state === 'play') applyInput(); world.step(DT); acc -= DT; n++; if (state === 'play') handleEvents(); else world.events.length = 0; }
    if (n === 4) acc = 0;
    R.update(dt);
  }
  if (state === 'play') {
    if (me.alive) R.follow(me, dt);
    hudT -= dt; if (hudT <= 0) { hudT = 0.1; hud(); }
    badgeT -= dt; if (badgeT <= 0) { badgeT = 0.5; checkBadges(); }
    const warned = me.alive && world.missiles.some(m => m.target === me);
    $('warn').classList.toggle('hidden', !warned); if (warned) sfx.warn();
    $('edgeWarn').classList.toggle('hidden', !(me.alive && me.outside));
    if (me.alive && me.lockOn && me.missiles > 0) { if (me.locked && lockWas !== 2) { sfx.locked(); lockWas = 2; } else if (!me.locked) { if (lockWas !== 1) sfx.lock(); lockWas = 1; } } else lockWas = 0;
    if (!me.alive && flight.killer && flight.killer.alive) R.follow(flight.killer, dt); // kill cam
    R.aimHeading = me.alive && ctl.stick ? ctl.stickHeading : null;
    if (flight.deadAt && performance.now() - flight.deadAt > (flight.killer ? 2100 : 1400)) { flight.deadAt = 0; $('respawn').classList.add('hidden'); gameOver('dead'); }
    if (flight.finishAt && performance.now() > flight.finishAt && me.alive) { flight.finishAt = 0; checkBadges(); gameOver('mission'); }
    if (flight.roundEndAt && performance.now() - flight.roundEndAt > 1600) { flight.roundEndAt = 0; checkBadges(); gameOver('round'); }
  } else if (state === 'menu' && world) {
    const p = world.planes.find(q => q.alive && q.id === world.aceId) || world.planes.find(q => q.alive); if (p) R.follow(p, dt);
  }
  if (world) { R.draw(world, me, { edge: me && me.alive && me.outside }); if (state !== 'menu') R.drawMini(world, me); }
  requestAnimationFrame(frame);
}
showMenu();
requestAnimationFrame(frame);

// test hook
window.__dog = { get world() { return world; }, get me() { return me; }, get state() { return state; }, S, R, start, grant, pause, resume };
