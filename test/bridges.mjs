// Wooden bridges: you walk over, and the water stays.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Mk from '../js/makers.js'; import { pack, unpack } from '../js/save.js'; import { CoopHost, GuestHost, guestId } from '../js/coop.js'; import * as Gr from '../js/green.js'; import * as Mi from '../js/mirror.js';
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], { W } = R, xy = k => [k % W, k / W | 0];
const world = seed => { const s = S.newWorld(seed), p = S.join(s, 'a'); s.driftIn = s.skyNext = 1e9; for (const k in R.ISLANDS) s.found[k] = true; s.pack = 3; s.stage = R.REPAIRS.length; s.tool = 3; s.kit = { tool: 3, sword: 0 }; S.tidy(s); const no = a => S.act(s, 'a', a).find(e => e.e === 'no')?.why; return { s, p, no, run: n => { const ev = []; for (let i = 0; i < n * 20; i++) S.tick(s, .05, ev); return ev; } }; };
// Home joined to a lake by a path of stone, wherever that lake is: a shore tile, and the lake tile beside it.
function shore(w, id) { const { s, p } = w; for (const q in S.LAKE) { if (S.LAKE[q] !== id) continue; const [x, y] = xy(+q), l = D4.map(([a, b]) => [x - a, y - b, a, b]).find(([a, b, u, v]) => S.MAP.land[S.key(a, b)] && [1, 2, 3].every(i => S.LAKE[S.key(a + u * i, b + v * i)] === id)); if (!l) continue; for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { const n = s.nodes[S.key(l[0] - 4 + i, l[1] - 4 + j)]; if (n) n.t = 999; } p.x = l[0] + .5; p.y = l[1] + .5; road(s, l[0], l[1]); return l; } throw Error('no shore ' + id); }
// The quickest way over open sky, laid in stone.
function road(s, tx, ty) { const from = S.reachSet({ ...s, _reach: null }), prev = new Map(), t = S.key(tx, ty), q = [...from]; for (const k of q) prev.set(k, null); for (const k of q) { if (k === t) break; const [x, y] = xy(k); for (const [a, b] of D4) { const n = S.key(x + a, y + b); if (x + a < 1 || y + b < 3 || x + a >= W - 1 || prev.has(n) || S.LAKE[n]) continue; prev.set(n, k); q.push(n); } } let k = t; assert(prev.has(t)); while (k != null) { const [x, y] = xy(k); if (!S.tileAt(s, x, y)) s.tiles[k] = 'rock'; k = prev.get(k); } s._reach = null; }
const dig = (w, x, y) => { assert.equal(w.no({ t: 'mine', x, y, floor: true }), undefined); return w.run(6).find(e => e.e === 'no')?.why; };

let lakes = 0; for (const id of new Set(Object.values(S.LAKE))) { // every lake there is
  const w = world(4), { s, p, no } = w, [x, y, u, v] = shore(w, id), at = i => [x + u * i, y + v * i], [a, b] = at(1); Object.assign(s.inv, { stone: 9, plank: 9, bridge: 9, bucket: 3, rod: 1 });
  assert(S.reachSet(s).has(S.key(x, y)) && S.lit(s, a, b), id); lakes++;
  for (const kind of ['rock', 'plank', 'turf']) { s.inv.turf = 3; assert.match(no({ t: 'tile', kind, x: a, y: b }), /wooden bridge/, id); } assert.equal(s.inv.stone, 9);
  for (let i = 1; i < 4; i++) { assert.equal(no({ t: 'tile', kind: 'bridge', x: at(i)[0], y: at(i)[1] }), undefined, id + i); } assert.equal(s.inv.bridge, 6); assert.match(no({ t: 'tile', kind: 'bridge', x: a, y: b }), /already/);
  for (let i = 1; i < 4; i++) { const [c, d] = at(i); assert.equal(S.tileAt(s, c, d), 'bridge'); assert.equal(S.lakeAt(s, c, d), id, 'still a lake'); assert.deepEqual(S.watersAt(s, c + .5, d + .5), { region: id, lake: true }); assert.equal(S.waterAt(s, c, d), 'lake'); assert(S.reachSet(s).has(S.key(c, d))); }
  if (id !== 'home') { s.inv.bucket = 2; s.inv.waterbucket = 0; assert.equal(no({ t: 'scoop', x: a, y: b }), undefined); assert.equal(s.inv.waterbucket, 1, 'one bucket fills through the boards'); assert.equal(S.lakeAt(s, a, b), null); assert.equal(no({ t: 'pour', x: a, y: b }), undefined); assert.equal(S.lakeAt(s, a, b), id); }
  assert.equal(no({ t: 'cast', x: a + .5, y: b + .5 }), undefined); assert(p.line, 'a line goes down through the boards'); w.run(.2); assert(p.line); p.line = null;
  // walking out along it
  s.foes = []; p.safe = 99; no({ t: 'move', dx: u, dy: v }); for (let i = 0; i < 25; i++) S.tick(s, .05, []); no({ t: 'move', dx: 0, dy: 0 }); assert(S.bridgeAt(s, Math.floor(p.x), Math.floor(p.y)), id + ' walked out');
  const n = unpack(pack(s)).s; for (let i = 1; i < 4; i++) { assert(S.bridgeAt(n, ...at(i))); assert.equal(S.lakeAt(n, ...at(i)), id); }
}
console.log(lakes, 'lakes can be crossed and fished');

