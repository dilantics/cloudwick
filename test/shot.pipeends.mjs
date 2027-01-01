// The Pipes part of the Machines tab on screen, and the pipe window it talks about. Serves from port 8123, or set URL.
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [];
for (const [name, viewport, touch] of [['phone', { width: 390, height: 844 }, true], ['small', { width: 320, height: 568 }, true], ['desk', { width: 1280, height: 800 }, false]]) {
  const c = await b.newContext({ viewport, deviceScaleFactor: touch ? 2 : 1, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => errs.push(name + ' ' + e.stack.slice(0, 400))); await p.goto(process.env.URL || 'http://127.0.0.1:8123/');
  const W = (n = 250) => p.waitForTimeout(n), shot = n => p.screenshot({ path: `/tmp/p_${name}_${n}.png` }), press = q => touch ? p.tap(q) : p.click(q), started = () => p.evaluate(() => !document.body.classList.contains('titled'));
  await press('#play'); await W(400); if (!await started()) { await p.locator('#menu .classes .pick').first().click(); await W(); await p.locator('#menu .act:not(:disabled)', { hasText: /Start|Create|Make|Play|Begin/ }).first().click(); await W(500); }
  await p.evaluate(() => { const { state: s } = game; s.driftIn = s.skyNext = 1e9; s.tool = 5; s.sword = 2; s.stage = 2; s.gifts.start = true; s.had = { ...s.had, pipe: 1, toolkit: 1 }; for (const k of 'home beacon quarry pit yard dunes marsh'.split(' ')) s.found[k] = true; s.beaten.foreman = s.beaten.swallower = true; });
  await W(1300); await press('#questb'); await W(); await p.locator('.qtab[data-tab=machines]').click(); await W(200);
  for (const q of ['pipeset', 'pipejoin', 'pipehammer', 'pipeoven']) { await press(`.qnode[data-q=${q}]`); await W(150); await shot(q); assert(!await p.evaluate(() => { const e = document.querySelector('.qabout'); return e.scrollWidth > e.clientWidth; }), q + ' fits across'); } assert.equal(await p.locator('.qpath img').count(), 3); await c.close();
}
assert.deepEqual(errs, []); await b.close(); console.log('pipe ends on screen ok');
