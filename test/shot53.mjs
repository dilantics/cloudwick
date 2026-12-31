// With a chest open, a click in the hotbar puts the thing in the chest instead of using it. Closed again, it is used as before.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [], port = process.env.PORT || 8123;
for (const [w, h, touch] of [[1280, 800, false], [844, 390, true], [390, 844, true]]) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errs.push(e.message)); await p.goto(`http://127.0.0.1:${port}/`); await play(p);
  await p.evaluate(() => { const s = game.state, a = s.players.p1; for (const i in s.inv) s.inv[i] = 0; s.inv.bread = 5; s.inv.stone = 20; a.x = 63.5; a.y = 74.5; a.food = 5; s.machines[900] = { id: 900, kind: 'crate', x: 62, y: 74, box: {}, store: {} }; }); await p.waitForTimeout(300);
  const get = () => p.evaluate(() => [game.state.inv.bread, game.state.inv.stone, game.state.machines[900].box.bread || 0, game.state.machines[900].box.stone || 0]), slot = i => p.locator(`#slots .slot[data-item=${i}]`), hits = i => slot(i).evaluate(e => { const r = e.getBoundingClientRect(), q = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.contains(q); });
  await p.evaluate(() => game.open(900)); await p.waitForTimeout(400); const seen = await hits('bread'); console.log(w, h, 'bar in reach with the chest open:', seen); await p.screenshot({ path: `/tmp/n_box${w}.png` });
  if (seen) { await slot('bread').click(); await p.waitForTimeout(200); assert.deepEqual(await get(), [0, 20, 5, 0]); await slot('stone').click(); await p.waitForTimeout(200); assert.deepEqual(await get(), [0, 0, 5, 20]); }
  else { await p.locator('#sheet .grid.hot .cell[data-tip=bread]').click(); await p.waitForTimeout(200); assert.deepEqual(await get(), [0, 20, 5, 0]); }
  await p.evaluate(() => { game.state.inv.bread = 3; document.querySelector('#sheet .x').click(); }); await p.waitForTimeout(400); await slot('bread').click(); await p.waitForTimeout(200); assert.equal((await get())[0], 2, 'closed, it is eaten'); await c.close();
}
assert.deepEqual(errs, []); console.log('chest and hotbar ok'); await b.close();
