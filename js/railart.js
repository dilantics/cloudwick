// Pictures for the rails, the cart and the rail motor. All drawn here, like everything in art.js.
export function railArt(P, S, I, { WOOD, INK, TIERS }) {
  const PLAIN = ['#4d5468', '#8f97aa', '#dfe5ee'], LIVE = ['#7a3a30', '#d0714a', '#ffcf9a'];
  // One picture for each way a rail can join: bit 1 east, 2 west, 4 south, 8 north. Live rails also have a lit version.
  const piece = (bits, M, glow) => { const a = P(16, 16), e = bits & 1, w = bits & 2, s = bits & 4, n = bits & 8, flat = (e || w) && !(s || n), up = !bits || ((s || n) && !(e || w)), tie = (x, y, v) => v ? a.r(x, y, 3, 14, WOOD[0]).r(x, y, 2, 14, WOOD[2]) : a.r(x, y, 14, 3, WOOD[0]).r(x, y, 14, 2, WOOD[2]);
    if (flat) for (const x of [2, 7, 12]) tie(x, 1, 1); else if (up) for (const y of [2, 7, 12]) tie(1, y, 0); else { a.r(2, 2, 12, 12, WOOD[0]).r(2, 2, 12, 11, WOOD[1]).r(3, 3, 10, 1, WOOD[2]); }
    const bar = (x, y, wd, h) => { a.r(x, y, wd, h, M[1]); if (wd > h) a.r(x, y, wd, 1, M[2]).r(x, y + 1, wd, 1, M[0]); else a.r(x, y, 1, h, M[2]).r(x + 1, y, 1, h, M[0]); };
    if (flat) { bar(0, 4, 16, 2); bar(0, 10, 16, 2); } else if (up) { bar(4, 0, 2, 16); bar(10, 0, 2, 16); }
    else { if (e) { bar(e && w ? 0 : 10, 4, e && w ? 16 : 6, 2); bar(e && w ? 0 : 10, 10, e && w ? 16 : 6, 2); } else if (w) { bar(0, 4, 6, 2); bar(0, 10, 6, 2); } if (s) { bar(4, 10, 2, 6); bar(10, 10, 2, 6); } if (n) { bar(4, 0, 2, 6); bar(10, 0, 2, 6); } if (!n) bar(4, 4, 8, 2); if (!s) bar(4, 10, 8, 2); if (!w) bar(4, 4, 2, 8); if (!e) bar(10, 4, 2, 8); }
    if (M === LIVE) { const c = glow ? '#fff6c0' : '#5a4a3c'; if (flat) a.r(0, 7, 16, 2, '#33293a').r(0, 7, 16, 1, c); else if (up) a.r(7, 0, 2, 16, '#33293a').r(7, 0, 1, 16, c); else a.r(6, 6, 4, 4, '#33293a').r(7, 7, 2, 2, c); }
    return a.c(); };
  S.rails = { rail: [], erail: [], lit: [] }; for (let b = 0; b < 16; b++) { S.rails.rail[b] = piece(b, PLAIN); S.rails.erail[b] = piece(b, LIVE); S.rails.lit[b] = piece(b, LIVE, true); }
  S.floors.rail = S.rails.rail[3]; S.floors.erail = S.rails.erail[3]; I.rail = S.rails.rail[3]; I.erail = S.rails.lit[3];
  // The cart comes in two halves, so Wick sits between them. [seen from the side, seen along the track]
  const TUB = ['#2f3a52', '#4a5a78', '#7488a8', '#b8c8dc'];
  S.cart = [[P(24, 14).r(2, 3, 20, 4, TUB[0]).r(2, 2, 20, 1, TUB[2]).o().c(), P(24, 14).r(1, 1, 22, 2, TUB[3]).r(2, 3, 20, 6, TUB[1]).r(2, 3, 20, 1, TUB[2]).r(3, 8, 18, 1, TUB[0]).r(6, 4, 1, 4, TUB[0]).r(17, 4, 1, 4, TUB[0]).r(4, 9, 4, 4, INK).r(16, 9, 4, 4, INK).r(5, 10, 2, 2, TUB[2]).r(17, 10, 2, 2, TUB[2]).o().c()],
    [P(20, 14).r(2, 3, 16, 4, TUB[0]).r(2, 2, 16, 1, TUB[2]).o().c(), P(20, 14).r(1, 1, 18, 2, TUB[3]).r(2, 3, 16, 7, TUB[1]).r(2, 3, 16, 1, TUB[2]).r(8, 4, 4, 4, '#ffb347').r(9, 5, 2, 2, '#fff0a8').r(3, 10, 3, 3, INK).r(14, 10, 3, 3, INK).o().c()]];
  TIERS.forEach((M, n) => { S['motor' + (n ? n + 1 : '')] = [0, 1].map(f => { const a = P(22, 22); a.r(2, 17, 18, 4, '#3b3f55').r(2, 17, 18, 1, '#7b8096').r(4, 5, 14, 12, M[1]).r(4, 5, 14, 2, M[3]).r(4, 15, 14, 2, M[0]); for (const x of [6, 15]) a.r(x, 7, 1, 8, M[0]); a.b(11, 11, 4.2, 4.2, ['#33293a', '#4d5468', '#8f97aa', '#dfe5ee']); f ? a.l(8, 8, 14, 14, M[3], 1).l(14, 8, 8, 14, M[3], 1) : a.l(11, 7, 11, 15, M[3], 1).l(7, 11, 15, 11, M[3], 1); a.r(10, 10, 2, 2, f ? '#fff6c0' : INK).r(8, 2, 6, 3, M[0]).r(8, 2, 6, 1, M[2]); return a.o().c(); }); });
  I.motor = S.motor[0];
}
