// The backpack Wick drops when the flame goes out: s.packs, id -> { id, who, x, y, inv, slots, lunch, at, on }.
// It holds everything but what is worn. Only its owner can empty it, by walking over it. A friend can carry it: on is who has it.
// It lies on one block, never under anything, and moves over when that block is built on or taken away. Nothing ever removes a full one.
import * as S from './sim.js'; import * as R from './rules.js';
const W = R.W, TOUCH = .9, HANDS = 1.4, TOLD = 600, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const all = s => Object.values(s.packs || {}), some = o => Object.keys(o).some(i => o[i] > 0);
export const packsOf = (s, pid) => all(s).filter(k => k.who === pid).sort((a, b) => b.at - a.at);
export const carried = (s, pid) => all(s).find(k => k.on === pid);
// Someone else's backpack that this player could pick up right now.
export const packBy = (s, p, pid) => p.ride || carried(s, pid) ? null : all(s).find(k => k.who !== pid && !k.on && Math.hypot(k.x + .5 - p.x, k.y + .5 - p.y) < HANDS) || null;
// What the owners of the bag in s.inv have lying about, so nothing there is only one of gets made or given twice.
const mine = (s, k) => { const p = s.players[k.who]; return p ? (p.own ? p.own.inv === s.inv : !Object.values(s.players).some(q => q.own && q.own.inv === s.inv)) : false; };
export const inPacks = (s, i, every) => all(s).reduce((n, k) => n + (every ? !mine(s, k) : mine(s, k)) * (k.inv[i] || 0), 0);
export const spareIn = (s, i) => all(s).reduce((n, k) => n + (k.inv[i] || 0), 0);

// ---------- where it lies
// A boss sleeps in the middle of its room and wakes when someone comes close, so that part counts as covered until it is beaten.
const bed = (s, x, y) => Object.entries(R.BOSSES).some(([k, B]) => { const I = R.ISLANDS[B.isle]; return !s.beaten[k] && Math.hypot(I.cx - x, I.cy - y) < 3.8; });
const props = new Set(Object.values(R.BOSSES).flatMap(B => [B, ...(B.parts || [])]).flatMap(B => [...(B.rocks || []), ...(B.lamps || [])]).map(q => q.join())); // boulders and lamps in their rooms
const onStairs = (x, y) => { const q = S.STAIRS[S.isleAt(x, y)]; return !!q && Object.values(q).some(([a, b]) => Math.abs(a - x) < 2 && Math.abs(b - y) < 2); };
let spots; const fixed = () => spots ||= new Set([...Object.values(S.SPOTS), ...Object.values(S.SHRINE_AT), ...Object.values(S.HATCH), ...Object.values(S.SECRET_AT)].map(q => S.key(...q)));
function open(s, x, y, but) { const k = S.key(x, y), n = s.nodes[k]; return !!S.tileAt(s, x, y) && !n?.k && !s.beds[k]?.crop && !S.isBeacon(x, y) && !S.chestHere(s, x, y) && !fixed().has(k) && !props.has(x + ',' + y) && !Object.values(s.machines).some(m => m.x === x && m.y === y) && !all(s).some(q => q !== but && !q.on && q.x === x && q.y === y); }
const free = (s, x, y, but) => open(s, x, y, but) && !onStairs(x, y) && !bed(s, x, y);
const round = (x, y, r, fn) => { for (let b = Math.floor(y - r); b <= y + r; b++) for (let a = Math.floor(x - r); a <= x + r; a++) if (a >= 0 && b >= 0 && a < W && b < R.H) fn(a, b); };
// The free block nearest to x, y: first on the ground you can walk to from there, then anywhere.
export function lieAt(s, x, y, from = [x, y], but) {
  const tx = Math.floor(x), ty = Math.floor(y); if (free(s, tx, ty, but)) return [tx, ty];
  const far = (a, b) => Math.hypot(a + .5 - x, b + .5 - y), fx = Math.floor(from[0]), fy = Math.floor(from[1]); let best = null, d = 1e9;
  for (const ok of [free, open]) { if (S.tileAt(s, fx, fy)) { const seen = new Set([S.key(fx, fy)]), q = [[fx, fy]]; for (let i = 0; i < q.length && i < 6000; i++) { const [a, b] = q[i], l = far(a, b); if (l < d && ok(s, a, b, but)) { d = l; best = [a, b]; } for (const [u, v] of D4) { const k = S.key(a + u, b + v); if (!seen.has(k) && S.tileAt(s, a + u, b + v)) { seen.add(k); q.push([a + u, b + v]); } } } if (best) return best; }
    for (const r of [3, 12, 40]) { const home = S.reachSet(s); round(x, y, r, (a, b) => { const l = far(a, b) + (home.has(S.key(a, b)) ? 0 : 6); if (l < d && ok(s, a, b, but)) { d = l; best = [a, b]; } }); if (best) return best; } }
  return lieAt(s, R.SPAWN.x, R.SPAWN.y, undefined, but);
}

