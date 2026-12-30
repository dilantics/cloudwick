// Pictures of the workbench shelves, worked by touch: a new world, and one far along.
import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import fs from 'fs'; import assert from 'assert';
const b = await chromium.launch(), errs = [];
for (const [tag, w, h] of [['early', 390, 844], ['late', 390, 844], ['small', 320, 568], ['wide', 1280, 800]]) {
  const p = await (await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: w < 500, isMobile: w < 500 })).newPage(); p.on('pageerror', e => errs.push(e.message)); const q = (f, a) => p.evaluate(f, a), W = ms => p.waitForTimeout(ms), shot = n => p.screenshot({ path: `/tmp/n_w_${tag}_${n}.png` });
  if (tag !== 'early') { const d = JSON.parse(fs.readFileSync('/tmp/end.json')); d.at = Date.now(); d.rev = 5; const s = d.s; s.players = { p1: { ...s.players.a, hp: 5 } }; s.inv.mstone = 1; s.inv.shard = 9; s.beaten = { foreman: true }; s.tool = 4; s.sword = 2; s.inv.coat = 0; await p.addInitScript(d => { if (!localStorage['cloudwick.save']) localStorage['cloudwick.save'] = d; }, JSON.stringify(d)); }
  await p.goto('http://127.0.0.1:8123/'); await W(400); await p.click('#play'); await W(600);
  await q(early => { const s = game.state, a = s.players.p1; if (early) { s.inv.wood = 6; s.inv.plank = 9; s.inv.stick = 4; s.inv.stone = 12; s.tool = 1; s.machines[900] = { id: 900, kind: 'bench', x: Math.floor(a.x) + 1, y: Math.floor(a.y), store: {} }; } let m = Object.values(s.machines).find(m => m.kind === 'bench'); if (!m) m = s.machines[900] = { id: 900, kind: 'bench', x: Math.floor(a.x) + 1, y: Math.floor(a.y), store: {} }; a.x = m.x + .5; a.y = m.y + 1.4; game.open(m.id); }, tag === 'early'); await W(400); await shot('open');
  for (const c of Object.keys(await q(() => game.R.SHELVES))) { await p.click(`[data-shelf=${c}]`); await W(120); assert.equal(await p.getAttribute(`[data-shelf=${c}]`, 'aria-pressed'), 'true'); if (/late/.test(tag) || /armor|decor/.test(c)) await shot(c); }
  assert(await q(() => [...document.querySelectorAll('.shelf span')].every(e => e.scrollWidth <= e.parentElement.clientWidth + 1 && e.getBoundingClientRect().width <= e.parentElement.getBoundingClientRect().width)), tag + ' label too wide');
  if (tag === 'early') { await p.click('[data-shelf=decor]'); await p.locator('#sheet .part .act').first().click(); await W(300); assert.equal(await q(() => game.state.inv.fence), 2); await shot('fence'); }
}
assert.deepEqual(errs, []); console.log('shelves ok'); await b.close();
