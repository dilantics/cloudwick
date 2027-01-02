// The Sunken Fleet's rules: wrecks that come up and go down, creatures with anchors and bells, and Old Keelback. Numbers are in far2.js.
import * as R from './rules.js'; import * as S from './sim.js'; import * as V from './moves.js'; import * as P from './places.js'; import { GRIP } from './farlife.js';
const { W } = R, key = (x, y) => y * W + x, Q = R.FAR.wrecks, C = R.ISLANDS.wrecks;

// ---------- the wrecks. s.wrecks = { up: the ones afloat, down: { wreck: seconds left }, cd: until the next one is up, was: the one that went last }.
export const middle = i => [C.cx + Q.at[i][0] + .5, C.cy + Q.at[i][1]];
export const wreckAt = k => { const x = k % W - C.cx, y = (k / W | 0) - C.cy; return Q.at.findIndex(([a, b]) => x >= a - 2 && x <= a + 2 && y >= b - 2 && y <= b + 1); };
let list = null; const plates = i => (list ||= Q.at.map((_, i) => Object.keys(S.MAP.nodes).filter(k => S.MAP.nodes[k] === 'pearlore' && wreckAt(+k) === i).map(Number)))[i];
const FIRST = [0, 3, 5]; export const afloat = s => s.wrecks?.up || FIRST;
export const gone = (s, k, isle) => isle === 'wrecks' && !afloat(s).includes(wreckAt(k));
const ground = (i, ev, up) => { const [a, b] = Q.at[i]; for (let y = -2; y < 2; y++) for (let x = -2; x < 3; x++) ev.push({ e: 'ground', x: C.cx + a + x, y: C.cy + b + y }); ev.push({ e: up ? 'rose' : 'sank', x: C.cx + a + .5, y: C.cy + b }); };
const near = (s, i) => { const [x, y] = middle(i); return Object.values(s.players).some(p => Math.hypot(p.x - x, p.y - y) < Q.clear); };
export function step(s, dt, ev, away, L) {
  if (!s.found.fleet) return; const w = s.wrecks ||= { up: [...FIRST], down: {}, cd: Q.rise };
  // Plates of a wreck that is not up are out of reach until it is.
  for (let i = 0; i < Q.at.length; i++) if (!w.up.includes(i)) for (const k of plates(i)) if (!(s.nodes[k]?.t > 0)) s.nodes[k] = { k: 'pearlore', nat: 1, hp: 0, t: 999 };
  for (const i of [...w.up]) { if (plates(i).some(k => !(s.nodes[k]?.t > 0))) { delete w.down[i]; continue; } w.down[i] = (w.down[i] ?? Q.down) - dt; if (w.down[i] > 0 || near(s, i)) continue; delete w.down[i]; w.up.splice(w.up.indexOf(i), 1); w.was = i; ground(i, ev, false); }
  if (w.up.length >= Q.up) { w.cd = Q.rise; return; } if ((w.cd = Math.min(w.cd ?? Q.rise, Q.rise) - dt * (s.gifts.seeds ? 1.5 : 1) * R.freed(s, 'pearlore')) > 0) return;
  const l = Q.at.map((_, i) => i).filter(i => !w.up.includes(i) && i !== w.was && !near(s, i)); if (!l.length) return; const i = l[Math.floor(L.rand(s) * l.length)]; w.up.push(i); w.cd = Q.rise; for (const k of plates(i)) s.nodes[k] = { k: 'pearlore', nat: 1, hp: R.NODES.pearlore.hp, t: 0 }; ground(i, ev, true);
}
// A tool that hurries what grows hurries the next wreck too.
export function broke(s, k, n) { if (n.k === 'pearlore') n.t = 999; }
export const noBuild = (s, x, y) => S.isleAt(x, y) === 'wrecks' && 'Wrecks come up here. Build around this spot';
export function keep(s, o, num) {
  const w = o.wrecks; if (w && Array.isArray(w.up)) { const up = [...new Set(w.up.filter(i => Number.isInteger(i) && i >= 0 && i < Q.at.length))].slice(0, Q.up); s.wrecks = { up, down: {}, cd: num(w.cd, 0, Q.rise), ...(Number.isInteger(w.was) ? { was: w.was } : {}) }; }
}

