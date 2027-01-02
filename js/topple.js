// Topplestone, on the Bald Crag: a stack of stones with one that sings. It falls its whole length on you, end over end, then lies in a row: hit the stone that glows.
// It also drops stone by stone, and hides the singing stone among others. The pictures are in toppleart.js. Whatever hurts shows on the ground first.
import * as R from './rules.js'; import * as P from './places.js';
export const Q = {
  n: 5, len: 4.3, wide: .95, turn: 4, warn: .88, set: .62, next: .7, held: 1.25, flips: [1, 2, 3], fall: .16, // the fall: how long and wide, when it stops turning, and how many times it goes over
  rings: [1.45, 2.8, 4.15], first: .8, each: [[.5, .95], [.46, .92], [.42, .88]], ringdmg: 1,                            // stone by stone: under it first, then farther and farther out. each: a quick one and one that waits
  cups: [3, 3, 4], far: 2.7, show: 1.25, swaps: [3, 4, 5], swap: [.8, .68, .55], hum: [1.2, 1.05, .95], safe: 1.55, secs: .5, // the singing stone among others
  open: 3, rise: .7, calm: [.85, .65, .45],
};
const pi2 = 6.283, turn = a => Math.atan2(Math.sin(a), Math.cos(a));
export const part = f => f.again || f.hp < f.max / 2 ? 2 : f.hp < f.max * .78 ? 1 : 0;
// How far the stack reaches that way before the ground ends.
const reach = (ok, x, y, a) => { let l = 0; for (let r = .2; r <= Q.len; r += .2) { if (!ok(x + Math.cos(a) * r, y + Math.sin(a) * r)) break; l = r; } return l; };
// Towards you if there is room to fall, or else the nearest way with room.
const way = (ok, f, a) => { let best = a, most = 0; for (const o of [0, .25, -.25, .5, -.5, .8, -.8, 1.2, -1.2, 1.7, -1.7, 2.3, -2.3, 3.1]) { const l = reach(ok, f.x, f.y, a + o); if (l > Q.len - .5) return [a + o, l]; if (l > most + .3) { most = l; best = a + o; } } return [best, most]; };
export const under = (f, x, y) => { const c = Math.cos(f.a), s = Math.sin(f.a), u = (x - f.x) * c + (y - f.y) * s, v = (y - f.y) * c - (x - f.x) * s; return Math.hypot(u - Math.max(0, Math.min(f.len, u)), v) < Q.wide; };
export const band = f => [f.k ? Q.rings[f.k - 1] : 0, Q.rings[f.k]];
export function topplestone(s, f, B, here, near, dt, ev, ok, L) {
  const p = near?.[1], n = part(f), warn = () => ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }), calm = () => { f.st = 'walk'; f.t = Q.calm[n]; f.row = f.cups = f.swap = null; };
  const open = () => { f.st = 'open'; f.t = Q.open; ev.push({ e: 'crack', x: f.x, y: f.y }); };
  if (f.st === 'wake') { if (f.t <= 0) { f.turns = 0; calm(); } return; }
  if (f.st === 'walk') { if (!p) return; P.stalk(f, p, near[0], 1.9, R.FOES[f.kind].speed * (n > 1 ? 1.3 : 1), dt, ok); if (f.t > 0) return;
    const l = [['tip', 'drop', 'tip'], ['tip', 'cups', 'tip', 'drop'], ['tip', 'cups', 'drop']][n], m = l[f.turns++ % l.length]; warn();
    if (m === 'tip') { f.st = 'tip'; f.over = Q.flips[n] - 1; f.w = f.t = Q.warn; f.fixed = false; [f.a, f.len] = way(ok, f, Math.atan2(p.y - f.y, p.x - f.x)); }
    else if (m === 'drop') { f.st = 'drop'; f.k = 0; f.late = L.rand(s) < .5 ? 1 : 2; f.w = f.t = Q.first; }
    else { const I = R.ISLANDS[f.isle], k = Q.cups[n], a0 = L.rand(s) * pi2; f.x = I.cx + .5; f.y = I.cy + .5; f.cups = Array.from({ length: k }, (_, i) => ({ x: f.x + Math.cos(a0 + i / k * pi2) * Q.far, y: f.y + Math.sin(a0 + i / k * pi2) * Q.far })); f.heart = Math.floor(L.rand(s) * k); f.swap = null; f.left = Q.swaps[n]; f.st = 'cups'; f.w = f.t = Q.show; }
    return; }
  // The fall. It turns with you, then it is set. Going over again, it stands up on its other end.
  if (f.st === 'tip') {
    if (!f.fixed && f.t > Q.set && p) { const d = turn(Math.atan2(p.y - f.y, p.x - f.x) - f.a), a = f.a + Math.max(-Q.turn * dt, Math.min(Q.turn * dt, d)), l = reach(ok, f.x, f.y, a); if (l > Math.min(f.len, Q.len - .5) - .25) { f.a = a; f.len = l; } } else if (!f.fixed) { f.fixed = true; ev.push({ e: 'fixed', x: f.x, y: f.y }); }
    if (f.t > 0) return; for (const [id, q] of here) if (under(f, q.x, q.y)) L.harm(s, q, id, R.FOES[f.kind].dmg, ev);
    const c = Math.cos(f.a), z = Math.sin(f.a); for (const r of [.3, .65, 1]) ev.push({ e: r === 1 ? 'slam' : 'thud', x: f.x + c * f.len * r, y: f.y + z * f.len * r });
    if (f.over-- > 0 && p) { f.x += c * f.len; f.y += z * f.len; f.st = 'tip'; const late = !f.over && L.rand(s) < .6; f.w = f.t = late ? Q.held : Q.next; f.fixed = !late; f.flip = f.a; [f.a, f.len] = way(ok, f, Math.atan2(p.y - f.y, p.x - f.x)); warn(); return; }
    f.row = Array.from({ length: Q.n }, (_, i) => ({ x: f.x + c * f.len * i / (Q.n - 1), y: f.y + z * f.len * i / (Q.n - 1) })); f.heart = 1 + Math.floor(L.rand(s) * (Q.n - 2)); ({ x: f.x, y: f.y } = f.row[f.heart]); open(); return; }
  // Stone by stone: each lands on the last, and the blow runs out from it one ring at a time. Step in behind it.
  if (f.st === 'drop') { if (f.t > 0) return; const [a, b] = band(f); ev.push({ e: 'slam', x: f.x, y: f.y, soft: f.k > 0 }); for (const [id, q] of here) { const d = Math.hypot(q.x - f.x, q.y - f.y); if (d >= a && d < b) L.harm(s, q, id, Q.ringdmg, ev); } if (++f.k >= Q.rings.length) { calm(); return; } f.w = f.t = Q.each[n][f.k === f.late ? 1 : 0]; if (f.k === f.late) warn(); return; }
  // Which stone sings? They change places, then the whole crag shakes, and only beside the one that sang is it safe.
  if (f.st === 'cups') {
    if (f.swap) { const { i, j, a, b } = f.swap, u = Math.max(0, Math.min(1, 1 - f.t / f.w)), e = u * u * (3 - 2 * u), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, go = (c, from, d) => { const w = Math.atan2(from[1] - my, from[0] - mx) + d * e * Math.PI, r = Math.hypot(from[0] - mx, from[1] - my), flat = 1 - .45 * Math.sin(e * Math.PI); c.x = mx + Math.cos(w) * r * flat; c.y = my + Math.sin(w) * r * flat; }; go(f.cups[i], a, 1); go(f.cups[j], b, 1); }
    if (f.t > 0) return; if (f.swap) { const { i, j, a, b } = f.swap; [f.cups[i].x, f.cups[i].y] = b; [f.cups[j].x, f.cups[j].y] = a; f.swap = null; }
    if (f.left-- > 0) { const k = f.cups.length, i = f.left % 2 ? f.heart : Math.floor(L.rand(s) * k), j = (i + 1 + Math.floor(L.rand(s) * (k - 1))) % k; f.swap = { i, j, a: [f.cups[i].x, f.cups[i].y], b: [f.cups[j].x, f.cups[j].y] }; f.w = f.t = Q.swap[n]; ev.push({ e: 'roll', x: f.x, y: f.y }); return; }
    f.st = 'hum'; f.w = f.t = Q.hum[n]; warn(); return; }
  if (f.st === 'hum') { if (f.t > 0) return; const h = f.cups[f.heart]; for (const c of f.cups) ev.push({ e: 'slam', x: c.x, y: c.y }); for (const [id, q] of here) if (Math.hypot(q.x - h.x, q.y - h.y) > Q.safe) L.harm(s, q, id, R.FOES[f.kind].dmg, ev); f.x = h.x; f.y = h.y; open(); return; }
  if (f.st === 'open') { if (f.cups?.length > 1 && f.t < Q.open - Q.secs) { f.cups = null; } if (f.t <= 0) { f.st = 'rise'; f.t = Q.rise; } return; }
  if (f.t <= 0) calm();
}
export const boss = { topplestone };
