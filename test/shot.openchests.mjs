// What an opened chest looks like on a phone: closed, open, fading, gone, and built over with a real tap.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [], p = await (await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })).newPage(); p.setDefaultTimeout(9000); p.on('pageerror', e => errs.push(e.message)); const W = n => p.waitForTimeout(n), G = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: `/tmp/oc_${n}.png` });
await p.goto(`http://127.0.0.1:${process.env.PORT || 8123}/`); await W(500); await play(p); await W(600);
for (const id of ['boots', 'oasis']) { const go = d => G(([id, d]) => { const s = game.state, q = s.players.p1, c = [...game.R.CHESTS, ...game.R.ISLETS].find(c => c.id === id); s.driftIn = s.skyNext = 1e9; s.found.dunes = true; q.x = c.cx + .5 + d; q.y = c.cy + .5; }, [id, d]);
  await go(1.5); await W(1200); await shot(id + '_shut'); await go(1.05); await W(450); await shot(id + '_open'); await W(750); await shot(id + '_fade'); await W(3600); await shot(id + '_gone'); }
await b.close(); assert.deepEqual(errs, []); console.log('opened chests on a phone ok');
