// Fire: a grass fire. Each stone you lay, the fire spreads one tile every way. Cut it off from every hut before it gets there.
// A board is only kept if a program saved the huts, and how often it manages by luck says how hard the board is.
import { C, INK, px, flame, disc, beside, cellAt, step, fit, any, mix } from './runekit.js';
const SIZE = [[6, 6], [6, 7], [7, 8], [7, 9], [8, 9], [8, 10], [9, 10], [9, 11]], HUTS = [2, 3, 3, 4, 5, 5, 6, 6, 7, 8], FIRES = [1, 1, 1, 1, 1, 1, 2];
const LUCK = [.8, .65, .5, .4, .3, .22, .17, .13, .1, .08, .07], LONG = [2, 3, 3, 4, 4, 5, 5, 6, 6, 7], TRIES = 300; // the most often the program may win by luck, and the fewest stones it may take
// Tile kinds: 0 grass, 1 rock, 2 fire, 3 hut, 4 a stone that was laid, 5 burnt out
const hot = (c, N) => { const o = []; for (let i = 0; i < c.length; i++) if (c[i] === 2) for (const j of N[i]) if (c[j] === 0 || c[j] === 3) o.push(j); return o; };
export const spread = (c, N) => { const o = hot(c, N); let lost = false; for (const i of o) { if (c[i] === 3) lost = true; c[i] = 2; } return lost; };
// The way from the fire to a hut, or null once every hut is safe.
function road(c, N, r) { const from = new Map(), q = []; for (let i = 0; i < c.length; i++) if (c[i] === 2) { from.set(i, -1); q.push(i); } for (let h = 0; h < q.length; h++) { const l = N[q[h]]; for (let k = 0, o = r ? r() * 4 | 0 : 0; k < l.length; k++) { const j = l[(k + o) % l.length]; if (from.has(j) || c[j] !== 0 && c[j] !== 3) continue; from.set(j, q[h]); if (c[j] === 3) { const w = []; for (let i = from.get(j); c[i] !== 2; i = from.get(i)) w.push(i); return w; } q.push(j); } } return null; }
export function luck(c, N, r, tries = TRIES) { let won = 0, best = null; for (let t = 0; t < tries; t++) { const q = c.slice(), way = []; for (;;) { const w = road(q, N, r); if (!w) { won++; if (!best || way.length < best.length) best = way; break; } if (!w.length) break; const i = any(w, r); q[i] = 4; way.push(i); if (spread(q, N)) break; } } return [won / tries, best]; }
export default {
  name: 'Firebreak', say: 'Lay a stone, then the fire spreads one tile. Keep it from the huts.', min: 34,
  make(n, rnd, shape) {
    const [w, h] = fit(step(n, ...SIZE), shape), N = beside(w, h), c = new Uint8Array(w * h), l = mix([...c.keys()], rnd), rocks = Math.round(w * h * (.14 + rnd() * .12)); let k = 0; while (k < rocks) c[l[k++]] = 1;
    const fires = []; while (fires.length < step(n, ...FIRES)) { const i = l[k++]; if (i === undefined) return null; if (fires.every(j => Math.abs(i % w - j % w) + Math.abs((i / w | 0) - (j / w | 0)) > 3)) { c[i] = 2; fires.push(i); } }
    for (let n_ = step(n, ...HUTS); n_;) { const i = l[k++]; if (i === undefined) return null; if (c[i] === 0 && fires.every(j => Math.abs(i % w - j % w) + Math.abs((i / w | 0) - (j / w | 0)) > 2)) { c[i] = 3; n_--; } }
    if (!road(c, N)) return null; const most = step(n, ...LUCK); if (luck(c, N, rnd, 30)[0] > most * 1.6 + .05) return null; const [p, way] = luck(c, N, rnd); return way && p <= most && way.length >= step(n, ...LONG) ? { w, h, c, way } : null;
  },
  start: B => ({ w: B.w, h: B.h, c: B.c.slice(), at: {}, n: 0 }), size: s => [s.w * C, s.h * C], info: () => '',
  done: s => !s.lost && !road(s.c, beside(s.w, s.h)),
  tap(s, x, y) { const i = cellAt(s.w, s.h, x, y); if (i < 0 || s.lost) return; if (s.c[i] !== 0) return 'no'; const N = beside(s.w, s.h), was = s.c.slice(); s.c[i] = 4; s.n++; if (!road(s.c, N)) return 'ok'; s.lost = spread(s.c, N); s.c.forEach((c, j) => { if (c !== was[j]) s.at[j] = 0; }); return s.lost ? 'burnt' : 'ok'; },
  draw(g, s, t, v, done, dt) {
    const N = beside(s.w, s.h), next = done ? null : new Set(hot(s.c, N));
    s.c.forEach((c, i) => { const x = i % s.w * C, y = (i / s.w | 0) * C, odd = (i % s.w + (i / s.w | 0)) % 2; px(g, x, y, C, C, odd ? '#7aa652' : '#6f9a4a'); if (!odd) { px(g, x + 5, y + 6, 2, 3, '#8bbb5e'); px(g, x + 13, y + 12, 2, 3, '#8bbb5e'); }
      if (c === 1) { px(g, x + 1, y + 4, 18, 15, INK); px(g, x + 2, y + 3, 16, 14, '#6b7089'); px(g, x + 2, y + 3, 16, 9, '#878da5'); px(g, x + 4, y + 4, 7, 2, '#a9afc4'); }
      else if (c === 4) { px(g, x + 1, y + 2, 18, 17, INK); px(g, x + 2, y + 3, 16, 14, '#a9713f'); px(g, x + 2, y + 3, 16, 9, '#e8bb55'); px(g, x + 4, y + 4, 8, 2, '#fff0a8'); }
      else if (c === 2) { s.at[i] = Math.min(1, (s.at[i] ?? 1) + (dt || 0) * 5); px(g, x, y, C, C, odd ? '#5a3a34' : '#4f332f'); flame(g, x + 10, y + 11, t, .5 + s.at[i] * .6); }
      if (c === 3) { px(g, x + 3, y + 9, 14, 9, INK); px(g, x + 4, y + 9, 12, 8, '#f3dfb9'); px(g, x + 8, y + 11, 4, 6, '#6b3f2a'); px(g, x + 2, y + 6, 16, 4, '#c23f36'); px(g, x + 5, y + 3, 10, 3, '#ef6a4c'); }
      if (next?.has(i)) { const k = Math.sin(t * 5 + i) > 0 ? 1 : 0; g.globalAlpha = .28; px(g, x, y, C, C, '#ef6a4c'); g.globalAlpha = 1; px(g, x + 3, y + 3 - k, 2, 2, '#ffcf6b'); px(g, x + 15, y + 15 - k, 2, 2, '#ffcf6b'); } });
  },
};
