// The Skills window: no class yet, picking one, and a high-level player, on a phone.
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [];
for (const w of [390, 320]) { const p = await (await b.newContext({ viewport: { width: w, height: w === 390 ? 844 : 568 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage(); p.setDefaultTimeout(6000); p.on('pageerror', e => { errs.push(e.message); console.log(e.stack.slice(0, 400)); });
  const shot = n => p.screenshot({ path: `/tmp/s_${w}_${n}.png` }), W = (n = 300) => p.waitForTimeout(n), G = (f, a) => p.evaluate(f, a); await p.goto('http://127.0.0.1:8123/'); await W(900); await p.locator('#play').tap(); await W(600); await shot('picker');
  if (await p.locator('.classes button').count()) { await p.locator('.classes button', { hasText: 'Miner' }).tap(); await W(200); await p.locator('.card.new button', { hasText: /start|make|begin|create|play/i }).last().tap(); await W(900); }
  await shot('world'); console.log(w, await G(() => { const s = game.state, p = s.players.p1; return [p.main, s.tool, p.skills]; }));
  await G(() => { const p = game.state.players.p1; delete p.main; p.skills.mining = 30; }); await W(300); await p.locator('#skills').tap(); await W(400); await shot('none'); await p.locator('.callings button', { hasText: 'Angler' }).tap(); await W(500); assert.equal(await G(() => game.state.players.p1.main), 'fishing'); await shot('picked');
  await G(() => { const q = game.state.players.p1, R = game.R; q.skills = { ...q.skills, mining: 5000, farming: 800, fishing: 40000, combat: 0, cooking: 60 }; }); await W(400); await shot('high'); await p.locator('#sheet button', { hasText: 'Change class' }).tap(); await W(300); await shot('change');
  const wide = await G(() => { const s = document.getElementById('sheet'); return s.scrollWidth - s.clientWidth; }); assert(wide <= 0, 'too wide by ' + wide); }
assert.deepEqual(errs, []); console.log('skills window ok'); await b.close();
