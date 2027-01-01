// The islands' own ground can be dug up too. s.dug holds the spots, key -> 1. A block laid there later is an ordinary one in s.tiles.
// Some spots have to stay, because a story, a boss or something that grows back needs them. whyStays() says which, in a few words.
import * as R from './rules.js'; import * as S from './sim.js';
const { W } = R, key = (x, y) => y * W + x, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const AS = { turf: 'turf', rock: 'stone', sand: 'sand', reef: 'sand', moss: 'turf', marsh: 'turf', deck: 'plank' }; // what you get for it. The rest is rock of some kind
export const backOf = kind => AS[kind] || 'stone';
// Open sky where there used to be ground.
export const hole = (s, k) => !!s.dug?.[k] && !s.tiles[k];
// Whether what is under this spot belongs to the island: nobody laid it, and it is still there.
export const isOwn = (s, x, y) => !!S.MAP.land[key(x, y)] && !s.dug?.[key(x, y)] && !s.bridges?.[key(x, y)] && !!S.groundAt(s, x, y);
let kept = null; const keeps = () => {
  if (kept) return kept; kept = new Map(); const add = (l, r, why) => { for (const [x, y] of l) for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) if (!kept.has(key(x + a, y + b))) kept.set(key(x + a, y + b), why); };
  add([[Math.floor(R.SPAWN.x), Math.floor(R.SPAWN.y)]], 0, 'Home starts on this spot'); add(Object.values(S.SHRINE_AT), 1, 'The shrine stands on this ground'); add(Object.keys(S.HATCH).filter(m => m !== 'quarry').map(m => S.HATCH[m]), 1, 'The way into the mine is here'); add(Object.values(S.SPOTS), 0, 'Someone lives on this spot'); return kept; };
// Why this piece of an island has to stay, or null.
export function whyStays(s, x, y) {
  const k = key(x, y), id = S.isleAt(x, y), I = R.ISLANDS[id], n = S.MAP.nodes[k];
  if (id === 'beacon') return 'The beacon stands on this ground'; if (I?.boss) return 'The ground of an arena never breaks'; if (I?.floor) return 'Too deep down to dig'; if (I?.quiet) return 'This ground comes and goes by itself';
  if (keeps().has(k)) return keeps().get(k); { const q = S.hatchAt(s, 'quarry'); if (Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2) return 'The way into the mine is here'; } if (S.secretHere(s, x, y)) return 'Something is hidden in this ground'; if (S.chestHere(s, x, y)) return 'Open the chest first';
  if (n) return `${R.NODES[n].vein ? 'Ore' : 'Something'} grows back here`; if (s.nodes[k]?.gen) return 'Your stone generator is here'; return null;
}
// Would taking this one split the land around it in two? Works on islands nobody can walk to yet as well.
export function splits(s, x, y) {
  const gone = key(x, y), l = D4.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => S.tileAt(s, a, b)); if (l.length < 2) return false;
  const want = new Set(l.map(q => key(...q))), seen = new Set([key(...l[0])]), q = [l[0]]; want.delete(key(...l[0]));
  for (let i = 0; i < q.length && want.size; i++) for (const [a, b] of D4) { const c = q[i][0] + a, d = q[i][1] + b, k = key(c, d); if (k === gone || seen.has(k) || !S.tileAt(s, c, d)) continue; seen.add(k); want.delete(k); q.push([c, d]); }
  return want.size > 0;
}
// From a save. Runs before the blocks, because a block may lie where ground was.
export function clean(s, o) { for (const i in o.dug || {}) { const k = +i; if (Number.isInteger(k) && S.MAP.land[k] && !whyStays({ deep: o.deep, nodes: {}, gifts: s.gifts, secrets: o.secrets }, k % W, k / W | 0)) (s.dug ||= {})[k] = 1; } }
