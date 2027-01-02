// The Greenwild's rules: vines that grow, thickets that spread, gold roots that wander, and the Greenkeeper. Numbers are in far.js.
import * as R from './rules.js'; import * as S from './sim.js'; import * as V from './moves.js';
const { W, H, GREEN, CREEP } = R, key = (x, y) => y * W + x, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// ---------- vines. One seed, and a whole row of tiles away from the land it was set against.
export function vine(s, x, y, p, ev) {
  const T = R.TILES.vine, long = T.grow, vx = x + .5 - p.x, vy = y + .5 - p.y;
  const way = D4.filter(([a, b]) => S.tileAt(s, x - a, y - b)).sort((a, b) => b[0] * vx + b[1] * vy - a[0] * vx - a[1] * vy)[0]; if (!way) return 1;
  let n = 1; for (; n < long; n++) { const a = x + way[0] * n, b = y + way[1] * n; if (a < 1 || b < 3 || a >= W - 1 || b >= H - 2 || S.tileAt(s, a, b) || S.lakeAt(s, a, b) || !S.lit(s, a, b)) break; s.tiles[key(a, b)] = 'vine'; ev.push({ e: 'tile', x: a, y: b, kind: 'vine', run: n }); } return n;
}

// ---------- thickets. They come up on bare ground of the Greenwild and on stone laid close to it. Floors and machines keep them away.
const I = R.ISLANDS.greenwild, NEAR = (() => { const l = []; for (let y = I.cy - 14; y <= I.cy + 14; y++) for (let x = I.cx - 16; x <= I.cx + 16; x++) { let d = 99; for (let b = -GREEN.spill; b <= GREEN.spill; b++) for (let a = -GREEN.spill; a <= GREEN.spill; a++) if (S.isleAt(x + a, y + b) === 'greenwild') d = Math.min(d, Math.hypot(a, b)); if (d <= GREEN.spill) l.push([x, y]); } return l; });
let ground = null; const spots = () => ground ||= NEAR();
export const thickets = s => { let n = 0; for (const [x, y] of spots()) if (s.nodes[key(x, y)]?.k === 'thicket') n++; return n; };
function bare(s, x, y) {
  const k = key(x, y); if (S.hole(s, k) || s.nodes[k] || s.floors[k] || s.beds[k] || s.tubes?.[k] || s.vlines?.[k] || s.wires?.[k] || !(S.isleAt(x, y) === 'greenwild' || s.tiles[k] === 'rock')) return false; const by = ([a, b], d) => Math.hypot(a - x, b - y) < d;
  if (by(S.SPOTS.clover, 1.6) || by(S.SHRINE_AT.greenwild, 1.8)) return false; for (const m of Object.values(s.machines)) if (by([m.x, m.y], 1.6)) return false; return !Object.values(s.players).some(p => by([p.x - .5, p.y - .5], 1.7));
}
export function spread(s, dt, ev, rand) {
  if (!s.found.greenwild || !Object.values(s.players).some(p => Math.hypot(p.x - I.cx, p.y - I.cy) < GREEN.near)) return; const put = () => { for (let i = 0; i < 14; i++) { const [x, y] = spots()[Math.floor(rand(s) * spots().length)]; if (!bare(s, x, y)) continue; s.nodes[key(x, y)] = { k: 'thicket', hp: R.NODES.thicket.hp, t: 0 }; ev.push({ e: 'grow', x, y, kind: 'thicket' }); return true; } };
  if (!s.greened) { s.greened = 1; for (let i = 0; i < GREEN.first; i++) put(); } if ((s.greenT = (s.greenT ?? GREEN.every) - dt) > 0) return; s.greenT = GREEN.every; if (thickets(s) < GREEN.most) put();
}
// Pushing through one is slow, unless Clover has shown you how.
export const tangle = (s, p) => { const n = s.nodes[key(Math.floor(p.x), Math.floor(p.y))]; return n?.k === 'thicket' && n.t <= 0 ? .55 : 1; };

