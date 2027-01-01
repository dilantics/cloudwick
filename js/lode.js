// Your own mine: Earth's last spell opens a portal to it. One floor for every ore this world has found, full of rich veins that break once.
// s.magic.lode = { x, y, trip, made }: where the portal stands, how many times it has been opened, and which floors are filled (one bit each).
// A floor is filled when somebody first walks onto it. Opening the portal again clears all of them. The numbers are LODE in rules.js.
import * as R from './rules.js'; import * as S from './sim.js';
const { W, LODE, LODES, ISLANDS, NODES } = R, key = (x, y) => y * W + x;
export const here = p => { const F = S.floorOf(p); return F?.lode ? F : null; };
export const gate = s => s.magic?.lode || null;
// A floor is open once its ore, or a bar of it, has been in someone's hands and its own veins are no longer sealed.
export const opened = (s, n) => { const o = LODES[n - 1]; return !!o && !S.sealed(s, o.ore) && !!(s.had?.[o.ore] || s.had?.[o.metal]); };
export const floors = s => LODES.map((o, i) => ({ ...o, n: i + 1 })).filter(o => opened(s, o.n));
export const left = (s, n) => { const I = ISLANDS['lode' + n]; let c = 0; for (let y = I.cy - 5; y <= I.cy + 5; y++) for (let x = I.cx - 5; x <= I.cx + 5; x++) if (s.nodes[key(x, y)]?.lode) c++; return c; };
export const fresh = (s, n) => !((gate(s)?.made | 0) & 1 << n); // nobody has been down there since it opened
const clear = s => { for (const k in s.nodes) if (s.nodes[k].lode) delete s.nodes[k]; };
export const by = (s, p) => { const g = gate(s); return !!g && !p.ride && Math.hypot(g.x + .5 - p.x, g.y + .5 - p.y) < 1.8; };
// Where somebody comes out: beside the portal, or at Home when the ground there is gone.
export function mouth(s) { const g = gate(s), q = g && [[0, 1], [1, 0], [-1, 0], [0, -1], [0, 0]].map(([a, b]) => [g.x + a, g.y + b]).find(([x, y]) => S.tileAt(s, x, y) && !(s.nodes[key(x, y)]?.k && s.nodes[key(x, y)].t <= 0) && !Object.values(s.machines).some(m => m.x === x && m.y === y && !R.MACHINES[m.kind].flat)); return q ? [q[0] + .5, q[1] + .5] : [R.SPAWN.x, R.SPAWN.y]; }
export function build(s, p, free, ev, pid) {
  if (!floors(s).length) return 'Find an ore first'; const x0 = Math.floor(p.x), y0 = Math.floor(p.y), q = [[p.face || 1, 0], [-(p.face || 1), 0], [0, -1], [0, 1]].map(([a, b]) => [x0 + a, y0 + b]).find(([x, y]) => free(s, x, y) && !s.beds[key(x, y)]); if (!q || !S.reachSet(s).has(key(...q))) return 'No room for a portal here';
  clear(s); const m = s.magic; m.lode = { x: q[0], y: q[1], trip: (m.lode?.trip | 0) + 1, made: 0 }; ev.push({ e: 'portal', x: q[0] + .5, y: q[1] + .5, pid });
}
function fill(s, n) {
  const g = gate(s), I = ISLANDS['lode' + n], o = LODES[n - 1], [ux, uy] = S.STAIRS['lode' + n].up, spots = []; let a = g.trip * 7919 + n * 104729; const r = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  for (let y = I.cy - 5; y <= I.cy + 5; y++) for (let x = I.cx - 5; x <= I.cx + 5; x++) if (S.isleAt(x, y) === 'lode' + n && Math.max(Math.abs(x - ux), Math.abs(y - uy)) > 1 && !Object.values(s.players).some(p => Math.hypot(p.x - x - .5, p.y - y - .5) < 1.2) && !Object.values(s.packs || {}).some(k => k.x === x && k.y === y)) spots.push([r(), x, y]);
  spots.sort((p, q) => p[0] - q[0]); const taken = [], put = (k, c) => { for (; c > 0; c--) { let i = spots.findIndex(q => taken.every(t => Math.abs(t[1] - q[1]) + Math.abs(t[2] - q[2]) > 1)); if (i < 0) i = 0; const q = spots.splice(i, 1)[0]; if (!q) return; taken.push(q); s.nodes[key(q[1], q[2])] = { k, hp: NODES[k].hp, t: 0, lode: 1 }; } };
  put(o.ore, LODE.veins); put('coal', LODE.coal); g.made |= 1 << n;
}
// n: 0 climbs out, anything else is a floor. From beside the portal, or from the stairs of any floor.
export function go(s, p, pid, n, ev, no) {
  const F = here(p); if (!Number.isInteger(n) || n < 0 || n > LODES.length || p.ride || !gate(s) || (!F && S.floorOf(p))) return; const q = F && S.STAIRS['lode' + F.floor].up; if (F ? Math.hypot(q[0] + .5 - p.x, q[1] + .5 - p.y) > 3 : !n || Math.hypot(gate(s).x + .5 - p.x, gate(s).y + .5 - p.y) > 3) { no('Walk to the ' + (F ? 'stairs' : 'portal') + ' first'); return; }
  if (!n) [p.x, p.y] = mouth(s); else { if (!opened(s, n) || F?.floor === n) return; if (fresh(s, n)) fill(s, n); const u = S.STAIRS['lode' + n].up; p.x = u[0] + .5; p.y = u[1] - .7; }
  p.mine = p.foe = p.line = null; p.raft = 0; p.safe = Math.max(p.safe || 0, 1.2); ev.push({ e: 'stairs', m: 'lode', to: n, pid, x: p.x, y: p.y });
}
export function restore(s, o) {
  const g = o.magic?.lode; if (!g || ![g.x, g.y].every(Number.isInteger) || !s.magic?.awake.earth) return; s.magic.lode = { x: g.x, y: g.y, trip: Math.max(1, g.trip | 0), made: g.made | 0 };
  for (const k in o.nodes || {}) { const n = o.nodes[k], I = ISLANDS[S.isleAt(k % W, k / W | 0)]; if (n?.lode && I?.lode && (n.k === 'coal' || n.k === LODES[I.floor - 1].ore)) s.nodes[k] = { k: n.k, hp: Math.max(1, Math.min(NODES[n.k].hp, +n.hp || 1)), t: 0, lode: 1 }; }
}
