// The kettle: batches cook one after another over its own fire, and finished meals wait inside. Electric ones are faster while power
// reaches them, and can keep cooking one meal by themselves out of chests that reach them or are piped to them.
// m.pots = what is in it, [{ a, b, n meals, each }], the first one cooking. m.left = seconds to go on it. m.dish = the meal it keeps cooking, { a, b, n, each }.
import * as Lk from './locks.js'; import { keyOf } from './meals.js'; import { reachOf } from './reach.js'; import { once } from './moonchest.js';
export const SECS = 20, HOLD = 36; // seconds for a batch at normal speed, and the most meals in it, cooking ones counted

const plans = 'foreman', fast = (v, n) => `${n} times as fast. Needs ${v} volts.`;
export const K_STATS = { draws: true, v: [{ does: 'Cooks over its own small fire.' }, { volts: 1, does: fast(16, 1.5) }, { volts: 2, does: fast(64, 2) }, { volts: 3, does: fast(256, 3) }, { volts: 4, does: fast('1,024', 4) }, { volts: 5, does: fast('4,096', 5) }, { volts: 6, does: fast('16,384', 6) }] };
export const K_UPGRADES = { kettle: [
  { name: 'Copper electric kettle', cost: { copper: 12, gear: 4, bracket: 2 }, needs: 'pit', plans },
  { name: 'Bronze electric kettle', cost: { bronze: 12, gear: 4, pane: 4 }, needs: 'marsh', plans },
  { name: 'Steel electric kettle', cost: { steel: 12, coil: 2, shell: 4 }, needs: 'flats', plans },
  { name: 'Skysteel electric kettle', cost: { skysteel: 12, coil: 4, moonsilver: 4 }, needs: 'garden', plans }, { name: 'Dawnmetal electric kettle', cost: { dawnmetal: 10, coil: 4, embercore: 6 }, needs: 'epit', lock: 'crucible', plans }, { name: 'Voltsteel electric kettle', cost: { voltsteel: 12, brightcoil: 1, thorn: 6 }, needs: 'sden', plans }] };

const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
export const coming = m => (m.pots || []).reduce((n, q) => n + q.n, 0);
export const room = (m, n) => sum(m.store) + coming(m) + n <= HOLD;
export const fits = (m, n) => Math.max(0, Math.floor((HOLD - sum(m.store) - coming(m)) / n));
export const needs = q => q.a === q.b ? { [q.a]: q.each * 2 } : { [q.a]: q.each, [q.b]: q.each };
export const keeps = m => (m.v | 0) > 0 && m.dish || null;
export const secsLeft = m => m.pots?.length ? (m.left > 0 ? m.left : SECS) + (m.pots.length - 1) * SECS : 0;
export function add(m, q) { (m.pots ||= []).push(q); if (m.pots.length === 1) m.left = SECS; }
// feed() is how much work this tick brings: 1 a second over its own fire, more with power.
export function step(m, feed, ev) {
  if (!m.pots?.length) return; if (!(m.left > 0)) m.left = SECS; m.left -= feed();
  while (m.left <= 0) { const q = m.pots.shift(), k = keyOf(q.a, q.b); m.store[k] = (m.store[k] || 0) + q.n; ev.push({ e: 'smelt', x: m.x, y: m.y, item: k }); if (!m.pots.length) { m.left = 0; break; } m.left += SECS; }
}
// One more batch of the meal it keeps cooking, when it is nearly out. held(i) counts what is there, take(i, n) takes it.
export function refill(m, held, take, q = keeps(m)) {
  if (!q || (m.pots?.length || 0) > 1 || !room(m, q.n)) return false; const c = needs(q); if (!Object.keys(c).every(i => held(i) >= c[i])) return false; for (const i in c) take(i, c[i]); add(m, { ...q }); return true;
}
// From pipes an electric one cooks anything: the meal it keeps cooking if it can, else the two ingredients there are most of, or one of them twice.
export function piped(m, held, take, wanted, R) {
  if (!(m.v > 0) || (m.pots?.length || 0) > 1) return false; const D = m.dish, n = D?.n || R.KETTLE.makes, each = D?.each || R.KETTLE.each, l = Object.keys(R.TASTES).filter(i => held(i) >= each).sort((a, b) => held(b) - held(a)), all = D ? [D] : [];
  for (const [x, i] of l.entries()) for (const j of l.slice(x + 1)) all.push({ ...pair(R, { a: i, b: j }), n, each }); for (const i of l) all.push({ a: i, b: i, n, each });
  return all.some(q => wanted(q) && refill(m, held, take, q));
}
// Out of the chests that reach it, nearest first.
export function reachIn(s, m) {
  if (!keeps(m)) return; const far = c => Math.hypot(c.x - m.x, c.y - m.y), l = once(Object.values(s.machines).filter(c => c.box && !c.dolly && reachOf(c) && far(c) <= reachOf(c)).sort((a, b) => far(a) - far(b))); if (!l.length) return;
  refill(m, i => l.reduce((n, c) => n + (c.box[i] || 0), 0), (i, n) => { for (const c of l) { const k = Math.min(n, c.box[i] || 0); if (!k) continue; n -= k; Lk.take(c, i, k); } });
}
// What was put in and is not done yet comes back.
export function spill(m, back) { for (const q of m.pots || []) { const c = needs(q); for (const i in c) back[i] = (back[i] || 0) + c[i]; } }
export function empty(m) { const back = {}; spill(m, back); m.pots = []; m.left = 0; return back; }
const pair = (R, q) => { const [a, b] = R.sameMeal(q.a, q.b); return { a, b }; };
export function clean(m, num, R) {
  const one = q => q && [q.a, q.b].every(i => typeof i === 'string' && Object.hasOwn(R.TASTES, i)) ? { ...pair(R, q), n: num(q.n, 1, 4) | 0 || 1, each: num(q.each, 1, 2) | 0 || 1 } : null, pots = (Array.isArray(m.pots) ? m.pots : []).map(one).filter(Boolean).slice(0, HOLD), dish = one(m.dish);
  return { ...(pots.length ? { pots, left: num(m.left, 0, SECS) } : {}), ...(dish ? { dish } : {}) };
}
