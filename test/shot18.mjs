// The map by touch, early and late, on a phone and a short wide screen.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [];
for (const [n, w, h] of [['a', 390, 844], ['s', 320, 568], ['w', 844, 390], ['d', 1262, 888]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => { errs.push(e.message); console.log(e.message); }); await p.goto('http://127.0.0.1:8123/'); await play(p); await p.waitForTimeout(500);
  const shot = k => p.screenshot({ path: `/tmp/n_${n}${k}.png` }); if (n === 'a') await shot('0'); await p.tap('#mapb'); await p.waitForTimeout(400); await shot('1'); await p.tap('#sheet .x'); 
  await p.evaluate(() => { const { state: s, R, S } = game; s.stage = 2; s.driftIn = 1e9; for (const i of ['beacon', 'quarry', 'pit', 'dunes', 'dpit', 'reef', 'bar']) { s.found[i] = true; S.look(s, R.ISLANDS[i].cx, R.ISLANDS[i].cy, 11); } for (let y = 70; y > 62; y--) s.tiles[S.key(64, y)] = 'rock'; }); await p.tap('#mapb'); await p.waitForTimeout(500); await shot('2');
  const at = await p.evaluate(() => { const c = document.querySelector('.chart canvas'), b = c.getBoundingClientRect(); return [b.left, b.top, b.width, b.height, document.querySelector('#sheet').scrollWidth <= document.querySelector('#sheet').clientWidth]; }); assert.ok(at[4], 'the panel is too wide');
  await p.keyboard.press('Escape'); await p.evaluate(() => { const { state: s, R, S } = game; s.stage = 5; for (const i in s.found) s.found[i] = true; for (const i in R.ISLANDS) if (!R.ISLANDS[i].floor) s.found[i] = true; }); await p.keyboard.press('m'); await p.waitForTimeout(500); await shot('3'); await c.close();
}
assert.deepEqual(errs, []); console.log('map by touch ok'); await b.close();
