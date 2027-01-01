// node test/mana.mjs: what the lantern glasses hold, how fast mana comes back, and the three things that help with it
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as M from '../js/magic.js'; import { pack, unpack } from '../js/save.js';
const DT = .05, world = (glass = 4, ...own) => { const s = S.newWorld(5), p = S.join(s, 'a'); s.driftIn = s.skyNext = 1e9; for (const k in R.ISLANDS) s.found[k] = true; for (const k in R.BOSSES) s.beaten[k] = true; M.magicOf(s).glass = glass; for (const k of own) (s.wonders ||= {})[k] = 1; p.x = 62.5; p.y = 74.5; p.mana = M.manaMax(s); return [s, p]; };
const back = (secs, ...own) => { const [s, p] = world(7, ...own); p.mana = 0; for (let t = 0; t < secs; t += DT) { p.food = 10; S.tick(s, DT, []); } return p.mana; };
// Every glass holds more than the last, and the first one holds enough for any spell of the first two elements.
for (let n = 2; n < R.GLASSES.length; n++) assert(R.GLASSES[n].mana > R.GLASSES[n - 1].mana); for (const el of ['fire', 'water']) for (const k in R.ELEMENTS[el].tree) assert(!(R.ELEMENTS[el].tree[k].mana > R.GLASSES[1].mana), k);
// It comes back by itself, and half again as fast with the pendant.
{ const a = back(30.2), b = back(30.2, 'moonpendant'); assert(Math.abs(a - 30 / R.MAGIC.every) <= 1, a); assert(Math.abs(b - 45 / R.MAGIC.every) <= 1, b); assert(b > a * 1.35); }
// The vial holds more, also after saving, and nobody without a lantern has mana.
{ const [s, p] = world(4, 'tidevial'); assert.equal(M.manaMax(s), R.GLASSES[4].mana + 6); assert.equal(p.mana, M.manaMax(s)); const t = unpack(pack(s)).s; assert.equal(t.players.a.mana, p.mana); assert.equal(M.manaMax(t), M.manaMax(s)); const [u] = world(0, 'tidevial'); assert.equal(M.manaMax(u), 0); }
// The bracelet: every sixth blow with a blade, never a spell or a sling, and never over the top.
{ const fight = own => { const [s, p] = world(4, ...own), I = R.ISLANDS.hollow; s.sword = 6; s.inv.sword6 = 1; p.x = I.cx + .5; p.y = I.cy + .5; S.tick(s, DT, []); p.mana = 0; const o = { id: 77777, isle: 'hollow', kind: 'snuff', x: p.x + 1, y: p.y, hp: 9e5, st: 'rest', t: 99, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0, shield: 0 }; s.foes = [o]; let n = 0; p._sip = -99; for (let t = 0; t < 8 && n < 13; t += DT) { const ev = []; p.safe = 9; p.food = 10; o.st = 'rest'; o.t = 9; o.x = p.x + 1; o.y = p.y; p.foe = o.id; S.tick(s, DT, ev); n += ev.filter(e => e.e === 'strike' && !e.pet && !e.far).length; } return [n, p.mana]; };
  const [n, m] = fight(['shadowband']); assert(n >= 12); assert.equal(m, Math.floor(n / 6)); assert.equal(fight([])[1], 0);
  const [s, p] = world(4, 'shadowband'); for (let i = 0; i < 20; i++) M.drink(s, p, 'a', p, []); assert.equal(p.mana, M.manaMax(s)); }
console.log('mana holds');