// ---------- gold roots. A few stand up, the rest sleep, and breaking one wakes another.
let all = null; const every = () => all ||= Object.keys(S.MAP.nodes).filter(k => S.MAP.nodes[k] === 'leafore').map(Number);
export function creep(s, dt, ev, rand) {
  if (!s.found.gpit) return; const ROOTS = every(), up = ROOTS.filter(k => !(s.nodes[k]?.t > 0)), any = l => l[Math.floor(rand(s) * l.length)];
  while (up.length > CREEP.awake) { const k = any(up); up.splice(up.indexOf(k), 1); s.nodes[k] = { k: 'leafore', nat: 1, hp: 0, t: 999 }; }
  if (up.length >= CREEP.awake) { s.creepT = CREEP.soon; return; } if ((s.creepT = Math.min(s.creepT ?? CREEP.soon, CREEP.soon) - dt * (s.gifts.seeds ? 2 : 1) * R.freed(s, 'leafore')) > 0) return; s.creepT = CREEP.soon;
  const l = ROOTS.filter(k => !up.includes(k) && k !== s.rootWas), k = any(l); s.nodes[k] = { k: 'leafore', nat: 1, hp: R.NODES.leafore.hp, t: 0 }; ev.push({ e: 'grow', x: k % W, y: k / W | 0, kind: 'leafore' });
}
// After anything breaks. c: how many of what it holds came out.
const GROWS = new Set(['tree', 'tuft', 'bush', 'cactus', 'reed', 'nightbud', 'thicket']);
export function broke(s, k, n, c, p, L) {
  const quick = p && R.TOOLS[S.held(s, p, 'tool')].quick && !S.worn(s, 'tool', p), kind = n.k, x = k % W + .5, y = (k / W | 0) + .6;
  if (kind === 'thicket') delete s.nodes[k]; else if (kind === 'leafore') { n.t = 999; s.rootWas = k; if (quick) s.creepT = (s.creepT ?? CREEP.soon) * R.TOOLS[S.held(s, p, 'tool')].quick; } else if (quick && !n.gen) n.t *= R.TOOLS[S.held(s, p, 'tool')].quick;
  if (p && GROWS.has(kind) && S.wears(s, p, 'keep') === 'acorn') L.drop(s, R.NODES[kind].drop, c * (R.KEEPSAKES.acorn.times - 1), x, y);
}

// ---------- creatures. What they do instead of coming close and lunging; kinds.js looks them up here.
const line = (s, f, ok, L, a, t) => { for (let i = 0; i < L.n; i++) { const d = (L.from ?? L.gap) + i * L.gap, x = f.x + Math.cos(a) * d, y = f.y + Math.sin(a) * d; if (ok(x, y)) (s.blasts ||= []).push({ x, y, r: L.r, t: t + i * L.step, max: t + i * L.step, rock: true, look: 'thorn' }); } };
const step = ({ f, F, dt, go }, a, v = 1) => go(Math.cos(a) * F.speed * v * dt, Math.sin(a) * F.speed * v * dt);
const clear = ({ f, ok }, a) => ok(f.x + Math.cos(a) * .6, f.y + Math.sin(a) * .6);
const back = (c, near) => { const { f, p, d } = c; if (d > near) return false; const a = Math.atan2(f.y - p.y, f.x - p.x), o = [0, .9, -.9, 1.7, -1.7].find(o => clear(c, a + o)); if (o != null) step(c, a + o); return true; };
export const TRICKS = {
  // Stamps where it stands, and thorns run along the ground towards you.
  briar(c) { const { s, f, F, p, d, ev, ok, toward } = c;
    if (f.st === 'chase') { if (d < F.far && f.t <= 0) { f.st = 'wind'; f.t = F.wind; f.dx = f.dy = 0; line(s, f, ok, F.row, Math.atan2(p.y - f.y, p.x - f.x), F.wind); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (d > 3.4) toward(1); else back(c, 2); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); f.st = 'rest'; f.t = F.rest; } return true; } return false; },
  // Keeps away and plants. What it plants opens.
  sow(c) { const { s, f, F, d, ev, toward } = c; f.sow = (f.sow ?? 1.5) - c.dt;
    if (f.st === 'chase') { if (f.sow <= 0 && s.foes.filter(o => o.isle === f.isle && o.kind === 'pod').length < F.most) { f.st = 'wind'; f.t = F.wind; f.dx = f.dy = 0; f.sow = F.every; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (!back(c, 3.6) && d > 5.5) toward(1); return true; }
    if (f.st === 'wind') { if (f.t <= 0) { pod(s, f, f.x, f.y, ev); f.st = 'rest'; f.t = F.rest; } return true; } return false; },
};
const small = (s, isle, kind, x, y, t) => s.foes.push({ id: s.nextId++, isle, kind, minion: true, x, y, hp: R.FOES[kind].hp, shield: 0, st: 'rest', t, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 });
const pod = (s, f, x, y, ev) => { small(s, f.isle, 'pod', x, y, R.FOES.pod.hatch); ev.push({ e: 'laid', kind: 'pod', x, y }); };

