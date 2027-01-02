// What a Vault is made of beyond its door: cells that keep their own things, the drives they sit in, Vault cable, and the interfaces on it.
// What lies where: every cell holds its own things, { t: 'cell1', box: { item: how many } }, in a slot of a drive (m.cells = { slot: cell }), or in s.cellbox while someone carries it about.
// A Vault keeps nothing. v.box is only the sum of its cells, worked out by link() and kept in step by put() and pull(). It is never saved or sent, and nothing else may write to it.
// A cell with things in it is an item of its own, 'cell1#7', of which there is one. Its things are s.cellbox['cell1#7'].
// Cable lies on a layer of its own like pipes and wires: s.vlines = tile -> { f: { side: { in: { item: how many stay in the Vault }, back: 1 } } }. f = the interfaces on it, by the side they face (0 right, 1 left, 2 down, 3 up, 4 what stands on it).
import * as R from './rules.js'; import * as S from './sim.js'; import * as Vt from './vault.js'; import * as Lk from './locks.js'; import { CELLS, CAPS, SLOTS, OLD_SLOTS, FACE_MOVES } from './vaultart.js';
Lk.vaults({ put: (v, i, n) => put(v, i, n), pull: (v, i, n) => pull(v, i, n), spaceFor: (v, i) => spaceFor(v, i) });
const D5 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]], own = (o, k) => Object.hasOwn(o, k), hidden = (o, k, value) => Object.defineProperty(o, k, { value, writable: true, configurable: true, enumerable: false });
const step = (k, i) => { const x = k % R.W + D5[i][0], y = (k / R.W | 0) + D5[i][1]; return x < 0 || x >= R.W || y < 0 ? -1 : S.key(x, y); }, known = i => typeof i === 'string' && own(R.ITEMS, i);
export const isDrive = m => m?.kind === 'vdrive', isFull = i => /^cell\d#\d+$/.test(i), tierOf = i => String(i).split('#')[0], slots = m => isDrive(m) ? SLOTS : OLD_SLOTS;
// ---------- one cell
export const kindsIn = c => Object.keys(c.box).length, itemsIn = c => { let n = 0; for (const i in c.box) n += c.box[i]; return n; };
export const cellsOf = m => Object.keys(m.cells || {}).map(Number).sort((a, b) => a - b).map(n => m.cells[n]).filter(Boolean);
const space = (c, i) => own(c.box, i) || kindsIn(c) < CELLS[c.t] ? Math.max(0, CAPS[c.t] - itemsIn(c)) : 0;
// ---------- a Vault's list
const of = v => v.net?.cells || [];
// How many more of something fit in. A cell never goes inside another with its things in it.
export const spaceFor = (v, i) => !known(i) || isFull(i) ? 0 : of(v).reduce((n, c) => n + space(c, i), 0);
// Puts in up to n, and says how many went in. Cells that have some already come first.
export function put(v, i, n) {
  if (!known(i) || isFull(i) || !(n > 0)) return 0; let left = Math.floor(n); const l = of(v);
  for (const has of [true, false]) for (const c of l) { if (!left) break; if (own(c.box, i) !== has) continue; const k = Math.min(left, space(c, i)); if (k > 0) { c.box[i] = (c.box[i] || 0) + k; left -= k; } }
  const got = Math.floor(n) - left; if (got) v.box[i] = (v.box[i] || 0) + got; return got;
}
export function pull(v, i, n) { let left = Math.min(n, v.box[i] || 0); const got = left; for (const c of [...of(v)].reverse()) { const k = Math.min(left, c.box[i] || 0); if (!k) continue; if (!(c.box[i] -= k)) delete c.box[i]; left -= k; } if (got && !((v.box[i] -= got) > 0)) delete v.box[i]; return got; }
export const room = v => { let kinds = 0, most = 0, items = 0, cap = 0; for (const c of of(v)) { kinds += kindsIn(c); most += CELLS[c.t]; items += itemsIn(c); cap += CAPS[c.t]; } return { kinds, most, items, cap }; };
// ---------- the network
const beside = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= 1, part = m => Vt.is(m) || isDrive(m) || Vt.isDesk(m);
const things = s => { const at = new Map(); for (const id in s.machines) { const m = s.machines[id]; if (!m.dolly && (part(m) || S.joins(m))) at.set(S.key(m.x, m.y), m); } return at; };
// The cable tiles one step on from this one.
export const next = (s, k) => [0, 1, 2, 3].map(i => step(k, i)).filter(o => s.vlines?.[o]);
export function walk(s, k) { const seen = new Set(), q = [+k]; if (!s.vlines?.[k]) return seen; seen.add(+k); while (q.length) for (const o of next(s, q.pop())) if (!seen.has(o)) { seen.add(o); q.push(o); } return seen; }
// Every line of cable, and what is on it. Power has no part in it.
export function nets(s, at = things(s)) {
  const out = [], done = new Set(); for (const k0 in s.vlines || {}) { if (done.has(+k0)) continue; const N = { tiles: walk(s, k0), vaults: [], drives: [], desks: [], faces: [] }, on = new Set();
    for (const k of N.tiles) { done.add(k); for (let i = 0; i < 5; i++) { const m = at.get(step(k, i)); if (!m) continue; if (part(m)) { if (!on.has(m)) { on.add(m); (Vt.is(m) ? N.vaults : isDrive(m) ? N.drives : N.desks).push(m); } } else if (s.vlines[k].f?.[i]) N.faces.push({ k, dir: i, m, f: s.vlines[k].f[i] }); } }
    out.push(N); }
  return out;
}
// Works out which drives, terminals and interfaces belong to which Vault, and what its list is. A drive belongs to one: the Vault built first.
export function link(s) {
  const vs = [], ds = []; for (const id in s.machines) { const m = s.machines[id]; if (m.kind === 'vault') vs.push(m); else if (m.kind === 'vdrive') ds.push(m); } if (!vs.length) return; vs.sort((a, b) => a.id - b.id);
  const all = s.vlines ? nets(s) : [], taken = new Set();
  for (const v of vs) {
    const N = { cells: cellsOf(v), drives: [], desks: [], faces: [] }, add = d => { if (taken.has(d) || d.dolly) return; taken.add(d); N.drives.push(d); };
    if (!v.dolly) { for (const d of ds) if (beside(v, d)) add(d); for (const L of all) if (L.vaults.includes(v)) { L.drives.forEach(add); N.desks.push(...L.desks); for (const f of L.faces) if (!taken.has(f.f)) { taken.add(f.f); N.faces.push(f); } } }
    N.drives.sort((a, b) => a.id - b.id); for (const d of N.drives) N.cells.push(...cellsOf(d)); const box = {}; for (const c of N.cells) for (const i in c.box) box[i] = (box[i] || 0) + c.box[i]; hidden(v, 'net', N); hidden(v, 'box', box);
  }
}
export const vaultOfDrive = (s, d) => Object.values(s.machines).find(v => Vt.is(v) && v.net?.drives.includes(d)) || null;
// For drawing: each piece of cable with the sides it reaches out on, its interfaces, and whether its Vault has power.
export function drawn(s) { const o = new Map(); if (!s.vlines) return o; const at = things(s); for (const L of nets(s, at)) { const on = L.vaults.some(v => Vt.on(s, v)); for (const k of L.tiles) { const f = s.vlines[k].f || {}; o.set(k, { on, f, dirs: [0, 1, 2, 3].filter(i => { const q = step(k, i), m = at.get(q); return s.vlines[q] || f[i] || (m && part(m)); }), ms: [0, 1, 2, 3, 4].map(i => at.get(step(k, i))).filter((m, i) => m && (part(m) || f[i])) }); } } return o; }
// What lies in cells that no Vault reaches: in drives on their own, and in bags. It is still yours.
export function apart(s, i) { let n = 0; for (const k in s.cellbox || {}) n += s.cellbox[k].box[i] || 0; const l = Object.values(s.machines).filter(isDrive); if (!l.length) return n; const on = new Set(Object.values(s.machines).filter(Vt.is).flatMap(v => v.net?.drives || [])); for (const d of l) if (!on.has(d)) for (const c of cellsOf(d)) n += c.box[i] || 0; return n; }
// ---------- cells in and out. a = { id, item, n: slot } in, { id, n, out } out, { id, n, up } one tier better where it sits
export const better = t => ({ cell1: 'cell2', cell2: 'cell3' })[t] || null;
export function act(s, m, a, pid, ev, { no, near, give, canPay, pay }) {
  if (!(isDrive(m) || Vt.is(m)) || m.dolly) return; if (!near(m.x, m.y)) return no(`Walk closer to the ${isDrive(m) ? 'drive' : 'Vault'}`); const l = m.cells ||= {}, n = a.n, ok = Number.isInteger(n) && n >= 0 && n < slots(m), c = ok ? l[n] : null, told = o => ev.push({ e: 'vcell', id: m.id, x: m.x, y: m.y, pid, ...o });
  if (a.out) {
    if (!c) return; let i = c.t; if (kindsIn(c)) { i = free(s, c.t); if (!i) return no('You carry too many full cells'); } if (!S.canCarry(s, i)) return no('Your bag is full');
    delete l[n]; if (i !== c.t) (s.cellbox ||= {})[i] = c; give(i, 1); return told({ out: true });
  }
  if (a.up) { const t = c && better(c.t), C = t && R.CRAFT[t]; if (!C || !S.unlocked(s, C)) return; if (!canPay(C.in)) return no('Not enough for that'); pay(C.in); c.t = t; return told({ up: true }); } // the same cell, with the same things in it
  const i = a.item; if (!known(i) || !own(CELLS, tierOf(i)) || !(s.inv[i] > 0)) return; if (!isDrive(m)) return no('Cells go in a drive');
  const at = ok ? n : Array.from({ length: SLOTS }, (_, q) => q).find(q => !l[q]); if (at == null || l[at]) return no('All eight slots are full'); const was = isFull(i) ? s.cellbox?.[i] : { t: i, box: {} }; s.inv[i]--; if (!was) return; /* nothing behind it, so nothing goes in */ if (isFull(i)) { s.inv[i] = 0; dropRecord(s, i); } l[at] = was; S.tidy(s); told({});
}
const dropRecord = (s, i) => { delete s.cellbox[i]; if (!Object.keys(s.cellbox).length) delete s.cellbox; }, free = (s, t) => R.FULL_KEYS.find(i => tierOf(i) === t && !s.cellbox?.[i]);
// ---------- cable, and the interfaces on it
const touch = (s, k, i, at = things(s)) => { const m = at.get(step(k, i)); return m || null; };
// Every side of this cable that touches something. fits = an interface may sit there.
export function sidesOf(s, k) { const at = things(s); return s.vlines?.[k] ? D5.map((_, dir) => { const o = step(k, dir), m = touch(s, k, dir, at); return { dir, id: m?.id ?? null, name: m ? S.nameOf(m) : null, part: !!m && part(m), fits: !!m && !part(m), f: s.vlines[k].f?.[dir] || null, line: dir < 4 && !!s.vlines[o] }; }) : []; }
// Cable tiles that run past this machine or under it.
export const linesBy = (s, m) => { const o = S.key(m.x, m.y); return [0, 1, 2, 3, 4].map(i => ({ k: step(o, i), dir: i === 4 ? 4 : i ^ 1 })).filter(q => s.vlines?.[q.k]); };
export const why = (s, x, y) => { const I = R.ISLANDS[S.isleAt(x, y)]; return I?.floor || I?.boss ? 'Not here' : !S.tileAt(s, x, y) ? 'Cable needs land under it' : s.vlines?.[S.key(x, y)] ? 'There is Vault cable here already' : s.inv.vcable > 0 ? null : 'Not enough Vault cable'; };
export function lay(s, x, y, ev) { s.inv.vcable--; (s.vlines ||= {})[S.key(x, y)] = {}; ev.push({ e: 'vline', x, y, on: true }); }
export function lift(s, k, back, ev) { const p = s.vlines?.[k]; if (!p) return false; delete s.vlines[k]; if (!Object.keys(s.vlines).length) delete s.vlines; back('vcable', 1); for (const i in p.f || {}) back('vface', 1); ev.push({ e: 'vline', x: k % R.W, y: k / R.W | 0, on: false }); return true; }
export function unroll(s, p, pid, ev) { if (p.lay !== 'vcable' || p.ride) return; if (!(s.inv.vcable > 0)) { ev.push({ e: 'no', pid, why: 'Out of Vault cable' }); p.lay = null; return; } const x = Math.floor(p.x), y = Math.floor(p.y); if (!why(s, x, y)) lay(s, x, y, ev); }
export const MOST = 60;
export function face(s, a, pid, ev, { no, near, give }) {
  if (!Number.isInteger(a.x) || !Number.isInteger(a.y)) return; if (!near(a.x, a.y)) return no('Walk closer to the cable'); const k = S.key(a.x, a.y), p = s.vlines?.[k]; if (!p) return a.t === 'vface' ? no('It goes on Vault cable') : undefined; const told = o => ev.push({ e: 'vface', x: a.x, y: a.y, pid, ...o });
  const d = a.dir, f = Number.isInteger(d) && p.f?.[d];
  if (a.t === 'vface') {
    if (a.off) { if (!f) return; delete p.f[d]; if (!Object.keys(p.f).length) delete p.f; give('vface', 1); return told({ on: false }); }
    const l = sidesOf(s, k).filter(q => q.fits && !q.f && (d == null || q.dir === d)); if (!l.length) return no('No chest or machine beside it'); if (!(s.inv.vface > 0)) return no('You have no Vault interface'); s.inv.vface--; (p.f ||= {})[l[0].dir] = {}; return told({ on: true, dir: l[0].dir });
  }
  if (!f) return; if (a.t === 'vback') { if (a.on === true) f.back = 1; else delete f.back; return told({ set: true }); }
  if (!known(a.item) || isFull(a.item)) return; const l = { ...f.in }; if (a.on === true) { if (!own(l, a.item) && Object.keys(l).length >= MOST) return no('That is enough for one interface'); l[a.item] = Number.isInteger(a.leave) ? Math.max(0, Math.min(1e6, a.leave)) : l[a.item] || 0; } else delete l[a.item];
  if (Object.keys(l).length) f.in = l; else delete f.in; told({ set: true });
}
// The interfaces as lines for the pipes to work through (pipes.js, flow). Picked things go out of the Vault, and the rest comes back if that is switched on. What was sent in never comes back.
export function lines(s) {
  const l = []; for (const id in s.machines) { const v = s.machines[id]; if (v.kind !== 'vault' || v.dolly || !v.net?.faces.length || !Vt.on(s, v)) continue;
    for (const { k, m, f } of v.net.faces) { if (s.machines[m.id] !== m || m.dolly) continue; const to = f.in && Object.keys(f.in).length > 0, back = !!f.back; if (!to && !back) continue; const pick = f.in || {};
      l.push({ face: true, pipes: [k], ends: [v, m], takes: new Set([...(to ? [v] : []), ...(back ? [m] : [])]), gives: new Set([...(to ? [m] : []), ...(back ? [v] : [])]), pushes: new Set([v, m].filter(c => c.box && m.box)), moves: FACE_MOVES, may: (c, i) => c === v ? own(pick, i) ? Math.max(0, (v.box[i] || 0) - pick[i]) : 0 : own(pick, i) ? 0 : c.box?.[i] || 0 }); } }
  return l;
}
// ---------- saves
const cleanBox = (b, all, num) => { const o = {}; for (const i of all) if (!isFull(i) && b?.[i] >= 1) o[i] = Math.floor(num(b[i], 0, 1e9)); return o; };
const cleanCell = (c, all, num) => c && typeof c === 'object' && own(CELLS, c.t ?? '') ? { t: c.t, box: cleanBox(c.box, all, num) } : null;
export function cleanCells(m, all, num) { const o = {}; for (let n = 0; n < slots(m); n++) { const c = cleanCell(m.cells?.[n], all, num); if (c) o[n] = c; } return o; }
export const cleanLine = p => { const f = {}; for (let d = 0; d < 5; d++) { const q = p?.f?.[d]; if (!q || typeof q !== 'object') continue; const l = Object.entries(q.in && typeof q.in === 'object' ? q.in : {}).filter(([i, n]) => known(i) && !isFull(i) && n >= 0).slice(0, MOST); f[d] = { ...(l.length ? { in: Object.fromEntries(l.map(([i, n]) => [i, Math.min(1e6, Math.floor(n))])) } : {}), ...(q.back ? { back: 1 } : {}) }; } return Object.keys(f).length ? { f } : {}; };
// A Vault from when cells only made room in it and its things lay loose. Its cells share out what it held, the biggest first, and keep all of it even past what fits in a cell now. It stays a Vault that pipes reach (old), and a drive lies in it.
export function renew(m, all, num) {
  const l = (Array.isArray(m.cells) ? m.cells : []).filter(c => own(CELLS, c ?? '')).slice(0, OLD_SLOTS).map(t => ({ t, box: {} })), box = cleanBox(m.box, all, num), order = [...l].sort((a, b) => b.t < a.t ? -1 : 1);
  for (const i in box) { let left = box[i]; for (const c of order) { const k = Math.min(left, space(c, i)); if (k > 0) { c.box[i] = (c.box[i] || 0) + k; left -= k; } } if (left && order.length) { const c = order.reduce((a, b) => own(b.box, i) && !own(a.box, i) ? b : a); c.box[i] = (c.box[i] || 0) + left; } }
  return { cells: Object.fromEntries(l.map((c, n) => [n, c])), loose: order.length ? {} : box };
}
// Last of all when a world is opened: every full cell someone carries has its things, each only once, and things whose cell went missing get one back.
export function restore(s, o, all, num) {
  const recs = {}; for (const i of R.FULL_KEYS) { const c = cleanCell(o.cellbox?.[i], all, num); if (c && c.t === tierOf(i)) recs[i] = c; } const seen = new Set(), keep = i => { if (!recs[i] || seen.has(i)) return false; seen.add(i); return true; };
  const bag = b => { for (const i in b || {}) if (isFull(i)) { if (b[i] > 0 && keep(i)) b[i] = 1; else delete b[i]; } }; bag(s.inv); for (const p of [...Object.values(s.players), ...Object.values(s.guests || {})]) bag(p.own?.inv); for (const k of Object.values(s.packs || {})) bag(k.inv);
  for (const m of Object.values(s.machines)) { if (!Vt.is(m) && m.link == null) bag(m.box); bag(m.store); } for (const k in s.links || {}) bag(s.links[k].box); s.drops = s.drops.filter(d => !isFull(d.item) || (d.n > 0 && keep(d.item) && (d.n = 1)));
  for (const i in recs) if (!seen.has(i)) { const h = Object.values(s.players)[0]; if (S.canCarry(s, i)) s.inv[i] = 1; else s.drops.push({ item: i, n: 1, x: h?.x ?? R.SPAWN.x + .5, y: h?.y ?? R.SPAWN.y + .5, age: 0 }); } if (Object.keys(recs).length) s.cellbox = recs; S.tidyAll(s); link(s);
}