// ---------- dropping, collecting, carrying
// Called where Wick falls, before waking somewhere else. Says how it went in the 'out' event.
export function fall(s, p, pid, ev) { return S.as(s, pid, () => {
  putDown(s, p, pid, ev); if (p.own ? p.own.inv !== s.inv : Object.values(s.players).some(q => q.own && q.own.inv === s.inv)) return null; // never empty someone else's bag
  S.tidy(s); const on = new Set(R.WORN_IN.map(k => S.wears(s, p, k)).filter(Boolean)), inv = {}; for (const i in s.inv) { const n = s.inv[i] - (on.has(i) ? 1 : 0); if (n > 0) { inv[i] = n; s.inv[i] -= n; } } if (!some(inv)) return null;
  const solid = S.tileAt(s, Math.floor(p.x), Math.floor(p.y)), from = solid || p.lx == null ? [p.x, p.y] : [p.lx, p.ly], [x, y] = lieAt(s, p.x, p.y, from), id = s.nextId++;
  const k = (s.packs ||= {})[id] = { id, who: pid, x, y, inv, slots: [...(s.bag || [])], at: s.time, ...(inv.lunch && s.lunch ? { lunch: [...s.lunch] } : {}) }; S.tidy(s); p.mine = p.line = null; p.lay = null; ev.push({ e: 'packdown', x: x + .5, y: y + .5, pid }); return k;
}); }
function collect(s, k, p, pid, ev) { return S.as(s, pid, () => {
  if (!mine(s, k)) return; const rank = i => R.ITEMS[i].gear ? 0 : R.KEEP(i) ? 1 : R.PLACE[i] ? 2 : 3, got = []; let left = 0;
  for (const i of Object.keys(k.inv).sort((a, b) => rank(a) - rank(b))) { let n = k.inv[i]; const other = i === 'lunch' && s.inv.lunch > 0 && String(s.lunch) !== String(k.lunch); if (i === 'lunch') n = Math.min(n, R.LUNCHES - (s.inv.lunch || 0)); if (!(n > 0) || other || !S.canCarry(s, i)) { left++; continue; } if (i === 'lunch' && k.lunch) s.lunch = [...k.lunch]; s.inv[i] = (s.inv[i] || 0) + n; got.push(i); if ((k.inv[i] -= n) > 0) left++; else delete k.inv[i]; }
  if (got.length) { p.safe = Math.max(p.safe, 2); /* a moment to get away from whatever is still there */ const b = s.bag ||= []; k.slots?.forEach((i, n) => { if (i && got.includes(i) && n < S.roomIn(s) && b[n] == null && !b.includes(i)) b[n] = i; }); S.tidy(s); p.known && ev.push({ e: 'gotpack', pid, n: got.length, left, x: k.x + .5, y: k.y + .5 }); }
  else if (s.time >= (p._told || 0)) { p._told = s.time + 6; ev.push({ e: 'packfull', pid }); }
  if (!some(k.inv)) delete s.packs[k.id];
}); }
export function putDown(s, p, pid, ev) { const k = carried(s, pid); if (!k) return; const solid = S.tileAt(s, Math.floor(p.x), Math.floor(p.y)); delete k.on; [k.x, k.y] = lieAt(s, p.x, p.y, solid || p.lx == null ? [p.x, p.y] : [p.lx, p.ly], k); ev?.push({ e: 'putdown', pid, x: k.x + .5, y: k.y + .5 }); }
// Picks up a friend's backpack, or puts it down.
export function lug(s, p, pid, ev) { if (carried(s, pid)) return p.ride ? null : putDown(s, p, pid, ev); const k = packBy(s, p, pid); if (k) { k.on = pid; ev.push({ e: 'lug', pid, x: p.x, y: p.y }); } }
export function step(s, dt, ev) {
  if (!s.packs) return; const beat = Math.floor(s.time * 2) !== Math.floor((s.time - dt) * 2);
  for (const k of all(s)) {
    if (!s.packs[k.id]) continue; const q = k.on && s.players[k.on]; if (k.on && !q) delete k.on;
    if (q && beat && S.tileAt(s, Math.floor(q.x), Math.floor(q.y))) { k.x = Math.floor(q.x); k.y = Math.floor(q.y); }
    if (!q && beat && !open(s, k.x, k.y, k)) [k.x, k.y] = lieAt(s, k.x + .5, k.y + .5, undefined, k);
    const p = s.players[k.who]; if (p && !p.ride && s.time - k.at > .8 && (q ? Math.hypot(q.x - p.x, q.y - p.y) < HANDS : Math.hypot(k.x + .5 - p.x, k.y + .5 - p.y) < TOUCH)) collect(s, k, p, k.who, ev);
  }
}
// A friend goes home: what they carried is put down, and what the world needs to go on goes back to the host.
export function parted(s, id) { const p = s.players[id]; if (p) putDown(s, p, id); handOver(s, id); }
export function handOver(s, id) { for (const k of packsOf(s, id)) { for (const i in k.inv) if (S.ONE(i)) { s.inv[i] = (s.inv[i] || 0) + k.inv[i]; delete k.inv[i]; } if (!some(k.inv)) delete s.packs[k.id]; } }
export function rename(s, was, id) { for (const k of all(s)) { if (k.who === was) k.who = id; if (k.on === was) k.on = id; } }

