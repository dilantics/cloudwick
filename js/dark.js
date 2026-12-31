// The Dark Sun's rules: ground that needs light, creatures of ash, the last fight, and what comes after it. Numbers are in far5.js.
import * as R from './rules.js'; import * as S from './sim.js'; import * as V from './moves.js'; import * as P from './places.js'; import { GRIP } from './farlife.js';
const { W } = R, C = R.ISLANDS.dark, Q = R.FAR.dark, key = (x, y) => y * W + x, on = (x, y) => S.MAP.land[key(x, y)]?.isle === 'dark';
// How long a lamp burns here before somebody has to come by. The one thing food can soften.
export const lampLast = (s, p) => Q.secs * (Object.values(s.players).some(q => S.dining(s, q, 'glow')) ? 1 + GRIP : 1);

// ---------- the ground. s.dark = { till: { lamp: the time it goes out }, still: seconds spent beside the sun }.
let base = null; const disc = (to, x, y, r) => { for (let b = Math.floor(y - r); b <= y + r; b++) for (let a = Math.floor(x - r); a <= x + r; a++) if (Math.hypot(a - x, b - y) <= r && on(a, b)) to.add(key(a, b)); };
const firm = () => { if (!base) { base = new Set(); for (let b = -Q.patch; b <= Q.patch; b++) for (let a = -Q.patch; a <= Q.patch; a++) base.add(key(C.cx + a, C.cy + b)); for (const [x, y, r] of Q.solid) disc(base, C.cx + x, C.cy + y, r); } return base; };
// A lamp set on your own ground beside the island holds its shore too, so you can come in from any side.
const by = m => Math.abs(m.x - C.cx) < C.rx + 6 && Math.abs(m.y - C.cy) < C.ry + 6;
// Every tile that holds without a lamp, as a set of y * R.W + x.
export const ring = () => firm();
export const lampsOn = s => Object.values(s.machines || {}).filter(m => Q.lamps[m.kind] && by(m));
export const burning = (s, m) => m.kind === 'bulb' && m.lit || (s.dark?.till?.[m.id] ?? s.time + 1) > s.time;
const kept = new WeakMap(), mine = p => S.isleAt(Math.floor(p.x), Math.floor(p.y)) === 'dark';
// The tiles that hold right now. Worked out again only when a lamp, a machine or somebody with a light of their own has changed.
function solid(s) {
  const now = kept.get(s); if (now && now.at === s.time) return now.set; const all = Object.values(s.machines || {}).filter(by), own = Object.values(s.players || {}).filter(p => mine(p) && S.powers(s, p).includes('sunmetal')).map(p => [Math.floor(p.x), Math.floor(p.y)]), sign = all.map(m => m.id + (Q.lamps[m.kind] ? burning(s, m) ? '+' : '-' : '')).join() + own;
  if (now && now.sign === sign) { now.at = s.time; return now.set; } const set = new Set(firm()); for (const m of all) { if (on(m.x, m.y)) set.add(key(m.x, m.y)); if (Q.lamps[m.kind]) disc(set, m.x, m.y, burning(s, m) ? Q.lamps[m.kind] : Q.out); } for (const [x, y] of own) disc(set, x, y, R.SETS.sunmetal.hold); if (s.machines && s.players) kept.set(s, { at: s.time, sign, set }); return set;
}
export const holds = (s, k) => s.stats?.sunAt > 0 || reading.has(s) || solid(s).has(k);
export const gone = (s, k, isle) => isle === 'dark' && !holds(s, k);
export const noBuild = (s, x, y) => on(x, y) && !holds(s, key(x, y)) && 'Nothing holds in the dark. Set a lamp at the edge of the light';
export const noGround = noBuild;
export const dull = (s, k, n) => n.k === 'sunore' && !holds(s, k) && 'It is out in the dark. Bring a lamp closer';
const seen = new WeakMap(), quiet = new WeakMap();
export function step(s, dt, ev, away, L) {
  if (!s.found.dark) return; const D = s.dark ||= { till: {}, still: 0 }, ps = Object.values(s.players).filter(p => !p.ride);
  // Hold still a moment and lamps that went out nearby catch again. It reaches from any lamp to the next, so nobody is ever cut off.
  for (const p of ps) quiet.set(p, Math.hypot(p.dx || 0, p.dy || 0) < .1 ? (quiet.get(p) || 0) + dt : 0);
  for (const m of lampsOn(s)) { const t = D.till[m.id], by = ps.some(p => Math.hypot(p.x - m.x - .5, p.y - m.y - .5) < (t <= s.time && (quiet.get(p) || 0) >= Q.calm ? Q.reach : Q.near)), full = s.time + lampLast(s, ps[0]); if (t === undefined) D.till[m.id] = full; else if (by && t < full - 5) { D.till[m.id] = full; if (t <= s.time) ev.push({ e: 'kindled', x: m.x + .5, y: m.y }); } else if (t <= s.time && t > s.time - dt * 1.5) ev.push({ e: 'guttered', x: m.x + .5, y: m.y }); }
  for (const id in D.till) if (!s.machines[id]) delete D.till[id];
  // Ground that came or went since last time, and anybody left standing where it was.
  const now = s.stats.sunAt > 0 ? null : solid(s), was = seen.get(s); if (was !== undefined && was !== now) { const tell = k => ev.push({ e: 'ground', x: k % W, y: k / W | 0 }); if (!now) { for (let k = 0; k < S.MAP.land.length; k++) if (S.MAP.land[k]?.isle === 'dark') tell(k); } else { for (const k of now) if (!was?.has(k)) tell(k); if (was) for (const k of was) if (!now.has(k)) tell(k); } } seen.set(s, now);
  if (now) for (const pid in s.players) { const p = s.players[pid]; if (p.ride || !mine(p) || holds(s, key(Math.floor(p.x), Math.floor(p.y)))) continue; let b = null, bd = 1e9; for (const k of now) { const l = Math.hypot(k % W + .5 - p.x, (k / W | 0) + .5 - p.y); if (l < bd && !s.nodes[k]?.k) { bd = l; b = k; } } if (b !== null) { p.x = b % W + .5; p.y = (b / W | 0) + .5; ev.push({ e: 'slipped', x: p.x, y: p.y, pid }); } }
  // A light of your own burns what comes close.
  const K = R.SETS.sunmetal; if (L.cut && Math.floor(s.time) !== Math.floor(s.time - dt)) for (const pid in s.players) { const p = s.players[pid]; if (p.ride || !S.powers(s, p).includes('sunmetal')) continue; const tier = S.held(s, p, 'sword'), l = s.foes.filter(f => !S.hidden(f) && !R.FOES[f.kind].still && f.st !== 'sleep' && R.FOES[f.kind].blade <= tier && Math.hypot(f.x - p.x, f.y - p.y) < K.near + (R.FOES[f.kind].size || 0)); if (l.length) L.cut(s, p, pid, l, ev, false, 1, { tier, dmg: R.SWORDS[tier].dmg * K.part, pet: true }); }
  // After the last fight: stay with it.
  if (s.beaten.darksun && !(s.stats.sunAt > 0)) { const [x, y] = hearth(), by = ps.filter(p => Math.hypot(p.x - x, p.y - y) < Q.by); D.still = by.some(p => Math.hypot(p.dx, p.dy) < .1) ? (D.still || 0) + dt : Math.max(0, (D.still || 0) - dt); if (D.still >= Q.still) { D.still = 0; s.foes = s.foes.filter(f => f.isle !== 'dsun'); s.blasts = []; for (const p of Object.values(s.players)) p.safe = Q.safe; S.lightSun(s, ev); } }
}
export const hearth = () => { const I = R.ISLANDS.dsun; return [I.cx + .5, I.cy + .5]; };
export const goal = s => s.beaten.darksun && !(s.stats.sunAt > 0) ? { text: R.STEPS.find(q => q.final).stay, at: hearth().map(Math.floor) } : null;
// While a world is being read, everything counts as ground, so floors in the dark are not thrown away. keep runs once before and once after.
const reading = new WeakSet();
export function keep(s, o, num) { if (reading.has(s)) { reading.delete(s); kept.delete(s); } else reading.add(s); const w = o.dark; if (!w || typeof w !== 'object') return; const till = {}; for (const k in w.till || {}) if (s.machines[k]) till[k] = num(w.till[k], 0, s.time + Q.secs * 2); s.dark = { till, still: 0 }; }

