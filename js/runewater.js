// Water: pour the jars until each holds one color. Water only goes on its own color or into an empty jar, and the pours are counted.
// The count comes from a program that found a short way, with a few to spare. Undo takes a pour back, but not its count.
import { INK, px, step, mix } from './runekit.js';
const COLORS = [3, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9], LAST = [4, 4, 4, 4, 4, 3, 3, 2, 2, 2, 2], SPARE = [1.9, 1.7, 1.6, 1.5, 1.45, 1.4, 1.35, 1.35, 1.3, 1.3, 1.25, 1.2]; // LAST: how much the second empty jar holds
const TINT = [['#ef6a4c', '#ffb09a'], ['#3f97c4', '#a8dcf0'], ['#ffcf6b', '#fff0c0'], ['#5cab54', '#bfe8a8'], ['#9a6fd0', '#d9c4f5'], ['#f29ac0', '#ffd9ea'], ['#1f6f68', '#7fc8bc'], ['#a9713f', '#e0b78c'], ['#e8ecf4', '#ffffff']], LINE = '#dfe5ee';
export const top = j => j[j.length - 1], run = j => { let n = 0; while (n < j.length && j[j.length - 1 - n] === top(j)) n++; return n; };
export const can = (J, cap, a, b) => a === b || !J[a].length || J[b].length >= cap[b] || J[b].length && top(J[b]) !== top(J[a]) ? 0 : Math.min(run(J[a]), cap[b] - J[b].length);
export const pure = (J, cap) => J.every((j, i) => !j.length || j.length === 4 && run(j) === 4);
const breaks = J => J.reduce((n, j) => { for (let i = 1; i < j.length; i++) if (j[i] !== j[i - 1]) n++; return n; }, 0) + Math.max(0, J.filter(j => j.length).length - new Set(J.flat()).size);
export function solve(J, cap, most = 6000) { // a short way, though not always the shortest
  const id = J => J.map((j, i) => cap[i] + j.join('')).sort().join(), bins = [], put = o => { (bins[o.g + 2 * breaks(o.J)] ||= []).push(o); }, seen = new Set([id(J)]); put({ J, g: 0 }); let n = 0;
  for (let b = 0; b < bins.length; b++) while (bins[b]?.length) { const o = bins[b].pop(); if (pure(o.J, cap)) { const w = []; for (let q = o; q.up; q = q.up) w.unshift(q.m); return w; } if (n++ > most) return null;
    for (let a = 0; a < J.length; a++) { if (o.J[a].length === 4 && run(o.J[a]) === 4) continue; let dry = false; for (let c = 0; c < J.length; c++) { const k = can(o.J, cap, a, c); if (!k) continue; if (!o.J[c].length) { if (cap[c] === 4 && (dry || run(o.J[a]) === o.J[a].length && cap[a] === 4)) continue; if (cap[c] === 4) dry = true; } const Q = o.J.map(j => j.slice()); Q[c].push(...Q[a].splice(-k)); const i = id(Q); if (seen.has(i)) continue; seen.add(i); put({ J: Q, g: o.g + 1, up: o, m: [a, c] }); } }
    for (let q = b - 1; q >= 0; q--) if (bins[q]?.length) b = q; }
  return null;
}
const W = 28, H = 17, TALL = 4 * H + 26, rows = s => s.J.length > 6 ? 2 : 1, across = s => Math.ceil(s.J.length / rows(s)), at = (s, i) => [6 + (i % across(s)) * (W + 8) + (rows(s) > 1 && i >= across(s) && s.J.length % 2 ? (W + 8) / 2 : 0), 14 + (i / across(s) | 0) * (TALL + 4)];
export default {
  name: 'Color pour', say: 'Tap a jar, then where to pour it. One color in each jar.', min: 1, undo: true,
  make(n, rnd) { const c = step(n, ...COLORS), l = mix(Array.from({ length: c * 4 }, (_, i) => i / 4 | 0), rnd), J = [...Array.from({ length: c }, (_, i) => l.slice(i * 4, i * 4 + 4)), [], []], cap = [...Array(c + 1).fill(4), step(n, ...LAST)]; if (J.some(j => j.length && run(j) > 2)) return null; const way = solve(J, cap); return way && { J, cap, way, most: Math.ceil(way.length * step(n, ...SPARE)) + 2 }; },
  start: B => ({ J: B.J.map(j => j.slice()), cap: B.cap, left: B.most, past: [], pick: null }),
  size: s => [across(s) * (W + 8) + 4, rows(s) * (TALL + 4) + 12], info: s => `${s.left} pour${s.left === 1 ? '' : 's'} left`, done: s => pure(s.J, s.cap),
  back(s) { if (!s.past.length) return 'no'; s.J = s.past.pop(); s.pick = null; return 'ok'; },
  tap(s, x, y) {
    let i = -1, d = 30; s.J.forEach((_, k) => { const [a, b] = at(s, k), q = Math.max(Math.abs(x - a - W / 2), Math.abs(y - b - TALL / 2) * W / TALL); if (q < d) { d = q; i = k; } }); if (i < 0) return;
    if (s.pick == null) { if (!s.J[i].length) return 'no'; s.pick = i; return 'ok'; } const a = s.pick; s.pick = null; if (a === i) return; const k = can(s.J, s.cap, a, i); if (!k) { if (s.J[i].length) { s.pick = i; return 'ok'; } return 'no'; }
    s.past.push(s.J.map(j => j.slice())); s.J[i].push(...s.J[a].splice(-k)); s.left--; return pure(s.J, s.cap) || s.left > 0 ? 'ok' : 'burnt';
  },
  draw(g, s, t, v, done, dt) {
    const [w, h] = this.size(s); px(g, 0, 0, w, h, '#26506a'); px(g, 0, 0, w, 3, '#35708a'); v.up ||= [];
    s.J.forEach((j, i) => { const [x, y0] = at(s, i), cap = s.cap[i], want = s.pick === i ? 8 : 0; v.up[i] = (v.up[i] || 0) + (want - (v.up[i] || 0)) * Math.min(1, (dt || 0) * 20); const y = y0 - Math.round(v.up[i]) + (4 - cap) * H, full = 4 - (4 - cap), bottom = y0 - Math.round(v.up[i]) + 4 * H + 8;
      px(g, x, y, W, full * H + 12, s.pick === i ? '#ffcf6b' : LINE); px(g, x + 2, y, W - 4, full * H + 10, '#17384c'); px(g, x - 2, y - 2, W + 4, 3, s.pick === i ? '#ffcf6b' : LINE);
      j.forEach((c, k) => { const b = bottom - (k + 1) * H; px(g, x + 2, b, W - 4, H, TINT[c][0]); mark(g, c, x + W / 2, b + H / 2); if (k === j.length - 1) px(g, x + 2, b, W - 4, 2, TINT[c][1]); }); px(g, x + 4, y + 4, 2, full * H, 'rgb(255 255 255 / .35)'); });
  },
};
// Every color also has its own sign, for eyes that mix colors up.
function mark(g, c, x, y) { const k = c === 8 ? '#8a93a8' : TINT[c][1], p = (a, b, w, h) => px(g, x + a, y + b, w, h, k); [() => { p(-3, -1, 6, 2); p(-1, -3, 2, 6); }, () => { p(-4, -1, 8, 2); }, () => { p(-2, -2, 4, 4); }, () => { p(-1, -4, 2, 8); }, () => { p(-4, -3, 8, 2); p(-4, 1, 8, 2); }, () => { p(-4, -2, 3, 4); p(1, -2, 3, 4); }, () => { p(-3, -3, 2, 6); p(1, -3, 2, 6); }, () => { p(-4, 1, 8, 2); p(-1, -3, 2, 4); }, () => { p(-4, -3, 2, 2); p(2, -3, 2, 2); p(-1, 0, 2, 2); p(-4, 2, 2, 2); p(2, 2, 2, 2); }][c](); }
