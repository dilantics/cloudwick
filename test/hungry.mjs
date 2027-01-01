// node test/hungry.mjs: a better dynamo burns every fuel twice as fast as the one before, holds twice as much, and pipes keep up with it
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Fu from '../js/fuels.js'; import * as G from '../js/grid.js'; import { pack, unpack } from '../js/save.js';
const near = (a, b, e = .03) => assert(Math.abs(a - b) <= b * e + .02, `${a} is not about ${b}`), TOP = R.MACHINES.dynamo.v.length;
const world = (v, o = {}) => { const z = S.newWorld(3), q = S.join(z, 'a'); z.driftIn = z.skyNext = 1e9; q.x = 76.5; q.y = 82.5; z.machines = {}; z.nodes = {}; for (let y = 78; y < 86; y++) for (let x = 56; x < 80; x++) z.tiles[S.key(x, y)] = 'rock'; z.nextId = 99; const d = z.machines[1] = { id: 1, kind: 'dynamo', x: 62, y: 80, store: {}, cd: 0, v, fuel: 0, burn: 0, ...o }, f = z.machines[2] = { id: 2, kind: 'furnace', x: 64, y: 80, store: {}, cd: 0, v: v + 1, recipe: 'copper', queue: 40, dry: 40, left: 0, auto: false };
  return { z, q, d, f, run: (secs, dt = .05, each) => { for (let t = 0; t < secs - 1e-9; t += dt) { f.queue = f.dry = 40; f.store = {}; each?.(); S.tick(z, dt, []); } } }; };
const left = d => Object.keys(Fu.FUELS).reduce((n, i) => n + Fu.held(d, i) * Fu.FUELS[i], d.burn);
const mins = [];
for (let v = 0; v < TOP; v++) { const want = 3 * 2 ** v; assert.equal(Fu.aMinute({ v }, 'coal'), want); assert(R.MACHINES.dynamo.v[v].does.endsWith(`Burns up to ${want} coal a minute.`)); mins.push(want);
  for (const i in Fu.FUELS) for (const dt of [.05, 1.25]) { const w = world(v); Fu.add(w.d, i, Fu.most(w.d)); const was = left(w.d); w.run(60, dt); near((was - left(w.d)) / Fu.FUELS[i], 60 * 2 ** v / Fu.FUELS[i]); assert(!w.f.off); assert(w.d.burn > -1e-6); }
  // a full one lasts over a quarter of an hour; nothing is burned while nothing works
  { const w = world(v, { fuel: 50 * 2 ** v }); let t = 0; while (!w.f.off && w.f.got !== undefined || !t) { w.run(1, .25); t++; if (w.f.got < R.VOLTS[v + 1]) break; } near(t, 1000, .01); const r = world(v, { fuel: 9 }); r.f.queue = r.f.dry = 0; for (let i = 0; i < 200; i++) S.tick(r.z, .05, []); assert.equal(r.d.fuel, 9); }
  // one pipe line from one chest keeps it at full power, from empty, for five minutes
  { const w = world(v); w.z.machines[3] = { id: 3, kind: 'crate', x: 59, y: 80, store: {}, cd: 0, box: { coal: 1e5 } }; w.z.tubes = {}; for (const x of [60, 61]) w.z.tubes[S.key(x, 80)] = {}; w.run(10); let off = 0; w.run(300, .05, () => { if (w.f.off || w.f.got < R.VOLTS[v + 1]) off++; }); assert.equal(off, 0, 'tier ' + v); near(1e5 - w.z.machines[3].box.coal - w.d.fuel, 310 / 60 * want, .05); assert(Fu.count(w.d) <= Fu.topUp(w.d)); }
  // by hand, into the save and back out
  { const w = world(v), m = Fu.most(w.d); w.q.x = 62.5; w.q.y = 81.5; w.z.inv.coal = 2000; S.act(w.z, 'a', { t: 'fuel', id: 1, n: 9999 }, []); assert.equal(w.d.fuel, 50 * 2 ** v); assert.equal(Object.values(unpack(pack(w.z)).s.machines)[0].fuel, m); S.act(w.z, 'a', { t: 'unmachine', id: 1 }, []); assert.equal(w.z.inv.coal, 2000); } }
// steel's twenty seed oil stay in the chest
{ const w = world(4); w.z.machines[3] = { id: 3, kind: 'crate', x: 59, y: 80, store: {}, cd: 0, box: { seedoil: 27, iron: 9, coal: 0 } }; w.z.machines[4] = { id: 4, kind: 'pot', x: 60, y: 81, v: 1, store: {}, cd: 0, recipe: 'steel', queue: 0, left: 0, auto: true }; delete w.z.machines[3].box.coal; w.z.tubes = {}; for (const x of [60, 61]) w.z.tubes[S.key(x, 80)] = {}; for (const k in R.ISLANDS) w.z.found[k] = true; for (const k in R.BOSSES) w.z.beaten[k] = true; assert(S.wantsOil(w.z, w.z.machines[4])); w.run(5); assert.equal(w.z.machines[3].box.seedoil, R.STEEL_OIL); }
// each piece still does more in a better one
for (let v = 1; v < TOP; v++) assert(R.VOLTS[v + 1] / mins[v] > R.VOLTS[v] / mins[v - 1]);
console.log('hungry dynamos ok, coal a minute:', mins.join(' '));
