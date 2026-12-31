// How long every crop takes, in seconds beside water. Early crops are slow, and each place's crop is a little slower than the last one's.
// rules.js puts these on CROPS. Water from a can or sprinkler makes a bed twice as fast as that (WATERED_PACE), and dry ground slows it down (R.DRY).
import { TUCKS } from './feasts.js';
export const WATERED_PACE = 2; // from a can, a sprinkler, a spell or rain
export const FIRST = 375, STEP = 37.5; // the rare crop of Home, and what each place after it adds. The fifteenth takes 15 minutes.
const places = Object.keys(TUCKS);
export const secsOf = region => FIRST + STEP * Math.max(0, places.indexOf(region));
// The vines that chests use have their times in reach.js.
export const SECS = { wheat: 300, melon: 450, wild: secsOf('home'), flax: secsOf('dunes'),
  sunroot: secsOf('dunes'), saltleaf: secsOf('reef'), windbean: secsOf('peaks'), frostberry: secsOf('frost'), ...Object.fromEntries(places.map(r => [TUCKS[r], secsOf(r)])) };
export function slow(CROPS, USES) { for (const k in CROPS) { if (SECS[k]) CROPS[k].secs = SECS[k]; if (CROPS[k].seed && USES[k]) USES[k].blurb += ` ${span(CROPS[k].secs)} beside water.`; } }
export const span = secs => { const m = Math.round(secs / 30) / 2; return `About ${Math.floor(m) || ''}${m % 1 ? '\u00bd' : ''} minute${m > 1 ? 's' : ''}`; };
// Seconds until this bed is ripe if nobody touches it again: the water still in it first, then its usual pace. times: everything that speeds up both.
export const wait = (b, pace, times) => { const t = b.t / times, w = Math.max(0, b.wet || 0); return t <= w * WATERED_PACE ? t / WATERED_PACE : w + (t - w * WATERED_PACE) / pace; };
export const about = secs => secs < 90 ? `${Math.max(5, Math.ceil(secs / 5) * 5)} seconds` : `${Math.round(secs / 60)} minutes`;
