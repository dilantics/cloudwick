// Drawing pipes and wires. They run underneath, so most of the time only the ones on open ground show. With the toolkit, a pipe or a wire in hand,
// or the view turned on, they show through everything, and what stands on them turns faint but keeps its outline.
import * as R from './rules.js'; import * as S from './sim.js'; import { INK, canvas } from './art.js';
const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [0, 0]], MARK = { in: '#8ff0ff', out: '#ffb347', auto: '#fff6da', off: '#ef6a4c' };
export const beneath = ui => !!(ui.under || ui.peek || ['pipe', 'wire', 'lines'].includes(ui.build?.cat));
export const has = (s, x, y) => { const k = S.key(x, y); return !!(s.tubes?.[k] || s.wires?.[k]); };
// Only the dark outline of a picture, for things that have turned faint.
const rims = new WeakMap(); export function rim(c) { let o = rims.get(c); if (o) return o; o = canvas(c.width, c.height); const g = o.getContext('2d'), a = c.getContext('2d').getImageData(0, 0, c.width, c.height), d = a.data; for (let i = 0; i < d.length; i += 4) if (d[i] !== 42 || d[i + 1] !== 34 || d[i + 2] !== 55) d[i + 3] = 0; g.putImageData(a, 0, 0); rims.set(c, o); return o; }

// What each tile joins to, and which lines carry something. Worked out a few times a second, or at once after a change (v.lineAt = 0).
function look(v, s) {
  if (v.lineOf === s && v.t < v.lineAt) return v.lineSet; v.lineAt = v.t + .4; v.lineOf = s; const o = v.lineSet = { pipe: new Map(), wire: new Map(), live: new Set(), names: new Map() };
  const N = S.nets(s); for (const L of N.all) { const on = L.ms.some(m => (S.sourceGives(s, m) > 0 && L.ms.some(b => b.kind === 'battery' && (b.charge || 0) < S.holds(b))) || ((S.cooks(m) ? m.queue > 0 : m.kind === 'bulb' ? m.lit : m.share > 0) && S.powerOf(s, m).volts > 0)); if (on) o.live.add(L); for (const m of L.ms) o.names.set(m.id, m); }
  for (const L of S.lines(s)) for (const m of L.ends) o.names.set(m.id, m); return o;
}
const near = (v, s, k, wire) => { const o = look(v, s), m = wire ? o.wire : o.pipe; let q = m.get(k); if (!q) m.set(k, q = wire ? S.endsOf(s, k % R.W, k / R.W | 0) : S.sidesOf(s, k)); return q; };