// ---------- creatures
export const TRICKS = {
  embers(c) { const { s, f, F, p, d, ev, ok, toward } = c;
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind + .35; f.dx = f.dy = 0; const a = c.rand(s) * 6.283; for (let i = 1; i < F.n; i++) { const w = a + i / F.n * 6.283; P.blast(s, ok, p.x + Math.cos(w) * F.at, p.y + Math.sin(w) * F.at, F.r, F.wind * .75 + i * .02, 'ember', { n: 1 }); } P.blast(s, ok, p.x, p.y, 1.25, F.wind + .35, 'ember', { n: F.dmg }); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 3.5) toward(1); else P.back(c, 2.4); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { f.st = 'rest'; f.t = F.rest; } return true; } return false; },
  drink(c) { const { s, f, F, ps, d, ev, ok, toward, harm } = c;
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind; f.tug = 0; f.dx = f.dy = 0; P.blast(s, ok, f.x, f.y, F.r, F.wind, 'drink', { n: F.dmg }); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 1.5) toward(1); return true; }
    if (f.st === 'wind') { if ((f.tug = (f.tug || 0) - c.dt) <= 0) { f.tug = .3; for (const [, q] of ps) { const l = Math.hypot(q.x - f.x, q.y - f.y); if (l < F.far && l > .8 && !(q.dash > 0) && !(q.safe > 0)) S.shove(q, f.x - q.x, f.y - q.y, F.pull); } } if (f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); f.st = 'rest'; f.t = F.rest; } return true; } return false; },
};

