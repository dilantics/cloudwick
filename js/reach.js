// Clingvine, and how far a storage chest reaches. A plain chest keeps what it holds to itself. Fed with clingvine it lends its
import { once } from './moonchest.js';
// things to workbenches and hands within reach, for crafting and upgrades. Data and small questions only; sim.js does the work.
// It never feeds a machine, not even when someone loads one: that takes from the bag, and pipes do the rest.
// at = the place that has to be found first. reach is counted in tiles from the chest.
export const ANY = 999;      // reaches everything, however far
export const REACHES = [{ reach: 0 },
  { reach: 4,   cost: { cling: 4 } },
  { reach: 8,   cost: { cling: 8, cord: 2 }, at: 'dunes' },
  { reach: 14,  cost: { shellvine: 6, cloth: 2 }, at: 'flats' },
  { reach: 22,  cost: { moonvine: 8, moonsilver: 2 }, at: 'garden' },
  { reach: 36,  cost: { goldvine: 8, leafgold: 2 }, at: 'gpit' },
  { reach: ANY, cost: { twinvine: 10, twinsilver: 2 }, at: 'mden' }];
export const HAD = 2;        // chests from before clingvine lent to anything within 8 tiles for nothing, and still do
export const IN_GRASS = 8;   // every eighth tall grass cut by hand hides some, once the Quarry is reached. The first one does too
// The five vines, weakest first. Clingvine is found in grass. Each later one starts as the one before it, grafted at a workbench with
// something from its place, and then grows in beds like any crop: one gives two. from = the graft, at = the place, also = what else it is good for.
// soil = an island whose own ground takes a hoe too, for this vine and nothing else. on = the same in words.
export const VINES = {
  cling:     { name: 'Clingvine', secs: 375, xp: 10, also: 'Four twist into a cord.' },
  shellvine: { name: 'Shellvine', secs: 525, xp: 16, at: 'flats', soil: 'flats', on: 'on the Shell Flats',  from: { cling: 4, shell: 2 },          also: 'Two weave into sailcloth.', say: 'Clingvine that learned to hold on in salt water.' },
  moonvine:  { name: 'Moonvine',  secs: 675, xp: 20, at: 'garden', soil: 'garden', on: 'in the Night Garden', from: { shellvine: 4, petal: 3 },      also: 'Pressed, one gives three glow drops.', say: 'It only opens in the dark, and shines a little.' },
  goldvine:  { name: 'Goldvine',  secs: 788, xp: 24, at: 'gpit', soil: 'gpit', on: 'in the Gold Roots',   from: { moonvine: 4, leafgold: 1 },    also: 'One makes three fertilizer.', say: 'Its leaves are thin gold, and the ground loves them.' },
  twinvine:  { name: 'Twinvine',  secs: 900, xp: 28, at: 'mden', soil: 'mden', on: 'in the Gallery',   from: { goldvine: 4, twinsilver: 1 },  also: 'Two make a night mirror.', say: 'Both ends are the same end.' } };
export const SOIL = Object.fromEntries(Object.entries(VINES).filter(([, V]) => V.soil).map(([k, V]) => [V.soil, k])), SOIL_KIND = 'gloom';
const each = f => Object.fromEntries(Object.entries(VINES).map(([k, V]) => [k, f(k, V)])), grafts = Object.keys(VINES).filter(k => VINES[k].from);
export const span = n => n >= ANY ? 'anywhere' : `within ${n} tiles`;
const feeds = k => REACHES.filter(T => T.cost?.[k]).map(T => span(T.reach)).join(', then ');
export const V_ITEMS = each((k, V) => ({ name: V.name })), V_PLACE = each(k => ['sow', k]);
export const V_USES = each((k, V) => ({ cost: { [k]: 1 }, blurb: `${V.soil ? `Plant it in a garden bed, on grass or ${V.on}.` : 'Plant it in a garden bed.'} Feed it to a chest, and things you craft ${feeds(k)} can use what is inside.` }));
export const V_CROPS = each((k, V) => ({ name: V.name, secs: V.secs, seed: k, out: { [k]: 2 }, xp: [V.xp, 5] }));
// alt: nothing else in the game needs one, so nothing plans on making it.
export const V_CRAFT = Object.fromEntries(grafts.map(k => [k, { in: VINES[k].from, n: 1, needs: VINES[k].at, seen: Object.keys(VINES[k].from)[0], alt: true }]));
export const V_WHERE = each((k, V) => (V.from ? `Make the first at a workbench, then plant it.` : 'Hides in tall grass now and then. Plant one to grow more.') + ` Feed it to a chest, and things you craft ${feeds(k)} can use what is inside. ${V.also}`);
// The second use of each: one more way to make something that can be made already.
export const V_WAYS = { cord: { cling: 4 }, cloth: { shellvine: 2 }, glow: { moonvine: 1 }, compost: { goldvine: 1 }, mirror: { twinvine: 2 } };
export function ways(CRAFT) { for (const k in V_WAYS) { const C = CRAFT[k]; C.or = [...(C.or || []), V_WAYS[k]]; if (C.seen) C.seen = [].concat(C.seen, Object.keys(V_WAYS[k])); } }
// Which vine a chest wants next.
export const vineOf = T => Object.keys(T?.cost || {}).find(i => VINES[i]);

export const STAND = 4;      // this close to a workbench counts as using it, and so does this close to a machine that gets an upgrade
const far = (m, x, y) => Math.hypot(m.x + .5 - x, m.y + .5 - y), STATIONS = new Set(['bench', 'furnace', 'pot', 'kettle', 'compressor']);
export const reachOf = m => REACHES[m.reach | 0]?.reach || 0;
export const putFrom = m => { const r = reachOf(m); return r >= ANY ? 36 : r; }; // things are still put away from close by
export const stations = (s, m) => { const r = reachOf(m); return r ? Object.values(s.machines).filter(o => o.kind === 'bench' && far(o, m.x + .5, m.y + .5) <= r) : []; };
// The chests that lend to someone: those that reach them, or reach the station they stand at. Nearest first.
export function lenders(s, p) {
  if (!p) return []; const l = []; let at = null;
  for (const m of Object.values(s.machines)) { const r = m.box && !m.dolly && reachOf(m); if (!r) continue; const d = far(m, p.x, p.y); if (d > r + STAND) continue;
    if (d > r) { at ||= Object.values(s.machines).filter(o => STATIONS.has(o.kind) && far(o, p.x, p.y) <= STAND); if (!at.some(o => far(o, m.x + .5, m.y + .5) <= r)) continue; } l.push([d, m]); }
  return once(l.sort((a, b) => a[0] - b[0]).map(q => q[1]));
}
export const next = m => REACHES[(m.reach | 0) + 1];
// Everything a chest was fed, which comes back when it is picked up.
export const spent = m => { const all = {}; for (const T of REACHES.slice(1, (m.reach | 0) + 1)) for (const i in T.cost) all[i] = (all[i] || 0) + T.cost[i]; return all; };
export const inGrass = s => !!s.found.quarry && (s.clings = (s.clings | 0) + 1) % IN_GRASS === 1;
export const clean = (s, o, num) => { s.clings = num(o.clings, 0, 1e6) | 0; };
// Older worlds never counted clings, and that is how they are told apart.
export const settle = (s, o) => { if (o.clings == null) for (const m of Object.values(s.machines)) if (m.box) m.reach = HAD; };
