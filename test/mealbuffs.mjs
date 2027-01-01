// Every pair of ingredients says what it gives and how long, and it is what eating it does.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import { buffsOf, inWords, mins } from '../js/mealbuffs.js';
let n = 0; const T = Object.keys(R.TASTES);
for (const [k, a] of T.entries()) for (const b of T.slice(k)) {
  const secs = R.mealLasts(a, b), l = buffsOf(R, a, b, secs); n++; assert(l.length && l.length < 3, a + b); for (const q of l) assert(q.text && !/undefined|NaN/.test(q.text)); assert.equal(l.some(q => q.secs), secs > 0, `${a}+${b}`);
  const s = S.newWorld(3), p = S.join(s, 'a'); s.driftIn = 1e9; s.inv[R.mealKey(a, b)] = 1; p.food = 3; S.act(s, 'a', { t: 'eat', kind: R.mealKey(a, b) }, []); for (const q of l) if (q.secs) { assert(S.dining(s, p, R.TASTES[q.i].as), `${a}+${b} gives ${q.i}`); assert(Math.abs(p.until - s.time - q.secs) < 1); }
  assert(!/undefined|NaN/.test(inWords(R, a, b, secs)));
}
assert.equal(n, R.MEALS); assert.deepEqual(buffsOf(R, 'egg', null).map(q => [q.i, q.secs]), [['egg', 0]]); assert.equal(mins(480), '8 min'); assert.equal(buffsOf(R, 'wheat', 'wheat', 0)[0].text, 'It only fills you up.'); console.log(`meal buffs ok, ${n} meals`);