// ---------- gear
export function blow(s, p, pid, f, ev, L) { const n = S.held(s, p, 'sword'), B = R.SWORDS[n], miss = S.heartsOf(s, p) - p.hp; if (!B.brave || miss < 1 || S.worn(s, 'sword', p) || !s.foes.includes(f) || f.hp <= 0) return; L.cut(s, p, pid, [f], ev, false, 1, { tier: n, dmg: B.dmg * B.brave * miss, pet: true }); }
export function spared(s, p, pid, n, ev) { if (n < p.hp || s.time < p.coalAt || S.wears(s, p, 'keep') !== 'coldcoal') return n; p.coalAt = s.time + R.KEEPSAKES.coldcoal.every; ev.push({ e: 'coal', x: p.x, y: p.y, pid }); if (p.hp > 1) return p.hp - 1; p.safe = 1.5; return 0; }

// ---------- the last fight. It never moves. It has no fire of its own left, so you lend it yours, four times over.
export const bowl = i => { const [x, y] = hearth(), [a, b] = R.BOSSES.darksun.bowls[i]; return [x + a, y + b]; };
export const boss = { darksun(s, f, B, here, near, dt, ev, ok, L) {
  const A = R.ISLANDS[f.isle], p = near?.[1], part = f.again ? 2 : f.hp > f.max * 2 / 3 ? 0 : f.hp > f.max / 3 ? 1 : 2, calm = () => { f.st = 'walk'; f.t = part > 1 ? B.madcalm : B.calm; }; [f.x, f.y] = hearth();
  if (f.st === 'wake') { f.fire = [0, 0, 0, 0]; f.hold = [0, 0, 0, 0]; f.turn = 0; if (f.t <= 0) calm(); return; }
  if (f.st === 'open') { if (f.t <= 0) { f.fire = [0, 0, 0, 0]; ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); f.turn = 0; calm(); } return; }
  f.fire.forEach((t, i) => { const [x, y] = bowl(i); if (t > 0) { if ((f.fire[i] = t - dt) <= 0) ev.push({ e: 'guttered', x, y }); return; } f.hold[i] = here.some(([, q]) => Math.hypot(q.x - x, q.y - y) < B.light.near) ? f.hold[i] + dt : Math.max(0, f.hold[i] - dt); if (f.hold[i] >= B.light.secs) { f.hold[i] = 0; f.fire[i] = B.burn[part]; ev.push({ e: 'kindled', x, y }); } });
  if (f.fire.every(t => t > 0)) { f.st = 'open'; f.t = B.open; for (const l of ['ember', 'ashfall', f.kind]) P.clear(s, l); ev.push({ e: 'crack', x: f.x, y: f.y }, { e: 'warmed', x: f.x, y: f.y }); return; }
  if (f.st === 'walk') { if (f.t > 0 || !p) return; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); const n = f.turn++ % (part ? 3 : 2);
    if (n === 0) { const G = B.flare, m = G.arms[part], a = L.rand(s) * 6.283, way = L.rand(s) < .5 ? 1 : -1; for (let k = 0; k < G.laps; k++) for (let i = 0; i < m; i++) for (const r of G.at) { const w = a + i / m * 6.283 + way * k * G.turn; P.blast(s, ok, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r, G.r, G.secs + k * G.next + r * .02, 'ember', { n: 1 }); } f.st = 'cast'; f.t = G.secs + (G.laps - 1) * G.next + .2; return; }
    if (n === 1) { f.st = 'ash'; f.left = B.ash.n[part]; f.t = .2; return; }
    f.st = 'dim'; f.w = f.t = B.dim.secs[part]; return; }
  // Everything goes out except the bowls that burn. Beside one of those nothing happens to you.
  if (f.st === 'dim') { if (f.t > 0) return; ev.push({ e: 'gasp', x: f.x, y: f.y }); for (const [id, q] of here) if (!f.fire.some((t, i) => t > 0 && Math.hypot(q.x - bowl(i)[0], q.y - bowl(i)[1]) < B.dim.r)) L.harm(s, q, id, B.dim.n, ev); f.st = 'cast'; f.t = .6; return; }
  if (f.st === 'ash') { if (f.t > 0 || !p) return; if (f.left-- <= 0) return calm(); P.blast(s, ok, p.x, p.y, B.ash.r, B.ash.secs * (part > 1 ? .88 : 1), 'ashfall', { n: 1 }); f.t = B.ash.gap; return; }
  if (f.t <= 0) calm();
} };
