// Beating a boss makes its ore come back twice as fast, for good, and nothing gets faster than it could before.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Q from '../js/quests.js'; import { pack, unpack } from '../js/save.js';
const world = (won, seeds) => { const s = S.newWorld(5); S.join(s, 'a'); for (const b of won) s.beaten[b] = true; if (seeds) s.gifts.seeds = true; return s; };
const spot = kind => +Object.keys(S.MAP.nodes).find(k => S.MAP.nodes[k] === kind);
const back = (s, kind, jar) => { const k = spot(kind), T = R.NODES[kind].regrow; if (jar) s.machines[1] = { id: 1, kind: 'jar', v: 1, x: k % R.W + 1, y: k / R.W | 0, store: {}, cd: 0 }; s.nodes[k] = { k: kind, nat: 1, hp: 0, t: T }; for (let i = 0; i < 2000; i++) { S.tick(s, .05, []); if (!(s.nodes[k].t > 0)) return T / ((i + 1) * .05); } return 0; };
const near = (a, b, why) => assert(Math.abs(a / b - 1) < .06, `${why}: ${a} for ${b}`);
for (const b in R.BOSSES) { assert(R.FREED[b], b + ' frees something'); for (const o of R.FREED[b].ores) assert(R.NODES[o], o); }
for (const b in R.FREED) for (const o of R.FREED[b].ores) if (!R.NODES[o].own) { near(back(world([]), o), 1, o + ' before'); near(back(world([b]), o), 2, o + ' after'); }
near(back(world(['swallower']), 'ironore'), 1, 'only its own ore'); near(back(world(Object.keys(R.FREED)), 'ore'), 1, 'copper stays as it is');
near(back(world(['swallower'], 1), 'tinore'), 4, 'with the Seed pouch'); near(back(world(['swallower'], 1), 'tinore', 1), 10, 'with everything'); near(back(world([], 1), 'tinore', 1), 10, 'as fast as before');
near(back(unpack(pack(world(['swallower']))).s, 'tinore'), 2, 'a world where it was beaten long ago');
assert(R.NODES.ore.regrow > R.NODES.tinore.regrow, 'copper is slower than tin');
{ // the Far Sky's own rules: gold roots and wrecks
  const wait = won => { const s = world(won); s.found.gpit = s.found.greenwild = true; const roots = Object.keys(S.MAP.nodes).filter(k => S.MAP.nodes[k] === 'leafore'); S.tick(s, .05, []); const up = () => roots.filter(k => !(s.nodes[k]?.t > 0)); s.nodes[up()[0]].t = 999; const n = up().length; for (let i = 1; i < 2000; i++) { S.tick(s, .05, []); if (up().length > n) return i * .05; } }; near(wait([]) / wait(['greenkeeper']), 2, 'gold roots');
  const rise = won => { const s = world(won); s.found.fleet = true; s.wrecks = { up: [0, 3], down: {}, cd: 9 }; for (let i = 1; i < 2000; i++) { S.tick(s, .05, []); if (s.wrecks.up.length > 2) return i * .05; } }; near(rise([]) / rise(['keelback']), 2, 'wrecks'); }
for (const won of [[], Object.keys(R.FREED)]) { const s = world(won), all = JSON.stringify(Q, (k, v) => (v && typeof v.text === 'function' && R.FREED[v.icon] ? { t: v.text(s) } : v)); for (const b in R.FREED) assert(all.includes(won.length ? R.FREED[b].says.slice(1) + ' now.' : 'faster ' + R.FREED[b].what), 'the questbook says it: ' + b); }
console.log('beating a boss frees its ore');
