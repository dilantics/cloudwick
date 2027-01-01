// Pipes come first under Cables. PORT, and OUT for pictures.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert'; const b = await chromium.launch();
for (const [name, o] of [['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }], ['wide', { viewport: { width: 1280, height: 760 } }]]) {
  const p = await (await b.newContext(o)).newPage(); p.setDefaultTimeout(5000); p.on('pageerror', e => { throw e; }); await p.goto(`http://127.0.0.1:${process.env.PORT || 8123}/`); await p.waitForTimeout(400); await play(p); await p.waitForTimeout(500);
  await p.evaluate(() => { const { state: s, S, R } = game, a = s.players.p1, x = Math.floor(a.x), y = Math.floor(a.y); for (const k in R.ISLANDS) s.found[k] = true; for (const k in R.BOSSES) s.beaten[k] = true; delete s.nodes[S.key(x + 1, y)]; s.machines = { 90: { id: 90, kind: 'bench', x: x + 1, y, store: {}, cd: 0 } }; game.open(90); }); await p.waitForTimeout(400); await p.locator('[data-shelf=cables]').click(); await p.waitForTimeout(300);
  const l = await p.evaluate(() => [...document.querySelectorAll('#sheet .part[data-about]')].map(e => e.dataset.about)); assert.equal(l[0], 'pipe'); assert.equal(l.length, 5); await p.screenshot({ path: `${process.env.OUT || '/tmp'}/${name}_pipes.png` });
}
console.log('pipes first ok'); await b.close();
