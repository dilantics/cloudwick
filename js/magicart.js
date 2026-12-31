// Pictures for magic: lantern glasses, the wild flames, one icon a spell, and what spells look like in the world. Nothing here changes the game.
import * as R from './rules.js'; import * as S from './sim.js'; import * as M from './magic.js';
const T = 16, EL = R.ELEMENTS;
export function magicArt(P, S0, I, { INK, WOOD, ROCK, LOOKS }) {
  const flame = (c, big) => { const a = P(16, 18), w = big ? [1, 1, 2, 3, 4, 5, 6, 6, 6, 6, 5, 4] : [1, 1, 2, 3, 4, 5, 5, 5, 4, 3], y0 = 16 - w.length; w.forEach((n, y) => { a.r(8 - n, y0 + y, n * 2, 1, c[1]); if (n > 1) a.r(9 - n, y0 + y, n * 2 - 2, 1, c[2]); if (n > 3 && y > 3) a.r(11 - n, y0 + y, n * 2 - 6, 1, c[3]); }); return a; };
  S0.wild = {}; for (const el in EL) { const c = EL[el].tone; I['el_' + el] = flame(c, true).o().c(); S0.wild[el] = [0, 1].map(f => { const a = flame(c, true); a.r(f ? 9 : 6, 2, 1, 2, c[1]).r(5, 11, 2, 2, INK).r(9, 11, 2, 2, INK).p(5, 11, '#fff').p(9, 11, '#fff'); return a.o().c(); }); }
  I.mana = P(14, 16).r(6, 1, 2, 2, '#8d62d8').r(5, 3, 4, 3, '#8d62d8').b(7, 9.5, 5, 5, ['#4a2f9a', '#7a55d8', '#a98bff', '#e6dcff']).r(5, 7, 2, 2, '#fff').o().c(); I.unmana = P(14, 16).r(6, 1, 2, 2, '#4a4660').r(5, 3, 4, 3, '#4a4660').b(7, 9.5, 5, 5, ['#2f2c44', '#4a4660', '#5b5674']).o().c();
  R.GLASSES.forEach((G, n) => { if (!n) return; const c = LOOKS[Object.keys(G.in)[0]]; I['glass' + n] = P(16, 16).r(4, 3, 8, 2, c[1]).r(4, 3, 8, 1, c[3]).r(6, 1, 4, 2, c[2]).r(3, 5, 10, 8, '#4d7f90').r(4, 5, 3, 7, '#9fd4d8').r(4, 6, 1, 4, '#ffffff').r(3, 13, 10, 2, c[1]).r(3, 13, 10, 1, c[2]).b(9, 9.5, 2.2, 3, ['#8d62d8', '#c9a8ff', '#f8ecff']).o().c(); });
  // One icon for each spell, all on a rounded tile in the element's colours, so they read at a glance.
  const draw = {
    trail: (a, c) => { for (const [x, h] of [[3, 4], [7, 6], [11, 8]]) a.r(x, 13 - h, 2, h, c[2]).r(x, 13 - (h >> 1), 2, h >> 1, c[3]); }, smelt: (a, c) => a.r(3, 9, 10, 3, c[2]).r(4, 8, 8, 1, c[3]).r(6, 4, 1, 3, c[2]).r(9, 3, 1, 4, c[2]), hop: (a, c) => { a.l(3, 12, 6, 6, c[2]).l(6, 6, 10, 6, c[2]).l(10, 6, 12, 11, c[2]).r(11, 10, 3, 3, c[3]); },
    bubble: (a, c) => a.b(8, 8, 5, 5, [c[1], c[2], c[2], c[3]]).b(8, 8, 3, 3, [c[0], c[0]]).r(5, 5, 2, 2, '#fff'), stream: (a, c) => a.r(8, 7, 6, 6, c[1]).r(8, 7, 6, 2, c[3]).l(2, 4, 6, 4, c[2], 2).l(2, 9, 6, 9, c[2], 2), raft: (a, c) => a.b(5, 9, 3, 3, [c[2], c[3]]).b(10, 8.5, 4, 4, [c[2], c[3]]).r(2, 10, 12, 2, c[3]),
    boulder: (a, c) => a.b(9, 8, 4.6, 4.6, [ROCK[0], ROCK[1], ROCK[2], ROCK[3]]).r(2, 6, 2, 1, c[3]).r(1, 9, 3, 1, c[3]), regrow: (a, c) => a.r(7, 6, 2, 8, c[1]).b(4.5, 6, 2.6, 2, [c[2], c[3]]).b(11.5, 5, 2.6, 2, [c[2], c[3]]), bridge: (a, c) => a.r(1, 8, 14, 3, WOOD[2]).r(1, 8, 14, 1, WOOD[3]).l(2, 11, 5, 14, c[2]).l(13, 11, 10, 14, c[2]),
    gust: (a, c) => a.r(2, 5, 9, 1, c[3]).r(10, 3, 2, 3, c[3]).r(2, 8, 12, 1, c[3]).r(3, 11, 7, 1, c[3]).r(9, 11, 2, 2, c[3]), reap: (a, c) => { for (const x of [4, 8, 12]) a.r(x, 5, 1, 9, '#d9a24a').r(x - 1, 3, 3, 4, '#fbe08c'); a.r(1, 10, 14, 1, c[3]); }, glide: (a, c) => a.l(1, 6, 7, 9, c[3], 2).l(14, 6, 8, 9, c[3], 2).r(7, 8, 2, 4, c[2]),
    moonfall: (a, c) => a.b(8, 4.5, 3.4, 3.4, [c[2], c[3]]).r(7, 8, 2, 6, c[3]).r(4, 13, 8, 1, c[2]), pocket: (a, c) => a.r(3, 5, 10, 9, c[1]).r(3, 5, 10, 2, c[3]).r(7, 7, 2, 3, '#ffcf6b'), step: (a, c) => a.b(8, 8, 5.5, 5.5, [c[2], c[3]]).b(10, 7, 4.6, 4.6, [c[0], c[0]]) };
  for (const id in R.SPELLS) { const c = EL[R.SPELLS[id].el].tone, a = P(16, 16); a.r(1, 0, 14, 16, c[0]).r(0, 1, 16, 14, c[0]); draw[id](a, c); I['sp_' + id] = a.c(); }
  S0.puff = P(26, 14).b(7, 8, 5, 4, ['#cfe3ee', '#ffffff']).b(14, 6.5, 6, 5, ['#cfe3ee', '#ffffff']).b(20, 9, 4.6, 3.6, ['#cfe3ee', '#ffffff']).c();
}
// Everything magical in view, put into the list that world.js draws in order from back to front.
export function drawMagic(v, s, g, list, X, Y, t, dt) {
  const A = v.art, spark = (x, y, c, n = 1) => { if (Math.random() < dt * 7 * n) v.parts.push({ x: (x + (Math.random() - .5) * .6) * T, y: (y - .2) * T, vx: (Math.random() - .5) * 8, vy: -14, l: .8, c: c[2 + (Math.random() * 2 | 0)], g: 0, s: 1 }); };
  for (const { el, at: [x, y] } of M.flames(s)) { const c = EL[el].tone, deep = el === 'earth', b = Math.round(Math.sin(t * 3 + x) * 2); list.push([y + .4, () => { g.fillStyle = 'rgba(32,24,48,.22)'; g.fillRect(X(x) - 5, Y(y) + 3, 10, 2); g.globalAlpha = deep ? .55 + .2 * Math.sin(t * 3) : 1; const p = A.wild[el][(t * 6 | 0) % 2]; g.drawImage(p, X(x) - 8, Y(y) - 16 + (deep ? 6 : b)); g.globalAlpha = 1; spark(x, y - .6, c); }]); }
  for (const o of s.spells || []) {
    const c = o.k === 'burn' ? EL.fire.tone : o.k === 'roll' ? EL.earth.tone : EL.moon.tone, u = Math.min(1, Math.max(0, (s.time - o.at) / (o.until - o.at)));
    if (o.k === 'burn') list.push([o.y + .2, () => { const p = A.icons.el_fire, k = u > .75 ? 1 - (u - .75) * 3 : 1, w = 14 * k, h = (15 + Math.sin(t * 14 + o.x * 5) * 2) * k; g.drawImage(p, X(o.x) - w / 2, Y(o.y) + 5 - h, w, h); spark(o.x, o.y, c, .5); }]);
    else if (o.k === 'roll') { const [x, y] = M.rollAt(o, s.time); list.push([y + .4, () => { g.save(); g.translate(X(x), Y(y) - 5); g.rotate((o.dx < 0 ? -1 : 1) * t * 9); const p = A.boulder; g.drawImage(p, -9, -9, 18, 18); g.restore(); spark(x, y + .4, ['', '', '#c3c8d2', '#8bcf62'], 4); }]); }
    else if (o.k === 'fall') { list.push([o.y - 1, () => { g.strokeStyle = c[2]; g.lineWidth = 2; g.globalAlpha = .9; g.beginPath(); g.ellipse(X(o.x), Y(o.y), o.r * T, o.r * T * .7, 0, 0, 7); g.stroke(); g.globalAlpha = .25 + u * .3; g.fillStyle = c[1]; g.beginPath(); g.ellipse(X(o.x), Y(o.y), o.r * T * u, o.r * T * .7 * u, 0, 0, 7); g.fill(); g.globalAlpha = 1; }]); list.push([900, () => { g.globalAlpha = u * .5; g.fillStyle = c[3]; const w = 3 + u * 8; g.fillRect(X(o.x) - w / 2, 0, w, Math.max(0, Y(o.y))); g.globalAlpha = 1; }]); }
  }
  for (const f of s.foes) if (f.bub > s.time) list.push([f.y + .5, () => { const z = 26 + Math.round(Math.sin(t * 6)); g.globalAlpha = .75; g.drawImage(A.bubble, X(f.x) - (z >> 1), Y(f.y) - 6 - (z >> 1), z, z); g.globalAlpha = 1; }]);
  for (const q of Object.values(s.players)) if (q.raft > s.time && !q.ride && !S.tileAt(s, Math.floor(q.x), Math.floor(q.y))) { const left = q.raft - s.time; list.push([q.y - .1, () => { if (left < 3 && Math.sin(t * 16) > .3) g.globalAlpha = .45; g.drawImage(A.puff, X(q.x) - 13, Y(q.y) + Math.round(Math.sin(t * 4))); g.globalAlpha = 1; spark(q.x, q.y + .7, ['', '', '#ffffff', '#cfe3ee']); }]); }
}
export function magicEvent(v, e) {
  const c = e.el && EL[e.el]?.tone, B = (x, y, l, n, k) => v.burst(x, y, l, n, k);
  if (e.e === 'spell') B(e.x, e.y - .8, c.slice(1), 14, 1); else if (e.e === 'caughtflame') B(e.x, e.y - .4, c.slice(1), 26, 1.2); else if (e.e === 'awake') { v.shake = .4; for (let i = 0; i < 4; i++) B(e.x + (Math.random() - .5) * 2, e.y - Math.random() * 1.5, c, 22, 1.6); }
  else if (e.e === 'hop') { B(e.x, e.y - .3, EL.fire.tone, 12); B(e.tx, e.ty - .3, EL.fire.tone, 12); } else if (e.e === 'bubble') B(e.x, e.y - .4, EL.water.tone, 12); else if (e.e === 'bloom') B(e.x, e.y - .2, EL.earth.tone, 14, .8); else if (e.e === 'moonfall') { v.shake = .3; B(e.x, e.y - .3, EL.moon.tone, 40, 1.4); }
  else if (e.e === 'gale') for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; v.parts.push({ x: e.x * T, y: e.y * T, vx: Math.cos(a) * e.r * 46, vy: Math.sin(a) * e.r * 34, l: .4, c: EL.wind.tone[1 + i % 3], g: 0, s: 2 }); }
}
// Light that wild flames, spells and Wick's own colour throw at night.
export function magicGlow(s, glow, X, Y, fl) { for (const { el, at: [x, y] } of M.flames(s)) glow(X(x), Y(y) - 8, 30 * fl, EL[el].tone[2], .55); for (const o of s.spells || []) if (o.k !== 'roll') glow(X(o.x), Y(o.y) - 4, 22 * fl, o.k === 'burn' ? '#ff7a32' : '#c9a8ff', .5); }
