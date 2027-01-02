// What the machines in autos.js do. sim.js calls step() once a tick for each of them and passes in what it keeps to itself.
import * as R from './rules.js'; import * as S from './sim.js';
import * as Te from './teach.js'; import { kept } from './away.js'; import { WATERED_PACE } from './growth.js'; import * as Lu from './lures.js'; import * as Gr from './grinder.js'; import * as Fb from './fishbook.js'; import * as Pl from './pools.js'; import { AUTOS, JUNK, JOIN, JOIN_FROM, DEEP, LOCAL, SHARE, COALS, EDGE, GROWN, POUCH, HOLDS, hooked } from './autos.js';
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], { W } = R, UNIT = 24; // recyclers count in 1/288ths, so thirds and quarters of a third all come out even
export const is = m => Object.hasOwn(AUTOS, m?.kind ?? '');
const at = (s, x, y) => s._still ? s._still.at.get(S.key(x, y)) : Object.values(s.machines).find(m => m.x === x && m.y === y), has = o => Object.hasOwn(JUNK, o);

// ---------- where they may stand. null, or why not
export function whyNot(s, kind, x, y, v = 0) {
  { const w = Lu.whyNot(s, kind, x, y) || Gr.whyNot(s, kind, x, y); if (w) return w; }
  if (kind === 'driftnet' && !(v >= DEEP)) { if (!water({ x, y }, s)) return D4.some(([a, b]) => Pl.poured(s, x + a, y + b)) ? `This pool is too small for fish. It needs ${R.POOL.size} tiles` : 'Put it at an edge, right beside clouds, a lake or a pool'; }
  if (kind === 'hammer' && !(v >= DEEP) && !D4.some(([a, b]) => s.nodes[S.key(x + a, y + b)]?.gen)) return 'Put it right beside the fresh stone of your generator';
  if (kind === 'drill' && !(v >= DEEP) && !spots(s, { x, y }, AUTOS.drill.v[0].range).some(o => isVein(o.n))) return 'Put it right beside an ore vein';
  return null;
}
// ---------- finding work
const water = (m, s) => { const l = D4.map(([a, b]) => [m.x + a, m.y + b]).filter(([x, y]) => !S.tileAt(s, x, y) || S.bridgeAt(s, x, y)); return l.find(([x, y]) => S.lakeAt(s, x, y)) || l.find(([x, y]) => !Pl.poured(s, x, y)) || l.find(([x, y]) => Pl.fishy(s, x, y)) || null; };
// Every tile with a node within reach, nearest first.
const spots = (s, m, range) => s._still && m.id ? kept(s._still.spots, m, () => tiles(m, range)).map(({ k, d }) => ({ n: s.nodes[k], k, d })).filter(o => o.n) : tiles(m, range, k => s.nodes[k]).map(({ k, d }) => ({ n: s.nodes[k], k, d }));
const tiles = (m, range, has = () => true) => { const l = [], r = Math.ceil(range); for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const d = Math.hypot(x, y), k = S.key(m.x + x, m.y + y); if (d <= range && has(k)) l.push({ k, d }); } return l.sort((a, b) => a.d - b.d); };
export const isVein = n => R.ORES.has(n.k) && !n.gen, up = n => !(n.t > 0);
// Two hammers never share a block: the older one has it.
const blocks = (s, m, V) => D4.map(([a, b]) => [m.x + a, m.y + b]).filter(([x, y]) => s.nodes[S.key(x, y)]?.gen && !D4.some(([c, d]) => { const o = at(s, x + c, y + d); return o?.kind === 'hammer' && !S.statOf(o).dig && o.id < m.id; })).slice(0, V.blocks).map(([x, y]) => S.key(x, y));
// The ore a deep drill finds under x, y, or null. Ground you built goes with the nearest island.
const PLACE = new Map();
const isleBy = (x, y) => { const k = S.key(x, y); if (PLACE.has(k)) return PLACE.get(k); let isle = S.isleAt(x, y), far = EDGE + .01; if (!isle) for (let b = -EDGE; b <= EDGE; b++) for (let a = -EDGE; a <= EDGE; a++) { const d = Math.hypot(a, b), i = d < far && S.isleAt(x + a, y + b); if (i) { isle = i; far = d; } } PLACE.set(k, isle || null); return isle || null; };
export const oreAt = (x, y) => LOCAL[isleBy(x, y)] || null;
// Why that ore stays in the ground for now: 'drill' (this one is too weak), 'you' (you could not mine it yourself yet) or null.
const metalOf = Object.fromEntries(Object.values(R.METALS).map(M => [M.ore, M]));
export const keeps = (s, V, o) => !o ? null : R.NODES[o].tool > V.tier ? 'drill' : R.NODES[o].tool > s.tool || S.sealed(s, o) || (metalOf[o]?.needs && !s.found[metalOf[o].needs]) ? 'you' : null;
// What it brings up, as shares of 1. Where its ore is missing, stone takes the place.
export const finds = (s, m) => { const V = S.statOf(m), o = oreAt(m.x, m.y), ore = o && !keeps(s, V, o) ? (SHARE[o] + V.rich) / 100 : 0, c = s.tool >= R.NODES.coal.tool ? (1 - ore) * COALS : 0; return [[o, ore], ['rock', 1 - c - ore], ['coal', c]].filter(q => q[1] > 0); };
const mayDrill = (s, V, n) => isVein(n) && !S.sealed(s, n.k) && R.NODES[n.k].tool <= Math.min(V.tier, s.tool);
const veins = (s, m, V) => spots(s, m, V.range).filter(o => mayDrill(s, V, o.n));
// A tree with a sap tap on it is left standing.
const tapped = (s, k) => !!S.tapOn(s, k);
const trees = (s, m, V) => spots(s, m, V.range).filter(o => o.n.k === 'tree' && !tapped(s, o.k));
// Every other tile of open grass, counted from the machine.
const plots = (s, m, V) => s._still ? kept(s._still.plots, m, () => lawn({ ...s, nodes: {} }, m, V)).filter(o => !s.nodes[o.plot]?.k) : lawn(s, m, V);
const lawn = (s, m, V) => { const l = [], r = Math.floor(V.range), with1 = { ...s, inv: { ...s.inv, sapling: 1 } }; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if ((x || y) && !(x % 2) && !(y % 2) && Math.hypot(x, y) <= V.range && !s.nodes[S.key(m.x + x, m.y + y)]?.k && !S.whyNotPlant(with1, m.x + x, m.y + y)) l.push({ plot: S.key(m.x + x, m.y + y) }); return l; };
const LOG = 4; // a tree grows back in 24 seconds and gives a picker 5 logs, so a forester may keep one waiting 4 seconds for each log on top
export const claimed = (s, k) => { const n = s.nodes[k]; if (n?.k === 'tree') return Object.values(s.machines).some(m => { if (m.kind !== 'forester' || m.off || S.statOf(m).dig) return false; const V = S.statOf(m), c = SEEN.get(m); return !!c && (m.left ?? V.secs) <= LOG * (V.more || 0) && room(s, m) && !(m.seeds > 0 && c.plots.length) && c.at.filter(q => ripe(s, q)).slice(0, V.trees).some(q => +q === +k); }); return false; };
const bedsBy = (s, m, V) => s._still ? kept(s._still.beds, m, () => lieBy(s, m, V).map(({ k, d }) => ({ k, d, get b() { return s.beds[k]; } }))) : lieBy(s, m, V);
const lieBy = (s, m, V) => { const l = []; for (const q in s.beds) { const k = +q, d = Math.hypot(k % W - m.x, (k / W | 0) - m.y); if (d <= V.range) l.push({ b: s.beds[k], k, d }); } return l.sort((a, b) => a.d - b.d); };
const room = (s, m) => S.stored(m) < S.statOf(m).cap;
// Every growing bed in reach, once one of them would dry out before the next round is done.
const dry = (s, m, V) => { const l = bedsBy(s, m, V).filter(o => o.b.crop && o.b.t > 0); return l.some(o => !(o.b.wet > (V.spray || V.secs) + 1)) ? l : []; };
const tend = (s, m, V) => { const l = bedsBy(s, m, V); return (room(s, m) && l.find(o => o.b.crop && o.b.t <= 0)) || (m.seeds > 0 && l.find(o => !o.b.crop)) || null; };
const SEEN = new WeakMap();
const shore = (m, s) => S.statOf(m).dig ? [m.x, m.y] : water(m, s); // from steel on a net needs no water: it has what drifts past its island
const JOBS = {
  driftnet:  [['left', V => V.secs, (s, m) => room(s, m) && shore(m, s), haul]],
  sprinkler: [['left', V => V.secs, (s, m, V) => { const l = dry(s, m, V); return l.length && l; }, spray]],
  farmhand:  [['left', V => V.secs, tend, pick]],
  gardener:    [['t', V => V.spray, (s, m, V) => { const l = dry(s, m, V); return l.length && l; }, spray]],
};
const put = (m, i, n) => { if (n > 0) m.store[i] = (m.store[i] || 0) + n; };
function spray(s, m, V, l, ev) { for (const o of l) o.b.wet = R.WATERED; ev.push({ e: 'spray', id: m.id, x: m.x, y: m.y, at: l.map(o => o.k) }); }
// A picked bed is planted again with a seed of its own, so a garden never runs out. Emberbloom has no seed, so its bed is left empty.
function pick(s, m, V, { b, k }, ev, io) {
  if (!b.crop) { const C = R.CROPS[m.sows]; m.seeds--; Te.note(m, 'farming', 1, 1); s.beds[k] = { crop: m.sows, t: C.secs, wet: 0 }; ev.push({ e: 'tended', id: m.id, x: m.x, y: m.y, k, kind: m.sows }); return; }
  const kind = b.crop, C = R.CROPS[kind]; Te.note(m, 'farming', C.xp[0], C.xp[1]); for (const i in C.out) put(m, i, C.out[i] - (i === C.seed ? 1 : 0) + (b.rich ? R.RICH.more : 0)); if (C.seed && !C.out[C.seed] ) put(m, C.seed, io.rand(s) < .5 ? 2 : 1); s.beds[k] = C.seed ? { crop: kind, t: C.secs, wet: 0 } : { crop: null, t: 0, wet: 0 }; ev.push({ e: 'tended', id: m.id, x: m.x, y: m.y, k, kind, ripe: true });
}
const junkNow = s => Object.keys(JUNK).filter(k => !JUNK[k].after || s.found[JUNK[k].after]);
export const junk = (s, rand) => { const l = junkNow(s); return l[Math.floor(rand(s) * l.length)]; };
// What a cast by hand brings up instead, now and then. level = fishing level.
export const snagged = (s, got, rand, level) => rand(s) < (R.junkAt || hooked)(level) ? [junk(s, rand), 1] : got;
function haul(s, m, V, [x, y], ev, { rand }) {
  const at = S.watersAt(s, x + .5, y + .5), { region, pool } = at, lake = at.lake || V.dig; let v = rand(s), i = null, n = 1; const take = (q, item) => { if (!i && item && q && (v -= q) < 0) i = item; };
  take(V.junk, 'junk'); take(region === 'reef' && !pool && V.pearl, 'pearl'); take(lake && R.CRABS[region + 'k'] && V.crab, 'crab');
  if (V.bar && !pool) { const l = R.CHEST.metals.filter(k => s.found[R.METALS[k].needs]); take(V.bar, l[Math.floor(rand(s) * l.length)]); }
  if (i === 'junk') i = junk(s, rand); if (!i) { const l = R.GOODS[region].filter(g => !['pearl', 'petal', 'thread'].includes(g[0])); if (l.length && rand(s) < .45) { const g = l[Math.floor(rand(s) * l.length)]; i = g[0]; n = m.v ? g[1] : 1; } else i = 'fish'; } Fb.fished(s, i);
  put(m, i, n); Te.note(m, 'fishing', R.FISH.xp, 5); ev.push({ e: 'hauled', id: m.id, x: m.x, y: m.y, item: i, n });
}
// Hammers and drills wind up first, which takes the power, then strike the moment something is there to hit.
// Away, a tick is a whole second. What a job ran over by counts for the next one. parts: how often a quick machine gets its turn in such a tick.
export const behind = (m, dt) => dt > .25 ? Math.max(m.left, -2 * dt) : 0;
export const parts = (s, m, dt) => { const V = S.statOf(m); return !V.secs ? 1 : Math.max(1, Math.ceil(dt * R.HASTE[V.volts | 0] / Math.min(V.secs, V.spray || V.secs))); };
const REACH = { hammer: (s, m, V) => blocks(s, m, V).map(k => ({ k, n: s.nodes[k] })), drill: veins };
function strike(s, m, dt, ev, io) {
  const V = S.statOf(m); if (!room(s, m)) return; let c = SEEN.get(m); if (!c || !(s.time < c.till) || c.till - s.time > 1) SEEN.set(m, c = { till: s.time + .5, at: REACH[m.kind](s, m, V).map(o => o.k) }); if (!c.at.length) return;
  m.left ??= V.secs; if (m.left > 0 && (m.left -= dt * io.feed(s, m, dt)) > 0) return; const late = behind(m, dt); m.left = 0; const l = c.at.filter(k => { const n = s.nodes[k]; return n?.k && up(n) && (m.kind === 'hammer' ? n.gen : mayDrill(s, V, n)); }); if (!l.length) return;
  for (const k of m.kind === 'hammer' ? l : l.slice(0, 1)) { put(m, R.NODES[s.nodes[k].k].drop, V.more || 0); io.hit(s, k, 999, ev, m); } m.left = V.secs + late;
}
const oreName = o => { const n = R.ITEMS[R.NODES[o].drop].name.replace(/ ore$/, ''); return n; };
export const oreSaid = (why, o) => !o ? 'No ore in this ground.' : why === 'drill' ? oreName(o) + ' needs a better drill.' : why ? oreName(o) + ' joins once you can mine it yourself.' : '';
// Said while you choose a spot for one. Empty for a drill that works veins.
export const hint = (s, x, y, b) => { if (b.kind === 'drill') return oreHint(s, x, y, b.v); if (b.kind !== 'picker' || !R.MACHINES.picker.v[b.v | 0].dig) return ''; const l = grownAt(s, x, y).filter(q => q[1] > .1).map(([i], n) => { const t = R.ITEMS[i].name; return n ? t[0].toLowerCase() + t.slice(1) : t; }); return (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]) + ' here.'; };
export const oreHint = (s, x, y, v) => { if (!(v >= DEEP)) return ''; const o = oreAt(x, y), why = keeps(s, AUTOS.drill.v[v], o); return o && !why ? oreName(o) + ' here.' : o ? oreSaid(why, o) : 'No ore here, only stone and coal.'; };
// ---------- pickers from steel on. What one finds at x, y, as [item, share of 1], and how many of it at once: one more than by hand, like every picker.
const GROWS = Object.fromEntries(GROWN.flatMap(([l, o]) => l.split(' ').map(i => [i, Object.entries(o).map(([k, n]) => [k, n / 100])]))), FROM = {}; for (const k in R.NODES) if (k !== 'cobble') FROM[R.NODES[k].drop] ??= k;
export const grownAt = (s, x, y) => { const i = isleBy(x, y); return (s.found[i] && GROWS[i]) || GROWS.home; };
export const lump = i => FROM[i] ? R.NODES[FROM[i]].n + 1 : 1;
export function gather(s, m, dt, ev, io) {
  const V = S.statOf(m); if (S.stored(m) >= S.capOf(s, m)) return; if (!(m.left > 0)) m.left = V.secs; if ((m.left -= dt * io.feed(s, m, dt)) > 0) return; m.left += V.secs;
  const l = grownAt(s, m.x, m.y); let v = io.rand(s); const i = (l.find(([, q]) => (v -= q) < 0) || l[0])[0], N = R.NODES[FROM[i]], n = lump(i); put(m, i, n); if (N) Te.note(m, N.xp[0], N.xp[1], N.xp[2]); ev.push({ e: 'dug', id: m.id, x: m.x, y: m.y, item: i, n });
}
// The ones before that only use power while there is something to pick. find() looks for it, twice a second at most.
export const picks = (s, m, find) => { if (S.stored(m) >= S.capOf(s, m)) return false; let c = SEEN.get(m); if (!c || !(s.time < c.till) || c.till - s.time > 1) SEEN.set(m, c = { till: s.time + .5, on: find() != null }); return c.on; };
// A deep drill never waits for anything but room.
function delve(s, m, dt, ev, io) {
  const V = S.statOf(m); if (!room(s, m)) return; const l = finds(s, m); if (!l.length) return; if (!(m.left > 0)) m.left = V.secs; if ((m.left -= dt * io.feed(s, m, dt)) > 0) return; m.left += V.secs;
  let v = io.rand(s); const i = (l.find(([, q]) => (v -= q) < 0) || l[0])[0]; put(m, R.NODES[i].drop, V.dig); Te.note(m, 'mining', R.NODES[i].xp[1] * V.dig / 3, R.NODES[i].xp[2]); /* a vein is about 3 ores */ ev.push({ e: 'dug', id: m.id, x: m.x, y: m.y, item: R.NODES[i].drop, n: V.dig });
}
// A hammer from steel on, with no generator. What it makes at once.
export const chips = V => V.blocks * (1 + (V.more || 0));
function pound(s, m, dt, ev, io) {
  const V = S.statOf(m), N = R.NODES.cobble, n = chips(V); if (!room(s, m)) return; if (!(m.left > 0)) m.left = V.secs; if ((m.left -= dt * io.feed(s, m, dt)) > 0) return; m.left += V.secs;
  put(m, 'stone', n); Te.note(m, N.xp[0], N.xp[1] * V.blocks, R.LOOSE); ev.push({ e: 'dug', id: m.id, x: m.x, y: m.y, item: 'stone', n });
}
// A forester from steel on. 5 logs are what any machine gets from a tree.
export const logs = V => V.trees * (R.NODES.tree.n + 1);
function saw(s, m, dt, ev, io) {
  const V = S.statOf(m), N = R.NODES.tree, n = logs(V); if (!room(s, m)) return; if (!(m.left > 0)) m.left = V.secs; if ((m.left -= dt * io.feed(s, m, dt)) > 0) return; m.left += V.secs;
  put(m, 'wood', n); Te.note(m, N.xp[0], N.xp[1] * V.trees, N.xp[2]); ev.push({ e: 'dug', id: m.id, x: m.x, y: m.y, item: 'wood', n });
}
// ---------- a farmhand from steel on, and a gardener. The seed in its pouch is never used up.
// How wet it stands: 2 in reach of a sprinkler (or a gardener with power), 1 by water, less on dry ground. The same paces as a bed.
const DAMP = new WeakMap(), soak = (s, m) => m.kind === 'gardener' || Object.values(s.machines).some(o => (o.kind === 'sprinkler' || o.kind === 'gardener') && Math.hypot(o.x - m.x, o.y - m.y) <= S.statOf(o).range && (o.kind === 'sprinkler' || S.powerOf(s, o).volts > 0)) ? WATERED_PACE : S.wet(s, m.x, m.y) ? 1 : R.DRY;
export const damp = (s, m) => { if (s._still) { let l = DAMP.get(s._still); if (!l) DAMP.set(s._still, l = new Map()); return kept(l, m, () => soak(s, m)); } const c = DAMP.get(m); if (c && s.time < c.till && c.till - s.time <= 1) return c.v; const v = soak(s, m); DAMP.set(m, { till: s.time + .5, v }); return v; };
// Harvests a second, and what one gives: all a bed gives by hand, its seeds too (1 or 2 of them, like there).
export const reaps = (s, m) => S.statOf(m).plants * damp(s, m) / R.CROPS[m.sows].secs;
export const yield1 = k => { const C = R.CROPS[k]; return { ...C.out, ...(C.seed && !C.out[C.seed] ? { [C.seed]: 1.5 } : {}) }; };
export const grows = m => m.kind === 'gardener' || (m.kind === 'farmhand' && !!S.statOf(m).dig);
function raise(s, m, dt, ev, io) {
  if (!(m.seeds > 0) || !canSow(m, m.sows) || !room(s, m) || !(io.feed(s, m, dt) > 0)) return; if (!(m.left > 0 && m.left <= 1)) m.left = 1; m.left -= dt * reaps(s, m);
  const C = R.CROPS[m.sows]; while (m.left <= 0) { m.left++; for (const i in C.out) put(m, i, C.out[i]); if (C.seed && !C.out[C.seed]) put(m, C.seed, io.rand(s) < .5 ? 2 : 1); Te.note(m, 'farming', C.xp[0], C.xp[1]); const i = Object.keys(C.out)[0]; ev.push({ e: 'dug', id: m.id, x: m.x, y: m.y, item: i, n: C.out[i] }); }
}
// Older worlds: one that tended beds goes on with what grew nearest to it.
export function adopt(s) { for (const m of Object.values(s.machines)) { if (!grows(m) || m.seeds > 0) continue; const l = lieBy(s, m, { range: m.kind === 'gardener' ? S.statOf(m).range : m.v + 1.3 }).map(o => o.b.crop), k = canSow(m, m.sows) ? m.sows : l.find(k => k && canSow(m, k)); if (k) { m.sows = k; m.seeds = 1; } } }
// A forester winds up the same way. Saplings go first, so a pouch is soon planted.
const ripe = (s, k) => s.nodes[k]?.k === 'tree' && up(s.nodes[k]);
const woods = (s, m, V) => { let c = SEEN.get(m); if (!c || !(s.time < c.till) || c.till - s.time > 1) SEEN.set(m, c = { till: s.time + .5, at: trees(s, m, V).map(o => o.k), plots: m.seeds > 0 ? plots(s, m, V).map(o => o.plot) : [] }); return c; };
function fell(s, m, dt, ev, io) {
  const V = S.statOf(m), c = woods(s, m, V), sow = m.seeds > 0 && c.plots.length; if (!sow && !(room(s, m) && c.at.length)) return;
  m.left ??= V.secs; if (m.left > 0 && (m.left -= dt * io.feed(s, m, dt)) > 0) return; const late = behind(m, dt); m.left = 0;
  if (sow) { for (const k of c.plots.splice(0, V.trees)) { if (!(m.seeds > 0)) break; if (s.nodes[k]?.k) continue; m.seeds--; s.nodes[k] = { k: 'tree', hp: 0, t: R.NODES.tree.regrow, planted: 1 }; ev.push({ e: 'tended', id: m.id, x: m.x, y: m.y, k, kind: 'sapling' }); } c.till = 0; m.left = V.secs; return; }
  const l = c.at.filter(k => ripe(s, k) && !tapped(s, k)).slice(0, V.trees); if (!l.length) return; for (const k of l) { put(m, 'wood', V.more || 0); io.hit(s, k, 999, ev, m); } m.left = V.secs + late;
}
// ---------- one tick. io: { rand, feed, hit }. feed is only called while there is work, so nobody burns coal for nothing.
export function step(s, m, dt, away, ev, io) {
  if (m.kind === 'recycler') return grind(s, m, dt, away, ev, io); if (away) return; /* while the game is closed these rest */ if (m.kind === 'drill' && S.statOf(m).dig) return delve(s, m, dt, ev, io); if (m.kind === 'hammer' && S.statOf(m).dig) return pound(s, m, dt, ev, io); if (m.kind === 'forester' && S.statOf(m).dig) return saw(s, m, dt, ev, io); if (grows(m)) { if (m.kind === 'farmhand') return raise(s, m, dt, ev, io); let got; const G = io; io = { ...io, feed: (...q) => got ??= G.feed(...q) }; /* it grows and waters on the same power */ raise(s, m, dt, ev, io); } if (REACH[m.kind]) return strike(s, m, dt, ev, io); if (m.kind === 'forester') return fell(s, m, dt, ev, io); if (m.kind === 'grinder') return Gr.grind(s, m, dt, ev, io); if (m.kind === 'lurelamp') return Lu.lure(s, m, dt, ev, io); if (m.kind === 'sparkcoil') return Lu.zap(s, m, dt, ev, io);
  const V = S.statOf(m), J = JOBS[m.kind]; let c = SEEN.get(m), go = 0; if (!c || !(s.time < c.till) || c.till - s.time > 1) SEEN.set(m, c = { till: s.time + .5, jobs: J.map(j => j[2](s, m, V) || null) });
  if (!c.jobs.some(Boolean)) return; go = io.feed(s, m, dt);
  J.forEach(([T, secs, find, work], n) => { if (!c.jobs[n]) return; if (!(m[T] > 0)) m[T] = secs(V); if ((m[T] -= dt * go) > 0) return; const j = c.jobs[n] = find(s, m, V) || null; if (j) { work(s, m, V, j, ev, io); m[T] += secs(V); c.jobs[n] = find(s, m, V) || null; } });
}
export const busy = (s, m) => m.kind === 'grinder' ? Gr.busy(s, m) : m.kind === 'lurelamp' || m.kind === 'sparkcoil' ? Lu.busy(s, m) : m.kind === 'recycler' ? !!m.line?.length : m.kind === 'forester' && S.statOf(m).dig ? room(s, m) : m.kind === 'forester' ? !(m.left <= 0) && ((room(s, m) && trees(s, m, S.statOf(m)).length > 0) || (m.seeds > 0 && plots(s, m, S.statOf(m)).length > 0)) : m.kind === 'drill' && S.statOf(m).dig ? room(s, m) && finds(s, m).length > 0 : m.kind === 'hammer' && S.statOf(m).dig ? room(s, m) : m.kind === 'farmhand' && grows(m) ? room(s, m) && m.seeds > 0 : REACH[m.kind] ? room(s, m) && !(m.left <= 0) && REACH[m.kind](s, m, S.statOf(m)).length > 0 : !!JOBS[m.kind]?.some(j => j[2](s, m, S.statOf(m)));
export const waters = (s, m) => { const w = shore(m, s); return w && S.watersAt(s, w[0] + .5, w[1] + .5); }, tends = (s, m) => bedsBy(s, m, S.statOf(m)).length;
// For the screens: how many blocks, veins or trees are in reach, what they are, and how many are grown.
export const reach = (s, m) => { const V = S.statOf(m), l = m.kind === 'hammer' ? blocks(s, m, V).map(k => ({ n: s.nodes[k], k })) : m.kind === 'drill' ? veins(s, m, V) : trees(s, m, V); return { n: l.length, up: l.filter(o => up(o.n)).length, kinds: [...new Set(l.map(o => R.NODES[o.n.k].drop))], plots: m.kind === 'forester' ? plots(s, m, V).length : 0 }; };

