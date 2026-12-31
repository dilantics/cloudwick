// The wellspring: locked until Water magic, then water for every bucket and can, anywhere.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import { pack, unpack } from '../js/save.js'; import { CoopHost, GuestHost, guestId } from '../js/coop.js';
const setup = () => { const s = S.newWorld(11), p = S.join(s, 'a'); s.driftIn = s.skyNext = 1e9; for (const k in s.nodes) if (!s.nodes[k].gen) delete s.nodes[k]; p.x = 64.5; p.y = 75.4; s.pack = 3; s.tool = 3; s.kit = { tool: 3, sword: 0 }; s.machines[900] = { id: 900, kind: 'bench', x: 63, y: 75, store: {}, cd: 0 }; S.tidy(s); return { s, p, no: a => S.act(s, 'a', a).find(e => e.e === 'no')?.why }; };
{ // making one
  const { s, no } = setup(); for (const k of ['quarry', 'pit', 'dunes', 'reef']) s.found[k] = true; Object.assign(s.inv, { stone: 40, pearl: 4, waterbucket: 2 }); no({ t: 'craft', kind: 'wellspring', n: 1 }); assert.equal(s.inv.wellspring | 0, 0, 'not before Water magic'); assert(!S.unlocked(s, R.CRAFT.wellspring));
  (s.magic ||= { glass: 1, awake: {}, quest: {}, count: {}, own: {}, xp: {} }).awake.wind = 1; assert(!S.unlocked(s, R.CRAFT.wellspring), 'another element is not enough'); s.magic.awake.water = 1; assert(S.unlocked(s, R.CRAFT.wellspring)); assert.equal(no({ t: 'craft', kind: 'wellspring', n: 1 }), undefined); assert.equal(s.inv.wellspring, 1); assert.equal(s.inv.bucket, 2, 'the buckets come back'); assert.equal(s.inv.waterbucket, 0); assert.equal(s.inv.pearl, 0);
}
const spot = (s, n = 0) => { const l = []; for (let y = 71; y < 79; y++) for (let x = 60; x < 69; x++) if (!S.whyNotMachine(s, 'crate', x, y, {}) && Math.hypot(x - 64, y - 75) < 4 && Math.hypot(x - 64, y - 75) > 1.2) l.push([x, y]); return l[n]; };
{ // using it
  const { s, p, no } = setup(), [x, y] = spot(s); s.inv.wellspring = 1; assert.equal(no({ t: 'machine', kind: 'wellspring', x, y }), undefined); const m = Object.values(s.machines).find(m => m.kind === 'wellspring'); assert(m); assert.equal(S.waterAt(s, x, y), 'spring');
  for (let i = 0; i < 5; i++) { s.inv.bucket = 9; s.inv.waterbucket = 0; assert.equal(no({ t: 'scoop', x, y }), undefined); assert.equal(s.inv.waterbucket, 9, 'fills every bucket, every time'); assert(s.machines[m.id]); }
  const can = R.CAN_IDS[0]; s.inv[can] = 1; s.wear[can] = 1; assert.equal(no({ t: 'water', x, y, kind: can }), undefined); assert.equal(S.canLeft(s, can), R.CANS[can].holds, 'and cans');
  const n = unpack(pack(s)).s; assert.equal(Object.values(n.machines).filter(m => m.kind === 'wellspring').length, 1); assert.equal(S.waterAt(n, x, y), 'spring'); assert.equal(no({ t: 'unmachine', id: m.id }), undefined); assert.equal(s.inv.wellspring, 1); assert.equal(S.waterAt(s, x, y), null);
}
{ // beds around it are wet, far from any other water
  const { s } = setup(); let at = null; for (let y = 20; y < 260 && !at; y++) for (let x = 4; x < R.W - 4 && !at; x++) if (!S.wet(s, x, y)) at = [x, y]; const [x, y] = at; s.machines[950] = { id: 950, kind: 'wellspring', x: x + 1, y, store: {}, cd: 0 }; assert(S.wet(s, x, y)); assert(!S.wet(s, x - R.WET - 1, y) || x < R.WET + 2);
}
{ // beside lava: stone, but only one block for each lava, even with four of them
  const { s } = setup(); for (const id in s.machines) delete s.machines[id]; for (let y = 40; y < 47; y++) for (let x = 8; x < 15; x++) s.tiles[S.key(x, y)] = 'rock'; s.machines[950] = { id: 950, kind: 'lava', x: 11, y: 43, store: {}, cd: 0 }; const gens = () => Object.keys(s.nodes).filter(k => s.nodes[k].gen).length;
  S.generators(s); assert.equal(gens(), 0); [[2, 0], [-2, 0], [0, 2], [0, -2]].forEach(([a, b], i) => { s.machines[951 + i] = { id: 951 + i, kind: 'wellspring', x: 11 + a, y: 43 + b, store: {}, cd: 0 }; S.generators(s); assert.equal(gens(), 1); }); for (let i = 0; i < 4; i++) delete s.machines[951 + i]; S.generators(s); assert.equal(gens(), 0);
}
{ // a friend fills up at it
  const mail = [], pipe = () => ({ onmessage: null, send(m) { mail.push([this.to, JSON.stringify(m)]); return true; }, close() {} }), a = pipe(), b = pipe(); a.to = b; b.to = a; const s = S.newWorld(7); S.join(s, 'p1'); s.driftIn = 1e9; for (const k in s.nodes) if (!s.nodes[k].gen) delete s.nodes[k];
  const h = new CoopHost(s, 'p1', a, () => {}), g = new GuestHost(guestId('abc-123-def'), b, () => {}); g.hi(); const run = n => { for (let i = 0; i < n * 30; i++) { for (const [to, t] of mail.splice(0)) to.onmessage?.(JSON.parse(t)); h.step(1 / 30); g.step(1 / 30); } }; run(1);
  const [x, y] = spot(s); S.as(s, g.me, () => { s.inv.wellspring = 1; s.inv.bucket = 3; }); run(1); g.send(g.me, { t: 'machine', kind: 'wellspring', x, y }); run(1); assert.equal(S.waterAt(g.state, x, y), 'spring'); g.send(g.me, { t: 'scoop', x, y }); run(1); S.as(s, g.me, () => assert.equal(s.inv.waterbucket, 3)); assert(Object.values(s.machines).some(m => m.kind === 'wellspring'));
}
console.log('wellspring ok');
