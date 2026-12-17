// Saves, achievements and unlocks. Storage key prefix "dogfight." so the game works under /play/dogfight/.
const KEY = 'dogfight.save';
export const DEFAULTS = { v: 1, name: '', mode: 'ffa', diff: 'normal', sky: 'busy', livery: 'classic', trail: 'classic', color: '#e4572e', muted: false, weather: 'clear', autofire: 'touch', haptics: true, hand: 'right', best: {}, badges: {}, stats: { kills: 0, deaths: 0, flights: 0, wins: 0, missiles: 0, time: 0, bestStreak: 0 }, seenHelp: false };
export function load() {
  let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { s = null; }
  const d = structuredClone(DEFAULTS); if (!s || typeof s !== 'object') return d;
  const out = Object.assign(d, s); out.stats = Object.assign(structuredClone(DEFAULTS.stats), s.stats || {}); out.best = s.best || {}; out.badges = s.badges || {};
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
];
export function unlockedLiveries(s) { const u = new Set(['classic']); for (const b of BADGES) if (s.badges[b.id] && b.livery) u.add(b.livery); return u; }
export function unlockedTrails(s) { const u = new Set(['classic']); for (const b of BADGES) if (s.badges[b.id] && b.trail) u.add(b.trail); return u; }
export function badgeFor(kind, id) { return BADGES.find(b => b[kind] === id); }
