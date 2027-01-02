// The Stormfront's rules: lightning that wakes the stones, creatures that leave it behind them, and Stormcrown. Numbers are in far3.js.
import * as R from './rules.js'; import * as S from './sim.js'; import * as V from './moves.js'; import * as P from './places.js'; import { GRIP } from './farlife.js';
const { W } = R, Q = R.FAR.storm, key = (x, y) => y * W + x;
let ores = null; const stones = () => ores ||= Object.keys(S.MAP.nodes).filter(k => S.MAP.nodes[k] === 'thunderore').map(Number);
// How long lightning warns before it lands. The one thing food can soften here.
export const passed = (s, p) => Q.warn * (S.dining(s, p, 'calm') ? 1 + GRIP : 1);
const rods = s => Object.values(s.machines).filter(m => m.kind === 'rod480' && stones().some(k => Math.hypot(k % W - m.x, (k / W | 0) - m.y) < Q.rod));
// ---------- the weather. s.storm = { cd: until the next bolt, due: [the ones on their way], hot: { stone: seconds it still glows } }.
export function step(s, dt, ev, away, L) {
  if (!s.found.storm) return; const st = s.storm ||= { cd: 2, due: [], hot: {} };
  for (const k in st.hot) if ((st.hot[k] -= dt) <= 0) delete st.hot[k];
  for (const b of st.due) if ((b.t -= dt) <= 0) { ev.push({ e: 'thunder', x: b.x, y: b.y }); for (const k of stones()) if (!(s.nodes[k]?.t > 0) && Math.hypot(k % W + .5 - b.x, (k / W | 0) + .5 - b.y) < Q.reach) st.hot[k] = Q.hot; } if (st.due.length) st.due = st.due.filter(b => b.t > 0);
  if ((st.cd -= dt) > 0) return; const here = Object.values(s.players).filter(p => S.isleAt(Math.floor(p.x), Math.floor(p.y)) === 'storm'), l = rods(s); if (!here.length && !l.length) { st.cd = 1; return; } st.cd = Q.every;
  const p = here.length ? here[Math.floor(L.rand(s) * here.length)] : null, near = l.filter(m => !p || Math.hypot(m.x + .5 - p.x, m.y + .5 - p.y) < Q.rod), rod = (near.length ? near : p ? [] : l)[Math.floor(L.rand(s) * (near.length || l.length))], x = rod ? rod.x + .5 : p.x, y = rod ? rod.y + .5 : p.y, t = rod ? .6 : passed(s, p);
  st.due.push({ x, y, t }); if (!rod) P.blast(s, (a, b) => S.isleAt(Math.floor(a), Math.floor(b)) === 'storm', x, y, Q.r, t, 'bolt', { n: 2 });
}
export const glows = (s, k) => s.storm?.hot[k] > 0;
export const dull = (s, k, n) => n.k === 'thunderore' && !(n.t > 0) && !glows(s, k) && 'It is dark. Let lightning strike beside it first';
export function broke(s, k, n, c, p, L) {
  if (n.k === 'thunderore' && s.storm) delete s.storm.hot[k]; const A = p && !L.chained && !L.m && !n.gen && R.NODES[n.k].vein && R.TOOLS[S.held(s, p, 'tool')]?.arcs; if (!A || S.worn(s, 'tool', p) || (p.arcs = (p.arcs || 0) + 1) % A.every) return;
  const x = k % W, y = k / W | 0, l = []; for (let b = -A.to; b <= A.to; b++) for (let a = -A.to; a <= A.to; a++) { const q = key(x + a, y + b), o = s.nodes[q]; if ((a || b) && Math.hypot(a, b) <= A.to && o?.k === n.k && !(o.t > 0) && !S.sealed(s, o.k)) l.push([Math.hypot(a, b), q]); }
  for (const [, q] of l.sort((a, b) => a[0] - b[0]).slice(0, A.n)) { if (n.k === 'thunderore') s.storm.hot[q] = 1; L.ev.push({ e: 'zap', x: x + .5, y: y + .5, tx: q % W + .5, ty: (q / W | 0) + .5 }); L.hit(s, q, 999, L.ev, null, L.pid, true); }
}
export function keep(s, o, num) { const w = o.storm; if (!w || typeof w !== 'object') return; const hot = {}; for (const k of stones()) if (w.hot?.[k] > 0) hot[k] = num(w.hot[k], 0, Q.hot); s.storm = { cd: num(w.cd, 0, Q.every), due: [], hot }; }

