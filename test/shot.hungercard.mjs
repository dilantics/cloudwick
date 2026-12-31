// The hunger card by finger and by mouse. Needs a server; PORT, default 8123.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), errs = [], O = process.env.OUT || '/tmp/hc_';
await Promise.all([[390, 844], [320, 568], [844, 390], [1280, 800]].map(async ([w, h]) => {
  const phone = w < 900, c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); await p.goto(`http://127.0.0.1:${process.env.PORT || 8123}/`); await play(p); await p.waitForTimeout(700);
  const G = f => p.evaluate(f), W = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: `${O}${n}${w}.png` }), up = () => p.locator('#tip').isVisible(), text = () => p.textContent('#tip'), f = await p.locator('#food').boundingBox(), mid = [f.x + f.width / 2, f.y + f.height / 2];
  await G(() => { const s = game.state, q = s.players.p1; s.driftIn = 1e9; q.food = 7.5; q.sated = 3; }); await W(300); assert(!await up());
  phone ? await p.touchscreen.tap(...mid) : await p.mouse.move(...mid); await W(200); assert(await up()); assert.match(await text(), /7\.5 of 10 bars, 3 golden/); assert.match(await text(), phone ? /Tap some/ : /Click some/);
  const t = await p.locator('#tip').boundingBox(); assert(t.x >= 0 && t.y >= 0 && t.x + t.width <= w && t.y + t.height <= h, 'on the screen ' + JSON.stringify(t)); await shot('card');
  await G(() => { const q = game.state.players.p1; q.food = 1.9; q.sated = 0; }); await W(300); assert.match(await text(), /^Hunger2 of 10 bars/); assert.equal(await p.locator('#tip li.on').count(), 2); await shot('low');
  if (phone) { await p.touchscreen.tap(...mid); await W(150); assert(!await up(), 'second tap'); await p.touchscreen.tap(...mid); await W(150); assert(await up()); await p.touchscreen.tap(w / 2, h * .6); await W(150); assert(!await up(), 'tap elsewhere'); }
  else { await p.mouse.click(...mid); await W(150); assert(await up(), 'a click keeps it'); await p.mouse.move(w / 2, h * .6); await W(150); assert(!await up(), 'moved off'); }
  await c.close(); }));
assert.deepEqual(errs, []); console.log('hunger card screens ok'); await b.close();
