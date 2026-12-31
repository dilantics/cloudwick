// Wooden bridges. s.bridges holds them, key -> 1, apart from s.tiles: the lake or pool underneath stays water, so it can still be fished,
// scooped, netted and grow crops, and tileAt() says 'bridge', so people, rails and pipes can cross. Ordinary blocks no longer go over a
// lake. Where an older world has some, a bridge laid on top takes the block's place and the water is back.
import * as R from './rules.js'; import * as S from './sim.js'; import { at as gulpAt } from './gulp.js';
const { W, H } = R, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => y * W + x;
export const KEEP = 'There is a lake here. Lay a wooden bridge, and the water stays';
export const bridgeAt = (s, x, y) => !!s.bridges?.[key(x, y)];
export const laidAt = (s, k) => s.bridges?.[k] ? 'bridge' : s.tiles[k]; // what a player has put down here
// A lake somebody built over with blocks.
export const covered = (s, x, y) => !!S.LAKE[key(x, y)] && !s.dry?.[key(x, y)] && !!s.tiles[key(x, y)];
// No open water beside this one, so a line may go down through the planks.
export const buried = (s, x, y) => { if (!bridgeAt(s, x, y)) return false; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if (!S.tileAt(s, x + a, y + b)) return false; return true; };
// io: what sim.js keeps to itself. null, or why not.
export function whyNot(s, x, y, reach, io) {
  if (x < 1 || y < 3 || x >= W - 1 || y >= H - 2) return 'Too far out'; const k = key(x, y), pool = S.poured(s, x, y);
  if (bridgeAt(s, x, y)) return 'There is a bridge here already'; if (!pool && (!S.LAKE[k] || (s.dry?.[k] && s.tiles[k]))) return S.tileAt(s, x, y) ? 'There is land here already' : 'Bridges go over water: a lake or a pool';
  { const [a, b] = gulpAt(); if (!s.tiles[k] && Math.abs(a - x - .5) < 1.3 && Math.abs(b - y - .5) < 1.1) return 'Gulp is swimming here'; } { const w = io.dark(s, x, y); if (w) return w; } reach ||= io.reachable(s);
  if (!D4.some(([a, b]) => reach.has(key(x + a, y + b)))) return 'Build from the edge of your land';
  if (!pool && s.tiles[k]) { const n = s.nodes[k];
    if (Object.values(s.machines).some(m => m.x === x && m.y === y)) return 'Pick up the machine first'; if (s.beds[k]) return 'There is a garden bed here'; if (S.chestHere(s, x, y)) return 'Something is already here';
    if (n?.gen) return 'Your stone generator is here'; if (n?.planted) return 'A tree has its roots here'; if (n?.k && n.t <= 0) return 'Something grows here'; if (io.leans(s, k)) return 'Planks are leaning on this'; }
  return io.canPay(s, R.TILES.bridge.cost) ? null : 'Not enough ' + io.missing(s, R.TILES.bridge.cost);
}
// Puts one down. A block over a lake comes back to whoever does it.
export function lay(s, x, y, give) { const k = key(x, y), old = s.tiles[k]; if (old && !S.poured(s, x, y)) { const T = R.TILES[old]; for (const i in T.back || T.cost) give(i); delete s.tiles[k]; delete s.nodes[k]; } (s.bridges ||= {})[k] = 1; }
// Land and pools come first, then this, then everything that stands on something.
export function clean(s, o) { for (const i in o.bridges || {}) { const k = +i; if (Number.isInteger(k) && (s.pools?.[k] || (S.LAKE[k] && !S.MAP.land[k] && !s.tiles[k]))) (s.bridges ||= {})[k] = 1; else if (Number.isInteger(k) && o.bridges[i] === 2 && R.TILES[S.groundAt(s, k % W, k / W | 0)]?.solid) (s.bridges ||= {})[k] = 2; } }
// Taking one up. Ground that was under a pool shows again, and grass goes on growing.
export function lift(s, k) { if (s.bridges[k] === 2 && R.TILES[S.groundAt(s, k % W, k / W | 0)]?.grows) s.nodes[k] = { k: null, hp: 0, t: R.SPROUT }; delete s.bridges[k]; }

// ---------- the picture, over water that is already painted. Boards lie across the way you walk, with the water showing between them.
export function paint(g, s, x0, y0, x1, y1, left, top) {
  if (!s.bridges) return; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { if (!bridgeAt(s, x, y)) continue;
    const X = (x - left) * 16, Y = (y - top) * 16, r = (c, a, b, w, h) => { g.fillStyle = c; g.fillRect(X + a, Y + b, w, h); }, on = (a, b) => !!S.tileAt(s, x + a, y + b), L = on(-1, 0), Q = on(1, 0), U = on(0, -1), D = on(0, 1), flat = (L || Q) && !(U || D);
    if (S.poured(s, x, y) || S.lakeAt(s, x, y) || S.groundAt(s, x, y)) r('rgba(12,30,52,.42)', 0, 0, 16, 16); const tone = i => ['#b57e4d', '#c28b56', '#cb975f'][(x * 7 + y * 13 + i * 5) % 3], a = !L && !flat ? 1 : 0, w = 16 - a - (!Q && !flat ? 1 : 0), b = !U && flat ? 1 : 0, h = 16 - b - (!D ? 3 : 0);
    for (let i = 0; i < 4; i++) if (flat) { r(tone(i), i * 4, b, 3, h); r('#dba96f', i * 4, b, 1, h); r('#6b4234', i * 4 + 1, b + 2, 1, 1); r('#6b4234', i * 4 + 1, b + h - 3, 1, 1); } else { const e = Math.min(3, 16 - (D ? 0 : 3) - i * 4); if (e < 1) continue; r(tone(i), a, i * 4, w, e); r('#dba96f', a, i * 4, w, 1); r('#6b4234', a + 2, i * 4 + 1, 1, 1); r('#6b4234', a + w - 3, i * 4 + 1, 1, 1); }
    const rail = '#7d4f38', hi = '#e2b57c', ink = '#2a1c2e'; // rails along the open sides, with a post at each end
    if (!U) { r(rail, 0, 0, 16, 2); r(hi, 0, 0, 16, 1); } if (!D) { r(ink, 0, 13, 16, 1); r(rail, 0, 11, 16, 2); r(hi, 0, 11, 16, 1); for (const p of [2, 12]) { r(rail, p, 12, 2, 4); r(ink, p, 15, 2, 1); } }
    if (!L) { r(rail, 0, 0, 2, D ? 16 : 13); r(hi, 0, 0, 1, D ? 16 : 13); } if (!Q) { r(rail, 14, 0, 2, D ? 16 : 13); r(hi, 14, 0, 1, D ? 16 : 13); }
    for (const [p, q, open] of [[0, 0, !L || !U], [14, 0, !Q || !U], [0, 11, !L && !D], [14, 11, !Q && !D]]) if (open) { r(ink, p, q, 2, 3); r(hi, p, q, 2, 1); } }
}
