// The Quarry mine keeps its secrets: no floor says how it is won, and only floor 1 gives a faint nudge.
import assert from 'assert'; import fs from 'fs'; import * as R from '../js/rules.js'; import * as S from '../js/sim.js';
const z = S.newWorld(8), q = S.join(z, 'a'), say = n => { const I = R.ISLANDS['quarry' + n]; q.x = I.cx + .5; q.y = I.cy + .5; z.mines.quarry = { done: n - 1, n: 1 }; return S.goal(z, 'a'); }, TELLS = /beat|kill|brute|wall|plate|pickaxe|strike|\d of \d/i;
z.found.quarry = true; z.tool = 5; z.sword = 4;
for (const n of [1, 2, 3]) { const g = say(n); assert(g.text && !TELLS.test(g.text), g.text); assert(!g.at && !g.aim, 'no arrow on floor ' + n); }
assert.match(say(1).text, /crowded/); assert.equal(say(2).text, 'The Quarry Mine, floor 2');
z.mines.quarry.done = 2; assert(S.goal(z, 'a').at, 'the way on is still shown once a floor is done');
const main = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8'); for (const n of [2, 3]) assert(!TELLS.test(main.match(new RegExp(`quarry${n}: '([^']*)'`))[1]));
console.log('the Quarry mine gives nothing away');
