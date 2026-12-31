import * as Tr from './trash.js';
import * as Ke from './kettle.js';
import * as Mk from './makers.js'; import * as Fu from './fuels.js';
// Pipes. They lie on a layer of their own, s.tubes (tile -> { sides }), so anything can stand on top of them and a cable can share the tile.
// A line is every pipe joined to another, and whatever its open sides touch. Each side has a setting, by direction (0 right, 1 left, 2 down, 3 up, 4 the machine standing on it):
// auto = joined, and goods go whichever way they are needed (how every pipe worked before). in = only into the pipe. out = only out of the pipe. off = closed.
import * as R from './rules.js'; import * as S from './sim.js';
const D5 = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]]; export const MODES = ['auto', 'in', 'out', 'off'];
const T = s => s.tubes ||= {}, step = (k, i) => { const x = k % R.W + D5[i][0], y = (k / R.W | 0) + D5[i][1]; return x < 0 || x >= R.W || y < 0 ? -1 : S.key(x, y); }, across = i => i ^ 1;
export const sideOf = (p, i) => p?.sides?.[i] || 'auto';
const things = s => { const at = new Map(); for (const m of Object.values(s.machines)) if (S.joins(m)) at.set(S.key(m.x, m.y), m); return at; };
const joined = (s, k, i) => { const o = T(s)[step(k, i)]; return i < 4 && !!o && sideOf(T(s)[k], i) !== 'off' && sideOf(o, across(i)) !== 'off'; };
// pipes = tiles, ends = machines. takes = may go into the pipes, gives = may be filled by them, pushes = a chest told to send everything on.
export function lines(s) {
  const at = things(s), done = new Set(), out = [];
  for (const k0 of Object.keys(T(s)).map(Number)) { if (done.has(k0)) continue; const L = { pipes: [], ends: [], takes: new Set(), gives: new Set(), pushes: new Set() }, q = [k0]; done.add(k0);
    while (q.length) { const k = q.pop(), p = T(s)[k]; L.pipes.push(k); for (let i = 0; i < 5; i++) { const o = step(k, i), m = at.get(o), M = sideOf(p, i); if (joined(s, k, i) && !done.has(o)) { done.add(o); q.push(o); } if (!m || M === 'off' || (i < 4 && T(s)[o])) continue; if (!L.ends.includes(m)) L.ends.push(m); if (M !== 'out') L.takes.add(m); if (M !== 'in') L.gives.add(m); if (M === 'in') L.pushes.add(m); } }
    out.push(L); }
  return out;
}
export const lineOf = (s, m) => lines(s).find(L => L.pipes.includes(m) || L.ends.includes(m)); // a machine, or a tile with a pipe on it
export function flow(s, ev, { loaded, given }) {
  
  for (const { pipes, ends, takes, gives, pushes } of lines(s)) {
    if (Tr.eat(s, ends, takes, gives)) ev.push({ e: 'flow', k: pipes[0] });
    const chests = ends.filter(m => m.box).sort((a, b) => a.id - b.id); if (!chests.length) continue; const from = chests.filter(c => takes.has(c)), to = chests.filter(c => gives.has(c)), count = (l, i) => l.reduce((n, c) => n + (c.box[i] || 0), 0); const held = i => count(from, i); let moved = false;
    const take = (i, n) => { for (const c of from) { const k = Math.min(n, c.box[i] || 0); if (k) { c.box[i] -= k; n -= k; if (!c.box[i]) delete c.box[i]; } } }, room = (l, i) => l.find(c => c.box[i]) || l.find(c => Object.keys(c.box).length < R.chestRoom(c));
    for (const m of ends) {
      if (m.box) continue;
      const i = takes.has(m) && Object.keys(m.store).find(i => m.store[i] > 0), c = i && room(to, i); if (c) { const n = Math.min(R.PIPE_MOVES, m.store[i]); m.store[i] -= n; if (m.kind === 'trough') given(s, i, n, m.x, m.y, ev); c.box[i] = (c.box[i] || 0) + n; moved = true; }
      if (!gives.has(m)) continue;
      if (S.cooks(m) && m.auto && !m.next?.length && loaded(m) < 3) { for (const w of R.waysOf(m.recipe)) { const r = R.RECIPES[w]; if (r && S.unlocked(s, r) && S.mixes(m, r) && (!r.hot || S.powerOf(s, m).volts) && count(chests, r.out) < R.PIPE_KEEP) { const c = S.costIn(s, m, r); if (Object.keys(c).every(k => count(from, k) >= c[k])) { for (const k in c) take(k, c[k]); if (!m.queue) m.recipe = w; if (w === m.recipe) { m.queue++; if (c !== r.in) S.addDry(m, 1); } else m.next = [{ r: w, n: 1, ...(c !== r.in ? { dry: 1 } : {}) }]; moved = true; break; } } } }
      if (m.kind === 'dynamo' && Fu.count(m) < 10) { const i = Fu.PIPED.find(i => held(i) > (i === 'seedoil' && ends.some(o => gives.has(o) && S.wantsOil(s, o)) ? R.STEEL_OIL : 0)); if (i) { take(i, 1); Fu.add(m, i, 1); moved = true; } }
      if (m.kind === 'kettle' && Ke.keeps(m) && count(chests, R.mealKey(m.dish.a, m.dish.b)) < R.PIPE_KEEP && Ke.refill(m, held, take)) moved = true;
      if (Mk.is(m) && Mk.fromPipes(m, held, take)) moved = true;
    }
    // A chest set to "into the pipe" sends what it holds to the other chests.
    for (const c of chests) { if (!pushes.has(c)) continue; const l = to.filter(o => !pushes.has(o)), i = Object.keys(c.box).find(i => c.box[i] > 0 && room(l, i)); if (!i) continue; const o = room(l, i), n = Math.min(R.PIPE_MOVES, c.box[i]); c.box[i] -= n; if (!c.box[i]) delete c.box[i]; o.box[i] = (o.box[i] || 0) + n; moved = true; }
    if (moved) ev.push({ e: 'flow', k: pipes[0] });
  }
}
// For the panel: every side of the pipe on this tile that touches something, what it is set to and what it could be. A machine with a pipe under it is reached only from that pipe, through its side 4.
export function sidesOf(s, k) { const at = things(s), p = T(s)[k]; if (!p) return []; return D5.map((_, dir) => { const o = step(k, dir), pipe = dir < 4 && !!T(s)[o], m = (!pipe && at.get(o)) || null; return { dir, id: m?.id ?? null, pipe, name: m ? S.nameOf(m) : pipe ? 'Pipe' : null, mode: pipe && sideOf(T(s)[o], across(dir)) === 'off' ? 'off' : sideOf(p, dir), modes: m ? MODES : ['auto', 'off'] }; }); }
export function setSide(s, k, dir, mode) {
  const Q = Number.isInteger(dir) && sidesOf(s, k)[dir]; if (!Q || !Q.modes.includes(mode)) return false; const put = (p, i, v) => { const l = { ...p.sides }; if (v === 'auto') delete l[i]; else l[i] = v; if (Object.keys(l).length) p.sides = l; else delete p.sides; };
  put(T(s)[k], dir, mode); if (Q.pipe) { const o = T(s)[step(k, dir)]; if (mode === 'off') put(o, across(dir), 'off'); else if (sideOf(o, across(dir)) === 'off') put(o, across(dir), 'auto'); } return true;
}
export function whyNotPipe(s, x, y) { const I = R.ISLANDS[S.isleAt(x, y)]; return I?.floor || I?.boss ? 'Not here' : !S.tileAt(s, x, y) ? 'Pipes need land under them' : T(s)[S.key(x, y)] ? 'There is a pipe here already' : s.inv.pipe > 0 ? null : 'Not enough pipes'; }
export function layPipe(s, x, y, ev) { s.inv.pipe--; T(s)[S.key(x, y)] = {}; ev.push({ e: 'pipe', x, y, on: true }); }
export function liftPipe(s, k, back, ev) { if (!T(s)[k]) return; delete s.tubes[k]; for (let i = 0; i < 4; i++) { const o = s.tubes[step(k, i)]; if (sideOf(o, across(i)) === 'off') { delete o.sides[across(i)]; if (!Object.keys(o.sides).length) delete o.sides; } } const x = k % R.W, y = k / R.W | 0; if (R.TILES[S.tileAt(s, x, y)]?.grows && !s.nodes[k] && !s.floors[k] && !s.beds[k] && !Object.values(s.machines).some(m => m.x === x && m.y === y)) s.nodes[k] = { k: null, hp: 0, t: R.SPROUT }; back('pipe'); ev.push({ e: 'pipe', x, y, on: false }); }
export const cleanTube = p => { const o = {}; for (let i = 0; i < 5; i++) if (MODES.indexOf(p?.sides?.[i]) > 0) o[i] = p.sides[i]; return Object.keys(o).length ? { sides: o } : {}; };
// Laying while walking: p.lay is 'pipe' while it is on.
export function unroll(s, p, pid, ev) { if (p.lay !== 'pipe' || p.ride) return; if (!(s.inv.pipe > 0)) { ev.push({ e: 'no', pid, why: 'Out of pipes' }); p.lay = null; return; } const x = Math.floor(p.x), y = Math.floor(p.y); if (!whyNotPipe(s, x, y)) layPipe(s, x, y, ev); }
