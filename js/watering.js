// Using a watering can: pour on beds, fill at water. The water left is kept like wear on a tool (s.wear), so each player's can has its own.
import * as R from './rules.js'; import * as S from './sim.js';
const MORE = 3; // a bed is worth watering again once that gives it this many seconds more
export const water = (s, k) => s.inv[k] > 0 ? s.wonders?.tidecork ? R.CANS[k].holds : S.left(s, k) : 0;
// What fills a can: a lake, the spring, or a pool someone poured. A can never uses a pool up. Clouds are not water.
export const source = (s, x, y) => S.waterAt ? S.waterAt(s, x, y) : S.lakeAt(s, x, y) ? 'lake' : Object.values(s.machines).some(m => m.kind === 'ice' && m.left <= 0 && m.x === x && m.y === y) ? 'spring' : null;
// The can to use: the one asked for, or else the best one with water in it, or else the best one.
export const pick = (s, want) => { const l = R.CAN_IDS.filter(k => s.inv[k] > 0).reverse(); return want && l.includes(want) ? want : l.find(k => water(s, k) > 0) || l[0] || null; };
export const thirsty = (s, k, x, y) => { const C = R.CANS[k], l = [], r = Math.ceil(C.reach); for (let b = -r; b <= r; b++) for (let a = -r; a <= r; a++) { const q = Math.hypot(a, b) <= C.reach && s.beds[S.key(x + a, y + b)]; if (q && q.crop && q.t > 0 && (q.wet || 0) + MORE < C.wet) l.push([x + a, y + b, q]); } return l; };
// { t: 'water', x, y, kind } waters beds, or fills the can if there is water at x, y.
export function act(s, p, pid, a, ev, { no, near }) {
  const { x, y } = a; if (!Number.isInteger(x) || !Number.isInteger(y)) return; const k = pick(s, typeof a.kind === 'string' ? a.kind : null); if (!k) return no('You need a watering can. A workbench can make one'); const C = R.CANS[k];
  if (source(s, x, y)) { if (!near(x, y, 5)) return no('Walk closer to the water'); if (water(s, k) >= C.holds) return no('It is full'); delete s.wear[k]; p.face = Math.sign(x + .5 - p.x) || 1; ev.push({ e: 'fill', kind: k, x, y, pid }); return; }
  if (!S.inReach(s, p, x, y) || !s.beds[S.key(x, y)]) return; const l = thirsty(s, k, x, y); if (!l.length) return; if (water(s, k) <= 0) return no('It is empty. Tap a lake or your spring');
  for (const [u, v, b] of l) { b.wet = C.wet; ev.push({ e: 'water', x: u, y: v }); } if (!s.wonders?.tidecork) s.wear[k] = water(s, k) - 1; p.face = Math.sign(x + .5 - p.x) || 1; p.swing = .25; if (s.wear[k] === 0 && !s.wonders?.tidecork) ev.push({ e: 'dry', kind: k, pid });
}
// Worlds from before the can: whoever had Farming 5 could water for free, so they get a can that covers the same beds.
export function gift(s, o) { if (o.cans) return; for (const id in s.players) { const p = s.players[id]; if (S.levelOf(p, 'farming') < 5) continue; const b = id.startsWith('g_') ? p.own : s; if (b && !(b.inv[R.CAN_GIFT] > 0)) b.inv[R.CAN_GIFT] = 1; } S.tidyAll(s); }
