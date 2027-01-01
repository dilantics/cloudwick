// Stations fed by pipe make whatever they have all the parts for, whatever is picked.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import { pack, unpack } from '../js/save.js';
const Y = 80, k = x => S.key(x, Y);
const world = (kind, box, o = {}) => { const z = S.newWorld(3), q = S.join(z, 'a'); z.driftIn = z.skyNext = 1e9; for (const i in R.ISLANDS) z.found[i] = true; for (const b in R.BOSSES) z.beaten[b] = true; for (const l in z.locks) z.locks[l] = 99; for (let y = 76; y < 86; y++) for (let x = 54; x < 82; x++) { z.tiles[S.key(x, y)] = 'rock'; delete z.nodes[S.key(x, y)]; }
  z.machines = { 1: { id: 1, kind: 'crate', x: 60, y: Y, store: {}, cd: 0, box: { ...box } }, 2: { id: 2, kind, x: 62, y: Y, store: {}, cd: 0, ...(kind === 'kettle' ? {} : { recipe: { pot: 'bronze', furnace: 'copper', compressor: 'seedoil' }[kind], queue: 0, left: 0, auto: true }), ...o }, 3: { id: 3, kind: 'crate', x: 64, y: Y, store: {}, cd: 0, box: {} } }; z.nextId = 90;
  z.tubes = { [k(61)]: { sides: { 0: 'out' } }, [k(63)]: { sides: { 1: 'in' } } }; q.x = 80.5; q.y = 84.5; return z; };
const run = (z, n) => { for (let i = 0; i < n * 20; i++) S.tick(z, .05, []); }, got = z => z.machines[3].box, left = z => z.machines[1].box;
// furnace set to copper, no copper ore anywhere
{ const z = world('furnace', { ironore: 6, sand: 4, tinore: 2, coal: 6 }); run(z, 60); assert.deepEqual(got(z), { iron: 3, glass: 2, tin: 1 }); assert.deepEqual(left(z), {}); }
// turns: both get made early on, neither waits for the other to run out
{ const z = world('furnace', { ore: 40, ironore: 40, coal: 40 }); run(z, 50); const g = got(z); assert(g.copper >= 4 && g.iron >= 4 && Math.abs(g.copper - g.iron) <= 1, JSON.stringify(g)); }
// foundry on bronze makes silver's moonsilver and steel only with the metal and volts for it, and is never stuck on what it can't do
{ const z = world('pot', { iron: 5, coal: 5, oil: 5, copper: 2, tin: 2 }); run(z, 60); assert.deepEqual(got(z), { bronze: 4 }); assert.equal(left(z).iron, 5); }
{ const z = world('pot', { iron: 4, stormite: 4, copper: 3, tin: 3, coal: 9 }, { v: 2 }); z.machines[4] = { id: 4, kind: 'dynamo', x: 62, y: Y + 1, v: 0, store: {}, fuel: 20, burn: 0, cd: 0 }; run(z, 60); assert.equal(got(z).bronze, 6, JSON.stringify([got(z), z.machines[2]])); assert.equal(left(z).stormite, 4, 'too few volts for skysteel, so it is left alone'); }
{ const z = world('pot', { iron: 3, coal: 6, seedoil: 4, oil: 1, copper: 2, tin: 2 }, { v: 1 }); Object.assign(R.POWER, { coal: 4 }); z.machines[4] = { id: 4, kind: 'dynamo', x: 62, y: Y + 1, v: 1, store: {}, fuel: 20, burn: 0, cd: 0 }; run(z, 90); assert.equal(got(z).steel, 3, JSON.stringify([got(z), left(z)])); assert.equal(got(z).bronze, 4); }
// a part missing for one recipe holds up nothing else, and nothing is taken for it
{ const z = world('pot', { copper: 9, coal: 9, silver: 2 }); run(z, 20); assert.deepEqual(left(z), { copper: 9, coal: 9, silver: 2 }); left(z).tin = 1; run(z, 15); assert.deepEqual(got(z), { bronze: 2 }); }
{ const z = world('compressor', { seed: 6, fish: 4, sap: 1, wood: 2 }); run(z, 60); assert.deepEqual(got(z), { oil: 2, sapbrick: 3, seedoil: 2 }); }
// by hand as before: a loaded batch is finished first, the switch still works, and nothing unknown is made
{ const z = world('furnace', { sand: 8, coal: 8 }, { queue: 6, batch: 6 }); run(z, 10); assert.equal(z.machines[2].recipe, 'copper'); assert.equal(left(z).sand, 8); run(z, 50); assert.equal(got(z).copper, 6); assert.equal(got(z).glass, 4); }
{ const z = world('furnace', { sand: 8, coal: 8 }, { auto: false }); run(z, 20); assert.deepEqual(got(z), {}); }
{ const z = world('furnace', { ironore: 8, coal: 8 }); z.found.pit = false; run(z, 20); assert.deepEqual(got(z), {}); }
// electric kettles: any meal, the one it keeps first; a plain kettle takes nothing
{ const z = world('kettle', { fish: 4, wheat: 2, melon: 2 }, { v: 1 }); run(z, 150); const g = got(z); assert.equal(Object.values(g).reduce((a, b) => a + b, 0), 6, JSON.stringify([g, left(z)])); assert.deepEqual(left(z), {}); assert(Object.keys(g).every(i => R.mealOf(i))); }
{ const z = world('kettle', { fish: 9, wheat: 9, egg: 2, milk: 2 }, { v: 1, dish: { a: 'milk', b: 'egg', n: 3, each: 2 } }); run(z, 3); const q = z.machines[2].pots[0]; assert.deepEqual([q.a, q.b].sort(), ['egg', 'milk']); run(z, 300); assert(Object.keys(got(z)).length > 1); }
{ const z = world('kettle', { fish: 9, wheat: 9 }); run(z, 30); assert.deepEqual(left(z), { fish: 9, wheat: 9 }); }
// older worlds: foundries and compressors are switched on once, furnaces stay as set
{ const z = world('pot', {}, { auto: false }); z.machines[5] = { id: 5, kind: 'furnace', x: 70, y: Y, store: {}, cd: 0, recipe: 'copper', queue: 0, left: 0, auto: false }; const d = JSON.parse(pack(z)), auto = (w, kind) => Object.values(w.machines).find(m => m.kind === kind).auto; assert.equal(auto(unpack(JSON.stringify(d)).s, 'pot'), false); delete d.s.pipeAny; const w = unpack(JSON.stringify(d)).s; assert.equal(auto(w, 'pot'), true); assert.equal(auto(w, 'furnace'), false); }
console.log('any recipe by pipe ok');
