// Wind: a board full of arrows. Tap one and it flies off the way it points, if nothing is in its way. A crash costs a heart.
// The board is made backwards, last arrow first, so there is always a way to clear it, and no right tap can ever spoil it.
import { C, INK, D4, px, beside, step, fit, any } from './runekit.js';
const SIZE = [[6, 7], [7, 8], [7, 9], [8, 10], [9, 11], [9, 12], [10, 13], [11, 14], [11, 15], [12, 16]], LONG = [3, 4, 4, 5, 5, 6], DEEP = [2, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8];
const TONE = ['#2f6fb0', '#1f7f86', '#5b3f9a', '#2f7a46'];
const ahead = (w, h, i, d) => { const o = []; let x = i % w + D4[d][0], y = (i / w | 0) + D4[d][1]; while (x >= 0 && y >= 0 && x < w && y < h) { o.push(y * w + x); x += D4[d][0]; y += D4[d][1]; } return o; };
export const blocked = (s, a) => { const ids = new Map(); for (const b of s.A) if (!b.gone) for (const i of b.at) ids.set(i, b); return ahead(s.w, s.h, a.at[0], a.d).map(i => [i, ids.get(i)]).find(([, b]) => b) || null; };
// How many rounds of "everything that is free leaves" it takes: how deeply the arrows hold each other.
export function depth(s) { let A = s.A.map(a => ({ ...a })), n = 0; while (A.length) { const q = { ...s, A }, free = A.filter(a => !blocked(q, a)); if (!free.length) return -1; A = A.filter(a => !free.includes(a)); n++; } return n; }
export default {
  name: 'Arrows', say: 'Tap an arrow to let it fly. Its way out must be clear.', min: 27,
  make(n, rnd, shape) {
    const [w, h] = fit(step(n, ...SIZE), shape), N = beside(w, h), full = new Uint8Array(w * h), A = [], long = step(n, ...LONG), mid = i => Math.abs(i % w - (w - 1) / 2) / w + Math.abs((i / w | 0) - (h - 1) / 2) / h;
    for (let miss = 0; miss < 60;) { let best = null, top = -9; for (let k = 0; k < 14; k++) { const i = rnd() * w * h | 0, d = rnd() * 4 | 0, b = i - D4[d][0] - D4[d][1] * w; if (full[i] || !N[i].includes(b) || full[b]) continue; const way = ahead(w, h, i, d); if (way.some(j => full[j])) continue; const v = way.length / w - mid(i) * 2 + rnd(); if (v > top) { top = v; best = { i, d, b, way }; } }
      if (!best) { miss++; continue; } const at = [best.i, best.b], no = new Set(best.way), want = 2 + (rnd() * long | 0); while (at.length < want) { const l = N[at.at(-1)].filter(j => !full[j] && !no.has(j) && !at.includes(j)); if (!l.length) break; at.push(any(l, rnd)); } for (const j of at) full[j] = 1; A.push({ at, d: best.d }); }
    const B = { w, h, A }; return full.reduce((a, b) => a + b, 0) >= w * h * .8 && depth(B) >= Math.min(step(n, ...DEEP), Math.round((w + h) / 2.4)) ? B : null;
  },
  start: B => ({ w: B.w, h: B.h, A: B.A.map(a => ({ ...a })) }), size: s => [s.w * C, s.h * C], info: s => `${s.A.filter(a => !a.gone).length} left`, done: s => s.A.every(a => a.gone),
  tap(s, x, y) { let a = null, d = C * .9; for (const b of s.A) if (!b.gone) for (const i of b.at) { const q = Math.hypot(x - (i % s.w + .5) * C, y - ((i / s.w | 0) + .5) * C); if (q < d) { d = q; a = b; } } if (!a) return; const hit = blocked(s, a); if (hit) { a.bump = 1; a.to = ahead(s.w, s.h, a.at[0], a.d).indexOf(hit[0]); a.red = true; return 'bad'; } a.gone = true; a.fly = 0; return 'ok'; },
  draw(g, s, t, v, done, dt) {
    const [w, h] = this.size(s); px(g, 0, 0, w, h, '#dcebf2'); for (let i = 0; i < s.w * s.h; i++) px(g, i % s.w * C + 9, (i / s.w | 0) * C + 9, 2, 2, '#b4cddb');
    s.A.forEach((a, n) => { let off = 0; if (a.gone) { if (a.fly > 40) return; a.fly += (dt || 0) * 38; off = a.fly; } else if (a.bump > 0) { a.bump = Math.max(0, a.bump - (dt || 0) * 3); off = Math.sin((1 - a.bump) * Math.PI) * (a.to + .3); }
      // The arrow slides along itself: head first, the rest follows the same path.
      const P = a.at.map(i => [i % s.w + .5, (i / s.w | 0) + .5]), [dx, dy] = D4[a.d], path = [[P[0][0] + dx * 60, P[0][1] + dy * 60], ...P], len = a.at.length - 1, pts = [], from = 60 - off, to = from + len; let u = 0; for (let k = 1; k < path.length; k++) { const [p, q] = [path[k - 1], path[k]], l = Math.hypot(p[0] - q[0], p[1] - q[1]), cut = z => [p[0] + (q[0] - p[0]) * z / l, p[1] + (q[1] - p[1]) * z / l]; if (from >= u && from < u + l) pts.push(cut(from - u)); if (pts.length && u + l > from && u + l <= to) pts.push(q); if (to > u && to < u + l) { pts.push(cut(to - u)); break; } u += l; }
      const c = a.red ? '#c23f36' : TONE[n % 4], [hx, hy] = pts[0], lead = off ? a.d : a.d; g.lineJoin = g.lineCap = 'round'; for (const [wide, col] of [[9, '#ffffff'], [5, c]]) { g.strokeStyle = col; g.lineWidth = wide; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x * C, y * C) : g.moveTo(x * C, y * C)); g.stroke(); }
      const [ex, ey] = D4[lead], X = hx * C, Y = hy * C; g.fillStyle = c; g.beginPath(); g.moveTo(X + ex * 9, Y + ey * 9); g.lineTo(X - ex * 2 + ey * 8, Y - ey * 2 + ex * 8); g.lineTo(X - ex * 2 - ey * 8, Y - ey * 2 - ex * 8); g.fill(); });
  },
};
