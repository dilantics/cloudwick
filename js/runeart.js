// The rune table: what it is made of, its words and its picture. The rules are in runes.js.
export const N_ITEMS = { runetable: { name: 'Rune table' } };
export const N_PLACE = { runetable: ['machine', 'runetable'] };
export const N_MACHINES = { runetable: { cost: { runetable: 1 }, blurb: 'Puzzles that train your elements.' } };
export const N_CRAFT = { runetable: { in: { stone: 20, glass: 4, tin: 2 }, n: 1, needs: 'dunes', magic: 'any' } };
// A slab on a stone foot, with a rune that glows through its colors.
const GLOW = [['#ef6a4c', '#ffcf6b'], ['#3f97c4', '#b5ecf2'], ['#5cab54', '#d9f5a8'], ['#9a6fd0', '#eadcff']];
export function runeArt(P, S, I) {
  S.runetable = GLOW.map(([a, b]) => { const q = P(26, 24);
    q.r(7, 14, 12, 7, '#5d6178').r(7, 14, 4, 7, '#7b8096').r(5, 20, 16, 3, '#5d6178').r(5, 20, 16, 1, '#9ba1b3').r(2, 11, 22, 4, '#5d6178').r(2, 11, 22, 1, '#7b8096');
    q.r(3, 3, 20, 8, '#9ba1b3').r(2, 4, 22, 7, '#9ba1b3').r(3, 3, 20, 1, '#c3c8d2').r(2, 4, 1, 6, '#c3c8d2'); q.r(8, 4, 10, 6, '#3a3556').r(7, 5, 12, 4, '#3a3556');
    q.r(12, 4, 2, 6, a).r(9, 6, 8, 1, a).p(10, 5, a).p(15, 5, a).p(10, 8, a).p(15, 8, a).r(12, 6, 2, 1, b); q.p(4, 6, a).p(21, 6, a).p(4, 9, b).p(21, 9, b); return q.o().c(); });
  I.runetable = S.runetable[0];
}
