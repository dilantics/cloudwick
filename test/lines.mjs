// Cables and wires on one line each.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Ab from '../js/about.js';
const world = () => { const s = S.newWorld(5), p = S.join(s, 'a'); for (const k in R.ISLANDS) s.found[k] = true; for (const k in R.BOSSES) s.beaten[k] = true; for (const k in R.LOCKS) s.locks[k] = R.LOCKS[k].n; s.tool = 9; s.pack = 3; s.had = {}; for (const i in R.ITEMS) s.had[i] = 1; s.machines = { 900: { id: 900, kind: 'bench', x: p.x | 0, y: p.y | 0, store: {}, cd: 0 } }; return { s, p }; }, all = Object.values(R.SHELVES).flatMap(h => h.items);
assert.equal(Ab.LINES.length, 4); for (const l of Ab.LINES) { assert(l.every(i => all.includes(i)), 'each is still on a shelf'); const { s } = world(); assert.deepEqual(Ab.tiers(s, l[0]), [...l].reverse()); for (const i of l) assert(Ab.note(i) && Ab.does(i), i); }
assert.deepEqual(Ab.LINES.flat().filter(i => R.POWER.wires[i]).sort(), R.SHELVES.cables.items.filter(i => R.POWER.wires[i]).sort(), 'no cable is left out');
{ const { s } = world(); s.had = { copper: 1, rubber: 1 }; for (const l of Ab.LINES) assert.deepEqual(Ab.tiers(s, l[0]), [l[0]], 'only metals that were held'); s.had = {}; for (const l of Ab.LINES) assert.deepEqual(Ab.tiers(s, l[0]), [l[0]], 'always the next one to aim for'); }
console.log('lines of tiers: ok');
