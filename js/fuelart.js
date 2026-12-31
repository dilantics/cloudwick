// Pictures for the compressor and the new fuels. All drawn here, like everything in art.js.
export function fuelArt(P, S, I, { INK, WOOD, TIERS }) {
  const IRON = ['#4d5468', '#6b7288', '#8f97aa', '#dfe5ee'], STONE = ['#5d6178', '#7b8096', '#9ba1b3', '#c3c8d2'];
  // A screw press: two posts, a plate that comes down into a tub, and a spout. It takes the colour of its metal.
  [STONE, ...TIERS].forEach((M, n) => { S['compressor' + (n ? n + 1 : '')] = [0, 1].map(f => { const a = P(26, 30), y = f ? 13 : 9;
    a.r(2, 25, 22, 4, M[0]).r(2, 25, 22, 1, M[2]).r(3, 5, 3, 21, M[1]).r(3, 5, 1, 21, M[3]).r(20, 5, 3, 21, M[1]).r(20, 5, 1, 21, M[3]).r(2, 4, 22, 3, M[1]).r(2, 4, 22, 1, M[3]);
    a.r(12, 1, 3, y, IRON[1]); for (let i = 2; i < y; i += 2) a.r(12, i, 3, 1, IRON[3]); if (n) a.r(10, 2, 7, 4, M[2]).r(10, 2, 7, 1, M[3]).r(12, 3, 2, 2, f ? '#fff6c0' : '#5a4a3a'); else a.l(f ? 9 : 8, 1, f ? 17 : 18, 1, WOOD[2], 2);
    a.r(7, 18, 12, 7, WOOD[1]).r(7, 18, 12, 1, WOOD[3]).r(7, 21, 12, 1, INK).r(10, 18, 1, 7, WOOD[0]).r(15, 18, 1, 7, WOOD[0]).r(8, y, 10, 4, IRON[1]).r(8, y, 10, 1, IRON[3]).r(8, y + 3, 10, 1, IRON[0]);
    a.r(19, 22, 3, 2, IRON[2]).p(21, 24, '#e8c23a'); if (f) a.p(21, 25, '#e8c23a').p(21, 26, '#fff0a0'); return a.o().c(); }); });
  I.compressor = S.compressor[0];
  I.seedoil = P(16, 16).r(6, 1, 4, 3, WOOD[2]).r(6, 4, 4, 2, '#d3f3ea').b(8, 10, 5, 5, ['#5f7a2a', '#93b23c', '#cfe06a'], 2).r(5, 8, 2, 4, '#f6ffd0').r(8, 10, 2, 3, '#f7dd8a').p(8, 13, '#d9a748').o().c();
  I.sapbrick = P(16, 16).r(2, 7, 12, 6, '#b8651f').r(2, 7, 12, 2, '#f5b445').r(2, 12, 12, 1, '#7a3f16').r(4, 9, 3, 1, WOOD[0]).r(9, 10, 3, 1, WOOD[0]).r(6, 11, 2, 1, WOOD[3]).r(3, 7, 4, 1, '#ffe08c').o().c();
}
