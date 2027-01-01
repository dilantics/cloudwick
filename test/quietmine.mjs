// The mines keep their secrets: no floor says how it is won. Only the Quarry's floor 1 gives a faint nudge.
import assert from 'assert'; import fs from 'fs'; import * as R from '../js/rules.js'; import * as S from '../js/sim.js';
const z = S.newWorld(8), q = S.join(z, 'a'), TELLS = /beat|kill|brute|wall|plate|pickaxe|strike|\d of \d/i; z.tool = z.sword = 8; for (const k in R.ISLANDS) z.found[k] = true;
const say = (m, n, done) => { const I = R.ISLANDS[m + n]; q.x = I.cx + .5; q.y = I.cy + .5; z.mines[m] = { done, n: 1 }; return S.goal(z, 'a'); };
for (const m in R.MINES) { if (!R.hushed(m)) continue; for (const n of [1, 2, 3]) { const g = say(m, n, n - 1); if (m === 'quarry' && n === 1) assert.match(g.text, /crowded/); else assert.equal(g.text, `${R.MINES[m].name}, floor ${n}`); assert(!TELLS.test(g.text) && !g.at && !g.aim, m + n); assert(say(m, n, n).at, 'the way on is still shown once a floor is done'); } }
assert(R.hushed('quarry')); const main = fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8');
for (const n of [2, 3]) assert(!TELLS.test(main.match(new RegExp(`quarry${n}: '([^']*)'`))[1])); assert(!TELLS.test(main.match(/!R\.MINE_HINTS && \{([^}]*)\}/)[1]));
console.log('the mines give nothing away');
