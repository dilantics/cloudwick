// Hushfang, on the Still Water: a great white cat that hunts by what you leave behind and by what moves.
// Your own tracks freeze into spikes, so never turn back. When it stares, stand still. In the snow only its tracks show. Every hunt ends in a pounce that breaks the ice under it: hit it while it is stuck.
// The pictures are in hushart.js. Whatever hurts shows on the ground first.
import * as R from './rules.js'; import * as P from './places.js';
export const Q = {
  step: .7, keep: 7, old: 3.2, r: .62, first: .75, apart: .12, after: .65, still: .5, track: [2.4, 3, 3.6], // your tracks: how far apart, how many it finds, when the first bursts and how long each new one takes
  warn: [1.5, 1.35, 1.2], hold: [1.3, 1.5, 1.8], grace: .3, ice: 1.2, spots: [2, 4, 6], land: .55,       // the stare: how long you have to find your place, then how long to hold it; icicles land meanwhile
  runs: [2, 3, 5], gap: [[.45, .9], [.45, 1.15, .6], [.4, 1.1, .4, 1.1, .5]], run: .95, wide: .75,                                              // through the snow, two close together and then a wait
  leap: .95, again: [.8, 1.3], paw: 1.55, open: 3, rise: .7, calm: [.8, .6, .45],
};
const pi2 = 6.283;
export const part = f => f.again || f.hp < f.max / 2 ? 2 : f.hp < f.max * .78 ? 1 : 0;
export const moving = p => !(p.shove > 0) && (Math.hypot(p.dx || 0, p.dy || 0) > .1 || p.dash > 0);
export const inRun = (o, x, y) => { const u = Math.max(0, Math.min(o.len, (x - o.x) * o.dx + (y - o.y) * o.dy)); return Math.hypot(x - o.x - o.dx * u, y - o.y - o.dy * u) < Q.wide; };
export function hushfang(s, f, B, here, near, dt, ev, ok, L) {
  const p = near?.[1], n = part(f), F = R.FOES[f.kind], warn = () => ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind });
  const print = o => { o.lit = true; P.blast(s, ok, o.x, o.y, Q.r, Q.after, 'hush', { n: 1 }); };
  // Everyone leaves tracks, all through the fight.
  f.steps = (f.steps || []).filter(o => (o.age += dt) < Q.old); for (const [id, q] of here) { const l = f.steps.filter(o => o.id === id), o = l.at(-1); if (!o || Math.hypot(o.x - q.x, o.y - q.y) > Q.step || o.age > Q.still && !moving(q) && (o.lit || o.age > 1)) { f.steps.push({ id, x: q.x, y: q.y, age: 0 }); if (l.length >= Q.keep) f.steps.splice(f.steps.indexOf(l[0]), 1); } }
  const pounce = q => { f.st = 'pounce'; f.w = f.t = q; f.runs = null; f.tx = p ? p.x : f.x; f.ty = p ? p.y : f.y; warn(); };
  if (f.st === 'wake') { if (f.t <= 0) { f.turns = 0; f.st = 'walk'; f.t = Q.calm[n]; } return; }
  if (f.st === 'walk') { if (!p) return; P.stalk(f, p, near[0], 2.6, F.speed * (n > 1 ? 1.3 : 1), dt, ok); if (f.t > 0) return;
    const l = [['track', 'stare'], ['prowl', 'track', 'stare'], ['track', 'stare', 'prowl']][n], m = l[f.turns++ % l.length]; f.more = n > 1 ? 1 : 0; warn();
    if (m === 'track') { f.st = 'track'; f.w = f.t = Q.track[n]; f.steps.forEach((o, i) => { o.lit = true; P.blast(s, ok, o.x, o.y, Q.r, Q.first + i * Q.apart / here.length, 'hush', { n: 1 }); }); }
    else if (m === 'stare') { f.st = 'stare'; f.w = f.t = Q.warn[n]; f.held = false; const at = here.map(([, q]) => [q.x, q.y]), I = R.ISLANDS[f.isle]; for (let i = 0; i < 40 && at.length < here.length + Q.spots[n]; i++) { const x = I.cx + .5 + (L.rand(s) - .5) * 12, y = I.cy + .5 + (L.rand(s) - .5) * 14; if (ok(x, y) && at.every(([a, b]) => Math.hypot(a - x, b - y) > Q.ice * 2 + .9)) at.push([x, y]); } for (const [x, y] of at) P.blast(s, ok, x, y, Q.ice, f.w + Q.land, 'icicle', { n: 1 }); }
    else { f.st = 'prowl'; f.left = Q.runs[n]; f.runs = []; f.t = .7; f.w = .7; f.a = L.rand(s) * pi2; }
    return; }
  if (f.st === 'track') { for (const o of f.steps) if (!o.lit) print(o); if (f.t <= 0) pounce(Q.leap); return; }
  // Move now, then not at all.
  if (f.st === 'stare') { if (f.t > 0) return; f.st = 'hold'; f.w = f.t = Q.hold[n]; f.caught = []; ev.push({ e: 'fixed', x: f.x, y: f.y }); return; }
  if (f.st === 'hold') { if (f.t < f.w - Q.grace) for (const [id, q] of here) if (moving(q) && !f.caught.includes(id)) { f.caught.push(id); ev.push({ e: 'slam', x: q.x, y: q.y }); L.harm(s, q, id, F.dmg, ev); } if (f.t <= 0) pounce(Q.leap); return; }
  // Gone in the snow. Its tracks cross the ice, and then so does it.
  if (f.st === 'prowl') {
    for (const o of f.runs) if ((o.t -= dt) <= 0 && !o.done) { o.done = true; f.x = o.x + o.dx * o.len; f.y = o.y + o.dy * o.len; for (const r of [.2, .5, .8]) ev.push({ e: 'thud', x: o.x + o.dx * o.len * r, y: o.y + o.dy * o.len * r }); for (const [id, q] of here) if (inRun(o, q.x, q.y)) L.harm(s, q, id, 1, ev); }
    f.runs = f.runs.filter(o => o.t > -.25); if (f.t > 0 || !p) return; if (!f.left) { if (!f.runs.some(o => !o.done)) pounce(Q.leap); return; }
    f.left--; f.a += 1 + L.rand(s) * 1.1; const dx = Math.cos(f.a), dy = Math.sin(f.a), far = d => { let r = 0; while (r < 14 && ok(p.x + dx * d * (r + .2), p.y + dy * d * (r + .2))) r += .2; return r; }, a = far(-1), b = far(1); f.runs.push({ x: p.x - dx * a, y: p.y - dy * a, dx, dy, len: a + b, t: Q.run }); f.t = Q.gap[n][Q.runs[n] - f.left - 1] ?? .5; return; }
  if (f.st === 'pounce') { if (f.t > 0) return; f.x = f.tx; f.y = f.ty; ev.push({ e: 'slam', x: f.x, y: f.y }); for (const [id, q] of here) if (Math.hypot(q.x - f.x, q.y - f.y) < Q.paw) L.harm(s, q, id, F.dmg, ev); if (f.more-- > 0) return pounce(Q.again[L.rand(s) < .5 ? 1 : 0]); f.st = 'open'; f.t = Q.open; ev.push({ e: 'crack', x: f.x, y: f.y }); return; }
  if (f.st === 'open') { if (f.t <= 0) { f.st = 'rise'; f.t = Q.rise; } return; }
  if (f.t <= 0) { f.st = 'walk'; f.t = Q.calm[n]; f.runs = null; }
}
export const boss = { hushfang };
