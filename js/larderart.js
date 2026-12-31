// Pictures for the larder: flax, fish scales, glow drops, fertilizer, bait and the glow lamp.
import { SCALE_TONE } from './larder.js';
export function larderArt(P, S, I, { INK, WOOD }) {
  const G = ['#3f8a4a', '#5a9f4c', '#83c252', '#b3dd6c'];
  // Growing: a stalk that gets taller, and its flowers only when it is ripe.
  const plant = (hs, xs, leaf, fruit) => [0, 1, 2, 3].map(v => { const a = P(18, 22), h = hs[v]; for (const [i, x] of xs.entries()) { const q = h - (i % 2) * 2; a.l(x, 20, x, 20 - q, leaf[1], 1); if (v > 0) a.b(x - 1.5, 20 - q * .5, 1.8, 1.2, leaf).b(x + 1.5, 20 - q * .75, 1.8, 1.2, leaf); if (v > 1) a.b(x, 20 - q, 1.7 + v * .2, 1.4, leaf); if (v === 3) fruit(a, x, 20 - q, i); } return a.o().c(); });
  S.crops.flax = plant([4, 9, 13, 15], [3, 7, 11, 15], G, (a, x, y) => a.b(x, y - 1, 2, 1.8, ['#3a5fb0', '#6f9bec', '#cfe0ff']).p(x, y - 1, '#fff6c8'));
  // In the bag.
  const icon = f => { const a = P(16, 16); f(a); return a.o().c(); };
  I.flax = icon(a => { for (const [x, y] of [[4, 3], [8, 2], [12, 3]]) a.l(8, 14, x, y + 1, G[2]).b(x, y, 1.9, 1.7, ['#3a5fb0', '#6f9bec', '#cfe0ff']); a.r(6, 9, 4, 2, '#d9b778').r(6, 9, 4, 1, '#f5dba0'); });
  I.scale = icon(a => { const c = SCALE_TONE; for (const [x, y] of [[5, 5], [11, 5], [8, 9], [3, 10], [13, 10], [8, 13]]) a.b(x, y, 3, 2.8, c).p(x - 1, y - 1, c[3]); });
  const drop = (a, x, y, r) => a.b(x, y, r, r, ['#1f8a7c', '#4fd8b4', '#b8ffe0', '#ffffff']).r(Math.round(x), Math.round(y - r - 1), 1, 2, '#4fd8b4');
  I.glow = icon(a => { drop(a, 5, 6, 2.6); drop(a, 11, 7, 2.4); drop(a, 8, 12, 2.8); });
  I.compost = icon(a => a.b(8, 11, 6, 4.4, ['#5a4030', '#8a6444', '#b48a5c']).r(5, 3, 6, 4, '#8a6444').r(5, 6, 6, 1, '#e8dcc8').l(8, 13, 8, 9, G[2]).b(6.4, 9.6, 1.5, 1, G).b(9.6, 9, 1.5, 1, G));
  I.bait = icon(a => a.r(3, 6, 10, 8, '#8d93a8').r(3, 6, 1, 8, '#cfd4de').r(12, 6, 1, 8, '#5d6178').r(3, 5, 10, 2, '#5a4030').b(6, 4.6, 1.8, 1.8, ['#c98f3a', '#f0c257', '#ffe79a']).b(10, 4.4, 1.9, 1.9, ['#b0506a', '#e88aa0', '#ffd0d8']).r(5, 9, 6, 3, '#f0c257').p(6, 10, INK));
  // A jar of light on a crooked stick.
  S.glowlamp = (() => { const a = P(18, 32); a.r(8, 12, 2, 18, WOOD[1]).r(8, 12, 1, 18, WOOD[3]).r(5, 29, 8, 2, WOOD[1]).r(4, 3, 10, 10, '#4fd8b4').r(5, 4, 8, 8, '#b8ffe0').b(9, 8, 2.6, 2.6, ['#e8fff4', '#ffffff']).r(4, 3, 1, 10, '#ffffff').r(5, 1, 8, 2, WOOD[2]).r(5, 13, 8, 1, '#d9b778'); return a.o().c(); })(); I.glowlamp = S.glowlamp;
}
