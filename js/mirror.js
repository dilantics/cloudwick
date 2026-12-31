// The Mirror Sky's rules: crystals that break in pairs, ground that copies what you build, creatures that copy you, and Twinswan. Numbers are in far4.js.
import * as R from './rules.js'; import * as S from './sim.js'; import * as V from './moves.js'; import * as P from './places.js'; import { GRIP } from './farlife.js';
const { W } = R, C = R.ISLANDS.twins, Q = R.FAR.twins, key = (x, y) => y * W + x;
export const twin = k => key(2 * C.cx - k % W, k / W | 0);
// How long you have to reach the other one. The one thing food can soften here.
export const twinTime = (s, p) => Q.secs * (S.dining(s, p, 'echo') ? 1 + GRIP : 1);
// ---------- crystals. s.half = { crystal that broke: seconds until it mends, unless its twin breaks too }.
export const yields = (s, k, n, c, p) => { if (n.k === 'twinore') return s.half?.[twin(k)] > 0 ? c * 2 : 0; const T = p && c && R.NODES[n.k].vein && !n.gen && R.TOOLS[S.held(s, p, 'tool')]?.twice; if (T && !S.worn(s, 'tool', p) && (p.twice = (p.twice || 0) + 1) % T === 0) return c * 2; return c; };
export function broke(s, k, n, c, p, L) {
  if (n.k !== 'twinore') return; const m = twin(k), x = k % W + .5, y = (k / W | 0) + .5; s.half ||= {};
  if (s.half[m] > 0) { delete s.half[m]; if (s.nodes[m]) s.nodes[m].t = n.t; L.ev.push({ e: 'paired', x, y }, { e: 'zap', x, y, tx: m % W + .5, ty: y }); } else { s.half[k] = twinTime(s, p); L.ev.push({ e: 'halved', x, y, tx: m % W + .5 }); }
}
export function step(s, dt, ev) { for (const k in s.half || {}) if ((s.half[k] -= dt) <= 0) { delete s.half[k]; if (s.nodes[k]) s.nodes[k].t = .05; ev.push({ e: 'mended', x: k % W + .5, y: (k / W | 0) + .5 }); } }
export function keep(s, o, num) { const l = o.half; if (!l || typeof l !== 'object') return; s.half = {}; for (const k in l) if (S.MAP.nodes[k] === 'twinore' && l[k] > 0) s.half[k] = num(l[k], 0, Q.secs); }
// ---------- what is built on one half is there on the other
const inside = (x, y) => Math.abs(x - C.cx) <= Q.zone[0] && Math.abs(y - C.cy) <= Q.zone[1] && x !== C.cx, plain = kind => { const T = R.TILES[kind]; return T && !T.grow && !T.grows && !T.wild; };
export function laid(s, x, y, kind, ev) { if (!inside(x, y) || !plain(kind)) return; const m = 2 * C.cx - x; if (S.tileAt(s, m, y) || S.lakeAt(s, m, y) || S.poured(s, m, y) || s.nodes[key(m, y)]?.k) return; s.tiles[key(m, y)] = kind; ev.push({ e: 'tile', x: m, y, kind, run: true }); }
export function lifted(s, x, y, kind, ev) { if (!inside(x, y) || !plain(kind)) return; const m = 2 * C.cx - x, k = key(m, y); if (s.tiles[k] !== kind || s.nodes[k]?.k || s.floors?.[k] || Object.values(s.machines).some(o => o.x === m && o.y === y) || Object.values(s.players).some(p => Math.abs(p.x - m - .5) < .9 && Math.abs(p.y - y - .5) < .9)) return; delete s.tiles[k]; ev.push({ e: 'untile', x: m, y, kind, run: true }); }

