// The shrine puzzles. Every one is a small board, a list of whole-number moves, and a check for done.
// Nothing here knows about the island world, so the same code draws a board, plays it, and proves it was solved.
import { LEVELS } from './levels.js'; import { PLANT } from './plant.js'; import { BORROWS } from './far.js';
export const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const grid = L => ({ w: L.rows[0].length, h: L.rows.length, c: [...L.rows.join('')] });
const go = (G, i, d) => { const x = i % G.w + DIR[d][0], y = (i / G.w | 0) + DIR[d][1]; return x < 0 || y < 0 || x >= G.w || y >= G.h || G.c[y * G.w + x] === '#' ? -1 : y * G.w + x; };
const near = (G, a, b) => DIR.findIndex((_, d) => go(G, a, d) === b);
// Tapping anywhere means "that way" for whoever is standing on the board.
const toward = (G, me, i) => { const x = i % G.w - me % G.w, y = (i / G.w | 0) - (me / G.w | 0); return !x && !y ? -1 : Math.abs(x) >= Math.abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 2 : 0; };
const find = (G, k) => G.c.map((c, i) => c === k ? i : -1).filter(i => i >= 0);
const ARROW = '^>v<', VANE = 'URDL';
export const turn = (m, n = 1) => { for (n = (n % 4 + 4) % 4; n--;) m = (m << 1 & 15) | (m >> 3); return m; };

