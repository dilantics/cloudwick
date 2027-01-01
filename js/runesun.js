// Sun: a mix of the other seven, in a new order each time, so the next one is always a surprise. It asks nothing of its own: round n is round n of whichever comes up.
import { mix } from './runekit.js';
export const order = (n, past, all, rnd) => { const l = past.slice(-(past.length % all.length || all.length)), left = past.length % all.length ? all.filter(k => !l.includes(k)) : all.filter(k => k !== past.at(-1)); return mix(left, rnd)[0]; };
