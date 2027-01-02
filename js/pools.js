// Buckets and pools. s.pools holds the poured tiles, key -> 1. A poured tile stays the land it was underneath, but tileAt() calls it
// open air, like a lake, so nothing stands, grows or walks on it. sim.js passes in what it keeps to itself.
import * as We from './wellspring.js'; import { at as gulpAt } from './gulp.js'; import * as R from './rules.js'; import * as S from './sim.js';
const { W } = R, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => y * W + x;
export const ACTS = new Set(['pour', 'scoop']);
export const poured = (s, x, y) => !!s.pools?.[key(x, y)];
// How many poured tiles touch this one, counting itself.
export function sizeOf(s, x, y) {
  if (!poured(s, x, y)) return 0; const seen = new Set([key(x, y)]), q = [[x, y]];
  for (const [a, b] of q) for (const [c, d] of D4) { const k = key(a + c, b + d); if (s.pools[k] && !seen.has(k)) { seen.add(k); q.push([a + c, b + d]); } } return seen.size;
}
export const fishy = (s, x, y) => sizeOf(s, x, y) >= R.POOL.size;
export const tooSmall = (s, x, y) => { const n = sizeOf(s, Math.floor(x), Math.floor(y)); return n && n < R.POOL.size ? `Too small for fish. This pool has ${n} of ${R.POOL.size} tiles` : null; };
// Which region's fish and colours a poured tile has. The map never moves, so each spot is worked out once.
const places = new Map(), BARE = { tiles: {} };
export const regionAt = (x, y) => { const k = key(x, y); let r = places.get(k); if (!r) places.set(k, r = S.watersAt(BARE, x + .5, y + .5).region); return r; };
export const poolAt = (s, x, y) => s.pools?.[key(x, y)] ? regionAt(x, y) : null;
export const tintOf = r => (R.LAKES[r] || R.POND_TINTS[r]).tint;
// Is there poured water within n tiles? Garden beds ask.
export function near(s, x, y, n) { if (!s.pools) return false; for (const _ in s.pools) { for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (s.pools[key(x + a, y + b)] && Math.hypot(a, b) <= n) return true; return false; } return false; }
// Water a bucket can be filled from: a pool or a lake is taken away tile by tile, a spring never runs dry.
export const dried = (s, x, y) => !!s.dry?.[key(x, y)] && !S.groundAt(s, x, y) && !poured(s, x, y);
export const lakeNear = (s, x, y, n) => { for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) if (Math.abs(a) + Math.abs(b) <= n && S.lakeAt(s, x + a, y + b)) return true; return false; };
// Whether there is water on this tile or on one of the eight around it.
export const beside = (s, x, y) => { for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (poured(s, x + a, y + b) || S.lakeAt(s, x + a, y + b)) return true; return Object.values(s.machines).some(m => We.flows(m) && Math.abs(m.x - x) < 2 && Math.abs(m.y - y) < 2); };
// A tide wheel stops only when every lake tile beside it has been scooped out.
export const stranded = (s, m) => { if (!s.dry) return false; const l = D4.map(([a, b]) => key(m.x + a, m.y + b)).filter(k => S.LAKE[k]); return l.length > 0 && l.every(k => s.dry[k]); };
export const waterAt = (s, x, y) => poured(s, x, y) ? 'pool' : S.lakeAt(s, x, y) ? 'lake' : Object.values(s.machines).some(m => We.flows(m) && m.x === x && m.y === y) ? 'spring' : null;
// Lava makes stone with a spring, or with poured water. Poured water never gives it more than one block at a time.
export function gapsBy(s, lava) {
  const l = []; for (const m of Object.values(s.machines)) if (m.kind === 'ice' && m.left <= 0) { const k = S.gapOf(s, lava, m); if (k != null) l.push(k); } if (l.length) return l;
  for (const [a, b] of D4) { const w = { x: lava.x + a * 2, y: lava.y + b * 2 }, k = poured(s, w.x, w.y) || We.between(s, w.x, w.y) ? S.gapOf(s, lava, w) : null; if (k != null) l.push(k); } return l.length ? [l.find(k => s.nodes[k]?.gen) ?? l[0]] : l;
}
// ---------- what may happen where. null, or why not. The slow check, for land it would cut off, waits until the water is poured.
export function whyNotPour(s, x, y) {
  if (poured(s, x, y) || S.lakeAt(s, x, y)) return 'There is water here already'; if (dried(s, x, y) || s.bridges?.[key(x, y)] === 2) return null; if (!S.tileAt(s, x, y)) return 'Water needs ground to hold it'; const k = key(x, y);
  if (k === key(Math.floor(R.SPAWN.x), Math.floor(R.SPAWN.y))) return 'This is where Wick wakes up'; if (s.nodes[k]?.gen) return 'Your stone generator is here'; if (s.floors[k]) return 'Take up the floor first'; if (s.wires?.[k] || s.tubes?.[k] || s.vlines?.[k]) return 'Something runs under here';
  const why = S.whyNotMachine(s, 'crate', x, y, {}); return why === 'Planks are too weak for this' ? 'Water runs through planks' : why;
}
export const byHand = (s, m) => !(s.made && (m.kind === 'lava' || (m.kind === 'ice' && m.left <= 0))); // an older world that has not got its generator going yet can still move the pieces
export const holdsBucket = (s, kind) => kind === 'lava' && s.made;
export const backs = (s, m) => m.kind === 'ice' && m.left <= 0 && s.made ? { waterbucket: 1 } : m.v && R.UPGRADES[m.kind] ? { [R.tierItem(m.kind, m.v)]: 1 } : R.MACHINES[m.kind].cost;
export function act(s, p, pid, a, ev, io) {
  const { no, near, give, reachable, generators } = io, { x, y } = a; if (!Number.isInteger(x) || !Number.isInteger(y)) return; if (!near(x, y)) return no('Walk closer first'); const k = key(x, y);
  if (a.t === 'pour') {
    if (!(s.inv.waterbucket > 0)) return no('Fill a bucket first'); const why = whyNotPour(s, x, y); if (why) return no(why);
    if (dried(s, x, y)) { s.inv.waterbucket--; delete s.dry[k]; if (!Object.keys(s.dry).length) delete s.dry; give('bucket', 1); ev.push({ e: 'pour', x, y, lake: true, n: 0, region: S.LAKE[k], pid }); return; } // the lake is back
    if (s.bridges?.[k] === 2) { s.inv.waterbucket--; (s.pools ||= {})[k] = 1; s.bridges[k] = 1; give('bucket', 1); generators(s, ev); ev.push({ e: 'pour', x, y, n: sizeOf(s, x, y), region: regionAt(x, y), pid }); return; }
    if (Object.values(s.players).some(q => Math.abs(q.x - x - .5) < .8 && Math.abs(q.y - y - .5) < .8)) return no('Someone is standing here'); const was = reachable(s); if (was.has(k) && reachable(s, k).size < was.size - 1) return no('That would cut off land behind it');
    s.inv.waterbucket--; (s.pools ||= {})[k] = 1; delete s.nodes[k]; s._reach = null; for (const d of s.drops) if (Math.floor(d.x) === x && Math.floor(d.y) === y) { d.x = p.x; d.y = p.y; }
    give('bucket', 1); generators(s, ev); ev.push({ e: 'pour', x, y, n: sizeOf(s, x, y), region: regionAt(x, y), pid }); return;
  }
  const from = waterAt(s, x, y); if (!from) return no('No water here'); if (!(s.inv.bucket > 0)) return no(s.inv.waterbucket > 0 ? 'Your buckets are full' : 'You need an iron bucket. A workbench can make one'); const n = from === 'spring' ? s.inv.bucket : 1;
  if (from === 'lake') { const [a, b] = gulpAt(); if (Math.abs(a - x - .5) < 1.3 && Math.abs(b - y - .5) < 1.1) return no('Gulp is swimming here'); (s.dry ||= {})[k] = 1;
    for (const id in s.players) { const q = s.players[id], l = q.line; if (l && Math.floor(l.x) === x && Math.floor(l.y) === y) { q.line = null; ev.push({ e: 'reel', pid: id }); } } }
  if (from === 'pool') { if (s.bridges?.[k]) s.bridges[k] = 2; delete s.pools[k]; s._reach = null; if (R.TILES[S.tileAt(s, x, y)]?.grows) s.nodes[k] = { k: null, hp: 0, t: R.SPROUT }; generators(s, ev); // a float in water that is gone, or now too small, comes back
    for (const id in s.players) { const q = s.players[id], l = q.line; if (l && (S.tileAt(s, Math.floor(l.x), Math.floor(l.y)) || tooSmall(s, l.x, l.y))) { q.line = null; ev.push({ e: 'reel', pid: id }); } } }
  s.inv.bucket -= n; give('waterbucket', n); ev.push({ e: 'scoop', x, y, n, from, pid });
}
// ---------- fishing. A pool gives what its region's lake gives, without the pearls and other rare finds.
const RARE = new Set(['pearl', 'petal', 'thread']);
export const plain = (region, got) => got && RARE.has(got[0]) ? R.GOODS[region].find(g => !RARE.has(g[0])) || null : got;
// The tiles of pools big enough to fish, for the picture: looked up twice a second.
const seen = new WeakMap();
export function lively(s) {
  const c = seen.get(s); if (c && c.pools === s.pools && Math.abs(s.time - c.at) < .5) return c.set; const set = new Set(), done = new Set();
  for (const i in s.pools || {}) { if (done.has(+i)) continue; const l = [+i]; done.add(+i); for (const k of l) for (const d of [1, -1, W, -W]) if (s.pools[k + d] && !done.has(k + d)) { done.add(k + d); l.push(k + d); } if (l.length >= R.POOL.size) for (const k of l) set.add(k); }
  seen.set(s, { pools: s.pools, at: s.time, set }); return set;
}
// ---------- saves. Land comes first, then this, then everything that stands on land.
export function cleanDry(s, o) { for (const i in o.dry || {}) { const k = +i; if (Number.isInteger(k) && S.LAKE[k] && !S.MAP.land[k]) (s.dry ||= {})[k] = 1; } }
export function clean(s, o) { const spawn = key(Math.floor(R.SPAWN.x), Math.floor(R.SPAWN.y)); for (const i in o.pools || {}) { const k = +i, x = k % W, y = k / W | 0, I = R.ISLANDS[S.isleAt(x, y)]; if (Number.isInteger(k) && k !== spawn && !S.MAP.nodes[k] && !I?.floor && !I?.boss && R.TILES[S.groundAt(s, x, y)]?.solid) (s.pools ||= {})[k] = 1; } }
