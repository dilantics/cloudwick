// Clingvine, and how far a storage chest reaches. A plain chest keeps what it holds to itself. Fed with clingvine it lends its
// things to workbenches, furnaces and hands within reach. Data and small questions only; sim.js does the work.
// It never feeds a machine by itself: someone still has to load it, so pipes keep their job.
// at = the place that has to be found first. reach is counted in tiles from the chest.
export const REACHES = [{ reach: 0 },
  { reach: 4,  cost: { cling: 4 } },
  { reach: 8,  cost: { cling: 8, cord: 2 }, at: 'dunes' },
  { reach: 14, cost: { cling: 16, cloth: 2 }, at: 'flats' },
  { reach: 22, cost: { cling: 30, moonsilver: 2 }, at: 'garden' }];
export const HAD = 2;        // chests from before clingvine lent to anything within 8 tiles for nothing, and still do
export const IN_GRASS = 8;   // every eighth tall grass cut by hand hides some, once the Quarry is reached. The first one does too
export const V_ITEMS = { cling: { name: 'Clingvine' } }, V_PLACE = { cling: ['sow', 'cling'] };
export const V_USES = { cling: { cost: { cling: 1 }, blurb: 'Tap a garden bed to plant it. One gives two. Chests use it to reach farther.' } };
export const V_CROPS = { cling: { name: 'Clingvine', secs: 120, seed: 'cling', out: { cling: 2 }, xp: [7, 5] } };
export const V_WHERE = { cling: 'Hides in tall grass now and then, once you have reached the Quarry. Plant one to grow more. Open a storage chest to feed it, and workbenches and furnaces near it can use what is inside.' };

export const STAND = 4;      // this close to a workbench or furnace counts as using it
const far = (m, x, y) => Math.hypot(m.x + .5 - x, m.y + .5 - y), STATIONS = new Set(['bench', 'furnace', 'pot', 'kettle']);
export const reachOf = m => REACHES[m.reach | 0]?.reach || 0;
export const stations = (s, m) => { const r = reachOf(m); return r ? Object.values(s.machines).filter(o => STATIONS.has(o.kind) && far(o, m.x + .5, m.y + .5) <= r) : []; };
// The chests that lend to someone: those that reach them, or reach the station they stand at. Nearest first.
export function lenders(s, p) {
  if (!p) return []; const l = []; let at = null;
  for (const m of Object.values(s.machines)) { const r = m.box && reachOf(m); if (!r) continue; const d = far(m, p.x, p.y); if (d > r + STAND) continue;
    if (d > r) { at ||= Object.values(s.machines).filter(o => STATIONS.has(o.kind) && far(o, p.x, p.y) <= STAND); if (!at.some(o => far(o, m.x + .5, m.y + .5) <= r)) continue; } l.push([d, m]); }
  return l.sort((a, b) => a[0] - b[0]).map(q => q[1]);
}
export const next = m => REACHES[(m.reach | 0) + 1];
// Everything a chest was fed, which comes back when it is picked up.
export const spent = m => { const all = {}; for (const T of REACHES.slice(1, (m.reach | 0) + 1)) for (const i in T.cost) all[i] = (all[i] || 0) + T.cost[i]; return all; };
export const inGrass = s => !!s.found.quarry && (s.clings = (s.clings | 0) + 1) % IN_GRASS === 1;
export const clean = (s, o, num) => { s.clings = num(o.clings, 0, 1e6) | 0; };
// Older worlds never counted clings, and that is how they are told apart.
export const settle = (s, o) => { if (o.clings == null) for (const m of Object.values(s.machines)) if (m.box) m.reach = HAD; };
