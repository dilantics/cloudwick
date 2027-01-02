// Power lines. Wires join each other by themselves. A machine is on a line only once a wire is plugged into it. Dynamos also keep their old reach through the air, which can be turned off (d.air).
// What every source gives adds up, in volts. Free power is used first, then coal, and batteries make up what is still missing. Whatever is left over fills them, and a dynamo burns extra coal to top them up.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Fu from './fuels.js'; import * as Wo from './wonders.js'; import { kept } from './away.js';
import { standing, whyNot as noTap } from './taps.js';
const P = R.POWER, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], FREE = { mill: 1, sun: 1, tide: 1, moon: 1, dawnheart: 1 };
const machineAt = (s, x, y) => Object.values(s.machines).find(m => m.x === x && m.y === y);
// Anything that uses power: furnaces, foundries, and any machine marked draws in MACHINES (a rail motor).
export const uses = m => S.cooks(m) || !!R.MACHINES[m.kind].draws;
export const electric = m => uses(m) || m.kind === 'dynamo' || m.kind === 'battery' || !!R.MACHINES[m.kind].source;
const voltsOf = m => S.statOf(m).volts | 0, live = Fu.live;
export const sunUp = s => { const h = S.hour(s); return h < R.DAY.night || h >= R.DAY.dawn; };
export const windAt = (x, y) => P.wind.findLast(b => Math.hypot(x - R.BEACON.x, y - R.BEACON.y) >= b.from);
// What a laid piece is made of, and comes back as.
export const wholeOf = kind => P.wires[kind].whole || kind, partsOf = kind => [wholeOf(kind)];
// What a wire from the bag is once it lies there. Bronze cable and bronze wire in a copper cable are the same piece.
export const laidAs = kind => P.wires[kind]?.as || kind;
// Wire of any metal bites while its line has power, whether or not anything is using it.
export function shocks(s, x, y) { const k = S.key(x, y); if (!P.wires[s.wires?.[k]]?.open) return false; const L = nets(s).all.find(L => L.tiles.has(k)); return !!L && carries(s, L).volts > 0; }
// How many machines a source keeps running right now.
export const gives = (s, m) => m.kind === 'mill' ? windAt(m.x, m.y).n * (S.sky(s) === 'wind' ? P.tailwind : 1) : m.kind === 'sun' ? (sunUp(s) || Wo.shone(s, m.x, m.y) ? P.sun : 0) : m.kind === 'moon' ? (sunUp(s) ? 0 : P.moon) : m.kind === 'tide' ? (S.tideStuck(s, m) ? 0 : P.tide) : m.kind === 'dawnheart' ? 1e6 : 0;
export const holds = m => P.store[m.v | 0];

