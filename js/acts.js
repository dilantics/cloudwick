// Moves that only one boss has. The drawing is in actart.js. Whatever hurts shows on the ground first.
import * as R from './rules.js'; import * as S from './sim.js'; import * as V from './moves.js'; import * as P from './places.js';
export const A = {
  grasp: { gap: .95, r: .56, secs: 1.35, then: 1.5, reach: 1.15 },                             // Greenkeeper: thorns between every two living roots, then from each root to you
  roll: { n: 2, mad: 3, v: 3.4, every: .16, lead: 1.15, steps: 28, r: .62 },                   // Keelback: loose barrels bounce about the deck
  wind: { warn: 1.1, blow: 3, n: 2, mad: 3, push: .42, every: .25, edge: 2.5, again: .9, r: .74 }, // Stormcrown: walk against the wind, the far edge crackles
  order: { n: 3, mad: 5, show: .5, wait: .4, secs: 1.05, madsecs: .95, hold: .65 },                        // Twinswan: quarters flash in an order and a rhythm, then break the same way. hold: how long the pause in it is
  trail: { gap: .8, r: .8, secs: .95 }, tall: 1.6, broad: 1.3, wait: 1.4,             // the Long Dark: its run, its tall sweeps, and how much longer some of them wait
  spot: { n: 5, again: 7, r: 1.4, first: 1.7, secs: 1.1, hold: .8, step: 2.2, dmg: 3 },                 // and one light that walks
  steps: { late: [1.7, 4.3], hit: .55, n: 1, every: .05 },                                         // the Long Dark: your own steps come after you. late: how long after you
  ball: { first: 4, again: 5, v: 2.3, faster: .12, secs: 9, hit: .6, n: 3, burst: 1.5, warn: 1.1 },  // Stormcrown: a ball of lightning hunts you while it does everything else
  flip: { n: 1, mad: 2, least: 2, pace: 3.4, think: .8, r: 1.5, dmg: 3, gap: .5 },                // Twinswan: you and your reflection trade places, and only one spot is safe
  gaps: { every: 3.4, n: [0, 2, 3], r: 1.2, warn: 1.3, secs: 9, dmg: 2, sun: 3, bowl: 2.3 },          // the Dark Sun: pieces of the floor go out and stay out for a while
  sun: { blaze: { secs: [2.8, 2.6, 2.6], wide: .27, n: 4 }, rim: { from: 8.8, base: [0, 6.1, 5.7], each: .4, pace: .4, grace: 1.1 }, gloam: { n: [0, 2, 3], v: 1.45 }, orb: { n: 3, r: 3.6, v: .8, hit: .72 },
    last: { n: 7, again: 5, hush: 2.6, at: [6.2, 5.7], take: 1.1, give: 2.7, hunt: 3.5, faster: .2, touch: .7, lose: 1.2, glow: 2.3, each: .5, back: 1.2, bowl: 1.8 } },
};
const pi2 = 6.283, dist = (a, x, y) => Math.hypot(a.x - x, a.y - y);

// ---------- the Greenkeeper. Every root you cut takes lines away.
export function grasp(s, f, ok, roots, p) { const Q = A.grasp, lay = (x0, y0, x1, y1, t) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / Q.gap)); for (let i = 0; i <= n; i++) P.blast(s, ok, x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, Q.r, t, 'thorn'); };
  if (f.k++ === 0 && roots.length > 1) { roots.forEach((a, i) => roots.slice(i + 1).forEach(b => lay(a.x, a.y, b.x, b.y, Q.secs))); return Q.then; }
  if (f.k > 2 || !p) return 0; f.k = 3; for (const a of roots) { const l = dist(p, a.x, a.y) || 1, u = (p.x - a.x) / l, v = (p.y - a.y) / l; if (l > 1) lay(a.x + u, a.y + v, p.x + u, p.y + v, Q.reach); } return Q.reach + .1; }