// ---------- creatures
export const TRICKS = {
  swoop(c) { const { s, f, F, ps, p, d, ev, ok, toward, harm } = c;
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind; f.dx = (p.x - f.x) / (d || 1); f.dy = (p.y - f.y) / (d || 1); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 4) toward(1); else P.back(c, 3); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { f.st = 'swoop'; f.t = F.secs; f.trail = 0; f.hit = []; } return true; }
    if (f.st === 'swoop') { const x = f.x + f.dx * F.swoop * c.dt, y = f.y + f.dy * F.swoop * c.dt, on = ok(x, y); if (on) { f.x = x; f.y = y; f.trail += F.swoop * c.dt; if (f.trail >= .9) { f.trail = 0; P.blast(s, ok, x, y, F.r, F.burn, 'spark'); } }
      for (const [id, q] of ps) if (!f.hit.includes(id) && Math.hypot(q.x - f.x, q.y - f.y) < .8) { f.hit.push(id); harm(s, q, id, F.dmg, ev); } if (!on || f.t <= 0) { f.back = !f.back; if (f.back && p) { f.st = 'wind'; f.t = F.back; const l = Math.hypot(p.x - f.x, p.y - f.y) || 1; f.dx = (p.x - f.x) / l; f.dy = (p.y - f.y) / l; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else { f.st = 'rest'; f.t = F.rest; } } return true; }
    return false; },
  stamp(c) { const { s, f, F, d, ev, ok, toward } = c, arms = (turn, t) => { for (let i = 0; i < 4; i++) F.at.forEach((r, k) => { const a = turn + i * Math.PI / 2; P.blast(s, ok, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, F.r, t + k * .06, 'spark', { n: 2 }); }); };
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind + .75; f.dx = f.dy = 0; const a = c.rand(s) < .5 ? 0 : Math.PI / 4; arms(a, F.wind); arms(a + Math.PI / 4, F.wind + .75); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 2) toward(1); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); f.st = 'rest'; f.t = F.rest; } return true; } return false; },
};

// ---------- gear
export function blow(s, p, pid, f, ev, L) {
  const n = S.held(s, p, 'sword'), B = R.SWORDS[n], A = S.worn(s, 'sword', p) ? null : B.arc, extra = (o, dmg) => L.cut(s, p, pid, [o], ev, false, 1, { tier: n, dmg, pet: true }), alive = () => s.foes.includes(f) && f.hp > 0, was = p.fought ?? -99, K = R.SETS.stormglass; p.fought = s.time;
  if (S.powers(s, p).includes('stormglass') && s.time - was > K.wait && s.time - (p.sore ?? -99) > K.wait && alive()) { ev.push({ e: 'thunder', x: f.x, y: f.y, soft: true }); extra(f, B.dmg * K.times); }
  const E = R.KEEPSAKES.stormeye; if (S.wears(s, p, 'keep') === 'stormeye' && p.hits % E.every === 0 && alive()) { ev.push({ e: 'thunder', x: f.x, y: f.y, soft: true }); extra(f, B.dmg * E.times); }
  if (!A || p.hits % A.every) return; const l = s.foes.filter(o => o !== f && !S.hidden(o) && o.hp > 0 && Math.hypot(o.x - f.x, o.y - f.y) < A.far).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y)).slice(0, A.n); if (!l.length && alive()) l.push(f);
  for (const o of l) { ev.push(o === f ? { e: 'zap', x: p.x, y: p.y - .4, tx: o.x, ty: o.y - .4 } : { e: 'zap', x: f.x, y: f.y - .4, tx: o.x, ty: o.y - .4 }); extra(o, B.dmg * A.part); }
}

