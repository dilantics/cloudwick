// What makes each boss its own fight, beyond its first trick. Every number is in MOVES in rules.js.
// Patterns are ordinary blasts, so they show on the ground, count down and are drawn like any other.
import * as R from './rules.js';
const M = R.MOVES, put = (s, ok, x, y, r, t, more) => { if (ok(x, y)) (s.blasts ||= []).push({ x, y, r, t, max: t, rock: true, ...more }); };
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
// Closes in on where you stand, in three steps. The way out always points towards the middle of the arena.
export function ring(s, f, p, I, ok, rand) { const Q = M.ring, out = Math.atan2(I.cy + .5 - p.y, I.cx + .5 - p.x) + (rand(s) - .5) * Q.stray; Q.at.forEach(([d, t, n]) => { for (let i = 0; i < n; i++) { const a = out + (i + .5) / n * 6.283; if (n > 1 && Math.abs(turn(a - out)) < Q.gap) continue; put(s, ok, p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, Q.r, t, { look: f.kind }); } }); return Q.at.at(-1)[1]; }
// Two walls come in from the sides. One gap goes all the way through.
export function rows(s, f, p, I, ok, rand) { const Q = M.rows, gap = Math.max(-3, Math.min(3, p.y - I.cy - .5 + (rand(s) < .5 ? -1 : 1) * (1.5 + rand(s) * 1.5))); Q.at.forEach(([d, t]) => { for (const w of [-1, 1]) for (let y = -5; y <= 5; y += 1.4) if (Math.abs(y - gap) > Q.gap) put(s, ok, I.cx + .5 + w * d, I.cy + .5 + y, Q.r, t, { look: f.kind }); }); return Q.at.at(-1)[1]; }
// Lays things that must be dealt with: eggs that hatch, pearls that heal. Once for each share of health in `at`.
export function lays(s, f, Q, I, ok, rand, ev, near) { if ((f.laid || 0) >= Q.at.length || f.hp > f.max * Q.at[f.laid || 0]) return false; f.laid = (f.laid || 0) + 1; const a0 = rand(s) * 6.283;
  for (let i = 0, n = 0; i < 12 && n < Q.n; i++) { const a = a0 + n * 6.283 / Q.n + i * .5, x = I.cx + .5 + Math.cos(a) * 3, y = I.cy + .5 + Math.sin(a) * 3.6; if (!ok(x, y) || near && Math.hypot(near.x - x, near.y - y) < 1.6 || Math.hypot(f.x - x, f.y - y) < 1.8) continue; const F = R.FOES[Q.kind]; s.foes.push({ id: s.nextId++, isle: f.isle, kind: Q.kind, minion: true, x, y, hp: F.hp, shield: 0, plate: F.plate || 0, st: 'rest', t: F.hatch || 0, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 }); n++; ev.push({ e: 'spawn', x, y }); }
  ev.push({ e: 'laid', kind: Q.kind, x: f.x, y: f.y }); return true; }
// Eggs and pearls never move. An egg left alone hatches; a pearl feeds its boss, but never past where it was laid.
export function still(s, o, dt, ev) { const F = R.FOES[o.kind]; o.hurt -= dt; o.t -= dt;
  if (F.hatch && o.t <= 0) { if (o.hp <= 0) return; o.hp = 0; s.foes = s.foes.filter(q => q !== o); /* gone at once, or it would hatch again every step */ ev.push({ e: 'poof', x: o.x, y: o.y, kind: o.kind }); const N = R.FOES[F.into]; if (N) s.foes.push({ id: s.nextId++, isle: o.isle, kind: F.into, minion: true, x: o.x, y: o.y, hp: N.hp, shield: 0, st: 'rest', t: 1.2, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 }); }
  if (F.feeds) { const b = s.foes.find(f => f.isle === o.isle && R.FOES[f.kind].boss), cap = b && b.max * M.pearls.at[Math.max(0, (b.laid || 1) - 1)]; if (b && b.hp < cap) b.hp = Math.min(cap, b.hp + b.max * F.feeds * dt); } }
// Soft ground that a boss leaves behind. It slows, and settles again.
export function pools(s, f, here, dt) { if (!f.pools?.length) return; for (const o of f.pools) { o.t -= dt; for (const [, q] of here) if (Math.hypot(q.x - o.x, q.y - o.y) < o.r && !(q.dash > 0)) q.slow = .15; } f.pools = f.pools.filter(o => o.t > 0); }
// Lights out: every lamp dies. Only the shrinking circles round them are safe, and staying by one long enough brings all of them back.
export const duskR = f => { const Q = M.dusk; return Q.r[0] + (Q.r[1] - Q.r[0]) * Math.min(1, f.dusk.t / Q.secs); };
export function dusk(s, f, B, here, dt, ev, harm) { const Q = M.dusk, r = duskR(f), D = f.dusk; D.t += dt; const at = B.lamps.map(([a, b]) => [a + .5, b + .5]);
  for (const [id, q] of here) { if (at.some(([x, y]) => Math.hypot(q.x - x, q.y - y) < r)) q.dim = 0; else if ((q.dim = (q.dim || 0) + dt) > Q.grace) { q.dim = 0; harm(s, q, id, 1, ev); } }
  for (const [i, [x, y]] of at.entries()) D.hold[i] = here.some(([, q]) => Math.hypot(q.x - x, q.y - y) < Q.near) ? D.hold[i] + dt : Math.max(0, D.hold[i] - dt / 2);
  if (Math.max(...D.hold) < Q.hold) return false; f.lit = B.lamps.map(() => 1); f.dusk = null; for (const [x, y] of at) ev.push({ e: 'relit', x, y }); f.st = 'rest'; f.t = Q.stun; s.blasts = []; ev.push({ e: 'crack', x: f.x, y: f.y }); return true; }
