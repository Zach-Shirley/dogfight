// Saves, achievements and unlocks. Storage key prefix "dogfight." so the game works under /play/dogfight/.
const KEY = 'dogfight.save';
export const DEFAULTS = { v: 1, name: '', mode: 'ffa', diff: 'normal', sky: 'busy', livery: 'classic', trail: 'classic', color: '#e4572e', frame: 'dart', muted: false, weather: 'clear', map: 'open', autofire: 'touch', haptics: true, hand: 'right', best: {}, badges: {}, daily: {}, campaign: {}, stats: { kills: 0, deaths: 0, flights: 0, wins: 0, missiles: 0, time: 0, bestStreak: 0 }, seenHelp: false };
export function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { s = null; }
  const d = structuredClone(DEFAULTS); if (!s || typeof s !== 'object') return d;
  const out = Object.assign(d, s); out.stats = Object.assign(structuredClone(DEFAULTS.stats), s.stats || {}); out.best = s.best || {}; out.badges = s.badges || {}; out.daily = s.daily || {}; out.campaign = s.campaign || {};
  return out;
}
export function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* storage full or blocked */ } }

// id, name, how, reward {livery|trail}
export const BADGES = [
  { id: 'first', name: 'First Blood', how: 'Shoot down a plane', livery: 'stripes' },
  { id: 'double', name: 'Double Tap', how: 'Get a 2-kill streak', trail: 'puff' },
  { id: 'hat', name: 'Hat Trick', how: 'Get a 3-kill streak', livery: 'checker' },
  { id: 'five', name: 'Five Alarm', how: 'Get a 5-kill streak', trail: 'flame' },
  { id: 'ten', name: 'Untouchable', how: 'Get a 10-kill streak', livery: 'sunburst' },
  { id: 'ace', name: 'Top of the Board', how: 'Become the ace (lead the board)', livery: 'gold' },
  { id: 'acedown', name: 'Ace Down', how: 'Shoot down the ace', trail: 'confetti' },
  { id: 'fox', name: 'Fox Two', how: 'Score a missile kill', livery: 'shark' },
  { id: 'flare', name: 'Hot Potato', how: 'Shake a missile with a flare', trail: 'sparkle' },
  { id: 'draft', name: 'Slipstreamer', how: 'Ride contrails for 10 s in one flight', trail: 'ribbon' },
  { id: 'cloud', name: 'Cloud Walker', how: 'Hide in clouds for 30 s in one flight', livery: 'storm' },
  { id: 'score2k', name: 'High Flyer', how: 'Score 2,000 in one flight', livery: 'polka' },
  { id: 'team', name: 'Team Player', how: 'Win a Teams round', livery: 'navy' },
  { id: 'blimp', name: 'Blimp Buster', how: 'Win Protect the Blimp', trail: 'rainbow' },
  { id: 'guard', name: 'Guardian', how: 'Win Blimp with your blimp above half health', livery: 'zeppelin' },
  { id: 'cool', name: 'Cool Hands', how: '5 kills in one flight without overheating', trail: 'ink' },
  { id: 'hardace', name: 'Storm Ace', how: 'Become the ace on Hard', livery: 'midnight' },
  { id: 'vet', name: 'Veteran', how: '50 total kills', trail: 'hearts' },
  { id: 'collect', name: 'Collector', how: 'Grab 15 pickups in one flight', livery: 'mint' },
  { id: 'clutch', name: 'Clutch', how: 'Get a kill below 20% health', trail: 'bolt' },
  { id: 'storm', name: 'Storm Chaser', how: '3 kills in one Storm flight', livery: 'thunder' },
  { id: 'boltkill', name: 'Bolt From the Blue', how: 'Shoot someone down within 3 s of lightning', trail: 'rain' },
  { id: 'daily', name: 'Daily Pilot', how: 'Complete a daily challenge', livery: 'medal' },
  { id: 'owl', name: 'Night Owl', how: '3 kills in one Night flight', livery: 'owl' },
  { id: 'streak3', name: 'Regular', how: 'Complete dailies 3 days in a row', trail: 'lantern' },
  { id: 'campaign', name: 'Wings Earned', how: 'Finish every campaign mission', livery: 'wings' },
  { id: 'named', name: 'Giant Killer', how: 'Shoot down a named ace ✦', livery: 'crest' },
  { id: 'canyon', name: 'Canyon Runner', how: '3 kills in one Canyon flight', trail: 'dust' },
];
export function unlockedLiveries(s) { const u = new Set(['classic']); for (const b of BADGES) if (s.badges[b.id] && b.livery) u.add(b.livery); return u; }
export function unlockedTrails(s) { const u = new Set(['classic']); for (const b of BADGES) if (s.badges[b.id] && b.trail) u.add(b.trail); return u; }
// Daily challenge: same sky, settings and goal for everyone on a local date.
export function todayKey(d = new Date()) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
export function dailyFor(key) {
  let h = 2166136261; for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0;
  let a = h; const R = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const pick = arr => arr[(R() * arr.length) | 0];
  const mode = pick(['ffa', 'ffa', 'ffa', 'teams', 'blimp']), diff = pick(['normal', 'normal', 'hard']), sky = pick(['light', 'busy', 'busy', 'swarm']), wr = R(), weather = wr < 0.4 ? 'storm' : wr >= 0.8 ? 'night' : 'clear';
  let goal;
  if (mode !== 'ffa') goal = { kind: 'win', n: 1, text: mode === 'blimp' ? 'Win the blimp battle' : 'Win the round' };
  else { const g = pick(['score', 'kills', 'streak']); goal = g === 'score' ? { kind: 'score', n: 800 + ((R() * 5) | 0) * 200 } : g === 'kills' ? { kind: 'kills', n: 4 + ((R() * 4) | 0) } : { kind: 'streak', n: 3 + ((R() * 2) | 0) };
    goal.text = { score: `Score ${goal.n.toLocaleString()} in one flight`, kills: `${goal.n} kills in one flight`, streak: `Get a ${goal.n}-kill streak` }[goal.kind]; }
  const map = R() < 0.25 ? 'canyon' : 'open'; // drawn last so older days keep their mode, sky and goal
  return { key, mode, diff, sky, weather, map, goal, seed: h };
}
// Daily streak: consecutive completed days ending today (or yesterday, so an unplayed today doesn't break it yet).
export function dailyStreak(daily, now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate()); if (!(daily[todayKey(d)] && daily[todayKey(d)].done)) d.setDate(d.getDate() - 1);
  let n = 0; while (daily[todayKey(d)] && daily[todayKey(d)].done && n < 3660) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
