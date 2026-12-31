// The Shrine of Growth: give every tree a sapling of its own. Saplings never touch, not even at the corners.
// T a tree, . bare ground. The numbers along the edges come from the answer, so a board only stores its trees and its counts.
const R8 = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]], R4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const by = (w, h, i, l) => l.map(([a, b]) => [i % w + a, (i / w | 0) + b]).filter(([x, y]) => x >= 0 && y >= 0 && x < w && y < h).map(([x, y]) => y * w + x);
const sums = (w, h, on) => ({ row: Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => +!!on[y * w + x]).reduce((a, b) => a + b)), col: Array.from({ length: w }, (_, x) => Array.from({ length: h }, (_, y) => +!!on[y * w + x]).reduce((a, b) => a + b)) });
// Saplings that touch another one.
export const crowded = s => new Set(s.on.map((v, i) => v && by(s.G.w, s.G.h, i, R8).some(n => s.on[n]) ? i : -1).filter(i => i >= 0));
export const counts = s => sums(s.G.w, s.G.h, s.on);
// Every tree paired with a sapling beside it, and nobody shared.
function paired(s) { const { w, h, c } = s.G, trees = c.map((v, i) => v === 'T' ? i : -1).filter(i => i >= 0), who = new Map(); if (s.on.filter(Boolean).length !== trees.length) return false; const give = (t, seen) => by(w, h, t, R4).some(n => s.on[n] && !seen.has(n) && (seen.add(n), !who.has(n) || give(who.get(n), seen)) && (who.set(n, t), true)); return trees.every(t => give(t, new Set())); }
// Every answer to a board, up to max. Tree by tree, so it is quick.
export function answers(L, max = 2) {
  const w = L.rows[0].length, h = L.rows.length, c = [...L.rows.join('')], trees = c.map((v, i) => v === 'T' ? i : -1).filter(i => i >= 0), on = c.map(() => false), row = [...L.row], col = [...L.col], out = new Map(); let left = 4e5;
  const go = n => { if (out.size >= max || left-- < 0) return; if (n === trees.length) { if (row.every(v => !v) && col.every(v => !v)) { const a = on.map((v, i) => v ? i : -1).filter(i => i >= 0); out.set(a.join(), a); } return; }
    for (const i of by(w, h, trees[n], R4)) { const x = i % w, y = i / w | 0; if (c[i] !== '.' || on[i] || !row[y] || !col[x] || by(w, h, i, R8).some(q => on[q])) continue; on[i] = true; row[y]--; col[x]--; go(n + 1); on[i] = false; row[y]++; col[x]++; } };
  go(0); return [...out.values()];
}
export const PLANT = {
  say: 'Give each tree a sapling right beside it. Saplings never touch, not even at the corners. The numbers say how many go in each row and column.',
  start: L => ({ G: { w: L.rows[0].length, h: L.rows.length, c: [...L.rows.join('')] }, on: [...L.rows.join('')].map(() => false), row: L.row, col: L.col }),
  move: (s, i) => { if (s.G.c[i] !== '.') return null; const on = [...s.on]; on[i] = !on[i]; return { ...s, on }; },
  tap: (s, i) => i, moves: s => s.G.c.map((c, i) => c === '.' ? i : -1).filter(i => i >= 0), id: s => s.on.map(Number).join(''),
  done: s => { const q = counts(s); return q.row.every((v, i) => v === s.row[i]) && q.col.every((v, i) => v === s.col[i]) && !crowded(s).size && paired(s); },
  solve: L => answers(L, 1)[0] || null,
};
export const sumsOf = sums;
