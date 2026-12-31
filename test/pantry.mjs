// Forageables as food and as material, and the ones on the smaller islands.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Fo from '../js/forage.js'; import { pack, unpack } from '../js/save.js'; import * as Mk from '../js/makers.js'; import { manaMax } from '../js/magic.js';
const world = () => { const s = S.newWorld(5), p = S.join(s, 'a'); s.driftIn = s.skyNext = 1e9; s.pack = 3; return [s, p]; }, act = (s, a) => { const ev = []; S.act(s, 'a', a, ev); return ev; };
{ const [s, p] = world(); s.magic = { ...(s.magic || {}), glass: 2 }; for (const k in R.ISLANDS) s.found[k] = true; const max = S.heartsOf(s, p);
  const eat = (k, hp = 1, food = 3) => { p.hp = hp; p.food = food; p.sated = 0; p.mana = 0; s.inv[k] = 2; act(s, { t: 'eat', kind: k }); return [p.hp, p.food, p.sated, p.mana, s.inv[k]]; };
  assert.deepEqual(eat('berries'), [2, 3.5, 0, 0, 1]); assert.deepEqual(eat('shroom'), [1, 4.5, 0, 0, 1]); assert.deepEqual(eat('herb'), [3, 3.5, 0, 0, 1]); assert.deepEqual(eat('rarefind'), [max, 5, 1, manaMax(s), 1]); assert(manaMax(s) > 0);
  assert.equal(eat('herb', max)[4], 2, 'a herb is not wasted on full hearts');
  for (const k of ['berries', 'shroom', 'herb', 'rarefind']) { assert.equal(R.PLACE[k][0], 'eat'); assert(S.source(k).includes(R.FOOD[k].does)); } }
// Crafting: fertilizer and bait by hand, thread and glow drops at a bench, and nothing before its time.
{ const [s, p] = world(); s.found.dunes = false; delete s.found.dunes; const make = (kind, inv, n = 1) => { for (const i in s.inv) s.inv[i] = 0; Object.assign(s.inv, inv); act(s, { t: 'craft', kind, n }); return s.inv[kind]; };
  s.machines[90] = { id: 90, kind: 'bench', x: Math.floor(p.x) + 1, y: Math.floor(p.y), store: {} }; s.had = { shroom: 1, berries: 1, herb: 1, rarefind: 1, rod: 1 };
  assert.equal(make('compost', { shroom: 6 }, 2), 6); assert.equal(s.inv.shroom, 0); assert.equal(make('compost', { shroom: 2 }), 0); assert.equal(make('bait', { berries: 3 }), 4); assert.equal(make('bait', { wheat: 1, fibre: 1, berries: 3 }), 4); assert.equal(s.inv.berries, 3, 'the usual way is paid first');
  assert.equal(make('thread', { herb: 2 }), 0, 'not before the Dunes'); assert.equal(make('glow', { rarefind: 1 }), 0); s.found.dunes = true; assert.equal(make('thread', { herb: 2 }), 2); assert.equal(make('glow', { rarefind: 1 }), 3);
  assert.equal(Mk.madeOf('thread'), null); assert.equal(Mk.madeOf('glow'), null); s.had = {}; s.inv.shroom = 0; assert(!S.unlocked(s, R.CRAFT.compost)); }
// Smaller islands: one find each on bare ground, of the biome around them; it stays picked through a save and comes back later.
{ const [s, p] = world(); for (const k of ['pit', 'dpit', 'flats', 'bar', 'ppit', 'fpit', 'epit']) assert(Fo.SIDES.includes(k), k); assert(!Fo.SIDES.some(k => R.ISLANDS[k].boss || R.ISLANDS[k].floor || k === 'beacon'));
  for (let t = 0; t < 8; t++) { s.time = t * R.DAY.secs / 2 + 5; const l = S.wilds(s); for (const o of Fo.SIDES) { const f = l.filter(f => f.isle === o); assert.equal(f.length, 1, o); assert.equal(S.MAP.land[f[0].k].isle, o); assert(!s.nodes[f[0].k]?.k); assert(R.FINDS[f[0].find].kind < 2); } assert.equal(new Set(l.map(f => f.k)).size, l.length); }
  const f = S.wilds(s).find(f => f.isle === 'flats'); s.floors[f.k] = 'board'; s.time += .5; assert.notEqual(S.wilds(s).find(f => f.isle === 'flats').k, f.k, 'covered ground grows nothing'); delete s.floors[f.k]; s.time += .5;
  p.x = f.x; p.y = f.y; act(s, { t: 'forage', id: f.id }); assert.equal(s.inv[R.FINDS[f.find].item], 1); assert(!S.wilds(s).some(q => q.id === f.id)); const n = unpack(pack(s)).s; assert(!S.wilds(n).some(q => q.id === f.id)); s.time += R.DAY.secs / 2; assert(S.wilds(s).some(q => q.id === f.id)); }
console.log('wild pantry ok');
