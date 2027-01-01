// The questbook's pipe examples do what they say, in the pipe window's own words.
import assert from 'assert'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Q from '../js/quests.js'; import { wayOf } from '../js/toolkit.js';
const N = Object.assign({}, ...Q.TABS.machines.parts.map(P => P.nodes)); for (const w of ['Joined', 'Out of', 'Into', 'Closed']) assert(N.pipeset.text.includes(w), w);
const world = l => { const z = S.newWorld(3), q = S.join(z, 'a'); z.driftIn = z.skyNext = 1e9; z.tubes = {}; for (let y = 78; y < 84; y++) for (let x = 56; x < 80; x++) z.tiles[S.key(x, y)] = 'rock'; q.x = 62; q.y = 81.5; l.forEach(([kind, o], i) => { z.machines[i + 1] = { id: i + 1, kind, x: 60 + i * 2, y: 80, store: {}, cd: 0, ...o }; if (i) z.tubes[S.key(59 + i * 2, 80)] = {}; }); return z; };
// taps a pipe's end until it says this
const say = (z, x, id, words) => { for (let n = 0; n < 5; n++) { const e = S.sidesOf(z, S.key(x, 80)).find(e => e.id === id); if (wayOf(e, z.machines[id]) === words) return; S.act(z, 'a', { t: 'side', x, y: 80, dir: e.dir, mode: e.modes[(e.modes.indexOf(e.mode) + 1) % 4] }, []); } assert.fail('never says ' + words); };
const run = (z, n) => { z.players.a.x = 78.5; z.players.a.y = 82.5; for (let i = 0; i < 20 * n; i++) S.tick(z, .05, []); }, words = (n, i) => N[n].path[i][1];
const ham = (a, b) => { const z = world([['hammer', { store: { stone: 12 } }], ['crate', { box: {} }]]); say(z, 61, 1, a); say(z, 61, 2, b); run(z, 20); return z.machines[2].box.stone || 0; };
assert.equal(ham(words('pipehammer', 0), words('pipehammer', 1)), 12, 'the example works'); assert.equal(ham('Joined', 'Joined'), 12); assert.equal(ham('Into hammer', 'Out of chest'), 0, 'the wrong way round moves nothing'); assert.equal(ham('Closed', 'Into chest'), 0);
{ const z = world([['crate', { box: { ore: 20, coal: 20 } }], ['furnace', { recipe: 'copper', queue: 0, left: 0, auto: true }], ['crate', { box: {} }]]); say(z, 61, 2, words('pipeoven', 0)); say(z, 63, 2, words('pipeoven', 1)); run(z, 60); assert.deepEqual(z.machines[3].box, { copper: 10 }); assert.deepEqual(z.machines[1].box, { coal: 10 }); }
console.log('pipe ends ok');
