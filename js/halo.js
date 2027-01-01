// The Long Dark's third shape: your steps leave light behind. Close them round it and it is caught, and its heart shows.
// It strikes where your circle is going, and blots out the light close to it. The pictures are in haloart.js.
import * as R from './rules.js'; import * as P from './places.js';
export const Q = {
  keep: 4.8, apart: .45, join: .5, least: 4, jump: 2.5,                       // the light: how long it lasts, how far apart its points are, how near counts as closed, how long a loop is at least (tiles)
  n: [4, 5], at: [.8, .18], r: .85, cast: .45, ring: 2.1, warn: .9, rest: .5, calm: .4, slow: .5, // its blows
  open: 3 };
const dist = (a, b, x, y) => Math.hypot(a - x, b - y);
// Is a point inside a loop of points?
export const inside = (l, x, y) => { let on = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) { const [a, b] = l[i], [c, e] = l[j]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) on = !on; } return on; };
const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]), cross = (a, b, c, d) => side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
// Adds a step to one player's light. Gives back the loop it closes, if any.
export function step(l, x, y, now) {
  while (l.length && l[0][2] < now - Q.keep) l.shift(); const o = l.at(-1); if (o && dist(o[0], o[1], x, y) < Q.apart) return null; if (o && dist(o[0], o[1], x, y) > Q.jump) l.length = 0;
  const q = [Math.round(x * 20) / 20, Math.round(y * 20) / 20, Math.round(now * 100) / 100]; let long = o ? dist(o[0], o[1], x, y) : 0, got = null;
  for (let i = l.length - 2; i >= 0 && o; i--) { long += dist(l[i][0], l[i][1], l[i + 1][0], l[i + 1][1]); if (long >= Q.least && (dist(l[i][0], l[i][1], x, y) < Q.join || cross(o, q, l[i], l[i + 1]))) { got = [...l.slice(i), q]; break; } }
  l.push(q); return got; }
export function halo(s, f, here, near, dt, ev, ok, L) {
  const F = R.FOES[f.kind], p = near?.[1], d = near?.[0];
  if (f.st === 'wake') { f.light = {}; if (f.t <= 0) { f.st = 'walk'; f.t = .8; f.casts = 0; } return; }
  if (f.st === 'open') { if (f.t <= 0) { f.light = {}; f.st = 'rest'; f.t = Q.rest; ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); } return; }
  const all = f.light ||= {}, ids = new Set(here.map(([id]) => id)); for (const id in all) if (!ids.has(id)) delete all[id];
  for (const [id, q] of here) { const loop = step(all[id] ||= [], q.x, q.y, s.time); if (loop && inside(loop, f.x, f.y)) { f.light = {}; f.st = 'open'; f.t = Q.open; s.blasts = (s.blasts || []).filter(b => b.look !== 'halo'); ev.push({ e: 'crack', x: f.x, y: f.y }, { e: 'relit', x: f.x, y: f.y }); return; } }
  if (f.st === 'walk') { if (!p) return; if (d > 1.2) { const v = F.speed * Q.slow * dt, x = f.x + (p.x - f.x) / d * v, y = f.y + (p.y - f.y) / d * v; if (ok(x, y)) { f.x = x; f.y = y; } } if (f.t > 0) return; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind });
    if (f.casts++ % 3 === 2) { f.st = 'slam'; f.w = f.t = Q.warn; return; }
    f.st = 'cast'; f.t = Q.cast; for (const [, q] of here) ahead(s, f, q, ok); return; }
  if (f.st === 'slam') { if (f.t > 0) return; ev.push({ e: 'slam', x: f.x, y: f.y }); for (const [id, q] of here) if (dist(q.x, q.y, f.x, f.y) < Q.ring) L.harm(s, q, id, F.dmg, ev); for (const id in all) all[id] = all[id].filter(([x, y]) => dist(x, y, f.x, f.y) > Q.ring); f.st = 'rest'; f.t = Q.rest; return; }
  if (f.t <= 0) { const was = f.st; f.st = 'walk'; f.t = was === 'cast' ? Q.calm : .3; } }
// Where a player will be if the circle goes on as it is. Standing still, it comes down on them.
function ahead(s, f, q, ok) { const l = Object.values(f.light).find(l => l.length && dist(l.at(-1)[0], l.at(-1)[1], q.x, q.y) < Q.apart + .2) || [], o = l.at(-3), r = Math.max(.8, dist(q.x, q.y, f.x, f.y)), a = Math.atan2(q.y - f.y, q.x - f.x); let w = 0;
  if (o && s.time - o[2] < .8) { const b = Math.atan2(o[1] - f.y, o[0] - f.x); w = Math.atan2(Math.sin(a - b), Math.cos(a - b)) / Math.max(.15, s.time - o[2]); w = Math.max(-2.4, Math.min(2.4, w)); } const n = Q.n[f.hp < f.max * .375 || f.again ? 1 : 0];
  for (let i = 0; i < n; i++) { const t = Q.at[0] + i * Q.at[1], b = Math.abs(w) < .25 ? a + (i ? (i % 2 ? 1 : -1) * 1.5 / r : 0) : a + w * t; P.blast(s, ok, f.x + Math.cos(b) * r, f.y + Math.sin(b) * r, Q.r, t, 'halo', { n: 1 }); } }
