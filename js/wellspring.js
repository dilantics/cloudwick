// The wellspring: water that never runs dry, wherever you want it. Learned with Water magic. It fills buckets and watering cans and keeps
// the beds around it wet, like the spring at Home. Next to lava it makes one block of stone at a time, like water you poured.
export const N_ITEMS = { wellspring: { name: 'Wellspring' } };
export const N_PLACE = { wellspring: ['machine', 'wellspring'] };
export const N_MACHINES = { wellspring: { cost: { wellspring: 1 }, blurb: 'Water that never runs dry. Fill any number of buckets and watering cans here. Beds close by count as watered.' } };
export const N_CRAFT = { wellspring: { in: { stone: 40, pearl: 4, waterbucket: 2 }, n: 1, also: { bucket: 2 }, back: 'You get the two buckets back, empty.', needs: 'reef', magic: 'water' } };
export const N_WHERE = { wellspring: 'Make it at a workbench, once Water magic is yours.' };
export const is = m => m.kind === 'wellspring';
// Water that no bucket can empty: the melted spring, or a wellspring.
export const flows = m => (m.kind === 'ice' && m.left <= 0) || is(m);
export const between = (s, a, b) => Object.values(s.machines).some(m => is(m) && m.x === a && m.y === b);
// A round stone basin, with the water welling up in the middle.
export function wellArt(P, S, I) {
  const K = ['#5d6178', '#7b8096', '#9ba1b3', '#c3c8d2'], Q = ['#2f7fb0', '#3f97c4', '#5cb4d6', '#b5ecf2'];
  S.wellspring = [0, 1, 2, 3].map(f => { const a = P(22, 24), up = [0, 1, 2, 1][f];
    a.r(3, 13, 16, 8, K[1]).r(2, 14, 18, 6, K[1]).r(5, 21, 12, 1, K[0]).r(3, 19, 16, 2, K[0]); for (const [x, y, w] of [[3, 16, 4], [9, 17, 5], [16, 16, 3], [5, 19, 5], [12, 20, 4]]) a.r(x, y, w, 1, K[2]);
    a.r(3, 8, 16, 7, K[2]).r(2, 9, 18, 5, K[2]).r(5, 7, 12, 9, K[2]).r(5, 7, 12, 1, K[3]).r(3, 8, 2, 1, K[3]).r(17, 8, 2, 1, K[3]).r(2, 9, 1, 2, K[3]);
    a.r(5, 9, 12, 5, Q[0]).r(6, 8, 10, 7, Q[0]).r(5, 10, 12, 4, Q[1]).r(6, 14, 10, 1, Q[1]); for (const [x, y, w] of [[6, 11, 3], [13, 13, 3], [12, 10, 3], [7, 13, 2]]) a.r(x + (f & 1), y, w, 1, Q[2]);
    a.r(9, 8 - up, 4, 4 + up, Q[2]).r(10, 7 - up, 2, 4 + up, Q[3]).p(10, 6 - up, '#ffffff').r(8, 11, 6, 1, Q[3]); if (f === 2) a.p(7, 6, Q[3]).p(14, 5, Q[3]); if (f === 3) a.p(6, 8, '#ffffff').p(15, 8, '#ffffff'); return a.o().c(); });
  I.wellspring = S.wellspring[1];
}
