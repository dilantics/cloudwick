// Pictures for the rare crops, growing and in the bag, and for the feasts.
import { FEASTS, TUCKS } from './feasts.js'; import { FAR_COLORS, FAR_TONES, farLifeArt } from './farlifeart.js';
export function feastArt(P, S, I, INK) {
  const G = ['#3f8a4a', '#5a9f4c', '#83c252', '#b3dd6c'], U = ['#2f4a6a', '#3f6a8a', '#6f9fc0'], T = ['#2a6a5f', '#3f8f7c', '#84ccb4'];
  // Growing: a stalk or a bush that gets taller, and its fruit only when it is ripe. fruit(a, x, y) draws one.
  const plant = (hs, xs, leaf, fruit) => [0, 1, 2, 3].map(v => { const a = P(18, 22), h = hs[v]; for (const [i, x] of xs.entries()) { const q = h - (i % 2) * 2; a.l(x, 20, x, 20 - q, leaf[1], 1); if (v > 0) a.b(x - 1.5, 20 - q * .5, 1.8, 1.2, leaf).b(x + 1.5, 20 - q * .75, 1.8, 1.2, leaf); if (v > 1) a.b(x, 20 - q, 1.7 + v * .2, 1.4, leaf); if (v === 3) fruit(a, x, 20 - q, i); } return a.o().c(); });
  const low = (leaf, fruit) => [0, 1, 2, 3].map(v => { const a = P(20, 18); a.b(10, 14, [2.5, 4.5, 6.5, 7.5][v], [2, 3, 4, 4.4][v], leaf); if (v > 1) a.b(5, 13, 3, 2.4, leaf).b(15, 13, 3, 2.4, leaf); if (v === 3) fruit(a); return a.o().c(); });
  const ball = (x, y, r, c) => a => a.b(x, y, r, r, c), all = (...l) => a => l.forEach(f => f(a)), icon = f => { const a = P(16, 16); f(a); return a.o().c(); }, stem = a => a.l(8, 5, 10, 1, G[1], 2);
  const C = { cloudberry: ['#c98a3a', '#f0b45a', '#ffe0a0', '#fffbe8'], oreradish: ['#7a3226', '#c4633f', '#f0955c', '#ffd2a0'], goldfig: ['#8a5a14', '#d9a02a', '#ffd55e', '#fff6c4'], seagrape: ['#1f4f86', '#3f86c4', '#8fd0f0', '#f0ffff'], mirerice: ['#8a7a3a', '#cbb85a', '#f0e6a0', '#ffffff'], gloomgourd: ['#3a2a6a', '#6a4cb0', '#a88cf0', '#ffe9a6'], thunderonion: ['#5a4a14', '#c9a52a', '#ffe45e', '#ffffff'], moonpea: ['#5a5fb0', '#9aa4e8', '#d4dcff', '#ffffff'], snowroot: ['#5f8fb8', '#aad4ee', '#e4f6ff', '#ffffff'], firepepper: ['#8f1f1f', '#dc3a2a', '#ff8a4a', '#ffe08c'], ...FAR_COLORS };
  const c = S.crops;
  c.cloudberry = low(G, all(ball(5, 11, 2.3, C.cloudberry), ball(10, 9, 2.5, C.cloudberry), ball(15, 11, 2.3, C.cloudberry), ball(9, 14, 2, C.cloudberry)));
  c.oreradish = low(G, all(ball(6, 14.5, 3, C.oreradish), ball(13.5, 14.5, 3.2, C.oreradish), a => a.p(5, 13, '#fff0d8').p(13, 13, '#fff0d8')));
  c.goldfig = plant([5, 9, 13, 15], [5, 13], G, (a, x, y) => a.b(x - 1, y + 3, 1.8, 2.2, C.goldfig).b(x + 2, y + 6, 1.8, 2.2, C.goldfig).p(x - 1, y + 2, '#fff6c4'));
  c.seagrape = low(T, a => { for (const [x, y] of [[6, 9], [8, 11], [5, 12], [13, 10], [15, 12], [12, 13]]) a.b(x, y, 1.7, 1.7, C.seagrape); });
  c.mirerice = plant([4, 9, 13, 15], [3, 7, 11, 15], G, (a, x, y) => a.l(x, y, x + 2, y + 4, C.mirerice[1], 2).p(x + 1, y + 1, '#fff').p(x + 2, y + 3, C.mirerice[2]));
  c.gloomgourd = low(['#2a4a4a', '#3a6a5a', '#5a9a7a'], a => a.b(10, 11.5, 5, 4.6, C.gloomgourd).r(9, 5, 2, 3, G[0]).r(7, 11, 2, 2, '#ffe9a6').r(11, 11, 2, 2, '#ffe9a6'));
  c.thunderonion = plant([4, 8, 11, 12], [4, 10, 15], U, (a, x, y) => a.b(x, 18, 2.4, 2.2, C.thunderonion).p(x - 1, 17, '#fff').b(x, y, 1.6, 1.6, C.thunderonion));
  c.moonpea = plant([4, 9, 13, 15], [4, 9, 14], U, (a, x, y) => a.b(x + 1, y + 4, 1.6, 3, C.moonpea).p(x + 1, y + 3, '#fff').p(x + 1, y + 5, '#fff'));
  c.snowroot = low(['#4f7f9a', '#7cb0c8', '#c4e4f0'], a => a.b(6, 14.6, 2.6, 2.8, C.snowroot).b(13, 14.6, 2.8, 3, C.snowroot).p(5, 13, '#fff').p(12, 13, '#fff'));
  c.firepepper = plant([4, 8, 12, 13], [4, 9, 14], G, (a, x, y) => a.l(x, y + 1, x + 1, y + 6, C.firepepper[1], 2).p(x, y + 2, C.firepepper[3]).p(x + 1, y + 6, C.firepepper[2]));
  I.cloudberry = icon(all(stem, ball(5, 9, 3.2, C.cloudberry), ball(11, 9, 3.2, C.cloudberry), ball(8, 12, 3, C.cloudberry), a => a.p(4, 7, '#fff').p(10, 7, '#fff')));
  I.oreradish = icon(a => a.l(8, 5, 5, 1, G[1], 2).l(8, 5, 11, 1, G[2], 2).b(8, 9, 4.8, 4.2, C.oreradish).l(8, 13, 9, 15, C.oreradish[1]).r(5, 8, 2, 2, '#fff0d8').p(10, 10, '#ffe08c'));
  I.goldfig = icon(a => a.l(8, 4, 9, 1, G[1], 2).b(11, 3, 2.6, 1.6, G).b(8, 10, 4.8, 4.8, C.goldfig).b(8, 6, 2.4, 2.6, C.goldfig).r(5, 9, 2, 3, '#fff6c4').l(10, 7, 11, 13, C.goldfig[0]));
  I.seagrape = icon(a => { a.l(8, 5, 8, 1, T[1], 2).b(11, 3, 2.6, 1.6, T); for (const [x, y] of [[4, 7], [8, 6.5], [12, 7], [6, 10], [10, 10], [8, 13]]) a.b(x, y, 2.3, 2.3, C.seagrape).p(x - 1, y - 1, '#fff'); });
  I.mirerice = icon(a => { a.b(8, 11, 6, 3.6, ['#7a5a3a', '#a8825a', '#d0ac7c']).b(8, 8.6, 5, 2.4, C.mirerice); for (const [x, y] of [[5, 8], [8, 7], [11, 8], [7, 9], [10, 9]]) a.p(x, y, '#fff'); });
  I.gloomgourd = icon(a => a.r(7, 1, 2, 3, G[1]).b(8, 9, 6, 5.4, C.gloomgourd).l(8, 4, 8, 14, C.gloomgourd[0]).r(4, 8, 2, 2, '#ffe9a6').r(10, 8, 2, 2, '#ffe9a6').r(6, 11, 4, 1, '#ffe9a6'));
  I.thunderonion = icon(a => a.l(7, 5, 5, 1, U[1], 2).l(9, 5, 11, 1, U[2], 2).b(8, 10, 5.2, 4.6, C.thunderonion).l(9, 7, 7, 10, '#5a4a14').l(7, 10, 10, 10, '#5a4a14').l(10, 10, 8, 13, '#5a4a14').r(4, 8, 2, 2, '#ffffff'));
  I.moonpea = icon(a => { a.l(2, 11, 13, 4, U[1], 5).l(3, 11, 13, 5, U[2], 3); for (const [x, y] of [[4, 11], [8, 8.6], [12, 6]]) a.b(x, y, 2, 2, C.moonpea); });
  I.snowroot = icon(a => a.l(9, 5, 6, 1, '#7cb0c8', 2).l(9, 5, 12, 1, '#c4e4f0', 2).l(9, 6, 6, 14, C.snowroot[1], 5).l(9, 6, 6, 13, C.snowroot[2], 3).p(8, 6, '#fff').p(7, 9, '#fff').l(7, 11, 9, 11, C.snowroot[0]).l(8, 8, 10, 8, C.snowroot[0]));
  I.firepepper = icon(a => a.l(10, 4, 12, 1, G[1], 2).l(10, 5, 9, 10, C.firepepper[1], 5).l(9, 10, 5, 14, C.firepepper[1], 3).l(9, 5, 8, 10, C.firepepper[2], 1).p(8, 6, C.firepepper[3]).p(4, 14, C.firepepper[2]));
  farLifeArt(I, c, { C, G, U, plant, low, icon });
  // Each feast: the prize on a plate, in the colours of its region, with its crop around it.
  const TONE = { ...FAR_TONES, home: ['#c9502f', '#ff9a5c', '#fff3df'], quarry: ['#7a2f22', '#d2693c', '#ffc48f'], dunes: ['#b9862a', '#f2c14e', '#fff6c4'], reef: ['#5a2a86', '#a85ad0', '#ffd76e'], marsh: ['#56646b', '#93a5a8', '#e0ebe6'], hollow: ['#3a2a4a', '#7a5590', '#ffd76e'], peaks: ['#1f3f7a', '#3f7fd0', '#fff1a8'], garden: ['#8a7ec0', '#c4b4ee', '#ffffff'], frost: ['#5f8fb8', '#aad4ee', '#ffffff'], ember: ['#b02f1f', '#ff7a2a', '#fff0a8'] };
  for (const k in FEASTS) { const [d, m, l] = TONE[FEASTS[k].region], r = C[TUCKS[FEASTS[k].region]]; I[k] = icon(a => { a.b(8, 11, 7.4, 3.8, ['#9aa4b8', '#dfe6ee', '#ffffff']).b(8, 10.4, 5.6, 2.6, ['#c3ccd8', '#eef2f6']); for (const [x, y] of [[3, 10], [13, 10], [6, 12.6], [10, 12.6]]) a.b(x, y, 1.7, 1.5, r); a.l(11, 7, 14, 4, d, 2).l(11, 7, 14, 9, d, 2).b(7, 7.4, 4.6, 2.9, [d, m, m, l]).p(4, 7, INK).r(6, 5, 3, 1, l); }); }
}
