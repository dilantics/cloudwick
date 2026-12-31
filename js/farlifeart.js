// The rare crops of the Far Sky: growing, and in the bag. feastart.js lends its helpers and draws the feasts from TONES.
export const FAR_COLORS = { honeypod: ['#8a5a14', '#e0a02a', '#ffd86a', '#fffbd8'], saltgourd: ['#4a6a7a', '#8fb4c0', '#d8ecec', '#ffffff'], rubberfruit: ['#4a2a6a', '#8a4fc0', '#c89af0', '#fff6b0'], sunmelon: ['#a88a1a', '#f0d03a', '#fff08a', '#ffffff'], emberbean: ['#5a1a14', '#c8401e', '#ff9a3a', '#fff0a0'] };
export const FAR_TONES = { greenwild: ['#7a6a14', '#dcc64a', '#fff6b0'], fleet: ['#2f3f4a', '#6a8494', '#f4d88a'], storm: ['#33304f', '#6a68a0', '#fff1a8'], mirror: ['#8a8fb0', '#dfe4f4', '#ffe9a6'], dark: ['#3a1410', '#a83a1e', '#ffd86a'] };
export function farLifeArt(I, c, { C, G, U, plant, low, icon }) {
  const T = ['#3f6a5a', '#5f9a7a', '#a4d0a0'];
  c.honeypod = plant([5, 10, 14, 16], [5, 13], G, (a, x, y) => a.b(x, y + 4, 2.2, 3, C.honeypod).p(x, y + 3, '#fff').p(x + 1, y + 8, '#ffd86a'));
  c.saltgourd = low(T, a => a.b(6, 12, 3, 3.4, C.saltgourd).b(14, 12.5, 3.2, 3.2, C.saltgourd).p(5, 10, '#fff').p(13, 11, '#fff'));
  c.rubberfruit = plant([4, 9, 12, 14], [4, 10, 15], U, (a, x, y) => a.b(x, y + 2, 2.2, 2.2, C.rubberfruit).p(x - 1, y + 1, '#fff6b0'));
  c.sunmelon = low(['#5a7a3a', '#8aa850', '#d4e08a'], a => a.b(10, 11, 5.4, 4.6, C.sunmelon).l(7, 8, 7, 14, C.sunmelon[0]).l(13, 8, 13, 14, C.sunmelon[0]).p(9, 8, '#fff'));
  c.emberbean = plant([5, 10, 13, 15], [4, 10, 15], ['#2f2a30', '#5a5058', '#8a7c80'], (a, x, y) => a.l(x, y + 1, x + 1, y + 6, C.emberbean[1], 2).p(x, y + 2, C.emberbean[3]).p(x + 1, y + 5, C.emberbean[3]));
  I.honeypod = icon(a => { a.l(8, 5, 9, 1, G[1], 2).b(8, 9.5, 4.6, 5.4, C.honeypod); for (const y of [7, 10, 13]) a.l(5, y, 11, y, C.honeypod[0]); a.r(6, 5, 1, 2, '#ffffff').r(11, 13, 2, 2, '#ffd86a'); });
  I.saltgourd = icon(a => a.l(8, 3, 10, 1, T[1], 2).b(8, 5, 2.8, 2.8, C.saltgourd).b(8, 11, 5.2, 4.2, C.saltgourd).r(5, 9, 2, 3, '#ffffff').p(11, 12, C.saltgourd[0]).p(10, 14, C.saltgourd[0]));
  I.rubberfruit = icon(a => a.l(8, 4, 6, 1, U[1], 2).b(11, 3, 2.6, 1.6, U).b(8, 10, 5.4, 4.8, C.rubberfruit).l(9, 7, 7, 10, '#fff6b0').l(7, 10, 9, 10, '#fff6b0').l(9, 10, 7, 13, '#fff6b0'));
  I.emberbean = icon(a => { a.l(5, 3, 7, 1, '#5a5058', 2); a.l(5, 4, 12, 13, C.emberbean[0], 5).l(5, 4, 12, 13, C.emberbean[1], 3); for (const [x, y] of [[5, 4], [8, 8], [11, 12]]) a.b(x, y, 1.5, 1.5, [C.emberbean[1], C.emberbean[2], C.emberbean[3], '#fff']); });
  I.sunmelon = icon(a => a.l(8, 4, 10, 1, G[1], 2).b(8, 9.5, 6.2, 5.2, C.sunmelon).l(5, 6, 5, 13, C.sunmelon[0]).l(8, 5, 8, 14, C.sunmelon[0]).l(11, 6, 11, 13, C.sunmelon[0]).r(6, 6, 1, 2, '#ffffff'));
}
