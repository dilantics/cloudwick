// Hunger. Ten bars, and behind them a reserve that good food fills. The reserve goes first, then the bars, one bar a minute of play.
// Nothing here touches the world: sim.js calls it, main.js reads it.
import { T_FILLS } from './feasts.js';
export const BARS = 10, SECS = 60, LOAVES = 10, EXTRA = 5; // LOAVES wait in the first chest, and older worlds and new friends get them once. EXTRA is the reserve a new world starts with
export const MEND = 5, SLUGGISH = 2;     // at this many bars or fewer: hearts stop healing, and Wick gets slow
export const SLOW = { walk: .7, act: .7 };
export const STARVE = 10, WAKE = 6;      // at no bars, a heart goes every STARVE seconds. Whoever faints wakes with WAKE bars or more
export const REST = 30;                  // after this long standing about with nothing to do, hunger waits too
// What a food gives: [bars, reserve]. Better food has more of both, so it lasts longer. A loaf is two minutes in all.
export const FILLS = { berries: [.5, 0], shroom: [1.5, 0], herb: [.5, 0], rarefind: [2, 1], melon: [.5, 0], bread: [1.5, .5], cooked: [2.5, 1.5], ember: [3, 2], soup: [3, 3], salad: [3, 3], bake: [3, 3], pie: [3, 3], lunch: [4, 4], cake: [5, 5], ...T_FILLS };

export const start = p => { p.food ??= BARS; p.sated ??= 0; };
export const mends = p => !(p.food <= MEND), slow = p => p.food <= SLUGGISH;
export const walks = p => slow(p) ? SLOW.walk : 1, acts = p => slow(p) ? SLOW.act : 1;
export const stuffed = p => p.food >= BARS && p.sated >= BARS;
// Whatever does not fit in the bars goes to the reserve, so eating on a full stomach is not wasted. The reserve never holds more than the bars show.
export function feed(p, kind, times = 1) {
  const F = FILLS[kind]; if (!F) return; start(p); const sum = p.food + F[0] * times;
  p.food = Math.min(BARS, sum); p.sated = Math.min(p.food, p.sated + F[1] * times + Math.max(0, sum - BARS));
}
export const wake = p => { p.food = Math.max(WAKE, p.food ?? BARS); p.starve = 0; };
// One moment of play. Returns true when it costs a heart. tell(n) is called as the bars pass 5, 2 and 0.
export function pass(p, dt, now, tell) {
  start(p); if (p.mine != null || p.line || p.foe || p._hx == null || Math.hypot(p.x - p._hx, p.y - p._hy) > .3) { p._hx = p.x; p._hy = p.y; p._ht = now; }
  if (now - p._ht > REST) return false;
  let left = dt / SECS; const was = p.food, r = Math.min(p.sated, left); p.sated -= r; left -= r; p.food = Math.max(0, p.food - left); if (p.food < 1e-6) p.food = 0; if (p.sated < 1e-6) p.sated = 0;
  for (const n of [0, SLUGGISH, MEND]) if (was > n && p.food <= n) { tell(n); break; }
  if (p.food > 0) { p.starve = 0; return false; }
  if ((p.starve = (p.starve || 0) + dt) < STARVE) return false; p.starve = 0; return true;
}
export const says = kind => { const F = FILLS[kind]; if (!F) return ''; const m = (F[0] + F[1]) * SECS / 60; return m < 1 ? `Keeps you fed for ${m * 60} seconds.` : `Keeps you fed for ${m} minutes.`; };
// For the screen: each of the ten as 0 empty, 1 half or 2 whole, and whether there is reserve behind it.
export const shown = p => Array.from({ length: BARS }, (_, i) => { const at = v => v >= i + .75 ? 2 : v > i ? 1 : 0; return [at(p.food ?? BARS), at(p.sated ?? 0)]; });
// The card on the bars: how full, how long it lasts, and what happens at 5, 2 and 0. rate is how fast hunger goes, 1 for most.
export const card = (p, rate = 1) => {
  const l = shown(p), sum = i => l.reduce((n, a) => n + a[i], 0) / 2, food = p.food ?? BARS, kept = sum(1), m = (food + (p.sated ?? 0)) * SECS / 60 / rate, at = food <= 0 ? 0 : food <= SLUGGISH ? SLUGGISH : food <= MEND ? MEND : null;
  return { have: `${sum(0)} of ${BARS} bars${kept ? `, ${kept} golden` : ''}`, lasts: food <= 0 ? 'Wick is starving.' : m < 1.5 ? 'Empty in about a minute.' : `Empty in about ${Math.round(m)} minutes.`,
    steps: [[MEND, 'hearts stop healing'], [SLUGGISH, 'Wick walks and works slower'], [0, `a heart goes out every ${STARVE} seconds`]].map(([n, t]) => ({ n, text: `At ${n} bars, ${t}.`, on: at !== null && n >= at })) };
};