// ---------- Old Keelback
export function roll(s, f, ok, L) { const Q = A.roll; if (!f.k) { const n = f.mad ? Q.mad : Q.n; f.balls = Array.from({ length: n }, (_, i) => { const a = f.a + i / n * pi2; return { x: f.x, y: f.y, dx: Math.cos(a), dy: Math.sin(a) }; }); }
  if (f.k++ >= Q.steps) { f.balls = null; return f.k === Q.steps + 1 && Q.lead + .1; }
  f.balls.forEach((b, i) => { const v = Q.v * Q.every; if (!ok(b.x + b.dx * .6, b.y)) b.dx *= -1; if (!ok(b.x, b.y + b.dy * .6)) b.dy *= -1; const x = b.x + b.dx * v, y = b.y + b.dy * v; if (ok(x, y)) { b.x = x; b.y = y; } else { const a = L.rand(s) * pi2; b.dx = Math.cos(a); b.dy = Math.sin(a); } P.blast(s, ok, b.x, b.y, Q.r, Q.lead, 'barrel', { arm: i, n: 1 }); }); return Q.every; }

// ---------- Stormcrown
export function wind(s, f, here, I, ok, dt, ev, L, calm) { const Q = A.wind, all = f.mad ? Q.mad : Q.n;
  const edge = t => { const { x: u, y: v } = f.wind; for (let y = -7; y <= 7; y += 1.25) for (let x = -7; x <= 7; x += 1.25) { const far = x * u + y * v, a = I.cx + .5 + x, b = I.cy + .5 + y; if (ok(a, b) && !ok(a + u * Q.edge, b + v * Q.edge) && far > 0) P.blast(s, ok, a, b, Q.r, t, 'spark', { n: 1 }); } };
  if (!f.wind) { if (f.t > 0) return; if (f.k >= all) return calm(); const ds = [[1, 0], [-1, 0], [0, 1], [0, -1]], o = ds.filter(d => !f.blew || d.join() !== f.blew), [x, y] = o[Math.floor(L.rand(s) * o.length)]; f.blew = [x, y].join(); f.wind = { x, y, on: 0, puff: 0, lay: 0 }; f.t = Q.warn; edge(Q.warn + .7); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); return; }
  const w = f.wind; if (!w.on) { if (f.t <= 0) { w.on = 1; f.t = Q.blow; w.lay = .75; } return; }
  if (f.t <= 0) { f.wind = null; f.k++; f.t = .45; return; }
  if ((w.puff -= dt) <= 0) { w.puff = Q.every; for (const [, q] of here) if (!(q.dash > 0)) S.shove(q, w.x, w.y, Q.push); }
  if ((w.lay -= dt) <= 0 && f.t > .5) { w.lay = Q.again; edge(Q.again); } }

// ---------- Twinswan. Quarters: 0 top left, 1 top right, 2 bottom left, 3 bottom right.
export const quarter = (I, x, y) => (x >= I.cx + .5 ? 1 : 0) + (y >= I.cy + .5 ? 2 : 0);
export function order(s, f, here, I, ev, L, calm) { const Q = A.order, n = f.mad ? Q.mad : Q.n;
  if (!f.seq) { if (f.t > 0) return; f.seq = []; const four = [0, 1, 2, 3].map(q => [L.rand(s), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]); for (let i = 0; i < n; i++) f.seq.push(four[i % 4]); f.k = 0; f.hit = -1; f.late = 1 + Math.floor(L.rand(s) * (n - 1)); f.t = Q.show + (f.late === 1 ? Q.hold : 0); ev.push({ e: 'paired', x: I.cx + .5, y: I.cy + .5 }); return; }
  if (f.t > 0) return;
  if (f.hit < 0) { if (++f.k < n) { f.t = Q.show + (f.k + 1 === f.late ? Q.hold : 0); return; } f.hit = 0; f.k = n; f.w = f.t = Q.wait + (f.mad ? Q.madsecs : Q.secs); return; }
  const q = f.seq[f.hit], X = I.cx + .5 + (q % 2 ? 2.6 : -2.6), Y = I.cy + .5 + (q > 1 ? 2.6 : -2.6); ev.push({ e: 'shatter', x: X, y: Y }); for (const [id, p] of here) if (quarter(I, p.x, p.y) === q) L.harm(s, p, id, 3, ev);
  if (++f.hit >= n) { f.seq = null; f.hit = -1; return calm(); } f.w = f.t = (f.mad ? Q.madsecs : Q.secs) + (f.hit === f.late ? Q.hold : 0); }