// The lines as they stand. Kept until something is built or taken away.
export function nets(s) {
  if (s._net?.busy || (s._net && s._still?.net === s._net)) return s._net; // nothing is built halfway through a tick
  const W = s.wires ||= {}, E = s.ends ||= {}; let sig = 0, n = 0; for (const k in W) { sig = (sig * 31 + +k * (P.wires[W[k]].max * 2 + (P.wires[W[k]].open ? 1 : 0)) + (E[k] | 0) * 7919) % 1e9; n++; } const ms = []; for (const id in s.machines) if (electric(s.machines[id])) { ms.push(s.machines[id]); sig = (sig * 31 + +id) % 1e9; } sig = sig + ':' + n + ':' + ms.length;
  if (s._net?.sig === sig && ms.every((m, i) => s._net.ms[i] === m)) return s._net;
  const at = new Map(ms.map(m => [S.key(m.x, m.y), m])), plugs = new Map(), done = new Set(), of = new Map(), all = [];
  for (const k in E) for (let i = 0; i < 5; i++) if (W[k] && E[k] & 1 << i) { const m = at.get(tileBy(+k, i)); if (m) plugs.set(m, [...(plugs.get(m) || []), +k]); }
  for (const k0 of Object.keys(W).map(Number)) {
    if (done.has(k0)) continue; const L = { max: Infinity, wires: 0, tiles: new Set(), ms: [], work: 0 }, q = [k0]; done.add(k0); const go = k => { if (!done.has(k)) { done.add(k); q.push(k); } };
    while (q.length) { const k = q.pop(); L.tiles.add(k); L.wires++; L.max = Math.min(L.max, P.wires[W[k]].max);
      for (let i = 0; i < 4; i++) { const o = tileBy(k, i); if (W[o] && !(E[k] & CUT << i) && !(E[o] & CUT << (i ^ 1))) go(o); }
      for (let i = 0; i < 5; i++) { const m = E[k] & 1 << i && at.get(tileBy(k, i)); if (m && !of.has(m)) { of.set(m, L); L.ms.push(m); for (const o of plugs.get(m)) go(o); } } }
    L.ms.sort((a, b) => a.id - b.id); all.push(L);
  }
  s._net = { sig, ms, all, of, at, dyn: ms.filter(m => m.kind === 'dynamo') }; if (s._still) s._still.net = s._net; return s._net;
}
// s.ends holds one number for a wire's tile. Bits 0 to 3: plugged into the machine right, left, below, above. Bit 4: into the machine standing on it. Bits 5 to 8: cut from the wire on that side.
const CUT = 32, tileBy = (k, i) => { if (i === 4) return k; const x = k % R.W + D4[i][0], y = (k / R.W | 0) + D4[i][1]; return x < 0 || x >= R.W || y < 0 ? -1 : S.key(x, y); };
const bit = (s, k, b, on) => { const v = on ? s.ends[k] | b : s.ends[k] & ~b; if (v) s.ends[k] = v; else delete s.ends[k]; };
// For the panel: every end of the wire on this tile. dir 4 is the tile itself.
export function endsOf(s, x, y) { const k = S.key(x, y), W = s.wires ||= {}, E = s.ends ||= {}, l = []; if (!W[k]) return l; for (let dir = 0, { at } = nets(s); dir < 5; dir++) { const t = tileBy(k, dir), m = at.get(t); if (m) l.push({ dir, wire: false, id: m.id, name: S.nameOf(m), on: !!(E[k] & 1 << dir) }); if (dir < 4 && W[t]) l.push({ dir, wire: true, name: laidName(W[t]), on: !(E[k] & CUT << dir) && !(E[t] & CUT << (dir ^ 1)) }); } return l; }
export function setEnd(s, x, y, dir, wire, on) { const Q = endsOf(s, x, y).find(q => q.dir === dir && q.wire === !!wire); if (!Q || Q.on === !!on) return false; const k = S.key(x, y); if (wire) { bit(s, k, CUT << dir, !on); bit(s, tileBy(k, dir), CUT << (dir ^ 1), !on); } else bit(s, k, 1 << dir, on); return true; }
// The quick way, with a wire in hand: tap a machine to plug it into the wire under or beside it, tap again to unplug it everywhere.
export const wiresBy = (s, m) => { const l = []; for (const i of [4, 0, 1, 2, 3]) { const k = tileBy(S.key(m.x, m.y), i); if (s.wires?.[k]) l.push({ k, b: i === 4 ? 16 : 1 << (i ^ 1) }); } return l; };
export const plugged = (s, m) => wiresBy(s, m).some(({ k, b }) => (s.ends?.[k] | 0) & b);
export function plug(s, m, on = !plugged(s, m)) { s.ends ||= {}; const l = wiresBy(s, m); if (!electric(m) || !l.length) return null; if (!on) for (const { k, b } of l) bit(s, k, b, false); else if (!plugged(s, m)) bit(s, l[0].k, l[0].b, true); return on; }
export function pull(s, k) { s.ends ||= {}; delete s.ends[k]; for (let i = 0; i < 4; i++) if (s.ends[tileBy(k, i)]) bit(s, tileBy(k, i), CUT << (i ^ 1), false); } // a wire was taken up
// ---------- volts. Everything is counted in volts, and volts add up: 16 for copper and four times as much for each metal after it (R.VOLTS). A machine wants the volts of its own metal, a source gives some, and a cable holds only so many.
// Work is volts for a second. A battery's charge and what a source has to give in one tick are both counted that way.
const VT = t => R.VOLTS[t] || 0, tierOf = v => v <= 0 ? 0 : Math.max(1, R.VOLTS.findLastIndex(n => n <= v + 1e-6)), own = m => VT(voltsOf(m)), FULL = 1 - 1e-6;
// What one machine has to get, all of it, to run. A lamp needs next to nothing.
const needs = m => own(m) * (m.kind === 'bulb' ? P.lamp.draw : 1), EPS = 1e-6;
// Without power these still do their plain work at their plain speed: what they hold coal for, or what never needed power. Everything else stops.
export const plain = m => S.cooks(m) || m.kind === 'kettle' || m.kind === 'motor';
// What cooks can turn down: an upgraded furnace, foundry, compressor or kettle on too few volts works as the best older one they are enough for. Else a steel foundry on a bronze dynamo could never make the steel its own dynamo needs.
const steps = m => plain(m) && m.kind !== 'motor' ? R.MACHINES[m.kind].v.slice(0, (m.v | 0) + 1).map(V => V.volts | 0).filter(Boolean).reverse() : [voltsOf(m)];
// The least a recipe that needs power runs on, as a step in R.VOLTS, and whether that is here.
export const heatOf = (m, r) => !S.cooks(m) ? 0 : r?.hot ? R.MACHINES[m.kind].v[r.pot | 0].volts | 0 : steps(m).at(-1) || 0;
export const heats = (m, r, P) => P.volts > 0 && P.volts >= heatOf(m, r);
// A machine that ran a battery dry waits until it holds this many seconds of work again (or half of what it can hold), so it doesn't start and stop all the time.
const REST_SECS = 20;
// What a source gives this moment. The dawn heart is not in here: it fills its cable up to P.heart and never burns it.
const nowOf = (s, m) => m.kind === 'dynamo' ? (live(m) ? P.coal * own(m) * (Fu.cored(m) ? .5 : 1) : 0) : FREE[m.kind] && m.kind !== 'dawnheart' ? gives(s, m) * own(m) : 0;
// What a source counts for against its cable. The weather leaves this alone, so a storm or a windy day never burns a line that was fine. Sun and moon never shine together.
const countOf = (s, m, day) => m.kind === 'mill' ? windAt(m.x, m.y).n * own(m) : m.kind === 'sun' ? (day ? P.sun * own(m) : 0) : m.kind === 'moon' ? (day ? 0 : P.moon * own(m)) : nowOf(s, m);
export const loadOf = (s, L) => Math.max(...[true, false].map(day => L.ms.reduce((n, m) => n + countOf(s, m, day), 0)));
const heart = L => L.ms.some(m => m.kind === 'dawnheart'), charged = L => (L.cells ||= L.ms.filter(m => m.kind === 'battery')).filter(m => m.charge > .01), push = m => VT(voltsOf(m)) * P.push;
const freeOf = (s, L) => { const F = s._net?.free; if (!F) return sumFree(s, L); let v = F.get(L); if (v === undefined) F.set(L, v = sumFree(s, L)); return v; }, sumFree = (s, L) => Math.min(L.max, (heart(L) ? P.heart : 0) + L.ms.reduce((n, m) => m.kind === 'dynamo' ? n : n + nowOf(s, m), 0)), battOf = L => Math.min(L.max, charged(L).reduce((n, b) => n + push(b), 0));
// For the screen and for wire that shocks: what a line carries right now, what its sources count for, and what it holds. Batteries only show when nothing else gives.
export function carries(s, L) { const now = Math.min(L.max, freeOf(s, L) + L.ms.reduce((n, m) => m.kind === 'dynamo' ? n + nowOf(s, m) : n, 0)), load = loadOf(s, L); return { volts: now || battOf(L), load, max: L.max, held: load > L.max + 1e-6 }; }
// More than the line can hold burns out one piece at a time: the one the strongest source is plugged into, and of two alike the one built last.
function burnOut(s, L, m, volts, ev) { for (const { k, b } of wiresBy(s, m)) { if (!((s.ends?.[k] | 0) & b)) continue; const kind = s.wires[k]; delete s.wires[k]; pull(s, k); ev.push({ e: 'burn', x: k % R.W, y: k / R.W | 0, kind, id: m.id, volts, max: L.max }); } }
function tooMuch(s, L, ev) { const load = loadOf(s, L); if (load <= L.max + 1e-6) return; const day = sunUp(s), most = m => Math.max(countOf(s, m, day), countOf(s, m, !day)), m = L.ms.filter(m => most(m) > 0).sort((a, b) => most(b) - most(a) || b.id - a.id)[0]; if (m) burnOut(s, L, m, load, ev); }
// The cable to reach for when a line has to hold this much: the plainest that does.
export const LADDER = ['cable', 'bronzewire', 'steelwire', 'skywire', 'skycable4', 'skycable16', 'voltcable4', 'voltcable16'], fitFor = v => LADDER.find(k => P.wires[k].max >= v - 1e-6) || LADDER.at(-1), laidName = kind => R.ITEMS[wholeOf(kind)].name;
const best = (l, f) => l.reduce((a, b) => (b && (!a || f(b) > f(a)) ? b : a), null);
// The dynamos that get to this machine, through the air or along its line, strongest first.
function reach(s, m) { const Q = s._still; if (Q) { const o = kept(Q.reach, m, () => ({ L: nets(s).of.get(m), dyns: near(s, m, () => true) })); return { L: o.L, dyns: o.dyns.length ? o.dyns.filter(q => live(q.d)) : o.dyns }; } return { L: nets(s).of.get(m), dyns: near(s, m, live) }; }
function near(s, m, live) { const N = nets(s), L = N.of.get(m), l = []; for (const d of N.dyn) { if (!live(d)) continue; const air = d.air !== false && Math.hypot(d.x - m.x, d.y - m.y) <= S.statOf(d).range; if (air || (L && N.of.get(d) === L)) l.push({ d, air }); } l.sort((a, b) => voltsOf(b.d) - voltsOf(a.d)); return l; }
const jarsOf = s => Object.values(s.machines).filter(o => o.kind === 'stormjar'), jarsBy = (s, m) => s._still ? kept(s._still.jars, m, () => jarsNear(s, m)) : jarsNear(s, m), jarsNear = (s, m) => (s._net?.jars || jarsOf(s)).filter(o => Math.hypot(o.x - m.x, o.y - m.y) <= S.statOf(o).range), JAR = () => P.jar * VT(4);
// What could reach a machine if it were the only one at work, for the rules and for the screen. volts is the step in R.VOLTS it would work at, 0 if there is too little for it. sum is the real number. from = the strongest thing feeding it.
export function powerOf(s, m) {
  const can = voltsOf(m); if (!can || !uses(m)) return { volts: 0, from: null, can, gives: 0, sum: 0 }; const jars = jarsBy(s, m), { L, dyns } = reach(s, m), free = L ? freeOf(s, L) : 0, batt = L ? battOf(L) : 0;
  const sum = jars.length * JAR() + dyns.reduce((n, { d, air }) => air ? n + nowOf(s, d) : n, 0) + (L ? Math.min(L.max, free + batt + dyns.reduce((n, { d, air }) => air ? n : n + nowOf(s, d), 0)) : 0);
  const from = jars[0] || best([dyns[0]?.d, ...(free ? L.ms.filter(o => FREE[o.kind] && gives(s, o) > 0) : [])], o => o.kind === 'dawnheart' ? 1e9 : nowOf(s, o)) || (batt ? best(charged(L), push) : null);
  return { volts: steps(m).find(t => sum >= needs(m) * VT(t) / VT(can) * FULL) || 0, from, can, gives: tierOf(sum), sum, batt };
}
// Each tick: begin() counts what there is, feed() hands one machine all it needs or nothing, end() stores what is left. Machines are asked in the order they were built, so on a short line the same ones run every time.
export function begin(s, dt) {
  const N = nets(s); N.busy = true; N.jars = jarsOf(s); N.free = new Map(); N.off = new Map(); N.pool = new Map([...N.dyn.map(d => [d.id, nowOf(s, d) * dt]), ...N.jars.map(j => [j.id, JAR() * dt])]); N.had = new Map(N.pool);
  for (const L of N.all) { L.work = freeOf(s, L) * dt; L.flow = L.max * dt; L.batt = 0; N.had.set(L, L.work); for (const b of charged(L)) N.pool.set(b.id, Math.min(b.charge, push(b) * dt)); }
}
export function feed(s, m, dt, hot) {
  const can = voltsOf(m), had = m.off ? 0 : m.got || Infinity; m.share = 0; delete m.got; if (!can) return 1; const N = nets(s), { L, dyns } = reach(s, m), least = hot && S.cooks(m) ? Math.min(can, heatOf(m, R.RECIPES[m.recipe])) : 0;
  for (const t of steps(m)) {
    if (t < least) break; const need = VT(t) * dt, got = [], enough = () => left <= need * EPS; let left = need, flow = L ? L.flow ?? Infinity : 0;
    const take = (o, line) => { const k = Math.max(0, Math.min(left, N.pool?.get(o.id) || 0, line ? flow : Infinity)); if (!k) return; got.push([o, k, line]); left -= k; if (line) flow -= k; };
    for (const j of jarsBy(s, m)) take(j); const free = L ? Math.max(0, Math.min(left, L.work || 0, flow)) : 0; left -= free; flow -= free;
    for (const { d, air } of dyns) { if (enough()) break; take(d, !air); }
    if (L && !enough()) { const cells = charged(L), has = cells.reduce((n, b) => n + b.charge, 0), most = cells.reduce((n, b) => n + holds(b), 0); if (had >= VT(t) || has >= Math.min(left / dt * REST_SECS, most / 2)) for (const b of cells) { if (enough()) break; take(b, true); } }
    if (!enough()) continue;
    if (L) { L.work -= free; L.flow = flow; } for (const [o, k] of got) { N.pool.set(o.id, N.pool.get(o.id) - k); if (o.kind === 'dynamo') { Fu.spend(o, k / own(o)); } else if (o.kind === 'battery') { o.charge = Math.max(0, o.charge - k); L.batt += k; } }
    m.share = 1; m.got = VT(t); return R.HASTE[t];
  }
  const slow = plain(m) && !hot ? 1 : 0; N.off?.set(m.id, slow ? 2 : 1); return slow;
}
// For a machine's window: the volts it needs, what is left for it when the others have taken theirs, the step it works at (0: none), and who uses the rest when there would be enough without them.
export function gets(s, m, P) {
  const want = own(m), runs = !m.off && m.share > 0 && m.got, by = rivals(s, m), used = by.reduce((n, o) => n + o.got, 0), got = runs || Math.min(want, Math.max(0, P.sum - (m.off ? P.batt : 0) - used));
  return { want, got, step: m.off ? 0 : steps(m).find(t => got >= VT(t) * FULL) || 0, used, by: P.sum - (m.off ? P.batt : 0) >= want * FULL ? by : [] };
}
// The other machines at work on the same power, and whether the cable holds no more than its sources already give.
export function rivals(s, m) { const { L, dyns } = reach(s, m), near = (d, o) => d.air !== false && Math.hypot(d.x - o.x, d.y - o.y) <= S.statOf(d).range; return Object.values(s.machines).filter(o => o !== m && uses(o) && o.kind !== 'bulb' && o.got > 0 && (S.cooks(o) ? o.queue > 0 : o.share > 0) && (L?.ms.includes(o) || dyns.some(({ d, air }) => near(d, o) || (!air ? false : nets(s).of.get(d)?.ms.includes(o))))); }
export function packed(s, m) { const L = nets(s).of.get(m); return !!L && L.max < own(m) && loadOf(s, L) >= L.max - 1e-6; }
// Is there enough here for this machine too, with everyone else at work? Only then does a load go in without coal.
export function strong(s, m) {
  const Q = powerOf(s, m); if (!Q.volts) return false; const { L, dyns } = reach(s, m); if (L && charged(L).reduce((n, b) => n + b.charge, 0) > own(m) * 60) return true;
  let has = Q.sum - Q.batt; for (const id in s.machines) { const o = s.machines[id]; if (o === m || o.off || !uses(o) || o.kind === 'bulb' || !(S.cooks(o) ? o.queue > 0 : o.share > 0)) continue; if (L?.ms.includes(o) || dyns.some(({ d }) => d.air !== false && Math.hypot(d.x - o.x, d.y - o.y) <= S.statOf(d).range)) has -= o.got || own(o); }
  return has >= VT(steps(m).at(-1)) * FULL;
}
// For the screen: the volts a line's sources give right now, and the volts its machines want.
export function supply(s, L) { return { makes: Math.min(L.max, freeOf(s, L) + L.ms.reduce((n, m) => m.kind === 'dynamo' ? n + nowOf(s, m) : n, 0)), wants: L.ms.reduce((n, m) => uses(m) && m.kind !== 'bulb' ? n + own(m) : n, 0) }; }
function fill(L, work) { for (const b of L.ms) { if (b.kind !== 'battery' || work <= 0) continue; const k = Math.min(work, holds(b) - (b.charge || 0)); if (k <= 0) continue; b.charge = (b.charge || 0) + k; work -= k; } return work; }
// Coal into batteries. It costs the same coal as the same work straight from the dynamo, and stops when they are full.
const room = L => L.ms.reduce((n, b) => b.kind === 'battery' ? n + Math.max(0, holds(b) - (b.charge || 0)) : n, 0);
function stokers(s, L, N = nets(s)) { if (room(L) < .01) return []; const cells = L.ms.filter(b => b.kind === 'battery'); return N.dyn.filter(d => live(d) && (N.of.get(d) === L || (d.air !== false && cells.some(b => Math.hypot(d.x - b.x, d.y - b.y) <= S.statOf(d).range)))).sort((a, b) => voltsOf(b) - voltsOf(a)); }
export const stoker = (s, L) => stokers(s, L)[0] || null;
function stoke(s, L, N) { const pool = N.pool; for (const d of pool ? stokers(s, L, N) : []) { const k = Math.min(room(L), pool.get(d.id) || 0); if (k <= 0) continue; pool.set(d.id, pool.get(d.id) - k); Fu.spend(d, k / own(d)); fill(L, k); } }
export function end(s, dt, ev, away) {
  if (s._net) { s._net.busy = false; s._net.jars = s._net.free = null; }
  const N = nets(s); for (const L of N.all) { if (L.work > 0) fill(L, L.work); L.work = 0; stoke(s, L, N); }
  if (N.pool) { if (!away) for (const d of N.dyn) if ((N.pool.get(d.id) ?? 0) < (N.had.get(d.id) || 0) - 1e-9) d.spin = 1; else delete d.spin; // every dynamo that worked turns
    N.pool = N.had = null; }
  if (N.off) { for (const id in s.machines) { const m = s.machines[id], o = N.off.get(m.id); if (o) m.off = o; else if (m.off) delete m.off; } N.off = null; }
  if (away && !away.closed) return; if (!away) for (const L of nets(s).all) tooMuch(s, L, ev); const storm = !away && S.sky(s) === 'storm';
  for (const id in s.machines) { const m = s.machines[id]; if (m.kind !== 'rod480') continue; const every = storm ? P.strike.storm : S.watersAt(s, m.x, m.y).region === 'peaks' ? P.strike.peaks : 0; if (!every) { m.cd = P.strike.storm; continue; } if ((m.cd = Math.min(m.cd, every) - dt) > 0) continue; m.cd = every; let L = nets(s).of.get(m); if (L && L.max < own(m)) { burnOut(s, L, m, own(m), ev); L = null; } const work = P.strike.work * 4 ** (m.v | 0), lost = L ? fill(L, work) : work; ev.push({ e: 'bolt', x: m.x, y: m.y, id: m.id, kept: work - lost }); }
}
// Electric lamps. m.glow is 'on' or 'off'; without it a lamp lights from dusk to dawn. m.lit is worked out each tick. They rest while the game is closed.
export const GLOWS = ['dusk', 'on', 'off'];
export function shine(s, m, dt, away) { if (away) return; const h = S.hour(s), want = m.glow === 'on' || (m.glow !== 'off' && h >= R.DAY.dusk); if (!want || !powerOf(s, m).volts) { delete m.lit; return; } feed(s, m, dt * P.lamp.draw); if (m.share >= .5) m.lit = true; else delete m.lit; }
export function lampsBy(s, m) { const q = S.roomAt(s, m.x, m.y), l = Object.values(s.machines).filter(o => o.kind === 'bulb'); return q ? l.filter(o => q.tiles.some(k => k === S.key(o.x, o.y))) : l.filter(o => Math.hypot(o.x - m.x, o.y - m.y) <= P.lamp.near && !S.roomAt(s, o.x, o.y)); }
export function flick(s, m, glow) { if (!GLOWS.includes(glow)) return false; for (const o of m.kind === 'bulb' ? [m] : [m, ...lampsBy(s, m)]) if (glow === 'dusk') delete o.glow; else o.glow = glow; return true; }
// Sap: one drop at a time from each standing tree that touches the tap.
export const treesBy = (s, m) => standing(s, m.x, m.y) ? 1 : 0; // a tap hangs on one tree
export function drip(s, m, dt, away) { const n = treesBy(s, m); if (!n || S.stored(m) >= P.sap.cap) return; if ((m.t = (m.t ?? P.sap.every) - dt * n) > 0) return; m.t += P.sap.every; m.store.sap = (m.store.sap || 0) + 1; }

