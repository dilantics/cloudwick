// The workbench: everything craftable says what it does, and things in tiers open with the best one on top.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Ab from '../js/about.js';
const all = [...Object.keys(R.CRAFT), ...R.TOOLS.map((_, n) => 'tool' + n).slice(1), ...R.SWORDS.map((_, n) => 'sword' + n).slice(1)];
const mute = all.filter(i => Ab.does(i).length < 12 || /undefined|NaN|\[object/.test(Ab.does(i))); assert.deepEqual(mute, [], 'these can be crafted but say nothing about what they do. Give each a blurb where its rules are, or a line in WHY in js/about.js: ' + mute);
for (const i of all) { assert(!/^Make (at|by) |Made at a workbench/.test(Ab.does(i)), i + ' only says how it is made'); assert(Ab.does(i).length < 260, i + ' goes on for too long'); }
// The same for whatever comes out of a furnace or a foundry.
for (const k in R.RECIPES) { const i = R.RECIPES[k].out, t = Ab.does(i); assert(t.length > 12 && t.length < 260 && !/undefined|NaN|,\./.test(t), i + ' comes out of a furnace or pot but says nothing good about itself: give it a line in WHY in js/about.js'); assert(!/^(Smelt|Mix|Cook) \d/.test(t), i + ' only says how it is made'); assert(!/,\./.test(S.source(i)), i); if (R.DISHES[i]) assert.match(t, /For \d+ minutes: /, i + ' leaves out what it does'); }
// No shelf holds something that can't be described.
for (const H of Object.values(R.SHELVES)) for (const i of H.items) assert(all.includes(i), i + ' is on a shelf but has no recipe');
const s = S.newWorld(5); S.join(s, 'a'); s.driftIn = 1e9;
// Uses never give away what is still ahead.
assert(!/steel|storm|skysteel/i.test(Ab.goesInto(s, 'plank'))); assert.match(Ab.goesInto(s, 'plank'), /wooden pickaxe/); assert.match(Ab.goesInto(s, 'gear'), /beacon needs 4/); { const z = S.newWorld(5); S.join(z, 'a'); assert(!/bronze/.test(Ab.goesInto(z, 'copper'))); for (const k of ['quarry', 'pit', 'dunes', 'marsh']) z.found[k] = true; for (const k in R.RECIPES) if (S.unlocked(z, R.RECIPES[k])) for (const i in R.RECIPES[k].in) assert(Ab.goesInto(z, i), `${i} goes into ${k}, and does not say so`); }
for (const i of all) for (const k of all) if (R.CRAFT[k] && !S.unlocked(s, R.CRAFT[k]) && !R.CHOICES.crate.includes(k)) assert(!Ab.goesInto(s, i).split(/: |, |\./).includes(R.ITEMS[k].name.toLowerCase()), `${i} gives away ${k}`);
// Pickaxes join one by one as they are made, best first.
assert.deepEqual(Ab.tiers(s, 'tool'), []); s.tool = 3; assert.deepEqual(Ab.tiers(s, 'tool'), ['tool3', 'tool2', 'tool1']); assert.deepEqual(Ab.tiers(s, 'sword'), []);
for (const k of ['quarry', 'pit']) s.found[k] = true;
{ const l = Ab.tiers(s, 'crate'), rows = l.map(i => R.chestRoom({ tier: i.slice(0, -5) })); assert(l.length > 1); assert.equal(l.at(-1), 'crate'); assert.deepEqual(rows, [...rows].sort((a, b) => b - a), 'the biggest chest comes first'); }
assert.deepEqual(Ab.tiers(s, 'can1'), ['can3', 'can2', 'can1']); for (const k in R.CHOICES) for (const i of Ab.tiers(s, k)) assert(Ab.note(i), i + ' has no words in its list');
// A pick holds, until there is something better.
{ const c = {}, l = Ab.tiers(s, 'tool'); assert.equal(Ab.pickOf(c, 'x', []), undefined); assert.equal(Ab.pickOf(c, 'tool', l), 'tool3'); c.tool = { i: 'tool1', top: l[0] }; assert.equal(Ab.pickOf(c, 'tool', l), 'tool1'); s.tool = 4; assert.equal(Ab.pickOf(c, 'tool', Ab.tiers(s, 'tool')), 'tool4'); }
// Lower tiers can still be made.
{ const p = s.players.a; s.found.home = true; s.machines[90] = { id: 90, kind: 'bench', x: Math.floor(p.x) + 1, y: Math.floor(p.y), store: {}, cd: 0 }; Object.assign(s.inv, { plank: 20, stick: 20 }); S.tidy(s); const n = s.inv.tool1 | 0; S.act(s, 'a', { t: 'craft', kind: 'tool1', n: 1 }); assert.equal(s.inv.tool1 | 0, n + 1, 'an older pickaxe can be made again'); }
// Materials: what they are made of, and what a click on one that is missing does.
{ const z = S.newWorld(5); S.join(z, 'a'); const p = z.players.a; for (const i in z.inv) z.inv[i] = 0; assert.deepEqual(Ab.madeOf(z, 'stick', p), R.CRAFT.stick.in); assert.equal(Ab.madeOf(z, 'wood', p), null); assert.equal(Ab.madeOf(z, 'coil', p), null, 'a recipe still ahead stays hidden');
  assert.equal(Ab.part(z, p, 'plank', 3).how, 'none'); z.inv.wood = 9; assert.deepEqual(Ab.part(z, p, 'plank', 9), { how: 'craft', n: 3 }); assert.deepEqual(Ab.part(z, p, 'plank', 400), { how: 'craft', n: 9 }); assert.equal(Ab.part(z, p, 'wood', 1).how, 'from');
  for (const k of ['quarry', 'pit', 'dunes']) z.found[k] = true; assert.equal(Ab.part(z, p, 'copper', 1).how, 'from'); assert.deepEqual(Ab.madeOf(z, 'copper', p), R.RECIPES.copper.in); z.inv.copper = 5; assert.equal(Ab.part(z, p, 'gear', 1).how, 'bench'); z.machines = { 90: { id: 90, kind: 'bench', x: Math.floor(p.x) + 1, y: Math.floor(p.y), store: {}, cd: 0 } }; assert.deepEqual(Ab.part(z, p, 'gear', 9), { how: 'craft', n: 2 });
  z.inv.thread = 0; z.inv.flax = 2; assert.deepEqual(Ab.madeOf(z, 'cord', p), { flax: 2 }, 'the way you can pay for'); }
console.log(`about ok, ${all.length} things describe themselves`);
