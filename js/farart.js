// Pictures for the places past the Greenwild, gathered for art.js, world.js and main.js. Each place draws its own in a file of its own.
import * as R from './rules.js'; import * as Fleet from './fleetart.js'; import * as Storm from './stormart.js'; import * as Mirror from './mirrorart.js'; import * as Dark from './darkart.js'; import * as Acts from './actart.js'; import * as Topple from './toppleart.js'; import * as Hush from './hushart.js';
const all = () => [Fleet, Storm, Mirror, Dark, Acts, Topple, Hush], tab = k => Object.assign({}, ...all().map(P => P[k] || {}));
export const FAR_GROUND = tab('GROUND'), FAR_ICONS = tab('ICONS'), FAR_FX = tab('FX'), FAR_LOOKS = new Set(all().flatMap(P => P.LOOKS || []));
// Places with a ready-made world to try, at ?try=name.
export const TRIES = ['greenwild', 'last', ...R.STEPS.map(Q => Q.isle)];
export const farArt = (P, S, I, tools) => { for (const A of all()) A.art(P, S, I, tools); };
export const drawFar = (view, g, s, list, X, Y, t, see) => { for (const A of all()) A.draw?.(view, g, s, list, X, Y, t, see); };
export const glowFar = (s, glow, X, Y, fl) => { for (const A of all()) A.glows?.(s, glow, X, Y, fl); };
export const farEvent = (view, e) => all().some(A => A.event?.(view, e));
