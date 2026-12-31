// Pictures of the five later mines and what their marks do.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import fs from 'fs'; import assert from 'assert';
const b = await chromium.launch(), errs = [], d = JSON.parse(fs.readFileSync('/tmp/end.json')); d.at = Date.now(); d.rev = 6; const s0 = d.s; s0.players = { p1: { ...s0.players.a, hp: 5 } }; s0.drift = null; s0.mines = {}; s0.tempers = {};
const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(s => { if (!localStorage.getItem('cloudwick.save')) localStorage.setItem('cloudwick.save', s); }, JSON.stringify(d));
await p.goto('http://127.0.0.1:8123/'); await p.waitForTimeout(400); await play(p); await p.waitForTimeout(600); const shot = n => p.screenshot({ path: `/tmp/n_x_${n}.png` }), W = ms => p.waitForTimeout(ms), q = (f, a) => p.evaluate(f, a);
for (const m of ['dunes', 'reef', 'peaks', 'frost', 'ember']) {
  await q(m => { const h = game.S.HATCH[m], a = game.state.players.p1; a.x = h[0] + .5; a.y = h[1] + 1.4; a.safe = 99; a.hp = 5; }, m); await W(500); await shot(m + '_hatch');
  await q(m => { const s = game.state, a = s.players.p1; s.mines[m] = { done: 2, n: 0 }; const I = game.R.ISLANDS[m + '3']; a.x = I.cx + .5; a.y = I.cy + 2.5; a.safe = 99; }, m); await W(2600); await shot(m + '_3');
}
const power = async (on, mark) => { await q(([on, mark]) => { const s = game.state; s.tempers = { own: { [mark + '.' + on]: 1 }, [on]: mark }; const a = s.players.p1; a.x = 63.5; a.y = 76.6; a.safe = 99; a.hp = 5; }, [on, mark]); await W(200); };
await power('tool', 'mfrost'); await q(() => { const a = game.state.players.p1; a.x = 60.5; a.y = 73.5; }); await p.keyboard.down('ArrowLeft'); await W(1900); await shot('ice'); console.log('frozen tiles', await q(() => Object.keys(game.state.slick || {}).length)); await p.keyboard.up('ArrowLeft'); await W(300);
assert.deepEqual(errs, []); console.log('later mines ok'); await b.close();
