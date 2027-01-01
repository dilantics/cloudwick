// The dolly in the bag, the chest riding on it, and the mark on the tile that is kept for it.
import * as S from './sim.js';
const IRON = ['#5a4448', '#8f6a60', '#c4957c', '#eccbb0'], INK = '#2a2237';
export function dollyArt(P, I) { I.dolly = P(16, 16).r(4, 1, 2, 11, IRON[2]).r(4, 1, 1, 11, IRON[3]).r(2, 1, 3, 2, '#2f8a6a').r(9, 3, 2, 9, IRON[1]).r(5, 4, 5, 1, IRON[2]).r(5, 7, 5, 1, '#5cc48c').r(3, 11, 11, 2, IRON[2]).r(3, 11, 11, 1, IRON[3]).r(3, 13, 3, 2, '#4c465c').r(10, 13, 3, 2, '#4c465c').o().c(); }
export function drawDolly(A_, s, g, list, X, Y, t, sh, see) {
  for (const m of Object.values(s.machines)) { const q = m.dolly && s.players[m.dolly]; if (!q) continue;
    if (see(m.x, m.y)) list.push([m.y - .9, () => { const x = X(m.x), y = Y(m.y); g.globalAlpha = .75; g.fillStyle = '#fff6da'; for (const [a, b, w, h] of [[1, 1, 5, 1], [10, 1, 5, 1], [1, 14, 5, 1], [10, 14, 5, 1], [1, 1, 1, 5], [1, 10, 1, 5], [14, 1, 1, 5], [14, 10, 1, 5]]) g.fillRect(x + a, y + b, w, h); g.globalAlpha = 1; }]);
    if (!see(q.x, q.y)) continue; const c = m.link != null ? A_.moonchest[m.link] : A_.trimmed(m.kind, m.look || m.tier) || A_[m.kind], side = q.face < 0 ? -1 : 1, go = Math.abs(q.dx || 0) + Math.abs(q.dy || 0) > .1;
    list.push([q.y + .36, () => { const x = X(q.x) + side * 17, y = Y(q.y) + 5, up = go ? (t * 9 | 0) % 2 : 0; sh(x, y, 10); g.fillStyle = INK; g.fillRect(x - side * 11 - 1, y - 21, 4, 19); g.fillStyle = IRON[2]; g.fillRect(x - side * 11, y - 20, 2, 17); g.fillStyle = '#2f8a6a'; g.fillRect(x - side * 11, y - 20, 2, 3);
      g.drawImage(c, x - (c.width >> 1), y - 3 - c.height - up); g.fillStyle = INK; g.fillRect(x - 11, y - 5, 22, 4); g.fillStyle = IRON[3]; g.fillRect(x - 10, y - 4, 20, 1); g.fillStyle = IRON[1]; g.fillRect(x - 10, y - 3, 20, 1); for (const w of [-8, 5]) { g.fillStyle = INK; g.fillRect(x + w - 1, y - 3, 5, 5); g.fillStyle = go && (t * 9 | 0) % 2 ? '#8a849c' : '#6b647e'; g.fillRect(x + w, y - 2, 3, 3); } }]); }
}
