// A picture spot on phones: there, opened, faded once the picture is closed, and gone.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [];
for (const [w, h] of [[390, 844], [320, 568]]) { const p = await (await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true })).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => errs.push(e.message)); const W = n => p.waitForTimeout(n), G = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: `/tmp/fs_${w}_${n}.png` });
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8123}/`); await W(500); await play(p); await W(400);
  for (const id of ['dunes', 'home']) { await G(id => { const { state: s, R, S } = game, [x, y] = S.SECRET_AT[id], a = s.players.p1; s.driftIn = s.skyNext = 1e9; s.found[id] = true; s.tool = 8; a.x = x + (id === 'home' ? .5 : -1); a.y = id === 'home' ? y - .4 : y + .8; a.safe = 9e9; game.view.snap?.(a); }, id); await W(900); await shot(id + '_before');
    await p.getByText('Look closer').tap(); await W(2500); assert.equal(await p.locator('#sheet .board').count(), 1); assert(await G(id => game.view.fading(game.state, id) === 0, id), 'it waits behind the picture'); await p.tap('#sheet .x'); await W(300); await shot(id + '_open'); await W(2000); assert.equal(await G(id => game.view.fading(game.state, id), id), 1); await shot(id + '_gone'); assert.equal(await p.getByText('Look closer').count(), 0); }
  await p.close(); }
await b.close(); assert.deepEqual(errs, []); console.log('found spots on phones ok');
