// Drawing pipes and wires. They run underneath, so most of the time only bare wire shows. With the toolkit, a pipe or a wire in hand,
// or the view turned on, they show through everything, and what stands on them turns faint but keeps its outline.
import * as R from './rules.js'; import * as S from './sim.js'; import { INK, canvas } from './art.js'; import { carries, laidName } from './grid.js'; import { drawn } from './vaultnet.js';
const n0 = v => (Math.round(v * 10) / 10).toLocaleString('en-US'); const step = v => v <= 0 ? 0 : Math.max(1, R.VOLTS.findLastIndex(n => n <= v)); // the color of an amount
// One color for each strength: nothing, then one for each step of R.VOLTS. Dark, body, light. The number is always written beside it.
export const TINT = [['#3a3648', '#77718c', '#aaa4bd'], ['#8a3f26', '#f08a3c', '#ffd09a'], ['#1f6b3a', '#4fd06a', '#c8ffc0'], ['#1c4f96', '#48a8ff', '#c4ecff'], ['#6a2a96', '#d07aff', '#f6dcff'], ['#8a1f4a', '#ff5f8f', '#ffd0de'], ['#7a6a1e', '#ffe04a', '#fffbd0']];
const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]], MARK = { in: '#8ff0ff', out: '#ffb347', auto: '#fff6da', off: '#ef6a4c' };
export const beneath = ui => !!(ui.under || ui.peek || ['pipe', 'wire', 'lines', 'vline', 'vface'].includes(ui.build?.cat));
export const has = (s, x, y) => { const k = S.key(x, y); return !!(s.tubes?.[k] || s.wires?.[k] || s.vlines?.[k]); };
// Only the dark outline of a picture, for things that have turned faint.
const rims = new WeakMap(); export function rim(c) { let o = rims.get(c); if (o) return o; o = canvas(c.width, c.height); const g = o.getContext('2d'), a = c.getContext('2d').getImageData(0, 0, c.width, c.height), d = a.data; for (let i = 0; i < d.length; i += 4) if (d[i] !== 42 || d[i + 1] !== 34 || d[i + 2] !== 55) d[i + 3] = 0; g.putImageData(a, 0, 0); rims.set(c, o); return o; }

// What each tile joins to, and which lines carry something. Worked out a few times a second, or at once after a change (v.lineAt = 0).
function look(v, s) {
  if (v.lineOf === s && v.t < v.lineAt) return v.lineSet; v.lineAt = v.t + .4; v.lineOf = s; const o = v.lineSet = { pipe: new Map(), wire: new Map(), live: new Set(), names: new Map(), on: new Map(), volts: new Map(), cable: drawn(s), all: [] }; for (const c of o.cable.values()) for (const m of c.ms) o.names.set(m.id, m);
  const N = S.nets(s); for (const L of N.all) { const c = { ...carries(s, L), L, mixed: [...L.tiles].some(k => R.POWER.wires[s.wires[k]].max > L.max) }; o.all.push(c); for (const k of L.tiles) o.volts.set(k, c); const on = !!S.stoker(s, L) || L.ms.some(m => (S.sourceGives(s, m) > 0 && L.ms.some(b => b.kind === 'battery' && (b.charge || 0) < S.holds(b))) || ((S.cooks(m) ? m.queue > 0 : m.kind === 'bulb' ? m.lit : m.share > 0) && S.powerOf(s, m).volts > 0)); if (on) { o.live.add(L); for (const k of L.tiles || []) o.on.set(k, L); } for (const m of L.ms) o.names.set(m.id, m); }
  for (const L of S.lines(s)) for (const m of L.ends) o.names.set(m.id, m); return o;
}
const near = (v, s, k, wire) => { const o = look(v, s), m = wire ? o.wire : o.pipe; let q = m.get(k); if (!q) m.set(k, q = wire ? S.endsOf(s, k % R.W, k / R.W | 0) : S.sidesOf(s, k)); return q; };

