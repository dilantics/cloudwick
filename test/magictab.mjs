// The Magic tab: locked from the start with the way in, then step by step to the first spell.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Q from '../js/quests.js';
const s = S.newWorld(5); S.join(s, 'a'); const p = s.players.a, v = () => Q.look(s, p, 'magic'), ids = () => v().nodes.map(n => n.id), node = i => v().nodes.find(n => n.id === i), shut = () => Q.shut(s, p, 'magic');
const locked = () => { assert(shut() && Q.tabsOf(s, p).includes('magic')); assert.deepEqual(ids(), ['locked']); assert.equal(node('locked').text, 'Beat the Foreman and reach the Dunes.'); assert.equal(node('locked').state, 'locked'); };
locked(); s.tool = 3; s.sword = 2; for (const k of ['home', 'beacon', 'quarry', 'pit']) s.found[k] = true; locked(); s.beaten.foreman = true; locked(); // half the way is still locked
s.found.dunes = true; assert(!shut()); assert.deepEqual(ids().sort(), ['pane', 'tin']); assert.equal(v().nodes[0].id, 'tin'); assert.match(node('tin').text, /spitters/); assert.match(node('tin').text, /takes 4/);
s.had = { tin: 1 }; assert(!ids().includes('glass1')); s.had.glass = 1; assert.equal(node('glass1').state, 'open'); assert(!ids().includes('el_fire')); assert(!ids().includes('glass2') || S.unlocked(s, R.CRAFT.glass2));
s.magic = { glass: 1, awake: {}, quest: {}, count: {}, own: {}, xp: {} }; assert.equal(node('glass1').state, 'done'); s.magic.quest.fire = 3; for (const el in R.ELEMENTS) assert(!/\d|so far|seconds/.test(R.ELEMENTS[el].quest.how + R.ELEMENTS[el].quest.step), 'The ' + el + ' flame says too much'); assert.equal(node('el_fire').text, R.ELEMENTS.fire.quest.how); assert(!ids().includes('cast'));
s.magic.awake.fire = 1; assert.equal(node('el_fire').state, 'done'); assert(ids().includes('cast')); for (const n of v().nodes) assert(!/undefined|NaN|null/.test(n.name + n.text));
// A world that won another flame first never sees the lock.
{ const o = S.newWorld(6); S.join(o, 'a'); o.magic = { glass: 1, awake: { water: 1 }, quest: {}, count: {}, own: {}, xp: {} }; assert(!Q.shut(o, o.players.a, 'magic')); assert(Q.look(o, o.players.a, 'magic').nodes.length > 0); }
console.log('magic tab ok');
