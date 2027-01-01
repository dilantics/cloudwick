// The Greenwild on screen, phone and computer sizes. Serves from port 8123, or set URL.
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [], OUT = process.env.OUT || '/tmp/g_';
for (const [size, vp] of [['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }], ['wide', { viewport: { width: 1280, height: 760 } }]]) {
  if (process.env.ONLY && process.env.ONLY !== size) continue;
  const c = await b.newContext(vp), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror', e => { errs.push(e.message); console.log(e.stack.slice(0, 500)); }); await p.goto(process.env.URL || 'http://127.0.0.1:8123/'); await p.click('#play'); const W = (n = 300) => p.waitForTimeout(n); await W(500);
  if (await p.evaluate(() => document.body.classList.contains('titled'))) { await p.locator('#menu .classes .pick').first().click(); await W(); await p.locator('#menu .act:not(:disabled)', { hasText: /Start|Create|Make|Play|Begin/ }).first().click(); await W(600); }
  await p.addStyleTag({ content: '#toast { visibility: hidden; }' }); const shot = n => p.screenshot({ path: `${OUT}${size}_${n}.png` });
  await p.evaluate(() => { const { state: s, R, S } = game, a = s.players[Object.keys(s.players)[0]]; s.driftIn = s.skyNext = 1e9; s.fresh = false; s.stage = 7; s.pack = 3; s.tool = 10; s.sword = 9; for (const k in R.ISLANDS) if (!R.ISLANDS[k].floor) s.found[k] = true; for (const k in R.BOSSES) if (k !== 'greenkeeper') s.beaten[k] = true; for (const k in R.PEOPLE) if (k !== 'clover') s.people[k] = { step: 3, n: 0 }; for (const k in R.SHRINES) if (k !== 'greenwild') s.shrines[k] = R.ROOMS; Object.assign(s.inv, { leafgold: 20, thorn: 9, vine: 40, stone: 60, mast: 1, vineseed: 3, stew: 5, acorn: 1, greenheart: 1 });
    window.go = (x, y) => { a.x = x + .5; a.y = y + .5; a.safe = 1e9; a.hp = 5; game.view.snap(a); }; window.me = a; });
  const at = async (n, f, arg) => { await p.evaluate(f, arg); await W(1300); await shot(n); };
  const spot = await p.evaluate(() => { const { S, R } = game; return { clover: S.SPOTS.clover, shrine: S.SHRINE_AT.greenwild, g: [R.ISLANDS.greenwild.cx, R.ISLANDS.greenwild.cy], p: [R.ISLANDS.gpit.cx, R.ISLANDS.gpit.cy], b: [R.ISLANDS.grove.cx, R.ISLANDS.grove.cy] }; });
  await at('clover', ([x, y]) => { const { state: s, S } = game; for (let i = 1; i < 12; i++) s.tiles[S.key(x - 3 - i, y)] ||= i > 5 ? 'rock' : 'vine'; go(x + 1, y + 2); }, spot.clover); await at('middle', ([x, y]) => go(x, y), spot.g); await at('shrine', ([x, y]) => go(x, y + 2), spot.shrine); await at('pit', ([x, y]) => { go(x, y); game.state.locks.leafore = 99; }, spot.p); await W(3500); await shot('pit2');
  await at('asleep', ([x, y]) => go(x, y + 3), spot.b); await p.evaluate(([x, y]) => { const { R, S } = game; for (const m in R.MINES) game.state.mines[m] = { done: 3, n: 0 }; for (const k in R.PEOPLE) game.state.people[k] = { step: 3, n: 0 }; game.state.shrines.greenwild = 3; R.LAMPS.greenkeeper = 1; go(x, y + 1); }, spot.b); await W(700); console.log(size, 'lamps', await p.evaluate(() => game.S.lamps(game.state))); await p.evaluate(([x, y]) => { go(x + 1, y + 5); }, spot.b); for (const i of [1, 2, 3, 4]) { await W(1700); await shot('boss' + i); }
  await p.evaluate(() => { game.state.beaten.greenkeeper = true; }); await at('after', ([x, y]) => go(x, y), spot.g);
  if (await p.isVisible('#bookb')) { await p.click('#questb').catch(() => {}); await W(500); await shot('quests'); }
  await p.evaluate(() => { const s = game.state; s.shrines.greenwild = 2; go(...(([x, y]) => [x, y + 1])(game.S.SHRINE_AT.greenwild)); game.shrine('greenwild'); }).catch(e => console.log(e.message)); await W(700); await shot('puzzle');
  await c.close();
}
assert.deepEqual(errs, []); await b.close(); console.log('greenwild on screen ok');
