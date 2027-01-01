// Hushfang itself, a great snow leopard. Limbs are tapered tubes along a curve, lit from the upper left; one head serves every pose.
const INK = '#1b2034', LINE = '#5d6a8d', FUR = ['#8693b3', '#b0bcd2', '#d5deea', '#f3f7fb'], FAR = ['#66739a', '#7d8bae', '#95a3c2', '#a9b6d0'], WHITE = ['#b9c5d9', '#dbe4ee', '#f4f8fc', '#ffffff'], SPOT = '#4d5878', SPOT2 = '#7a87a8', PINK = '#d98a9c', EYE = ['#1f86b4', '#5fd6f5', '#e0fbff'];
const curve = l => { if (l.length < 2) return l; const o = [], at = i => l[Math.max(0, Math.min(l.length - 1, i))]; for (let i = 0; i < l.length - 1; i++) for (let k = 0; k <= 12; k++) { const t = k / 12, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]; o.push([0, 1, 2].map(n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t))); } return o; };
// Several tubes as one soft shape, with a dark line where it lies over something drawn before.
function tube(a, pal, ...lines) { return seam(a, pal, -1, lines); }
// from: how far down the dark line starts, so a leg grows out of the body instead of lying on it.
function seam(a, pal, from, lines) {
  const dots = lines.flatMap(curve), on = new Map(), was = a.d.slice();
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) { let m = 1, q = null; for (const d of dots) { const v = Math.hypot(x + .5 - d[0], y + .5 - d[1]) / d[2]; if (v < m) { m = v; q = d; } } if (!q) continue; const v = .62 - (x + .5 - q[0]) / q[2] * .2 - (y + .5 - q[1]) / q[2] * .5; on.set(y * a.w + x, 1); a.p(x, y, pal[Math.max(0, Math.min(pal.length - 1, Math.floor(v * pal.length)))]); }
  for (const i of on.keys()) if ((i / a.w | 0) >= from && [i - 1, i + 1, i - a.w, i + a.w].some(j => !on.has(j) && was[j])) a.p(i % a.w, i / a.w | 0, LINE);
  return (x, y) => on.has((y | 0) * a.w + (x | 0));
}
// Broken rings, as on a snow leopard, kept inside the shape they belong to.
const rose = (a, inn, l) => { l.forEach(([x, y, s = 1], n) => { const dots = s ? [[[0, 0], [1, 0], [2, 0], [-1, 1], [-1, 2], [4, 1], [4, 2], [0, 3], [1, 3], [3, 3]], [[1, 0], [2, 0], [3, 0], [0, 1], [-1, 2], [4, 2], [1, 3], [2, 3], [3, 3]], [[0, 0], [2, -1], [3, 0], [-1, 1], [0, 2], [3, 2], [4, 1], [1, 3], [2, 3]]][n % 3] : [[0, 0], [1, 0], [0, 1], [1, 1]]; dots.forEach(([i, j], k) => { if (inn(x + i, y + j)) a.p(x + i, y + j, SPOT); }); if (s) for (const [i, j] of [[1, 1], [2, 1], [1, 2], [2, 2]]) if (inn(x + i, y + j)) a.p(x + i, y + j, SPOT2); }); };
const tail = (a, l) => { const inn = tube(a, FUR, l), c = curve(l); let run = 0; for (let i = 1; i < c.length; i++) { run += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); const end = i > c.length - 9, band = Math.floor(run / 3.2) % 3 === 1; if (!end && !band) continue; for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) if (x * x + y * y <= (c[i][2] + (end ? 1.5 : 0)) ** 2 && inn(c[i][0] + x, c[i][1] + y) && (end || Math.abs(x * (c[i][0] - c[i - 1][0]) + y * (c[i][1] - c[i - 1][1])) < .8)) a.p(c[i][0] + x, c[i][1] + y, end ? (x + y < -3 ? '#7482a5' : '#55617f') : SPOT2); } };
// leg: hip or shoulder down to the paw
const leg = (a, far, l, claws) => { const [x, y, r] = l[l.length - 1], inn = seam(a, far ? FAR : FUR, l[0][1] + 1, [l, [[x, y, r], [x + 3.4, y + .5, r - .4]]]); for (const d of [1, 4]) a.r(x + d, y + 1, 1, 2, far ? '#56628a' : LINE); if (claws) for (const d of [3, 5, 7]) a.p(x + d, y + 3, '#ffffff'); return inn; };
// eyes: 0 shut, 1 narrow, 2 wide, 3 squeezed. jaw: open. k: how far the face is turned to the right.
function head(a, x, y, { eyes = 1, jaw = 0, k = 0 } = {}) {
  for (const d of [-1, 1]) { const q = x + d * 8.5 + (d > 0 ? -k * .3 : 0); tube(a, ['#4d5878', '#66739a', '#8693b3'], [[q, y - 6, 4.4], [q + d * .8, y - 9, 3.6]]); a.b(q + .5, y - 8, 2.2, 2.6, [PINK, '#eab4c0']); }
  const inn = tube(a, FUR, [[x, y - 2, 10.2]], [[x - 3.5, y, 8.8], [x + 3.5, y, 8.8]], [[x - 7.5, y + 3.5, 5.6], [x - 4, y + 5, 5]], [[x + 7.5, y + 3.5, 5.6], [x + 4, y + 5, 5]]), f = Math.round(x + k), p = (i, j, c) => a.p(f + i, y + j, c);
  // ruff on the cheeks
  for (const d of [-1, 1]) { a.b(x + d * 8 + k * .4, y + 5, 3.8, 3.6, WHITE); for (const [i, j] of [[12, 3], [11, 5], [10, 7]]) if (inn(x + d * i, y + j)) a.r(x + d * i, y + j, 1, 1, SPOT2); }
  for (const [i, j] of [[-1, -9], [1, -9], [-4, -8], [4, -8], [-2, -7], [2, -7], [0, -6], [-6, -6], [6, -6], [-3, -5], [3, -5]]) a.r(f + i, y + j, 1, 2, SPOT);
  if (jaw) { a.b(f + .5, y + 9, 5, 4.6, ['#54203a', '#7c2f4b']); a.b(f + .5, y + 11.4, 2.8, 1.8, ['#c65f78', '#e58a9c']); a.r(f - 3, y + 13, 8, 1, WHITE[1]); }
  a.b(f - 2.2, y + 5.2, 3.9, 3.1, WHITE).b(f + 3.2, y + 5.2, 3.9, 3.1, WHITE); a.r(f - 1, y + 1, 3, 3, FUR[2]);
  a.r(f - 1, y + 3, 3, 1, '#b8677c').r(f - 1, y + 2, 3, 1, PINK).p(f, y + 4, '#8c4a60'); p(0, 5, INK); p(0, 6, INK);
  if (jaw) { for (const d of [-3, 3]) a.r(f + d, y + 7, 1, 4, '#ffffff').p(f + d - Math.sign(d), y + 7, '#ffffff'); } else if (eyes) { for (const [i, j] of [[-1, 7], [-2, 7], [-3, 6], [1, 7], [2, 7], [3, 6]]) p(i, j, LINE); a.r(f - 2, y + 8, 1, 2, '#ffffff').r(f + 2, y + 8, 1, 2, '#ffffff'); }
  for (const d of [-1, 1]) for (const [i, j] of [[3, 5], [5, 4], [4, 6]]) p(d * i, j, SPOT2);
  for (const d of [-1, 1]) { const e = (i, j, c) => p(d * i, j, c); // i counts outwards from the nose
    if (eyes === 0) { for (const [i, j] of [[3, 1], [4, 2], [5, 2], [6, 2], [7, 1]]) e(i, j, INK); continue; }
    if (eyes === 3) { for (const [i, j] of [[7, -2], [6, -1], [5, 0], [4, 0], [5, 1], [6, 2], [7, 2]]) e(i, j, INK); continue; }
    const h = eyes === 2 ? 1 : 0; for (const [i, j] of [[2, 0], [3, -1 - h], [4, -2 - h], [5, -2 - h], [6, -3 - h], [7, -3 - h], [8, -3 - h]]) { e(i, j, INK); e(i, j + 1, INK); } for (const [i, j] of [[3, 1], [4, 1], [5, 1], [6, 0], [7, -1]]) { e(i, j + 1, INK); }
    for (let i = 3; i <= 7; i++) for (let j = [0, 0, 0, 0, -1, -1, -1, -1][i] - h; j <= [0, 0, 0, 1, 1, 1, 0, -1][i]; j++) e(i, j, i === 5 && (eyes === 1 || Math.abs(j) < 3) ? INK : j === -h && i === 4 ? '#ffffff' : j < 0 ? EYE[2] : EYE[1]); e(2, 1, SPOT); e(2, 2, SPOT); }
  return inn;
}
export const COLORS = { INK, FUR, WHITE, PINK };
export function cats(P) {
  const done = a => a.o(INK).c(), W = 92, H = 64;
  const walk = v => { const a = P(W, H), k = v ? 1 : -1;
    tail(a, [[19, 32, 3.4], [11, 34, 3.6], [6, 27, 4], [7, 17, 4.4], [13, 11 + k, 4.6]]);
    leg(a, 1, [[30, 38, 7], [33 - k * 2, 46, 4.6], [27 - k * 4, 51, 3], [28 - k * 5, 58, 3.3]]); leg(a, 1, [[60, 38, 6.5], [60 + k * 3, 47, 4.2], [60 + k * 5, 53, 3.2], [61 + k * 6, 58, 3.3]]);
    const b = tube(a, FUR, [[25, 34, 10.5], [34, 33, 10], [44, 35, 9.5], [55, 31, 11.5], [66, 29, 9]], [[27, 38, 8], [42, 39, 7.5], [56, 38, 8]]);
    rose(a, b, [[21, 27], [28, 24], [35, 25], [42, 27], [49, 22], [24, 33], [38, 31], [45, 33], [52, 29], [33, 37, 0], [41, 38], [48, 40, 0], [57, 22, 0], [59, 28, 0]]);
    const h = leg(a, 0, [[26, 38, 8.5], [30 + k * 2, 47, 5.2], [24 + k * 4, 52, 3.2], [25 + k * 5, 58, 3.5]]); rose(a, h, [[22, 36], [28, 41], [26, 47, 0], [25 + k * 4, 52, 0]]); const s = leg(a, 0, [[56, 36, 8], [55 - k * 2, 46, 4.8], [56 - k * 4, 53, 3.4], [57 - k * 5, 58, 3.5]]); rose(a, s, [[52, 34], [57, 39], [54 - k, 45, 0], [55 - k * 3, 51, 0]]);
    head(a, 74, 29 + v, { k: 2 }); return done(a); };
  const crouch = () => { const a = P(W, H); tail(a, [[17, 42, 3.4], [10, 49, 3.6], [6, 45, 4], [6, 36, 4.4], [11, 30, 4.6]]); leg(a, 1, [[62, 48, 6], [70, 54, 4], [80, 58, 3.3]]);
    const b = tube(a, FUR, [[26, 40, 11.5], [36, 42, 10.5], [47, 45, 9.5], [58, 41, 11.5], [66, 42, 9]], [[28, 48, 9], [56, 50, 8]]); rose(a, b, [[22, 31], [29, 31], [36, 34], [43, 37], [50, 34], [56, 31], [40, 42], [47, 44], [41, 50, 0], [62, 37, 0]]);
    const h = leg(a, 0, [[26, 46, 9.5], [35, 52, 5], [28, 57, 3.2], [35, 58, 3.4]]); rose(a, h, [[20, 42], [27, 43], [24, 49], [33, 50, 0]]); const s = leg(a, 0, [[57, 46, 8], [55, 54, 4.6], [66, 58, 3.5]]); rose(a, s, [[52, 44], [58, 49, 0]]); head(a, 75, 43, { k: 2, jaw: 0, eyes: 2 }); return done(a); };
  const leap = () => { const a = P(W, H); tail(a, [[20, 36, 3.4], [13, 34, 3.8], [7, 27, 4.2], [7, 17, 4.6]]); leg(a, 1, [[30, 40, 7], [25, 49, 4.4], [16, 54, 3.2], [11, 57, 3.2]]); leg(a, 1, [[60, 32, 6.5], [71, 41, 4.2], [80, 46, 3.4]], 1);
    const b = tube(a, FUR, [[26, 38, 10], [36, 33, 9.5], [47, 30, 9.5], [57, 26, 11.5], [67, 23, 9]], [[29, 42, 7], [44, 37, 7], [57, 33, 8]]); rose(a, b, [[21, 32], [27, 28], [34, 26], [41, 24], [48, 20], [55, 17, 0], [37, 32], [45, 31], [51, 27], [40, 39, 0], [48, 37, 0], [30, 35]]);
    const h = leg(a, 0, [[26, 41, 8.5], [19, 48, 5], [11, 49, 3.3], [5, 52, 3.1]]); rose(a, h, [[22, 38], [25, 44, 0], [17, 45, 0]]); const s = leg(a, 0, [[56, 31, 8], [66, 38, 5], [76, 39, 3.9], [82, 40, 3.9]], 1); rose(a, s, [[53, 29], [60, 34, 0], [67, 37, 0]]); head(a, 76, 18, { k: 2, jaw: 1, eyes: 2 }); return done(a); };
  const stuck = () => { const a = P(W, H); tail(a, [[18, 50, 3.4], [10, 45, 3.8], [7, 36, 4.2], [12, 29, 4.6]]); const b = tube(a, FUR, [[27, 56, 11], [38, 52, 11], [50, 47, 10.5], [60, 43, 11], [66, 41, 9]], [[56, 54, 8], [40, 60, 8]]); rose(a, b, [[22, 48], [29, 46], [36, 43], [43, 40], [51, 37], [33, 52], [42, 49], [49, 46], [26, 57], [38, 57, 0]]); leg(a, 1, [[66, 50, 6], [76, 54, 4], [83, 58, 3.3]]); const s = leg(a, 0, [[55, 49, 7.5], [55, 55, 4.6], [62, 58, 3.5]]); rose(a, s, [[51, 47], [57, 52, 0]]); head(a, 74, 39, { k: 1, eyes: 3, jaw: 1 }); return done(a); };
  const sleep = () => { const a = P(W, H); const b = tube(a, FUR, [[26, 47, 13.5], [38, 44, 14.5], [52, 47, 12.5]]); rose(a, b, [[18, 39], [25, 35], [32, 31], [39, 32], [46, 35], [22, 46], [29, 42], [36, 38], [43, 41], [52, 38], [34, 47], [42, 48]]); head(a, 62, 46, { eyes: 0 }); tail(a, [[15, 52, 3.6], [24, 57, 4], [38, 58, 4.2], [52, 58, 4.4]]); return done(a); };
  const sit = v => { const a = P(62, 70); tail(a, [[44, 60, 3.6], [53, 60, 3.8], [57, 51, 4], [53, 43, 4.4], [56, 35, 4.6]].map(q => [q[0] - 1, q[1] + 3, q[2]])); for (const d of [-1, 1]) { const h = leg(a, 0, [[30 + d * 11, 51, 8], [30 + d * 14 - 1, 60, 5], [30 + d * 15 - 2, 64, 3.4]]); rose(a, h, [[28 + d * 15, 47], [29 + d * 13, 54, 0]]); }
    const b = tube(a, FUR, [[30, 31, 11.5], [30, 40, 14], [30, 51, 13]]); seam(a, WHITE, 99, [[[30, 33, 7.5], [30, 42, 5.5], [30, 52, 3]]]); rose(a, b, [[18, 35], [17, 42], [39, 35], [39, 42]]);
    for (const d of [-1, 1]) { const l = leg(a, 0, [[30 + d * 6, 42, 5.5], [30 + d * 6, 54, 4.2], [30 + d * 6 - 1.5, 64, 3.7]]); rose(a, l, [[29 + d * 7, 46, 0], [28 + d * 6, 52, 0], [30 + d * 6, 57, 0]]); } head(a, 30, 20, { eyes: v }); return done(a); };
  return { side: [walk(0), walk(1), crouch(), leap(), stuck(), sleep()], sit: [sit(0), sit(1), sit(2)] };
}