export const KINDS = { plant: PLANT,
  // Push every stone onto a plate.
  push: {
    say: 'Push each stone onto a plate. Tap the way you want to go.',
    start: L => { const G = grid(L); return { G, me: find(G, '@')[0], st: find(G, 'o'), goal: find(G, 'x') }; },
    move: (s, d) => { const a = go(s.G, s.me, d); if (a < 0) return null; const k = s.st.indexOf(a); if (k < 0) return { ...s, me: a }; const b = go(s.G, a, d); if (b < 0 || s.st.includes(b)) return null; const st = s.st.map((q, i) => i === k ? b : q); return { ...s, me: a, st }; },
    tap: (s, i) => toward(s.G, s.me, i), moves: () => [0, 1, 2, 3], done: s => s.goal.every(g => s.st.includes(g)), id: s => s.me + ':' + [...s.st].sort((a, b) => a - b),
  },
  // Slide until something stops you. Pick up every spark, then stop on the star.
  slide: {
    say: 'Ice! You slide until something stops you. Gather the sparks, then stop on the star.',
    start: L => { const G = grid(L); return { G, me: find(G, '@')[0], left: find(G, '*'), goal: find(G, 'G')[0] }; },
    move: (s, d) => { let me = s.me, left = s.left; for (let n; (n = go(s.G, me, d)) >= 0;) { me = n; if (left.includes(n)) left = left.filter(q => q !== n); } return me === s.me ? null : { ...s, me, left }; },
    tap: (s, i) => toward(s.G, s.me, i), moves: () => [0, 1, 2, 3], done: s => s.me === s.goal && !s.left.length, id: s => s.me + ':' + s.left,
  },
  // One path over every tile, never twice.
  stroke: {
    say: 'Grow one path over every tile, without crossing it. Tap the next tile.',
    start: L => { const G = grid(L); return { G, path: find(G, '@'), n: G.c.filter(c => c !== '#').length }; },
    move: (s, i) => near(s.G, s.path[s.path.length - 1], i) < 0 || s.path.includes(i) ? null : { ...s, path: [...s.path, i] },
    tap: (s, i) => i, moves: s => DIR.map((_, d) => go(s.G, s.path[s.path.length - 1], d)).filter(i => i >= 0), done: s => s.path.length === s.n, id: s => s.path[s.path.length - 1] + ':' + [...s.path].sort((a, b) => a - b),
  },
  // A lamp also flips the lamps beside it.
  lights: {
    say: 'Light every lamp. Touching one also flips the lamps beside it.',
    start: L => { const G = grid(L); return { G, on: G.c.map(c => c === '1') }; },
    move: (s, i) => { if (!(i >= 0) || i >= s.G.c.length || s.G.c[i] === '#') return null; const on = [...s.on]; on[i] = !on[i]; for (let d = 0; d < 4; d++) { const n = go(s.G, i, d); if (n >= 0) on[n] = !on[n]; } return { ...s, on }; },
    tap: (s, i) => i, moves: s => s.G.c.map((c, i) => c === '#' ? -1 : i).filter(i => i >= 0), done: s => s.G.c.every((c, i) => c === '#' || s.on[i]), id: s => s.on.map(Number).join(''),
  },
  // Turn mirrors until the light touches every crystal.
  mirrors: {
    say: 'Turn the mirrors until light touches every crystal.',
    start: L => ({ G: grid(L) }),
    move: (s, i) => { const c = s.G.c[i]; if (c !== '/' && c !== '\\') return null; const G = { ...s.G, c: [...s.G.c] }; G.c[i] = c === '/' ? '\\' : '/'; return { G }; },
    tap: (s, i) => i, moves: s => s.G.c.map((c, i) => c === '/' || c === '\\' ? i : -1).filter(i => i >= 0), done: s => { const hit = new Set(beams(s).flat()); return find(s.G, 'T').every(i => hit.has(i)); }, id: s => s.G.c.join(''),
  },
  // The kite flies straight until a vane turns it. Through every ring, then home.
  vanes: {
    say: 'Turn the vanes so the kite flies through every ring and lands on the flag.',
    start: L => ({ G: grid(L) }),
    move: (s, i) => { const v = VANE.indexOf(s.G.c[i]); if (v < 0) return null; const G = { ...s.G, c: [...s.G.c] }; G.c[i] = VANE[(v + 1) % 4]; return { G }; },
    tap: (s, i) => i, moves: s => s.G.c.map((c, i) => VANE.includes(c) ? i : -1).filter(i => i >= 0), done: s => { const f = flight(s); return s.G.c[f[f.length - 1]] === 'G' && find(s.G, 'o').every(i => f.includes(i)); }, id: s => s.G.c.join(''),
  },
  // Turn the channels until everything marked is joined up.
  pipes: {
    say: 'Turn the channels until the metal reaches every mould.',
    start: L => { const G = grid(L); return { G, m: G.c.map((c, i) => turn(parseInt(c, 16), +L.turn[i])), src: L.src, dst: L.dst }; },
    move: (s, i) => { if (!(s.m[i] > 0)) return null; const m = [...s.m]; m[i] = turn(m[i]); return { ...s, m }; },
    tap: (s, i) => i, moves: s => s.m.map((_, i) => i), done: s => { const f = flow(s); return [...s.src, ...s.dst].every(i => f.has(i)); }, id: s => s.m.join(),
  },
  // Pour from pool to pool until the marked one is right.
  pour: {
    say: 'Tap a pool, then where to pour it. It pours until one is empty or one is full.',
    start: L => ({ cap: L.cap, a: [...L.a], goal: L.goal }),
    move: (s, m) => { const f = m >> 3, t = m & 7, n = Math.min(s.a[f], s.cap[t] - s.a[t]); if (f === t || !(n > 0)) return null; const a = [...s.a]; a[f] -= n; a[t] += n; return { ...s, a }; },
    moves: s => s.a.flatMap((_, f) => s.a.map((_, t) => f * 8 + t)), done: s => s.a[s.goal[0]] === s.goal[1], id: s => s.a.join(),
  },
};
export function beams(s) { const G = s.G; return G.c.map((c, i) => [ARROW.indexOf(c), i]).filter(([d]) => d >= 0).map(([d, i]) => { const o = [i], seen = new Set(); for (let n = 0; n < 200; n++) { i = go(G, i, d); if (i < 0 || seen.has(i * 4 + d) || ARROW.includes(G.c[i])) break; seen.add(i * 4 + d); o.push(i); if (G.c[i] === '/') d = [1, 0, 3, 2][d]; else if (G.c[i] === '\\') d = [3, 2, 1, 0][d]; } return o; }); }
export function flight(s) { const G = s.G; let i = G.c.findIndex(c => ARROW.includes(c)), d = ARROW.indexOf(G.c[i]); const o = [i], seen = new Set(); for (let n = 0; n < 200; n++) { i = go(G, i, d); if (i < 0 || seen.has(i * 4 + d)) break; seen.add(i * 4 + d); o.push(i); if (G.c[i] === 'G') break; const v = VANE.indexOf(G.c[i]); if (v >= 0) d = v; } return o; }
export function flow(s) { const q = [s.src[0]], seen = new Set(q); while (q.length) { const i = q.pop(); for (let d = 0; d < 4; d++) if (s.m[i] >> d & 1) { const n = go(s.G, i, d); if (n >= 0 && !seen.has(n) && s.m[n] >> ((d + 2) % 4) & 1) { seen.add(n); q.push(n); } } } return seen; }

