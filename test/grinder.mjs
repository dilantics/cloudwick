// The mob grinder: who can be picked, how fast, and that nothing walks or counts as fighting.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Gr from '../js/grinder.js'; import { pack, unpack } from '../js/save.js';
const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
function rig(isle, v = 0, o = {}) {
  const s = S.newWorld(5), p = S.join(s, 'a'), I = R.ISLANDS[isle], X = I.cx, Y = I.cy; s.driftIn = s.skyNext = 1e9; for (const k in R.ISLANDS) s.found[k] = true; for (const k in R.BOSSES) s.beaten[k] = true; s.met = {}; for (const k in R.FOES) s.met[k] = 1; for (const m in R.MINES) s.mines[m] = { done: R.FLOORS, n: 0 }; s.tool = s.sword = 8; s.pack = 3; o.world?.(s);
  for (let b = -4; b < 5; b++) for (let a = -4; a < 5; a++) { s.tiles[S.key(X + a, Y + b)] ||= 'turf'; delete s.nodes[S.key(X + a, Y + b)]; } s.nextId = 99; const add = (id, kind, x, y, q = {}) => s.machines[id] = { id, kind, x: X + x, y: Y + y, store: {}, cd: 0, ...q }, m = add(2, 'grinder', 0, 0, v ? { v } : {}); if (o.power !== false) add(4, 'dynamo', 0, 3, { fuel: 50, burn: 0, v: o.dyn ?? 5 });
  p.x = R.SPAWN.x; p.y = R.SPAWN.y; const ev = [], run = (secs, dt = .1) => { for (let t = 0; t < secs - 1e-6; t += dt) { S.tick(s, dt, ev); if (s.machines[4]) s.machines[4].fuel = 50; } }, act = a => { const e = []; S.act(s, 'a', a, e); return e.find(q => q.e === 'no')?.why ?? null; }, by = () => { p.x = X + .5; p.y = Y + 1.5; }; return { s, p, m, add, run, act, ev, X, Y, by };
}
// ---- every creature it offers gives what a blade would get, at its pace, and no boss is among them
{ let n = 0; for (const isle in R.ISLANDS) { const I = R.ISLANDS[isle]; if (!I.foes || I.boss || I.floor) continue; const w = rig(isle); for (const o of Gr.choices(w.s, w.m)) { const F = R.FOES[o.k]; assert(!F.boss && !F.elite, o.k); w.m.store = {}; w.m.left = 0; w.ev.length = 0; Gr.want(w.s, w.m, o.k); w.run(41); const k = F.big ? 2 : 4, want = {}; for (const [i, q] of Gr.leaves(o)) want[i] = (want[i] || 0) + q * k; assert.deepEqual(w.m.store, want, o.k); n++; } } console.log(n, 'creatures work'); }
// ---- 6, 8.6 and 12 a minute, in small ticks and in whole seconds
for (const dt of [.1, 1]) [6, 60 / 7, 12].forEach((want, v) => { const w = rig('pit', v); Gr.want(w.s, w.m, 'snuff'); w.run(600, dt); assert(Math.abs(w.m.store.dust / 10 - want) < .15, `${v}: ${w.m.store.dust / 10}`); });
// ---- no fight: no creatures, no kills, no locks
{ const w = rig('pit', 2), q = () => JSON.stringify([w.s.kills, w.s.locks, w.s.beaten, w.p.skills.combat, w.s.magic?.count]), was = q(); Gr.want(w.s, w.m, 'snuff'); w.run(120); assert.equal(q(), was); assert(!w.s.foes.some(f => f.isle === 'pit') && !w.m.lured); }
// ---- needs its volts, a pick, and room
{ const w = rig('pit', 0, { power: false }); Gr.want(w.s, w.m, 'snuff'); w.run(60); assert.equal(sum(w.m.store), 0); }
{ const w = rig('pit', 1, { dyn: 3 }); Gr.want(w.s, w.m, 'snuff'); w.run(60); assert.equal(sum(w.m.store), 0, 'too few volts'); }
{ const w = rig('pit'); w.run(60); assert.equal(sum(w.m.store), 0); assert.equal(w.s.machines[4].burn, 0, 'no coal for nothing'); }
{ const w = rig('pit'); Gr.want(w.s, w.m, 'snuff'); w.m.store.dust = 300; w.run(60); assert.equal(w.m.store.dust, 300); }
// ---- only what was beaten, and mine creatures only once the mine is cleared
{ const w = rig('pit', 0, { world: s => { s.met = {}; s.mines = {}; } }), ks = () => Gr.choices(w.s, w.m).map(o => o.k); assert.deepEqual(ks(), []); w.s.met.snuff = 1; assert.deepEqual(ks(), ['snuff']); Gr.want(w.s, w.m, 'quarry_brute'); assert(!w.m.wants); w.s.mines.quarry = { done: 2, n: 0 }; assert.equal(ks().length, 1); w.s.mines.quarry.done = 3; assert.deepEqual(ks(), ['snuff', 'quarry_snuff', 'quarry_brute']); }
// ---- placing, picking, pipes, saves, taking it all
{ const w = rig('marsh'); w.s.machines = {}; w.s.inv.grinder = 1; w.by(); assert.match(w.act({ t: 'machine', kind: 'grinder', x: w.X, y: w.Y }), /No creatures/); }
{ const w = rig('pit', 1); w.by(); const z = k => w.act({ t: 'lure', id: 2, kind: k }); z('brute'); assert.equal(w.m.wants, 'brute'); for (const k of ['foreman', '__proto__', 'moth', 5, null]) z(k); assert.equal(w.m.wants, 'brute'); w.p.x = R.SPAWN.x; w.p.y = R.SPAWN.y; w.add(5, 'crate', 2, 0, { box: {} }); w.s.tubes = { [S.key(w.X + 1, w.Y)]: {} }; w.run(60); assert(w.s.machines[5].box.core > 3, 'pipes carry it off');
  const b = unpack(pack(w.s)).s, m = Object.values(b.machines).find(m => m.kind === 'grinder'); assert.equal(m.wants, 'brute'); assert.equal(m.v, 1); w.by(); w.s.tubes = {}; w.m.store = { core: 7 }; const n = w.s.inv.core | 0; w.act({ t: 'empty', id: 2 }); assert.equal(w.s.inv.core, n + 7); assert.equal(w.act({ t: 'unmachine', id: 2 }), null); assert.equal(w.s.inv['grinder+1'], 1); }
// ---- upgrades keep the pick, and the recipe shows after the Long Dark
{ const w = rig('pit'); w.by(); w.s.stage = R.REPAIRS.length; for (const k in R.LOCKS) w.s.locks[k] = 99; Gr.want(w.s, w.m, 'snuff'); for (const U of R.UPGRADES.grinder) for (const i in U.cost) w.s.inv[i] = (w.s.inv[i] || 0) + U.cost[i]; assert.equal(w.act({ t: 'upgrade', id: 2, to: 2 }), null); assert.equal(w.m.v, 2); assert.equal(w.m.wants, 'snuff'); }
{ const s = S.newWorld(3); S.join(s, 'a'); for (const k in R.ISLANDS) s.found[k] = true; for (const k in R.BOSSES) s.beaten[k] = k !== 'longdark' || undefined; delete s.beaten.longdark; assert(!S.unlocked(s, R.CRAFT.grinder)); s.beaten.longdark = true; assert(S.unlocked(s, R.CRAFT.grinder)); }
console.log('mob grinder ok');
