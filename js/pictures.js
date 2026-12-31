// Ten wordless pictures, painted by code, that together show how the beacon went out. Drawn at 104 by 72.
import { canvas, hash } from './art.js';
const W = 104, H = 72, SKY = { day: ['#5b8fb8', '#8fb6cc', '#f2c7b0'], dusk: ['#2f4a72', '#6a6f9a', '#e8a08a'], dark: ['#171326', '#262042', '#3a3160'], dawn: ['#4a6fa0', '#e8a08a', '#ffe0a8'] };
export const make = (sky, paint) => { const c = canvas(W, H), g = c.getContext('2d'), r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x | 0, y | 0, w | 0, h | 0); }; const S = SKY[sky]; S.forEach((k, i) => r(0, i * 24, W, 24, k)); for (let i = 0; i < W; i += 2) for (const y of [23, 47]) if (hash(i, y) > .5) r(i, y, 2, 2, S[y > 30 ? 2 : 1]); const o = {
  r, disc(x, y, a, k, b = a) { for (let v = -b; v <= b; v++) { const w = Math.round(a * Math.sqrt(Math.max(0, 1 - v * v / (b * b)))); r(x - w, y + v, w * 2 + 1, 1, k); } return o; },
  glow(x, y, a, k = '#ffcf6b') { for (const [m, q] of [[1, .14], [.7, .2], [.42, .34]]) { g.globalAlpha = q; o.disc(x, y, a * m, k); } g.globalAlpha = 1; return o; },
  land(x, y, w, k = '#6fae52') { r(x, y, w, 3, k); r(x, y, w, 1, '#a5d46c'); for (let i = 0; i < w; i += 2) r(x + i, y + 3, 2, 3 + hash(i, x) * 9 * Math.sin(Math.PI * (i + 1) / (w + 1)), i % 4 ? '#5f3a34' : '#7d4d3e'); return o; },
  beacon(x, y, lit, broken) { r(x - 6, y - 4, 13, 4, '#7b8096'); r(x - 6, y - 4, 13, 1, '#c3c8d2'); r(x - 3, y - 20, 7, 16, '#9ba1b3'); r(x - 3, y - 20, 2, 16, '#c3c8d2'); r(x - 5, y - 28, 11, 8, lit ? '#ffcf6b' : '#383350'); r(x - 5, y - 29, 11, 2, '#8a5640'); r(x - 5, y - 21, 11, 1, '#8a5640'); if (lit) { r(x - 2, y - 27, 5, 6, '#fff6da'); o.glow(x, y - 24, 30); } if (broken) { r(x + 2, y - 28, 4, 8, SKY[sky][1]); r(x + 7, y - 3, 3, 3, '#9ba1b3'); r(x - 11, y - 2, 4, 2, '#7b8096'); } return o; },
  keeper(x, y, k = '#e85b45', lit = true) { r(x - 3, y - 5, 7, 5, '#35497c'); r(x - 3, y - 6, 7, 1, k); r(x - 4, y - 12, 9, 6, lit ? '#ffcf6b' : '#5d6178'); r(x - 4, y - 13, 9, 1, '#c98f3a'); r(x - 2, y - 10, 1, 2, '#2a2237'); r(x + 2, y - 10, 1, 2, '#2a2237'); if (lit) o.glow(x, y - 9, 9); return o; },
  shape(x, y, a) { o.disc(x, y, a, '#0e0b1a'); for (let i = 0; i < 9; i++) r(x - a + i * a / 4, y + a * .6, 2, a * .5 + hash(i, a) * 8, '#0e0b1a'); r(x - a * .4, y - a * .15, 3, 3, '#ff7a32'); r(x + a * .3, y - a * .15, 3, 3, '#ff7a32'); return o; },
  star(x, y, k = '#ffe79a') { r(x, y, 2, 2, k); return o; } }; paint(o); return c; };
const MADE = {}, PAINT = [
  ['day', o => { o.land(34, 54, 38).beacon(52, 54, true); for (const [x, y] of [[8, 30], [18, 14], [90, 22], [96, 38], [80, 10]]) o.glow(x, y, 6).star(x, y); }],             // the light, and others answering
  ['day', o => { o.land(14, 52, 78).beacon(52, 52, true); [20, 34, 70, 84].forEach((x, i) => o.keeper(x, 52, ['#e85b45', '#2fa3a8', '#8d7bd0', '#7fbd50'][i])); }],             // it had keepers
  ['dusk', o => { o.shape(88, 26, 13); o.land(8, 56, 46).beacon(22, 56, true).keeper(42, 56); }],                                                                                 // something came to the edge of the light
  ['dusk', o => { o.shape(52, 20, 19); o.land(6, 58, 92); for (const x of [18, 34, 70, 88]) { o.disc(x, 54, 4, '#171326'); o.r(x - 2, 52, 1, 1, '#ff7a32'); o.r(x + 2, 52, 1, 1, '#ff7a32'); } o.keeper(52, 58); }], // and it did not come alone
  ['dark', o => { o.land(20, 56, 64).beacon(52, 56, true); for (const [x, y, k] of [[14, 20, '#c98f3a'], [26, 8, '#93d6da'], [82, 9, '#8d7bd0'], [94, 24, '#e85b45']]) { o.glow(x, y, 7, k); o.disc(x, y, 3, k); } o.keeper(34, 56, '#2fa3a8').keeper(72, 56, '#8d7bd0'); }], // the keepers sent its parts away, to be safe
  ['dark', o => { o.land(26, 58, 52).beacon(52, 58, false); o.shape(52, 26, 24); o.glow(52, 32, 10).disc(52, 32, 3, '#ffcf6b'); }],                                                 // it swallowed the light
  ['dark', o => { o.land(6, 56, 26, '#4a6a58').land(40, 60, 26, '#4a6a58').land(76, 52, 24, '#4a6a58').beacon(52, 60, false, true); }],                                         // the land came apart
  ['dark', o => { o.land(16, 56, 72, '#4a6a58'); [26, 42, 62, 78].forEach((x, i) => o.keeper(x, 56, ['#e85b45', '#2fa3a8', '#8d7bd0', '#7fbd50'][i], i === 0)); }],                 // one lantern still burned
  ['dark', o => { o.land(60, 58, 34, '#4a6a58'); for (let i = 0; i < 8; i++) o.star(18 + i * 6, 6 + i * i * .8, i > 5 ? '#ff7a32' : '#b5642c'); o.glow(70, 46, 14).disc(70, 46, 3, '#ffcf6b'); }], // it carried the last ember a long way
  ['dawn', o => { o.land(34, 58, 38); o.r(48, 47, 1, 11, '#8a5640'); o.disc(48, 43, 7, '#5cab54', 6); o.keeper(60, 58); o.glow(60, 49, 18); }],                                    // and woke beside a tree
];
export const picture = n => MADE[n] ||= make(...PAINT[n]);
