// The hours the game was closed. Everything that works by itself goes on at full speed, by the same rules as in play: power, fuel, room and what lies in the chests.
// Every second of the first two days in the game is played out. After that the world mostly repeats itself, so what those days changed is counted again for as many days as nothing
// runs out or fills up. Then another day is played out, the next leap may be twice as long, and so on. That way a year takes little longer than a night.
// Nothing here knows the rules of a machine. sim.js hands over step(s, dt), which is one tick of the world without its players.
import * as R from './rules.js'; import * as S from './sim.js'; import { once } from './moonchest.js'; import * as Vn from './vaultnet.js';
const DAY = R.DAY.secs, LOOKS = 12, TRUST = 8, EAGER = 8; // looks a day. The first leap is at most TRUST days. After EAGER days played out, a machine filling up no longer stops a leap
export const kept = (map, k, f) => { let v = map.get(k); if (v === undefined) map.set(k, v = f()); return v; };
// Nobody builds while nobody is there, so what stands where is looked up once (s._still). look: now and then the bag is put in order too.
const still = s => { const at = new Map(); for (const id in s.machines) { const m = s.machines[id], k = S.key(m.x, m.y); if (!at.has(k)) at.set(k, m); } return { n: Object.keys(s.machines).length, at, wet: new Map(), beds: new Map(), plots: new Map(), spots: new Map(), reach: new Map(), jars: new Map(), quick: new Map(), net: null, lines: null, look: true }; };

// ---------- what is counted: [key, how many, who holds it, where it is written]
const OUTS = new Set(Object.values(R.RECIPES).map(r => r.out)), sum = o => Object.values(o || {}).reduce((a, b) => a + b, 0);
function count(s) {
  const l = new Map(), put = (k, o, i, kind, more) => { if (o[i] > 0) l.set(k, { o, i, n: o[i], kind, ...more }); };
  for (const i in s.inv) put('bag ' + i, s.inv, i, 'bag'); const ms = Object.values(s.machines), chests = new Set(once(ms.filter(m => m.box)));
  for (const m of ms) { const id = m.id + ' ';
    if (chests.has(m)) for (const i in m.box) put(named(m) + 'box ' + i, m.box, i, 'box', { m });
    for (const i in m.store) put(id + 'out ' + i, m.store, i, 'out', { m });
    if (m.kind === 'dynamo') { put(id + 'fuel', m, 'fuel', 'in', { m }); for (const i in m.fuels) put(id + 'fuel ' + i, m.fuels, i, 'in', { m }); }
    if (m.kind === 'battery') put(id + 'charge', m, 'charge', 'charge', { m }); put(id + 'hay', m, 'hay', 'in', { m }); put(id + 'seeds', m, 'seeds', 'in', { m }); }
  return l;
}
// Work that was handed out by hand, and comes to an end: loads, pots, things to take apart, orders. No leap while it goes on.
const jobs = s => { const o = {}; for (const m of Object.values(s.machines)) { const n = (m.queue | 0) + sum((m.next || []).map(q => q.n)) + (m.pots?.length | 0) + sum((m.line || []).map(q => q.n)), v = m.orders ? JSON.stringify(m.orders) : ''; if (n || v) o[m.id] = [n, v]; } return o; };
const roomIn = (s, m) => m.kind === 'tap' ? R.POWER.sap.cap - S.stored(m) : S.statOf(m).cap ? S.capOf(s, m) - S.stored(m) : Infinity, named = m => (m.link != null ? 'color' + m.link : m.id) + ' ';

