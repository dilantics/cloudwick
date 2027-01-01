// A fish shown to Gulp teaches Fishing: what the window says is what you get, at every level, and only whoever shows it. Nothing is announced in the morning.
import assert from 'node:assert/strict'; import fs from 'node:fs'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as G from '../js/gulp.js';
const [x, y] = G.at(), s = S.newWorld(3), p = S.join(s, 'a'), q = S.join(s, 'b'); s.driftIn = s.skyNext = 1e9; s.found.meadow = true; s.inv.rod = 1; s.pack = 3; for (const o of [p, q]) { o.x = x - 1.9; o.y = y; }
const near = (a, b) => assert(Math.abs(a - b) < 1e-6, `${a} ${b}`), catchOne = R.FISH.xp * R.SKILLS.fishing.pace;
const show = (got = true) => { const ev = []; s.gulp = { day: 0, id: 'homeca', pay: [['bread', 3]], got, done: s.gulp?.done | 0, last: [] }; const say = G.xp(s, p), was = p.skills.fishing, other = q.skills.fishing; S.act(s, 'a', { t: 'gulp', do: 'give' }, ev); near(q.skills.fishing, other); return { say, got: p.skills.fishing - was, ev }; };
assert.equal(show(false).got, 0, 'not without the fish');
for (const main of [null, 'fishing']) for (let l = 0; l <= R.LEVELS.length; l++) { s.gulp.done = 0; p.main = main; p.skills.fishing = l ? R.LEVELS[l - 1] : 0; const step = (R.LEVELS[l] ?? 0) - (R.LEVELS[l - 1] || 0), one = show();
  near(one.say, one.got); if (l === R.LEVELS.length) { assert.equal(one.got, 0, 'nothing left to learn'); continue; } const m = main ? R.MAIN.learn : 1; assert(Number.isInteger(one.say)); assert(one.say >= 15 * catchOne * m - 3 && one.say >= step * .1 * m - 3 && one.say <= Math.max(15 * catchOne, step * .1) * m + 3, `${l} ${one.say}`);
  s.gulp.done = 4; p.skills.fishing = l ? R.LEVELS[l - 1] : 0; const five = show(); near(five.say, five.got); assert(Math.abs(five.say - 2 * one.say) <= 8, 'every fifth is double'); }
p.main = null; p.skills.fishing = 0; assert(show().ev.some(e => e.e === 'level' && e.skill === 'fishing'));
assert(!/would like a/.test(fs.readFileSync(new URL('../js/main.js', import.meta.url), 'utf8')), 'no morning message'); console.log('Gulp teaches ok');
