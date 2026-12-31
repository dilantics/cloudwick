// Sap taps hang on the tree itself: the tap shares the tile with its tree, one tap to a tree. When the tree breaks, the tap comes off with the sap in it.
import * as R from './rules.js'; import * as S from './sim.js';
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], NEAR = [...D4, [1, 1], [-1, 1], [1, -1], [-1, -1]];
const land = (s, x, y) => x >= 0 && y >= 0 && x < R.W && !!S.tileAt(s, x, y);
export const standing = (s, x, y) => { const n = s.nodes[S.key(x, y)]; return n?.k === 'tree' && n.t <= 0; };
export const tapOn = (s, k) => { for (const id in s.machines) { const m = s.machines[id]; if (m.kind === 'tap' && S.key(m.x, m.y) === +k) return m; } return null; };
export const whyNot = (s, x, y) => standing(s, x, y) ? tapOn(s, S.key(x, y)) ? 'This tree has a tap already' : null : s.nodes[S.key(x, y)]?.k === 'tree' ? 'This tree has to grow first' : 'A sap tap goes on a tree';
// The tree fell, whatever felled it.
export function fell(s, k, drop) { const m = tapOn(s, k); if (!m) return null; delete s.machines[m.id]; for (const i in m.store) if (m.store[i] > 0) drop(i, m.store[i]); drop('tap', 1); return m; }

// Taps from before stood on the ground beside trees. Each one moves onto a tree it touched, and a pipe that fed from it is led over. With no tree left for it, it goes back in the bag.
export function settle(s) {
  for (const m of Object.values(s.machines)) if (m.kind === 'tap' && !standing(s, m.x, m.y)) {
    const T = s.tubes ||= {}, ax = m.x, ay = m.y, a = S.key(ax, ay), L = S.lines(s).find(L => L.takes.has(m)), mine = new Set(L?.pipes);
    const free = NEAR.map(([u, v]) => [ax + u, ay + v]).filter(([x, y]) => standing(s, x, y) && !tapOn(s, S.key(x, y)));
    const touches = at => { m.x = at[0]; m.y = at[1]; const ok = S.lines(s).some(l => l.takes.has(m) && l.pipes.some(k => mine.has(k))); m.x = ax; m.y = ay; return ok; };
    const go = (L && free.find(touches)) || free[0], met = go && L && touches(go);
    if (R.TILES[S.tileAt(s, ax, ay)]?.grows && !s.nodes[a] && !s.floors[a]) s.nodes[a] = { k: null, hp: 0, t: R.SPROUT };
    if (!go) { delete s.machines[m.id]; for (const [i, n] of [['tap', 1], ...Object.entries(m.store)]) if (n > 0) { if (S.canCarry(s, i)) s.inv[i] += n; else s.drops.push({ item: i, n, x: ax + .5, y: ay + .5, age: 0 }); } continue; }
    if (L && !met) {
      const busy = (x, y) => Object.values(s.machines).some(o => o !== m && o.x === x && o.y === y), way = [[ax, ay]];
      if (go[0] !== ax && go[1] !== ay) way.push([[go[0], ay], [ax, go[1]]].find(([x, y]) => land(s, x, y) && !busy(x, y) && (!T[S.key(x, y)] || mine.has(S.key(x, y)))));
      if (way.every(Boolean)) { m.x = go[0]; m.y = go[1]; for (const [x, y] of way) { const k = S.key(x, y); if (T[k]) continue; mine.add(k); const sides = {};
        // Only its own line and its own tap: anything else beside the new pipe stays unjoined.
        for (const [i, [u, v]] of D4.entries()) { const q = S.key(x + u, y + v), other = Object.values(s.machines).some(o => o !== m && S.joins(o) && o.x === x + u && o.y === y + v); if (T[q] ? !mine.has(q) : other) sides[i] = 'off'; else if (T[q] && T[q].sides?.[i ^ 1] && T[q].sides[i ^ 1] !== 'off') { delete T[q].sides[i ^ 1]; if (!Object.keys(T[q].sides).length) delete T[q].sides; } }
        T[k] = Object.keys(sides).length ? { sides } : {}; } }
    }
    m.x = go[0]; m.y = go[1];
  }
}
