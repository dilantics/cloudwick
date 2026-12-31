// node test/tap-first.mjs: the first hit on a tapped tree takes only the tap.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js';
const K = S.key, HP = R.NODES.tree.hp, up = n => n?.k === 'tree' && n.t <= 0;
for (const tool of Object.keys(R.TOOLS).map(Number)) {
  const z = S.newWorld(3), q = S.join(z, 'a'), ev = []; z.driftIn = z.skyNext = 1e9; z.machines = {}; z.nextId = 100;
  for (let y = 78; y < 90; y++) for (let x = 56; x < 80; x++) { z.tiles[K(x, y)] = 'turf'; delete z.nodes[K(x, y)]; }
  z.tool = tool; if (tool) { z.inv['tool' + tool] = 1; S.act(z, 'a', { t: 'hold', item: 'tool' + tool }, ev); } q.x = 66.5; q.y = 82.5;
  const tree = (x, y) => z.nodes[K(x, y)] = { k: 'tree', planted: 1, hp: HP, t: 0 }, has = i => z.drops.filter(d => d.item === i).reduce((n, d) => n + d.n, 0) + (z.inv[i] || 0), taps = () => Object.keys(z.machines).length, run = n => { for (let i = 0; i < n * 20; i++) S.tick(z, .05, ev); }, mine = (x, y) => S.act(z, 'a', { t: 'mine', x, y }, ev);
  // Four trees in a block: one plain, three tapped.
  const plain = tree(65, 81), a = tree(66, 81), b = tree(67, 81), c = tree(66, 80); let id = 1; for (const [x, y] of [[66, 81], [67, 81], [66, 80]]) z.machines[id] = { id: id++, kind: 'tap', x, y, store: id === 2 ? { sap: 1 } : {}, cd: 0 }; // only the tap that gets hit holds sap: standing close empties the others
  const wood = has('wood'), t0 = has('tap'), sap = has('sap');
  mine(66, 81); mine(66, 81); run(15); // a double click before the first swing is still one hit
  assert.equal(taps(), 2, 'only that tap, tool ' + tool); assert.equal(has('tap'), t0 + 1); assert.equal(has('sap'), sap + 1); assert.equal(has('wood'), wood);
  for (const n of [plain, a, b, c]) { assert.ok(up(n)); assert.equal(n.hp, HP, 'every tree is whole, tool ' + tool); } assert.equal(q.mine, null);
  mine(66, 81); run(20); assert.ok(!up(z.nodes[K(66, 81)]), 'the new hit fells it, tool ' + tool); assert.ok(has('wood') > wood); assert.equal(taps(), 2); assert.equal(b.hp, HP); assert.equal(c.hp, HP); assert.equal(has('tap'), t0 + 1);
  // A tap hung on a tree that is being chopped: it comes off, and the chopping stops there.
  const d = tree(65, 83); mine(65, 83); run(.1); if (up(z.nodes[K(65, 83)]) && tool < 2) { const hp = d.hp; z.machines[9] = { id: 9, kind: 'tap', x: 65, y: 83, store: {}, cd: 1e9 }; run(10); assert.equal(taps(), 2); assert.equal(d.hp, hp); assert.ok(up(d)); }
}
console.log('tap first ok');