{ // taking it up, what stands on it, what it holds
  const w = world(4), { s, p, no } = w, [x, y, u, v] = shore(w, 'reef'), at = i => [x + u * i, y + v * i], [a, b] = at(1); Object.assign(s.inv, { bridge: 9, rail: 3, bench: 1, stone: 9, sapling: 1, pipe: 3 });
  for (let i = 1; i < 3; i++) assert.equal(no({ t: 'tile', kind: 'bridge', x: at(i)[0], y: at(i)[1] }), undefined);
  assert.match(no({ t: 'machine', kind: 'bench', x: a, y: b }), /too light/); assert.equal(no({ t: 'floor', kind: 'rail', x: a, y: b }), undefined, 'rails can cross'); assert.match(dig(w, a, b) || '', /cut off/); assert(S.bridgeAt(s, a, b));
  s.inv.rail = 0; assert.equal(dig(w, ...at(2)), undefined); assert(!S.bridgeAt(s, ...at(2))); assert.equal(S.lakeAt(s, ...at(2)), 'reef'); assert.equal(dig(w, a, b), undefined); w.run(1); assert(!S.bridgeAt(s, a, b)); assert.equal(s.floors[S.key(a, b)], undefined); assert.equal(s.inv.bridge + s.drops.filter(d => d.item === 'bridge').reduce((n, d) => n + d.n, 0), 9); assert.equal(s.inv.rail + s.drops.filter(d => d.item === 'rail').length, 1);
  const sky = (() => { for (const k of S.reachSet(s)) { const [c, d] = xy(k); if (Math.hypot(c + .5 - p.x, d + .5 - p.y) > 8) continue; for (const [e, f] of D4) if (!S.tileAt(s, c + e, d + f) && !S.LAKE[S.key(c + e, d + f)]) return [c + e, d + f]; } })(); if (sky) assert.match(S.whyNotTile(s, 'bridge', ...sky), /over water/); assert.match(S.whyNotTile(s, 'bridge', x, y), /land here/);
  // recipe: in the bag, from wood alone
  assert(R.CRAFT.bridge.hand); s.inv.plank = 4; s.inv.stick = 2; const had = s.inv.bridge; assert.equal(no({ t: 'craft', kind: 'bridge', n: 2 }), undefined); assert.equal(s.inv.bridge, had + 4);
}
{ // a lake somebody has already covered: blocks come off and the water is back, or a bridge takes their place
  let w = world(4); const [x, y, u, v] = shore(w, 'reef'), at = i => [x + u * i, y + v * i], ks = [1, 2, 3].map(i => S.key(...at(i))); ks.forEach((k, i) => { w.s.tiles[k] = ['rock', 'plank', 'turf'][i]; }); w.s.nodes[ks[2]] = { k: null, hp: 0, t: 50 };
  const s = unpack(pack(w.s)).s, p = s.players.a; w = { ...w, s, p, no: a => S.act(s, 'a', a).find(e => e.e === 'no')?.why, run: n => { const ev = []; for (let i = 0; i < n * 20; i++) S.tick(s, .05, ev); return ev; } }; s.tool = 3; S.tidy(s);
  assert(S.covered(s, ...at(1))); assert.equal(S.lakeAt(s, ...at(1)), null); Object.assign(s.inv, { bridge: 5, bench: 1, plank: 0, turf: 0, stone: 0 });
  s.machines[950] = { id: 950, kind: 'crate', x: at(1)[0], y: at(1)[1], store: {}, cd: 0 }; assert.match(w.no({ t: 'tile', kind: 'bridge', x: at(1)[0], y: at(1)[1] }), /machine/); delete s.machines[950];
  s.beds[ks[2]] = { crop: null, t: 0, wet: 0 }; assert.match(w.no({ t: 'tile', kind: 'bridge', x: at(3)[0], y: at(3)[1] }), /bed/); delete s.beds[ks[2]];
  assert.equal(w.no({ t: 'tile', kind: 'bridge', x: at(2)[0], y: at(2)[1] }), undefined); assert.equal(s.inv.plank, 1, 'the block comes back'); assert.equal(s.tiles[ks[1]], undefined); assert.equal(S.lakeAt(s, ...at(2)), 'reef');
  assert.equal(w.no({ t: 'tile', kind: 'bridge', x: at(1)[0], y: at(1)[1] }), undefined, 'even the block that joins the rest to land'); assert.equal(s.inv.stone, 1); p.x = at(2)[0] + .5; p.y = at(2)[1] + .5; assert.equal(dig(w, ...at(3)), undefined); assert.equal(S.lakeAt(s, ...at(3)), 'reef', 'or just take the block away');
}
{ // over poured pools
  const w = world(6), { s, p, no } = w; let spot = null; for (const k of S.reachSet(s)) { const [x, y] = xy(k); if (Math.hypot(x - 64, y - 74) < 9 && [0, 1, 2].every(i => !S.whyNotPour(s, x + i, y)) && S.tileAt(s, x, y - 1) && S.tileAt(s, x, y + 1)) { spot = [x, y]; break; } } assert(spot); const [x, y] = spot; for (const k in s.nodes) if (!s.nodes[k].gen && Math.hypot(k % W - x, (k / W | 0) - y) < 4) s.nodes[k].t = 999; p.x = x + .5; p.y = y - .6;
  const was = S.tileAt(s, x, y); Object.assign(s.inv, { waterbucket: 1, bridge: 2, stone: 3 }); p.y = y - .9; assert.equal(no({ t: 'pour', x, y }), undefined); assert.match(no({ t: 'tile', kind: 'rock', x, y }), /Scoop/); assert.equal(no({ t: 'tile', kind: 'bridge', x, y }), undefined);
  assert.equal(S.tileAt(s, x, y), 'bridge'); assert(S.poured(s, x, y)); s.inv.bucket = 1; assert.equal(no({ t: 'scoop', x, y }), undefined); assert.equal(S.tileAt(s, x, y), 'bridge', 'the bridge stays'); assert(!S.poured(s, x, y)); assert.equal(no({ t: 'pour', x, y }), undefined); const n = unpack(pack(s)).s; assert(S.bridgeAt(n, x, y) && S.poured(n, x, y)); assert.equal(dig(w, x, y), undefined); assert(S.poured(s, x, y)); assert.equal(S.tileAt(s, x, y), null); assert.equal(no({ t: 'scoop', x, y }), undefined); assert.equal(S.tileAt(s, x, y), was);
}
{ // a net or a line on a lake that is bridged all over still catches, and made-up saves can't make bridges out of nothing
  const w = world(4), { s, p, no } = w, [x, y, u, v] = shore(w, 'reef'); s.bridges = {}; for (const q in S.LAKE) if (S.LAKE[q] === 'reef') s.bridges[q] = 1; const a = x + u * 2, b = y + v * 2; assert.equal(S.buried(s, a, b), D4.every(([c, d]) => S.tileAt(s, a + c, b + d)) && [[1, 1], [1, -1], [-1, 1], [-1, -1]].every(([c, d]) => !!S.tileAt(s, a + c, b + d))); s.inv.rod = 1; assert.equal(no({ t: 'cast', x: a + .5, y: b + .5 }), undefined); assert(p.line);
  assert.equal(Mk.whyNot(s, 'driftnet', x, y), null); const o = JSON.parse(pack(s)); o.s.bridges = { [S.key(64, 74)]: 1, 5: 1, x: 1, [-3]: 1, [S.key(a, b)]: 1 }; const n = unpack(JSON.stringify(o)).s; assert.deepEqual(Object.keys(n.bridges).map(Number), [S.key(a, b)]);
}
{ // a friend lays one too, and sees it
  const mail = [], pipe = () => ({ onmessage: null, send(m) { mail.push([this.to, JSON.stringify(m)]); return true; }, close() {} }), a = pipe(), b = pipe(); a.to = b; b.to = a; const s = S.newWorld(7); S.join(s, 'p1'); s.driftIn = 1e9; for (const k in R.ISLANDS) s.found[k] = true; s.stage = R.REPAIRS.length; s.pack = 3;
  const h = new CoopHost(s, 'p1', a, () => {}), g = new GuestHost(guestId('abc-123-def'), b, () => {}); g.hi(); const run = n => { for (let i = 0; i < n * 30; i++) { for (const [to, t] of mail.splice(0)) to.onmessage?.(JSON.parse(t)); h.step(1 / 30); g.step(1 / 30); } }; run(1); const me = g.me, [x, y, u, v] = shore({ s, p: s.players[me] }, 'reef');
  h.to = [x + .5, y + .5]; for (const q of [s.players[me], g.state.players[me]]) { q.x = x + .5; q.y = y + .5; } S.as(s, me, () => { s.inv.bridge = 3; }); run(1); g.send(me, { t: 'tile', kind: 'bridge', x: x + u, y: y + v }); run(1);
  assert(S.bridgeAt(s, x + u, y + v), 'in the world'); assert(S.bridgeAt(g.state, x + u, y + v), 'on the friend\u2019s screen'); assert.equal(S.lakeAt(g.state, x + u, y + v), 'reef');
}
console.log('bridges ok');