// ---------- the Long Dark. It borrows, but never the same way twice.
export const borrows = f => f.kind === 'longdark';
export function trail(s, f, ok) { const Q = A.trail; if (f.mark && dist(f, ...f.mark) < Q.gap) return; f.mark = [f.x, f.y]; P.blast(s, ok, f.x, f.y, Q.r, Q.secs, 'night', { n: 1 }); }
export function spot(s, f, here, p, ok, ev, L, over) { const Q = A.spot, n = f.again ? Q.again : Q.n, hop = (o, far) => { for (let i = 0; i < 30; i++) { const a = L.rand(s) * pi2, r = far * (.6 + L.rand(s) * .4), x = o.x + Math.cos(a) * r, y = o.y + Math.sin(a) * r; if (ok(x, y) && ok(x + .8, y) && ok(x - .8, y) && ok(x, y + .8) && ok(x, y - .8)) return { x, y }; } return { x: R.ISLANDS[f.isle].cx + .5, y: R.ISLANDS[f.isle].cy + .5 }; };
  if (!f.spot) { if (!p) return over(); f.k = 0; f.spot = hop(p, 2); f.next = hop(f.spot, Q.step); f.w = f.t = Math.max(Q.first, .6 + Math.max(0, ...here.map(([, q]) => dist(q, f.spot.x, f.spot.y) - Q.r)) / 3.6); return; } if (f.t > 0) return;
  ev.push({ e: 'gasp', x: f.spot.x, y: f.spot.y }); for (const [id, q] of here) if (dist(q, f.spot.x, f.spot.y) > Q.r) L.harm(s, q, id, Q.dmg, ev);
  if (++f.k >= n) { f.spot = f.next = null; return over(); } f.spot = f.next; f.next = hop(f.spot, Q.step); const late = L.rand(s) < .35; f.w = f.t = Q.secs + (late ? Q.hold : 0); if (late) ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); }

// ---------- what runs beside a boss's moves, every moment of its fight.
const asleep = f => ['sleep', 'wake', 'open', 'last'].includes(f.st), tracks = new WeakMap();
export function beside(s, f, here, p, dt, ev, ok, L) { if (f.kind === 'longdark') steps(s, f, here, ev, L); else if (f.kind === 'stormcrown') ball(s, f, here, p, dt, ev, ok, L); else if (f.kind === 'darksun') gaps(s, f, here, p, dt, ev, ok, L); }
// From its second shape on, whoever walks here is followed by their own steps, later by two of them. Standing still is how they catch you.
function steps(s, f, here, ev, L) { const Q = A.steps, all = !f.again && !(f.part > 0) ? 0 : f.part > 1 || f.again ? 2 : 1; if (!all || asleep(f) || f.st === 'more' || f.dusk) { tracks.delete(f); if (f.steps?.length) f.steps = []; return; }
  let T = tracks.get(f); if (!T) tracks.set(f, T = {}); f.steps = []; for (const [id, q] of here) { const l = T[id] ||= []; if (!l.length || s.time - l.at(-1)[2] >= Q.every) l.push([q.x, q.y, s.time]); while (l.length > 2 && l[1][2] < s.time - Q.late[1] - .2) l.shift();
    for (let i = 0; i < all; i++) { const at = s.time - Q.late[i]; if (l[0][2] > at) continue; const k = l.findLast(o => o[2] <= at); f.steps.push({ x: k[0], y: k[1], by: id }); } }
  for (const o of f.steps) for (const [id, q] of here) if (dist(q, o.x, o.y) < Q.hit) L.harm(s, q, id, Q.n, ev); }
// It waits while the wind blows or sparks cross the island. Out of breath, it bursts where it is.
function ball(s, f, here, p, dt, ev, ok, L) { const Q = A.ball; if (asleep(f)) { f.hunt = []; f.next = Q.first; return; } f.hunt ||= []; if (!f.again && f.hp > f.max * .85) return;
  if ((f.next = (f.next ?? Q.first) - dt) <= 0 && f.hunt.length < (f.mad ? 2 : 1) && p) { f.next = Q.again; f.hunt.push({ x: f.x, y: f.y - .3, t: Q.secs }); ev.push({ e: 'zap', x: f.x, y: f.y - 1.4, tx: f.x, ty: f.y }); }
  if (f.hunt.length >= (f.mad ? 2 : 1)) f.next = Math.max(f.next, .5); if (f.st === 'more') return;
  f.hunt = f.hunt.filter((o, i) => { o.t -= dt; const q = here.map(([, q]) => q).sort((a, b) => dist(a, o.x, o.y) - dist(b, o.x, o.y))[0]; if (!q) return true; const l = dist(q, o.x, o.y) || 1, v = Math.min(l, (Q.v + Q.faster * (Q.secs - o.t)) * (i ? .8 : 1) * dt) / l; o.x += (q.x - o.x) * v; o.y += (q.y - o.y) * v;
    for (const [id, q] of here) if (dist(q, o.x, o.y) < Q.hit) { L.harm(s, q, id, Q.n, ev); ev.push({ e: 'thunder', x: o.x, y: o.y, soft: true }); return false; } if (o.t > 0) return true; P.blast(s, ok, o.x, o.y, Q.burst, Q.warn, 'bolt', { n: Q.n }); return false; }); }
