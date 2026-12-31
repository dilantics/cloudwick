// The Dune Swallower's false mounds: how many, that they stay apart, that only a rematch's bite, and that a rematch can always be walked out of.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js';
const I = R.ISLANDS.basin, B = R.BOSSES.swallower, Q = R.MOVES.mounds, F = R.FOES.swallower, ok = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)) === 'basin';
const fight = (seed, share, again, dx = 0, dy = 0) => { const s = S.newWorld(seed), p = S.join(s, 'a'); s.driftIn = 1e9; p.x = I.cx + .5 + dx; p.y = I.cy + .5 + dy; const f = { id: s.nextId++, isle: 'basin', kind: 'swallower', x: I.cx + .5, y: I.cy + 3, max: 200, hp: 200 * share, st: 'open', t: .01, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0, shield: 0, rocks: [0, 0, 0], pools: [], loose: [], laid: 9, moves: 0, ups: 0, slams: 0, ...(again ? { again: true } : {}) }; s.foes = [f]; return { s, p, f }; };
const until = (g, st) => { for (let i = 0; i < 400 && g.f.st !== st; i++) { g.p.safe = 9; S.tick(g.s, .05); } assert.equal(g.f.st, st); };
for (const [share, again, n] of [[1, false, 0], [.8, false, 1], [.4, false, 3], [1, true, 3]]) { const g = fight(3, share, again); until(g, 'under'); assert.equal(g.f.fakes.length, n, `${share} ${again}`); }
let stuck = 0, alone = 0, worst = 0, runs = 0;
for (let seed = 1; seed <= 60; seed++) for (const again of [false, true]) { const g = fight(seed, .4, again, seed % 5 - 2, seed % 7 - 3); until(g, 'wait'); const { s, p, f } = g, l = f.fakes; assert.equal(l.length, 3);
  for (const a of l) { assert(ok(a.x, a.y), 'on the island'); }
  // The nearest safe spot, with the false mounds and without them. They may never make it more than a step farther.
  const exit = rings => { let best = 99; for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) { const x = p.x + i * .1, y = p.y + j * .1; if (ok(x, y) && rings.every(o => Math.hypot(o.x - x, o.y - y) >= B.ring + .05)) best = Math.min(best, Math.hypot(i, j) * .1); } return best; };
  const bare = exit([f]), all = exit([f, ...(again ? l : [])]), reach = (f.t - .25) * 3.6; runs++; if (all > reach) stuck++; if (bare > reach) alone++; worst = Math.max(worst, all - bare);
  // Only sand in a first fight, a bite in a rematch.
  const o = l[0]; if (Math.hypot(o.x - f.x, o.y - f.y) > B.ring + .1) { p.x = o.x; p.y = o.y; f.t = .01; p.safe = 0; const h = p.hp; S.tick(s, .05); assert.equal(h - p.hp, again ? 1 : 0, 'bite'); assert.equal(f.fakes.length, 0); } }
console.log('mounds', { runs, stuck, alone, farther: +worst.toFixed(2) });
