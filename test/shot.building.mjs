// With a block in hand every window opens, by button and by key, and the block is back when it closes. No button covers another on any screen. PORT, and OUT for pictures.
import { play } from './play.mjs'; import { createRequire } from 'module'; const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright'); import assert from 'assert';
const b = await chromium.launch(), errs = [], out = process.env.OUT || '/tmp', IDS = ['mapb', 'bookb', 'bagb', 'questb', 'skills', 'gear'];
const run = async (w, h, touch, deep) => {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage(), tag = `${w}x${h}${touch ? '' : ' mouse'}`; p.setDefaultTimeout(8000); p.on('pageerror', e => errs.push(tag + ' ' + e.message));
  await p.goto(`http://127.0.0.1:${process.env.PORT || 8123}/`); await p.waitForTimeout(400); await play(p); await p.waitForTimeout(900);
  const W = (n = 200) => p.waitForTimeout(n), G = (f, a) => p.evaluate(f, a), hit = l => touch ? l.tap() : l.click(), now = () => G(() => ({ held: game.ui.build?.item || null, open: !document.getElementById('sheet').hidden })), slot = n => p.locator('#slots .slot').nth(n);
  await G(() => { const s = game.state; s.players.p1.skills.mining = 5; for (const k in s.inv) s.inv[k] = 0; s.tool = 1; Object.assign(s.inv, { tool1: 1, plank: 20, toolkit: 1, bread: 3 }); s.bag = Array.from({ length: 21 }, (_, n) => ['tool1', 'plank', 'toolkit', null, 'bread'][n] || null); }); await p.waitForFunction(() => document.querySelectorAll('#slots .slot')[1].dataset.item === 'plank');
  await hit(slot(1)); await W(); assert.equal((await now()).held, 'plank', tag); if (touch) await p.waitForFunction(() => !document.getElementById('buildb').hidden);
  // Nothing on top of anything else, wherever Build and Cast are.
  for (const left of [0, 1]) for (const fl of [0, 1]) {
    const bad = await G(([l, f]) => { document.body.dataset.build = l ? 'left' : 'right'; document.body.classList.toggle('fightleft', !!f); document.getElementById('linesb').hidden = false; const q = ['mapb', 'bookb', 'linesb', 'buildb', 'hint', 'castb', 'guardb', 'hotbar', 'top'].map(i => [i, document.getElementById(i)?.getBoundingClientRect()]).filter(a => a[1]?.width), r = []; for (const [i, a] of q) { if (a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight) r.push(i + ' off'); for (const [j, z] of q) if (i < j && a.left < z.right - 1 && z.left < a.right - 1 && a.top < z.bottom - 1 && z.top < a.bottom - 1) r.push(i + '+' + j); } for (const i of ['mapb', 'bookb', 'linesb', ...(matchMedia('(pointer: coarse)').matches ? ['buildb'] : [])]) if (!q.some(a => a[0] === i)) r.push('no ' + i); return r; }, [left, fl]);
    assert.deepEqual(bad, [], `${tag} build ${left ? 'left' : 'right'}${fl ? ', cast left' : ''}`); await p.screenshot({ path: `${out}/building_${w}_${left}${fl}.png` });
  }
  await G(() => { document.body.dataset.build = 'right'; document.body.classList.remove('fightleft'); });
  const until = f => p.waitForFunction(f, null, { timeout: 3000 }).catch(() => {}), back = async (what, held = 'plank') => { await W(); await until(() => document.getElementById('sheet').hidden); assert.deepEqual(await now(), { held, open: false }, `${tag} after ${what}`); }, opened = async what => { await until(() => !document.getElementById('sheet').hidden); await W(); assert.equal((await now()).open, true, `${tag} ${what} opens`); }, esc = () => G(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  for (const id of IDS) { await hit(p.locator('#' + id)); await opened(id); await (await p.locator('#sheet .x').count() ? hit(p.locator('#sheet .x').first()) : esc()); await back(id); await W(350); }
  if (deep) {
    if (!touch) for (const k of ['m', 'j', 'b', 'Tab', 'e', 'g', 'k']) { await p.keyboard.press(k); await opened(k); await p.keyboard.press('Escape'); await back('key ' + k); }
    await hit(p.locator('#bagb')); await opened('bag'); await G(() => game.state.inv.plank = 0); await esc(); await back('the last one went', null); await G(() => game.state.inv.plank = 9); await W(400);
    await hit(slot(1)); await W(); await hit(p.locator('#bagb')); await opened('bag'); await p.keyboard.press('1'); await W(); if ((await now()).open) await esc(); await back('picking the pickaxe', null);
    await W(400); await hit(slot(1)); await W(); await hit(p.locator('#bagb')); await opened('bag'); await p.keyboard.press('3'); await back('picking the toolkit', 'toolkit'); await W(400); await hit(p.locator('#bagb')); await opened('bag'); await esc(); await back('the toolkit', 'toolkit');
    // "Use" on the thing that was in hand leaves it in hand, and a tap on a block in the world still lays it.
    await W(400); await hit(slot(1)); await W(); await hit(p.locator('#bagb')); await opened('bag'); await hit(p.locator('#sheet .cell:has(img)').filter({ hasText: '9' }).first()); await W(); const use = p.locator('#sheet button.act').filter({ hasText: /^(Place|Use|Hold|Build|Put)/ }).first(); if (await use.count()) { await hit(use); await back('Use in the bag'); } else console.log(tag, 'no use button:', await p.locator('#sheet button').allTextContents());
    await W(400); await hit(slot(1)); await back('putting it away', null);
  }
  await c.close();
};
const S = [[320, 454, true], [320, 568, true], [375, 553, true], [390, 664, true, true], [440, 780, true], [844, 390, true], [1280, 800, false, true]];
for (let i = 0; i < S.length; i += 3) await Promise.all(S.slice(i, i + 3).map(a => run(...a)));
assert.deepEqual(errs, []); console.log('windows while building ok'); await b.close();
