// The places past the Greenwild, joined to the rules in one spot. sim.js calls these; each place answers for what is its own.
// A place may have: step, gone, broke, dull, yields, pace, spared, blow, laid, lifted, keep, boss, TRICKS, noBuild. None of them is required.
import * as R from './rules.js'; import * as Fleet from './fleet.js'; import * as Storm from './storm.js'; import * as Mirror from './mirror.js'; import * as Dark from './dark.js'; import * as Topple from './topple.js'; import * as Hush from './hush.js'; import { TRICKS as GREEN } from './green.js';
const all = () => [Fleet, Storm, Mirror, Dark], first = (k, ...a) => { for (const P of all()) { const v = P[k]?.(...a); if (v) return v; } return null; }, each = (k, ...a) => { for (const P of all()) P[k]?.(...a); };
export const step = (s, dt, ev, away, L) => each('step', s, dt, ev, away, L);
// Ground of ours that is not there right now.
const MOVES = new Set(['wrecks', 'dark']); export const gone = (s, k, isle) => MOVES.has(isle) && !!first('gone', s, k, isle);
export const broke = (s, k, n, c, p, L) => each('broke', s, k, n, c, p, L);
export const dull = (s, k, n) => n?.lode ? null : first('dull', s, k, n); // why this block can't be broken yet
export const yields = (s, k, n, c, p, m) => { for (const P of all()) if (P.yields) c = P.yields(s, k, n, c, p, m); return c; };
export const pace = (s, p) => { let v = 1; for (const P of all()) if (P.pace) v *= P.pace(s, p); return v; };
export const spared = (s, p, pid, n, ev) => { for (const P of all()) if (n > 0 && P.spared) n = P.spared(s, p, pid, n, ev); return n; };
export const blow = (s, p, pid, f, ev, L) => each('blow', s, p, pid, f, ev, L);
export const laid = (s, x, y, kind, ev) => each('laid', s, x, y, kind, ev);
export const lifted = (s, x, y, kind, ev) => each('lifted', s, x, y, kind, ev);
export const noBuild = (s, x, y) => first('noBuild', s, x, y);
export const noGround = (s, x, y) => first('noGround', s, x, y); // no tiles of your own either
export const keep = (s, o, num) => each('keep', s, o, num);
export const boss = kind => { for (const P of all()) if (P.boss?.[kind]) return P.boss[kind]; return Topple.boss[kind] || Hush.boss[kind]; };
export const trick = k => { for (const P of all()) if (P.TRICKS?.[k]) return P.TRICKS[k]; return GREEN[k]; };
// ---------- things several places use
export const small = (s, isle, kind, x, y, t = 0) => { const f = { id: s.nextId++, isle, kind, minion: true, x, y, hp: R.FOES[kind].hp, shield: 0, st: 'rest', t, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 }; s.foes.push(f); return f; };
export const blast = (s, ok, x, y, r, t, look, more) => { if (ok(x, y)) (s.blasts ||= []).push({ x, y, r, t, max: t, rock: true, look, ...more }); };
export const clear = (s, look) => { s.blasts = (s.blasts || []).filter(b => b.look !== look); };
// A slam around a boss, for everyone standing in it.
export const slam = (s, f, here, r, ev, L, n) => { ev.push({ e: 'slam', x: f.x, y: f.y }); for (const [id, q] of here) if (Math.hypot(q.x - f.x, q.y - f.y) < r) L.harm(s, q, id, n ?? R.FOES[f.kind].dmg, ev); };
// An attack in steps: f.move names it, f.k counts. M.lay(k) lays one step and says how long until the next; false means it is over.
export const start = (s, f, move, L) => { f.st = 'more'; f.move = move; f.k = 0; f.t = .35; f.way = L.rand(s) < .5 ? 1 : -1; f.a = L.rand(s) * 6.283; f.hole = 0; };
export const more = (f, lay, over) => { if (f.t > 0) return; const t = lay(f.k++); if (t) f.t = t; else over(); };
export const stalk = (f, p, d, near, v, dt, ok) => { if (d <= near) return; const x = f.x + (p.x - f.x) / d * v * dt, y = f.y + (p.y - f.y) / d * v * dt; if (ok(x, y)) { f.x = x; f.y = y; } };
// Steps back from p, sideways if there is no room.
export const back = ({ f, F, p, d, dt, go, ok }, near) => { if (d > near) return false; const a = Math.atan2(f.y - p.y, f.x - p.x); for (const o of [0, .9, -.9, 1.7, -1.7]) { const x = Math.cos(a + o), y = Math.sin(a + o); if (ok(f.x + x * .6, f.y + y * .6)) { go(x * F.speed * dt, y * F.speed * dt); break; } } return true; };
// What other pieces may ask: goal() puts a line of a place's own first; snagged() is what slows people at the fleet (food softens it).
export const hooks = { goal: s => first('goal', s) }, snagged = (s, p) => Fleet.snagged(s, p), passed = (s, p) => Storm.passed(s, p), twinTime = (s, p) => Mirror.twinTime(s, p), lampLast = (s, p) => Dark.lampLast(s, p);
