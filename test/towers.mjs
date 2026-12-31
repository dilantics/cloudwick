// The wide sky, older worlds in it, and light towers.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import { pack, unpack } from '../js/save.js';
const s = S.newWorld(5), p = S.join(s, 'p1'), B = R.BEACON; s.driftIn = 1e9; s.fresh = false; let ev = []; const act = a => { ev = []; S.act(s, 'p1', a, ev); return ev.find(e => e.e === 'no')?.why; };
{ // a world from the narrow sky comes back tile for tile
  const o = JSON.parse(pack(s)), A = R.OLD_W, k = (x, y) => y * A + x, at = [[70, 80], [139 - 3, 90], [40, 200]]; for (const f of ['tiles', 'nodes', 'beds', 'floors']) o.s[f] = {};
  for (const [x, y] of at) o.s.tiles[k(x, y)] = 'turf'; o.s.floors[k(70, 80)] = 'path'; o.s.beds[k(40, 200)] = { crop: 'wheat', t: 5, wet: 0 }; const cells = [609, 610, 645, 1200]; o.s.seen = cells.map((n, i) => (n - (cells[i - 1] ?? 0)).toString(36)).join('.'); o.rev = 7;
  o.s.machines = { 1: { id: 1, kind: 'lamp', x: 136, y: 90, store: {} } }; o.s.players.p1 = { ...o.s.players.p1, x: 70.5, y: 80.5 };
  const w = unpack(JSON.stringify(o)).s; for (const [x, y] of at) assert.equal(S.tileAt(w, x, y), 'turf'); assert.equal(w.floors[S.key(70, 80)], 'path'); assert.equal(w.beds[S.key(40, 200)].crop, 'wheat'); assert.equal(Object.values(w.machines)[0].x, 136); assert.equal(w.players.p1.x, 70.5);
  assert.deepEqual(Object.keys(w.seen).map(Number), cells.map(n => S.cellOf((n % 35) * 4, (n / 35 | 0) * 4))); const again = unpack(pack(w)).s; assert.deepEqual(again.tiles, w.tiles); assert.deepEqual(again.seen, w.seen);
}
{ // the sky goes on past the old wall
  s.stage = 5; assert(S.lit(s, 140 + 60, B.y)); s.stage = 3; for (let x = B.x; x < B.x + 112; x++) if (!S.tileAt(s, x, B.y)) s.tiles[S.key(x, B.y)] = 'rock'; s._reach = null; s.tiles[S.key(B.x, B.y + 3)] ||= 'rock';
}
{ // a tower: when, how many, and what it lights
  const x = B.x + 108, y = B.y; Object.assign(s.inv, { lighttower: 3, stone: 99 }); p.x = x + .5; p.y = y + .5;
  s.stage = 2; assert.match(act({ t: 'machine', kind: 'lighttower', x, y }), /third repair/); assert(!S.unlocked(s, R.CRAFT.lighttower)); s.stage = 3; assert(S.unlocked(s, R.CRAFT.lighttower));
  assert(!S.lit(s, x + 12, y)); assert.equal(act({ t: 'machine', kind: 'lighttower', x, y }), undefined); assert(S.lit(s, x + 12, y)); assert(!S.lit(s, x + 17, y));
  assert.match(act({ t: 'machine', kind: 'lighttower', x: x - 2, y }), /feed 1 for now/); s.stage = 4; assert.equal(act({ t: 'machine', kind: 'lighttower', x: x - 2, y }), undefined);
  const m = S.towers(s)[1]; act({ t: 'unmachine', id: m.id }); assert.equal(S.towers(s).length, 1); assert.equal(s.inv.lighttower, 2); s.stage = 3; const r = unpack(pack(s)).s; assert.equal(S.towers(r).length, 1); assert(S.lit(r, x + 12, y));
}
{ // whatever a tower does, it never lights the way to a place the beacon has not reached
  for (let stage = R.TOWER.from; stage < R.WON; stage++) { s.stage = stage; s.machines = {}; for (const id in R.ISLANDS) { const I = R.ISLANDS[id]; if (I.floor || Math.hypot(I.cx - B.x, I.cy - B.y) <= R.LIGHT[stage]) continue;
    s.machines = { 9: { id: 9, kind: 'lighttower', x: I.cx, y: I.cy, store: {} } }; for (let y = I.cy - 30; y < I.cy + 30; y++) for (let x = I.cx - 30; x < I.cx + 30; x++) if (S.lit(s, x, y) && Math.hypot(x - B.x, y - B.y) > R.LIGHT[stage]) for (let b = -3; b < 4; b++) for (let a = -3; a < 4; a++) assert.notEqual(S.isleAt(x + a, y + b), id, `${id} at repair ${stage}`); } }
}
console.log('wide sky and light towers ok');
