// Pictures of the watering cans, drawn like everything in art.js.
export function canArt(P, I, { WOOD, INK, LOOKS }, CANS) {
  for (const k in CANS) { const M = CANS[k].tone ? LOOKS[CANS[k].tone] : [WOOD[0], WOOD[1], WOOD[2], WOOD[3]], a = P(16, 16);
    a.l(5, 6, 6, 3, M[1]).l(6, 3, 9, 3, M[2]).l(9, 3, 11, 6, M[1]); // handle
    a.l(5, 11, 2, 6, M[1], 2).r(0, 4, 4, 2, M[2]).r(0, 4, 4, 1, M[3]); // spout and rose
    a.r(5, 6, 8, 8, M[1]).r(5, 6, 2, 8, M[2]).r(12, 6, 1, 8, M[0]).r(5, 13, 8, 1, M[0]).r(5, 6, 8, 1, M[3]).r(7, 7, 4, 1, '#58a8d8');
    if (!CANS[k].tone) a.r(5, 9, 8, 1, WOOD[0]).r(5, 11, 8, 1, WOOD[0]); else a.r(7, 9, 1, 3, M[3]);
    I[k] = a.o().c(); }
}
