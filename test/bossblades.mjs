// Every boss's step names the blade it takes, and that blade has a step of its own that comes no later than the boss.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Q from '../js/quests.js';
const P = Q.TABS.main.parts, all = Object.assign({}, ...P.map(p => p.nodes)), order = P.flatMap(p => p.order ? p.order.split(' ') : Object.keys(p.at)), say = (n, s) => typeof n.text === 'function' ? n.text(s, s.players.a) : n.text;
const at = (f = {}) => { const s = S.newWorld(5); S.join(s, 'a'); return Object.assign(s, f); };
for (const k in R.BOSSES) { const own = R.FOES[k].blade, n = R.askBlade(own), nm = R.SWORDS[n].name.toLowerCase(), N = all[k]; assert(N, k + ' has a step'); assert(all['sword' + n], `${k}: no quest for the ${nm}`); assert(order.indexOf('sword' + n) < order.indexOf(k), `${k} comes before its blade`);
  const bare = say(N, at({ sword: own - 1 })), made = say(N, at({ sword: n })), won = say(N, at({ sword: n, beaten: { [k]: true } })); assert(bare.includes(`Make ${R.bladeFor(k)} first`), bare); assert(made.includes(R.SWORDS[own].side ? `Your ${nm} is good enough` : `Bring ${R.bladeFor(k)} or better`), made); assert(won.includes(nm)); for (const t of [bare, made, won]) assert(t.length < 380 && !/undefined|NaN/.test(t), `${k} ${t.length}: ${t}`);
  assert(say(all['sword' + n], at({ stage: R.REPAIRS.length })).includes(R.FOES[k].name.replace('The ', 'the ')), `the ${nm} does not name ${k}`); }
// Nothing far off is given away, and the Dunes show the iron blade on the way to the Swallower.
assert(!/Greenkeeper|Long Dark/.test(say(all.sword8, at({ stage: 3 })))); assert(/Swallower/.test(say(all.sword2, at({ stage: 0 })))); const dunes = P.find(p => p.nodes.swallower); assert(dunes.nodes.ready2 && dunes.nodes.lamps2.after.includes('ready2') && dunes.nodes.swallower.after.includes('lamps2')); assert.equal(dunes.nodes.ready2.icon, 'sword2');
console.log('boss blades ok');