// Twinswan. Your reflection shows where you will be. Everything breaks but one round spot.
export function flip(s, f, here, I, ok, ev, L, calm) { const Q = A.flip, mid = I.cx + .5; if (f.t > 0) return;
  if (f.flip) { const o = f.flip; f.flip = null; for (const [id, q] of here) { const x = 2 * mid - q.x; if (ok(x, q.y)) q.x = x; if (dist(q, o.x, o.y) > Q.r) L.harm(s, q, id, Q.dmg, ev); } ev.push({ e: 'shatter', x: mid, y: I.cy + .5 }, { e: 'swapped', x: f.x, y: f.y, tx: 2 * mid - f.x }); f.t = Q.gap; return; }
  if (f.k++ >= (f.mad ? Q.mad : Q.n) || !here.length) return calm(); let x = mid, y = I.cy + .5; for (let i = 0; i < 40; i++) { const side = L.rand(s) < .5 ? -1 : 1, a = mid + side * (1.9 + L.rand(s) * 2.2), b = I.cy + .5 + (L.rand(s) - .5) * 7; if ([[a, b], [2 * mid - a, b], [a + side, b], [a, b + 1], [a, b - 1]].every(q => ok(...q))) { x = a; y = b; break; } }
  f.w = f.t = Math.max(Q.least, Q.think + Math.max(...here.map(([, q]) => dist(q, 2 * mid - x, y) - Q.r + .3)) / Q.pace); f.flip = { x, y }; ev.push({ e: 'paired', x: mid, y: I.cy + .5 }); }
// Never under a bowl, and never right beside the sun.
function gaps(s, f, here, p, dt, ev, ok, L) { const Q = A.gaps, part = f.again ? 2 : f.hp > f.max * 2 / 3 ? 0 : f.hp > f.max / 3 ? 1 : 2; if (asleep(f)) { f.gaps = []; f.gap = 1.5; return; } f.gaps = (f.gaps || []).filter(o => (o.t -= dt) > 0);
  if (Q.n[part] && p && (f.gap = (f.gap ?? 1.5) - dt) <= 0) { f.gap = Q.every; if (f.gaps.length < Q.n[part]) for (let i = 0; i < 20; i++) { const a = L.rand(s) * pi2, r = L.rand(s) * 2, x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r; if (!ok(x, y) || dist(f, x, y) < Q.sun || R.BOSSES.darksun.bowls.some((_, i) => dist({ x, y }, ...bowl(i)) < Q.bowl) || f.gaps.some(o => dist(o, x, y) < Q.r * 2 + .9)) continue; f.gaps.push({ x, y, t: Q.warn + Q.secs }); break; } }
  for (const [id, q] of here) q.gap = f.gaps.some(o => o.t < Q.secs && dist(q, o.x, o.y) < Q.r) ? (q.gap || 0) + dt : 0, q.gap > .2 && L.harm(s, q, id, Q.dmg, ev); }

