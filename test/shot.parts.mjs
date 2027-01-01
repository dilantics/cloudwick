// Making a missing material from inside a recipe, by finger and by mouse. PORT, and OUT for pictures.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [], port = process.env.PORT || 8123, out = process.env.OUT || '/tmp';
await Promise.all([['phone', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }], ['wide', { viewport: { width: 1280, height: 760 } }]].map(async ([name, o]) => {
  const p = await (await b.newContext(o)).newPage(), touch = !!o.hasTouch; p.setDefaultTimeout(5000); p.on('pageerror', e => { errs.push(e.message); console.log(name, e.message); }); await p.goto(`http://127.0.0.1:${port}/`); await p.waitForTimeout(400); await play(p); await p.waitForTimeout(500);
  const W = (n = 250) => p.waitForTimeout(n), G = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: `${out}/${name}_${n}.png` }), hit = l => touch ? l.tap() : l.click(), tip = () => G(() => document.getElementById('tip').hidden ? '' : document.getElementById('tip').innerText), toast = () => G(() => document.getElementById('toast').classList.contains('on') ? document.getElementById('toast').innerText : ''), inv = i => G(i => game.state.inv[i] | 0, i);
  const chip = (row, i) => p.locator(`#sheet .part[data-about=${row}] .cost [data-tip=${i}]`).first(), shelf = async k => { await hit(p.locator(`[data-shelf=${k}]`)); await W(); };
  // Reads the card, then makes it: one click after a hover, or two taps.
  const read = async l => { await l.scrollIntoViewIfNeeded(); await W(150); if (touch) await l.tap(); else { await p.mouse.move(5, 5); await l.hover(); } await W(150); return tip(); };
  const set = o => G(o => { const s = game.state; for (const i in s.inv) if (!/^(tool|sword)/.test(i)) s.inv[i] = 0; Object.assign(s.inv, o); game.S.tidy(s); }, o);
  await G(() => { const { state: s, S } = game; s.driftIn = 1e9; for (const i of ['quarry', 'pit', 'dunes', 'marsh', 'bar']) s.found[i] = true; s.beaten.foreman = true; s.tool = 4; const a = s.players.p1, x = Math.floor(a.x), y = Math.floor(a.y); for (const d of [-1, 1]) delete s.nodes[S.key(x + d, y)]; s.machines = { 90: { id: 90, kind: 'bench', x: x + 1, y, store: {}, cd: 0 }, 91: { id: 91, kind: 'furnace', x: x - 1, y, store: {}, cd: 0, recipe: 'coal', queue: 0, left: 0 } }; s.nextId = 200; });
  await set({ plank: 60, copper: 30, stone: 60, iron: 3, wood: 4 }); await G(() => game.open(90)); await W(400); await shelf('machines'); if (await p.locator('[data-drop=hammer]').count()) { await hit(p.locator('[data-drop=hammer]')); await W(); await hit(p.locator('[data-pick=hammer]')); await W(); }
  let t = await read(chip('hammer', 'gear')); assert.match(t, /Made from/); assert.match(t, touch ? /Tap again to make 3/ : /Click to make 3/); assert.match(t, /30\/2|2\/2/); await shot('card'); assert.equal(await inv('gear'), 0, 'reading makes nothing');
  await hit(chip('hammer', 'gear')); await W(300); assert.equal(await inv('gear'), 3, 'only what was short'); assert.equal(await inv('copper'), 24); assert(await G(() => !document.getElementById('sheet').hidden), 'the window stays');
  // Nothing to make it from.
  await set({ plank: 60, stone: 60 }); await W(); t = await read(chip('hammer', 'gear')); assert.match(t, /No materials/); await hit(chip('hammer', 'gear')); await W(200); assert.match(await toast(), /No materials/); await W(300); assert(await G(() => { const r = document.getElementById('toast').getBoundingClientRect(), t = document.getElementById('toast'); t.style.pointerEvents = 'auto'; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); t.style.pointerEvents = ''; return t.contains(e); }), 'the words are in front of the window'); await shot('none'); assert.equal(await inv('gear'), 0);
  // Smelted things say where they come from.
  await shelf('parts'); await read(chip('gear', 'copper')); await hit(chip('gear', 'copper')); await W(200); assert.match(await toast(), /Smelt/); assert.match(await read(chip('gear', 'copper')), /Made from/); await shot('smelt');
  // Enough of it already: a click does nothing.
  await set({ copper: 9 }); await W(); await read(chip('gear', 'copper')); await hit(chip('gear', 'copper')); await W(200); assert.equal(await inv('copper'), 9); assert.equal(await inv('gear'), 0);
  // The bag, away from a workbench: sticks for lack of planks, planks out of logs.
  await hit(p.locator('#sheet .x')); await W(); await G(() => { game.state.machines[90].x += 9; }); await set({ wood: 4 }); await hit(p.locator('#bagb')); await W(400); await read(chip('stick', 'plank')); await hit(chip('stick', 'plank')); await W(300); assert.equal(await inv('plank'), 4);
  // In the furnace: a hovered button shows what it takes.
  await hit(p.locator('#sheet .x')); await W(); await G(() => game.open(91)); await W(400); if (!touch) { await p.locator('#sheet .picks [data-about=copper]').hover(); await W(150); assert.match(await tip(), /Made from/); await shot('furnace'); }
  // The beacon, out of reach of a workbench.
  await hit(p.locator('#sheet .x')); await W(); await G(() => { document.getElementById('questb').click(); }); await W(400); await shot('quests');
}));
assert.deepEqual(errs, []); console.log('making materials ok'); await b.close();
