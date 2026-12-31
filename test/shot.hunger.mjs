// Phone and computer screens for hunger, with real taps. Needs a server; PORT, default 8123.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome' }), errs = [], U = `http://127.0.0.1:${process.env.PORT || 8123}/`;
for (const [w, h] of [[390, 844], [320, 568], [1280, 800]]) {
  const phone = w < 500, c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: phone, isMobile: phone }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(e.message)); await p.goto(U); await play(p); await p.waitForTimeout(700); const G = f => p.evaluate(f), W = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: `/tmp/h_${n}${w}.png` });
  assert.equal(await p.locator('#food img').count(), 10); const box = await p.locator('#food').boundingBox(), last = await p.locator('#food img').last().boundingBox(); assert(last.x + last.width <= w, 'fits'); await shot('full');
  await G(() => { const s = game.state, p = s.players.p1; s.driftIn = 1e9; s.inv.bread = 3; s.inv.cooked = 2; p.food = 7.5; p.sated = 3; }); await W(300); await shot('reserve');
  await G(() => { const p = game.state.players.p1; p.sated = 0; p.hp = 3; p.food = 5.0005; p._ht = game.state.time; }); await W(500); assert.match(await p.textContent('#toast'), /Hungry/); await shot('five');
  await G(() => { const s = game.state, p = s.players.p1; Object.assign(s, { magic: { ...s.magic, glass: 6 } }); p.food = 2.0005; p._ht = s.time; }); await W(500); await shot('two');
  await (phone ? p.tap('#slots [data-item=bread]') : p.click('#slots [data-item=bread]')); await W(300); assert(await G(() => game.state.players.p1.food) > 3.4); await shot('ate');
  await (phone ? p.tap('#bagb') : p.click('#bagb')); await W(300); await p.locator('#sheet .cell[aria-label="Grilled fish"]').click(); await W(250); assert.match(await p.textContent('#sheet'), /fed for 4 minutes/); await shot('bag'); await p.locator('#sheet .x').click();
  await G(() => { const s = game.state, p = s.players.p1; p.food = 0; p.hp = 1; p.starve = 9.8; p._ht = s.time; }); await W(700); assert.equal(Math.round(await G(() => game.state.players.p1.food)), 6); await shot('out');
  if (w === 390) { // a world from before hunger
    await G(() => { game.state.gifts.start = true; }); const t = await p.evaluate(async () => { const { pack } = await import('./js/save.js'); const d = JSON.parse(pack(game.state)); delete d.s.hunger; delete d.s.players.p1.food; d.s.inv.bread = 0; return JSON.stringify(d); }); await p.evaluate(async t => { const { unpack } = await import('./js/save.js'); Object.assign(game.state, unpack(t).s); }, t); await W(6500); assert.equal(await G(() => game.state.inv.bread), 10); assert.equal(await G(() => game.state.players.p1.food), 10); await shot('old'); }
  await c.close(); }
assert.deepEqual(errs, []); console.log('hunger screens ok'); await b.close();
