// Meals pile up without a limit. One stays in the kettle only while the bag has no free square, and the game says so.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import { pack, unpack } from '../js/save.js';
const k = R.mealKey('wheat', 'egg');
const at = (have, far = 1.6, n = 3) => { const s = S.newWorld(3), p = S.join(s, 'a'), ev = []; s.driftIn = 1e9; for (let x = 58; x < 70; x++) for (let y = 71; y < 78; y++) { s.tiles[S.key(x, y)] = 'turf'; delete s.nodes[S.key(x, y)]; } for (const id in s.machines) delete s.machines[id]; s.foes = []; if (have) s.inv[k] = have; p.x = 65.5 - far; p.y = 74.5; s.machines[91] = { id: 91, kind: 'kettle', x: 65, y: 74, cd: 0, store: { [k]: n } }; return { s, p, ev, run: secs => { for (let i = 0; i < secs * 20; i++) S.tick(s, .05, ev); return ev.filter(e => e.e === 'full'); }, left: () => s.machines[91].store[k] || 0 }; };
for (const have of [0, 8, 9, 18, 500]) { const w = at(have); assert.equal(w.run(1).length, 0); assert.equal(w.s.inv[k], have + 3); assert.equal(w.left(), 0); assert.equal(unpack(pack(w.s)).s.inv[k], have + 3); }
{ const w = at(0, 2.2); w.run(1); assert.equal(w.left(), 0, 'as far as the button shows'); const o = at(0, 2.5); o.run(1); assert.equal(o.left(), 3); }
// a full bag
{ const fill = w => { for (const i of Object.keys(R.ITEMS)) { if (S.kinds(w.s) >= S.roomIn(w.s)) break; if (!R.ITEMS[i].gear && !R.ARMOR[i] && !/crate|^nap/.test(i)) w.s.inv[i] ||= 1; } }; const w = at(0); fill(w); const l = w.run(2); assert.equal(w.left(), 3); assert.deepEqual([l.length, l[0].item, l[0].n], [1, k, 3]); w.s.inv.bread = 0; const i = Object.keys(w.s.inv).find(i => w.s.inv[i] === 1); w.s.inv[i] = 0; w.run(1); assert.equal(w.left(), 0, 'a free square is enough'); const h = at(30); fill(h); h.run(1); assert.equal(h.s.inv[k], 33, 'and a meal already in the bag needs none'); }
// out of a chest, all at once
{ const w = at(20, 1.6, 0); w.s.machines[92] = { id: 92, kind: 'crate', x: 64, y: 75, box: { [k]: 40 }, store: {}, cd: 0 }; S.act(w.s, 'a', { t: 'stow', id: 92, item: k, out: true }, []); assert.equal(w.s.inv[k], 60); }
// Big portions
{ const eat = lv => { const w = at(1, 1.6, 0); w.p.skills.cooking = lv ? R.LEVELS[lv - 1] : 0; S.act(w.s, 'a', { t: 'eat', kind: k }, []); const t = w.p.until - w.s.time; assert(Math.abs(t - S.mealTime(w.s, w.p, 'wheat', 'egg')) < .01); return t / S.more(w.p, 'cooking'); }; assert(Math.abs(eat(9) - 480) < .01); assert(Math.abs(eat(10) - 720) < .01); }
console.log('meals pile up ok');