// Campaign: fixed missions, each unlocked by finishing the one before. Goals are met within one flight (or by winning the round).
export const MISSIONS = [
  { name: 'First Sortie', brief: 'A gentle training fight: rookies only, and they break off rather than sit on your tail. Your guns get a little aim help. Head-on passes and red missile pickups are your friends.', mix: [1, 0, 0], tutorial: true, mode: 'ffa', diff: 'easy', sky: 'light', weather: 'clear', seed: 1101, goal: { kind: 'kills', n: 1, text: 'Shoot down a plane' } },
  { name: 'Slipstream School', brief: 'Rookies only, and most are busy with each other. Sit right behind a plane, in its fresh white contrail. The goal pill glows while you ride.', mix: [1, 0, 0], calm: true, mode: 'ffa', diff: 'easy', sky: 'busy', weather: 'clear', seed: 1102, goal: { kind: 'draft', n: 8, text: 'Ride contrails for 8 s in one flight' } },
  { name: 'Fox Two', brief: 'You start with 4 missiles. Keep a plane in your nose until it locks, then fire.', missiles: 4, mix: [0.85, 0.15, 0], mode: 'ffa', diff: 'easy', sky: 'busy', weather: 'clear', seed: 1103, goal: { kind: 'missile', n: 1, text: 'Score a missile kill' } },
  { name: 'Weather Front', brief: 'Gusts shove everyone. Lean into the arrow. You start with 2 missiles.', missiles: 2, mix: [0.75, 0.25, 0], mode: 'ffa', diff: 'easy', sky: 'busy', weather: 'storm', seed: 1104, goal: { kind: 'kills', n: 1, text: 'Shoot down a plane in the storm' } },
  { name: 'Night Raid', brief: 'They run dark. Your guns give you away. You start with 2 missiles, and your plane is armoured for the raid.', missiles: 2, mix: [0.75, 0.25, 0], dmgTaken: 0.5, calm: true, mode: 'ffa', diff: 'easy', sky: 'busy', weather: 'night', seed: 1105, goal: { kind: 'streak', n: 2, text: 'Get a 2-kill streak' } },
  { name: 'Escort Duty', brief: 'Keep our blimp flying and pop theirs.', mode: 'blimp', diff: 'normal', sky: 'busy', weather: 'clear', seed: 1106, goal: { kind: 'win', n: 1, text: 'Win the blimp battle' } },
  { name: 'Ace Hunt', brief: 'The most crowded sky. Find the ace and take them down.', mode: 'ffa', diff: 'normal', sky: 'swarm', weather: 'clear', seed: 1107, goal: { kind: 'acekill', n: 1, text: 'Down the ace ★ or a named ace ✦, or become the ace' } },
  { name: 'Canyon Run', brief: 'Rock spires stop bullets, and a named ace ✦ is loose. Fly the gaps.', mode: 'ffa', diff: 'normal', sky: 'busy', weather: 'clear', map: 'canyon', seed: 1108, goal: { kind: 'kills', n: 2, text: 'Shoot down 2 planes among the spires' } },
  { name: "Hammerhead's Pass", brief: 'Hammerhead ✦ is coming for you, nose first, and never breaks off. Slip the head-on pass, then turn in behind. You start with 2 missiles.', mode: 'ffa', diff: 'easy', sky: 'light', weather: 'clear', map: 'canyon', aceStyle: 'hammer', namedAces: 1, aceHunts: true, missiles: 2, seed: 1109, goal: { kind: 'namedkill', n: 1, text: 'Shoot down Hammerhead ✦' } },
  { name: 'Moonlit Canyon', brief: 'Night among the spires. Only their rims show, your guns give you away, and a named ace ✦ prowls here too.', mode: 'ffa', diff: 'normal', sky: 'busy', weather: 'night', map: 'canyon', seed: 1110, goal: { kind: 'kills', n: 2, text: 'Shoot down 2 planes in one flight' } },
  { name: 'Canyon Convoy', brief: 'Both blimps hide among the rocks. Guard ours and break theirs.', mode: 'blimp', diff: 'normal', sky: 'busy', weather: 'clear', map: 'canyon', seed: 1111, goal: { kind: 'win', n: 1, text: 'Win the blimp battle' } },
  { name: "Rogues' Gallery", brief: 'Hard skies, two named aces ✦, and a storm over the canyon. Bring one of them down.', mode: 'ffa', diff: 'hard', sky: 'swarm', weather: 'storm', map: 'canyon', seed: 1112, goal: { kind: 'namedkill', n: 1, text: 'Shoot down a named ace ✦' } },
];
export function missionOpen(s, i) { return i === 0 || !!(s.campaign && s.campaign[i - 1]); }
export function badgeFor(kind, id) { return BADGES.find(b => b[kind] === id); }