export function pipe(v, g, s, k, x, y) { // x, y: the tile's corner on the picture
  const l = near(v, s, k).filter(q => (q.pipe || q.id != null) && q.mode !== 'off' && q.dir < 4), cx = x + 8, cy = y + 8, go = v.flows?.[k] > 0, seg = l.map(({ dir }) => { const [a, b] = D[dir]; return a ? [a > 0 ? cx : cx - 8, cy - 2, 8, 5, 0] : [cx - 2, b > 0 ? cy : cy - 8, 5, 8, 1]; });
  const bar = (a, b, w, h) => { g.fillStyle = INK; g.fillRect(a - 1, b - 1, w + 2, h + 2); }, fill = (a, b, w, h, up) => { g.fillStyle = '#a8553c'; g.fillRect(a, b, w, h); g.fillStyle = '#f8bd84'; up ? g.fillRect(a, b, 1, h) : g.fillRect(a, b, w, 1); };
  for (const q of seg) bar(...q); bar(cx - 3, cy - 3, 7, 7); for (const q of seg) fill(...q); fill(cx - 3, cy - 3, 7, 7, 0); if (go) { g.fillStyle = '#fff6d0'; for (const { dir } of l) { const [a, b] = D[dir], u = (v.t * 14 + (a + b > 0 ? 0 : 4)) % 8 | 0; g.fillRect(cx + a * u, cy + b * u, 2, 2); } }
}
// A wire keeps to the lower right of its tile, so a pipe on the same tile stays in sight.
export function wire(v, g, s, k, x, y) {
  const o = look(v, s), l = near(v, s, k, 1), cx = x + 12, cy = y + 12, bare = s.wires[k] === 'bare', w = bare ? 1 : 3, C = bare ? ['#c4633f', '#ffb884'] : ['#3b3350', '#9a90c0'], h = w >> 1, seg = [];
  for (const q of l) if (q.on && (q.wire || q.dir < 4)) { const [a, b] = D[q.dir], n = q.wire ? 1 : 0, long = a > 0 ? 4 : a < 0 ? 12 : b > 0 ? 4 : 12; seg.push(a ? [a > 0 ? cx : cx - long, cy - h, long + (a > 0 ? n * 0 : 0), w, 0] : [cx - h, b > 0 ? cy : cy - long, w, long, 1]); }
  const base = [[cx - h - 1, cy - h - 1, w + 2, w + 2, 0], ...seg]; g.fillStyle = INK; for (const [a, b, c, d] of base) g.fillRect(a - 1, b - 1, c + 2, d + 2); for (const [a, b, c, d, up] of base) { g.fillStyle = C[bare ? 1 : 0]; g.fillRect(a, b, c, d); if (!bare) { g.fillStyle = C[1]; up ? g.fillRect(a, b, 1, d) : g.fillRect(a, b, c, 1); } }
  const L = S.nets(s).all.find(L => o.live.has(L) && L.tiles?.has(k)); if (L) { const u = Math.floor(v.t * 22) % 16; g.fillStyle = '#fff6b8'; for (const [a, b, c, d, up] of seg) for (let i = 0; i < (up ? d : c); i++) if (((up ? b + i - y : a + i - x) + 32 - u) % 16 < 2) up ? g.fillRect(a, b + i, w, 1) : g.fillRect(a + i, b, 1, w); }
}
const arrow = (g, x, y, a, b, c) => { for (const [col, o] of [[INK, 1], [c, 0]]) { g.fillStyle = col; for (let i = 0; i < 4; i++) { const w = i * 2 + 1 + o * 2, px = x - a * (i - 1), py = y - b * (i - 1); a ? g.fillRect(px - o, py - (w >> 1), 1 + o * 2, w) : g.fillRect(px - (w >> 1), py - o, w, 1 + o * 2); } } };
// How every end is set: an arrow into or out of the pipe, a dot for joined, a bar for closed. Plugs are filled when they are in.
function marks(v, g, s, k, x, y, wires) {
  if (!wires) for (const q of near(v, s, k)) { if (q.id == null && !(q.pipe && q.mode === 'off')) continue; const [a, b] = D[q.dir], X = x + 8 + a * 8, Y = y + 8 + b * 8 - (q.dir === 4 ? 1 : 0), c = MARK[q.mode];
    if (q.mode === 'in' || q.mode === 'out') { const n = q.mode === 'in' ? -1 : 1; q.dir === 4 ? arrow(g, X, Y, 0, n * -1, c) : arrow(g, X, Y, a * n, b * n, c); } else if (q.mode === 'auto') { g.fillStyle = INK; g.fillRect(X - 2, Y - 2, 5, 5); g.fillStyle = c; g.fillRect(X - 1, Y - 1, 3, 3); } else { g.fillStyle = INK; a ? g.fillRect(X - 2, Y - 5, 4, 11) : g.fillRect(X - 5, Y - 2, 11, 4); g.fillStyle = c; a ? g.fillRect(X - 1, Y - 4, 2, 9) : g.fillRect(X - 4, Y - 1, 9, 2); } }
  else for (const q of near(v, s, k, 1)) { if ((q.wire && q.on) || (!q.wire && !q.on && s.machines[q.id] && S.plugged(s, s.machines[q.id]))) continue; const [a, b] = D[q.dir], X = x + (a > 0 ? 16 : a < 0 ? 0 : 12), Y = y + (b > 0 ? 16 : b < 0 ? 0 : 12); g.fillStyle = INK; g.fillRect(X - 3, Y - 3, 6, 6); g.fillStyle = q.wire ? MARK.off : '#ffe08c'; g.fillRect(X - 2, Y - 2, 4, 4); if (!q.wire && !q.on) { g.fillStyle = INK; g.fillRect(X - 1, Y - 1, 2, 2); } }
}
export function each(v, s, see, f) { for (const w of [0, 1]) { const m = w ? s.wires : s.tubes; for (const k in m || {}) { const x = k % R.W, y = k / R.W | 0; if (see(x, y)) f(+k, x, y, w); } } }
// Everything at once, over the top of the world.
export function over(v, g, s, see, X, Y) { each(v, s, see, (k, x, y, w) => (w ? wire : pipe)(v, g, s, k, X(x), Y(y))); for (const n of [0, 1]) each(v, s, see, (k, x, y, w) => w === n && marks(v, g, s, k, X(x), Y(y), w)); }
// Small names on what is joined up, on the sharp layer.
export function names(v, f, s, me) {
  f.save(); f.textAlign = 'center'; f.textBaseline = 'alphabetic'; f.font = '400 17px "Jersey 15", ui-rounded, sans-serif'; f.lineWidth = 4; f.lineJoin = 'round'; f.strokeStyle = INK; f.fillStyle = '#fff6da'; const put = [];
  for (const m of look(v, s).names.values()) { if (s.machines[m.id] !== m || Math.hypot(m.x - me.x, m.y - me.y) > 11) continue; let [x, y] = v.toScreen(m.x + .5, m.y - .35); const t = S.nameOf(m).replace(/ electric| storage/, ''), w = f.measureText(t).width; while (put.some(q => Math.abs(q[0] - x) < (q[2] + w) / 2 + 4 && Math.abs(q[1] - y) < 15)) y -= 15; put.push([x, y, w]); f.strokeText(t, x, y); f.fillText(t, x, y); } f.restore();
}
