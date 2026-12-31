// What the everyday creatures do beyond "come close and lunge". Numbers are in kin.js.
// trick() runs instead of the usual step when it returns true. c = { s, f, F, ps, p, d, pid, dt, ev, ok, go, toward, harm, shove, rand }.
import { trick as farTrick } from './places.js'; import * as R from './rules.js';
const far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), pals = (s, f, k) => s.foes.filter(o => o !== f && o.isle === f.isle && o.hp > 0 && (!k || o.kind === k));
const rest = (f, t) => { f.st = 'rest'; f.t = t; }, line = (c, st) => { const { f, F, p, d, ev } = c; f.st = st; f.t = F.wind; f.dx = (p.x - f.x) / (d || 1); f.dy = (p.y - f.y) / (d || 1); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); };
const to = (c, x, y, v = 1) => { const { f, F, dt, go } = c, l = Math.hypot(x - f.x, y - f.y); if (l > .12) go((x - f.x) / l * F.speed * v * dt, (y - f.y) / l * F.speed * v * dt); };
// Keeps out of reach. Near an edge it slips sideways, so it can be cornered but never freezes.
const away = (c, near) => { const { f, F, p, d, dt, go, ok, toward } = c; if (d > near + 1.5) return toward(1); if (d > near) return; const a = Math.atan2(f.y - p.y, f.x - p.x); for (const o of [0, .9, -.9, 1.7, -1.7]) { const x = Math.cos(a + o), y = Math.sin(a + o); if (ok(f.x + x * .5, f.y + y * .5)) return go(x * F.speed * dt, y * F.speed * dt); } };
const T = {
  lid(c) { const { s, f, p } = c; const o = pals(s, f).filter(o => !R.FOES[o.kind].lid).sort((a, b) => far(a, f) - far(b, f))[0]; if (!o) return away(c, 3), true; const l = far(o, p) || 1; to(c, o.x + (o.x - p.x) / l * 1.1, o.y + (o.y - p.y) / l * 1.1); return true; },
  swarm(c) { const { s, f, F, p, d } = c; if (f.st !== 'chase') return false; const l = pals(s, f, 'gnat'); if (!l.length) return away(c, 4), true;
    if (d < 3 && f.t <= 0 && !l.some(o => o.st === 'wind' || o.st === 'lunge')) { line(c, 'wind'); for (const o of l) o.t = Math.max(o.t, F.every); return true; }
    const a = s.time * .9 + f.id * 2.1; to(c, p.x + Math.cos(a) * 2.2, p.y + Math.sin(a) * 2.2); return true; },
  dig(c) { const { s, f, F, ps, p, d, dt, ev, harm, ok } = c; // under and wait are hidden, so no blade finds it there
    if (f.st === 'chase') { f.st = 'under'; f.t = 1.5; ev.push({ e: 'dive', x: f.x, y: f.y }); return true; }
    if (f.st === 'under') { if (!p) { if (f.t < -4) rest(f, 1); return true; } if (d > .3) to(c, p.x, p.y); if (f.t <= 0 && (d < .8 || f.t < -2.5)) { f.st = 'wait'; f.t = F.wind; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } return true; }
    if (f.st === 'wait') { if (f.t <= 0) { ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); for (const [id, q] of ps) if (far(q, f) < F.r) harm(s, q, id, F.dmg, ev); rest(f, F.rest); } return true; } return false; },
  roll(c) { const { s, f, F, ps, p, d, dt, ev, ok, harm } = c;
    if (f.st === 'chase') { if (d < 6 && f.t <= 0) line(c, 'wind'); else away(c, 3); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { f.st = 'roll'; f.t = 1.7; f.hit = []; } return true; }
    if (f.st === 'roll') { const x = f.x + f.dx * F.roll * dt, y = f.y + f.dy * F.roll * dt; if (!ok(x + f.dx * .4, y + f.dy * .4) || f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); rest(f, F.rest); return true; } f.x = x; f.y = y;
      for (const [id, q] of ps) if (far(q, f) < .8) harm(s, q, id, F.dmg, ev); for (const o of pals(s, f)) if (!f.hit.includes(o.id) && far(o, f) < .9 && !['under', 'wait', 'sleep'].includes(o.st)) { f.hit.push(o.id); knock(o, F.bowl, f.dx * 5, f.dy * 5, ev); } return true; } return false; },
  hook(c) { const { s, f, F, ps, d, ev, shove } = c;
    if (f.st === 'chase') { if (d < F.line && d > 1.5 && f.t <= 0) line(c, 'wind'); else away(c, 3); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { ev.push({ e: 'spit', x: f.x + f.dx * 2, y: f.y + f.dy * 2 }); for (const [, q] of ps) { const u = (q.x - f.x) * f.dx + (q.y - f.y) * f.dy, w = Math.abs((q.x - f.x) * f.dy - (q.y - f.y) * f.dx); if (u > .3 && u < F.line && w < F.wide && !(q.safe > 0) && !(q.shove > 0)) { shove(q, -f.dx, -f.dy, Math.max(.5, u - 1.2)); } } rest(f, F.rest); } return true; } return false; },
  mend(c) { const { s, f, F, dt } = c; f.link = 0; if (f.st === 'chase') away(c, 3.2); if (f.hurt > 0) f.shy = 1.6; if ((f.shy -= dt) > 0) return f.st === 'chase';
    const o = pals(s, f).filter(o => o.hp < R.FOES[o.kind].hp && far(o, f) < F.far).sort((a, b) => a.hp / R.FOES[a.kind].hp - b.hp / R.FOES[b.kind].hp)[0]; if (o) { o.hp = Math.min(R.FOES[o.kind].hp, o.hp + F.heal * dt); f.link = o.id; } return f.st === 'chase'; },
  cry(c) { const { s, f, F, ev } = c;
    if (f.st === 'chase') { if (f.t <= 0 && pals(s, f).length) { f.st = 'wind'; f.t = F.wind; f.dx = f.dy = 0; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else away(c, 3.4); return true; }
    if (f.st === 'wind') { if (f.hurt > 0) rest(f, F.rest); else if (f.t <= 0) { ev.push({ e: 'cry', x: f.x, y: f.y }); for (const o of pals(s, f)) o.fast = s.time + F.fast; rest(f, F.every); } return true; } return false; },
  mimic(c) { const { f, F, d, ev } = c; if (f.st === 'idle' || f.st === 'sleep') { f.st = 'sleep'; if (d < F.wakes) { line(c, 'wind'); ev.push({ e: 'spawn', x: f.x, y: f.y }); } return true; } if (f.st === 'chase' && d > 5) { f.st = 'sleep'; return true; } return false; },
  spores(c) { const { s, f, F, ps, dt, ev } = c; if (f.cloud > 0) { f.cloud -= dt; for (const [, q] of ps) if (far(q, f) < F.cloud) q.slow = .15; }
    if (f.st === 'chase') { if (f.t <= 0) { f.st = 'wind'; f.t = F.wind; f.dx = f.dy = 0; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } return true; }
    if (f.st === 'wind') { if (f.t <= 0) { f.cloud = F.secs; f.st = 'rest'; f.t = F.every; ev.push({ e: 'spit', x: f.x, y: f.y }); } return true; } return false; },
  arc(c) { const { s, f, F, ps, p, ev, harm } = c, o = pals(s, f, f.kind)[0]; if (f.st !== 'chase') return false; if (!o) return away(c, 3.5), true;
    // They try to stand on either side of you.
    const a = Math.atan2(f.y - o.y, f.x - o.x); to(c, p.x + Math.cos(a) * 2.3, p.y + Math.sin(a) * 2.3);
    if (f.id > o.id) { f.arc = null; return true; } if (far(f, o) > F.span || o.st !== 'chase') { f.arc = null; f.t = Math.max(f.t, .6); return true; }
    if (!f.arc) { if (f.t <= 0) { f.arc = { to: o.id, on: false, t: F.warn }; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } return true; }
    if ((f.arc.t -= c.dt) <= 0) { if (f.arc.on) { f.arc = null; f.t = F.off; return true; } f.arc.on = true; f.arc.t = F.on; ev.push({ e: 'zap', x: f.x, y: f.y - .4, tx: o.x, ty: o.y - .4 }); }
    if (f.arc.on) { const vx = o.x - f.x, vy = o.y - f.y, l = vx * vx + vy * vy || 1; for (const [id, q] of ps) { const u = Math.max(0, Math.min(1, ((q.x - f.x) * vx + (q.y - f.y) * vy) / l)); if (Math.hypot(f.x + vx * u - q.x, f.y + vy * u - q.y) < F.wide) harm(s, q, id, F.dmg, ev); } } return true; },
  strike(c) { const { s, f, F, p, d, ev } = c; if (f.st !== 'chase') return false; if (d > .6) to(c, p.x, p.y); if (d < 1.2 && f.t <= 0) { (s.blasts ||= []).push({ x: f.x, y: f.y, r: F.r, t: F.wind, max: F.wind, rock: true, look: 'kin', foes: F.zap, by: f.id }); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); rest(f, F.wind + F.rest); } return true; },
  hop(c) { const { s, f, F, ps, p, d, dt, ev, go, ok, harm, rand } = c;
    if (f.st === 'chase') { if (f.t > 0) return true; f.hops = (f.hops || 0) + 1; if (f.hops > 3) { f.hops = 0; f.st = 'wind'; f.t = F.wind; f.tx = p.x; f.ty = p.y; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); return true; }
      const a = Math.atan2(p.y - f.y, p.x - f.x) + (rand(s) < .5 ? -1 : 1) * (d < 3 ? 2 : d > 4.6 ? .5 : 1.4); let q = a; for (const o of [0, .8, -.8, 1.6, -1.6, 3]) if (ok(f.x + Math.cos(a + o) * 1.9, f.y + Math.sin(a + o) * 1.9)) { q = a + o; break; } f.dx = Math.cos(q); f.dy = Math.sin(q); f.st = 'hop'; f.t = .3; return true; }
    if (f.st === 'hop') { go(f.dx * F.speed * dt, f.dy * F.speed * dt); if (f.t <= 0) { f.st = 'chase'; f.t = .55; } return true; }
    if (f.st === 'wind') { if (f.t <= 0) { ev.push({ e: 'spit', x: f.tx, y: f.ty }); for (const [id, q] of ps) if (Math.hypot(q.x - f.tx, q.y - f.ty) < .95) { harm(s, q, id, F.dmg, ev); q.slow = F.snow; } f.tx = f.ty = null; rest(f, F.rest); } return true; } return false; },
  front(c) { const { f, F, p, dt } = c; if (p && (f.st === 'chase' || f.st === 'wind' && f.t > .5)) { const w = Math.atan2(p.y - f.y, p.x - f.x), a = f.face ?? w, o = Math.atan2(Math.sin(w - a), Math.cos(w - a)); f.face = a + Math.max(-F.turn * dt, Math.min(F.turn * dt, o)); } return false; },
  fuse(c) { const { s, f, F, d, ev, toward } = c; if (f.st === 'chase') { if (d < 1.4) { f.st = 'wind'; f.t = F.wind; f.dx = f.dy = 0; boom(s, f, F.wind); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else toward(1); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { f.hp = 0; s.foes = s.foes.filter(o => o !== f); ev.push({ e: 'poof', x: f.x, y: f.y, kind: f.kind }); } return true; } return false; },
  relight(c) { const { s, f, F, dt, ev } = c; if (f.hurt > 0) f.shy = 1; if (f.ash) { if ((f.shy = (f.shy || 0) - dt) <= 0 && (f.ash.t -= dt) <= 0) { const A = f.ash, N = R.FOES[A.kind]; f.ash = null; s.foes.push({ id: s.nextId++, isle: f.isle, kind: A.kind, minion: true, x: A.x, y: A.y, hp: Math.ceil(N.hp / 2), shield: 0, st: 'rest', t: 1, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 }); ev.push({ e: 'spawn', x: A.x, y: A.y }); } } if (f.st === 'chase') { away(c, 3.4); return true; } return false; },
};
// Knocked by another creature. It never dies of that, so every kill stays yours.
function knock(o, n, kx, ky, ev) { const F = R.FOES[o.kind]; if (F.boss || o.plate > 0) return; o.hp = Math.max(1, o.hp - n); o.hurt = .18; if (!F.big) { o.kx = kx; o.ky = ky; } if (o.st !== 'sleep') { o.st = 'rest'; o.t = Math.max(1.3, F.rest); if (o.tx != null) o.tx = o.ty = null; } ev.push({ e: 'strike', x: o.x, y: o.y, n, left: o.hp, far: true }); }
const boom = (s, f, t) => { const F = R.FOES[f.kind]; (s.blasts ||= []).push({ x: f.x, y: f.y, r: F.r, t, max: t, rock: true, look: 'kin', foes: F.boom, by: f.id }); };
export function trick(c) { const { f, F, ps, p } = c; if (!F.trick) return false; if (!p && !['idle', 'under', 'wait', 'roll', 'sleep', 'rest', 'hop'].includes(f.st)) { if (f.arc) f.arc = null; if (!['mimic', 'front'].includes(F.trick)) { if (f.st === 'wind' && F.trick === 'fuse') return T.fuse(c); f.st = 'idle'; f.t = 0; return false; } if (f.st === 'chase') return false; } if (c.d > 8.5 && f.st === 'chase') return false; if (f.st === 'idle' && F.trick !== 'mimic') return false; return !!(T[F.trick] || farTrick(F.trick))(c); }
// A blast that also catches creatures.
export function caught(s, b, ev) { if (b.foes) for (const o of s.foes) if (o.id !== b.by && !['under', 'wait'].includes(o.st) && Math.hypot(o.x - b.x, o.y - b.y) < b.r) { const l = Math.hypot(o.x - b.x, o.y - b.y) || 1; knock(o, b.foes, (o.x - b.x) / l * 5, (o.y - b.y) / l * 5, ev); } }
// What stops a blade from reaching o: a lid over it, or a wall in front of it. Returns the kind that stops it.
export function cover(s, o, p) { const F = R.FOES[o.kind]; if (F.boss) return null; if (F.trick === 'front' && o.st !== 'rest') { const a = Math.atan2(p.y - o.y, p.x - o.x) - (o.face ?? 0); return Math.cos(a) > .25 ? o.kind : null; } if (F.lid) return null; const l = s.foes.find(q => q !== o && q.isle === o.isle && R.FOES[q.kind].lid && q.hp > 0 && far(q, o) < R.FOES[q.kind].lid); return l ? l.kind : null; }
// The next best thing to hit when what you were hitting is covered.
export const instead = (s, f, l, p) => { if (!cover(s, f, p)) return f; return l.find(o => !cover(s, o, p)) || f; };
// After one falls.
export function fell(s, o, ev, rand) { const F = R.FOES[o.kind];
  if (F.splits) for (const a of [0, 3.14]) { const N = R.FOES[F.splits]; s.foes.push({ id: s.nextId++, isle: o.isle, kind: F.splits, x: o.x, y: o.y, hp: N.hp, shield: 0, st: 'rest', t: .7, dx: 0, dy: 0, kx: Math.cos(a) * 6, ky: Math.sin(a) * 6, hurt: 0 }); }
  if (F.trick === 'fuse' && o.st !== 'wind') boom(s, o, 1);
  if (F.trick === 'arc') for (const q of pals(s, o, o.kind)) { q.arc = null; rest(q, F.rest); }
  if (F.burst && !o.minion) { const k = pals(s, o, 'kindler').find(k => !k.ash); if (k) k.ash = { x: o.x, y: o.y, kind: o.kind, t: R.FOES.kindler.secs }; } }