// ---------- the recycler
const gearCost = i => { const I = R.ITEMS[i]; return I.gear === 'tool' ? R.TOOLS[I.n].cost : I.gear === 'sword' ? R.SWORDS[I.n].cost : null; };
// Everything an item was made of, as [what, how many come out of that]. Only what is crafted counts: bars and glass are melted, not put together.
export function madeOf(i) {
  if (has(i) || !Object.hasOwn(R.ITEMS, i)) return null; const U = R.ITEMS[i].up; if (U) { const b = madeOf(U.kind); return b && [R.UPGRADES[U.kind].slice(0, U.v).reduce((c, q) => { for (const j in q.cost) c[j] = (c[j] || 0) + q.cost[j] * b[1]; return c; }, { ...b[0] }), b[1]]; } const g = gearCost(i); if (g) return [g, 1];
  if (i === 'gardener') { const c = { ...JOIN }; for (const k of ['sprinkler', 'farmhand']) for (const l of [R.CRAFT[k].in, ...R.UPGRADES[k].slice(0, JOIN_FROM).map(U => U.cost)]) for (const j in l) c[j] = (c[j] || 0) + l[j]; return [c, 1]; }
  const C = R.CRAFT[i]; return C && !C.wild ? [C.in, C.n] : null;
}
// null if it can go in, or why not. s.inv is the bag of whoever asks.
export function whyKeep(s, i) {
  if (has(i)) return null; if (!madeOf(i) || R.ITEMS[i].pack || R.ITEMS[i].rod) return 'It was never put together from anything'; if (S.ONE(i)) return 'You will need that'; if (/^(vault|cell\d)/.test(i)) return 'It is too sturdy to take apart'; // some were made when they cost an eighth
  const I = R.ITEMS[i]; if ((I.gear === 'tool' || I.gear === 'sword')) { if (I.n >= s[I.gear]) return 'You need your best one'; if (s.scrapped?.[i]) return 'One of these was taken apart already'; }
  return null;
}
const amount = l => (l || []).reduce((n, o) => n + o.n, 0);
export const loadOf = m => amount(m.line);
const fresh = i => (R.ITEMS[i].gear === 'sling' ? R.SLINGS[R.ITEMS[i].n] : R.ITEMS[i].gear === 'tool' ? R.TOOLS[R.ITEMS[i].n] : R.ITEMS[i].gear === 'sword' ? R.SWORDS[R.ITEMS[i].n] : R.GEAR[i]);
// What one of these gives, in 1/288ths. w = uses left on a worn tool: what mending it would take is held back.
export function yields(i, part, w) {
  const [cost, n] = madeOf(i), c = { ...cost }, F = fresh(i); if (F && w != null && w < F.uses && c[F.fix]) c[F.fix]--;
  const o = {}; for (const j in c) if (c[j] > 0) o[j] = c[j] * part * UNIT / n; return o;
}
export const WHOLE = 12 * UNIT;
export function scrap(s, m, i, n, ev, no) {
  const on = Object.hasOwn(R.ITEMS, i) && whyKeep(s, i); if (!Object.hasOwn(R.ITEMS, i) || !(s.inv[i] > 0)) return; if (on) return no(on); const one = R.ITEMS[i].gear || R.GEAR[i]; n = Math.min(Math.floor(n) || 0, one ? 1 : 1e9, s.inv[i], HOLDS - loadOf(m)); if (n < 1) return no('It is full');
  s.inv[i] -= n; const l = m.line ||= [], w = s.wear[i], z = l.at(-1); if (one) { delete s.wear[i]; if (/^(tool|sword)/.test(i)) (s.scrapped ||= {})[i] = 1; } if (z?.i === i && !one) z.n += n; else l.push({ i, n, ...(one && w != null ? { w } : {}) }); ev.push({ e: 'load', x: m.x, y: m.y, n });
}
// Everything not taken apart yet comes back. give(item, n) puts it in the bag or on the ground.
export function unscrap(s, m, give) { for (const o of m.line || []) { if (/^(tool|sword)/.test(o.i) && s.scrapped) delete s.scrapped[o.i]; give(o.i, o.n); if (o.w != null) s.wear[o.i] = o.w; } m.line = []; m.left = 0; }
function grind(s, m, dt, away, ev, io) {
  if (!away && loadOf(m) < 3) for (const [a, b] of D4) { const o = at(s, m.x + a, m.y + b), i = o?.kind === 'driftnet' && Object.keys(o.store).find(i => has(i) && o.store[i] > 0); if (i) { o.store[i]--; queue(m, i); } } // straight from a net beside it
  const l = m.line; if (!l?.length) return; const V = S.statOf(m); if (!(m.left > 0)) m.left = V.secs; if ((m.left -= dt * io.feed(s, m, dt)) > 0) return;
  const { i, w } = l[0], got = {}; if (has(i)) { const L = JUNK[i].out.filter(o => !o[4] || s.found[o[4]]); let v = io.rand(s) * L.reduce((n, o) => n + o[3], 0), o = L.find(o => (v -= o[3]) < 0) || L[0]; got[o[0]] = o[1] + Math.floor(io.rand(s) * (o[2] - o[1] + 1)); }
  else { const y = yields(i, V.part, w), b = m.bits ||= {}; for (const j in y) { b[j] = Math.round((b[j] || 0) + y[j]); const n = Math.floor(b[j] / WHOLE); if (n) { got[j] = n; b[j] -= n * WHOLE; } if (!b[j]) delete b[j]; } }
  for (const j in got) put(m, j, got[j]); if (!--l[0].n) l.shift(); m.left = l.length ? m.left + V.secs : 0; ev.push({ e: 'scrapped', id: m.id, x: m.x, y: m.y, item: i, got });
}
const queue = (m, i) => { const l = m.line ||= [], z = l.at(-1); if (z?.i === i) z.n++; else l.push({ i, n: 1 }); };
// What pipes bring from chests: junk for a recycler, never anything else, and the seeds a farmhand was told to sow.
export function fromPipes(m, held, take) {
  if (m.kind === 'recycler' && loadOf(m) < 3) { const i = Object.keys(JUNK).find(i => held(i) > 0); if (i) { take(i, 1); queue(m, i); return true; } }
  if (pouched(m) && !(m.kind === 'forester' && S.statOf(m).dig) && m.sows && (m.seeds | 0) < (grows(m) ? 1 : 3)) { const i = seedOf(m.sows); if (held(i) > 0) { take(i, 1); m.seeds = (m.seeds | 0) + 1; return true; } }
  return false;
}
// ---------- the farmhand's pouch, and combining
export const seedOf = k => k === 'sapling' ? k : Object.hasOwn(R.CROPS, k ?? '') ? R.CROPS[k].seed : undefined;
const pouched = m => m.kind === 'farmhand' || m.kind === 'gardener' || m.kind === 'forester';
export const canSow = (m, k) => pouched(m) && (m.kind === 'forester') === (k === 'sapling') && !!seedOf(k);
export const pairOf = (s, m) => { const other = { farmhand: 'sprinkler', sprinkler: 'farmhand' }[m.kind]; return other && AUTOS.gardener ? D4.map(([a, b]) => at(s, m.x + a, m.y + b)).find(o => o?.kind === other) || null : null; };
export const whyNotJoin = (s, m) => { const o = pairOf(s, m); return !o ? 'Stand them side by side first' : (m.v | 0) < JOIN_FROM || (o.v | 0) < JOIN_FROM ? 'Both have to be steel or better' : m.v !== o.v ? 'Both have to be the same metal' : null; };
// What a machine holds besides its store, when it is picked up.
export function spill(s, m, back) { if (m.seeds > 0 && canSow(m, m.sows)) { const i = seedOf(m.sows); back[i] = (back[i] || 0) + m.seeds; } }
export function act(s, m, a, p, ev, io) {
  const { no, near, give, pay } = io; if (!is(m)) return; if (!near(m.x, m.y)) return no('Walk closer first');
  if (a.t === 'scrap') { if (m.kind === 'recycler' && typeof a.item === 'string') { if (io.worn(a.item) && s.inv[a.item] < 2) return no('Take it off first'); scrap(s, m, a.item, a.n, ev, no); } }
  else if (a.t === 'lure') { Lu.want(s, m, a.kind); Gr.want(s, m, a.kind); }
  else if (a.t === 'unscrap') { if (m.kind === 'recycler' && m.line?.length) { unscrap(s, m, give); ev.push({ e: 'cancel', x: m.x, y: m.y, pid: io.pid }); } }
  else if (a.t === 'empty') { for (const i in m.store) if (m.store[i] > 0 && S.canCarry(s, i)) { give(i, m.store[i]); ev.push({ e: 'gain', item: i, n: m.store[i], x: m.x + .5, y: m.y, pid: io.pid }); m.store[i] = 0; } }
  else if (a.t === 'pouch') { // { crop, n } puts seeds in. Another crop swaps the old ones out
    if (!canSow(m, a.crop)) return; const i = seedOf(a.crop); if (m.sows !== a.crop) { if (m.seeds > 0 && canSow(m, m.sows)) give(seedOf(m.sows), m.seeds); m.sows = a.crop; m.seeds = 0; if (grows(m)) m.left = 1; }
    const n = Math.min(Math.floor(a.n) || 0, (grows(m) ? 1 : POUCH) - (m.seeds | 0), S.have(s, i, p)); if (n > 0) { pay({ [i]: n }); m.seeds = (m.seeds | 0) + n; ev.push({ e: 'load', x: m.x, y: m.y, n }); } }
  else if (a.t === 'join') {
    const why = whyNotJoin(s, m); if (why) return no(why); if (!S.canPay(s, JOIN, p)) return no('Not enough to combine them'); const o = pairOf(s, m), G = m.kind === 'farmhand' ? m : o, Q = G === m ? o : m; pay(JOIN); delete s.machines[Q.id];
    if (R.TILES[S.tileAt(s, Q.x, Q.y)]?.grows && !s.floors[S.key(Q.x, Q.y)]) s.nodes[S.key(Q.x, Q.y)] = { k: null, hp: 0, t: R.SPROUT }; G.kind = 'gardener'; G.v = G.v - JOIN_FROM; if (!G.v) delete G.v; G.left = G.t = 0; SEEN.delete(G); ev.push({ e: 'machine', x: G.x, y: G.y, kind: 'gardener', id: G.id, look: true }); }
}
// ---------- saves
export function clean(m, num) {
  const o = {}; if (m.kind === 'recycler') { o.line = []; let n = HOLDS; for (const q of Array.isArray(m.line) ? m.line.slice(0, HOLDS) : []) if (typeof q?.i === 'string' && Object.hasOwn(R.ITEMS, q.i) && (has(q.i) || madeOf(q.i)) && q.n >= 1 && n > 0) { const c = Math.min(n, Math.floor(num(q.n))); n -= c; o.line.push({ i: q.i, n: c, ...(q.w != null ? { w: Math.floor(num(q.w, 0, 1e5)) } : {}) }); } o.bits = {}; for (const i in m.bits || {}) if (Object.hasOwn(R.ITEMS, i)) { const b = Math.floor(num(m.bits[i], 0, WHOLE - 1)); if (b) o.bits[i] = b; } }
  if (canSow(m, m.sows)) { o.sows = m.sows; o.seeds = num(m.seeds, 0, POUCH) | 0; } if (m.left != null) o.left = num(m.left, 0, 99); if (m.kind === 'gardener') o.t = num(m.t, 0, 99); return Gr.clean(m, Lu.clean(m, o));
}
export const cleanWorld = (s, o) => { for (const i in o.scrapped || {}) if (/^(tool|sword)\d+$/.test(i) && Object.hasOwn(R.ITEMS, i)) (s.scrapped ||= {})[i] = 1; };