// Laying wire. Wires are their own layer under everything (s.wires, tile -> kind), so a cable can run beneath machines, floors, pipes and grass.
export const whyNot = (s, kind, x, y) => kind === 'tap' ? noTap(s, x, y) : kind === 'tide' && !D4.some(([a, b]) => S.lakeAt(s, x + a, y + b)) ? 'It needs a natural lake, not poured water' : null;
const thick = was => !!P.wires[was]?.as; // a metal wire doesn't fit into a cable of another thickness, so a copper cable from the bag takes its place
export function whyNotWire(s, kind, x, y) {
  const I = R.ISLANDS[S.isleAt(x, y)], k = S.key(x, y); if (I?.floor || I?.boss) return 'Not here'; if (!S.tileAt(s, x, y)) return 'Wires need land under them'; if ((s.wires ||= {})[k] === laidAs(kind) && !P.wires[kind].core) return 'It is here already';
  if (!R.ITEMS[kind]) return 'Nothing to lay'; const was = s.wires[k], T = P.wires[kind], low = R.ITEMS[kind].name.toLowerCase();
  if (T.open || (T.core && (!was || P.wires[was].open))) { const n = s.nodes[k]; if (s.floors[k] || s.beds[k] || machineAt(s, x, y) || (n?.k && (n.t <= 0 || n.nat || n.planted))) return 'Wire needs open ground. A cable can run underneath'; }
  if (was && was !== 'cable' && !T.core && P.wires[was].max > T.max) return `A better ${P.wires[was].open ? 'wire' : 'cable'} is here already. The toolkit takes it up`;
  if (!(s.inv[kind] > 0)) return 'Not enough ' + low; if (T.core && thick(was) && !(s.inv.cable > 0)) return `It needs a copper cable here first. ${R.ITEMS[T.whole].name} does not`; if ((T.core || T.as) && was && !weak(s, kind, k).length) return 'This whole line carries that much already';
  return null;
}
// A cable also covers open wire that holds no more than it does.
const lifts = (was, T) => P.wires[was].max < T.max || (!!P.wires[was].open && !T.open && !T.core && P.wires[was].max <= T.max);
// The pieces of a line that a better wire would improve, nearest to where you tap first.
function weak(s, kind, k0) { const L = nets(s).all.find(L => L.tiles.has(k0)), d = k => Math.hypot(k % R.W - k0 % R.W, (k / R.W | 0) - (k0 / R.W | 0)); return L ? [...L.tiles].filter(k => lifts(s.wires[k], P.wires[kind])).sort((a, b) => d(a) - d(b)) : []; }
// One better wire goes into one piece. A cable keeps its rubber and gives the older metal wire back. Open wire stays open, and comes back too. A covered cable takes the whole place of what was there, and that comes back.
function improve(s, kind, k, back) { const was = s.wires[k]; if (!(s.inv[kind] > 0)) return false; if (P.wires[kind].as) { s.inv[kind]--; if (was) back[wholeOf(was)] = (back[wholeOf(was)] || 0) + 1; s.wires[k] = laidAs(kind); return true; } if (!was || P.wires[was].open) { s.inv[kind]--; if (was) back[wholeOf(was)] = (back[wholeOf(was)] || 0) + 1; s.wires[k] = P.wires[kind].raw; return true; } if (thick(was)) { if (!(s.inv.cable > 0)) return false; s.inv.cable--; } s.inv[kind]--; const old = thick(was) ? wholeOf(was) : was; if (was !== 'cable') back[old] = (back[old] || 0) + 1; s.wires[k] = kind; return true; }
// off: take this piece up. A better wire on a laid line upgrades all of it, as far as the wire goes.
export function lay(s, kind, x, y, give, ev, { off, one } = {}) {
  const k = S.key(x, y), was = s.wires[k], T = P.wires[kind]; let on = true, n = 0, left = 0;
  if (off || (was === laidAs(kind) && !T.core)) { delete s.wires[k]; pull(s, k); on = false; for (const i of partsOf(was)) give(i); }
  else if (T.core || T.as) { const back = {}, l = was && !one ? weak(s, kind, k) : [k]; for (const q of l) improve(s, kind, q, back) ? n++ : left++; for (const i in back) give(i, back[i]); if (!was) n = 0; }
  else { s.inv[kind]--; s.wires[k] = kind; if (was) give(was); }
  const by = on && endsOf(s, x, y).find(q => !q.wire && !q.on && !plugged(s, s.machines[q.id])); ev.push({ e: 'wire', x, y, kind, on, ...(n ? { n, left } : {}), ...(by ? { by: by.id } : {}) });
}
// Laying while walking: hold the wire, turn it on, and it goes down under your feet until you stop or run out.
export function unroll(s, p, pid, give, ev) { if (!p.lay || p.ride) return; if (!R.POWER.wires[p.lay]) return; if (!(s.inv[p.lay] > 0)) { ev.push({ e: 'no', pid, why: 'Out of ' + R.ITEMS[p.lay].name.toLowerCase() }); p.lay = null; return; } const x = Math.floor(p.x), y = Math.floor(p.y); const was = (s.wires ||= {})[S.key(x, y)], T = P.wires[p.lay]; if ((!was || lifts(was, T)) && !whyNotWire(s, p.lay, x, y)) lay(s, p.lay, x, y, give, ev, { one: true }); }
export const lineAt = (s, m) => nets(s).of.get(m) || null;
