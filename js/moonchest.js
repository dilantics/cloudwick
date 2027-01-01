// Moon chests: storage chests with m.link, one of eight colors. All chests of a color hold the very same box, so anything that reads or fills a chest
// (the window, pipes, vines) works on them as it is. s.links[color] = { box, locks }, kept also when every chest of that color is picked up.
import * as R from './rules.js'; import * as Lk from './locks.js';
export const is = m => m.link != null, ok = n => Number.isInteger(n) && n >= 0 && n < R.COLORS.length;
const store = (s, n) => (s.links ||= {})[n] ||= { box: {} };
// Ties a chest to a color: from now on its box is the shared one.
export function tie(s, m, n) { const l = store(s, n); m.link = n; m.box = l.box; if (l.locks) m.locks = l.locks; else delete m.locks; }
// After something was locked or unlocked in one of them, the others follow.
export function agree(s, m) { if (!is(m)) return; const l = store(s, m.link); if (m.locks) l.locks = m.locks; else delete l.locks; for (const o of Object.values(s.machines)) if (o !== m && o.link === m.link) tie(s, o, m.link); }
// Each box once. Machines of one color are told apart by the color, not by the object: a guest's copy of the world has one box for each chest.
export function once(l) { const seen = new Set(); return l.filter(m => !m.box || !is(m) || !seen.has(m.link) && seen.add(m.link)); }
export const same = (a, b) => a === b || is(a) && a.link === b.link;
export const look = (A, m) => is(m) ? A.moonchest[m.link] : null;
export function restore(s, o, num) {
  const room = R.chestRoom({ link: 0 }), all = [...Object.keys(R.ITEMS), ...R.UNLISTED]; for (let n = 0; n < R.COLORS.length; n++) { const q = o.links?.[n]; if (q && typeof q === 'object') { const c = Lk.clean(q, all, room, num); if (Object.keys(c.box).length) (s.links ||= {})[n] = c; } }
  for (const m of Object.values(s.machines)) if (is(m)) tie(s, m, m.link);
}