import * as Ac from './acts.js';
// ---------- Stormcrown. Its own lightning is the only thing that brings it down, and it lands where you stood when the crown stopped glowing.
export const boss = { stormcrown(s, f, B, here, near, dt, ev, ok, L) {
  const A = R.ISLANDS[f.isle], p = near?.[1], d = near?.[0] ?? 99, O = B.own, calm = () => { f.st = 'walk'; f.t = f.mad ? B.madcalm : B.calm; };
  if (f.st === 'wake') { f.turn = 0; f.slams = 0; f.due = null; f.wind = null; f.spec = undefined; if (f.t <= 0) calm(); return; }
  if (f.due && (f.due.t -= dt) <= 0) { const b = f.due; f.due = null; ev.push({ e: 'thunder', x: b.x, y: b.y }); if (f.st !== 'open' && Math.hypot(b.x - f.x, b.y - f.y) < O.near) { P.clear(s, f.kind); P.clear(s, 'spark'); ev.push({ e: 'crack', x: f.x, y: f.y }); f.st = 'open'; f.t = B.open; return; } }
  if (f.st === 'open') { if (f.t <= 0) { ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); f.turn = 1; calm(); } return; }
  if (f.st === 'walk') { if (!p) return; P.stalk(f, p, d, 1.9, R.FOES[f.kind].speed * (f.mad ? 1.35 : 1), dt, ok); if (f.t > 0) return; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind });
    const n = f.turn++ % 3; if (n === 0) { f.st = 'call'; f.t = O.aim * (f.mad ? .8 : 1); return; }
    if (n === 1) { const G = B.arms, a = L.rand(s) < .5 ? 0 : Math.PI / 4, laps = f.mad ? 3 : 2, late = 1 + Math.floor(L.rand(s) * (f.mad ? 2 : 1.99)), when = [0]; for (let k = 1; k < laps; k++) when.push(when[k - 1] + G.gap[k === late ? 1 : 0]); for (let k = 0; k < laps; k++) for (let i = 0; i < 4; i++) G.at.forEach((r, j) => { const w = a + k * Math.PI / 4 + i * Math.PI / 2; P.blast(s, ok, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r, G.r, G.secs + when[k] + j * .05, 'spark', { n: 1 }); }); f.st = 'cast'; f.t = G.secs + when.at(-1) + .2; return; }
    const l = f.mad ? ['eye', 'wind', 'sheet'] : f.hp < f.max * .75 ? ['sheet', 'wind'] : ['wind']; f.wind = null; return P.start(s, f, l[(f.spec = (f.spec ?? -1) + 1) % l.length], L); }
  if (f.st === 'more' && f.move === 'wind') return Ac.wind(s, f, here, A, ok, dt, ev, L, calm);
  // A wall of sparks from one side to the other. The way through moves a little with every row.
  if (f.st === 'more' && f.move === 'sheet') { const Q = B.sheet; return P.more(f, k => { if (k >= Q.n) return k === Q.n && Q.secs; const v = f.way * (k - (Q.n - 1) / 2) * Q.gap, up = f.a < 3.14; f.hole = Math.max(-3.2, Math.min(3.2, k ? f.hole + (L.rand(s) - .5) * 2 * Q.drift : (L.rand(s) - .5) * 5)); for (let i = -5; i <= 5; i++) { const u = i * Q.gap; if (Math.abs(u - f.hole) > Q.hole) P.blast(s, ok, A.cx + .5 + (up ? u : v), A.cy + .5 + (up ? v : u), Q.r, Q.secs, 'spark', { n: 3 }); } return k % Q.gust === Q.gust - 1 ? Q.hold : Q.every; }, calm); }
  // Only the ground right beside it is safe. Then it stamps, so do not stay.
  if (f.st === 'more') { const Q = B.eye; return P.more(f, k => { if (k) return false; const t = Math.max(Q.secs, .5 + (Math.max(0, ...here.map(([, q]) => Math.hypot(q.x - f.x, q.y - f.y))) - Q.near + Q.r) / Q.pace); for (let y = -7; y <= 7; y += Q.gap) for (let x = -7; x <= 7; x += Q.gap) { const u = A.cx + .5 + x, v = A.cy + .5 + y; if (Math.hypot(u - f.x, v - f.y) > Q.near + Q.r) P.blast(s, ok, u, v, Q.r, t, 'spark', { n: 3 }); } return t + .05; }, () => { f.st = 'slam'; L.winds(f, B.warn); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); }); }
  if (f.st === 'slam') { if (f.t <= 0) { P.slam(s, f, here, B.ring, ev, L); calm(); } return; }
  if (f.st === 'call') { if (f.t > 0) return; if (!p) return calm(); f.due = { x: p.x, y: p.y, t: O.secs * (f.mad ? .9 : 1) }; P.blast(s, ok, p.x, p.y, O.r, f.due.t, 'bolt', { n: 3 }); if (f.mad) { const a = L.rand(s) * 6.283; for (const w of [0, 2.1, 4.2]) P.blast(s, ok, p.x + Math.cos(a + w) * 2.7, p.y + Math.sin(a + w) * 2.7, .8, f.due.t + .25, 'spark', { n: 1 }); } f.st = 'cast'; f.t = f.due.t + .1; return; }
  // Small bolts that follow you across the ground.
  if (f.t <= 0) calm();
} };
