// The foundry: a ladle hung in a stone frame. At work it pours glowing metal into the mould beside it. M = the metal it is made of, or nothing for the first one.
const POUR = ['#e2572f', '#ff9a3c', '#ffd35e', '#fff3b8'];
export const foundry = (P, { ROCK, INK }, M) => [0, 1].map(on => {
  const C = M || ['#5a3a48', '#86566a', '#b0788a', '#d9a8b0'], a = P(26, 28);
  a.r(1, 23, 24, 4, ROCK[1]).r(1, 23, 24, 1, ROCK[3]).r(1, 26, 24, 1, ROCK[0]);
  a.r(2, 3, 2, 20, ROCK[1]).r(2, 3, 1, 20, ROCK[2]).r(2, 2, 15, 2, ROCK[2]).r(2, 2, 15, 1, ROCK[3]).r(10, 4, 1, 4, ROCK[0]);
  // The ladle, tipped to the right: its open end runs from the hook down to the lip over the mould.
  const E = [[9, 5], [21, 13], [14, 21], [4, 14]], inside = (x, y) => E.every(([p, q], i) => { const [r, s] = E[(i + 1) % 4]; return (r - p) * (y - q) - (s - q) * (x - p) >= -.5; });
  for (let y = 4; y < 22; y++) for (let x = 3; x < 22; x++) if (inside(x, y)) { const d = ((y - 5) * 12 - (x - 9) * 8) / 14.4, u = ((x - 9) * 12 + (y - 5) * 8) / 14.4; a.p(x, y, d < 2 ? (on ? POUR[d < 1 ? 3 : 2] : '#3a2e48') : d < 3.4 ? C[3] : u < 1.5 ? C[2] : u < 8 ? C[1] : C[0]); }
  a.r(10, 12, 3, 3, ROCK[3]).p(11, 13, INK);
  a.r(15, 20, 10, 4, INK).r(14, 19, 2, 5, C[1]).r(24, 19, 1, 5, C[0]).r(14, 24, 11, 1, C[2]);
  if (on) a.r(20, 13, 3, 8, POUR[1]).r(21, 12, 1, 9, POUR[3]).r(16, 20, 8, 4, POUR[0]).r(16, 20, 8, 2, POUR[2]).r(19, 20, 5, 1, POUR[3]); else a.r(16, 22, 8, 1, '#4a3a48');
  return a.o().c();
});
