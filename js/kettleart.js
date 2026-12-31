// The electric kettles: the same pot in another metal, with a coil under it where the fire was and a small light that is on while it cooks.
export function kettleArt(P, S, { ROCK, BRASS, TIERS }) {
  TIERS.forEach((M, n) => { S['kettle' + (n + 2)] = [0, 1].map(on => { const a = P(22, 24), h = on ? '#ffb347' : '#6b4a4a';
    a.r(3, 21, 4, 3, ROCK[0]).r(15, 21, 4, 3, ROCK[0]).r(3, 22, 16, 2, ROCK[1]).r(3, 22, 16, 1, ROCK[2]).r(7, 20, 8, 1, h).r(8, 21, 1, 1, h).r(10, 21, 1, 1, h).r(12, 21, 1, 1, h); if (on) a.r(8, 19, 6, 1, '#fff0a0');
    a.b(11, 14, 8, 6.5, M.slice(0, 3), 2).r(4, 8, 14, 2, M[1]).r(4, 8, 14, 1, M[3]).r(9, 5, 4, 3, M[2]).r(10, 4, 2, 1, BRASS[3]).r(17, 11, 4, 2, M[2]).r(19, 9, 2, 3, M[2]).r(4, 3, 1, 6, ROCK[2]).r(17, 3, 1, 6, ROCK[2]).r(4, 2, 14, 1, ROCK[2]).r(6, 11, 2, 4, M[3]);
    a.r(9, 14, 4, 3, '#2b2135').r(10, 15, 2, 1, on ? '#7df0a0' : '#3f6b57'); return a.o().c(); }); });
}