for (const k in BORROWS) KINDS[k] = { ...KINDS[BORROWS[k][0]], say: BORROWS[k][1], ...(BORROWS[k][0] === 'stroke' ? { solve: rope } : {}) };
// The answer to a big rope board, by always trying the tightest corner first.
function rope(L) { const K = KINDS.stroke, s = K.start(L), way = [], free = q => DIR.filter((_, d) => { const n = go(s.G, q, d); return n >= 0 && !s.path.includes(n); }).length; let left = 3e5; const run = () => { if (s.path.length === s.n) return true; if (left-- < 0) return false; for (const i of DIR.map((_, d) => go(s.G, s.path.at(-1), d)).filter(i => i >= 0 && !s.path.includes(i)).sort((a, b) => free(a) - free(b))) { s.path.push(i); way.push(i); if (run()) return true; s.path.pop(); way.pop(); } return false; }; return run() ? way : null; }
export const begin = (kind, room) => KINDS[kind].start(LEVELS[kind][room]);
// Plays a list of moves from the start. Returns the board, or null if a move was not allowed.
export function play(kind, room, moves) { let s = begin(kind, room); for (const m of moves) { s = Number.isInteger(m) && KINDS[kind].moves(s).includes(m) ? KINDS[kind].move(s, m) : null; if (!s) return null; } return s; }
export const solved = (kind, room, moves) => { if (!LEVELS[kind]?.[room] || !Array.isArray(moves) || moves.length > 600) return false; const s = play(kind, room, moves); return !!s && KINDS[kind].done(s); };
// Lamp boards as equations: which tiles to touch so that every lamp ends up lit.
function lamps(L) {
  const s = KINDS.lights.start(L), cells = KINDS.lights.moves(s), rows = cells.map(i => ({ v: cells.map(j => { const n = KINDS.lights.move({ ...s, on: s.on.map(() => false) }, j); return n.on[i] ? 1 : 0; }), want: s.on[i] ? 0 : 1 })), lead = [];
  for (let c = 0, r = 0; c < cells.length && r < rows.length; c++) { const at = rows.findIndex((o, i) => i >= r && o.v[c]); if (at < 0) continue; [rows[r], rows[at]] = [rows[at], rows[r]]; rows.forEach((o, i) => { if (i !== r && o.v[c]) { o.v = o.v.map((b, k) => b ^ rows[r].v[k]); o.want ^= rows[r].want; } }); lead[r++] = c; }
  return rows.some((o, i) => lead[i] === undefined && o.want) ? null : lead.flatMap((c, i) => rows[i].want ? [cells[c]] : []);
}
// The shortest answer, by trying everything. Only the tests and the level maker use this.
export function solve(kind, level, max = 2e5) { const K = KINDS[kind]; if (K.solve) return K.solve(level); if (K.moves === KINDS.lights.moves && level.rows.join('').length > 20) return lamps(level); const a = K.start(level), seen = new Map([[K.id(a), null]]), q = [a]; if (K.done(a)) return []; for (let h = 0; h < q.length && seen.size < max; h++) { const s = q[h], id = K.id(s); for (const m of K.moves(s)) { const n = K.move(s, m); if (!n) continue; const k = K.id(n); if (seen.has(k)) continue; seen.set(k, [id, m]); if (K.done(n)) { const o = []; for (let c = k; seen.get(c); c = seen.get(c)[0]) o.unshift(seen.get(c)[1]); return o; } q.push(n); } } return null; }