import * as Ac from './acts.js';
// ---------- the Greenkeeper. It stands rooted in the middle of its grove. Four roots feed it, and while one is left nothing gets through.
export const roots = (s, f) => s.foes.filter(o => o.isle === f.isle && o.kind === 'kroot' && o.hp > 0);
export function stepKeeper(s, f, B, here, near, dt, ev, ok, L) {
  const A = R.ISLANDS[f.isle], p = near?.[1], d = near?.[0] ?? 99, plant = () => { for (const [a, b] of B.roots) { small(s, f.isle, 'kroot', A.cx + .5 + a, A.cy + .5 + b, 0); ev.push({ e: 'spawn', x: A.cx + .5 + a, y: A.cy + .5 + b }); } }, calm = () => { f.st = 'walk'; f.t = f.mad ? B.mad : B.calm; };
  if (f.st === 'wake') { if (f.t <= 0) { if (!roots(s, f).length) plant(); f.casts = 0; f.slams = 0; calm(); } return; }
  if (f.st === 'open') { if (f.t <= 0) { plant(); if (f.mad) for (let i = 0; i < B.seeds; i++) { const a = L.rand(s) * 6.283, x = A.cx + .5 + Math.cos(a) * 2.4, y = A.cy + .5 + Math.sin(a) * 3; if (ok(x, y)) pod(s, f, x, y, ev); } ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); calm(); } return; }
  if (!roots(s, f).length) { f.st = 'open'; f.t = B.open; s.blasts = (s.blasts || []).filter(b => b.look !== 'thorn' && b.look !== f.kind); ev.push({ e: 'crack', x: f.x, y: f.y }); return; }
  if (f.st === 'walk') { if (!p || f.t > 0) return; const n = f.casts++, wild = f.again || f.hp < f.max * .8; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind });
    if (d < B.ring && f.slams < 1) { f.slams++; f.st = 'slam'; L.winds(f, B.warn); return; } f.slams = 0; f.st = 'cast';
    if (wild && n % 4 === 3) { f.st = 'more'; f.move = 'grasp'; f.k = 0; f.t = .05; return; }
    const Q = B.line, a = Math.atan2(p.y - f.y, p.x - f.x), t = Q.secs * (f.mad ? R.RAGE : 1); const late = f.mad ? Q.late : 0, mid = L.rand(s) < .5; line(s, f, ok, Q, a, t + (mid ? 0 : late)); if (f.mad) for (const w of [-Q.fan, Q.fan]) line(s, f, ok, Q, a + w, t + (mid ? late : 0)); f.t = t + late; return; }
  if (f.st === 'more') { if (f.t > 0) return; const t = Ac.grasp(s, f, ok, roots(s, f), p); if (t) f.t = t; else calm(); return; }
  if (f.st === 'slam') { if (f.t <= 0) { ev.push({ e: 'slam', x: f.x, y: f.y }); for (const [id, q] of here) if (Math.hypot(q.x - f.x, q.y - f.y) < B.ring) L.harm(s, q, id, R.FOES[f.kind].dmg, ev); calm(); } return; }
  if (f.t <= 0) calm();
}
// The leafgold set: standing still, hearts come back even with creatures about. Returns how many times as fast.
export const rooted = (s, p, foes) => p.since != null && S.powers(s, p).includes('leafgold') ? (foes ? 1 : R.SETS.leafgold.times) : 0;
// Saves: thickets that stood on ground that is still there.
export const keep = (s, k, n) => { if (n?.k === 'thicket' && (S.isleAt(k % W, k / W | 0) === 'greenwild' || s.tiles[k] === 'rock')) s.nodes[k] = { k: 'thicket', hp: R.NODES.thicket.hp, t: 0 }; };
