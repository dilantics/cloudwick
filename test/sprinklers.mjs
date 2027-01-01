// Sprinklers and gardeners: every upgrade reaches clearly further, and each round waters every growing bed in reach.
import assert from 'assert'; import * as R from '../js/rules.js'; import * as S from '../js/sim.js'; import { JOIN_FROM } from '../js/autos.js';
const X = 60, Y = 92, sp = R.MACHINES.sprinkler.v, ga = R.MACHINES.gardener.v, wide = 16;
const run = (kind, v, secs) => { const s = S.newWorld(3), p = S.join(s, 'a'); p.x = X + .5; p.y = Y + .5; s.machines = {}; s.beds = {}; s.driftIn = s.skyNext = 1e9;
  for (let y = -wide; y <= wide; y++) for (let x = -wide; x <= wide; x++) if (x || y) s.beds[S.key(X + x, Y + y)] = { crop: 'wheat', t: 9999, wet: 0 };
  s.machines[2] = { id: 2, kind, x: X, y: Y, store: {}, cd: 0, ...(v ? { v } : {}) }; const Z = S.statOf(s.machines[2]), need = Z.volts; Z.volts = 0; const near = [], far = []; for (const k in s.beds) (Math.hypot(k % R.W - X, (k / R.W | 0) - Y) <= S.statOf(s.machines[2]).range ? near : far).push(s.beds[k]);
  let dry = 0; for (let t = 0; t < secs; t += .1) { S.tick(s, .1, []); if (t > 13 && near.some(b => !(b.wet > 0))) dry++; } Z.volts = need; return { near, far, dry }; };
for (const [kind, l] of [['sprinkler', sp], ['gardener', ga]]) l.forEach((V, v) => { const q = run(kind, v, 45); assert.equal(q.dry, 0, `${kind} ${v} lets nothing in reach dry out`); assert(q.far.length && q.far.every(b => !(b.wet > 0)), 'and waters nothing beyond'); console.log(kind, v, Math.floor(V.range), 'tiles,', q.near.length, 'beds'); assert(V.does.includes(`within ${Math.floor(V.range)} tiles`)); if (v) assert(V.range >= l[v - 1].range + 2, 'each upgrade is easy to notice'); });
ga.forEach((V, v) => assert(V.range >= sp[v + JOIN_FROM].range && V.spray / R.HASTE[V.volts] <= sp[v + JOIN_FROM].secs, 'a gardener waters as well as its sprinkler'));
// No sprinkler takes power: none of its words say volts, a cable run to one before does no harm, and it costs the line nothing.
for (const V of sp) assert(!V.volts && !/volt|power/i.test(V.does)); assert(!R.MACHINES.sprinkler.draws && R.MACHINES.gardener.draws);
{ const s = S.newWorld(3), p = S.join(s, 'a'); p.x = X + .5; p.y = Y + 3.5; s.machines = {}; s.beds = {}; s.nodes = {}; s.wires = {}; s.ends = {}; s.driftIn = s.skyNext = 1e9; for (let y = -2; y < 5; y++) for (let x = -3; x < 6; x++) s.tiles[S.key(X + x, Y + y)] = 'turf';
  const put = (id, kind, x, o = {}) => s.machines[id] = { id, kind, x: X + x, y: Y, store: {}, cd: 0, ...o }, d = put(2, 'dynamo', 2, { fuel: 40, burn: 0, v: 3, air: false }), m = put(3, 'sprinkler', 0, { v: 1 }); s.wires[S.key(X + 1, Y)] = 'voltcable'; s.ends[S.key(X + 1, Y)] = 3; // plugged in on both sides
  for (let y = 1; y < 4; y++) s.beds[S.key(X, Y + y)] = { crop: 'wheat', t: 9999, wet: 0 }; const ev = []; for (let t = 0; t < 30; t += .1) S.tick(s, .1, ev); s.machines[3] && assert.equal(S.powerOf(s, m).can, 0);
  assert(s.wires[S.key(X + 1, Y)] && s.machines[3], 'nothing burns'); assert.equal(d.fuel, 40, 'no coal goes into it'); assert(Object.values(s.beds).every(b => b.wet > 0)); assert(!S.lineAt(s, d)?.ms.includes(m)); }
console.log('no power needed');