// ---------- the Dark Sun. It never moves, but the place around it does: first you hide from its light, then the night comes in and something steals your fires,
// then it breaks apart. Beaten, it goes out, and what is left is no fight: seven lights to carry home through the dark.
export const hearth = () => { const I = R.ISLANDS.dsun; return [I.cx + .5, I.cy + .5]; }, bowl = i => { const [x, y] = hearth(), [a, b] = R.BOSSES.darksun.bowls[i]; return [x + a, y + b]; };
const turn = a => Math.atan2(Math.sin(a), Math.cos(a));
export const inShade = (x, y) => { const [hx, hy] = hearth(), l = Math.hypot(x - hx, y - hy), a = Math.atan2(y - hy, x - hx); return R.BOSSES.darksun.bowls.some(([u, v]) => l > Math.hypot(u, v) + .2 && Math.abs(turn(a - Math.atan2(v, u))) < A.sun.blaze.wide); };
export const orbs = f => Array.from({ length: A.sun.orb.n }, (_, i) => { const a = (f.orb || 0) + i / A.sun.orb.n * pi2; return [f.x + Math.cos(a) * A.sun.orb.r, f.y + Math.sin(a) * A.sun.orb.r]; });
export const need = f => f.again ? A.sun.last.again : A.sun.last.n, warmth = f => A.sun.last.glow + (f.given || 0) * A.sun.last.each;
export function darksun(s, f, B, here, near, dt, ev, ok, L) {
  const Q = A.sun, p = near?.[1], part = f.again ? 2 : f.hp > f.max * 2 / 3 ? 0 : f.hp > f.max / 3 ? 1 : 2, calm = () => { f.st = 'walk'; f.t = part > 1 ? B.madcalm : B.calm; }; [f.x, f.y] = hearth();
  if (f.st === 'last') return carry(s, f, here, dt, ev, ok, L);
  const thieves = () => s.foes.filter(o => o.kind === 'gloam' && o.hp > 0);
  if (f.st === 'wake') { f.fire = [0, 0, 0, 0]; f.hold = [0, 0, 0, 0]; f.turn = 0; f.rim = 0; f.orb = 0; f.given = 0; f.spark = null; f.hunts = []; if (f.t <= 0) { calm(); if (s.dark?.out && !f.again) out(s, f, ev); } return; }
  if (f.st === 'open') { if (f.t <= 0) { f.fire = [0, 0, 0, 0]; f.rim = 0; ev.push({ e: 'slam', x: f.x, y: f.y, soft: true }); f.turn = 0; calm(); } return; }
  f.fire.forEach((t, i) => { const [x, y] = bowl(i); if (t > 0) { if ((f.fire[i] = t - dt) <= 0) ev.push({ e: 'guttered', x, y }); return; } f.hold[i] = here.some(([, q]) => dist(q, x, y) < B.light.near) ? f.hold[i] + dt : Math.max(0, f.hold[i] - dt); if (f.hold[i] >= B.light.secs) { f.hold[i] = 0; f.fire[i] = B.burn[part]; ev.push({ e: 'kindled', x, y }); } });
  const lit = f.fire.filter(t => t > 0).length;
  if (lit === 4) { f.st = 'open'; f.t = B.open; f.rim = 0; for (const l of ['ember', 'ashfall', f.kind]) P.clear(s, l); for (const o of thieves()) o.hp = 0; s.foes = s.foes.filter(o => o.hp > 0); ev.push({ e: 'crack', x: f.x, y: f.y }, { e: 'warmed', x: f.x, y: f.y }); return; }
  // The night at the edge. Every burning bowl holds it back a little.
  if (part && f.st !== 'blaze') { const want = Q.rim.base[part] + lit * Q.rim.each; f.rim ||= Q.rim.from; f.rim += Math.max(-Q.rim.pace * dt, Math.min(Q.rim.pace * 3 * dt, want - f.rim)); for (const [id, q] of here) if (dist(q, f.x, f.y) > f.rim) { if ((q.cold = (q.cold || 0) + dt) > Q.rim.grace) { q.cold = 0; L.harm(s, q, id, 1, ev); } } else q.cold = 0; }
  // Thieves: each goes for a bowl that burns. One hit is enough.
  for (const o of thieves()) { const [x, y] = bowl(o.aim), l = dist(o, x, y); if (!(f.fire[o.aim] > 0)) { o.hp = 0; ev.push({ e: 'poof', x: o.x, y: o.y, kind: o.kind }); } else if (l < .5) { o.hp = 0; f.fire[o.aim] = 0; ev.push({ e: 'guttered', x, y }); } else { const v = Math.min(l, Q.gloam.v * dt) / l; o.x += (x - o.x) * v; o.y += (y - o.y) * v; } } s.foes = s.foes.filter(o => o.kind !== 'gloam' || o.hp > 0);
  // Its own pieces, going round it.
  if (part > 1) { f.orb = (f.orb || 0) + Q.orb.v * dt; if (f.st !== 'blaze') for (const [x, y] of orbs(f)) for (const [id, q] of here) if (dist(q, x, y) < Q.orb.hit) L.harm(s, q, id, 1, ev); }
  if (f.st === 'walk') { if (f.t > 0 || !p) return; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); const l = [['flare', 'blaze'], ['flare', 'steal', 'dim'], ['flare', 'steal', 'blaze', 'dim']][part], m = l[f.turn++ % l.length];
    if (m === 'flare') { const G = B.flare, m = G.arms[part], a = L.rand(s) * pi2, way = L.rand(s) < .5 ? 1 : -1, late = L.rand(s) < .5 ? 1 : 2, when = [0, G.next[late === 1 ? 1 : 0], G.next[0] + G.next[1]]; for (let k = 0; k < G.laps; k++) for (let i = 0; i < m; i++) for (const r of G.at) { const w = a + i / m * pi2 + way * k * G.turn; P.blast(s, ok, f.x + Math.cos(w) * r, f.y + Math.sin(w) * r, G.r, G.secs + when[k] + r * .02, 'ember', { n: 1 }); } f.st = 'cast'; f.t = G.secs + when.at(-1) + .2; return; }
    if (m === 'steal') { const l = f.fire.map((t, i) => [L.rand(s), i, t]).filter(q => q[2] > 0).sort((a, b) => a[0] - b[0]).slice(0, Q.gloam.n[part]); for (const [, i] of l) { const [x, y] = bowl(i), d = dist(f, x, y), o = P.small(s, f.isle, 'gloam', f.x + (x - f.x) / d * 1.6, f.y + (y - f.y) / d * 1.6); o.aim = i; ev.push({ e: 'spawn', x: o.x, y: o.y }); } f.st = 'cast'; f.t = l.length ? 1.6 : .1; return; }
    f.st = m; f.w = f.t = (m === 'blaze' ? Q.blaze : B.dim).secs[part]; return; }
  // Everything burns at once, except behind a bowl.
  if (f.st === 'blaze') { if (f.t > 0) return; ev.push({ e: 'warmed', x: f.x, y: f.y }); for (const [id, q] of here) if (!inShade(q.x, q.y)) L.harm(s, q, id, Q.blaze.n, ev); f.st = 'cast'; f.t = .6; return; }
  // Everything goes out, except beside a bowl that burns.
  if (f.st === 'dim') { if (f.t > 0) return; ev.push({ e: 'gasp', x: f.x, y: f.y }); for (const [id, q] of here) if (!f.fire.some((t, i) => t > 0 && dist(q, ...bowl(i)) < B.dim.r)) L.harm(s, q, id, B.dim.n, ev); f.st = 'cast'; f.t = .6; return; }
  if (f.t <= 0) calm();
}
// Its health is gone, and it goes out. sim.js asks here before it calls the fight won. s.dark.out remembers it, so nobody who falls after this has to fight it again.
export function out(s, f, ev) { if (f.kind !== 'darksun' || f.st === 'last') return f.kind === 'darksun'; if (!f.again) (s.dark ||= { till: {}, still: 0 }).out = 1; f.st = 'last'; f.t = A.sun.last.hush; f.hp = 1; f.given = 0; f.spark = null; f.hunts = []; f.fire = [0, 0, 0, 0]; f.gaps = []; f.rim = 0; f.a0 = (s.time * 7) % pi2; s.blasts = []; s.foes = s.foes.filter(o => o === f || !(o.minion && o.isle === f.isle)); ev.push({ e: 'gasp', x: f.x, y: f.y }); return true; }
function carry(s, f, here, dt, ev, ok, L) { const Q = A.sun.last, [hx, hy] = hearth(), n = need(f), p = here[0]?.[1], edge = a => { for (let r = 7.5; r > 3; r -= .3) if (ok(hx + Math.cos(a) * r, hy + Math.sin(a) * r)) return [hx + Math.cos(a) * r, hy + Math.sin(a) * r]; return [hx, hy + 4]; };
  f.hunts ||= []; if (f.t > 0 || !p) return;
  if (!f.spark) { const a = f.a0 + f.given * 2.4; f.spark = { x: hx + Math.cos(a) * Q.at[0], y: hy + Math.sin(a) * Q.at[1], by: null }; ev.push({ e: 'kindled', x: f.spark.x, y: f.spark.y }); }
  const k = f.spark, who = k.by && here.find(([id]) => id === k.by)?.[1]; if (k.by && !who) k.by = null;
  if (who) { k.x = who.x; k.y = who.y; if (dist(who, hx, hy) < Q.give) { const pid = k.by; f.given++; f.spark = null; f.hp = f.max * f.given / n; f.fire = f.fire.map((t, i) => f.given >= (i + 1) * n / 5 ? 99 : 0); ev.push({ e: 'warmed', x: hx, y: hy }); for (const [id, q] of here) if (q.hp < S.heartsOf(s, q)) { q.hp++; ev.push({ e: 'heal', pid: id }); } for (const h of f.hunts) h.t = Q.back;
      if (f.given >= n) { f.hunts = []; f.hp = 0; if (s.dark) delete s.dark.out; L.win(s, f, pid, ev); s.foes = s.foes.filter(o => o !== f); } return; } }
  else for (const [id, q] of here) if (!(k.from === id && (k.wait -= dt) > 0) && dist(q, k.x, k.y) < Q.take) { k.by = id; ev.push({ e: 'kindled', x: k.x, y: k.y }); break; }
  // What is left of the dark comes after whoever is out there. It can't come where it is light.
  const many = Math.min(3, 1 + Math.floor(f.given / 2)), glow = warmth(f); while (f.hunts.length < many) { const [x, y] = edge(Math.atan2(p.y - hy, p.x - hx) + Math.PI + f.hunts.length * .9); f.hunts.push({ x, y, t: 1 }); }
  f.hunts.forEach((h, i) => { if ((h.t -= dt) > 0) return; const q = who || here.map(([, q]) => q).sort((a, b) => dist(a, h.x, h.y) - dist(b, h.x, h.y))[0], id = here.find(o => o[1] === q)[0], l = dist(q, h.x, h.y) || 1, v = (Q.hunt + Q.faster * f.given) * (1 - i * .16) * dt, idle = dist(q, hx, hy) < glow, g0 = Math.atan2(h.y - hy, h.x - hx) + (i % 2 ? -1 : 1) * .6; const [tx, ty] = idle ? [hx + Math.cos(g0) * 6, hy + Math.sin(g0) * 5.6] : [q.x, q.y], tl = Math.hypot(tx - h.x, ty - h.y) || 1; let x = h.x + (tx - h.x) / tl * v, y = h.y + (ty - h.y) / tl * v; for (const [j, o] of f.hunts.entries()) if (j !== i) { const g = dist(o, x, y); if (g < 1.6 && g > .01) { x += (x - o.x) / g * v * .7; y += (y - o.y) / g * v * .7; } }
    const shut = (a, b, r) => { const d = Math.hypot(x - a, y - b); if (d < r && d > .01) { x = a + (x - a) / d * r; y = b + (y - b) / d * r; } }; shut(hx, hy, glow); f.fire.forEach((t, j) => { if (t > 0) shut(...bowl(j), Q.bowl); }); h.x = x; h.y = y;
    if (dist(q, h.x, h.y) < Q.touch) { const was = q.hp; L.harm(s, q, id, 3, ev); h.t = Q.back; const a = Math.atan2(h.y - hy, h.x - hx) + Math.PI; [h.x, h.y] = edge(a); if (q.hp < was && k.by === id) { k.by = null; k.from = id; k.wait = Q.lose; const g = Math.hypot(k.x - hx, k.y - hy) || 1, r = Math.max(4.4, Math.min(6, g)); k.x = hx + (k.x - hx) / g * r; k.y = hy + (k.y - hy) / g * r; } } }); }
// The line under its name, when there is something more pressing than usual.
export const tag = (s, f) => f.st === 'last' ? !f.spark ? 'It went out' : f.spark.by ? 'Bring it to the sun. Keep away from the shadows' : 'There is a light out there. Fetch it' : f.st === 'blaze' ? 'Hide behind a bowl' : f.st === 'dim' ? 'Stay beside a bowl that burns' : f.kind === 'darksun' && s.foes.some(o => o.kind === 'gloam') ? 'Hit the thieves before they reach your fires' : f.flip ? 'You trade places with your reflection' : f.spot ? 'Stay in the light. It moves' : f.wind ? 'Walk against the wind' : f.seq ? f.hit < 0 ? 'Watch the order' : 'They break in the same order' : null;
