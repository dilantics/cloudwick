// Pictures for the wild finds, loose earth, the wild patch and the specimen jar. All drawn here, like everything in art.js.
import { FINDS } from './wilds.js';
export function wildArt(P, S, I, { WOOD, INK }) {
  const G = ['#2f6b4f', '#4f9a54', '#8bcf62'];
  const draw = (n, [a, b, c]) => { const q = P(16, 16);
    if (n === 0) q.l(8, 14, 8, 5, G[0]).l(8, 9, 4, 6, G[0]).l(8, 9, 12, 6, G[0]).b(4.5, 4.5, 2.4, 1.8, G).b(11.5, 4, 2.4, 1.8, G).b(8, 3, 2.2, 1.7, G).b(4.6, 9, 2.3, 2.3, [a, b, b, c]).b(11.4, 9, 2.3, 2.3, [a, b, b, c]).b(8, 11.6, 2.5, 2.4, [a, b, b, c]).p(4, 8, c).p(11, 8, c).p(7, 11, c);
    else if (n === 1) q.r(6, 8, 4, 6, '#e8dcc8').r(6, 8, 1, 6, '#fff8ea').r(9, 8, 1, 6, '#b8a890').b(8, 6, 6.4, 4.4, [a, b, b, c]).r(2, 8, 12, 1, a).r(5, 4, 2, 1, c).r(9, 5, 2, 2, c).p(4, 7, c).b(12.6, 12, 2, 1.7, [a, b, c]).r(12, 13, 1, 2, '#e8dcc8');
    else if (n === 2) { q.l(8, 14, 3, 6, a).l(8, 14, 8, 4, a).l(8, 14, 13, 6, a); for (const [x, y] of [[3, 5], [8, 3], [13, 5]]) q.b(x, y, 1.6, 2.2, [a, b, c]); for (const [x, y] of [[2.6, 9], [6, 8], [10.4, 8], [13.6, 9], [5, 12], [11.4, 12]]) q.b(x, y, 2, 1.4, [a, b, c]).p(x, y, c); }
    else q.l(8, 14, 8, 8, G[0]).b(5, 12, 2.6, 1.5, G).b(11.4, 11.4, 2.6, 1.5, G).b(8, 3, 2.1, 2.4, [a, b, c]).b(4.4, 5.4, 2.4, 2.1, [a, b, c]).b(11.6, 5.4, 2.4, 2.1, [a, b, c]).b(5.8, 8.8, 2.2, 2, [a, b, c]).b(10.2, 8.8, 2.2, 2, [a, b, c]).b(8, 6.2, 1.7, 1.7, ['#f0a83a', '#ffe08c']);
    return q.o().c(); };
  for (const k in FINDS) I['find_' + k] = draw(FINDS[k].shape, FINDS[k].tone);
  I.berries = I.find_homea; I.herb = I.find_homeb; I.shroom = I.find_reefc; I.rarefind = I.find_quarryd;
  I.exploring = P(16, 16).r(2, 7, 12, 7, WOOD[1]).r(2, 7, 12, 1, WOOD[3]).r(3, 9, 10, 1, WOOD[2]).r(3, 12, 10, 1, WOOD[2]).l(3, 7, 5, 2, WOOD[2]).l(5, 2, 10, 2, WOOD[2]).l(10, 2, 12, 7, WOOD[2]).b(5.6, 6, 1.9, 1.9, ['#7a2f52', '#c4527e', '#ffb3c8']).b(10.4, 6, 2, 1.7, G).o().c();
  I.wildseed = P(16, 16).b(8, 10, 5.4, 4.8, ['#8a6a48', '#b89468', '#dcc090']).r(5, 3, 6, 3, '#b89468').r(5, 5, 6, 1, '#c4527e').b(6, 11, 1.2, 1.2, ['#c4527e']).b(9, 9.4, 1.2, 1.2, ['#e8a23a']).b(10, 12, 1.2, 1.2, ['#4f9a54']).o().c();
  // Loose earth: a low heap with cracks, and a few crumbs that hop.
  S.earth = [0, 1].map(f => P(16, 12).b(8, 8, 6.4, 3, ['#4a3434', '#74503f', '#9a7050']).l(4, 8, 7, 7, '#3a2830').l(8, 9, 11, 7, '#3a2830').r(6, 3 - f, 1, 1, '#9a7050').r(10, 2 + f, 1, 1, '#9a7050').c());
  S.crops.wild = [0, 1, 2, 3].map(v => { const a = P(16, 18), h = [2, 5, 8, 9][v]; for (const [x, d] of [[4, 0], [8, -1], [12, 1]]) a.l(x, 16, x, 16 - h - d, G[1]).b(x, 15 - h - d, 1.4 + v * .3, 1.2 + v * .3, G); if (v === 3) a.b(4, 7, 2.2, 2, ['#7a2f52', '#c4527e', '#ffb3c8']).b(8, 6, 3, 2, ['#8a5a2e', '#e8a23a', '#fff0a8']).b(12, 5, 2.2, 2.6, ['#2f6b4f', '#5cab74', '#c4f0c0']); return a.o().c(); });
  S.specimen = (() => { const a = P(16, 24); a.r(2, 20, 12, 3, WOOD[1]).r(2, 20, 12, 1, WOOD[3]).r(3, 6, 10, 14, '#bfe4e8').r(4, 4, 8, 2, '#bfe4e8').r(3, 6, 1, 14, '#ffffff').r(12, 6, 1, 14, '#7fb4c0').r(7, 2, 2, 2, WOOD[2]); a.l(8, 19, 8, 13, G[0]).b(8, 9, 1.7, 1.8, ['#8c4035', '#e07a4a', '#ffd2a0']).b(5.8, 11, 1.7, 1.6, ['#8c4035', '#e07a4a', '#ffd2a0']).b(10.2, 11, 1.7, 1.6, ['#8c4035', '#e07a4a', '#ffd2a0']).b(8, 11.4, 1.2, 1.2, ['#ffe08c']).l(5, 7, 5, 10, '#ffffff'); return a.o().c(); })(); I.specimen = S.specimen;
}