// ---------- one day, looked at LOOKS times
function* watch(s, step) {
  const first = count(s), work = jobs(s); let was = first; const up = new Map(), down = new Map(), ends = new Set();
  for (let n = 0; n < LOOKS; n++) { for (let t = 0; t < DAY / LOOKS; t++) { step(1); yield; }
    const now = count(s); for (const k of new Set([...was.keys(), ...now.keys()])) { const d = (now.get(k)?.n || 0) - (was.get(k)?.n || 0); if (d) { const l = d > 0 ? up : down; l.set(k, (l.get(k) || 0) + Math.abs(d)); } } was = now; }
  const left = jobs(s); for (const id of new Set([...Object.keys(work), ...Object.keys(left)])) { const [a, v] = work[id] || [0, ''], [b, w] = left[id] || [0, '']; if (v !== w || (a > 3 || b > 3) && a !== b) ends.add(id); }
  return { first, last: was, up, down, busy: ends.size > 0 };
}
// How many more days like these there are, at most `most`, and what each of them changes. past = the days before this one that went the same way: { days, of: key -> change in all of them }.
function ahead(s, W, most, eager, past) {
  if (W.busy) return [0]; const l = [], rest = []; let days = most; const limit = n => { days = Math.min(days, Math.max(0, Math.floor(n + 1e-6))); };
  for (const k of new Set([...W.first.keys(), ...W.last.keys()])) {
    const q = W.last.get(k), a = W.first.get(k)?.n || 0, n = q?.n || 0, now = n - a, all = now + (past.of.get(k) || 0), d = all / (past.days + 1); if (now) past.of.set(k, all); if (!d) continue; const { kind, i, m } = q || W.first.get(k), flow = Math.min(W.up.get(k) || 0, W.down.get(k) || 0), wobbles = flow > 0 && Math.abs(d) <= flow * .1 + 3;
    if (kind === 'out' && (wobbles || d < 0)) { rest.push([i, d]); continue; } if ((kind === 'out' || kind === 'in' || kind === 'charge') && wobbles) continue; // comes and goes, and is as full as it was
    if (d < 0) { const low = floorOf(s, kind, i, n); if (wobbles && n - low < -d) continue; /* something made here and used up at once */ limit((n - low) / -d); if (!days) return [0]; }
    else if (kind === 'charge') limit((S.holds(m) - n) / d + .999);
    else if (kind === 'out' && !eager) limit(roomIn(s, m) / d + .999);
    if (q) l.push([q, d]);
  }
  // Cells fill up.
  const fill = new Map(); for (const [q, d] of l) if (d > 0 && q.kind === 'box' && q.m.kind === 'vault') { fill.set(q.m, (fill.get(q.m) || 0) + d); limit(Vn.spaceFor(q.m, q.i) / d); } for (const [v, d] of fill) { const r = Vn.room(v); limit((r.cap - r.items) / d); }
  past.days++; // What was still lying in a machine and went into a chest is no gain.
  for (const [i, d] of rest) { const b = l.filter(([q]) => q.i === i && (q.kind === 'box' || q.kind === 'bag')).sort((a, b) => b[1] - a[1])[0]; if (b && b[1] + d >= 0) b[1] += d; else if (d < -1) return [0]; }
  // Pipes stop making something once there is enough of it on their line.
  for (const L of S.lines(s)) { const seen = {}; for (const c of once(L.ends.filter(m => m.box))) for (const i in c.box) if (OUTS.has(i) || R.mealOf(i)) { const k = named(c) + 'box ' + i, o = seen[i] ||= [0, 0]; o[0] += c.box[i]; o[1] += (W.last.get(k)?.n || 0) - (W.first.get(k)?.n || 0); } for (const i in seen) { const [n, d] = seen[i]; if (n < R.PIPE_KEEP && d > 0) limit((R.PIPE_KEEP - n) / d); } }
  return [days, l];
}
// Where something stops being used up: kites and pipes leave some behind.
function floorOf(s, kind, i, n) {
  if (kind === 'bag') return Math.min(n, 30); if (kind !== 'box') return 0; let low = i === 'seedoil' && n >= R.STEEL_OIL ? R.STEEL_OIL : 0;
  for (const k in s.tubes || {}) for (const d in s.tubes[k].only || {}) { const v = s.tubes[k].only[d][i]; if (v <= n && v > low) low = v; } for (const k in s.vlines || {}) for (const d in s.vlines[k].f || {}) { const v = s.vlines[k].f[d].in?.[i]; if (v <= n && v > low) low = v; } return low;
}
function leap(s, days, l) {
  for (const [{ o, i, kind, m }, d] of l) { let n = d * days; if (d > 0 && kind === 'out') n = Math.min(n, Math.max(0, roomIn(s, m))); if (kind === 'charge') o[i] = Math.max(0, Math.min(S.holds(m), o[i] + n)); else if (kind === 'box' && m.kind === 'vault') { const k = Math.round(n); k > 0 ? Vn.put(m, i, k) : Vn.pull(m, i, -k); } else o[i] = Math.max(0, o[i] + Math.round(n)); }
}
// ---------- all of it. Hands back after every tick, with how far it is from 0 to 1, and leaves the world as it is for a moment in between whenever `rest` is called.
export function* run(s, secs, step) {
  let left = secs, played = 0, most = TRUST, past = { days: 0, of: new Map() }, S0 = still(s); const tick = dt => { if (Object.keys(s.machines).length !== S0.n) S0 = still(s); S0.look = Math.floor(s.time) % 60 === 0; s._still = S0; step(dt); };
  const part = () => { const all = Math.log(1 + secs / DAY), now = Math.log(1 + (secs - left) / DAY); return all ? now / all : 1; };
  try {
    while (left >= DAY) { const W = watch(s, tick); let q; while (!(q = W.next()).done) { left--; yield part(); } played++; if (played < 2 || left < DAY * 2) continue;
      const [days, l] = ahead(s, q.value, Math.min(Math.floor(left / DAY) - 1, most), played >= EAGER, past); if (days > 0) { leap(s, days, l); left -= days * DAY; } if (days >= most) most *= 2; else past = { days: 0, of: new Map() }; }
    while (left > 0) { const dt = Math.min(1, left); tick(dt); left -= dt; yield part(); }
  } finally { delete s._still; }
}
