import * as Pp from './pipepick.js';
import * as Vt from './vault.js'; import * as Vn from './vaultnet.js';
import * as Lk from './locks.js'; import * as Tr from './trash.js'; import * as Mc from './moonchest.js';
import * as Ke from './kettle.js';
import * as Mk from './makers.js'; import * as Fu from './fuels.js';
// Pipes. They lie on a layer of their own, s.tubes (tile -> { sides }), so anything can stand on top of them and a cable can share the tile.
// A line is every pipe joined to another, and whatever its open sides touch. Each side has a setting, by direction (0 right, 1 left, 2 down, 3 up, 4 the machine standing on it):
// auto = joined, and goods go whichever way they are needed (how every pipe worked before). in = only into the pipe. out = only out of the pipe. off = closed. In or out toward a machine that stands on a pipe ends the line there, so a furnace can have ore from one side and give bars to the other.
import * as R from './rules.js'; import * as S from './sim.js';
const D5 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]; export const MODES = ['auto', 'in', 'out', 'off'];
const T = s => s.tubes ||= {}, step = (k, i) => { const x = k % R.W + D5[i][0], y = (k / R.W | 0) + D5[i][1]; return x < 0 || x >= R.W || y < 0 ? -1 : S.key(x, y); }, across = i => i ^ 1;
export const sideOf = (p, i) => p?.sides?.[i] || 'auto';
const things = s => { const at = new Map(); for (const m of Object.values(s.machines)) if (S.joins(m)) at.set(S.key(m.x, m.y), m); return at; };
// Where two pipes meet: 'off' if either is closed. If one is set to in or out and a machine stands on the other, it ends at that machine and the pipes don't join: a = this pipe's setting for the machine over there, b = that pipe's for the machine here.
const way = v => v === 'in' || v === 'out' ? v : null;
const meets = (s, at, k, i) => { const o = step(k, i), q = i < 4 && T(s)[o]; if (!q) return null; const a = sideOf(T(s)[k], i), b = sideOf(q, across(i)); return a === 'off' || b === 'off' ? { off: true } : { a: at.has(o) ? way(a) : null, b: at.has(k) ? way(b) : null }; };
// pipes = tiles, ends = machines. takes = may go into the pipes, gives = may be filled by them, pushes = a chest told to send everything on.
export function lines(s) {
  const at = things(s), done = new Set(), out = [];
  for (const k0 of Object.keys(T(s)).map(Number)) { if (done.has(k0)) continue; const L = { only: new Map(), pipes: [], ends: [], takes: new Set(), gives: new Set(), pushes: new Set() }, q = [k0]; done.add(k0);
    while (q.length) { const k = q.pop(), p = T(s)[k]; L.pipes.push(k); for (let i = 0; i < 5; i++) { const o = step(k, i), m = at.get(o), M = sideOf(p, i), e = meets(s, at, k, i); if (e && !e.off && !e.a && !e.b && !done.has(o)) { done.add(o); q.push(o); } if (!m || M === 'off' || (e && !e.a)) continue; if (!L.ends.includes(m)) L.ends.push(m); if (M !== 'out') { const l = p.only?.[i] || null; L.only.set(m, L.only.has(m) ? Pp.join(L.only.get(m), l) : l); L.takes.add(m); } if (M !== 'in') L.gives.add(m); if (M === 'in') L.pushes.add(m); } }
    out.push(L); }
  return out;
}
export const linesOf = (s, m) => lines(s).filter(L => L.pipes.includes(m) || L.ends.includes(m)); // a machine, or a tile with a pipe on it
export const lineOf = (s, m) => linesOf(s, m).reduce((a, L) => a && a.ends.length >= L.ends.length ? a : L, undefined); // the one with the most on it
// Every recipe of this station, in the order of the list, starting behind the one it made last: so what it has parts for takes turns.
const LIST = {}, listOf = kind => LIST[kind] ||= Object.keys(R.RECIPES).filter(k => !R.RECIPES[k].of && (R.RECIPES[k].at || 'furnace') === kind);
export const turns = m => { const l = listOf(m.kind), i = l.indexOf(R.baseOf(m.recipe)) + 1; return [...l.slice(i), ...l.slice(0, i)].flatMap(R.waysOf); };
export function flow(s, ev, { loaded, given }) {
  // Vault interfaces work like a pipe of their own, between one machine and the Vault, and never rest because there is enough.
  for (const { pipes, ends, takes, gives, pushes, only, face, moves = R.PIPE_MOVES, may = (c, i) => Pp.spare(only, c, i) } of [...(s._still ? s._still.lines ||= lines(s) : lines(s)), ...Vn.lines(s)]) {
    if (Tr.eat(s, ends, takes, gives, may)) ev.push({ e: 'flow', k: pipes[0] });
    const chests = ends.filter(m => m.box && Vt.open(s, m)).sort((a, b) => a.id - b.id); if (!chests.length) continue; const from = Mc.once(chests.filter(c => takes.has(c))), to = Mc.once(chests.filter(c => gives.has(c))), count = (l, i) => l.reduce((n, c) => n + (c.box[i] || 0), 0); const held = i => from.reduce((n, c) => n + may(c, i), 0); let moved = false;
    const take = (i, n) => { for (const c of from) { const k = Math.min(n, may(c, i)); if (k) { Lk.take(c, i, k); n -= k; } } }, room = (l, i) => Lk.spot(l, i, R.chestRoom), enough = i => !face && count(chests, i) >= R.PIPE_KEEP;
    for (const m of ends) {
      if (m.box) continue;
      const i = takes.has(m) && Object.keys(m.store).find(i => m.store[i] > 0), c = i && room(to, i); if (c) { const n = Lk.put(c, i, Math.min(moves, m.store[i])); m.store[i] -= n; if (m.kind === 'trough') given(s, i, n, m.x, m.y, ev); moved = true; }
      if (!gives.has(m)) continue;
      if (S.cooks(m) && m.auto && !m.next?.length && loaded(m) < 3) { for (const w of turns(m)) { const r = R.RECIPES[w]; if (S.unlocked(s, r) && S.mixes(m, r) && (!r.hot || S.heats(m, r, S.powerOf(s, m))) && !enough(r.out)) { const c = S.costIn(s, m, r); if (Object.keys(c).every(k => held(k) >= c[k])) { for (const k in c) take(k, c[k]); if (!m.queue) m.recipe = w; if (w === m.recipe) { m.queue++; if (c !== r.in) S.addDry(m, 1); } else m.next = [{ r: w, n: 1, ...(c !== r.in ? { dry: 1 } : {}) }]; moved = true; break; } } } }
      if (m.kind === 'dynamo' && Fu.count(m) < Fu.topUp(m)) { const i = Fu.PIPED.find(i => held(i) > (i === 'seedoil' && ends.some(o => gives.has(o) && S.wantsOil(s, o)) ? R.STEEL_OIL : 0)); if (i) { const spare = i === 'seedoil' && ends.some(o => gives.has(o) && S.wantsOil(s, o)) ? R.STEEL_OIL : 0, n = Math.min(Fu.pace(m), Fu.topUp(m) - Fu.count(m), held(i) - spare); take(i, n); Fu.add(m, i, n); moved = true; } }
      if (m.kind === 'kettle' && Ke.piped(m, held, take, q => !enough(R.mealKey(q.a, q.b)), R)) moved = true;
      if (Mk.is(m) && Mk.fromPipes(m, held, take)) moved = true;
    }
    // A chest set to "into the pipe" sends what it holds to the other chests.
    for (const c of chests) { if (!pushes.has(c)) continue; const l = to.filter(o => o !== c && (face || !pushes.has(o)) && !Mc.same(o, c)), i = Object.keys(c.box).find(i => may(c, i) > 0 && room(l, i)); if (!i) continue; const o = room(l, i), n = Lk.put(o, i, Math.min(moves, may(c, i))); Lk.take(c, i, n); moved = true; }
    if (moved) ev.push({ e: 'flow', k: pipes[0], ...(face ? { face: true } : {}) });
  }
}
// For the panel: every side of this tile that touches something, what it is set to and what it could be. Works on a tile with a pipe, and on a machine with pipes beside it.
// id = the machine the setting is about. here = that machine stands on this tile, and the pipe next door holds the setting. Modes are always the pipe's: in = out of the machine.
export function sidesOf(s, k) {
  const at = things(s), p = T(s)[k], own = at.get(k); if (!p && !own) return [];
  const l = D5.map((_, dir) => {
    const o = step(k, dir), q = dir < 4 && T(s)[o], m = at.get(o), one = (x, mode, here, pipe) => ({ dir, id: x?.id ?? null, pipe, here, name: x && !here ? S.nameOf(x) : pipe ? 'Pipe' : null, mode, modes: x ? MODES : ['auto', 'off'] });
    if (!p) return q ? one(own, sideOf(q, across(dir)), true, true) : one(null, 'auto', false, false); if (!q) return one(m || null, sideOf(p, dir), false, false);
    const e = meets(s, at, k, dir), here = !!own && (e.b ? true : e.a ? false : !m || (!!own.box !== !!m.box ? !own.box : own.id < m.id)); // between two machines it is about the one that is no chest
    return one(here ? own : m || null, e.off ? 'off' : (here ? e.b : e.a) || 'auto', here, true); });
  return p || l.some(q => q.pipe) ? l : [];
}
// Where pipes may take from a machine: each side that touches it and is not closed or set to only fill it. only = its list, or null for everything.
export function outlets(s, m) { const at = things(s), o = S.key(m.x, m.y), l = []; if (at.get(o) !== m) return l; for (let i = 0; i < 5; i++) { const k = i === 4 ? o : step(o, i ^ 1), p = T(s)[k], M = sideOf(p, i); if (!p || M === 'off' || M === 'out') continue; const e = meets(s, at, k, i); if (e && !e.a) continue; l.push({ k, dir: i, only: p.only?.[i] || null }); } return l; }
const put = (p, i, v) => { const l = { ...p.sides }; if (v === 'auto') delete l[i]; else l[i] = v; if (Object.keys(l).length) p.sides = l; else delete p.sides; };
export function setSide(s, k, dir, mode) {
  const Q = Number.isInteger(dir) && sidesOf(s, k)[dir]; if (!Q || !Q.modes.includes(mode) || (!Q.pipe && Q.id == null)) return false; const p = T(s)[k], o = Q.pipe && T(s)[step(k, dir)];
  if (p) put(p, dir, Q.here && mode !== 'off' ? 'auto' : mode); if (o) put(o, across(dir), Q.here || mode === 'off' || !p ? mode : 'auto'); return true;
}
// Worlds from before kept settings that did nothing, where a pipe had been laid on past a machine. They are taken off, so those lines stay as they were.
export function oldSides(s) { for (const k of Object.keys(T(s)).map(Number)) for (let i = 0; i < 4; i++) if (T(s)[step(k, i)] && way(sideOf(T(s)[k], i))) put(T(s)[k], i, 'auto'); }
export function whyNotPipe(s, x, y) { const I = R.ISLANDS[S.isleAt(x, y)]; return I?.floor || I?.boss ? 'Not here' : !S.tileAt(s, x, y) ? 'Pipes need land under them' : T(s)[S.key(x, y)] ? 'There is a pipe here already' : s.inv.pipe > 0 ? null : 'Not enough pipes'; }
export function layPipe(s, x, y, ev) { const k = S.key(x, y); s.inv.pipe--; if (!things(s).has(k)) for (let i = 0; i < 4; i++) { const o = T(s)[step(k, i)]; if (way(sideOf(o, across(i)))) put(o, across(i), 'auto'); } T(s)[k] = {}; ev.push({ e: 'pipe', x, y, on: true }); }
export function liftPipe(s, k, back, ev) { if (!T(s)[k]) return; delete s.tubes[k]; for (let i = 0; i < 4; i++) { const o = s.tubes[step(k, i)]; if (sideOf(o, across(i)) === 'off') { delete o.sides[across(i)]; if (!Object.keys(o.sides).length) delete o.sides; } } const x = k % R.W, y = k / R.W | 0; if (R.TILES[S.tileAt(s, x, y)]?.grows && !s.nodes[k] && !s.floors[k] && !s.beds[k] && !Object.values(s.machines).some(m => m.x === x && m.y === y)) s.nodes[k] = { k: null, hp: 0, t: R.SPROUT }; back('pipe'); ev.push({ e: 'pipe', x, y, on: false }); }
// Every pipe that comes up with the one on this tile: its line, and single pieces under a machine beside it that would be left with nothing to do.
export function wholeLine(s, k) {
  const all = lines(s), L = all.find(L => L.pipes.includes(k)); if (!L) return []; const out = new Set(L.pipes), one = new Set(all.filter(o => o.pipes.length === 1).map(o => o.pipes[0]));
  for (const q of L.pipes) for (let i = 0; i < 4; i++) { const o = step(q, i); if (one.has(o) && sideOf(T(s)[q], i) !== 'off' && sideOf(T(s)[o], across(i)) !== 'off') out.add(o); } return [...out];
}
export const cleanTube = p => { const o = {}; for (let i = 0; i < 5; i++) if (MODES.indexOf(p?.sides?.[i]) > 0) o[i] = p.sides[i]; const only = Pp.clean(p?.only); return { ...(Object.keys(o).length ? { sides: o } : {}), ...(only ? { only } : {}) }; };
// Laying while walking: p.lay is 'pipe' while it is on.
export function unroll(s, p, pid, ev) { if (p.lay !== 'pipe' || p.ride) return; if (!(s.inv.pipe > 0)) { ev.push({ e: 'no', pid, why: 'Out of pipes' }); p.lay = null; return; } const x = Math.floor(p.x), y = Math.floor(p.y); if (!whyNotPipe(s, x, y)) layPipe(s, x, y, ev); }
