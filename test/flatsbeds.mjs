// Four islands have ground of their own that a hoe works on, and each takes one vine: shellvine, moonvine, goldvine, twinvine.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as G from '../js/ground.js'; import { SOIL } from '../js/reach.js'; import { pack, unpack } from '../js/save.js';
const dt = 1 / 20, on = (s, isle, f) => { for (let k = 0; k < R.W * R.H; k++) { const x = k % R.W, y = k / R.W | 0; if (S.isleAt(x, y) === isle && f(k, x, y)) return [k, x, y]; } };
const world = () => { const s = S.newWorld(3), p = S.join(s, 'a'); s.driftIn = s.skyNext = 1e9; for (const i in SOIL) s.found[i] = true; for (const i in s.inv) s.inv[i] = 0; Object.assign(s.inv, { hoe: 1, shellvine: 2, cling: 2, seed: 2, moonvine: 2, goldvine: 2, twinvine: 2 }); const go = (x, y) => { p.x = x + .5; p.y = y + .5; }, act = a => { const ev = []; S.act(s, 'a', a, ev); return ev.find(e => e.e === 'no')?.why; }; return { s, p, go, act }; };
assert.deepEqual(SOIL, { flats: 'shellvine', garden: 'moonvine', gpit: 'goldvine', mden: 'twinvine' });
for (const [isle, vine] of Object.entries(SOIL)) { // till, sow, grow, harvest, put back. The ground stays what it was, and nothing sprouts on it
  const { s, go, act } = world(), [k, x, y] = on(s, isle, (k, x, y) => !S.whyNotTill(s, x, y)); go(x, y); assert.equal(S.tileAt(s, x, y), 'gloom'); assert(!act({ t: 'till', x, y })); assert(s.beds[k]);
  for (const kind of ['cling', 'wheat', ...Object.values(SOIL)].filter(v => v !== vine)) { assert.match(act({ t: 'sow', kind, x, y }), new RegExp('Only ' + vine)); assert.equal(s.beds[k].crop, null); } assert.equal(s.inv.cling, 2);
  assert(!act({ t: 'sow', kind: vine, x, y })); assert.equal(s.inv[vine], 1); const t = s.beds[k].t; s.foes = []; S.tick(s, dt); assert(s.beds[k].t < t, 'it grows');
  const w = unpack(pack(s)).s; assert.equal(w.beds[k].crop, vine, 'and is still there after a save'); assert(Math.abs(w.beds[k].t - s.beds[k].t) < 1);
  s.beds[k].t = 0; act({ t: 'harvest', x, y }); for (let i = 0; i < 40; i++) { s.foes = []; S.tick(s, dt); } assert(s.inv[vine] >= 3, 'one gives two'); s.beds[k] = { crop: null, t: 0, wet: 0 }; act({ t: 'untill', x, y }); assert(!s.beds[k] && !s.nodes[k]); assert.equal(S.tileAt(s, x, y), 'gloom'); for (let i = 0; i < 20; i++) S.tick(s, dt); assert(!s.nodes[k]); }
{ // the wreckage keeps its place, even while it is broken, and every other dark island stays as hard as it was
  const { s, go, act } = world(), W = on(s, 'flats', k => s.nodes[k]?.nat); s.nodes[W[0]].t = 99; go(W[1], W[2]); assert(act({ t: 'till', x: W[1], y: W[2] })); assert(s.nodes[W[0]]?.nat);
  let n = 0; for (const isle in R.ISLANDS) if (!SOIL[isle] && R.ISLANDS[isle].kind === 'gloom') { assert(!on(s, isle, (k, x, y) => !S.whyNotTill(s, x, y)), isle); n++; } assert(n > 5); }
{ // shrines, people, hidden things and what grows back keep their spot; nearly everything else can be a bed
  const { s } = world(); for (const isle in SOIL) { let yes = 0, no = 0; on(s, isle, (k, x, y) => { const w = S.whyNotTill(s, x, y); if (G.whyStays(s, x, y)) { assert(w); no++; } else if (!w) yes++; }); assert(yes > 40 && no > 0, `${isle} ${yes} ${no}`); } }
{ // ember never crosses into it, even with grass beds beside it
  const { s, p, act, go } = world(), [k, x, y] = on(s, 'flats', (k, x, y) => !S.whyNotTill(s, x, y) && !S.whyNotTill(s, x + 1, y)); p.skills.farming = 1e9; go(x, y); act({ t: 'till', x, y }); s.tiles[k + 1] = 'turf'; (s.dug ||= {})[k + 1] = 1; s.beds[k + 1] = { crop: 'wheat', t: 50, wet: 0 };
  for (let i = 0; i < 200; i++) { s.foes = []; s.beds[k] = { crop: 'shellvine', t: .001, wet: 0 }; S.tick(s, dt); assert.equal(s.beds[k].crop, 'shellvine'); } }
{ // grass is as it was
  const { s, go, act } = world(), [k, x, y] = on(s, 'home', (k, x, y) => !S.whyNotTill(s, x, y)); go(x, y); assert(!act({ t: 'till', x, y })); act({ t: 'untill', x, y }); assert(!s.beds[k] && s.nodes[k].t > 0); act({ t: 'till', x, y }); assert(!act({ t: 'sow', kind: 'cling', x, y })); }
console.log('vines in island ground ok');
