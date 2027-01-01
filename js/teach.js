// What you learn from machines. A machine's work is worth a small share of the points the same work gives by hand. The points wait in the
// machine, and whoever walks up to it gets them, even if pipes or a kite took the goods. sim.js calls this; it never touches the world.
import * as R from './rules.js';
export const SHARE = .05; // the owner, 2027-01-01
export const WAITS = 20;  // points of one kind a machine can hold, so a world left running has little to give
// However many machines there are, they teach one player at most this many points a minute of play in each skill. At level 10 that is 3.
// A step costs more with every level, so the limit grows along. Minutes add up to HOLD, for whoever was away exploring.
export const pace = level => 1 + level * .2, HOLD = 30;
export const REST = 60;   // seconds without walking or doing anything, after which minutes stop counting
// kind of work: m.know = { 'mining.3': points }, the skill and the place in TEACH where it stops teaching
export function note(m, skill, n, cap) { if (!m || !(n > 0)) return; const k = skill + '.' + cap, o = m.know ||= {}; o[k] = Math.min(WAITS, Math.round(((o[k] || 0) + n * SHARE) * 1000) / 1000); }
export const stir = (s, p) => { if (p) p._did = s.time; };
// Counts the minutes someone is really playing, in halves, so co-op has little to send. Being carried on rails is not playing.
export function step(s, p, dt, carried) {
  if (!p._at || Math.hypot(p.x - p._at[0], p.y - p._at[1]) > 1) { if (p._at && !carried) stir(s, p); p._at = [p.x, p.y]; }
  if (!(s.time - p._did < REST)) return; p._half = (p._half || 0) + dt; if (p._half >= 30) { p._half -= 30; p.mins = (p.mins || 0) + .5; }
}
// Gives what is waiting in m, as far as the limit allows. The rest keeps waiting.
export function pay(s, m, pid, ev, { learn, levelOf }) {
  const p = s.players[pid]; for (const k in m.know || {}) {
    const [skill, cap] = k.split('.'), l = levelOf(p, skill); if (l >= R.TEACH[cap]) continue; const used = p.drew ||= {}, per = pace(l), rate = R.SKILLS[skill].pace || 1, free = Math.min(HOLD, (p.mins || 0) - (used[skill] || 0)) * per, n = Math.min(m.know[k] * rate, free); if (!(n >= .05)) continue;
    used[skill] = Math.round((Math.max(used[skill] || 0, (p.mins || 0) - HOLD) + n / per) * 1000) / 1000; const left = Math.round((m.know[k] - n / rate) * 1000) / 1000; if (left > .01) m.know[k] = left; else delete m.know[k]; learn(s, pid, skill, n / rate, +cap, ev);
  }
}
// ---------- saves
const good = k => { const [a, b, c] = k.split('.'); return c === undefined && Object.hasOwn(R.SKILLS, a) && /^[1-9]$/.test(b) && R.TEACH[b] > 0; };
export const clean = (m, num) => { const o = {}; for (const k in m?.know || {}) if (good(k)) { const n = num(m.know[k], 0, WAITS); if (n > 0) o[k] = n; } return Object.keys(o).length ? { know: o } : {}; };
export function restore(p, q, num) { const t = num(q?.mins, 0, 1e6); if (!t) return; p.mins = t; for (const k in q.drew || {}) if (Object.hasOwn(R.SKILLS, k)) (p.drew ||= {})[k] = num(q.drew[k], 0, t); }
