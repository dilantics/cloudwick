// A round bottle with a cork, a little bigger for each strength.
import { POTIONS } from './potions.js';
export function potionArt(P, I) {
  Object.keys(POTIONS).forEach((k, n) => {
    const [dark, mid, light] = POTIONS[k].tone, a = P(16, 16), r = [3.6, 4.4, 5, 5.4][n], cy = 15 - r, top = Math.round(cy - r);
    a.b(8, cy, r, r, ['#9fb4c8', '#d8e8f0', '#ffffff']).r(7, top - 2, 2, 3, '#d8e8f0').r(6, top - 2, 4, 1, '#ffffff').r(7, top - 4, 2, 2, '#b08a5a').r(7, top - 4, 1, 2, '#d9b778');
    a.b(8, cy + .3, r - .5, r - .7, [dark, mid, mid, light]).r(6, Math.round(cy - 1), 1, 2, '#ffffff');
    if (n > 1) a.p(10, Math.round(cy + 1), light).p(9, Math.round(cy - 2), light); if (n > 2) a.r(5, top, 6, 1, '#ffe08c');
    I[k] = a.o().c();
  });
}