// ---------- creatures
export const TRICKS = {
  // Marks a spot, throws its anchor there, and follows it.
  anchor(c) { const { s, f, F, ps, p, d, pid, ev, ok, toward, harm } = c;
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind; f.tx = p.x; f.ty = p.y; f.dx = f.dy = 0; P.blast(s, ok, p.x, p.y, F.r, F.wind, 'anchor', { n: 1, by: f.id, x0: f.x, y0: f.y }); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 3.2) toward(1); else P.back(c, 2.2); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { f.st = 'yank'; f.t = .9; f.hit = []; } return true; }
    if (f.st === 'yank') { const l = Math.hypot(f.tx - f.x, f.ty - f.y) || 1, v = Math.min(l, F.yank * c.dt), x = f.x + (f.tx - f.x) / l * v, y = f.y + (f.ty - f.y) / l * v, on = ok(x, y); if (on) { f.x = x; f.y = y; }
      for (const [id, q] of ps) if (!f.hit.includes(id) && Math.hypot(q.x - f.x, q.y - f.y) < .85) { f.hit.push(id); if (!(q.safe > 0)) q.snag = s.time + F.snag; harm(s, q, id, 1, ev); }
      if (l < .3 || !on || f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); f.st = 'rest'; f.t = F.rest; } return true; }
    return false; },
  // Two rings go out from where it hangs. Right beside it nothing lands.
  bell(c) { const { s, f, F, d, ev, ok, toward } = c;
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind; f.dx = f.dy = 0; F.rings.forEach(([r, n], k) => { for (let i = 0; i < n; i++) { const a = (i + k * .5) / n * 6.283; P.blast(s, ok, f.x + Math.cos(a) * r, f.y + Math.sin(a) * r, F.r, F.wind + k * .35, 'ripple'); } }); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 3.5) toward(1); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); f.st = 'rest'; f.t = F.rest; } return true; } return false; },
};
// Dragged by an anchor: slow for a moment. This is what slows people here, and the one thing food can soften.
export const snagged = (s, p) => p.snag > s.time ? R.FAR.snag + (S.dining(s, p, 'grip') ? (1 - R.FAR.snag) * GRIP : 0) : 1;
export const pace = (s, p) => snagged(s, p) * (S.wears(s, p, 'keep') === 'compass' && s.tiles[key(Math.floor(p.x), Math.floor(p.y))] ? R.KEEPSAKES.compass.times : 1);

// ---------- gear
export function spared(s, p, pid, n, ev) { if (s.time < p.shellAt || !S.powers(s, p).includes('pearlsteel')) return n; p.shellAt = s.time + R.SETS.pearlsteel.every; p.safe = .8; ev.push({ e: 'parry', perfect: true, pid, x: p.x, y: p.y }); return 0; }
export function blow(s, p, pid, f, ev, L) {
  const n = S.held(s, p, 'sword'), B = R.SWORDS[n], w = B.wave; if (!w || S.worn(s, 'sword', p) || p.hits % w.every) return; const l = Math.hypot(f.x - p.x, f.y - p.y) || 1, dx = (f.x - p.x) / l, dy = (f.y - p.y) / l; ev.push({ e: 'wave', x: p.x, y: p.y, dx, dy, long: w.long });
  const struck = s.foes.filter(o => { const u = (o.x - p.x) * dx + (o.y - p.y) * dy, v = Math.abs((o.x - p.x) * dy - (o.y - p.y) * dx); return u > 0 && u < w.long && v < w.wide + (R.FOES[o.kind].size || 0) && !S.hidden(o); }); if (struck.length) L.cut(s, p, pid, struck, ev, false, 1, { tier: n, dmg: B.dmg * w.part, pet: true });
}