// ---------- creatures
const beam = (s, ok, x, y, a, from, to, r, t) => { for (let l = from; l <= to; l += r * 1.5) P.blast(s, ok, x + Math.cos(a) * l, y + Math.sin(a) * l, r, t, 'glint', { a }); };
export const TRICKS = {
  reflect(c) { const { s, f, F, p, dt, ev, ok, go } = c, I = R.ISLANDS[f.isle];
    if (f.st === 'chase') { const off = (f.id % 3 - 1) * .5, x = 2 * I.cx + 1 - p.x, y = p.y + off, u = x - f.x, v = y - f.y, l = Math.hypot(u, v); if (l > .1) { const w = Math.min(l, F.speed * dt) / l; go(u * w, v * w); }
      if (f.t <= 0 && Math.abs(f.y - p.y) < .9 && Math.abs(f.x - p.x) > 1.2) { f.st = 'wind'; f.t = F.wind; const a = Math.atan2(p.y - f.y, p.x - f.x); f.dx = Math.cos(a); f.dy = Math.sin(a); beam(s, ok, f.x, f.y, a, .9, Math.hypot(p.x - f.x, p.y - f.y) + 2, F.r, F.wind); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } return true; }
    if (f.st === 'wind') { if (f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); f.st = 'rest'; f.t = F.rest; } return true; } return false; },
  fan(c) { const { s, f, F, p, d, ev, ok, toward } = c;
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind + .7; f.dx = f.dy = 0; const a = Math.atan2(p.y - f.y, p.x - f.x); for (const o of [-.62, 0, .62]) beam(s, ok, f.x, f.y, a + o, 1, 6.5, F.r, F.wind); for (const o of [-.31, .31]) beam(s, ok, f.x, f.y, a + o, 1.6, 6.5, F.r, F.wind + .7); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 4.5) toward(1); else P.back(c, 2.5); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { f.st = 'rest'; f.t = F.rest; } return true; } return false; },
};

// ---------- gear
export function blow(s, p, pid, f, ev, L) { const n = S.held(s, p, 'sword'), B = R.SWORDS[n]; if (!B.echo || S.worn(s, 'sword', p) || !s.foes.includes(f) || f.hp <= 0) return; ev.push({ e: 'echo', x: f.x, y: f.y, px: p.x, py: p.y }); L.cut(s, p, pid, [f], ev, false, 1, { tier: n, dmg: B.dmg * B.echo, pet: true }); }
export function spared(s, p, pid, n, ev) { const K = R.SETS.twinsilver; if (S.powers(s, p).includes('twinsilver') && !p.ghost && !(s.time < p.leftAt)) { p.leftAt = s.time + K.every; p.ghost = { x: p.x, y: p.y, t: K.secs }; } return n; }
export const pace = (s, p) => S.night(s) > 0 && S.wears(s, p, 'keep') === 'halfmoon' ? R.KEEPSAKES.halfmoon.times : 1;

