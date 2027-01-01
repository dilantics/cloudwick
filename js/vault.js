// The Vault: one list for everything, and crafting to order. Its numbers and pictures are in vaultart.js, its window in vaultui.js.
// A Vault is a machine with a box like a chest's (m.box), so pipes, totals and quests count what is in it. m.cells = the cells in it, which decide how many kinds fit.
// m.orders = what it is making, first come first served. An order: { id, i: item, n: how many, todo: { step: runs }, pool: what is set aside for it, owe: what it still has to fetch, jobs: [{ k: tile of the furnace, q: step, n: runs }], all: runs at the start }.
// A step is 'c|gear|0' (craft, by its first way), 'r|copper' (smelt) or 'd|copper' (smelt without coal, on electricity).
import * as R from './rules.js'; import * as S from './sim.js'; import * as G from './grid.js'; import * as Lk from './locks.js'; import * as Ti from './tiers.js';
import { CELLS, SLOTS } from './vaultart.js';
export const is = m => m?.kind === 'vault', isDesk = m => m?.kind === 'vterm', ORDERS = 12, MOST = 999;
const own = (o, k) => Object.hasOwn(o, k), known = i => typeof i === 'string' && own(R.ITEMS, i), tile = m => S.key(m.x, m.y), vaults = s => Object.values(s.machines).filter(is), add = (o, i, n) => { o[i] = (o[i] || 0) + n; if (!o[i]) delete o[i]; };
export const room = m => R.chestRoom(m), kinds = m => Object.keys(m.box).length, statOf = m => S.statOf(m);
// Has it got what it needs to run? Standing there it takes nothing: only work does.
export const on = (s, m) => !m.dolly && S.powerOf(s, m).volts >= statOf(m).volts;
// Pipes only reach into a Vault that has power. A chest is always open.
export const open = (s, m) => !is(m) || on(s, m);
// ---------- terminals: beside the Vault, or anywhere on its pipes
const beside = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) <= 1;
export function vaultOf(s, d) { const l = vaults(s).filter(v => !v.dolly), v = l.find(v => beside(v, d)); if (v || !l.length) return v || null; const on = S.linesOf(s, d).flatMap(L => L.ends); return l.find(v => on.includes(v)) || null; }
export const desks = (s, v) => Object.values(s.machines).filter(d => isDesk(d) && vaultOf(s, d) === v);
export const pocketed = s => s.inv.vpocket > 0;
// The Vault a pocket terminal opens: the closest one that has power, else the closest.
export const pocketOf = (s, p) => vaults(s).filter(v => !v.dolly).sort((a, b) => on(s, b) - on(s, a) || Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null;
// Can someone standing here use it? null, or why not. By hand at the Vault itself always works.
export function refuse(s, p, v, near) {
  if (near(v.x, v.y)) return null; const far = pocketed(s) || desks(s, v).some(d => near(d.x, d.y)); return !far ? 'Walk closer to the Vault' : on(s, v) ? null : 'The Vault has no power';
}
// Orders want a terminal and a Vault good enough to craft.
export const canOrder = (s, v) => statOf(v).jobs > 0 && (pocketed(s) || desks(s, v).length > 0);
// ---------- recipes. Every way to make something, each as a step.
const tierCost = (kind, v) => { const c = { ...R.CRAFT[kind].in }; for (const U of R.UPGRADES[kind].slice(0, v)) for (const i in U.cost) c[i] = (c[i] || 0) + U.cost[i]; return c; };
const stepsMade = new Map();
export function stepOf(q) { let o = stepsMade.get(q); if (o === undefined) stepsMade.set(q, o = readStep(q)); return o; }
function readStep(q) {
  const [t, k, w, z] = String(q).split('|'); if (z != null) return null;
  if (t === 'c') { const T = Ti.asTier(k); if (T) return w === '0' && R.CRAFT[T.kind] ? { q, out: k, n: 1, in: tierCost(T.kind, T.v) } : null; const C = own(R.CRAFT, k) && R.CRAFT[k], c = C && [C.in, ...(C.or || [])][w]; return c && /^\d$/.test(w) ? { q, out: k, n: C.n || 1, in: c, also: C.also } : null; }
  const r = /^[rd]$/.test(t) && w == null && own(R.RECIPES, k) && R.RECIPES[k]; if (!r) return null; const c = { ...r.in }; if (t === 'd') { if (!c.coal || r.carbon) return null; delete c.coal; }
  return { q, out: r.out, n: r.n || 1, in: c, r, k, dry: t === 'd' };
}
const gives = (s, st) => st.r && st.out === 'glass' && S.boon(s, 'sill') ? 2 : st.n;
const SMELTS = {}; const smelts = i => { if (!Object.keys(SMELTS).length) for (const k in R.RECIPES) (SMELTS[R.RECIPES[k].out] ||= []).push(k); const l = own(SMELTS, i) ? SMELTS[i] : []; return l.includes(i) ? [i, ...l.filter(k => k !== i)] : l; };
// What a Vault can make at all: no one-off things, and no upgrade kits, since a better machine is ordered whole.
const plainCraft = (s, i) => own(R.CRAFT, i) && !R.CRAFT[i].once && !own(R.KITS, i) && !R.ITEMS[i].pack && !R.ITEMS[i].glass && !R.ITEMS[i].rod && S.unlocked(s, R.CRAFT[i]);
const tierCraft = (s, i) => { const T = Ti.asTier(i); return !!T && own(R.CRAFT, T.kind) && plainCraft(s, T.kind) && T.v <= Ti.top(s, { kind: T.kind, v: 0 }); };
export function orderable(s, v, st = stations(s, v)) { const l = []; for (const i in R.CRAFT) if (plainCraft(s, i)) { if (own(R.UPGRADES, i)) l.push(...Ti.offered(s, i).reverse()); else l.push(i); } const on = new Set(l); for (const k in R.RECIPES) { const o = R.RECIPES[k].out; if (!on.has(o) && S.unlocked(s, R.RECIPES[k]) && st.some(m => fits(m, k))) { on.add(o); l.push(o); } } return l.sort(R.byKind); }
// ---------- furnaces and foundries on its pipes
const cookAt = r => r.at || 'furnace', fits = (o, k) => { const r = R.RECIPES[k]; return o.m.kind === cookAt(r) && S.mixes(o.m, r) && (!r.hot || S.heats(o.m, r, o.P)); };
export function stations(s, v) { const l = new Map(); for (const L of S.linesOf(s, v)) if (L.takes.has(v)) for (const m of L.ends) if (S.cooks(m) && L.gives.has(m) && m.auto && !m.off && !l.has(m)) l.set(m, { m, P: S.powerOf(s, m), strong: G.strong(s, m) }); return [...l.values()]; }
// ---------- planning: what it takes to make n of something out of what is in the Vault.
// Returns { ok, todo, uses, made, miss, wants }: runs of each step, what is taken out, the parts made on the way, what is missing, and stations that would help.
export function plan(s, v, item, n, st = stations(s, v)) {
  const stock = v.box, uses = {}, spare = {}, todo = {}, miss = {}, wants = new Set(), log = [], path = new Set(); let left = 3000;
  const put = (o, k, n) => { log.push(o, k, o[k]); o[k] = (o[k] || 0) + n; }, undo = to => { while (log.length > to) { const was = log.pop(), k = log.pop(), o = log.pop(); if (was === undefined) delete o[k]; else o[k] = was; } };
  const ways = i => { if (path.has(i)) return []; const l = []; if (plainCraft(s, i)) [R.CRAFT[i].in, ...(R.CRAFT[i].or || [])].forEach((_, w) => l.push(`c|${i}|${w}`)); else if (tierCraft(s, i)) l.push(`c|${i}|0`);
    for (const k of smelts(i)) { const r = R.RECIPES[k]; if (!S.unlocked(s, r)) continue; const at = st.filter(o => fits(o, k)); if (at.length) l.push((r.in.coal && !r.carbon && at.some(o => o.strong) ? 'd|' : 'r|') + k); else if (!l.length) wants.add(k); } return l; };
  const get = (i, n) => { const a = Math.min(n, spare[i] || 0); if (a) { put(spare, i, -a); n -= a; } const b = Math.min(n, (stock[i] || 0) - (uses[i] || 0)); if (b > 0) { put(uses, i, b); n -= b; } return n <= 0 || make(i, n); };
  const make = (i, n) => {
    const l = left > 0 ? ways(i) : []; if (!l.length) { put(miss, i, n); return false; }
    const go = q => { left--; const P = stepOf(q), y = gives(s, P), runs = Math.ceil(n / y); let ok = true; put(todo, q, runs); path.add(i); for (const k in P.in) ok = get(k, P.in[k] * runs) && ok; path.delete(i); if (runs * y > n) put(spare, i, runs * y - n); for (const k in P.also || {}) put(spare, k, P.also[k] * runs); return ok; };
    if (l.length === 1) return go(l[0]); const at = log.length; for (const q of l) { if (go(q)) return true; undo(at); } return go(l[0]);
  };
  const ok = known(item) && n >= 1 && make(item, n), made = {}; for (const q in todo) { const P = stepOf(q); if (P.out !== item) add(made, P.out, todo[q] * gives(s, P)); }
  for (const o of [uses, todo, miss]) for (const k in o) if (!o[k]) delete o[k]; return { ok: ok && left > 0, todo, uses, made, miss, wants: [...wants].filter(k => miss[R.RECIPES[k].out]) };
}
// The most that can be made right now, up to MOST.
export function most(s, v, item, st = stations(s, v)) { let a = 0, b = MOST; if (!plan(s, v, item, 1, st).ok) return 0; while (a < b) { const c = Math.ceil((a + b) / 2); if (plan(s, v, item, c, st).ok) a = c; else b = c - 1; } return a; }
// ---------- what people do with it
export const ACTS = new Set(['vcell', 'vorder', 'vcancel']);
export function act(s, v, a, p, pid, ev, { no, near, give }) {
  if (!is(v) || v.dolly) return;
  if (a.t === 'vcell') { // cells go in and out at the Vault itself
    if (!near(v.x, v.y)) return no('Walk closer to the Vault'); const l = v.cells ||= [];
    if (a.out) { const c = Number.isInteger(a.n) && l[a.n]; if (!c || c !== a.item) return; if (room(v) - CELLS[c] < kinds(v)) return no('Too much is in it for that'); if (!S.canCarry(s, c)) return no('Your bag is full'); l.splice(a.n, 1); give(c, 1); ev.push({ e: 'stow', id: v.id, out: true, pid }); return; }
    if (!own(CELLS, a.item ?? '') || !(s.inv[a.item] > 0)) return;
    if (l.length >= SLOTS) { // a better one takes the place of the smallest, which comes back
      const k = l.reduce((b, c, n) => CELLS[c] < CELLS[l[b]] ? n : b, 0), old = l[k]; if (CELLS[old] >= CELLS[a.item]) return no('All six slots are full'); l[k] = a.item; s.inv[a.item]--; give(old, 1);
    } else { l.push(a.item); s.inv[a.item]--; } S.tidy(s); ev.push({ e: 'machine', x: v.x, y: v.y, kind: 'vault', id: v.id, cell: true }); return;
  }
  const why = refuse(s, p, v, near); if (why) return no(why);
  if (a.t === 'vcancel') { const o = v.orders?.find(o => o.id === a.o); if (!o) return; o.todo = {}; o.owe = {}; o.jobs = []; o.off = 1; settle(s, v); return; }
  if (!canOrder(s, v) || !known(a.item) || !Number.isInteger(a.n)) return;
  if (a.n < 1 || a.n > MOST) return; if (!on(s, v)) return no('The Vault has no power'); if ((v.orders || []).length >= ORDERS) return no('It has enough to do'); if (!orderable(s, v).includes(a.item)) return;
  if (!start(s, v, a.item, a.n)) return no('Something is missing'); ev.push({ e: 'vorder', id: v.id, item: a.item, n: a.n, pid });
}
function start(s, v, i, n) {
  const P = plan(s, v, i, n); if (!P.ok) return false; for (const k in P.uses) Lk.take(v, k, P.uses[k]);
  (v.orders ||= []).push({ id: v.oid = (v.oid | 0) + 1, i, n, todo: P.todo, pool: { ...P.uses }, owe: {}, jobs: [], all: Object.values(P.todo).reduce((a, b) => a + b, 0) }); return true;
}
export const left = o => Object.values(o.todo).reduce((a, b) => a + b, 0) + o.jobs.reduce((a, j) => a + j.n, 0), runs = (m, k) => (m.queue > 0 && m.recipe === k ? m.queue : 0) + (m.next || []).reduce((n, q) => n + (q.r === k ? q.n : 0), 0);
const stationAt = (s, k) => Object.values(s.machines).find(m => S.cooks(m) && tile(m) === k);
// What its furnaces have finished goes straight to the order, before anyone walking by can pick it up.
function fetch(s, o) { for (const j of o.jobs) { const m = stationAt(s, j.k), P = stepOf(j.q); if (!m || !(m.store[P.out] > 0)) continue; const y = gives(s, P), n = Math.min(j.n, Math.floor(m.store[P.out] / y)); if (n > 0) { add(m.store, P.out, -n * y); add(o.pool, P.out, n * y); j.n -= n; } } if (o.jobs.some(j => j.n <= 0)) o.jobs = o.jobs.filter(j => j.n > 0); }
export function smelted(s, m) { const k = tile(m); for (const v of vaults(s)) for (const o of v.orders || []) if (o.jobs.some(j => j.k === k)) fetch(s, o); }
// Finished and cancelled orders are put away as far as there is room.
function settle(s, v, ev) {
  if (!v.orders) return; for (const o of v.orders) { if (left(o)) continue; for (const i in o.pool) if (own(v.box, i) || kinds(v) < room(v)) { add(v.box, i, o.pool[i]); delete o.pool[i]; } if (!Object.keys(o.pool).length) { if (!o.off && ev) ev.push({ e: 'vdone', id: v.id, x: v.x, y: v.y, item: o.i, n: o.n }); o.gone = 1; } }
  v.orders = v.orders.filter(o => !o.gone); if (!v.orders.length) delete v.orders;
}
// Every tick, while the machines run. The screen reads v.state: 'power', 'full', 'wait' (something it set aside was taken) or nothing.
export function step(s, v, dt, ev) {
  const T = statOf(v); if (!v.orders) { delete v.got; delete v.share; delete v.state; return; } if (v.dolly) return;
  for (const o of v.orders || []) fetch(s, o); const now = (v.orders || []).filter(o => left(o)).slice(0, T.jobs), busy = now.length > 0;
  if (busy) { G.feed(s, v, dt); if (!(v.share > 0)) v.state = 'power'; else if (v.state === 'power') delete v.state; } else { delete v.got; delete v.share; }
  if (busy && v.share > 0) { v.vt = (v.vt || 0) + dt; if (v.vt >= T.every) { v.vt = Math.min(v.vt - T.every, T.every); const st = stations(s, v); let wait = false; for (const o of now) { work(s, v, o, T, st); if (Object.keys(o.owe).length) wait = true; } if (wait) v.state = 'wait'; else delete v.state; } }
  settle(s, v, ev); if (!busy) { if ((v.orders || []).length) v.state = 'full'; else delete v.state; }
}
function work(s, v, o, T, st) {
  // Runs that left a furnace some other way (it was emptied or picked up) are done again, with new materials.
  const due = new Map(); for (const j of o.jobs) { const at = j.k + '|' + j.q; due.set(at, [...(due.get(at) || []), j]); } for (const l of due.values()) { const j = l[0], P = stepOf(j.q), m = stationAt(s, j.k), want = l.reduce((n, q) => n + q.n, 0); let gone = want - (m ? runs(m, P.k) : 0); for (const q of l) { const n = Math.min(gone, q.n); if (n <= 0) continue; q.n -= n; gone -= n; add(o.todo, j.q, n); for (const i in P.in) add(o.owe, i, P.in[i] * n); } } o.jobs = o.jobs.filter(j => j.n > 0);
  for (const i in o.owe) { const n = Math.min(o.owe[i], v.box[i] || 0); if (n > 0) { Lk.take(v, i, n); add(o.pool, i, n); add(o.owe, i, -n); } }
  let made = false; const can = P => Math.min(...Object.keys(P.in).map(i => Math.floor((o.pool[i] || 0) / P.in[i]))), spend = (P, n) => { for (const i in P.in) add(o.pool, i, -P.in[i] * n); };
  for (const q of Object.keys(o.todo)) { const P = stepOf(q), n = Math.min(o.todo[q], can(P)); if (n <= 0) continue;
    if (!P.r) { if (made) continue; const k = Math.min(n, T.lot); spend(P, k); add(o.pool, P.out, P.n * k); for (const i in P.also || {}) add(o.pool, i, P.also[i] * k); add(o.todo, q, -k); made = true; continue; }
    const free = st.filter(x => fits(x, P.k) && (!P.dry || x.P.volts > 0) && !x.m.next?.length && S.loaded(x.m) < 4 && !v.orders.some(a => a.jobs.some(j => j.k === tile(x.m)))); if (!free.length) continue; const each = Math.min(16, Math.ceil(n / free.length)); let rest = n;
    for (const x of free) { const k = Math.min(each, rest); if (k <= 0) break; rest -= k; spend(P, k); S.lineUp(x.m, P.k, k, P.dry ? k : 0); add(o.todo, q, -k); o.jobs.push({ k: tile(x.m), q, n: k }); } }
}
// ---------- saves. What an order had set aside is never lost: an order that makes no sense any more hands it back.
export function clean(m, all, num) {
  const cells = (Array.isArray(m.cells) ? m.cells : []).filter(c => own(CELLS, c ?? '')).slice(0, SLOTS), box = {}; for (const i of all) if (m.box?.[i] >= 1) box[i] = Math.floor(num(m.box[i], 0, 1e9));
  const bag = (o, ok = i => all.includes(i)) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([i, n]) => ok(i) && n >= 1).map(([i, n]) => [i, Math.floor(num(n, 0, 1e9))])), step = q => !!stepOf(q), orders = [];
  for (const o of (Array.isArray(m.orders) ? m.orders : []).slice(0, ORDERS + 4)) { if (!o || !all.includes(o.i)) continue; const todo = bag(o.todo, step); orders.push({ id: num(o.id, 0, 1e9) | 0, i: o.i, n: num(o.n, 1, MOST) | 0, todo, pool: bag(o.pool), owe: bag(o.owe), jobs: (Array.isArray(o.jobs) ? o.jobs : []).filter(j => j && stepOf(j.q)?.r && Number.isInteger(j.k) && j.n >= 1).slice(0, 40).map(j => ({ k: j.k, q: j.q, n: Math.floor(num(j.n, 0, 999)) })), all: Math.max(1, num(o.all, 1, 1e7) | 0), ...(o.off ? { off: 1 } : {}) }); }
  return { box, cells, ...(orders.length ? { orders, oid: Math.max(num(m.oid, 0, 1e9) | 0, ...orders.map(o => o.id)) } : m.oid > 0 ? { oid: num(m.oid, 0, 1e9) | 0 } : {}) };
}