import * as Ac from './acts.js';
// ---------- Old Keelback. It fires at you in volleys, and the last shot of each one lies there burning. Struck, it flies back and cracks the hull.
export const boss = { keelback(s, f, B, here, near, dt, ev, ok, L) {
  const A = R.ISLANDS[f.isle], p = near?.[1], d = near?.[0] ?? 99, calm = () => { f.st = 'walk'; f.t = f.mad ? B.madcalm : B.calm; }, T = B.shot;
  if (f.st === 'wake') { f.duds = []; f.cracks = 0; f.volley = 0; f.slams = 0; f.spec = undefined; if (f.t <= 0) calm(); return; }
  for (const o of [...f.duds]) { const b = s.foes.find(q => q.id === o.id);
    if (!b || b.hp <= 0) { f.duds.splice(f.duds.indexOf(o), 1); f.hurt = .18; ev.push({ e: 'sentback', x: o.x, y: o.y, tx: f.x, ty: f.y - 1 }, { e: 'crack', x: f.x, y: f.y }); if (f.st !== 'open' && ++f.cracks >= B.need + (f.mad ? 1 : 0)) { f.cracks = 0; f.st = 'open'; f.t = B.open; f.fire = 0; for (const l of ['ball', 'barrel', 'haul', f.kind]) P.clear(s, l); for (const q of f.duds) { const z = s.foes.find(w => w.id === q.id); if (z) z.hp = 0; } f.duds = []; s.foes = s.foes.filter(q => q.hp > 0); return; } }
    else if (b.t <= dt * 2 + .02) { f.duds.splice(f.duds.indexOf(o), 1); b.hp = 0; s.foes = s.foes.filter(q => q !== b); P.blast(s, ok, o.x, o.y, B.dud.r, .05, 'ball', { n: 2 }); } }
  if (f.st === 'open') { if (f.t <= 0) { ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); calm(); } return; }
  if (f.st === 'walk') { if (!p) return; P.stalk(f, p, d, 3, R.FOES[f.kind].speed * (f.mad ? 1.4 : 1), dt, ok); if (f.t > 0) return; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind });
    if (d < B.ring && f.slams < 1) { f.slams++; f.st = 'slam'; L.winds(f, B.warn); return; } f.slams = 0; f.volley++;
    if ((f.again || f.hp < f.max * .75) && f.volley % 2 === 0) { const l = f.mad ? ['side', 'haul', 'roll'] : ['haul', 'roll'], m = l[(f.spec = (f.spec || 0) + 1) % l.length]; return P.start(s, f, m, L); }
    f.st = 'fire'; f.fire = f.mad ? T.mad : T.n; f.t = .5; return; }
  // The anchor goes round. Walk through behind it, or keep ahead of it.
  if (f.st === 'more' && f.move === 'haul') { const Q = B.haul; return P.more(f, k => { if (k >= Q.n) return k === Q.n && Q.secs; for (let i = 0; i < (f.mad ? 2 : 1); i++) { const w = f.a + f.way * k * Q.turn + i * Math.PI; for (const r of Q.at) P.blast(s, ok, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r, Q.r, Q.secs, 'haul', { n: 2, w, way: f.way, arm: i }); } return Q.every; }, calm); }
  if (f.st === 'more' && f.move === 'roll') { if (f.t > 0) return; const t = Ac.roll(s, f, ok, L); if (t) f.t = t; else calm(); return; }
  // Every gun at one half of the deck, then at the other.
  if (f.st === 'more') { const Q = B.side, n = f.mad ? 3 : 2; return P.more(f, k => { if (k >= n) return false; const t = k ? Q.then : Q.secs; const w = k % 2 ? -f.way : f.way; for (let x = Q.gap * .55; x < 8; x += Q.gap) for (let y = -7; y <= 7; y += Q.gap) P.blast(s, ok, A.cx + .5 + w * x, A.cy + .5 + y, Q.r, t, 'ball', { n: 2 }); ev.push({ e: 'spit', x: f.x, y: f.y }); return t + .05; }, calm); }
  if (f.st === 'fire') { if (f.t > 0 || !p) return;
    if (f.fire-- > 1) { P.blast(s, ok, p.x, p.y, T.r, T.secs * (f.mad ? R.RAGE : 1), 'ball', { x0: f.x, y0: f.y }); ev.push({ e: 'spit', x: f.x, y: f.y }); f.t = f.fire === 2 && (f.mad || L.rand(s) < .5) ? T.hold : T.gap; if (f.fire === 1) ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); return; }
    for (let i = 0; i < 16; i++) { const a = L.rand(s) * 6.283, r = B.dud.from + L.rand(s) * (B.dud.to - B.dud.from), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!ok(x, y) || Math.hypot(x - f.x, y - f.y) < 1.8) continue; const o = P.small(s, f.isle, 'dud', x, y, R.FOES.dud.hatch); f.duds.push({ id: o.id, x, y }); ev.push({ e: 'laid', kind: 'dud', x, y }); if (f.mad && f.duds.length < 2) continue; break; }
    f.st = 'cast'; f.t = f.mad ? .8 : 1.2; return; }
  if (f.st === 'slam') { if (f.t <= 0) { P.slam(s, f, here, B.ring, ev, L); calm(); } return; }
  if (f.t <= 0) calm();
} };