// One square piece per tile, in the middle of it, with a straight arm to the edge on every side that joins. w: how thick. C: dark, body, light.
const BLOCKS = {}; // each shape is drawn once and kept: a big base shows a hundred of these in every frame
function block(g, x, y, dirs, w, C) { const id = w + C[1] + dirs.join(''); let c = BLOCKS[id]; if (!c) { c = BLOCKS[id] = canvas(18, 18); shape(c.getContext('2d'), 1, 1, dirs, w, C); } g.drawImage(c, x - 1, y - 1); }
function shape(g, x, y, dirs, w, C) {
  const h = w >> 1, a0 = 8 - h, arms = dirs.map(d => d === 0 ? [8 + h, a0, 8 - h, w, 0] : d === 1 ? [0, a0, 8 - h, w, 0] : d === 2 ? [a0, 8 + h, w, 8 - h, 1] : [a0, 0, w, 8 - h, 1]);
  g.fillStyle = INK; g.fillRect(x + a0 - 1, y + a0 - 1, w + 2, w + 2); for (const [a, b, c, d, up] of arms) up ? g.fillRect(x + a - 1, y + b, c + 2, d) : g.fillRect(x + a, y + b - 1, c, d + 2);
  g.fillStyle = C[1]; for (const [a, b, c, d] of [[a0, a0, w, w], ...arms]) g.fillRect(x + a, y + b, c, d);
  g.fillStyle = C[2]; for (const [a, b, c, d, up] of arms) up ? g.fillRect(x + a, y + b, 1, d) : g.fillRect(x + a, y + b, c, 1); if (!dirs.includes(3)) g.fillRect(x + a0, y + a0, w, 1); if (!dirs.includes(1)) g.fillRect(x + a0, y + a0, 1, w);
  g.fillStyle = C[0]; for (const d of dirs) d === 0 ? g.fillRect(x + 15, y + a0, 1, w) : d === 2 ? g.fillRect(x + a0, y + 15, w, 1) : 0; // the seam between this piece and the next
  if (w > 3 && !(dirs.length === 2 && dirs[0] >> 1 === dirs[1] >> 1)) { g.fillRect(x + a0, y + a0 + w - 1, w, 1); g.fillRect(x + a0 + w - 1, y + a0, 1, w); } // corners, ends and crossings show their block
}
export function pipe(v, g, s, k, x, y) { // x, y: the tile's corner on the picture
  const l = near(v, s, k).filter(q => (q.pipe || q.id != null) && q.mode !== 'off' && q.dir < 4).map(q => q.dir); block(g, x, y, [...new Set(l)], 8, ['#7a3a2a', '#b8603f', '#f8bd84']);
  if (v.flows?.[k] > 0) { g.fillStyle = '#fff6d0'; for (const d of l) { const [a, b] = D[d], u = (v.t * 14 + (a + b > 0 ? 0 : 4)) % 8 | 0; g.fillRect(x + 7 + a * u, y + 7 + b * u, 2, 2); } }
}
// Vault cable is the widest of the three, so a pipe and a wire on the same tile lie along its middle and it shows on both sides of them.
function cable(v, g, s, k, x, y) { const c = look(v, s).cable.get(k); block(g, x, y, c?.dirs || [], 12, c?.on ? ['#1b2a4a', '#34507f', '#7fe8d8'] : ['#1d2136', '#3a4160', '#7b84a8']); }
// An interface is a plate on the edge of the cable, toward what it serves. Arrows say which way things go: in, back to the Vault, or both.
function plates(v, g, s, k, x, y) { const c = look(v, s).cable.get(k); for (const i in c?.f || {}) { const [a, b] = D[i], f = c.f[i], X = x + 8 + a * 6, Y = y + 8 + b * 6, lit = c.on && v.flows?.['v' + k] > 0 && Math.floor(v.t * 6) % 2; for (const [q, e] of [[INK, 0], ['#9fd8f2', 1], [lit ? '#ffffff' : c.on ? '#2f9a9a' : '#56608a', 2]]) { g.fillStyle = q; a ? g.fillRect(X - 4 + e, Y - 6 + e, 8 - 2 * e, 12 - 2 * e) : g.fillRect(X - 6 + e, Y - 4 + e, 12 - 2 * e, 8 - 2 * e); } const [p, r] = a || b ? [a, b] : [0, -1], into = f.in && Object.keys(f.in).length; if (into) arrow(g, X + (f.back ? r * 3 : 0), Y + (f.back ? p * 3 : 0), p, r, MARK.out); if (f.back) arrow(g, X - (into ? r * 3 : 0), Y - (into ? p * 3 : 0), -p, -r, MARK.in); } }
const RAW = { bare: ['#8a3f26', '#e08a58', '#ffc79a'], bronzebare: ['#7a5418', '#d9a23c', '#ffe08c'], steelbare: ['#4a5670', '#9fb0cc', '#e6eefc'], skybare: ['#2f6f9e', '#6fc0ee', '#d4f2ff'], dawnbare: ['#a8542a', '#ff9d5c', '#ffe0b0'], voltbare: ['#1d7a66', '#3fd0ac', '#c8fff0'] };
// A wire is thinner than a pipe, so where both share a tile it lies along the pipe's middle and both can be seen.
export function wire(v, g, s, k, x, y, show) {
  const o = look(v, s), l = [...new Set(near(v, s, k, 1).filter(q => q.on && q.dir < 4).map(q => q.dir))], bare = R.POWER.wires[s.wires[k]].open, w = bare ? 2 : { 4: 6, 16: 8 }[R.POWER.wires[s.wires[k]].x] || 4; const c = show && o.volts.get(k); block(g, x, y, l, w, c ? TINT[step(v.capView ? R.POWER.wires[s.wires[k]].max / 4 : c.volts)] : bare ? RAW[s.wires[k]] : ['#1d1830', '#453b5e', '#a79ccc']);
  if (c?.held && R.POWER.wires[s.wires[k]].max === c.L.max && c.mixed) for (const [q, e] of [[INK, 0], ['#ff6a5a', 1]]) { g.fillStyle = q; for (const [a, b, m, n] of [[2, 2, 12, 3], [2, 11, 12, 3], [2, 2, 3, 12], [11, 2, 3, 12]]) g.fillRect(x + a + e, y + b + e, m - 2 * e, n - 2 * e); }
  if (bare && o.volts.get(k)?.volts > 0) { const n = Math.floor(v.t * 9), r = Math.abs(Math.sin(k * 12.9898 + n * 78.233) * 43758.5453) % 1; if (r < .16) { const a = 3 + Math.floor(r * 60), b = 3 + (n + k) % 8; g.fillStyle = '#8ff0ff'; g.fillRect(x + a, y + b, 1, 3); g.fillRect(x + a - 1, y + b + 1, 3, 1); g.fillStyle = '#ffffff'; g.fillRect(x + a, y + b + 1, 1, 1); } }
  if (o.on.has(k)) { g.fillStyle = '#fff6b8'; const u = Math.floor(v.t * 22) % 16, h = w >> 1; for (const d of l) { const [a, b] = D[d]; for (let i = 0; i < 8; i++) { const n = a + b > 0 ? 8 + i : 7 - i; if ((n + 32 - u) % 16 < 2) a ? g.fillRect(x + n, y + 8 - h, 1, w) : g.fillRect(x + 8 - h, y + n, w, 1); } } }
}
const arrow = (g, x, y, a, b, c) => { for (const [col, o] of [[INK, 1], [c, 0]]) { g.fillStyle = col; for (let i = 0; i < 4; i++) { const w = i * 2 + 1 + o * 2, px = x - a * (i - 1), py = y - b * (i - 1); a ? g.fillRect(px - o, py - (w >> 1), 1 + o * 2, w) : g.fillRect(px - (w >> 1), py - o, w, 1 + o * 2); } } };
// How every end is set: an arrow into or out of the pipe, a dot for joined, a bar for closed. Plugs are filled when they are in.
function marks(v, g, s, k, x, y, wires) {
  if (!wires) for (const q of near(v, s, k)) { if (q.pipe ? q.mode === 'auto' : q.id == null) continue; const [a, b] = D[q.dir], X = x + 8 + a * 8, Y = y + 8 + b * 8 - (q.dir === 4 ? 1 : 0), c = MARK[q.mode];
    if (q.mode === 'in' || q.mode === 'out') { const n = (q.mode === 'in') !== q.here ? -1 : 1; q.dir === 4 ? arrow(g, X, Y, 0, n * -1, c) : arrow(g, X, Y, a * n, b * n, c); } else if (q.mode === 'auto') { g.fillStyle = INK; g.fillRect(X - 2, Y - 2, 5, 5); g.fillStyle = c; g.fillRect(X - 1, Y - 1, 3, 3); } else { g.fillStyle = INK; a ? g.fillRect(X - 2, Y - 5, 4, 11) : g.fillRect(X - 5, Y - 2, 11, 4); g.fillStyle = c; a ? g.fillRect(X - 1, Y - 4, 2, 9) : g.fillRect(X - 4, Y - 1, 9, 2); } }
  else for (const q of near(v, s, k, 1)) { if ((q.wire && q.on) || (!q.wire && !q.on && s.machines[q.id] && S.plugged(s, s.machines[q.id]))) continue; const [a, b] = D[q.dir], o = s.tubes?.[k] ? 5 : 0, X = x + (a > 0 ? 16 : a < 0 ? 0 : 8 + o), Y = y + (b > 0 ? 16 : b < 0 ? 0 : 8 + o); g.fillStyle = INK; g.fillRect(X - 3, Y - 3, 6, 6); g.fillStyle = q.wire ? MARK.off : '#ffe08c'; g.fillRect(X - 2, Y - 2, 4, 4); if (!q.wire && !q.on) { g.fillStyle = INK; g.fillRect(X - 1, Y - 1, 2, 2); } }
}
export function each(v, s, see, f) { for (const w of [2, 0, 1]) { const m = w === 2 ? s.vlines : w ? s.wires : s.tubes; for (const k in m || {}) { const x = k % R.W, y = k / R.W | 0; if (see(x, y)) f(+k, x, y, w); } } }
// Everything at once, over the top of the world.
export function over(v, g, s, see, X, Y) { each(v, s, see, (k, x, y, w) => (w === 2 ? cable : w ? wire : pipe)(v, g, s, k, X(x), Y(y), true)); for (const n of [0, 1]) each(v, s, see, (k, x, y, w) => w === n && marks(v, g, s, k, X(x), Y(y), w)); each(v, s, see, (k, x, y, w) => w === 2 && plates(v, g, s, k, X(x), Y(y))); }
// Small names on what is joined up, on the sharp layer.
export function names(v, f, s, me) {
  f.save(); f.textAlign = 'center'; f.textBaseline = 'alphabetic'; f.font = '400 17px "Jersey 15", ui-rounded, sans-serif'; f.lineWidth = 4; f.lineJoin = 'round'; f.strokeStyle = INK; const put = [], o = look(v, s);
  // The volts first, so names make room for them: on the piece of each line nearest to Wick (not on Wick), and again every 8 tiles along a long one.
  const far = k => Math.hypot(k % R.W + .5 - me.x, (k / R.W | 0) + .5 - me.y), off = k => far(k) + (far(k) < 1.6 ? 4 : 0), say = (k, t, c, dy = 0, size = 25) => { let [x, y] = v.toScreen(k % R.W + .5, (k / R.W | 0) + .5); f.font = `400 ${size}px "Jersey 15", ui-rounded, sans-serif`; const w = f.measureText(t).width; y += 6 + dy; x = Math.max(w / 2 + 6, Math.min(v.sw - w / 2 - 6, x)); while (put.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 + 4 && Math.abs(q[1] - y) < 19)) y += 19; put.push([x, y, w]); f.fillStyle = c; f.strokeText(t, x, y); f.fillText(t, x, y); };
  for (const c of o.all) { const l = [...c.L.tiles].filter(k => far(k) < 11).sort((a, b) => off(a) - off(b)), done = []; for (const k of l) { if (done.some(q => Math.hypot(q % R.W - k % R.W, (q / R.W | 0) - (k / R.W | 0)) < 8)) continue; done.push(k); say(k, `${n0(c.volts)} of ${n0(c.max)} V`, '#ffffff'); }
    const b = c.held && l.find(k => R.POWER.wires[s.wires[k]].max === c.L.max); if (b != null && b !== false) say(b, `${n0(c.load)} V is too much for ${laidName(s.wires[b]).toLowerCase()}`, '#ffb0a4', 22, 18); }
  f.font = '400 17px "Jersey 15", ui-rounded, sans-serif'; f.fillStyle = '#fff6da';
  for (const m of look(v, s).names.values()) { if (s.machines[m.id] !== m || Math.hypot(m.x - me.x, m.y - me.y) > 11) continue; let [x, y] = v.toScreen(m.x + .5, m.y - .35); const t = S.nameOf(m).replace(/ electric| storage/, ''), w = f.measureText(t).width; while (put.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 + 4 && Math.abs(q[1] - y) < 15)) y -= 15; put.push([x, y, w]); f.strokeText(t, x, y); f.fillText(t, x, y); } f.restore();
}