// ---------- Twinswan. f is the bright one; the other is its reflection across the crack, and just as dangerous.
export const axis = f => R.ISLANDS[f.isle].cx + .5, other = f => 2 * axis(f) - f.x;
export const boss = { twinswan(s, f, B, here, near, dt, ev, ok, L) {
  const A = R.ISLANDS[f.isle], mid = axis(f), p = near?.[1], D = B.dive, calm = () => { f.st = 'walk'; f.t = f.mad ? B.madcalm : B.calm; }, go = (x, y, v) => { const l = Math.hypot(x - f.x, y - f.y); if (l < .05) return; const w = Math.min(l, v * dt) / l, a = f.x + (x - f.x) * w, b = f.y + (y - f.y) * w; if (ok(a, b)) { f.x = a; f.y = b; } }, both = (x, y, r, t, more) => { P.blast(s, ok, x, y, r, t, 'plume', more); if (Math.abs(x - mid) > .3) P.blast(s, ok, 2 * mid - x, y, r, t, 'plume', more); };
  if (f.st === 'wake') { f.turn = 0; f.side = -1; f.due = null; f.spec = undefined; go(mid - B.apart, A.cy + .5, 3); if (f.t <= 0) calm(); return; }
  if (f.st === 'open') { if (f.t <= 0) { ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); f.turn = 1; calm(); } return; }
  if (f.st === 'walk') { if (!p) return; go(mid + (f.side || -1) * B.apart, Math.max(A.cy - 3, Math.min(A.cy + 3.5, p.y)), R.FOES[f.kind].speed * (f.mad ? 1.5 : 1)); if (f.t > 0) return; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind });
    const n = f.turn++ % 3; if (n === 0) { f.st = 'call'; f.t = D.look * (f.mad ? .85 : 1); f.dives = f.mad ? 2 : 1; return; }
    if (n === 1) { const G = B.comb, laps = f.mad ? 3 : 2, y0 = A.cy + .5 + (L.rand(s) < .5 ? 0 : G.gap / 2); for (let k = 0; k < laps; k++) for (let i = -4; i <= 4; i++) { const y = y0 + (i + (k % 2) * .5) * G.gap; for (let x = -7; x <= 7; x += G.r * 1.6) P.blast(s, ok, mid + x, y, G.r, G.secs + k * G.next, 'glint', { a: 0, n: 1 }); } f.st = 'cast'; f.t = G.secs + (laps - 1) * G.next + .15; f.swap = f.hp < f.max * .75 || f.again; return; }
    if (f.again || f.hp < f.max * .75) { const l = f.mad ? ['wings', 'row', 'ring', 'plume'] : ['row', 'plume', 'ring'], m = l[(f.spec = (f.spec ?? -1) + 1) % l.length]; if (m === 'ring') { f.st = 'cast'; f.t = V.ring(s, f, p, A, ok, L.rand) + .2; return; } if (m !== 'plume') return P.start(s, f, m, L); }
    f.st = 'plume'; f.left = B.plume.n + (f.mad ? 2 : 0); f.t = .2; return; }
  // A beam between the two of them, along the row you stand on, again and again.
  if (f.st === 'more' && f.move === 'row') { const Q = B.row, n = f.mad ? Q.mad : Q.n; return P.more(f, k => { if (k >= n || !p) return k === n && Q.secs - Q.every + .1; for (let x = -7; x <= 7; x += Q.gap) P.blast(s, ok, mid + x, p.y, Q.r, Q.secs, 'glint', { a: 0, n: 2 }); return Q.every; }, calm); }
  // Light closes in from both sides. The middle is safe, and then it is not.
  if (f.st === 'more') { const Q = B.wings, col = x => { for (let y = -6.5; y <= 6.5; y += 1.2) P.blast(s, ok, mid + x, A.cy + .5 + y, Q.r, Q.secs, 'glint', { a: Math.PI / 2, n: 2 }); }; return P.more(f, k => { if (k < Q.at.length) { col(Q.at[k]); col(-Q.at[k]); return k === Q.at.length - 1 ? Q.last : Q.every; } if (k > Q.at.length) return false; col(-.6); col(.6); return Q.secs + .1; }, calm); }
  if (f.st === 'call') { if (f.t > 0) return; if (!p) return calm(); const t = D.secs * (f.mad ? .88 : 1); f.due = { x: p.x, y: p.y, x0: f.x, y0: f.y, t, max: t }; both(p.x, p.y, D.r, t, { n: 2 }); f.st = 'dive'; f.t = t; return; }
  if (f.st === 'dive') { const b = f.due; b.t -= dt; const u = Math.max(0, Math.min(1, 1 - b.t / .38)); f.x = b.x0 + (b.x - b.x0) * u; f.y = b.y0 + (b.y - b.y0) * u; if (b.t > 0) return; f.due = null; ev.push({ e: 'slam', x: f.x, y: f.y, soft: true });
    if (Math.abs(b.x - mid) < D.crack) { f.x = mid - .8; ev.push({ e: 'crack', x: mid, y: f.y }, { e: 'shatter', x: mid, y: f.y }); P.clear(s, 'glint'); P.clear(s, f.kind); f.st = 'open'; f.t = B.open; return; }
    f.side = f.x < mid ? -1 : 1; if (--f.dives > 0) { f.st = 'call'; f.t = D.look * .7; return; } f.st = 'cast'; f.t = .5; return; }
  // Feathers that fall where you are, and where your reflection is.
  if (f.st === 'plume') { if (f.t > 0 || !p) return; if (f.left-- <= 0) return calm(); both(p.x, p.y, B.plume.r, B.plume.secs * (f.mad ? .85 : 1), { n: 1 }); f.t = B.plume.gap; return; }
  if (f.t <= 0) { if (f.swap) { f.swap = false; f.x = other(f); f.side = -(f.side || -1); ev.push({ e: 'swapped', x: f.x, y: f.y, tx: other(f) }); } calm(); }
} };
