// Light: a dark room. Put lamps so every tile is lit, but no lamp shines on another. Light runs straight until a wall. Always one answer, found by reasoning.
import { C, INK, px, word, D4, cellAt, step, fit, mix } from './runekit.js';
const SIZE = [[5, 5], [5, 6], [6, 7], [7, 7], [7, 8], [7, 9], [8, 9], [8, 10], [9, 10], [9, 11]], WALLS = [.22, .22, .22, .21, .21, .2, .2, .19, .18], TOLD = [1, .95, .9, .85, .8, .75, .7, .65, .6, .55]; // TOLD: about how many walls keep their number
const nets = s => { const sees = [], by = []; for (let i = 0; i < s.w * s.h; i++) { const l = [], q = []; D4.forEach(([a, b], d) => { let x = i % s.w + a, y = (i / s.w | 0) + b; if (x >= 0 && y >= 0 && x < s.w && y < s.h) q.push(y * s.w + x); while (x >= 0 && y >= 0 && x < s.w && y < s.h && !s.wall[y * s.w + x]) { l.push(y * s.w + x); x += a; y += b; } }); sees.push(l); by.push(q); } return { sees, by }; };
// 0 open, 1 lamp, 2 no lamp here. Returns the lamps if reasoning gets all the way.
export function solve(s, deep) {
  const { sees, by } = s.net ||= nets(s), n = s.w * s.h, free = [...Array(n).keys()].filter(i => !s.wall[i]);
  const work = (A, lit) => { const put = i => { A[i] = 1; lit[i] = 1; for (const j of sees[i]) { if (A[j] === 1) return false; A[j] = 2; lit[j] = 1; } return true; };
    for (let go = true; go;) { go = false;
      for (let i = 0; i < n; i++) if (s.wall[i] && s.num[i] >= 0) { let have = 0, open = 0; for (const j of by[i]) if (!s.wall[j]) { if (A[j] === 1) have++; else if (!A[j]) open++; } if (have > s.num[i] || have + open < s.num[i]) return false; if (!open) continue; if (have === s.num[i]) { for (const j of by[i]) if (!s.wall[j] && !A[j]) A[j] = 2; go = true; } else if (have + open === s.num[i]) { for (const j of by[i]) if (!s.wall[j] && !A[j] && !put(j)) return false; go = true; } }
      for (const i of free) if (!lit[i]) { let at = -1, c = 0; if (!A[i]) { at = i; c++; } for (const j of sees[i]) if (!A[j]) { at = j; c++; } if (!c) return false; if (c === 1) { if (!put(at)) return false; go = true; } } } return true; };
  const A = new Uint8Array(n), lit = new Uint8Array(n); if (!work(A, lit)) return null;
  while (free.some(i => !lit[i])) { if (!deep) return null; let hit = false; for (const i of free) if (!A[i]) { const B = A.slice(), L = lit.slice(); B[i] = 1; L[i] = 1; let ok = true; for (const j of sees[i]) { if (B[j] === 1) ok = false; B[j] = 2; L[j] = 1; } if (ok && work(B, L)) continue; A[i] = 2; if (!work(A, lit)) return null; hit = true; break; } if (!hit) return null; }
  return free.filter(i => A[i] === 1);
}
export default {
  name: 'Lamps', say: 'Light every tile. Lamps may not shine on each other. Numbers count the lamps touching them.', modes: [['lamp', 'Lamp'], ['mark', 'No lamp']], min: 34, hold: true,
  make(n, rnd, shape) {
    const [w, h] = fit(step(n, ...SIZE), shape), wall = new Uint8Array(w * h); for (const i of mix([...wall.keys()], rnd).slice(0, Math.round(w * h * step(n, ...WALLS)))) wall[i] = 1; const s = { w, h, wall, num: Array(w * h).fill(-1) }, { sees, by } = s.net = nets(s), lit = new Uint8Array(w * h), lamps = new Set();
    for (const i of mix([...wall.keys()], rnd)) if (!wall[i] && !lit[i]) { lamps.add(i); lit[i] = 1; for (const j of sees[i]) lit[j] = 1; } const walls = [...wall.keys()].filter(i => wall[i]); for (const i of walls) s.num[i] = by[i].filter(j => lamps.has(j)).length;
    const deep = n >= 6; if (!solve(s, deep)) return null; let told = walls.length; const keep = walls.length * step(n, ...TOLD); for (const i of mix(walls, rnd)) { if (told <= keep) break; const was = s.num[i]; s.num[i] = -1; if (solve(s, deep)) told--; else s.num[i] = was; }
    return { w, h, wall, num: s.num, lamps: [...lamps] };
  },
  start: B => ({ ...B, net: nets(B), on: new Set(), x: new Uint8Array(B.w * B.h), wrong: new Set() }), size: s => [s.w * C, s.h * C], info: s => `${s.lamps.length - s.on.size} lamp${s.lamps.length - s.on.size === 1 ? '' : 's'} left`, done: s => s.on.size === s.lamps.length,
  tap(s, x, y, mode) { const i = cellAt(s.w, s.h, x, y); if (i < 0 || s.wall[i] || s.on.has(i)) return; if (s.wrong.has(i)) return 'no'; if (mode === 'mark') { s.x[i] ^= 1; return 'ok'; } if (s.x[i]) return 'no'; if (!s.lamps.includes(i)) { s.wrong.add(i); return 'bad'; } s.on.add(i); return 'ok'; },
  draw(g, s, t) {
    const lit = new Set(); for (const i of s.on) { lit.add(i); for (const j of s.net.sees[i]) lit.add(j); }
    for (let i = 0; i < s.w * s.h; i++) { const x = i % s.w * C, y = (i / s.w | 0) * C, odd = (i % s.w + (i / s.w | 0)) % 2; if (s.wall[i]) { px(g, x, y, C, C, '#1f1b38'); px(g, x + 1, y, C - 2, C - 4, '#3f376a'); px(g, x + 1, y, C - 2, 2, '#6a5f9a'); if (s.num[i] >= 0) { const k = s.net.by[i].filter(j => s.on.has(j)).length; word(g, s.num[i], x + C / 2, y + C / 2 - 1, k === s.num[i] ? '#8bcf62' : '#fff6da', 18); } continue; }
      px(g, x, y, C, C, lit.has(i) ? odd ? '#ffe9a8' : '#ffe08c' : odd ? '#8d84b8' : '#857cb0'); if (s.on.has(i)) { const k = Math.sin(t * 5 + i) > 0 ? 1 : 0; px(g, x + 5, y + 4, 10, 13, INK); px(g, x + 6, y + 5, 8, 9, '#f47b34'); px(g, x + 7, y + 7 - k, 6, 7 + k, '#fff6d0'); px(g, x + 5, y + 14, 10, 3, '#a9713f'); px(g, x + 7, y + 2, 6, 2, '#a9713f'); } else if (s.wrong.has(i) || s.x[i]) { const c = s.wrong.has(i) ? '#c23f36' : lit.has(i) ? '#b8923c' : '#4a4478'; for (let k = 0; k < 6; k++) { px(g, x + 7 + k, y + 7 + k, 1.6, 1.6, c); px(g, x + 12 - k, y + 7 + k, 1.6, 1.6, c); } } }
    for (let i = 0; i <= s.w; i++) px(g, i * C - .25, 0, .5, s.h * C, 'rgb(34 28 50 / .25)'); for (let i = 0; i <= s.h; i++) px(g, 0, i * C - .25, s.w * C, .5, 'rgb(34 28 50 / .25)');
  },
};