// ---------- finding it again
// Where to walk: the backpack itself, the stairs on the way to it, or the mine it lies in.
export function wayTo(s, k, p) {
  const I = R.ISLANDS[S.isleAt(k.x, k.y)], F = S.floorOf(p), at = q => ({ x: q[0], y: q[1] }); if (!I?.floor) return F ? at(S.STAIRS[R.floorId(F.mine, F.floor)].up) : { x: k.x, y: k.y };
  if (!F) return at(S.HATCH[I.mine]); if (F.mine === I.mine && F.floor === I.floor) return { x: k.x, y: k.y }; return at(S.STAIRS[R.floorId(F.mine, F.floor)][F.mine === I.mine && F.floor < I.floor ? 'down' : 'up']);
}
// The next thing to do, for ten minutes after falling, or for as long as a pickaxe or a blade is in there.
export function packGoal(s, pid) { const p = s.players[pid], k = p && packsOf(s, pid).find(k => s.time - k.at < TOLD || Object.keys(k.inv).some(i => R.ITEMS[i].gear)); if (!k) return null; const I = R.ISLANDS[S.isleAt(k.x, k.y)]; return { text: I?.floor ? `Get your backpack from ${I.name.replace(/^The /, 'the ')}` : 'Get your backpack back', at: wayTo(s, k, p), pack: true }; }
export const onMap = s => all(s).map(k => { const I = R.ISLANDS[S.isleAt(k.x, k.y)], q = I?.floor ? S.HATCH[I.mine] : [k.x, k.y]; return { who: k.who, x: q[0] + .5, y: q[1] + .5 }; });

// ---------- loading
export function restore(s, o, num) {
  for (const k of Object.values(o.packs || {}).slice(0, 200)) { if (!k || typeof k !== 'object' || typeof k.who !== 'string' || !/^[a-z][a-z0-9_]{0,15}$/.test(k.who)) continue; const inv = {}; for (const i in k.inv || {}) if (Object.hasOwn(R.ITEMS, i) && Math.floor(num(k.inv[i])) > 0) inv[i] = Math.floor(num(k.inv[i]));
    const eats = Array.isArray(k.lunch) && k.lunch.length === 2 && k.lunch.every(i => typeof i === 'string' && Object.hasOwn(R.TASTES, i)); if (inv.lunch && !eats) delete inv.lunch; if (!some(inv)) continue;
    const x = num(k.x, 0, W - 1) | 0, y = num(k.y, 0, R.H - 1) | 0, id = s.nextId++, q = (s.packs ||= {})[id] = { id, who: k.who, x, y, inv, slots: Array.isArray(k.slots) ? k.slots.slice(0, 60).map(i => typeof i === 'string' && Object.hasOwn(R.ITEMS, i) ? i : null) : [], at: num(k.at, 0, s.time), ...(eats && inv.lunch ? { lunch: R.sameMeal(...k.lunch) } : {}) }; if (!open(s, x, y, q)) [q.x, q.y] = lieAt(s, x + .5, y + .5, undefined, q); if (q.who.startsWith('g_')) handOver(s, q.who); }
}
