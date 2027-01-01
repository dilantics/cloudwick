// A hidden picture spot is gone once its picture is found: nothing to look at, nothing in the way, in saves too.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Gd from '../js/ground.js'; import { pack, unpack } from '../js/save.js';
const s = S.newWorld(4), p = S.join(s, 'a'), act = a => { const e = []; S.act(s, 'a', a, e); return e; }; s.driftIn = s.skyNext = 1e9; for (const i in R.ISLANDS) s.found[i] = true; for (const k in R.FOES) if (R.FOES[k].boss) s.beaten[k] = true; s.tool = s.sword = 9; s.stage = R.REPAIRS.length; S.tidy(s);
for (const id in R.SECRETS) { const [x, y] = S.SECRET_AT[id], C = R.SECRETS[id], lay = () => S.whyNotMachine(s, 'bench', x, y); // the two in the cliffs have no ground of their own
  [p.x, p.y] = C.under ? [x + .5, y - .4] : [x + .5, y + 1.5]; s.inv.bench = s.inv.turf = 3; assert.equal(S.secretBy(s, p), id); assert(S.secretHere(s, x, y)); if (!C.under) assert.match(lay() || '', /already here/, id), assert.match(Gd.whyStays(s, x, y), /hidden/, id);
  if (C.need.near) s.machines[900] = { id: 900, kind: C.need.near, x: x + 2, y, store: {} }; assert(act({ t: 'secret', id }).some(e => e.e === 'secret'), id); delete s.machines[900];
  assert.equal(S.secretBy(s, p), null, id); assert(!S.secretHere(s, x, y)); assert.doesNotMatch(lay() || '', /already here/, id); if (!C.under) assert.equal(Gd.whyStays(s, x, y), id === 'beacon' ? 'The beacon stands on this ground' : null, id);
  act({ t: 'scarf', id }); assert.equal(p.scarf, id, 'the scarf stays'); }
// What was built and dug there is still so after loading, and an older world has the spots gone too.
const [x, y] = S.SECRET_AT.dunes, [u, v] = S.SECRET_AT.quarry; s.machines[901] = { id: 901, kind: 'bench', x, y, store: {} }; (s.dug ||= {})[S.key(u, v)] = 1; S.tidy(s); const w = unpack(pack(s)).s;
assert(Object.values(w.machines).some(m => m.x === x && m.y === y)); assert(w.dug?.[S.key(u, v)], 'dug ground stays dug'); assert.equal(Object.keys(w.secrets).length, 10); assert(!S.secretHere(w, u, v));
console.log('found spots ok');
