import { vaultArt } from './vaultart.js';
import { runeArt } from './runeart.js';
import { foundry } from './foundryart.js';
import { trashArt } from './trashart.js';
import { wellArt } from './wellspring.js'; import { wonderArt } from './wonders.js';
import { kettleArt } from './kettleart.js';
import * as Ml from './meals.js'; import * as R from './rules.js';
import { HUES } from './hues.js';
import { kinSprites } from './kinart.js'; import { skyArt } from './skyart.js';
import { gulpArt } from './gulpart.js'; import { dollyArt } from './dollyart.js'; import { canArt } from './canart.js'; import { CANS } from './cans.js'; import { greenArt, MOSS, MOSS_ICON } from './greenart.js'; import { farArt, FAR_GROUND, FAR_ICONS } from './farart.js'; import { wildArt } from './wildart.js'; import { POND_TINTS } from './ponds.js'; import { questArt } from './questart.js'; import { reachArt } from './reachart.js'; import { larderArt } from './larderart.js'; import { potionArt } from './potionart.js'; import { feastArt } from './feastart.js'; import { hungerArt } from './hungerart.js'; import { railArt } from './railart.js'; import { makerArt } from './makerart.js'; import { fuelArt } from './fuelart.js'; import { magicArt } from './magicart.js'; import { ELEMENTS } from './spells.js'; import { wattArt } from './wattart.js'; import { KITS, METALS, LOOKS, SETS, CRATES, LAKES, FISHES, CRABS, SHRINES, MINES, LODES, SECRETS, ISLANDS, scarfOf } from './rules.js';
// Every picture in the game is drawn here, pixel by pixel, from code.
const INK = '#2a2237';
const hash = (x, y = 0, s = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export { hash, INK };
export function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

// A tiny pixel painter.
class Px {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  p(x, y, c) { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  g(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  r(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, c); return this; }
  // Shaded round shape lit from the upper left. cs = dark to light.
  b(cx, cy, rx, ry, cs, seed = 0) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const a = (x + .5 - cx) / rx, b = (y + .5 - cy) / ry; if (a * a + b * b > 1) continue;
      const v = .5 - a * .3 - b * .5 + (hash(x, y, seed) - .5) * .16; this.p(x, y, cs[Math.max(0, Math.min(cs.length - 1, Math.floor(v * cs.length)))]);
    } return this;
  }
  l(x0, y0, x1, y1, c, t = 1) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) this.r(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), t, t, c); return this; }
  o(c = INK) { const s = this.d.slice(), g = (x, y) => x >= 0 && y >= 0 && x < this.w && y < this.h ? s[y * this.w + x] : null; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!g(x, y) && (g(x - 1, y) || g(x + 1, y) || g(x, y - 1) || g(x, y + 1))) this.p(x, y, c); return this; }
  c() { const c = canvas(this.w, this.h), g = c.getContext('2d'); this.d.forEach((v, i) => { if (v) { g.fillStyle = v; g.fillRect(i % this.w, i / this.w | 0, 1, 1); } }); return c; }
}
const P = (w, h) => new Px(w, h);

const LEAF = ['#2f6b4f', '#3f8a52', '#5cab54', '#8bcf62'], LEAF2 = ['#3a7a48', '#5a9f4c', '#83c252', '#b3dd6c'];
const ROCK = ['#5d6178', '#7b8096', '#9ba1b3', '#c3c8d2'], WOOD = ['#5f3a34', '#8a5640', '#b57c4e', '#d6a266'];
const BRASS = ['#8a5a2e', '#c08a3a', '#e8bb55', '#fbe08c'], COPPER = ['#8c4035', '#c4633f', '#e68e55', '#f8bd84'];
const SAND = ['#b98450', '#d9a963', '#efca82', '#fbe3a8'], TEAL = ['#1c4a55', '#2b6a70', '#3f8f8c', '#6bb9a8'];
const FIRE0 = ['#d9482f', '#f47b34', '#ffb347', '#fff0a8'];

export function sprites() { const FIRE = FIRE0;
  const S = {};
  S.tree = [0, 1].map(v => { const a = P(26, 34); a.r(11, 23, 4, 9, WOOD[1]).r(11, 23, 1, 9, WOOD[2]).r(14, 24, 1, 8, WOOD[0]).r(9, 31, 8, 1, WOOD[0]); a.b(13, 20, 10.5, 6.5, LEAF, v).b(12.5, 13.5, 9, 6.5, LEAF, v + 1).b(13, 7.5, 6.5, 6, LEAF, v + 2); if (v) for (const [x, y] of [[7, 19], [17, 14], [11, 9], [18, 21]]) a.r(x, y, 2, 2, '#f07a4a').p(x, y, '#ffb27a'); return a.o().c(); });
  S.bush = [0, 1].map(v => { const a = P(20, 16); a.b(6.5, 9.5, 5, 5, LEAF2, v).b(13.5, 9.5, 5, 5, LEAF2, v + 4).b(10, 7, 6, 5.5, LEAF2, v + 8); for (const [x, y] of v ? [[5, 8], [12, 5], [14, 10]] : [[7, 5], [13, 8], [4, 10]]) a.p(x, y, '#fff3d6').p(x + 1, y, '#ffd2c2'); return a.o().c(); });
  const rock = (extra, v = 0) => { const a = P(22, 19); a.b(8, 11.5, 7, 6.2, ROCK, v).b(15, 12.5, 5.5, 5, ROCK, v + 3).b(11.5, 8, 6, 5.5, ROCK, v + 6); a.l(11, 6, 13, 10, ROCK[0]).p(6, 11, ROCK[0]).p(7, 12, ROCK[0]); extra?.(a); return a.o().c(); };
  S.rock = [rock(null, 0), rock(a => a.r(5, 8, 3, 1, '#7fae5c').r(4, 9, 3, 1, '#5c9150'), 9)];
  S.coal = [rock(a => { for (const [x, y] of [[6, 9], [12, 5], [15, 11], [9, 13]]) a.b(x + 1.5, y + 1.5, 2.4, 2.2, ['#1e1b2b', '#2f2c40', '#55536c']); })];
  S.ore = [rock(a => { for (const [x, y] of [[5, 9], [11, 5], [15, 11], [9, 13]]) a.b(x + 1.5, y + 1.5, 2.5, 2.2, COPPER).p(x + 1, y + 1, '#ffe2b8'); })];
  for (const k in METALS) if (!METALS[k].old) S[METALS[k].ore] = [rock(a => { for (const [x, y] of [[5, 9], [11, 5], [15, 11], [9, 13]]) a.b(x + 1.5, y + 1.5, 2.7, 2.4, METALS[k].tone).p(x + 1, y + 1, '#ffffff'); })];
  S.seal = [0, 1].map(v => { const a = P(26, 22), C = ['#1c1533', '#2d2150', '#463573', '#6a52a0']; a.b(8, 15 - v, 6, 5, C, v).b(18, 14 + v, 6.5, 5, C, v + 2).b(13, 9 + v, 6, 5, C, v + 4); for (const [x, y] of [[4, 6], [20, 4], [12, 2]]) a.r(x, y + v, 2, 5, C[2]).p(x, y + v, C[3]); return a.c(); });
  S.cobble = [(() => { const a = P(18, 20); a.r(1, 5, 16, 14, ROCK[1]).r(1, 5, 16, 6, ROCK[3]).r(1, 11, 16, 1, ROCK[0]); for (const [x, y, w] of [[2, 6, 5], [8, 6, 4], [13, 7, 3], [5, 9, 6]]) a.r(x, y, w, 2, ROCK[2]); for (const [x, y, w, h] of [[2, 12, 5, 3], [8, 12, 7, 3], [3, 16, 7, 2], [11, 16, 5, 2]]) a.r(x, y, w, h, ROCK[2]).r(x, y, w, 1, '#afb4c3'); return a.o().c(); })()];
  S.sapling = [0, 1, 2].map(v => { const a = P(14, 20), h = [5, 8, 12][v]; a.r(6, 19 - h, 2, h, WOOD[1]); a.b(4.5, 18 - h, 3, 2.4, LEAF2, v).b(9.5, 17 - h, 3, 2.4, LEAF2, v + 1); if (v) a.b(7, 15 - h, 3.4 + v * .5, 3, LEAF2, 5); return a.o().c(); });
  // Flat pools sit level with the ground. Two frames each.
  const pool = (cs, lip, f, foam) => { const a = P(18, 18); for (let y = 0; y < 14; y++) for (let x = 0; x < 16; x++) { if ((x < 2 || x > 13) && (y < 2 || y > 11)) continue; const v = Math.sin((x + f * 3) * .9 + Math.sin(y * .8 + f) * 1.6) + Math.sin(y * 1.1 - f); a.p(x + 1, y + 2, y < 2 ? lip : v > 1.1 ? cs[3] : v > .3 ? cs[2] : v > -.9 ? cs[1] : cs[0]); } if (foam) a.p(5 + f * 2, 8, '#fff').p(11 - f, 11, '#fff'); return a.o().c(); };
  S.lava = [0, 1].map(f => pool([FIRE[0], FIRE[1], FIRE[1], FIRE[3]], '#8c3230', f)); S.water = [0, 1].map(f => pool(['#2f7fb0', '#3f97c4', '#5cb4d6', '#b5ecf2'], '#2b5f88', f, true));
  S.ice = [0, 1].map(v => { const a = P(18, 20), t = v * 5; a.r(2 + v, 4 + t, 14 - v * 2, 14 - t, '#7cc0de').r(2 + v, 4 + t, 14 - v * 2, 5, '#d6f5fb').r(3 + v, 5 + t, 5, 2, '#ffffff').l(11, 12 + v, 14, 15, '#c4ecf5').r(2 + v, 9 + t, 14 - v * 2, 1, '#a5dcee'); return a.o('#2f6d86').c(); });
  S.dune = [0, 1].map(v => { const a = P(22, 14); a.b(11, 11, 9.5, 5, SAND, v).b(9 + v * 4, 7, 5, 4.2, SAND, v + 2); a.r(0, 13, 22, 1, null); return a.o('#7a5140').c(); });
  S.cactus = [0, 1].map(v => { const C = ['#2c6f62', '#3a9274', '#64b886', '#a5dfa0'], a = P(20, 25); a.b(10, 14, 3.6, 10, C, v).b(4.5, 12, 2.2, 4, C, 2).r(4, 14, 5, 3, C[1]).b(15.5, 9.5, 2.2, 4, C, 3).r(12, 11, 4, 3, C[1]); for (let y = 6; y < 22; y += 3) a.p(9, y, '#e9ffd0').p(11, y + 1, '#1f5650'); a.r(9, 3, 3, 2, '#f27a8c').p(10, 2, '#ffc0b8'); return a.o().c(); });

  S.bench = (() => { const a = P(22, 19); a.r(2, 6, 18, 5, WOOD[2]).r(2, 6, 18, 1, WOOD[3]).r(2, 11, 18, 2, WOOD[1]).r(3, 13, 3, 5, WOOD[1]).r(16, 13, 3, 5, WOOD[1]).r(6, 14, 10, 1, WOOD[0]); a.l(5, 9, 10, 4, WOOD[0]).r(9, 2, 4, 3, ROCK[2]).r(9, 2, 4, 1, ROCK[3]); a.r(14, 7, 4, 2, TEAL[2]).p(14, 7, TEAL[3]); return a.o().c(); })();
  const furnace = (on, M) => { const a = P(22, 28); a.r(3, 9, 16, 17, M ? M[1] : '#a4584a').r(3, 9, 16, 2, M ? M[3] : '#cf7c5e'); for (let y = 11; y < 26; y += 3) for (let x = 3 + (y % 2) * 3; x < 19; x += 6) a.r(x, y, 1, 3, M ? M[0] : '#7a3d3c').r(3, y + 2, 16, 1, M ? M[2] : '#87453f'); a.r(2, 24, 18, 3, ROCK[1]).r(2, 24, 18, 1, ROCK[2]); a.r(7, 3, 8, 7, ROCK[1]).r(7, 3, 8, 1, ROCK[3]).r(8, 1, 6, 2, ROCK[2]).r(9, 1, 4, 1, INK); a.r(7, 16, 8, 8, INK).r(8, 15, 6, 1, INK); if (on) a.r(8, 20, 6, 4, FIRE[0]).r(8, 21, 6, 3, FIRE[1]).r(9, 19, 2, 4, FIRE[2]).r(12, 21, 1, 2, FIRE[2]).r(10, 22, 2, 2, FIRE[3]); else a.r(8, 22, 6, 2, '#4a3a48'); if (M) { for (const x of [4, 16]) a.r(x, 12, 2, 10, '#e68e55').r(x, 13, 2, 1, '#8c4035').r(x, 16, 2, 1, '#8c4035').r(x, 19, 2, 1, '#8c4035'); if (on) a.r(8, 19, 6, 5, '#46589c').l(12, 18, 9, 21, '#d8f3ff').l(9, 21, 13, 21, '#d8f3ff').l(13, 21, 10, 24, '#ffffff'); } return a.o().c(); };
  S.furnace = [furnace(false), furnace(true)];
  // Machines take the colour of the metal they are improved with.
  const BZ = ['#7a4f22', '#a8752f', '#e0923a', '#ffd9a0'], SK = ['#2f5a86', '#4c8cc0', '#86c4e8', '#d8f3ff'], SV = ['#6f7690', '#a3adc2', '#d5dde8', '#ffffff'], MO = ['#5a5590', '#8d88c8', '#c3bff0', '#f4f1ff'], RED = ['#6e2f3a', '#a3473f', '#cf6a4c', '#f0a070'], DEEP = ['#232a55', '#36427f', '#5061ad', '#8a9be0'];
  const picker = (BRASS, TEAL) => [0, 1].map(f => { const a = P(22, 24); a.r(6, 18, 2, 5, BRASS[0]).r(14, 18, 2, 5, BRASS[0]); a.b(11, 13, 7, 6.5, TEAL).r(5, 12, 12, 2, BRASS[2]).r(5, 14, 12, 1, BRASS[0]); a.b(11, 6, 4, 3.5, BRASS); a.r(9, 5, 2, 2, INK).r(12, 5, 2, 2, INK); f ? a.l(17, 13, 20, 17, WOOD[2], 1).r(18, 17, 3, 2, ROCK[3]) : a.l(17, 12, 20, 8, WOOD[2], 1).r(18, 6, 3, 2, ROCK[3]); a.r(1, 11, 3, 1, BRASS[2]).r(2, 10, 1, 3, BRASS[2]); return a.o().c(); });
  const CU = ['#8c4035', '#a8553c', '#c4633f', '#f8bd84'], STL = ['#4a5068', '#6b7288', '#858da4', '#c3c8d2'];
  [CU, BZ, STL, SK, LOOKS.dawnmetal, LOOKS.voltsteel].forEach((M, n) => { S['furnace' + (n + 2)] = [furnace(false, M), furnace(true, M)]; });
  // A drum of wound copper between two plates, with a small chimney.
  [CU, BZ, STL, SK, LOOKS.dawnmetal, LOOKS.voltsteel].forEach((M, n) => { S['dynamo' + (n ? n + 1 : '')] = [0, 1].map(f => { const a = P(24, 26); a.r(2, 21, 20, 4, ROCK[1]).r(2, 21, 20, 1, ROCK[3]).r(5, 9, 14, 12, '#a8553c'); for (let x = 5 + f; x < 19; x += 3) a.r(x, 9, 1, 12, '#f8bd84').r(x + 1, 9, 1, 12, '#6e2f2a'); a.r(3, 7, 3, 15, M[1]).r(3, 7, 1, 15, M[3]).r(18, 7, 3, 15, M[1]).r(18, 7, 1, 15, M[3]).r(9, 3, 5, 6, M[0]).r(9, 3, 5, 1, M[2]).r(10, 2, 3, 1, INK); if (f) a.l(12, 11, 9, 15, '#ffffff', 1).l(9, 15, 14, 15, '#ffe08c', 1).l(14, 15, 11, 19, '#ffffff', 1); return a.o().c(); }); });
  S.pipe = P(18, 12).r(1, 3, 16, 6, '#a8553c').r(1, 3, 16, 2, '#f8bd84').r(1, 8, 16, 1, '#6e2f2a').r(2, 2, 3, 8, '#c4633f').r(13, 2, 3, 8, '#c4633f').r(2, 2, 3, 1, '#f8bd84').r(13, 2, 3, 1, '#f8bd84').o().c();
  S.picker = picker(BRASS, TEAL); S.picker2 = picker(CU, TEAL); S.picker3 = picker(BZ, RED); S.picker4 = picker(STL, TEAL); S.picker5 = picker(SK, DEEP); S.picker6 = picker(LOOKS.dawnmetal, RED); S.picker7 = picker(LOOKS.voltsteel, DEEP);
  const jar = BRASS => { const a = P(18, 22); a.b(9, 13, 6.5, 7.5, ['#3f8fb0', '#5fb4c9', '#93d6da', '#d3f3ea']).r(6, 4, 6, 3, BRASS[2]).r(6, 4, 6, 1, BRASS[3]).r(5, 2, 8, 2, BRASS[1]); a.r(5, 9, 1, 6, '#f2fff5').p(6, 8, '#f2fff5'); a.b(9, 11, 3.5, 2, ['#cfe6ea', '#ffffff']).p(7, 15, '#fff').p(10, 16, '#fff').p(12, 14, '#fff'); a.r(5, 20, 8, 1, WOOD[1]); return a.o().c(); }; S.jar = jar(BRASS); S.jar2 = jar(SV);
  const kite = (BRASS, WOOD) => { const a = P(18, 34); a.r(8, 6, 2, 26, WOOD[2]).r(8, 6, 1, 26, WOOD[3]).r(5, 30, 8, 2, WOOD[1]).r(3, 8, 12, 1, WOOD[1]).b(9, 12, 3, 3, BRASS).r(8, 11, 2, 2, INK); return a.o().c(); }; S.kite = kite(BRASS, WOOD); S.kite2 = kite(MO, MO);
  S.flykite = (() => { const a = P(16, 16); for (let y = 0; y < 13; y++) { const w = y < 5 ? y + 1 : Math.max(0, Math.round((13 - y) * .62)); a.r(7 - w, y + 1, w, 1, '#f0774b').r(7, y + 1, w + 1, 1, '#ffd38a'); } return a.o().c(); })();
  S.crate = P(18, 17).r(1, 4, 16, 11, WOOD[1]).r(1, 4, 16, 4, WOOD[2]).r(1, 4, 16, 1, WOOD[3]).r(1, 8, 16, 1, WOOD[0]).r(1, 11, 16, 1, WOOD[0]).r(3, 4, 2, 11, ROCK[1]).r(13, 4, 2, 11, ROCK[1]).r(3, 4, 1, 11, ROCK[3]).r(13, 4, 1, 11, ROCK[3]).r(7, 7, 4, 4, ROCK[2]).r(7, 7, 4, 1, ROCK[3]).r(8, 9, 2, 1, INK).o().c();
  const chest = open => { const a = P(18, 17); a.r(2, 8, 14, 7, TEAL[1]).r(2, 13, 14, 2, TEAL[0]).r(2, 8, 14, 1, BRASS[2]); if (open) a.r(2, 2, 14, 5, TEAL[0]).r(3, 3, 12, 4, '#ffe9a6').r(2, 1, 14, 1, BRASS[2]); else a.r(2, 4, 14, 4, TEAL[2]).r(3, 3, 12, 1, TEAL[3]); a.r(8, 8, 2, 3, BRASS[3]).r(2, 4, 1, 11, BRASS[1]).r(15, 4, 1, 11, BRASS[1]); return a.o().c(); };
  S.chest = [chest(false), chest(true)];
  S.drift = (() => { const a = P(22, 32); a.b(11, 9, 8, 7.8, ['#c04f4a', '#e87757', '#ffb27a', '#ffe0b0']).r(10, 2, 2, 14, '#fff0d0').l(6, 16, 8, 22, WOOD[2]).l(16, 16, 14, 22, WOOD[2]); a.r(7, 22, 8, 7, WOOD[2]).r(7, 22, 8, 1, WOOD[3]).r(7, 25, 8, 1, WOOD[0]).r(10, 22, 2, 7, WOOD[1]); return a.o().c(); })();

  S.tuft = [0, 1].map(v => { const a = P(16, 13); for (const [x, h, d] of v ? [[3, 6, -1], [6, 9, 0], [9, 8, 1], [12, 5, 1]] : [[2, 5, -1], [5, 8, -1], [8, 10, 0], [11, 7, 1]]) a.l(x, 12, x + d, 12 - h, LEAF2[1], 2).p(x + d, 12 - h, '#e9d67e').p(x + d + 1, 12 - h, LEAF2[3]); return a.o().c(); });
  S.coral = [0, 1].map(v => { const C = v ? ['#b0456e', '#d9668a', '#f59aa8', '#ffd0c9'] : ['#b8532f', '#e57a48', '#ffa873', '#ffd9ae'], a = P(20, 22); a.r(8, 12, 4, 9, C[1]).l(9, 13, 4, 7, C[1], 3).l(10, 13, 15, 5, C[2], 3).l(9, 12, 9, 3, C[2], 3).l(12, 15, 17, 12, C[1], 2).b(5, 6, 2.6, 2.6, C, v).b(16, 5, 2.8, 2.6, C, 1).b(10, 3.6, 2.8, 2.8, C, 2).b(17, 12, 2, 2, C, 3); return a.o().c(); });
  S.bed = [0, 1].map(w => { const a = P(16, 16), C = w ? ['#4a2c30', '#5d3a38', '#6e4840'] : ['#7a4c3e', '#93604a', '#a9745a']; a.r(1, 2, 14, 12, C[1]); for (let y = 3; y < 14; y += 3) a.r(1, y, 14, 1, C[2]).r(1, y + 1, 14, 1, C[0]); return a.o('#5a3835').c(); });
  const G4 = ['#5a9f4c', '#83c252'], wheat = v => { const a = P(18, 22), h = [4, 9, 14, 15][v], c = v > 2 ? ['#c98f3a', '#f0c257', '#ffe79a'] : ['#4d9148', '#7fbd50', '#b3dd6c']; for (const [i, x] of [3, 7, 11, 14].entries()) { const q = h - (i % 2) * 2; a.l(x, 20, x, 20 - q, c[i % 2], 1); if (v > 1) a.r(x - 1, 20 - q, 3, 5, c[1]).r(x - 1, 20 - q, 1, 5, c[2]); else a.p(x + 1, 20 - q + 1, c[1]).p(x - 1, 20 - q + 2, c[1]); } return a.o().c(); };
  const vine = (v, C) => { const a = P(20, 18); a.b(6, 14, [2.5, 4, 5, 5][v], 2.6, G4).b(14, 14.5, [2, 3.5, 4.5, 4.5][v], 2.4, G4, 2); if (v === 2) a.b(10, 12, 3, 3, C); if (v === 3) { a.b(10, 9.5, 6.5, 6, C, 2); for (const x of [6, 10, 13]) a.l(x, 5, x, 13, C[0]); a.r(9, 2, 2, 2, G4[0]); } return a.o().c(); };
  const bloom = v => { const a = P(18, 24), h = [4, 9, 13, 15][v]; a.r(8, 22 - h, 2, h, G4[0]).b(5, 19, 3, 2, G4).b(13, 17, 3, 2, G4, 1); if (v > 1) a.b(9, 22 - h, v + 2, v + 2, [FIRE[0], FIRE[1], FIRE[2], FIRE[3]]); return a.o().c(); };
  // sunroot: a low sun-coloured root. saltleaf: pale waxy leaves. windbean: pods on a tall stalk. frostberry: blue berries on a bush.
  const root = v => { const a = P(20, 18); a.b(10, 13, [2.4, 4, 5.5, 5.5][v], [2, 3, 3.6, 3.6][v], G4).l(10, 13, 6, 14 - v * 3, G4[1], 2).l(10, 13, 14, 14 - v * 3, G4[0], 2); if (v > 1) a.b(10, 14, v + 2, v + 1, ['#b5642c', '#e59a3a', '#ffcf6b', '#fff0b0']); return a.o().c(); };
  const leaf = v => { const a = P(20, 20), h = [4, 8, 12, 14][v], C = ['#4f9a94', '#84c9b8', '#c9efdc']; for (const [x, d, k] of [[7, -3, 0], [13, 3, 0], [10, 0, 1]]) a.l(x, 18, x + d, 18 - h + (k ? 0 : 3), C[k], 3).p(x + d, 18 - h + (k ? 0 : 3), C[2]); if (v > 2) a.r(9, 5, 2, 5, C[2]).r(4, 8, 1, 3, C[2]).r(16, 8, 1, 3, C[2]); return a.o().c(); };
  const bean = v => { const a = P(18, 26), h = [5, 11, 18, 20][v]; a.l(9, 24, 9, 24 - h, G4[0], 2).b(6, 20, 3, 2, G4); if (v) a.b(13, 24 - h * .5, 3, 2, G4, 1); if (v > 1) for (const [x, y] of [[4, 9], [14, 7], [5, 15], [14, 14]].slice(0, v > 2 ? 4 : 2)) a.r(x - 1, y, 3, 6, v > 2 ? '#8d7bd0' : '#7fbd50').r(x - 1, y, 1, 5, v > 2 ? '#c9baff' : '#b3dd6c'); return a.o().c(); };
  const berry = v => { const a = P(20, 20); a.b(10, 14, [3, 5, 7.5, 7.5][v], [3, 4, 5.4, 5.4][v], ['#3f7a78', '#5fa39a', '#94cfc0']); if (v > 1) for (const [x, y] of [[6, 12], [11, 10], [14, 14], [9, 16]].slice(0, v > 2 ? 4 : 1)) a.b(x, y, 1.9, 1.9, ['#3f5fae', '#6f9be8', '#cfe6ff']); return a.o().c(); };
  S.crops = { sunroot: [0, 1, 2, 3].map(root), saltleaf: [0, 1, 2, 3].map(leaf), windbean: [0, 1, 2, 3].map(bean), frostberry: [0, 1, 2, 3].map(berry), wheat: [0, 1, 2, 3].map(wheat), melon: [0, 1, 2, 3].map(v => vine(v, ['#2c7a4b', '#49a258', '#8fd07a'])), ember: [0, 1, 2, 3].map(bloom) };
  // Snuffs: soft scraps of dark with two pale eyes. pose: 0/1 idle, 2 winding up, 3 lunging, 4 dizzy.
  const snuff = (pose, big, tone) => { const w = big ? 34 : 22, h = big ? 32 : 21, a = P(w, h), C = tone || (big ? ['#241c3d', '#37295a', '#54407f', '#7a62a8'] : ['#1d2038', '#2c3154', '#434b78', '#6a75a6']), q = pose === 2 ? -2 : pose === 3 ? 1 : pose === 1 ? 1 : 0, cx = w / 2, cy = h * .56 + (pose === 2 ? 2 : 0); a.b(cx, cy, w * .4 + (pose === 2 ? 1 : 0), h * .36 - q * .6, C, 3); for (let i = 0; i < 4; i++) a.l(cx - w * .28 + i * w * .19, cy + h * .25, cx - w * .3 + i * w * .2 + (pose % 2 ? 1 : -1), h - 2, C[1], big ? 3 : 2); a.l(cx - w * .2, cy - h * .25, cx - w * .3, 2 + (pose === 2 ? 2 : 0), C[2], big ? 3 : 2).l(cx + w * .16, cy - h * .25, cx + w * .26, 2 + (pose === 2 ? 2 : 0), C[1], big ? 3 : 2); const e = big ? 4 : 3, y = Math.round(cy - 2), ec = pose === 2 || pose === 3 ? '#ffb347' : '#e8f4ff'; if (pose === 4) for (const x of [cx - e - 2, cx + e - 1]) a.l(x, y, x + 2, y + 2, ec).l(x + 2, y, x, y + 2, ec); else a.r(cx - e - 2, y, e - 1, e, ec).r(cx + e - 1, y, e - 1, e, ec).p(cx - e - 1, y + 1, INK).p(cx + e, y + 1, INK); if (pose === 3) a.r(cx - 3, y + e + 1, 6, 2, '#f47b34'); return a.o('#0f1020').c(); };
  S.snuff = [0, 1, 2, 3, 4].map(p => snuff(p, false)); S.elder = [0, 1, 2, 3, 4].map(p => snuff(p, true));
  const over = (base, fn) => base.map((c, pose) => { const o = canvas(c.width + 6, c.height + 2), g = o.getContext('2d'); g.drawImage(c, 3, 0); fn(g, pose, c.width + 6, c.height); return o; });
  S.brute = over([0, 1, 2, 3, 4].map(p => snuff(p, true)), (g, pose, w, h) => { const b = (x, y, a, d, c) => { g.fillStyle = c; g.fillRect(x, y, a, d); }; for (const x of [8, w - 13]) { b(x, 2 + (pose === 2 ? 2 : 0), 5, 7, INK); b(x + 1, 3 + (pose === 2 ? 2 : 0), 3, 5, '#d9c9a8'); } });
  S.shield = P(24, 14).b(12, 7, 11, 6, ['#4c5068', '#777d97', '#a4a9ba', '#c9cdd6']).r(11, 3, 2, 8, '#e8bb55').r(7, 6, 10, 2, '#e8bb55').o().c();
  S.spitter = [0, 1, 2, 3, 4].map(pose => { const a = P(22, 24), C = ['#5a2f22', '#86492c', '#b9713a', '#e0a35a'], q = pose === 2 ? 2 : pose === 1 ? 1 : 0; a.b(11, 14 + q * .5, 8, 7.5 - q * .5, C, 4).r(7, 3 + q, 8, 5, C[2]).r(7, 3 + q, 8, 1, C[3]).r(8, 1 + q, 6, 3, INK).r(9, 2 + q, 4, 1, pose === 2 ? '#ffcf6b' : C[0]); for (const x of [4, 10, 16]) a.r(x, 20, 3, 3, C[0]); const e = pose === 4 ? '#8f7a6a' : '#fff0c0'; a.r(6, 12, 3, 3, e).r(13, 12, 3, 3, e).p(8, 13, INK).p(14, 13, INK); return a.o('#1c1218').c(); });
  // The Foreman: a big shade wearing a quarry. Poses: 0/1 walk, 2 warning, 3 running, 4 cracked open, 5 asleep.
  S.foreman = [0, 1, 2, 3, 4, 5].map(pose => { const a = P(54, 50), C = ['#241c3d', '#37295a', '#54407f', '#7a62a8'], q = pose === 1 ? 1 : pose === 2 ? 3 : pose === 5 ? 5 : 0, up = pose === 2 ? -7 : pose === 3 ? 2 : 0, open = pose === 4, zz = pose === 5;
    a.b(27, 29 + q, 16, 14 - q * .5, C, 3); for (const x of [16, 32]) a.r(x, 42, 7, 5, C[0]);
    if (!open) { a.b(27, 36 + q * .5, 10, 7, ROCK, 2).l(22, 33, 26, 40, ROCK[0]).l(31, 32, 29, 37, ROCK[0]); a.b(9, 26 + q + up, 7.5, 7, ROCK, 5).b(45, 26 + q + up, 7.5, 7, ROCK, 8); a.l(6, 23 + q + up, 9, 28 + q + up, ROCK[0]).l(46, 22 + q + up, 44, 28 + q + up, ROCK[0]); }
    else { a.b(10, 37, 5, 4.5, C, 5).b(44, 37, 5, 4.5, C, 8).b(27, 33, 6, 5, ['#54407f', '#a06fd0', '#ffb347', '#fff0a8'], 1); }
    const hx = open ? 4 : 0, hy = 14 + q; a.b(27 + hx, hy, 12, 7, BRASS, 1).r(13 + hx, hy + 4, 28, 3, BRASS[0]).r(14 + hx, hy + 4, 26, 1, BRASS[2]).r(24 + hx, hy - 5, 6, 6, INK).r(25 + hx, hy - 4, 4, 4, zz || open ? '#5a5470' : '#fff0a8');
    const e = pose === 2 || pose === 3 ? '#ff7f66' : '#e8f4ff', ey = hy + 9; if (zz) a.r(18, ey + 1, 6, 1, e).r(30, ey + 1, 6, 1, e); else if (open) for (const x of [19, 31]) a.l(x, ey, x + 4, ey + 4, e).l(x + 4, ey, x, ey + 4, e); else a.r(18, ey, 6, 4, e).r(30, ey, 6, 4, e).r(21, ey + 1, 2, 3, INK).r(31, ey + 1, 2, 3, INK);
    return a.o('#15101f').c(); });
  // The Dune Swallower. Poses: 0/1 up, 2 spitting, 4 dazed. Its mound is drawn on its own.
  S.swallower = [0, 1, 2, 3, 4].map(pose => { const a = P(48, 60), C = ['#6e2f3a', '#a34a42', '#cf7350', '#f0a870'], B2 = ['#b98450', '#e0b070', '#f5d79a', '#fff0c8'], sw = pose === 1 ? 2 : pose === 4 ? -3 : 0, hy = pose === 2 ? 17 : pose === 4 ? 22 : 15, hx = 24 + sw;
    a.b(24, 50, 13, 8, C, 1).b(24 + sw * .3, 41, 12.5, 8, C, 3).b(24 + sw * .6, 32, 12, 8, C, 5); a.b(24, 51, 7, 5, B2, 1).b(24 + sw * .3, 42, 6.5, 5, B2, 3).b(24 + sw * .6, 33, 6, 5, B2, 5); for (const y of [46, 37, 28]) a.r(13 + sw * .5, y, 22, 1, C[0]);
    a.b(hx, hy + 3, 15, 13, C, 7); for (const [x, y] of [[-15, -3], [13, -3], [-9, -10], [7, -10], [-1, -13]]) a.b(hx + x + 1, hy + y + 2, 2.4, 3.2, B2, 2);
    if (pose === 4) { a.b(hx, hy + 8, 6, 4, ['#2a1420', '#3a1a28']); for (const x of [-11, 6]) a.l(hx + x, hy - 1, hx + x + 5, hy + 4, INK).l(hx + x + 5, hy - 1, hx + x, hy + 4, INK); }
    else { const m = pose === 2 ? 7.5 : 6; a.b(hx, hy + 6, m + 1.5, m, ['#2a1420', '#3a1a28', '#4c2230']); for (let i = 0; i < 8; i++) { const q = i / 8 * 6.283; a.r(Math.round(hx + Math.cos(q) * m) - 1, Math.round(hy + 6 + Math.sin(q) * (m - 1.5)) - 1, 2, 2, '#fff0c8'); } if (pose === 2) a.b(hx, hy + 7, 3.4, 3, ['#d98a3a', '#ffb347', '#ffe08c']); a.r(hx - 12, hy - 4, 5, 5, '#d3f3ea').r(hx + 7, hy - 4, 5, 5, '#d3f3ea').r(hx - 10, hy - 3, 2, 3, INK).r(hx + 8, hy - 3, 2, 3, INK); }
    return a.o('#2a1420').c(); });
  S.mound = P(36, 20).b(18, 13, 15, 7, SAND, 3).b(18, 9, 9, 5.5, SAND, 6).l(12, 8, 18, 12, SAND[0]).l(18, 12, 25, 9, SAND[0]).o('#8a5a36').c();
  // What bosses leave lying about: an egg in three states, and a pearl in and out of its shell.
  S.egg = [0, 1, 2].map(v => { const a = P(20, 24).b(10, 13, 7.6, 9.4, ['#b98450', '#e2b878', '#f6dca4', '#fff3d6']); for (const [x, y] of [[6, 9], [12, 7], [13, 15], [7, 17]]) a.r(x, y, 2, 2, '#c98a5a'); if (v) a.l(10, 5, 8, 10, INK).l(8, 10, 12, 13, INK); if (v > 1) a.l(12, 13, 8, 18, INK).l(8, 10, 4, 12, INK).r(9, 11, 3, 3, '#ffb347').r(9, 12, 1, 1, INK); return a.o().c(); });
  S.tpearl = [0, 1].map(v => { const a = P(24, 22).b(12, 15, 10, 5.4, ['#5a4478', '#8d74b0', '#c0a6d8', '#ecdcf6']); for (const x of [5, 9, 14, 18]) a.l(x, 12, 12, 19, '#7a629c'); if (v) a.b(12, 10, 5.6, 5.6, ['#7fc4c8', '#bdeeea', '#ecfffb', '#ffffff']).r(9, 7, 2, 2, '#fff'); else a.b(12, 8, 9.4, 6, ['#5a4478', '#8d74b0', '#c0a6d8', '#ecdcf6']).l(12, 3, 7, 12, '#7a629c').l(12, 3, 12, 13, '#7a629c').l(12, 3, 17, 12, '#7a629c').r(4, 13, 16, 1, INK); return a.o().c(); });
  S.bubble = P(20, 20).b(10, 10, 8, 8, ['#3f97a8', '#74c8d0', '#b4eeec', '#f0ffff']).b(11, 11, 5.4, 5.4, ['#4fb0bc', '#8fdcdc']).r(5, 5, 3, 2, '#fff').o('#1f5a70').c();
  S.gloomdrop = P(16, 22).b(8, 14, 6, 6.4, ['#1c1238', '#3a2a6a', '#6a52a8', '#b48cff']).l(8, 1, 7, 9, '#6a52a8', 2).r(6, 12, 2, 2, '#ffd76e').r(10, 12, 2, 2, '#ffd76e').o('#0d0818').c();
  S.slab = P(30, 26).b(15, 14, 14, 10.5, ROCK, 2).b(15, 12, 13, 9.5, ['#7b8096', '#9ba1b3', '#b4b9c7', '#d4d8e0'], 4).l(9, 8, 14, 13, ROCK[1]).l(14, 13, 12, 18, ROCK[1]).l(19, 7, 22, 12, ROCK[1]).o().c();
  S.clay = [0, 1].map(v => { const C = ['#7a4a44', '#a5695a', '#c98d74', '#e9b89a'], a = P(24, 18); a.b(9, 11, 8, 5.5, C, v).b(16, 12, 6.5, 4.5, C, v + 3).b(12, 7, 6, 4.5, C, v + 6).l(6, 10, 11, 12, C[0]).l(13, 7, 17, 9, C[0]); return a.o().c(); });
  S.reed = [0, 1].map(v => { const a = P(20, 26); for (const [x, h, l] of v ? [[4, 9, -1], [8, 3, 0], [12, 7, 1], [15, 11, 2]] : [[3, 10, -1], [7, 6, 0], [11, 2, 0], [15, 8, 1]]) { a.l(9 + (x - 9) * .5, 25, x + l, h, '#5f9a52', 1).l(10 + (x - 9) * .5, 25, x + l + 1, h + 2, '#3f7a48', 1).r(x + l - 1, h - 1, 3, 6, '#8a5640').r(x + l - 1, h - 1, 1, 6, '#b57c4e'); } return a.o().c(); });
  S.wreck = [0].map(() => { const a = P(30, 28); a.b(15, 21, 13, 6, WOOD, 2).l(3, 18, 27, 21, WOOD[0]).l(4, 22, 25, 24, WOOD[0]).l(14, 20, 16, 2, WOOD[1], 2).r(17, 4, 9, 9, '#e6dcc8').r(17, 4, 9, 2, '#fff6e0').l(18, 13, 25, 12, '#b9a98f').r(20, 7, 4, 3, '#d9735c'); return a.o().c(); });
  const pot = M => foundry(P, { ROCK, INK }, M); S.pot = pot(); [BZ, ['#4a5068', '#6b7288', '#858da4', '#c3c8d2'], SK, LOOKS.dawnmetal, LOOKS.voltsteel].forEach((M, n) => { S['pot' + (n + 2)] = pot(M); });
  // Poses as for the shades: 0/1 idle, 2 warning, 3 lunging, 4 open and tired.
  S.shellback = [0, 1, 2, 3, 4].map(pose => { const C = ['#7a3f4e', '#b05c5a', '#dc8a6a', '#f6c08e'], a = P(28, 24), y = pose === 2 ? 1 : pose === 1 ? 0 : 0; if (pose === 4 || pose === 3) { a.b(23, 16, 4, 4, ['#4a8a86', '#6bb9a8', '#a9e0c8'], 1).r(23, 14, 2, 2, INK); } a.r(5, 20, 4, 3, '#4a8a86').r(16, 20, 4, 3, '#4a8a86'); a.b(13, 13 - y, 11, 9 + y, C, 1); for (const [x, q] of [[8, 9], [15, 7], [12, 13], [19, 13]]) a.b(x, q - y, 2.4, 2, [C[2], C[3]]); if (pose === 4) a.b(13, 18, 7, 3, ['#6bb9a8', '#a9e0c8', '#d9f7e0']); else a.r(9, 18, 3, 2, pose === 2 ? '#ff7f66' : '#e8f4ff').r(15, 18, 3, 2, pose === 2 ? '#ff7f66' : '#e8f4ff'); return a.o('#1c1218').c(); });
  // Old Tidecap. Poses: 0/1 walking, 2 claw up, 4 open, 5 asleep.
  S.tidecap = [0, 1, 2, 3, 4, 5].map(pose => { const C = ['#1f5560', '#2f7f83', '#56b0a2', '#a5e0c4'], B2 = ['#8c3a44', '#c25650', '#e8835f', '#ffc08a'], a = P(66, 52), up = pose === 2 ? -14 : pose === 5 ? 6 : pose === 1 ? -1 : 0, op = pose === 4, low = pose === 5 ? 4 : op ? 5 : 0;
    for (const s of [-1, 1]) for (const k of [0, 1, 2]) a.l(33 + s * 14, 40, 33 + s * (20 + k * 4), 49 - k * 2, B2[0], 3);
    for (const s of [-1, 1]) { const cx = 33 + s * 25, cy = 32 + up + (op ? 9 : 0); a.l(33 + s * 15, 38, cx, cy, B2[1], 4).b(cx, cy, 7, 6.5, B2, 2).l(cx - 3, cy - 6, cx, cy - 1, INK, 2).l(cx + 3, cy - 6, cx, cy - 1, INK, 2); }
    a.b(33, 39, 16, 9, B2, 1); a.b(33, 25 + low * (op ? -.6 : 1), 20, 17 - low * .5, C, 3); for (const [x, y] of [[22, 22], [32, 15], [43, 21], [30, 28], [39, 30]]) a.b(x, y + low * (op ? -.6 : 1), 3.6, 3, [C[2], C[3]], 2); a.b(20, 13 + low * (op ? -.6 : 1), 3, 3, ['#d9668a', '#f59aa8', '#ffd0c9']).b(45, 14 + low * (op ? -.6 : 1), 2.6, 2.6, ['#d98a3a', '#ffb347', '#ffe08c']);
    if (op) a.b(33, 41, 11, 5, ['#e8a08a', '#ffd0b0', '#fff0dc']); const e = pose === 2 ? '#ff7f66' : '#fff0c0'; if (pose === 5) a.r(25, 42, 5, 1, e).r(36, 42, 5, 1, e); else if (op) a.l(24, 38, 28, 42, INK).l(28, 38, 24, 42, INK).l(38, 38, 42, 42, INK).l(42, 38, 38, 42, INK); else a.r(25, 40, 5, 4, e).r(36, 40, 5, 4, e).r(27, 41, 2, 3, INK).r(37, 41, 2, 3, INK); return a.o('#15202a').c(); });
  S.nshade = over([0, 1, 2, 3, 4].map(p => snuff(p, false, ['#1a2740', '#23405c', '#3a6a84', '#74b4c0'])), (g, pose, w) => { for (const [x, y, c] of [[w / 2 - 7, 3, '#b48cff'], [w / 2 + 3, 2, '#e0c8ff'], [w / 2 - 2, 0, '#8d6ae0']]) { g.fillStyle = INK; g.fillRect(x - 1, y - 1, 6, 5); g.fillStyle = c; g.fillRect(x, y, 4, 3); } });
  S.moth = [0, 1, 2, 3, 4].map(pose => { const C = ['#6f7ba0', '#9fb0d0', '#cddaea', '#ffffff'], a = P(36, 26), w = pose === 1 ? 5 : pose === 2 ? -3 : pose === 4 ? 7 : 0; for (const s of [-1, 1]) { a.b(18 + s * 9, 9 + w * .6, 8, 6.5 - Math.abs(w) * .3, C, 1).b(18 + s * 8, 17 + w * .3, 5.5, 4.5, C, 3).b(18 + s * 11, 9 + w * .6, 2.6, 2.4, ['#4c8cc0', '#86c4e8']); a.l(18, 5, 18 + s * 5, 0, '#5a5f80'); } a.b(18, 14, 4, 8, ['#5a5f80', '#8088ac', '#b4bcd8'], 2); const e = pose === 2 || pose === 3 ? '#ff7f66' : '#ffe08c'; a.r(15, 7, 2, 3, pose === 4 ? '#5a5f80' : e).r(19, 7, 2, 3, pose === 4 ? '#5a5f80' : e); return a.o('#1c2036').c(); });
  S.nightbud = [0, 1].map(v => { const a = P(20, 20); a.l(10, 19, 10, 9, '#2f6b6a', 2).l(10, 16, 5, 13, '#2f6b6a').l(10, 17, 15, 14, '#2f6b6a').b(4, 13, 2.6, 1.8, ['#2f6b6a', '#4c9a8c']).b(16, 14, 2.6, 1.8, ['#2f6b6a', '#4c9a8c']); for (const [x, y] of [[6, 7], [14, 7], [10, 4], [8, 10], [12, 10]]) a.b(x, y + v, 3, 3, ['#6a4cc0', '#9a7cf0', '#d0bcff'], v); a.b(10, 7 + v, 2, 2, ['#ffe08c', '#fff6d0']); return a.o('#1a1838').c(); });
  S.petallamp = (() => { const a = P(20, 34); a.r(9, 14, 2, 17, '#5a5590').r(5, 31, 10, 2, '#8d88c8'); for (const [x, y] of [[4, 8], [16, 8], [6, 3], [14, 3]]) a.b(x, y, 3.4, 4, ['#6a4cc0', '#9a7cf0', '#d0bcff'], 1); a.b(10, 7, 4.5, 5, ['#c3bff0', '#fff6d0', '#ffffff']).r(5, 13, 10, 2, '#c3bff0'); return a.o().c(); })();
  S.stormjar = (() => { const a = P(20, 26); a.r(5, 2, 10, 3, BRASS[1]).r(5, 2, 10, 1, BRASS[3]).r(4, 6, 12, 17, '#2c3a70').r(5, 7, 10, 15, '#46589c').l(11, 8, 7, 14, '#ffe08c', 2).l(7, 14, 12, 14, '#ffe08c', 2).l(12, 14, 8, 21, '#fff6d0', 1).r(5, 8, 1, 10, '#d8f3ff').r(3, 23, 14, 2, BRASS[1]); return a.o().c(); })();
  // The Snuffer: a tall keeper with a candle snuffer for a hat. Poses: 0/1 walk, 2 drawing breath, 3 charging, 4 resting, 5 asleep.
  S.snuffer = [0, 1, 2, 3, 4, 5].map(pose => { const C = ['#151a33', '#232a50', '#384378', '#5a68a4'], M = ['#4a4a5e', '#74748c', '#a4a4ba', '#dcdce8'], a = P(48, 62), q = pose === 5 ? 9 : pose === 4 ? 4 : pose === 1 ? 1 : 0; a.b(24, 44 + q * .4, 14, 15 - q * .4, C, 1).b(24, 33 + q, 11, 10, C, 4); for (let i = 0; i < 6; i++) a.r(10 + i * 5, 55 + (i + pose) % 2 * 2, 4, 5, C[1]);
    a.b(24, 26 + q, 9, 7, ['#0b0e1e', '#121736']); for (let y = 0; y < 15; y++) { const w = 3 + y * .72; a.r(Math.round(24 - w), 6 + q + y, Math.round(w * 2), 1, y < 3 ? M[1] : M[2]).r(Math.round(24 - w), 6 + q + y, 2, 1, M[3]).r(Math.round(24 + w) - 3, 6 + q + y, 3, 1, M[0]); } a.r(12, 20 + q, 24, 3, M[1]).r(12, 20 + q, 24, 1, M[3]).b(24, 4 + q, 2.5, 2.5, M);
    const e = pose === 2 || pose === 3 ? '#ff7f66' : '#b4ecff'; if (pose === 5) a.r(18, 27 + q, 4, 1, e).r(26, 27 + q, 4, 1, e); else a.r(18, 25 + q, 4, 3, e).r(26, 25 + q, 4, 3, e); if (pose === 2) a.b(24, 32 + q, 4, 3.4, ['#0b0e1e', '#2a1c40']); const h = pose === 2 ? -6 : pose === 3 ? -2 : 4; for (const s of [-1, 1]) a.l(24 + s * 11, 36 + q, 24 + s * 18, 38 + h + q, C[2], 4).b(24 + s * 18, 38 + h + q, 3, 3, C, 2); return a.o('#0a0c1a').c(); });
  S.courtlamp = [0, 1].map(on => { const a = P(20, 40); a.r(8, 14, 4, 22, ROCK[1]).r(8, 14, 1, 22, ROCK[2]).r(4, 35, 12, 4, ROCK[1]).r(4, 35, 12, 1, ROCK[3]).r(3, 4, 14, 11, on ? '#5a3a28' : '#22263e').r(5, 6, 10, 8, on ? FIRE[1] : '#2e3352'); if (on) a.r(7, 7, 6, 7, FIRE[2]).r(8, 9, 4, 5, FIRE[3]); a.r(2, 2, 16, 3, ROCK[2]).r(2, 2, 16, 1, ROCK[3]).r(8, 0, 4, 2, ROCK[1]); return a.o().c(); });
  S.icebound = [0, 1, 2, 3, 4].map(pose => { const C = ['#3f7ea0', '#6cb0cc', '#a8dcea', '#f0fcff'], a = P(38, 38), q = pose === 2 ? 3 : pose === 4 ? 4 : pose === 1 ? 1 : 0, w = pose === 2 ? 1.5 : 0; for (const [x, h, k] of [[8, 12, 5], [15, 4, 6], [23, 2, 6], [30, 11, 5]]) for (let y = 0; y < 16; y++) { const v = Math.min(k, y * .55 + .5); a.r(Math.round(x - v), h + q + y, Math.round(v), 1, C[2]).r(x, h + q + y, Math.round(v), 1, C[1]); } a.b(19, 23 + q * .5, 14 + w, 11 - q * .4, C, 2); a.r(8, 32, 6, 4, C[0]).r(24, 32, 6, 4, C[0]).r(8, 32, 6, 1, C[1]).r(24, 32, 6, 1, C[1]); a.l(9, 18 + q, 13, 26 + q, C[3]).l(27, 17 + q, 24, 23 + q, C[3]); const e = pose === 2 || pose === 3 ? '#ff7f66' : '#1d3a5a', y = 21 + Math.round(q * .5); if (pose === 4) for (const x of [13, 23]) a.l(x, y, x + 2, y + 2, e).l(x + 2, y, x, y + 2, e); else a.r(12, y, 4, 3, e).r(22, y, 4, 3, e); a.r(16, y + 5, 6, 2, '#2c5a7c'); return a.o('#152a44').c(); });
  S.cinder = [0, 1, 2, 3, 4].map(pose => { const H = pose === 2 || pose === 3, C = H ? ['#8a2a20', '#d8522e', '#ff9a4a', '#ffe08c'] : ['#2c2028', '#4a343c', '#6c4c4e', '#94706a'], a = P(28, 32), q = pose === 1 ? 1 : pose === 2 ? 2 : pose === 4 ? 3 : 0; for (const [x, h] of [[9, 9], [14, 3], [19, 8]]) a.b(x + (pose === 1 ? 1 : 0), h + 4 + q, 3, 5, pose === 4 ? ['#4a343c', '#6c4c4e', '#94706a'] : FIRE, 1); a.b(14, 20 + q * .5, 10 + (pose === 2 ? 1 : 0), 9 - q * .3, C, 3); a.l(6, 20, 11, 24, '#f47c4c').l(11, 24, 10, 27, '#ffb347').l(21, 17, 18, 24, '#f47c4c').l(18, 24, 21, 27, '#ffb347'); const y = 18 + Math.round(q * .5), e = H ? '#3a1018' : '#ffe08c'; if (pose === 4) a.l(9, y, 11, y + 2, e).l(11, y, 9, y + 2, e).l(17, y, 19, y + 2, e).l(19, y, 17, y + 2, e); else a.r(9, y, 3, 3, e).r(17, y, 3, 3, e); return a.o('#160c14').c(); });
  S.crucible = [0, 1].map(on => { const a = P(44, 40), K = ['#2e2836', '#4a4254', '#6e647a', '#a095aa'], F2 = on ? FIRE : ['#231c2a', '#2c2434', '#363042', '#463e52']; a.r(8, 32, 6, 6, K[0]).r(30, 32, 6, 6, K[0]).b(22, 24, 18, 12, K, 2).b(22, 14, 18, 6, [K[1], K[2], K[3]], 2).b(22, 14, 14, 4, F2, 2); a.r(4, 22, 4, 3, BRASS[1]).r(36, 22, 4, 3, BRASS[1]); for (const x of [12, 19, 26, 32]) a.b(x, 27, 2, 2.4, on ? [FIRE[1], FIRE[3]] : [K[0], K[0]]); if (on) a.b(15, 8, 2.4, 3, FIRE, 1).b(23, 5, 3, 4.5, FIRE, 2).b(30, 9, 2.2, 3, FIRE, 3); return a.o().c(); });
  // The Long Dark: the shape that put the beacon out, still wearing the lantern it broke. The light it took glows in its chest.
  S.longdark = [0, 1, 2, 3, 4, 5].map(pose => { const C = ['#0c0a18', '#171330', '#251e48', '#3c3168'], a = P(76, 72), op = pose === 4, q = pose === 5 ? 10 : op ? 6 : pose === 1 ? 1 : pose === 2 ? -2 : 0, up = pose === 2 ? -12 : pose === 3 ? -4 : op ? 8 : pose === 5 ? 6 : 0;
    for (let i = 0; i < 9; i++) a.l(14 + i * 6, 52, 9 + i * 7 + ((i + pose) % 2 ? 2 : -2), 68 + (i % 3), C[i % 2 + 1], 5); a.b(38, 50 + q * .3, 27, 17 - q * .3, C, 1).b(38, 34 + q, 21, 17, C, 5);
    for (const s of [-1, 1]) { a.l(38 + s * 17, 34 + q, 38 + s * 29, 42 + up + q, C[2], 7).b(38 + s * 30, 43 + up + q, 5, 5, C, 2); for (const k of [-1, 0, 1]) a.l(38 + s * 31, 44 + up + q, 38 + s * (33 + k), 50 + up + q + (k ? 0 : 1), C[3], 2); }
    a.r(27, 8 + q, 22, 3, BRASS[0]).r(27, 8 + q, 22, 1, BRASS[2]).r(28, 11 + q, 2, 10, BRASS[0]).r(46, 11 + q, 2, 7, BRASS[0]).l(37, 11 + q, 35, 17 + q, BRASS[1], 1).l(32, 8 + q, 36, 3 + q, BRASS[1], 2).l(36, 3 + q, 43, 6 + q, BRASS[1], 2); a.b(38, 25 + q, 12, 9, ['#05040c', '#0c0a18', '#171330'], 2);
    const e = pose === 2 || pose === 3 ? '#ff7f66' : '#d8f0ff'; if (pose === 5) a.r(30, 25 + q, 5, 1, e).r(41, 25 + q, 5, 1, e); else if (op) a.l(30, 23 + q, 34, 26 + q, e, 1).l(46, 23 + q, 42, 26 + q, e, 1); else a.r(30, 22 + q, 5, 4, e).r(41, 22 + q, 5, 4, e).r(35, 29 + q, 2, 2, e).r(39, 29 + q, 2, 2, e);
    a.b(38, 46 + q * .5, op ? 9 : 5, op ? 9 : 5, op ? ['#c4623a', '#ffb347', '#ffe9a8', '#ffffff'] : ['#3a2440', '#6a3c48', '#a8604a'], 1); if (op) a.r(37, 41, 2, 14, '#fff').r(31, 48, 14, 2, '#fff'); return a.o('#040309').c(); });
  // Mines: the hatch on the island, the stairs below, dark rock all round, and what lives in there.
  S.geode = [0, 1].map(v => rock(a => { a.b(11, 9, 6, 4.6, ['#2c2145', '#46337a'], v); for (const [x, y, h] of v ? [[7, 7, 4], [10, 4, 7], [14, 7, 4]] : [[8, 5, 6], [12, 6, 5], [15, 8, 3]]) a.r(x, y, 2, h, '#b48cff').r(x, y, 1, h, '#e2d0ff').p(x, y - 1, '#ffffff'); }, v ? 9 : 0));
  // Hidden places: shut, and open. Each looks like what it is; open ones show a warm light inside.
  const lit = (a, x, y, w, h) => a.r(x, y, w, h, '#ffb347').r(x + 1, y + 1, w - 2, h - 1, '#ffe79a'), hole = (a, x, y, w, h) => a.r(x, y, w, h, '#171326'), door = (a, C, open) => { a.r(3, 3, 14, 15, C[0]).r(4, 4, 12, 14, C[1]).r(4, 4, 12, 1, C[2]); if (open) lit(a, 6, 7, 8, 11); else { a.r(6, 6, 8, 12, C[0]).r(9, 6, 1, 12, C[1]).r(11, 11, 2, 2, C[2]); } };
  const HID = {
    quarry: (a, o) => { a.b(10, 12, 9, 6.5, ROCK, 3); o ? lit(a, 5, 9, 10, 6) : a.b(10, 12, 6.5, 4, ['#1c3a63', '#2f5f96', '#5b93c8']).r(7, 11, 4, 1, '#bfe2f5'); },
    reef: (a, o) => { a.b(10, 9, 6, 7, BRASS).r(3, 14, 14, 3, BRASS[1]).r(3, 14, 14, 1, BRASS[3]).r(8, 1, 4, 2, BRASS[0]).b(5, 16, 3, 2, ['#1f6b52', '#36a07a']); if (o) lit(a, 8, 8, 5, 6); },
    marsh: (a, o) => { a.b(10, 12, 9, 5.5, [WOOD[0], WOOD[1], WOOD[2]], 5); for (let i = 0; i < 8; i++) a.l(2 + i * 2, 12 + i % 3, 5 + i * 2, 9 + i % 4, WOOD[i % 4]); if (o) lit(a, 6, 9, 8, 5); else a.b(8, 9, 2, 2.4, ['#9fb8b0', '#d6e6dc']).b(12, 9.5, 2, 2.4, ['#9fb8b0', '#d6e6dc']); },
    dunes: (a, o) => { a.b(10, 13, 9, 5, ['#a5793a', '#c99b52', '#efca82'], 2).b(10, 8, 6.5, 4.5, ['#a5793a', '#c99b52', '#efca82'], 4); o ? lit(a, 7, 9, 6, 7) : a.r(6, 7, 8, 1, '#7a5628').r(7, 11, 7, 1, '#7a5628').r(9, 7, 1, 5, '#7a5628'); },
    peaks: (a, o) => { a.b(10, 10, 9, 8, ROCK, 7); hole(a, 6, 8, 8, 9); if (o) lit(a, 7, 10, 6, 7); else a.r(7, 11, 2, 1, '#ff7a32').r(11, 11, 2, 1, '#ff7a32'); },
    home: (a, o) => door(a, [WOOD[0], WOOD[1], WOOD[3]], o), beacon: (a, o) => door(a, [ROCK[0], ROCK[1], ROCK[3]], o), ember: (a, o) => door(a, ['#8a5a1e', '#d9982f', '#fff0a8'], o),
    garden: (a, o) => { a.b(10, 10, 9, 8, ['#2b2348', '#46366e', '#64509a'], 3); if (o) lit(a, 7, 8, 6, 9); else for (const [x, y, u, v] of [[2, 4, 17, 15], [17, 4, 3, 16], [2, 10, 18, 9]]) a.l(x, y, u, v, '#1d3b30', 2).p(x + 4, y + 2, '#cda8f2').p(u - 3, v - 2, '#cda8f2'); },
    frost: (a, o) => { a.r(4, 8, 12, 9, TEAL[1]).r(4, 8, 12, 1, BRASS[2]).r(4, 4, 12, 4, TEAL[2]).r(9, 8, 2, 3, BRASS[3]); if (o) lit(a, 5, 4, 10, 4); else a.b(10, 10, 8.5, 7.6, ['#8cc3d6', '#b9e2ec', '#e6fbff'], 4).r(5, 8, 10, 7, '#7fb4c4').r(9, 8, 2, 7, '#d9b25a').l(5, 5, 9, 3, '#ffffff'); },
  }; S.secret = {}; for (const id in HID) S.secret[id] = [false, true].map(o => { const a = P(20, 19); HID[id](a, o); return a.o().c(); });
  S.recall = P(20, 26).r(4, 22, 12, 3, ROCK[0]).r(5, 6, 10, 17, ROCK[1]).r(6, 4, 8, 3, ROCK[1]).r(5, 6, 3, 17, ROCK[2]).r(6, 4, 7, 1, ROCK[3]).r(5, 6, 1, 14, ROCK[3]).r(9, 10, 2, 8, '#ff9468').r(8, 13, 4, 4, '#ff9468').r(9, 13, 2, 3, '#ffe08c').o().c();
  S.hatch = [0, 1].map(open => { const a = P(34, 28); a.b(17, 16, 15, 9.5, ROCK, 6).b(17, 16, 11, 6.5, ['#171326', '#171326']); if (open) { a.r(12, 11, 2, 12, WOOD[2]).r(20, 11, 2, 12, WOOD[2]); for (let y = 13; y < 23; y += 3) a.r(13, y, 8, 1, WOOD[3]); a.b(17, 20, 5, 2, ['#6a4c86', '#8d6bc0']); } else { for (const y of [11, 15, 19]) a.r(7, y, 20, 3, WOOD[1]).r(7, y, 20, 1, WOOD[2]); a.l(9, 11, 25, 21, WOOD[0], 2).r(15, 14, 4, 4, '#8f96a8').r(16, 15, 2, 2, INK); } return a.o().c(); });
  S.stairsdown = (() => { const a = P(28, 24); a.b(14, 13, 12, 9, ROCK, 3); for (let i = 0; i < 5; i++) a.r(6 + i, 7 + i * 3, 16 - i * 2, 3, ['#6b7089', '#565b76', '#41455f', '#2c2f48', '#171326'][i]); return a.o().c(); })();
  S.stairsup = (() => { const a = P(22, 34); a.b(11, 29, 9, 3.6, ['#fff3c4', '#ffe9a8'], 1).r(5, 2, 2, 28, WOOD[2]).r(15, 2, 2, 28, WOOD[2]).r(5, 2, 1, 28, WOOD[3]).r(15, 2, 1, 28, WOOD[3]); for (let y = 5; y < 29; y += 4) a.r(6, y, 10, 2, WOOD[1]).r(6, y, 10, 1, WOOD[3]); return a.o().c(); })();
  S.crackwall = [0, 1, 2].map(n => { const a = P(38, 34); a.b(19, 19, 17, 13, ROCK, 4).b(11, 13, 8, 7, ROCK, 8).b(27, 14, 8, 7, ROCK, 2); const c = '#2f3348'; a.l(18, 7, 15, 15, c).l(15, 15, 21, 22, c); if (n) a.l(21, 22, 14, 30, c).l(15, 15, 6, 18, c).l(27, 9, 24, 17, c); if (n > 1) a.l(21, 22, 32, 24, c, 2).l(24, 17, 21, 22, c, 2).l(6, 18, 10, 27, c, 2).r(17, 14, 3, 3, c); return a.o().c(); });
  S.cave = [0, 1, 2].map(v => { const a = P(16, 16); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) a.p(x, y, hash(x >> 1, y >> 1, v + 20) > .86 ? '#241f38' : '#1b172b'); if (v) a.r(3 + v * 3, 5, 4, 1, '#2f2947').r(9 - v * 2, 11, 3, 1, '#2f2947'); return a.c(); });
  S.caveface = {}; const faces = { ...Object.fromEntries(Object.entries(MINES).map(([m, M]) => [m, M.tone])), ...Object.fromEntries(LODES.map((o, i) => ['lode' + (i + 1), LOOKS[o.metal][2]])) }; for (const m in faces) S.caveface[m] = [0, 1, 2].map(v => { const a = P(16, 16); a.r(0, 0, 16, 16, '#3b3654').r(0, 0, 16, 2, '#57507a').r(0, 13, 16, 3, '#28233c'); for (let i = 0; i < 5; i++) { const x = hash(i, v, 3) * 13 | 0, y = 3 + hash(i, v, 4) * 8 | 0; a.r(x, y, 3, 1, i % 2 ? '#4b4569' : '#2d2843'); } if (!v) a.r(6, 5, 2, 4, faces[m]).p(6, 5, '#ffffff'); return a.c(); });
  const tinted = (c, col) => { const o = canvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .34; g.fillStyle = col; g.fillRect(0, 0, 99, 99); return o; };
  // The plated one: a boulder on legs. Poses: two steps, winding up, lunging, resting. With and without its plate.
  const golem = (tone, plate) => [0, 1, 2, 3, 4].map(p => { const a = P(40, 40), q = p === 2 ? 3 : p === 4 ? 4 : p === 1 ? 1 : 0; a.r(9, 32, 7, 6, ROCK[0]).r(24, 32 - (p === 1 ? 1 : 0), 7, 6, ROCK[0]).b(20, 21 + q, 15, 13, ROCK, 5).b(20, 11 + q, 9, 7, ROCK, 9); for (const s of [-1, 1]) a.b(20 + s * 16, (p === 3 ? 18 : p === 2 ? 14 : 25) + q, 4.6, 6.5, ROCK, 11 + s);
    a.r(14, 10 + q, 4, 3, INK).r(22, 10 + q, 4, 3, INK).r(15, 11 + q, 2, 1, p === 2 || p === 3 ? '#ff7f66' : tone).r(23, 11 + q, 2, 1, p === 2 || p === 3 ? '#ff7f66' : tone); a.b(20, 23 + q, 5, 5, ['#46337a', tone, '#ffffff'], 2);
    if (plate) { const M = ['#4c5068', '#777d97', '#a4a9ba', '#d5dde8']; a.r(8, 15 + q, 24, 15, M[1]).r(8, 15 + q, 24, 2, M[3]).r(8, 28 + q, 24, 2, M[0]).r(19, 15 + q, 2, 15, M[0]).r(8, 22 + q, 24, 1, M[0]); for (const x of [10, 28]) a.r(x, 18 + q, 2, 2, '#e8bb55').r(x, 25 + q, 2, 2, '#e8bb55'); } else a.l(12, 17 + q, 17, 20 + q, ROCK[0]).l(28, 17 + q, 24, 28 + q, ROCK[0]); return a.o().c(); });
  kinSprites(S, P, INK);
  for (const m in MINES) { const M = MINES[m]; for (const k of M.foes) S[m + '_' + k] = S[k].map(c => tinted(c, M.tone)); S[m + '_elite'] = golem(M.tone, false); S[m + '_eliteP'] = golem(M.tone, true); }
  // Shrines: an old stone arch with a light that wakes room by room.
  S.shrine = id => S.shrines[id] ||= [0, 1, 2, 3].map(n => { const a = P(36, 44), c = SHRINES[id].gem;
    a.r(3, 38, 30, 4, ROCK[1]).r(3, 38, 30, 1, ROCK[3]).r(6, 34, 24, 4, ROCK[2]).r(6, 34, 24, 1, ROCK[3]); for (const x of [6, 23]) a.r(x, 13, 7, 21, ROCK[1]).r(x, 13, 2, 21, ROCK[2]).r(x + 6, 13, 1, 21, ROCK[0]).r(x, 22, 7, 1, ROCK[0]).r(x, 28, 7, 1, ROCK[0]);
    a.b(18, 11, 14, 8, ROCK, 5).r(13, 15, 10, 19, n === 3 ? c : '#2a2f48').b(18, 16, 5, 4, n === 3 ? [c, c] : ['#2a2f48', '#2a2f48']); if (n === 3) a.r(15, 17, 6, 17, '#ffffff'); a.r(5, 8, 5, 1, '#7fae5c').r(25, 15, 4, 1, '#7fae5c').r(7, 9, 2, 2, '#5cab54');
    for (let i = 0; i < 3; i++) a.r(11 + i * 5, 6, 4, 4, INK).r(12 + i * 5, 7, 2, 2, i < n ? c : ROCK[0]); return a.o().c(); });
  S.shrines = {};
  // The sky creatures who want a hand: skyart.js.
  S.people = skyArt(P, INK); S.gulp = gulpArt(P, INK);
  S.boulder = (() => { const a = P(34, 32); a.b(12, 19, 11, 10, ROCK, 1).b(22, 20, 10, 9, ROCK, 4).b(17, 12, 11, 9, ROCK, 7).l(14, 9, 19, 17, ROCK[0]).l(19, 17, 16, 23, ROCK[0]).r(8, 8, 4, 1, '#7fae5c'); return a.o().c(); })();
  S.lamp = (() => { const a = P(16, 30); a.r(7, 12, 2, 15, ROCK[1]).r(4, 27, 8, 2, ROCK[2]).r(4, 3, 8, 10, '#2f5268').r(5, 5, 6, 7, FIRE[1]).r(6, 6, 4, 6, FIRE[2]).r(7, 8, 2, 4, FIRE[3]).r(3, 2, 10, 2, '#a9d6d0').r(3, 12, 10, 1, '#74a9ad').r(6, 0, 4, 2, '#e2f7ee'); return a.o().c(); })();
  S.post = (() => { const a = P(20, 36); a.r(8, 5, 4, 29, WOOD[1]).r(8, 5, 1, 29, WOOD[2]).r(5, 31, 10, 3, ROCK[1]).r(5, 31, 10, 1, ROCK[3]).r(4, 7, 12, 3, WOOD[2]).r(4, 7, 12, 1, WOOD[3]).b(10, 5, 4, 4, COPPER).r(9, 4, 2, 2, INK).l(15, 9, 17, 14, LEAF2[2]).l(5, 9, 3, 14, LEAF2[2]); return a.o().c(); })();
  S.dock = (() => { const a = P(28, 30); a.r(4, 20, 20, 5, WOOD[2]).r(4, 20, 20, 1, WOOD[3]).r(4, 23, 20, 1, WOOD[0]).r(5, 25, 3, 4, WOOD[1]).r(20, 25, 3, 4, WOOD[1]).r(6, 6, 2, 14, WOOD[1]).r(6, 6, 9, 2, WOOD[2]).b(15, 11, 3.4, 3.8, ['#8fb7d8', '#cfe9f5', '#ffffff']).r(14, 7, 2, 2, BRASS[2]).r(18, 16, 5, 4, TEAL[2]).r(18, 16, 5, 1, TEAL[3]); return a.o().c(); })();
  S.gate = (() => { const a = P(30, 38); a.r(4, 10, 4, 25, ROCK[1]).r(4, 10, 1, 25, ROCK[3]).r(22, 10, 4, 25, ROCK[1]).r(25, 10, 1, 25, ROCK[0]).r(3, 33, 6, 3, ROCK[2]).r(21, 33, 6, 3, ROCK[2]).r(5, 6, 20, 4, BRASS[1]).r(5, 6, 20, 1, BRASS[3]).b(15, 4.5, 4, 3.6, FIRE); for (let y = 10; y < 34; y++) for (let x = 8; x < 22; x++) { const v = Math.sin(x * .7 + y * .35) + Math.sin(y * .6 - x * .3); a.p(x, y, v > .9 ? '#ffe7a0' : v > 0 ? '#ffbf5c' : v > -.9 ? '#ef8a3f' : '#c85a34'); } return a.o().c(); })();
  S.ferry = (() => { const a = P(34, 40); a.b(17, 10, 12, 8.5, ['#8fb7d8', '#b9dbea', '#e8f8fb', '#ffffff']).r(16, 1, 2, 17, TEAL[1]).l(8, 17, 9, 27, WOOD[2]).l(26, 17, 25, 27, WOOD[2]).r(5, 30, 24, 6, WOOD[2]).r(5, 30, 24, 1, WOOD[3]).r(7, 36, 20, 2, WOOD[0]).r(5, 33, 24, 1, WOOD[0]); return a.o().c(); })();

  // The beacon: toppled, raised, lit.
  S.beacon = [0, 1, 2].map(st => {
    const a = P(44, 76), base = () => { a.b(22, 66, 18, 7.5, ROCK, 3).r(8, 56, 28, 9, ROCK[1]).r(8, 56, 28, 2, ROCK[3]).r(8, 62, 28, 1, ROCK[0]); for (let x = 10; x < 36; x += 7) a.r(x, 58, 1, 4, ROCK[0]); a.r(13, 48, 18, 8, ROCK[2]).r(13, 48, 18, 1, ROCK[3]).r(13, 53, 18, 1, ROCK[0]); };
    base();
    if (st === 0) {
      a.r(17, 38, 4, 10, COPPER[0]).r(17, 37, 2, 2, COPPER[1]).l(26, 47, 38, 40, '#4f8f82', 3).l(27, 47, 38, 41, '#79b8a0', 1).b(36, 53, 5, 5, ['#3d3a4e', '#5c5a70', '#86849a']).r(34, 51, 5, 1, INK);
      a.r(20, 43, 8, 5, '#4a4358').r(21, 44, 6, 4, FIRE[0]).r(22, 44, 3, 3, FIRE[2]);
    } else {
      const c = COPPER; a.r(17, 20, 3, 28, c[1]).r(17, 20, 1, 28, c[2]).r(25, 20, 3, 28, c[1]).r(27, 20, 1, 28, c[0]); for (const y of [27, 34, 41]) a.l(19, y + 5, 25, y, c[0], 1).l(19, y, 25, y + 5, c[2], 1);
      a.r(12, 18, 21, 3, BRASS[1]).r(12, 18, 21, 1, BRASS[3]).r(13, 5, 19, 2, BRASS[1]).r(15, 3, 15, 2, BRASS[2]).r(18, 1, 9, 2, BRASS[2]).r(21, 0, 3, 1, BRASS[3]).r(13, 7, 2, 11, BRASS[1]).r(30, 7, 2, 11, BRASS[0]);
      if (st === 1) a.r(15, 7, 15, 11, '#3a3a56').r(20, 13, 5, 5, FIRE[1]).r(21, 11, 3, 6, FIRE[2]).r(22, 14, 1, 3, FIRE[3]);
      else a.r(15, 7, 15, 11, '#ffcf6b').b(22.5, 12.5, 7, 5.4, ['#ffd976', '#fff1b4', '#ffffff']);
    }
    return a.o().c();
  });

  // Wick, the hero: a storm lantern carrying the beacon's last ember.
  // The flame grows with every beacon repair (stage 0, 1, 2).
  const wick = ({ dir = 'front', step = 0, face = 'open', stage = 0, scarf = '', cap = '', coat = '', tint = '', hue = 0 }) => { const OWN = HUES[hue] || HUES[0]; const FL = ELEMENTS[tint]?.tone || OWN.flame, FIRE = FL || FIRE0; // the flame takes the colour of the chosen spell
   
    const a = P(28, 33), CO = LOOKS[coat] || OWN.coat, SC = scarfOf(scarf)?.tone || OWN.scarf, back = dir === 'back', side = dir === 'side';
    const up = step === 1 || step === 3 ? 1 : 0, y0 = up;
    // boots
    const L = step === 1 ? 1 : 0, Rr = step === 3 ? 1 : 0, sx = side ? (step === 1 ? 2 : step === 3 ? -2 : 0) : 0;
    a.r(9 + sx, 27 - L, 4, 3, '#5a3a35').r(9 + sx, 27 - L, 4, 1, '#7c5344').r(15 - sx, 27 - Rr, 4, 3, '#5a3a35').r(15 - sx, 27 - Rr, 4, 1, '#7c5344');
    // scarf tail streams behind
    if (side) { const w = step ? (up ? 0 : 1) : 2; if (step) a.r(3, 18 + w, 6, 2, SC[1]).r(1, 19 + w, 3, 2, SC[0]).p(1, 21 + w, SC[1]); else a.r(6, 20, 3, 5, SC[0]).r(6, 20, 1, 5, SC[1]); }
    // coat, a size too big
    a.r(9, 19 + y0, 10, 2, CO[2]).r(8, 21 + y0, 12, 3, CO[1]).r(7, 24 + y0, 14, 3 - y0, CO[1]).r(7, 26, 14, 1, CO[3]).r(8, 21 + y0, 2, 5 - y0, CO[2]).r(18, 21 + y0, 2, 5 - y0, CO[0]);
    if (back) a.r(10, 20 + y0, 8, 5, WOOD[1]).r(10, 20 + y0, 8, 2, WOOD[2]).r(13, 21 + y0, 2, 2, BRASS[2]);
    else { const m = side ? 16 : 14; a.r(m, 20 + y0, 1, 6 - y0, CO[0]).p(m - 2, 22 + y0, BRASS[3]).p(m - 2, 24 + y0, BRASS[3]); a.r(side ? 9 : 17, 23 + y0, 2, 2, '#e8bb55').p(side ? 9 : 17, 23 + y0, '#b83a3a'); }
    // sleeves and mittens
    const arm = step === 1 ? 1 : step === 3 ? -1 : 0;
    if (!side) a.r(6, 20 + y0, 2, 3, CO[1]).r(5, 23 + y0 + arm, 3, 2, SC[1]).r(20, 20 + y0, 2, 3, CO[0]).r(20, 23 + y0 - arm, 3, 2, SC[1]); else a.r(12 + arm, 21 + y0, 3, 2, CO[2]).r(12 + arm * 2, 23 + y0, 3, 2, SC[1]);
    a.r(8, 17 + y0, 12, 2, SC[1]).r(8, 17 + y0, 12, 1, SC[2]).r(9, 19 + y0, 3, 1, SC[0]); if (dir === 'front') a.r(9, 19 + y0, 2, 4, SC[1]).r(9, 22 + y0, 2, 1, SC[0]);
    if (back) a.r(16, 19 + y0, 2, 5, SC[1]).r(17, 19 + y0, 1, 5, SC[0]);
    // the lamp: dark glass in a brass frame, and Wick is the flame inside it
    const h = y0, GL = ['#22384f', '#2f5268', '#4d7f90']; for (let y = 0; y < 11; y++) { const w = [6, 7, 8, 8, 8, 8, 8, 8, 8, 7, 6][y]; a.r(14 - w, 6 + y + h, w * 2, 1, GL[1]); a.r(14 + w - 2, 6 + y + h, 2, 1, GL[0]); }
    const shape = [[1, 2, 4, 5, 5, 5, 5, 4], [1, 1, 2, 3, 4, 5, 5, 5, 4], [1, 2, 3, 4, 5, 6, 6, 6, 6, 6, 5]][stage], n = shape.length, sh = side ? 1 : 0, sway = step === 1 || step === 2 ? -1 : 0;
    shape.forEach((w, y) => { const yy = 17 - n + y + h, tip = y < n / 3 ? sway : 0, x = 14 + sh + tip; a.r(x - w, yy, w * 2, 1, FIRE[1]); if (w > 1) a.r(x - w + 1, yy, w * 2 - 2, 1, FIRE[2]); if (w > 2 && y > 1) a.r(x - w + 2, yy, w * 2 - 4, 1, back ? FIRE[2] : FL?.[3] || '#ffeba0'); if (back && w > 3) a.r(x - w + 3, yy, w * 2 - 6, 1, FL?.[3] || '#ffd373'); });
    a.r(7, 8 + h, 1, 4, '#bfe6e4').r(8, 7 + h, 2, 1, '#bfe6e4'); a.r(5, 8 + h, 1, 9, BRASS[2]).r(22, 8 + h, 1, 9, BRASS[0]);
    if (!back) {
      const e = side ? [13, 17] : [10, 16], Y = 11 + h; if (!side) { e[0] = 11; e[1] = 15; }
      if (face === 'open') for (const x of e) a.r(x, Y, 2, 3, INK).p(x, Y, '#fff');
      if (face === 'blink' || face === 'doze') for (const x of e) a.r(x, Y + 2, 2, 1, INK);
      if (face === 'happy') for (const x of e) a.r(x, Y + 1, 2, 1, INK).p(x - 1, Y + 2, INK).p(x + 2 - (x === e[0] ? 0 : 0), Y + 2, INK);
      if (face === 'work') for (const x of e) a.r(x, Y + 1, 2, 2, INK);
      const mx = e[0] + 2; if (face === 'happy') a.r(mx, Y + 4, 2, 1, '#c23b34'); else if (face !== 'doze') a.p(mx, Y + 4, '#a0482f').p(mx + 1, Y + 4, '#a0482f');
      a.p(e[0] - 1, Y + 3, '#ff8a5c').p(e[1] + 2, Y + 3, '#ff8a5c');
    }
    // vented brass cap with a carrying ring
    a.r(7, 5 + h, 14, 2, BRASS[1]).r(7, 5 + h, 14, 1, BRASS[2]).r(9, 4 + h, 10, 1, BRASS[2]).r(11, 3 + h, 6, 1, BRASS[3]).r(7, 17 + h, 14, 1, BRASS[1]);
    a.r(12, h, 4, 1, BRASS[2]).p(11, 1 + h, BRASS[2]).p(16, 1 + h, BRASS[1]).p(11, 2 + h, BRASS[2]).p(16, 2 + h, BRASS[1]);
    // a metal cap over the lantern, with a brim
    if (LOOKS[cap]) { const q = LOOKS[cap]; a.r(5, 5 + h, 18, 2, q[1]).r(5, 5 + h, 18, 1, q[3]).r(7, 2 + h, 14, 3, q[2]).r(9, 1 + h, 10, 1, q[2]).r(9, 2 + h, 4, 1, q[3]).r(18, 3 + h, 3, 2, q[1]).r(13, h, 2, 2, q[3]); }
    return a.o().c();
  };
  S.wick = {}; S.hero = (dir, step, face, stage, scarf = '', cap = '', coat = '', tint = '', hue = 0) => { const k = [dir, step, face, stage, scarf, cap, coat, tint, hue].join(); return S.wick[k] ||= wick({ dir, step, face, stage, scarf, cap, coat, tint, hue }); };
  const far = Object.values(METALS).filter(M => M.needs && M.tool >= 8 && M !== METALS.emberite).map(M => M.tone);
  const TM = [null, WOOD, ROCK, COPPER, METALS.iron.tone, ['#7a4f22', '#a8752f', '#d9a24a', '#f5d58a'], METALS.silver.tone, METALS.stormite.tone, METALS.rime.tone, METALS.emberite.tone, ...far];
  S.pick = TM.map(m => m && P(14, 14).l(3, 12, 9, 5, WOOD[2], 2).l(4, 1, 9, 2, m[2], 2).l(9, 2, 12, 8, m[1], 2).p(4, 1, m[3]).o().c());
  S.axe = TM.map(m => m && P(14, 14).l(3, 12, 9, 3, WOOD[2], 2).r(8, 1, 5, 6, m[2]).r(11, 1, 2, 7, m[3]).r(8, 6, 4, 1, m[1]).o().c());

  S.sword = [null, COPPER, METALS.iron.tone, ['#7a4f22', '#a8752f', '#d9a24a', '#f5d58a'], METALS.silver.tone, ['#5a5590', '#8d88c8', '#c3bff0', '#f4f1ff'], METALS.stormite.tone, METALS.rime.tone, METALS.emberite.tone, ...far].map(m => m && P(16, 16).l(6, 10, 13, 3, m[2], 2).l(7, 10, 13, 4, m[3], 1).l(4, 8, 8, 12, BRASS[2], 2).l(2, 13, 5, 10, WOOD[1], 2).o().c());
  // Small icons for the interface.
  const I = {};
  I.wood = P(16, 16).l(3, 11, 10, 4, WOOD[1], 4).l(3, 10, 10, 3, WOOD[2], 3).b(12, 5, 2.6, 2.6, ['#e9c48c', '#f7deac']).p(11, 5, WOOD[1]).o().c();
  I.sapling = S.sapling[1];
  const bucket = c => P(16, 16).r(3, 5, 10, 9, ROCK[1]).r(3, 5, 2, 9, ROCK[2]).r(4, 13, 8, 1, ROCK[0]).r(3, 3, 10, 3, c[1]).r(5, 3, 4, 1, c[3]).r(3, 6, 10, 1, ROCK[3]).o().c();
  I.lava = bucket(FIRE); I.waterbucket = bucket(['', '#3f97c4', '', '#b5ecf2']); I.bucket = bucket(['', ROCK[0], '', ROCK[0]]); I.ice = P(16, 16).r(3, 3, 10, 10, '#7cc0de').r(3, 3, 10, 4, '#d6f5fb').r(4, 4, 4, 1, '#fff').l(9, 9, 11, 11, '#c4ecf5').o('#2f6d86').c();
  I.stone = P(16, 16).b(6, 9, 4.5, 4.5, ROCK).b(11, 10, 3.5, 3.5, ROCK, 2).o().c();
  I.fibre = P(16, 16).l(7, 13, 3, 4, LEAF[2], 2).l(7, 13, 7, 2, LEAF[3], 2).l(8, 13, 12, 5, LEAF[1], 2).r(5, 10, 6, 2, '#efca82').o().c();
  I.coal = P(16, 16).b(6, 9, 4.2, 4.2, ['#1e1b2b', '#34314a', '#6a6885']).b(11, 9, 3.2, 3.6, ['#1e1b2b', '#34314a', '#6a6885']).o('#141020').c();
  I.ore = P(16, 16).b(8, 9, 6, 5, ROCK).b(6, 8, 2, 2, COPPER).b(11, 10, 2, 2, COPPER).b(9, 6, 1.6, 1.6, COPPER).o().c();
  I.copper = P(16, 16).r(4, 6, 9, 3, COPPER[3]).r(3, 9, 11, 4, COPPER[1]).r(3, 9, 11, 1, COPPER[2]).r(5, 7, 4, 1, '#fff0d8').o().c();
  I.sand = P(16, 16).b(8, 11, 6, 4.4, SAND).b(8, 7, 3.4, 3, SAND, 2).r(0, 14, 16, 2, null).o('#7a5140').c();
  I.glass = P(16, 16).r(4, 3, 8, 10, '#93d6da').r(5, 4, 6, 8, '#c9f0ea').l(6, 9, 9, 5, '#ffffff').o('#2f6d86').c();
  I.thread = P(16, 16).r(4, 4, 8, 9, '#a5dfa0').r(4, 6, 8, 1, '#64b886').r(4, 8, 8, 1, '#64b886').r(4, 10, 8, 1, '#64b886').r(3, 2, 10, 2, WOOD[2]).r(3, 12, 10, 2, WOOD[2]).o().c();
  for (const k in METALS) if (!METALS[k].old) { const c = METALS[k].tone; I[METALS[k].ore] = P(16, 16).b(8, 9, 6, 5, ROCK).b(6, 8, 2.2, 2.2, c).b(11, 10, 2.2, 2.2, c).b(9, 6, 1.8, 1.8, c).o().c(); I[k] = P(16, 16).r(4, 6, 9, 3, c[3]).r(3, 9, 11, 4, c[1]).r(3, 9, 11, 1, c[2]).r(5, 7, 4, 1, '#ffffff').o().c(); }
  I.dust = P(16, 16).b(8, 11, 6, 3.4, ['#241c3d', '#434b78', '#6a75a6', '#aab4dc']).b(8, 8, 3, 2.6, ['#434b78', '#6a75a6', '#aab4dc']).p(4, 5, '#aab4dc').p(11, 4, '#6a75a6').p(8, 3, '#e8f4ff').o('#0f1020').c();
  I.core = P(16, 16).b(8, 8, 5.6, 5.6, ['#241c3d', '#37295a', '#54407f', '#7a62a8']).b(8, 8, 2.6, 2.6, ['#e85b45', '#ffb347', '#fff0a8']).o('#0f1020').c();
  I.amber = P(16, 16).b(8, 9, 4.6, 5.4, ['#b8621f', '#e8952f', '#ffc658', '#fff0b0']).r(7, 8, 2, 3, '#8a4418').o('#5f2f14').c();
  I.coat = P(16, 16).r(4, 3, 8, 11, '#35497c').r(4, 3, 2, 11, '#4b67a3').r(1, 4, 3, 7, '#35497c').r(12, 4, 3, 7, '#26345c').r(5, 2, 6, 2, '#e85b45').r(8, 5, 1, 9, '#26345c').p(7, 7, '#fbe08c').p(7, 10, '#fbe08c').r(4, 13, 8, 1, '#a9d6d0').o().c(); I.lamp = S.lamp;
  I.boots = P(16, 16).r(2, 3, 4, 8, '#8a5640').r(9, 3, 4, 8, '#8a5640').r(2, 10, 6, 3, '#b57c4e').r(9, 10, 6, 3, '#b57c4e').r(2, 3, 4, 2, '#fff6da').r(9, 3, 4, 2, '#fff6da').r(1, 13, 7, 1, '#cfe3f2').r(8, 13, 8, 1, '#cfe3f2').o().c();
  I.reach = P(16, 16).r(4, 6, 8, 6, '#c98f3a').r(4, 2, 2, 5, '#e8b34a').r(7, 1, 2, 6, '#e8b34a').r(10, 2, 2, 5, '#e8b34a').r(1, 7, 3, 3, '#c98f3a').r(4, 12, 8, 2, '#e85b45').r(4, 6, 8, 1, '#ffe79a').o().c();
  I.charm = P(16, 16).l(4, 1, 8, 6, '#c98f3a').l(12, 1, 8, 6, '#c98f3a').b(6, 9, 2.6, 2.6, LEAF).b(10.5, 9, 2.6, 2.6, LEAF, 1).b(8, 12.5, 2.6, 2.4, LEAF, 2).p(8, 10, '#ffe79a').o().c();
  I.seeds = P(16, 16).b(8, 10, 5.6, 5, [WOOD[0], WOOD[1], WOOD[2], WOOD[3]]).r(5, 4, 6, 2, WOOD[2]).r(4, 6, 8, 1, '#e85b45').r(6, 2, 4, 2, '#83c252').p(8, 1, '#b3dd6c').o().c();
  S.scarves = {}; S.scarfIn = tone => S.scarves[tone] ||= (C => P(16, 16).r(3, 4, 10, 4, C[1]).r(3, 4, 10, 1, C[2]).r(9, 8, 3, 6, C[1]).r(9, 8, 1, 6, C[2]).r(5, 8, 3, 4, C[0]).r(9, 13, 3, 1, C[0]).o().c())(tone); S.scarf = id => S.scarfIn(scarfOf(id)?.tone || ['#b83a3a', '#e85b45', '#ff8d63']);
  I.pin = P(16, 16).r(7, 2, 3, 11, BRASS[2]).r(7, 2, 1, 11, BRASS[3]).r(9, 3, 1, 10, BRASS[0]).r(4, 2, 9, 3, BRASS[1]).r(4, 2, 9, 1, BRASS[3]).r(7, 13, 2, 1, BRASS[0]).r(5, 7, 7, 2, '#e85b45').o().c();
  I.eye = P(16, 16).b(8, 8, 6, 6, ['#3f7f94', '#7cc4cf', '#c3f0ea', '#ffffff']).r(7, 6, 3, 5, '#1c4a55').p(6, 5, '#fff').o().c();
  const bar = c => P(16, 16).r(4, 6, 9, 3, c[3]).r(3, 9, 11, 4, c[1]).r(3, 9, 11, 1, c[2]).r(5, 7, 4, 1, '#ffffff').o().c(), BRONZE = ['#7a4f22', '#a8752f', '#d9a24a', '#f5d58a'], STEEL = ['#343f58', '#54668a', '#8098bc', '#c3d6ee'];
  I.bronze = bar(BRONZE); I.steel = bar(STEEL); I.pot = S.pot[1]; I.skysteel = bar(['#2f5a86', '#4c8cc0', '#86c4e8', '#d8f3ff']); I.moonsilver = bar(['#5a5590', '#8d88c8', '#c3bff0', '#f4f1ff']); I.petallamp = S.petallamp; I.stormjar = S.stormjar;
  I.dawnmetal = bar(['#b0604a', '#f0925c', '#ffc878', '#fff3c4']); I.voltsteel = bar(LOOKS.voltsteel);
  I.frostcore = P(16, 16).b(8, 8, 5, 6, ['#3f7ea0', '#6cb0cc', '#a8dcea', '#f0fcff'], 2).l(8, 3, 8, 13, '#f0fcff').l(4, 6, 12, 10, '#f0fcff').l(12, 6, 4, 10, '#f0fcff').r(7, 7, 2, 2, '#fff').o('#152a44').c();
  I.embercore = P(16, 16).b(8, 9, 5.4, 5, ['#2c2028', '#4a343c', '#6c4c4e'], 1).b(8, 9, 3, 3, ['#c4423a', '#f47c4c', '#ffd08a', '#fff3c4']).l(4, 7, 6, 10, '#f47c4c').l(12, 7, 10, 11, '#f47c4c').o('#160c14').c();
  I.firstlight = P(16, 16).l(8, 1, 8, 15, '#ffe08c').l(1, 8, 15, 8, '#ffe08c').l(3, 3, 13, 13, '#ffb347').l(13, 3, 3, 13, '#ffb347').b(8, 8, 4.4, 4.4, ['#f0925c', '#ffc878', '#fff3c4', '#ffffff']).r(7, 7, 2, 2, '#ffffff').o().c();
  I.shard = P(16, 16).l(8, 2, 4, 9, '#b48cff', 2).l(8, 2, 12, 9, '#8d6bc0', 2).l(4, 9, 8, 14, '#8d6bc0', 2).l(12, 9, 8, 14, '#6a4c96', 2).r(7, 5, 3, 7, '#d9c4ff').r(7, 5, 1, 5, '#ffffff').o().c();
  const mark = (c, d) => { const a = P(16, 16).b(8, 8, 6.6, 6.6, ['#565b76', '#8a90a6', '#c3c8d2'], 2).b(8, 8, 4, 4, [c[0], c[1]], 1); d(a, c[2]); return a.o().c(); };
  I.mstone = mark(['#46337a', '#7a5bc0', '#ffffff'], (a, c) => a.r(7, 5, 2, 6, c).r(5, 7, 6, 2, c));
  I.msand = mark(['#8a5a2e', '#e8bb55', '#fff6d0'], (a, c) => a.l(8, 4, 5, 11, c).l(8, 4, 11, 11, c).r(5, 11, 7, 1, c));
  I.mtide = mark(['#1c5a6a', '#3fa0b8', '#e2f7ee'], (a, c) => a.r(5, 7, 2, 1, c).r(7, 6, 2, 1, c).r(9, 7, 2, 1, c).r(5, 10, 2, 1, c).r(7, 9, 2, 1, c).r(9, 10, 2, 1, c));
  I.mstorm = mark(['#2c3a70', '#5b66b8', '#ffe08c'], (a, c) => a.l(9, 4, 6, 8, c).l(6, 8, 10, 8, c).l(10, 8, 7, 12, c));
  I.mfrost = mark(['#3f86a0', '#74bcd0', '#ffffff'], (a, c) => a.r(8, 4, 1, 9, c).r(4, 8, 9, 1, c).p(6, 6, c).p(10, 6, c).p(6, 10, c).p(10, 10, c));
  I.mfire = mark(['#7a2430', '#c4423a', '#ffe08c'], (a, c) => a.r(7, 5, 2, 2, c).r(6, 7, 4, 4, c).r(7, 9, 2, 2, '#ffffff'));
  I.dawnkey = P(16, 16).b(5, 5, 4, 4, ['#c4633f', '#ffb347', '#ffe08c', '#fff6d0']).r(4, 4, 2, 2, INK).l(7, 7, 13, 13, '#ffe08c', 2).r(11, 9, 3, 2, '#ffb347').r(8, 12, 2, 2, '#ffb347').o().c();
  I.homespark = P(16, 16).l(5, 11, 2, 14, '#8a5a2e', 2).b(9, 7, 5.6, 5.6, ['#6f7690', '#a3adc2', '#d5dde8']).b(9, 7, 4, 4, ['#1c5a8a', '#3f9ad0', '#9fe2ff']).r(8, 8, 3, 2, '#ffb347').r(9, 7, 1, 2, '#ffe08c').r(6, 5, 2, 1, '#ffffff').r(6, 5, 1, 2, '#ffffff').r(13, 2, 2, 2, '#fff6ff').r(4, 11, 2, 1, '#6fc8cc').r(2, 13, 2, 1, '#6fc8cc').r(4, 13, 1, 1, '#2f86a0').o().c();
  I.feather = P(16, 16).l(3, 14, 12, 3, '#6f7ba0').b(9, 7, 4.6, 3.6, ['#6f7ba0', '#9fb0d0', '#cddaea', '#ffffff'], 1).b(11, 4.5, 2.6, 2.6, ['#4c8cc0', '#86c4e8', '#d8f3ff']).l(4, 13, 12, 4, '#fff').o().c();
  I.petal = P(16, 16).b(6, 9, 4, 5, ['#6a4cc0', '#9a7cf0', '#d0bcff'], 1).b(11, 7, 3.4, 4.4, ['#6a4cc0', '#9a7cf0', '#e4d8ff'], 2).l(6, 13, 7, 6, '#6a4cc0').o('#1a1838').c();
  I.nheart = P(16, 16).b(5, 6, 3.8, 3.8, ['#2f2470', '#5a48b8', '#8d7cf0']).b(11, 6, 3.8, 3.8, ['#2f2470', '#5a48b8', '#8d7cf0']).b(8, 9, 5, 4.6, ['#2f2470', '#5a48b8', '#8d7cf0']).r(7, 11, 2, 3, '#5a48b8').r(5, 5, 2, 2, '#fff').r(7, 8, 3, 3, '#b4ecff').o('#120e30').c();
  I.mirror = P(16, 16).b(8, 7, 5.6, 6, ['#8d88c8', '#c3bff0', '#f4f1ff']).b(8, 7, 4, 4.4, ['#1d2a5a', '#35509a', '#86c4e8']).l(6, 8, 9, 4, '#fff').r(7, 13, 2, 3, '#8d88c8').o().c(); S.tones = { bronze: BRONZE, steel: STEEL };
  I.clay = P(16, 16).b(8, 9, 6, 5, ['#7a4a44', '#a5695a', '#c98d74', '#e9b89a'], 1).l(4, 8, 9, 10, '#7a4a44').o().c();
  I.reed = P(16, 16).l(4, 15, 5, 5, '#5f9a52', 1).l(8, 15, 8, 3, '#5f9a52', 1).l(12, 15, 11, 6, '#5f9a52', 1).r(4, 2, 2, 5, '#8a5640').r(7, 1, 3, 5, '#8a5640').r(11, 3, 2, 5, '#8a5640').r(3, 10, 10, 2, '#e8bb55').o().c();
  I.oil = P(16, 16).r(6, 1, 4, 3, WOOD[2]).r(6, 4, 4, 2, '#d3f3ea').b(8, 10, 5, 5, ['#a8752f', '#e8b34a', '#ffe08c']).r(5, 8, 2, 4, '#fff6d0').o().c();
  I.shell = P(16, 16).b(8, 9, 6, 5.5, ['#7a3f4e', '#b05c5a', '#dc8a6a', '#f6c08e'], 1).l(8, 4, 8, 14, '#7a3f4e').l(4, 6, 7, 14, '#7a3f4e').l(12, 6, 9, 14, '#7a3f4e').o().c();
  I.cloth = P(16, 16).r(2, 3, 12, 10, '#e6dcc8').r(2, 3, 12, 2, '#fff6e0').r(2, 11, 12, 2, '#b9a98f').r(5, 6, 5, 3, '#d9735c').l(11, 5, 12, 11, '#b9a98f').o().c();
  I.sail = P(16, 16).l(4, 15, 4, 1, WOOD[1], 2).r(6, 2, 4, 11, '#fff6e0').r(10, 4, 2, 8, '#e6dcc8').r(12, 6, 2, 5, '#d8c8ac').r(6, 6, 7, 2, '#d9735c').o().c();
  I.brazier = P(16, 16).l(5, 10, 3, 14, STEEL[1]).l(11, 10, 13, 14, STEEL[1]).r(7, 10, 2, 5, STEEL[1]).b(8, 5.5, 3.6, 4.4, FIRE).r(7, 0, 2, 2, FIRE[1]).r(2, 8, 12, 3, '#7a2430').r(2, 8, 12, 1, '#f47c4c').r(4, 11, 8, 1, '#7a2430').o().c();
  I.coil = P(16, 16).r(4, 2, 8, 2, STEEL[1]).r(4, 13, 8, 2, STEEL[1]).l(4, 6, 12, 4, '#d5dde8', 1).l(4, 9, 12, 7, '#ffffff', 1).l(4, 12, 12, 10, '#d5dde8', 1).r(7, 4, 2, 9, STEEL[2]).o().c();
  I.bell = P(16, 16).r(7, 1, 2, 2, BRASS[1]).b(8, 7, 4.5, 5, ['#2f7f83', '#56b0a2', '#a5e0c4']).r(3, 11, 10, 2, '#56b0a2').r(3, 11, 10, 1, '#d9f7e0').r(7, 13, 2, 2, BRASS[2]).o().c();
  I.gear = P(16, 16).r(6, 1, 4, 14, COPPER[1]).r(1, 6, 14, 4, COPPER[1]).l(3, 3, 11, 11, COPPER[1], 2).l(11, 3, 3, 11, COPPER[1], 2).b(8, 8, 5, 5, COPPER).r(6, 6, 4, 4, null).o().c();
  I.bracket = P(16, 16).r(2, 2, 4, 12, WOOD[2]).r(2, 2, 1, 12, WOOD[3]).r(2, 10, 12, 4, WOOD[1]).r(2, 10, 12, 1, WOOD[3]).l(6, 5, 10, 9, COPPER[2], 2).p(3, 4, COPPER[3]).p(12, 12, COPPER[3]).p(4, 12, COPPER[3]).o().c();
  I.pane = P(16, 16).b(8, 8, 6.5, 6.5, ['#c08a3a', '#e8bb55']).b(8, 8, 5, 5, ['#5fb4c9', '#93d6da', '#d3f3ea', '#ffffff']).o().c();
  I.cord = P(16, 16).b(8, 9, 6, 5, ['#4d9468', '#64b886', '#a5dfa0']).r(6, 8, 4, 2, INK).l(4, 6, 12, 6, '#d3f5c4').l(3, 12, 12, 12, '#4d9468').l(12, 4, 14, 2, '#a5dfa0', 1).o().c();
  I.boots = P(16, 16).r(3, 3, 4, 8, TEAL[2]).r(3, 9, 6, 4, TEAL[1]).r(10, 4, 3, 8, TEAL[2]).r(10, 9, 5, 4, TEAL[1]).r(2, 13, 7, 1, '#fff').r(10, 13, 5, 1, '#fff').o().c();
  I.reach = P(16, 16).b(8, 9, 5, 5, ['#d9543f', '#ef6a4c', '#ff9468']).r(4, 2, 2, 7, '#ff9468').r(7, 1, 2, 7, '#ff9468').r(10, 2, 2, 7, '#ef6a4c').o().c();
  I.charm = P(16, 16).b(5.5, 5.5, 3, 3, LEAF2).b(10.5, 5.5, 3, 3, LEAF2).b(5.5, 10.5, 3, 3, LEAF2).b(10.5, 10.5, 3, 3, LEAF2).l(8, 9, 11, 14, LEAF[1]).o().c();
  I.seeds = P(16, 16).b(8, 10, 5.5, 4.8, WOOD).r(5, 4, 6, 2, WOOD[3]).r(5, 6, 6, 1, '#ef6a4c').p(7, 2, LEAF[3]).p(8, 1, LEAF[3]).p(8, 3, LEAF[2]).o().c();
  I.flame = P(16, 16).b(8, 10, 4.5, 4.8, [FIRE[0], FIRE[1], FIRE[1]]).r(7, 2, 2, 5, FIRE[1]).r(5, 5, 6, 4, FIRE[1]).b(8, 11, 2.6, 3, [FIRE[2], FIRE[3]]).o('#7a2f33').c();
  I.farlight = P(16, 16).r(6, 8, 4, 6, ROCK[2]).r(4, 13, 8, 2, ROCK[1]).b(8, 6, 3, 3, FIRE).r(0, 5, 4, 2, '#ffcf6b').r(12, 5, 4, 2, '#ffcf6b').r(7, 0, 2, 2, '#ffcf6b').o().c();
  I.unflame = P(16, 16).b(8, 10, 4.5, 4.8, ['#5b6b7c', '#74869a']).r(7, 2, 2, 5, '#74869a').r(5, 5, 6, 4, '#74869a').o('#2c3f50').c();
  I.hammer = P(16, 16).l(3, 13, 9, 6, WOOD[2], 2).r(6, 2, 8, 5, ROCK[2]).r(6, 2, 8, 1, ROCK[3]).r(12, 2, 2, 6, ROCK[1]).o().c();
  I.stone = P(16, 16).r(2, 2, 12, 12, ROCK[1]).r(2, 2, 12, 4, ROCK[3]).r(3, 3, 4, 2, ROCK[2]).r(9, 3, 4, 2, ROCK[2]).r(2, 6, 12, 1, ROCK[0]).r(3, 7, 4, 3, ROCK[2]).r(8, 7, 5, 3, ROCK[2]).r(3, 11, 6, 2, ROCK[2]).r(10, 11, 3, 2, ROCK[2]).o().c();
  I.plank = P(16, 16).r(2, 3, 12, 11, WOOD[2]).r(2, 3, 12, 1, WOOD[3]).r(2, 6, 12, 1, WOOD[0]).r(2, 7, 12, 1, WOOD[3]).r(2, 10, 12, 1, WOOD[0]).r(2, 11, 12, 1, WOOD[3]).r(9, 4, 1, 2, WOOD[1]).r(5, 8, 1, 2, WOOD[1]).r(10, 12, 1, 2, WOOD[1]).o().c();
  I.bridge = P(16, 16).r(1, 12, 14, 2, '#3f97c4').r(3, 13, 4, 1, '#b5ecf2').r(10, 12, 3, 1, '#b5ecf2').r(1, 7, 14, 3, WOOD[2]).r(1, 7, 14, 1, WOOD[3]).r(4, 8, 1, 2, WOOD[0]).r(8, 8, 1, 2, WOOD[0]).r(12, 8, 1, 2, WOOD[0]).r(2, 3, 2, 10, WOOD[1]).r(12, 3, 2, 10, WOOD[1]).r(2, 3, 2, 1, WOOD[3]).r(12, 3, 2, 1, WOOD[3]).r(4, 4, 8, 1, WOOD[3]).o().c();
  I.stick = P(16, 16).l(3, 12, 9, 3, WOOD[2], 2).l(7, 13, 12, 6, WOOD[1], 2).p(4, 11, WOOD[3]).p(7, 6, WOOD[3]).p(11, 8, WOOD[3]).o().c();
  I.turf = P(16, 16).r(2, 2, 12, 12, '#8a5846').r(2, 2, 12, 5, LEAF2[1]).r(2, 2, 12, 1, LEAF2[3]).r(3, 7, 2, 1, LEAF2[1]).r(7, 7, 3, 1, LEAF2[1]).r(12, 7, 1, 1, LEAF2[1]).r(5, 10, 2, 1, '#6a4038').r(10, 11, 2, 1, '#6a4038').o().c();
  I.hand = P(16, 16).r(4, 6, 8, 8, '#e85b45').r(4, 6, 8, 2, '#ff8d63').r(4, 3, 2, 4, '#ff8d63').r(7, 2, 2, 5, '#ff8d63').r(10, 3, 2, 4, '#ff8d63').r(2, 8, 2, 3, '#e85b45').r(4, 13, 8, 2, '#4b67a3').o().c();
  I.book = P(16, 16).r(2, 2, 12, 12, '#a8452f').r(2, 2, 2, 12, '#7a2f24').r(5, 3, 8, 10, '#c95a3e').r(4, 13, 10, 1, '#fff1c4').r(7, 5, 4, 4, '#ffd166').r(8, 6, 2, 2, '#a8452f').r(11, 1, 2, 5, '#7ac0bb').o().c();
  const GROUND = { turf: ['#3f7a4a', '#69aa4f', '#a3d468'], rock: ['#4d4a5e', '#77748c', '#a9a6bb'], sand: ['#b98a48', '#e2b86c', '#ffe3a4'], reef: ['#2d7f82', '#56b8ae', '#aeeedd'], gloom: ['#221c36', '#3b3258', '#6a5c94'], marsh: ['#4a5a30', '#76894a', '#b0c070'], peak: ['#59608a', '#8a92bc', '#d6dcf4'], frost: ['#7fb0c4', '#bfe3ee', '#ffffff'], ash: ['#4a2a30', '#7d4038', '#ff8a4c'], moss: MOSS_ICON, ...FAR_ICONS };
  for (const k in ISLANDS) if (!ISLANDS[k].floor) { const C = GROUND[ISLANDS[k].kind] || GROUND.turf, a = P(18, 16); a.b(9, 9, 5.5, 5, ['#4a3340', '#6b4a4a', '#8a5f52']).r(1, 5, 16, 4, C[1]).r(2, 4, 14, 1, C[2]).r(1, 8, 16, 1, C[0]).r(5, 6, 3, 1, C[2]).r(11, 7, 3, 1, C[0]); if (ISLANDS[k].boss) a.r(8, 1, 2, 4, '#e85b45').r(6, 1, 6, 1, '#ffd166'); else if (k === 'home') a.r(8, 2, 1, 3, WOOD[1]).b(8.5, 2, 3, 2, ['#2f6b4f', '#5cab54', '#a9e07a']); else if (k === 'beacon') a.r(8, 0, 2, 5, '#c5cad2').r(7, 0, 4, 1, '#ffd166'); I['isle_' + k] = a.o().c(); }
  I.map = P(16, 16).r(2, 3, 12, 10, '#f3dcae').r(2, 3, 12, 1, '#fff1c4').r(6, 3, 1, 10, '#d3ac74').r(10, 3, 1, 10, '#d3ac74').r(3, 6, 3, 2, '#69aa4f').r(4, 8, 1, 1, '#69aa4f').r(8, 9, 2, 1, '#589a4c').r(11, 5, 2, 2, '#e85b45').r(7, 6, 1, 1, '#8a5846').r(8, 5, 1, 1, '#8a5846').o().c();
  [[1, WOOD, BRASS[2]], [2, ['#4d5a3a', '#74834e', '#9aab68', '#c6d393'], '#d9f0ea'], [3, ['#5d6480', '#8d95b3', '#bcc4d8', '#e9edf5'], '#ff9468']].forEach(([n, c, k]) => { const a = P(16, 16).r(3, 5, 10, 9, c[1]).r(3, 5, 3, 9, c[2]).r(6, 1, 4, 1, c[0]).r(5, 2, 1, 3, c[0]).r(10, 2, 1, 3, c[0]).r(3, 4, 10, 4, c[2]).r(3, 4, 10, 1, c[3]).r(7, 7, 2, 2, k).r(5, 10, 6, 3, c[0]).r(5, 10, 6, 1, c[2]); if (n > 1) a.r(1, 8, 2, 5, c[0]).r(13, 8, 2, 5, c[0]); if (n > 2) a.r(4, 1, 8, 2, '#e85b45').r(4, 1, 8, 1, '#ff9468'); I['pack' + n] = a.o().c(); });
  // The bigger three: a petal clasp and moonlit trim, glowing seams, and a tarred sea bag on a rope.
  { const C = ['#2b2148', '#4b3a7c', '#7a63b4', '#dfe6ff'], a = P(16, 16).r(3, 4, 10, 10, C[1]).r(3, 4, 3, 10, C[2]).r(6, 1, 4, 1, C[3]).r(5, 2, 1, 2, C[3]).r(10, 2, 1, 2, C[3]).r(1, 7, 2, 6, C[0]).r(13, 7, 2, 6, C[0]).r(1, 7, 2, 1, C[3]).r(13, 7, 2, 1, C[3]).r(3, 3, 10, 5, C[2]).r(3, 8, 10, 1, C[3]).r(3, 3, 10, 1, C[3]).r(5, 11, 6, 3, C[0]).r(5, 11, 6, 1, C[2]); a.r(7, 5, 2, 4, '#ff9ad5').r(6, 6, 4, 2, '#ff9ad5').r(7, 6, 2, 2, '#fff1c4'); I.pack4 = a.o().c(); }
  { const C = ['#2a1a22', '#4a2a30', '#74403a', '#ff8a4c'], a = P(16, 16).r(2, 4, 12, 10, C[1]).r(2, 4, 3, 10, C[2]).r(6, 1, 4, 1, C[2]).r(5, 2, 1, 2, C[2]).r(10, 2, 1, 2, C[2]).r(0, 7, 2, 6, C[0]).r(14, 7, 2, 6, C[0]).r(2, 3, 12, 4, C[2]).r(2, 7, 12, 1, C[3]).r(4, 3, 1, 11, C[0]).r(11, 3, 1, 11, C[0]).r(5, 10, 6, 4, C[0]).r(5, 10, 6, 1, C[3]); a.r(7, 5, 2, 4, '#ffd166').r(7, 6, 2, 2, '#fff1c4').p(3, 12, C[3]).p(12, 10, C[3]).p(7, 12, C[3]).p(9, 13, C[3]); I.pack5 = a.o().c(); }
  { const C = ['#1f4a5c', '#2f7288', '#58a9b4', '#eef7f0'], a = P(16, 16).r(3, 3, 10, 12, C[1]).r(3, 3, 3, 12, C[2]).r(12, 3, 1, 12, C[0]).r(4, 1, 8, 2, C[2]).r(4, 1, 8, 1, C[3]).r(3, 3, 10, 1, '#d9b070').r(3, 4, 10, 1, '#8a6238').r(3, 13, 10, 1, '#d9b070').r(13, 5, 1, 8, '#d9b070').r(14, 6, 1, 6, '#8a6238'); a.r(7, 6, 2, 6, C[3]).r(6, 7, 4, 1, C[3]).r(5, 10, 1, 1, C[3]).r(10, 10, 1, 1, C[3]).r(6, 11, 4, 1, C[3]); I.pack6 = a.o().c(); }
  I.bag = P(16, 16).r(3, 5, 10, 9, WOOD[1]).r(3, 5, 10, 4, WOOD[2]).r(3, 5, 10, 1, WOOD[3]).r(5, 2, 6, 1, WOOD[1]).r(5, 2, 1, 3, WOOD[1]).r(10, 2, 1, 3, WOOD[1]).r(7, 8, 2, 3, BRASS[2]).p(7, 8, BRASS[3]).o().c();
  S.fence = (() => { const a = P(18, 20); a.r(1, 6, 3, 13, WOOD[2]).r(14, 6, 3, 13, WOOD[2]).r(1, 6, 1, 13, WOOD[3]).r(14, 6, 1, 13, WOOD[3]).r(0, 9, 18, 2, WOOD[2]).r(0, 9, 18, 1, WOOD[3]).r(0, 14, 18, 2, WOOD[1]); return a.o().c(); })();
  S.flowers = (() => { const a = P(18, 24); a.r(5, 15, 8, 2, COPPER[2]).r(6, 17, 6, 6, COPPER[1]).r(6, 17, 1, 6, COPPER[2]).r(5, 9, 1, 6, LEAF2[1]).r(9, 6, 1, 9, LEAF2[1]).r(13, 10, 1, 5, LEAF2[1]).r(6, 12, 2, 1, LEAF2[2]).r(10, 11, 2, 1, LEAF2[2]); for (const [x, y, c] of [[5, 7, '#ef6a7c'], [9, 4, '#ffe08c'], [13, 8, '#b48cff']]) a.r(x - 1, y, 3, 1, c).r(x, y - 1, 1, 3, c).p(x, y, '#ffffff'); return a.o().c(); })();
  S.seat = (() => { const a = P(22, 18); a.r(2, 3, 18, 3, WOOD[2]).r(2, 3, 18, 1, WOOD[3]).r(3, 6, 2, 4, WOOD[1]).r(17, 6, 2, 4, WOOD[1]).r(1, 10, 20, 3, WOOD[2]).r(1, 10, 20, 1, WOOD[3]).r(3, 13, 2, 4, WOOD[1]).r(17, 13, 2, 4, WOOD[1]); return a.o().c(); })();
  S.banner = (() => { const a = P(18, 34); a.r(8, 3, 2, 30, WOOD[1]).r(8, 3, 1, 30, WOOD[2]).r(2, 4, 14, 2, WOOD[2]).r(3, 6, 12, 14, '#c9524f').r(3, 6, 2, 14, '#ef7a68').r(3, 20, 3, 3, '#c9524f').r(12, 20, 3, 3, '#c9524f').r(8, 9, 2, 7, '#ffe08c').r(7, 11, 4, 4, '#ffe08c').p(8, 12, '#ffffff'); return a.o().c(); })();
  S.stonelamp = (() => { const a = P(18, 28); a.r(4, 3, 10, 3, ROCK[2]).r(6, 1, 6, 2, ROCK[3]).r(5, 6, 8, 7, ROCK[1]).r(6, 7, 6, 5, '#ffbf5c').r(8, 8, 2, 3, '#fff6da').r(4, 13, 10, 2, ROCK[3]).r(7, 15, 4, 8, ROCK[2]).r(7, 15, 1, 8, ROCK[3]).r(4, 23, 10, 4, ROCK[1]).r(4, 23, 10, 1, ROCK[3]); return a.o().c(); })();
  for (const k of ['fence', 'flowers', 'seat', 'banner', 'stonelamp']) I[k] = S[k];
  S.sling = [null, METALS.tin.tone, METALS.silver.tone, ['#5a5590', '#8d88c8', '#c3bff0', '#f4f1ff'], METALS.emberite.tone].map(m => m && P(16, 16).l(7, 9, 5, 14, WOOD[1], 2).l(8, 9, 6, 14, WOOD[2], 1).l(7, 9, 4, 4, m[2], 2).l(9, 9, 12, 4, m[2], 2).l(4, 3, 12, 3, '#efe2c4', 1).r(7, 2, 3, 3, '#8a8f98').r(7, 2, 1, 1, '#c5cad2').r(3, 3, 2, 2, m[3]).r(12, 3, 2, 2, m[3]).o().c());
  S.sling.forEach((c, n) => { if (c) I['sling' + n] = c; });
  I.whistle = P(16, 16).r(3, 6, 8, 6, BRASS[2]).r(3, 6, 8, 1, BRASS[3]).r(11, 6, 3, 3, BRASS[1]).r(5, 8, 3, 2, INK).r(5, 3, 2, 3, BRASS[1]).o().c(); I.tooth = P(16, 16).r(5, 3, 6, 4, '#efe2c4').r(6, 7, 4, 4, '#efe2c4').r(7, 11, 2, 3, '#d8c49a').r(5, 3, 2, 5, '#fffaf0').r(5, 2, 6, 1, '#b08a5a').o().c();
  I.barnacle = P(16, 16).r(3, 9, 10, 4, '#7d9aa5').r(4, 6, 8, 3, '#9fbcc4').r(6, 4, 4, 2, '#c9dfe3').r(7, 5, 2, 3, INK).r(4, 9, 1, 4, '#c9dfe3').r(8, 9, 1, 4, '#5a7682').r(11, 9, 1, 4, '#5a7682').o().c(); I.snuffwick = P(16, 16).r(7, 6, 2, 8, '#4d4460').r(7, 6, 1, 8, '#7a6e94').r(6, 3, 4, 3, '#8d6bc0').r(7, 2, 2, 3, '#d7b8ff').r(5, 13, 6, 1, '#4d4460').o().c();
  I.lastember = P(16, 16).r(4, 7, 8, 6, '#4a2430').r(5, 5, 6, 3, '#7a2430').r(6, 7, 4, 4, '#f47c4c').r(7, 8, 2, 2, '#ffe08c').r(5, 11, 2, 1, '#c4423a').r(10, 9, 1, 2, '#c4423a').o().c();
  { const m = METALS.iron.tone; S.buckler = I.buckler = P(16, 16).r(4, 2, 8, 12, m[1]).r(2, 4, 12, 8, m[1]).r(5, 3, 6, 10, WOOD[1]).r(3, 5, 10, 6, WOOD[1]).r(5, 3, 3, 9, WOOD[2]).r(4, 2, 7, 1, m[3]).r(2, 4, 1, 6, m[3]).r(6, 6, 4, 4, m[2]).r(6, 6, 2, 2, m[3]).o().c(); }
  I.bench = S.bench; I.crate = S.crate; S.pick.forEach((c, n) => { if (c) I['tool' + n] = c; }); S.sword.forEach((c, n) => { if (c) I['sword' + n] = c; }); I.furnace = S.furnace[0]; I.picker = S.picker[0]; I.jar = S.jar; I.kite = S.kite; I.post = S.post; I.dock = S.dock; I.gate = S.gate;
  const kernel = c => P(16, 16).b(5, 6, 2.4, 2.8, c).b(10, 5, 2.4, 2.8, c, 1).b(7, 11, 2.4, 2.8, c, 2).b(12, 10, 2.2, 2.6, c, 3).o().c();
  I.seed = kernel(['#a8752f', '#d9a748', '#f7dd8a']); I.melonseed = kernel(['#2a2237', '#4a4260', '#8d86a0']);
  I.sunroot = P(16, 16).l(8, 5, 5, 1, '#5a9f4c', 2).l(8, 5, 11, 1, '#83c252', 2).b(8, 9, 5.4, 4.6, ['#b5642c', '#e59a3a', '#ffcf6b', '#fff0b0']).l(8, 13, 8, 15, '#b5642c').o().c();
  I.saltleaf = P(16, 16).b(8, 8, 3.8, 6.4, ['#4f9a94', '#84c9b8', '#c9efdc', '#ffffff']).l(8, 3, 8, 14, '#e9fff6').o().c();
  I.windbean = P(16, 16).l(3, 4, 12, 13, '#6a59b0', 4).l(3, 4, 12, 13, '#9d8be0', 2).b(5, 6, 1.3, 1.3, ['#c9baff', '#e6deff']).b(8, 9, 1.3, 1.3, ['#c9baff', '#e6deff']).b(11, 12, 1.3, 1.3, ['#c9baff', '#e6deff']).o().c();
  I.frostberry = P(16, 16).r(7, 1, 3, 3, '#5fa39a').b(5, 7, 3.2, 3.2, ['#3f5fae', '#6f9be8', '#cfe6ff', '#ffffff']).b(11, 7, 3.2, 3.2, ['#3f5fae', '#6f9be8', '#cfe6ff', '#ffffff'], 1).b(8, 12, 3.2, 3.2, ['#3f5fae', '#6f9be8', '#cfe6ff', '#ffffff'], 2).o().c();
  const bowl = (c, bits) => { const a = P(16, 16).b(8, 6, 6, 3, c).r(1, 7, 14, 2, '#c3c8d2').r(2, 9, 12, 2, '#9ba1b3').r(4, 11, 8, 2, '#7b8096').r(5, 13, 6, 1, '#5d6178'); for (const [x, y, k] of bits) a.r(x, y, 2, 1, k); return a.o().c(); };
  I.soup = bowl(['#b5642c', '#e59a3a', '#ffcf6b', '#ffe9a6'], [[5, 5, '#fff0b0'], [9, 6, '#8fc1df'], [8, 4, '#fff0b0']]); I.salad = bowl(['#4f9a94', '#84c9b8', '#c9efdc', '#ffffff'], [[4, 5, '#ef5a5f'], [9, 4, '#ef5a5f'], [10, 6, '#ff9a92']]);
  I.bake = P(16, 16).b(8, 7, 6, 4, ['#a55f30', '#d28b48', '#eeb469', '#ffd896']).r(4, 6, 2, 2, '#8d7bd0').r(8, 4, 2, 2, '#8d7bd0').r(11, 7, 2, 2, '#8d7bd0').r(2, 10, 12, 3, '#7b8096').r(2, 10, 12, 1, '#c3c8d2').o().c();
  I.pie = P(16, 16).b(8, 8, 6.6, 5, ['#a55f30', '#d28b48', '#eeb469', '#ffd896']).b(8, 7, 4.6, 3, ['#3f5fae', '#6f9be8', '#a9c8f7']).l(4, 6, 12, 9, '#eeb469').l(12, 5, 5, 9, '#eeb469').l(8, 4, 8, 10, '#ffd896').o().c();
  I.wheat = P(16, 16).l(8, 15, 8, 6, '#c98f3a', 1).l(5, 15, 7, 8, '#c98f3a').l(11, 15, 9, 8, '#c98f3a').r(7, 1, 3, 7, '#f0c257').r(3, 4, 3, 6, '#e8b34a').r(11, 4, 3, 6, '#e8b34a').r(7, 1, 1, 7, '#ffe79a').r(3, 4, 1, 6, '#ffe79a').r(4, 11, 9, 2, '#e85b45').o().c();
  I.bread = P(16, 16).b(8, 9, 6.6, 4.6, ['#a55f30', '#d28b48', '#eeb469', '#ffd896']).l(5, 6, 6, 9, '#fff0c4').l(8, 5, 9, 9, '#fff0c4').l(11, 6, 12, 9, '#fff0c4').o().c();
  I.melon = P(16, 16).r(2, 5, 12, 2, '#ef5a5f').r(3, 7, 10, 2, '#ef5a5f').r(5, 9, 6, 2, '#ef5a5f').r(2, 4, 12, 1, '#ff9a92').l(1, 6, 7, 12, '#49a258', 2).l(14, 6, 8, 12, '#49a258', 2).p(5, 6, INK).p(8, 7, INK).p(10, 6, INK).o().c();
  I.ember = P(16, 16).b(8, 9, 5, 5, FIRE).r(7, 2, 2, 3, G4[0]).b(11, 3, 2.4, 1.6, G4).o('#7a2f33').c();
  const fish = (c, x) => P(16, 16).b(7, 8, 5.4, 3.6, c).l(12, 8, 15, 5, c[1], 2).l(12, 8, 14, 11, c[1], 2).r(4, 7, 2, 2, INK).p(4, 7, '#fff').r(7, 5, 2, 1, c[x]).o().c();
  I.fish = fish(['#5a8fbf', '#8fc1df', '#d3f0f7', '#ffffff'], 3); I.cooked = fish(['#8a4a2c', '#c4743c', '#f0ae5c', '#ffd896'], 0);
  // Every fish has one of six bodies and its own colours.
  const swim = (n, [a, b, c]) => { const q = P(16, 16), cs = [a, b, b, c];
    if (n === 0) q.b(7, 8, 5.4, 3.4, cs).l(12, 8, 15, 5, b, 2).l(12, 8, 14, 11, b, 2).r(6, 4, 3, 1, a);
    else if (n === 1) q.b(7, 8.5, 6.8, 2.3, cs).l(13, 8, 15, 6, b, 1).l(13, 9, 15, 11, b, 1).r(5, 5, 5, 1, a).r(4, 9, 8, 1, c);
    else if (n === 2) q.b(7.5, 8, 5.8, 5.2, cs).l(13, 8, 15, 6, a, 2).l(13, 8, 15, 10, a, 1).r(6, 2, 3, 1, a).p(9, 6, c).p(10, 9, a).p(7, 11, a);
    else if (n === 3) q.b(7, 8, 6.4, 3, cs).l(5, 6, 9, 1, b, 2).l(5, 10, 9, 14, a, 2).l(12, 8, 15, 8, a, 1);
    else if (n === 4) { for (let x = 1; x < 15; x++) q.r(x, 7 + Math.round(Math.sin(x * .75) * 2.2), 1, 3, x % 4 ? b : a).p(x, 7 + Math.round(Math.sin(x * .75) * 2.2), c); q.b(3, 9.6, 2.4, 2.2, cs); }
    else q.b(6.5, 8.5, 5, 3.2, cs).l(11, 8, 15, 3, b, 2).l(11, 9, 15, 13, b, 2).p(15, 3, c).p(15, 13, c).l(4, 5, 9, 2, a, 2).l(5, 12, 8, 14, a, 1);
    const y = n === 4 ? 9 : 7; return q.r(3, y, 2, 2, INK).p(3, y, '#fff').o().c(); };
  for (const k in FISHES) I['fish_' + k] = swim(FISHES[k].body, FISHES[k].tone); I.prize = I.fish_homecd;
  const crab = ([a, b, c], f) => P(18, 14).l(3, 9 + f, 1, 12, a, 1).l(5, 10, 4 - f, 13, a, 1).l(14, 9 + f, 16, 12, a, 1).l(12, 10, 13 + f, 13, a, 1).b(9, 8, 5, 3.6, [a, b, b, c]).b(2.6, 4 - f, 2.2, 2.2, [a, b, c]).b(15.2, 3 + f, 2.2, 2.2, [a, b, c]).l(4, 6, 5, 7, a, 1).l(13, 6, 14, 5, a, 1).r(7, 3, 1, 2, a).r(10, 3, 1, 2, a).r(7, 2, 1, 1, '#fff').r(10, 2, 1, 1, '#fff').o().c();
  S.crabs = Object.fromEntries(Object.keys(CRABS).map(k => [CRABS[k].region, [0, 1].map(f => crab(CRABS[k].tone, f))])); for (const k in CRABS) I['fish_' + k] = S.crabs[CRABS[k].region][0]; I.crab = S.crabs.reef[0];
  I.net = P(16, 16).l(2, 14, 8, 8, WOOD[2], 2).b(11, 5, 4.4, 4.4, ['#8f9aa6', '#e6edf0', '#e6edf0']).b(11, 5, 2.8, 2.8, ['#6f93a8', '#a9c6d2']).l(9, 3, 13, 7, '#e6edf0').l(13, 3, 9, 7, '#e6edf0').o().c();
  S.mount = P(24, 26).r(11, 14, 2, 11, WOOD[1]).r(7, 23, 10, 2, WOOD[1]).r(2, 2, 20, 13, WOOD[1]).r(2, 2, 20, 1, WOOD[3]).r(3, 3, 18, 11, WOOD[2]).b(11, 8.5, 6, 3.4, ['#c9502f', '#ff9a5c', '#ff9a5c', '#fff3df']).l(16, 8, 19, 5, '#ff9a5c', 2).l(16, 8, 19, 11, '#ff9a5c', 2).r(7, 7, 2, 2, INK).p(7, 7, '#fff').r(9, 13, 6, 1, BRASS[2]).o().c(); I.mount = S.mount;
  I.pearl = P(16, 16).b(8, 8, 5.5, 5.5, ['#9a8fc4', '#cdc3ea', '#f3ecff', '#ffffff']).r(5, 5, 2, 2, '#fff').o('#4a4070').c();
  I.spark = P(16, 16).l(8, 1, 8, 14, FIRE[2]).l(1, 8, 14, 8, FIRE[2]).b(8, 8, 4, 4, FIRE).r(7, 7, 2, 2, '#fff').o('#7a2f33').c();
  [['#8b98a4', '#c9d6de'], ['#93a0ae', '#ffffff'], ['#4aa3c0', '#d8f6ff']].forEach(([a, b], n) => { I['rod' + (n + 1)] = P(16, 16).l(2, 13, 12, 2, a, 2).l(2, 13, 11, 3, b, 1).l(13, 3, 13, 11, '#e6edf0').b(13.5, 12.5, 2, 2, ['#d9482f', '#ff8d63']).r(3, 10, 3, 3, n > 1 ? FIRE[1] : BRASS[2]).o().c(); });
  I.hoe = P(16, 16).l(3, 13, 10, 4, WOOD[2], 2).r(6, 2, 8, 2, ROCK[3]).r(6, 3, 3, 4, ROCK[2]).o().c();
  I.rod = P(16, 16).l(2, 13, 12, 2, WOOD[2], 2).l(13, 3, 13, 11, '#e6edf0').b(13.5, 12.5, 2, 2, ['#d9482f', '#ff8d63']).r(3, 10, 3, 2, BRASS[2]).o().c();
  I.heart = P(16, 16).b(8, 10, 4.5, 4.8, [FIRE[0], FIRE[1], FIRE[1]]).r(7, 2, 2, 5, FIRE[1]).r(5, 5, 6, 4, FIRE[1]).b(8, 11, 2.6, 3, [FIRE[2], FIRE[3]]).o('#7a2f33').c();
  I.magichat = P(16, 16).r(9, 1, 3, 2, '#8d62d8').r(7, 3, 4, 3, '#8d62d8').r(6, 5, 5, 3, '#8d62d8').r(5, 7, 7, 3, '#8d62d8').r(9, 3, 2, 7, '#6a43b0').r(10, 7, 2, 3, '#6a43b0').r(8, 2, 1, 3, '#c9a8ff').r(7, 4, 1, 3, '#c9a8ff').r(4, 10, 9, 2, '#ffcf6b').r(10, 10, 3, 2, '#e8a23f').r(1, 12, 14, 2, '#8d62d8').r(8, 13, 7, 1, '#6a43b0').r(2, 12, 5, 1, '#c9a8ff').o().c();
  I.star = P(16, 16).r(7, 1, 2, 4, '#ffcf6b').r(1, 6, 14, 2, '#ffcf6b').r(5, 4, 6, 5, '#ffcf6b').r(3, 8, 10, 2, '#e8a23f').r(4, 10, 8, 2, '#e8a23f').r(3, 12, 3, 2, '#e8a23f').r(10, 12, 3, 2, '#e8a23f').r(6, 5, 2, 2, '#fff2c2').o().c();
  I.mining = S.pick[2]; I.farming = I.wheat; I.fishing = I.rod; I.combat = S.sword[2];
  I.echo = (() => { const c = canvas(22, 20), g = c.getContext('2d'); g.drawImage(S.hero('front', 0, 'open', 0), -3, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = .62; g.fillStyle = '#bfe6ff'; g.fillRect(0, 0, 22, 20); return c; })();
  I.wick = (() => { const c = canvas(22, 20); c.getContext('2d').drawImage(S.hero('front', 0, 'happy', 0), -3, 0); return c; })();
  for (const k in SETS) { const c = LOOKS[k]; I[k + 'coat'] = P(16, 16).r(4, 3, 8, 11, c[1]).r(4, 3, 2, 11, c[2]).r(1, 4, 3, 7, c[1]).r(1, 4, 3, 1, c[3]).r(12, 4, 3, 7, c[0]).r(12, 4, 3, 1, c[2]).r(5, 2, 6, 2, '#e85b45').r(8, 5, 1, 9, c[0]).r(5, 5, 2, 2, c[3]).r(4, 13, 8, 1, c[3]).o().c(); I[k + 'cap'] = P(16, 16).r(4, 4, 8, 5, c[2]).r(5, 3, 6, 1, c[2]).r(5, 4, 3, 2, c[3]).r(10, 5, 2, 4, c[1]).r(2, 9, 12, 2, c[1]).r(2, 9, 12, 1, c[3]).r(7, 1, 2, 2, c[3]).o().c(); }
  // Animals, two steps each, facing right.
  const PUFF = ['#b9b3c9', '#ded9e6', '#f6f1ee', '#ffffff'], TAN = ['#7d5a48', '#b18460', '#d9b084', '#f3d8ad'];
  S.animals = {
    hen: [0, 1].map(f => { const a = P(16, 16); a.b(7, 9, 5.5, 4.2, PUFF).b(11.5, 5.5, 2.8, 2.8, PUFF).b(2.6, 6.8, 2, 2.6, TEAL).r(11, 1, 2, 2, '#e85b45').p(13, 2, '#e85b45').r(14, 5, 2, 2, '#ffb347').p(12, 5, INK).r(5, 9, 4, 2, PUFF[0]).r(5, 13, 1, f ? 2 : 3, '#ffb347').r(9, 13, 1, f ? 3 : 2, '#ffb347'); return a.o().c(); }),
    sheep: [0, 1].map(f => { const a = P(22, 19); a.r(5, 13, 2, f ? 4 : 5, '#4b4560').r(13, 13, 2, f ? 5 : 4, '#4b4560').b(9.5, 9, 8, 5.6, PUFF).b(5, 5.5, 3.4, 3, PUFF).b(11, 4.6, 3.6, 3, PUFF).b(17, 8, 3.2, 3.6, ['#3a3550', '#4b4560', '#645d7c']).r(15, 3, 4, 3, PUFF[2]).p(18, 7, '#fff6da').r(14, 7, 1, 2, '#645d7c'); return a.o().c(); }),
    goat: [0, 1].map(f => { const a = P(21, 20); a.r(4, 13, 2, f ? 5 : 6, TAN[0]).r(12, 13, 2, f ? 6 : 5, TAN[0]).b(8.5, 11, 7, 3.8, TAN).r(1, 7, 2, 3, TAN[2]).l(13, 9, 15, 6, TAN[2], 3).b(16.5, 6, 3.2, 2.6, TAN).r(18, 8, 1, 3, PUFF[2]).l(15, 3, 12, 1, '#efe6d6').l(17, 3, 14, 0, '#efe6d6').p(17, 5, INK).r(14, 10, 3, 3, BRASS[2]).p(14, 10, BRASS[3]).r(6, 9, 4, 2, TAN[3]); return a.o().c(); }),
  };
  // Pets, two steps each, facing right, and the nest with room for one.
  S.pets = {
    pip: [0, 1].map(f => { const a = P(13, 13); a.b(5.5, 7.5, 4.4, 3.8, PUFF).b(8, 4.6, 2.9, 2.8, PUFF).r(7, 0, 1, 2, TEAL[2]).r(8, 1, 1, 1, TEAL[3]).p(9, 4, INK).r(11, 5, 2, 1, '#ffb347').p(8, 6, '#f2a0a0').b(4, 7.5, 2, 1.6, TEAL).r(4, 11, 1, f ? 1 : 2, '#ffb347').r(7, 11, 1, f ? 2 : 1, '#ffb347'); return a.o().c(); }),
    flutter: [0, 1].map(f => { const a = P(17, 14), W = ['#c98a3a', '#f0b04a', '#ffe08c']; if (f) a.b(4.5, 5, 4, 4, W).b(12.5, 5, 4, 4, W).b(5, 10, 2.6, 2.4, W, 1).b(12, 10, 2.6, 2.4, W, 1).r(3, 4, 2, 2, '#fff6da').r(12, 4, 2, 2, '#fff6da'); else a.b(5.5, 8, 2.8, 3.6, W).b(11.5, 8, 2.8, 3.6, W).r(5, 7, 1, 2, '#fff6da').r(11, 7, 1, 2, '#fff6da'); a.b(8.5, 7.5, 1.8, 4.4, ['#6a5140', '#8a6b52', '#b0906e']).r(7, 2, 1, 2, '#6a5140').r(10, 2, 1, 2, '#6a5140').p(8, 5, INK).p(10, 5, INK).r(8, 9, 2, 2, '#fff1b0'); return a.o().c(); }),
    button: [0, 1].map(f => { const a = P(16, 15); a.r(4, 10, 2, f ? 3 : 4, TAN[0]).r(9, 10, 2, f ? 4 : 3, TAN[0]).b(6.8, 8.5, 5, 3.2, TAN).r(1, 5, 2, 2, TAN[2]).b(11.5, 5, 3.2, 2.9, TAN).r(8, 3, 2, 3, TAN[1]).r(11, 0, 1, 2, '#efe6d6').r(13, 0, 1, 2, '#efe6d6').p(13, 4, INK).p(14, 6, '#f2a0a0').r(9, 8, 3, 1, '#e85b45').r(10, 9, 2, 2, BRASS[3]).r(4, 7, 3, 1, TAN[3]); return a.o().c(); }),
  };
  const nest = k => { const a = P(20, 15); a.b(10, 9.5, 8.6, 4.4, WOOD).b(10, 7.5, 6.4, 2.6, ['#4a2f33', '#5a3a3a', '#6b4540']).r(2, 10, 5, 1, WOOD[3]).r(9, 12, 6, 1, WOOD[3]).r(13, 9, 5, 1, WOOD[1]).l(1, 7, 4, 10, WOOD[3]).l(18, 6, 15, 10, WOOD[2]); if (k) a.b(10, 6, 5, 3.6, { pip: PUFF, flutter: ['#c98a3a', '#f0b04a', '#ffe08c'], button: TAN }[k]).r(8, 6, 1, 1, INK).r(11, 6, 1, 1, INK).r(6, 8, 8, 1, '#7ac0bb'); return a.o().c(); }; S.nest = nest(); S.nested = {}; for (const k in S.pets) { S.nested[k] = I['nap' + k] = nest(k); I['pet' + k] = S.pets[k][k === 'flutter' ? 1 : 0]; } I.nest = S.nest;
  I.fallen = P(16, 16).l(8, 1, 8, 14, '#ffe08c', 2).l(1, 8, 14, 8, '#ffe08c', 2).l(4, 4, 12, 12, '#7fb8ff').l(12, 4, 4, 12, '#7fb8ff').b(8, 8, 3.6, 3.6, ['#ffd166', '#fff1a8', '#ffffff']).o('#2b3f8c').c();
  S.starlamp = P(18, 28).r(7, 14, 4, 9, ROCK[2]).r(7, 14, 1, 9, ROCK[3]).r(4, 23, 10, 4, ROCK[1]).r(4, 23, 10, 1, ROCK[3]).r(5, 12, 8, 2, ROCK[3]).l(9, 1, 9, 11, '#ffe08c', 2).l(3, 6, 14, 6, '#ffe08c', 2).b(9, 6.5, 3.6, 3.6, ['#ffd166', '#fff1a8', '#ffffff']).o().c(); I.starlamp = S.starlamp;
  S.lighttower = P(24, 46).r(4, 40, 16, 5, ROCK[1]).r(4, 40, 16, 1, ROCK[3]).r(7, 20, 10, 20, ROCK[2]).r(7, 20, 2, 20, ROCK[3]).r(15, 20, 2, 20, ROCK[0]).r(9, 26, 6, 1, ROCK[0]).r(9, 33, 6, 1, ROCK[0]).r(4, 17, 16, 3, BRASS[1]).r(4, 17, 16, 1, BRASS[3]).r(5, 7, 14, 10, BRASS[0]).r(6, 8, 12, 9, '#ffb347').r(8, 9, 8, 8, '#ffe79a').r(11, 10, 2, 6, '#ffffff').r(6, 8, 1, 9, BRASS[2]).r(17, 8, 1, 9, BRASS[2]).r(4, 5, 16, 2, BRASS[1]).r(4, 5, 16, 1, BRASS[3]).r(8, 3, 8, 2, BRASS[1]).r(11, 1, 2, 2, BRASS[3]).o().c(); I.lighttower = S.lighttower;
  I.sky_stars = I.fallen; I.sky_shoal = P(16, 16).b(7, 8, 5, 3.4, ['#2d9f96', '#66dccb', '#c8fff4']).r(12, 5, 2, 7, '#66dccb').p(4, 7, INK).r(6, 6, 4, 1, '#ffffff').o('#1c4a5a').c();
  I.sky_storm = P(16, 16).b(8, 5, 6.5, 4, ['#4a5078', '#6a72a0', '#8d95c0']).l(9, 8, 6, 11, '#ffe08c', 2).l(6, 11, 10, 11, '#ffe08c', 1).l(10, 11, 7, 15, '#fff6d0', 1).o().c(); I.sky_rain = P(16, 16).b(8, 5, 6, 3.6, PUFF).r(3, 10, 1, 4, '#8fd0ee').r(7, 11, 1, 4, '#8fd0ee').r(11, 10, 1, 4, '#8fd0ee').o().c(); I.sky_wind = P(16, 16).r(1, 4, 10, 2, '#ffffff').r(10, 2, 2, 3, '#ffffff').r(3, 8, 11, 2, '#c8f0fb').r(1, 12, 8, 2, '#ffffff').o().c(); I.sky_hum = P(16, 16).b(8, 10, 5, 4, ROCK).r(6, 9, 2, 2, '#ffd166').r(10, 11, 2, 2, '#ffd166').r(3, 2, 2, 3, '#ffd166').r(7, 1, 2, 3, '#ffd166').r(11, 2, 2, 3, '#ffd166').o().c();
  S.cot = P(18, 26).r(1, 2, 16, 22, WOOD[1]).r(1, 2, 16, 3, WOOD[3]).r(2, 6, 14, 16, '#efe2c4').r(4, 6, 10, 5, '#ffffff').r(4, 10, 10, 1, '#d5dde8').r(2, 12, 14, 9, '#3f8f8c').r(2, 12, 14, 2, '#7ac0bb').r(2, 17, 14, 1, '#2d6f70').r(1, 21, 16, 3, WOOD[2]).r(1, 24, 2, 2, WOOD[0]).r(15, 24, 2, 2, WOOD[0]).o().c(); I.cot = S.cot;
  S.kettle = [0, 1].map(on => { const a = P(22, 24); a.r(3, 21, 4, 3, ROCK[1]).r(15, 21, 4, 3, ROCK[1]).r(6, 21, 10, 2, WOOD[1]); if (on) a.r(8, 19, 6, 3, FIRE[1]).r(9, 18, 4, 3, FIRE[3]); a.b(11, 14, 8, 6.5, COPPER, 2).r(4, 8, 14, 2, COPPER[1]).r(4, 8, 14, 1, COPPER[3]).r(9, 5, 4, 3, COPPER[2]).r(10, 4, 2, 1, BRASS[3]).r(17, 11, 4, 2, COPPER[2]).r(19, 9, 2, 3, COPPER[2]).r(4, 3, 1, 6, ROCK[2]).r(17, 3, 1, 6, ROCK[2]).r(4, 2, 14, 1, ROCK[2]).r(6, 11, 2, 4, COPPER[3]); return a.o().c(); }); I.kettle = S.kettle[0];
  I.cooking = I.lunch = P(16, 16).r(2, 7, 12, 3, '#efe2c4').r(3, 10, 10, 3, '#d8c49a').r(5, 13, 6, 1, '#b08a5a').r(2, 7, 12, 1, '#fffaf0').r(4, 5, 8, 2, '#f0a04a').r(5, 4, 3, 2, '#7fb457').r(9, 4, 2, 2, '#e85b45').r(6, 1, 1, 2, '#ffffff').r(9, 0, 1, 2, '#ffffff').o().c();
  S.trough = [0, 1].map(f => { const a = P(20, 15); a.r(1, 5, 18, 7, WOOD[1]).r(1, 5, 18, 1, WOOD[3]).r(2, 6, 16, 2, f ? '#e8b34a' : WOOD[0]).r(1, 9, 18, 1, WOOD[2]).r(2, 12, 2, 2, WOOD[0]).r(16, 12, 2, 2, WOOD[0]); if (f) a.r(3, 3, 3, 3, '#f0c257').r(8, 2, 4, 4, '#f0c257').r(14, 3, 3, 3, '#f0c257').r(9, 2, 1, 4, '#ffe79a').p(4, 3, '#ffe79a').p(15, 3, '#ffe79a'); return a.o().c(); });
  const BR = ['#6a6e85', '#868b9f', '#a3a8b8', '#bcc1cc'], CL = ['#8f4f45', '#b56f58', '#c98468', '#dd9f7e'];
  S.floors = { board: (() => { const a = P(16, 16).r(0, 0, 16, 16, '#b8804f'); for (let i = 0; i < 4; i++) a.r(0, i * 4, 16, 1, '#cf9a63').r(0, i * 4 + 3, 16, 1, '#8c5a3e').r([5, 12, 2, 9][i], i * 4, 1, 3, '#8c5a3e'); return a.c(); })(), brick: (() => { const a = P(16, 16).r(0, 0, 16, 16, BR[0]); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) { const x = i * 8 + (j % 2 ? 4 : 0), y = j * 4; a.r(x, y, 7, 3, BR[hash(i + 2, j) < .5 ? 1 : 2]).r(x, y, 7, 1, BR[hash(i + 2, j) < .5 ? 2 : 3]); } return a.c(); })(), claytile: (() => { const a = P(16, 16).r(0, 0, 16, 16, CL[0]); for (const [x, y, c] of [[0, 0, 1], [8, 0, 2], [0, 8, 2], [8, 8, 1]]) a.r(x, y, 7, 7, CL[c]).r(x, y, 7, 1, CL[c + 1]).r(x, y, 1, 7, CL[c + 1]); return a.c(); })() };
  // Walls: front = the face you see, top = its cap. They join up without a seam.
  const FACE = { wall: BR, woodwall: WOOD }; S.walls = {}; for (const k in FACE) { const q = FACE[k], f = P(16, 17); if (k === 'wall') { f.r(0, 0, 16, 17, q[0]); for (let j = 0; j < 4; j++) for (let i = -1; i < 3; i++) f.r(i * 8 + (j % 2 ? 4 : 0), j * 4, 7, 3, q[hash(i, j + 5) < .5 ? 1 : 2]); } else for (let i = 0; i < 4; i++) f.r(i * 4, 0, 4, 17, q[2]).r(i * 4, 0, 1, 17, q[3]).r(i * 4 + 3, 0, 1, 17, q[0]); f.r(0, 15, 16, 2, q[0]); S.walls[k] = { front: f.c(), top: q[2], edge: q[3], low: q[1] }; }
  S.walls.window = { ...S.walls.woodwall, front: P(16, 17).r(0, 0, 16, 17, WOOD[2]).r(0, 15, 16, 2, WOOD[0]).r(3, 2, 10, 10, INK).r(4, 3, 8, 8, '#8fd4ec').r(4, 3, 3, 3, '#d3f3ea').r(8, 3, 1, 8, WOOD[1]).r(4, 7, 8, 1, WOOD[1]).r(2, 12, 12, 2, WOOD[3]).c() };
  S.door = [0, 1].map(o => { const a = P(16, 27).r(0, 0, 16, 10, WOOD[2]).r(0, 0, 16, 1, WOOD[3]).r(0, 10, 16, 17, WOOD[1]).r(2, 11, 12, 16, INK); if (o) a.r(3, 12, 10, 15, '#3a2c38').r(2, 12, 3, 15, '#a05c3c'); else a.r(3, 12, 10, 15, '#a05c3c').r(3, 12, 10, 1, '#c97a4c').r(6, 12, 1, 15, '#7d4430').r(9, 12, 1, 15, '#7d4430').r(11, 19, 1, 2, BRASS[3]).r(3, 15, 10, 1, '#7d4430').r(3, 23, 10, 1, '#7d4430'); return a.c(); });
  for (const k in S.floors) I[k] = P(16, 16).r(2, 3, 12, 11, '#000').c(); for (const k in S.floors) { const g = I[k].getContext('2d'); g.fillStyle = INK; g.fillRect(1, 2, 14, 13); g.drawImage(S.floors[k], 0, 0, 12, 11, 2, 3, 12, 11); }
  for (const k in S.walls) { I[k] = canvas(16, 16); const g = I[k].getContext('2d'); g.fillStyle = INK; g.fillRect(1, 0, 14, 16); g.fillStyle = S.walls[k].top; g.fillRect(2, 1, 12, 3); g.drawImage(S.walls[k].front, 0, 0, 16, 17, 2, 4, 12, 11); } I.door = canvas(16, 16); I.door.getContext('2d').drawImage(S.door[0], 0, 9, 16, 18, 1, 0, 14, 16);
  S.rug = P(16, 16).r(0, 0, 16, 16, '#c9524f').r(1, 1, 14, 14, '#dc6f5e').r(3, 3, 10, 10, '#f6e3c4').r(4, 4, 8, 8, '#3f8f8c').r(6, 6, 4, 4, '#ffd98a').r(7, 7, 2, 2, '#c9524f').c();
  S.floors.rug = S.rug; I.trough = S.trough[1]; I.rug = P(16, 16).r(2, 4, 12, 9, '#dc6f5e').r(4, 6, 8, 5, '#f6e3c4').r(6, 7, 4, 3, '#3f8f8c').r(2, 13, 12, 1, '#c9524f').o().c(); for (const k in S.animals) I[k] = S.animals[k][0];
  I.egg = P(16, 16).b(8, 9, 4.2, 5.4, ['#cfae92', '#efd6b8', '#fdf0dc', '#ffffff']).o().c(); I.wool = P(16, 16).b(6, 9, 4, 4, PUFF).b(10.5, 8.5, 4, 4, PUFF).b(8, 6, 3.6, 3.2, PUFF).o().c();
  I.milk = P(16, 16).r(5, 5, 6, 9, '#f6f1ee').r(5, 5, 1, 9, '#ffffff').r(10, 5, 1, 9, '#cfd6e2').r(6, 2, 4, 3, '#a9d6d0').r(5, 8, 6, 3, '#8fd4ec').o().c(); I.cake = P(16, 16).r(2, 7, 12, 6, '#eeb469').r(2, 9, 12, 1, '#fff6e6').r(2, 5, 12, 3, '#fff6e6').p(4, 8, '#fff6e6').p(9, 8, '#fff6e6').r(4, 3, 2, 2, '#7f9cf0').r(8, 3, 2, 2, '#7f9cf0').r(11, 4, 2, 1, '#7f9cf0').r(2, 12, 12, 1, '#c98f3a').o().c();
  // Metal trim: the same picture with its bands, posts or rails in a metal's colours.
  const done = {}, hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).join(), TIN = METALS.tin.tone;
  S.trimmed = (kind, look) => done[kind + look] ||= (() => {
    const c = S[kind], tone = LOOKS[look], to = {}, from = { fence: [WOOD], seat: [WOOD], table: [WOOD], chair: [WOOD], bookcase: [WOOD], banner: [WOOD], crate: [ROCK, [WOOD[0], null, null, WOOD[3]]], stonelamp: [ROCK], lamp: [ROCK, TIN] }[kind];
    for (const l of from) l.forEach((h, i) => { if (h) to[hex(h)] = hex(tone[i]).split(','); });
    const o = canvas(c.width, c.height), g = o.getContext('2d'); g.drawImage(c, 0, 0); const D = g.getImageData(0, 0, c.width, c.height), d = D.data; for (let i = 0; i < d.length; i += 4) { const t = d[i + 3] && to[[d[i], d[i + 1], d[i + 2]].join()]; if (t) for (let j = 0; j < 3; j++) d[i + j] = t[j]; } g.putImageData(D, 0, 0); return o;
  })();
  for (const k of CRATES) I[k + 'crate'] = S.trimmed('crate', k);
  // Things for home, garden and shelf. A list of pictures plays by itself.
  S.floors.path = (() => { const a = P(16, 16).r(0, 0, 16, 16, '#a99a86'); for (const [x, y, w] of [[1, 1, 5], [8, 0, 6], [4, 5, 6], [12, 5, 4], [0, 6, 3], [1, 10, 5], [8, 10, 5], [5, 14, 6], [13, 12, 3]]) a.r(x, y, w, 3, '#c9bca6').r(x, y, w, 1, '#e2d8c4').r(x, y + 3, w, 1, '#8b7c6c'); return a.c(); })(); I.path = S.floors.path;
  S.table = P(22, 18).r(1, 3, 20, 5, WOOD[2]).r(1, 3, 20, 1, WOOD[3]).r(1, 8, 20, 2, WOOD[1]).r(2, 10, 3, 7, WOOD[1]).r(17, 10, 3, 7, WOOD[1]).r(2, 10, 1, 7, WOOD[2]).r(17, 10, 1, 7, WOOD[2]).o().c();
  S.chair = P(14, 22).r(2, 1, 10, 3, WOOD[2]).r(2, 1, 10, 1, WOOD[3]).r(2, 4, 2, 8, WOOD[1]).r(10, 4, 2, 8, WOOD[1]).r(4, 6, 6, 2, WOOD[2]).r(1, 12, 12, 3, WOOD[2]).r(1, 12, 12, 1, WOOD[3]).r(2, 15, 2, 6, WOOD[1]).r(10, 15, 2, 6, WOOD[1]).o().c();
  S.bookcase = (() => { const a = P(20, 28).r(1, 1, 18, 26, WOOD[1]).r(1, 1, 18, 2, WOOD[3]).r(1, 3, 1, 24, WOOD[2]); const C = ['#c9524f', '#3f8f8c', '#e8bb55', '#7d6bb5', '#5cab54', '#efe2c4']; for (let j = 0; j < 3; j++) { a.r(3, 4 + j * 8, 14, 6, '#3a2430'); for (let i = 0; i < 7; i++) if ((i * 3 + j) % 8 !== 5) a.r(3 + i * 2, 5 + j * 8 - (i + j) % 2 + 1 - 1, 2, 5 + (i + j) % 2, C[(i * 2 + j) % 6]).r(3 + i * 2, 6 + j * 8, 1, 1, '#fff6da'); a.r(2, 10 + j * 8, 16, 1, WOOD[2]); } return a.o().c(); })();
  S.potplant = (() => { const a = P(16, 26).r(4, 17, 8, 2, COPPER[2]).r(5, 19, 6, 6, COPPER[1]).r(5, 19, 1, 6, COPPER[2]).r(7, 11, 2, 6, WOOD[1]).b(8, 7, 6, 5.4, LEAF).b(5, 9, 3, 2.6, LEAF2).b(11, 5, 2.6, 2.4, LEAF2); return a.o().c(); })();
  S.clock = P(18, 28).r(3, 2, 12, 25, WOOD[1]).r(3, 2, 12, 1, WOOD[3]).r(3, 3, 1, 24, WOOD[2]).b(9, 9, 5, 5, ['#e6d9b8', '#fff6da', '#ffffff']).r(6, 17, 6, 7, '#3a2430').r(8, 17, 1, 4, BRASS[2]).b(8.5, 21, 1.6, 1.6, BRASS).o().c();
  S.tank = [0, 1].map(f => P(22, 22).r(2, 15, 18, 6, WOOD[1]).r(2, 15, 18, 1, WOOD[3]).r(2, 3, 18, 12, '#3f8fae').r(2, 3, 18, 2, '#aee6ee').r(3, 13, 16, 2, '#d9b778').r(4, 9, 1, 4, LEAF[2]).r(6, 10, 1, 3, LEAF[3]).r(f ? 9 : 11, f ? 8 : 7, 5, 3, '#ff9a5c').r(f ? 14 : 9, f ? 7 : 6, 2, 5, '#e8703a').p(f ? 10 : 14, f ? 9 : 8, INK).p(16, f ? 6 : 8, '#fff').r(2, 3, 1, 12, '#d6f2f4').o().c());
  S.hedge = (() => { const a = P(18, 20).b(9, 11, 8.4, 8, LEAF2).r(1, 11, 16, 8, LEAF2[1]).r(1, 17, 16, 2, LEAF2[0]); for (const [x, y] of [[4, 7], [9, 5], [13, 9], [6, 12], [11, 14], [3, 15]]) a.r(x, y, 2, 1, LEAF2[3]).p(x + 1, y + 1, LEAF2[2]); a.r(7, 9, 2, 2, '#f2a0a0').r(13, 12, 2, 2, '#f2a0a0'); return a.o().c(); })();
  S.campfire = [0, 1].map(f => { const a = P(20, 20); for (const [x, y] of [[1, 14], [5, 16], [10, 16], [15, 14]]) a.r(x, y, 4, 3, ROCK[1]).r(x, y, 4, 1, ROCK[2]); a.l(4, 14, 15, 11, WOOD[1], 2).l(4, 11, 15, 14, WOOD[2], 2).b(10, 9, 3.6, f ? 5.6 : 4.8, [FIRE[1], FIRE[2], FIRE[3]]).r(f ? 8 : 11, 1 + f, 2, 4, FIRE[1]).r(9, 9, 2, 4, '#fff6da'); return a.o().c(); });
  S.pinwheel = [0, 1, 2].map(f => { const a = P(20, 32).r(9, 10, 2, 21, WOOD[2]).r(9, 10, 1, 21, WOOD[3]), C = ['#e85b45', '#ffd166', '#3fa39c', '#f6f1ee']; for (let i = 0; i < 4; i++) { const u = i * 1.5708 + f * .5236, x = 10 + Math.cos(u) * 7, y = 9 + Math.sin(u) * 7; a.l(10, 9, Math.round(x), Math.round(y), C[i], 3).l(10, 9, Math.round(10 + Math.cos(u + .4) * 5), Math.round(9 + Math.sin(u + .4) * 5), C[i], 2); } a.r(9, 8, 2, 2, BRASS[3]); return a.o().c(); });
  S.scarecrow = P(24, 32).r(11, 12, 2, 19, WOOD[1]).r(1, 14, 22, 2, WOOD[2]).b(12, 9, 4.2, 4.2, ['#c9a45c', '#e8cd8a', '#f7e6b4']).r(6, 5, 12, 2, '#7a4a34').r(8, 1, 8, 4, '#8f5a3e').r(8, 4, 8, 1, '#e85b45').p(10, 9, INK).p(14, 9, INK).r(10, 11, 4, 1, INK).r(7, 14, 10, 9, '#4b67a3').r(7, 14, 10, 1, '#7d9bcb').r(9, 18, 3, 3, '#ffd166').r(0, 13, 3, 4, '#e8cd8a').r(21, 13, 3, 4, '#e8cd8a').r(8, 23, 2, 2, '#e8cd8a').r(14, 23, 2, 2, '#e8cd8a').o().c();
  S.birdbath = P(20, 24).r(5, 20, 10, 3, ROCK[1]).r(5, 20, 10, 1, ROCK[2]).r(8, 11, 4, 9, ROCK[1]).r(8, 11, 1, 9, ROCK[3]).b(10, 8, 8.6, 3.8, ROCK).b(10, 7, 6.6, 2.2, ['#3f8fae', '#7cc4da', '#d6f2f4']).o().c();
  for (const k of ['foreman', 'swallower', 'tidecap', 'snuffer', 'longdark']) { const c = canvas(24, 40), g = c.getContext('2d'), b = S[k][0], z = Math.min(24 / b.width, 28 / b.height); g.imageSmoothingEnabled = false; g.drawImage(P(22, 12).r(2, 3, 18, 8, ROCK[1]).r(2, 3, 18, 1, ROCK[3]).r(0, 1, 22, 3, ROCK[2]).r(0, 1, 22, 1, ROCK[3]).r(7, 6, 8, 3, BRASS[2]).r(7, 6, 8, 1, BRASS[3]).o().c(), 0, 27); const w = Math.round(b.width * z), h = Math.round(b.height * z); g.drawImage(b, 12 - (w >> 1), 30 - h, w, h); S['bust' + k] = c; I['bust' + k] = c; }
  for (const k of ['table', 'chair', 'bookcase', 'potplant', 'clock', 'tank', 'hedge', 'campfire', 'pinwheel', 'scarecrow', 'birdbath']) I[k] = [S[k]].flat()[0];
  magicArt(P, S, I, { INK, WOOD, ROCK, LOOKS });
  // Upgrade kits: the machine as it will be, with an arrow up.
  wattArt(P, S, I, { WOOD, ROCK, INK, TIERS: [LOOKS.copper, LOOKS.bronze, LOOKS.steel, LOOKS.skysteel, LOOKS.dawnmetal, LOOKS.voltsteel] });
  questArt(P, I);
  railArt(P, S, I, { WOOD, INK, TIERS: [LOOKS.copper, LOOKS.bronze, LOOKS.steel, LOOKS.skysteel, LOOKS.dawnmetal, LOOKS.voltsteel] });
  wildArt(P, S, I, { WOOD, INK });
  canArt(P, I, { WOOD, INK, LOOKS }, CANS);
  hungerArt(P, I, INK);
  larderArt(P, S, I, { INK, WOOD }); potionArt(P, I);
  feastArt(P, S, I, INK);
  reachArt(P, S, I); dollyArt(P, I);
  greenArt(P, S, I, { WOOD, BRASS }); farArt(P, S, I, { WOOD, BRASS });
  makerArt(P, S, I, { WOOD, INK, TIERS: [LOOKS.copper, LOOKS.bronze, LOOKS.steel, LOOKS.skysteel, LOOKS.dawnmetal, LOOKS.voltsteel] });
  kettleArt(P, S, { ROCK, BRASS, TIERS: [LOOKS.copper, LOOKS.bronze, LOOKS.steel, LOOKS.skysteel, LOOKS.dawnmetal, LOOKS.voltsteel] });
  trashArt(P, S, I); vaultArt(P, S, I, { INK, LOOKS });
  runeArt(P, S, I);
  wellArt(P, S, I); wonderArt(P, S, I);
  fuelArt(P, S, I, { INK, WOOD, TIERS: [LOOKS.copper, LOOKS.bronze, LOOKS.steel, LOOKS.skysteel, LOOKS.dawnmetal, LOOKS.voltsteel] });
  for (const k in KITS) { const { kind, v } = KITS[k], b = [S[kind + (v + 2)] ?? S[kind]].flat()[0], c = canvas(28, 28), g = c.getContext('2d'), z = Math.min(1, 26 / Math.max(b.width, b.height)); g.imageSmoothingEnabled = false; g.drawImage(b, 0, 28 - b.height * z, b.width * z, b.height * z); g.drawImage(P(13, 14).r(6, 2, 1, 1, '#d8ffc4').r(5, 3, 3, 1, '#a9ec86').r(4, 4, 5, 1, '#a9ec86').r(3, 5, 7, 1, '#6fc65a').r(2, 6, 9, 1, '#6fc65a').r(5, 7, 3, 5, '#6fc65a').r(5, 7, 1, 5, '#a9ec86').o().c(), 15, 0); I[k] = c; }
  S.icons = I; for (const k of R.TIER_KEYS) { const { kind, v } = R.ITEMS[k].up; Object.defineProperty(S, k, { value: S[kind + (v + 1)] ?? S[kind] }); } Ml.paint(I, S, R.MEAL_KEYS, R, canvas);
  return S;
}

// ---------- ground
const G = {
  turf: { base: '#69aa4f', lo: '#589a4c', hi: '#84c25a', rim: '#a5d96b', lip: '#3d7a45', cliff: ['#96634a', '#794a3d', '#583439', '#412a35'] },
  rock: { base: '#8f95a8', lo: '#7f859a', hi: '#a5abbb', rim: '#c5cad3', lip: '#666b82', cliff: ['#6c7189', '#555a73', '#41445c', '#323349'] },
  reef: { base: '#e2a58f', lo: '#cf8b7c', hi: '#f3c3a6', rim: '#ffe0c0', lip: '#a65f66', cliff: ['#a86470', '#874c62', '#643a55', '#462c46'] },
  frost: { base: '#d3e6ee', lo: '#bcd6e2', hi: '#eef8fb', rim: '#ffffff', lip: '#86abc4', cliff: ['#8fb4cc', '#6f94b2', '#527296', '#3a5276'] },
  ash: { base: '#5a4a50', lo: '#4c3e46', hi: '#6e5a5e', rim: '#947670', lip: '#2e242c', cliff: ['#4a3a42', '#3a2c34', '#6a3230', '#2a1e26'] },
  moss: MOSS,
  ...FAR_GROUND,
  peak: { base: '#9fb3c4', lo: '#8a9fb4', hi: '#bccdd8', rim: '#eef6f8', lip: '#5f728c', cliff: ['#6d7b95', '#56627e', '#414a66', '#2e344c'] },
  marsh: { base: '#5d8a6a', lo: '#4d7760', hi: '#76a477', rim: '#a3c98a', lip: '#345a4e', cliff: ['#5b5a4c', '#474a44', '#343b3d', '#252c33'] },
  gloom: { base: '#3d4a66', lo: '#344059', hi: '#4c5c7b', rim: '#6f83a6', lip: '#28314a', cliff: ['#333d5a', '#29314b', '#20263c', '#181c2e'] },
  sand: { base: '#eac583', lo: '#dcb171', hi: '#f6d99a', rim: '#fdeab9', lip: '#bd8a56', cliff: ['#c08a59', '#a06c4c', '#7a4f43', '#57393a'] },
};
const rgb = Object.create(null);
for (const id in LAKES) { const [lo, base, hi, rim] = LAKES[id].tint; G['~' + id] = { base, lo, hi, rim, lip: LAKES[id].bank, water: true }; }
for (const id in POND_TINTS) { const [lo, base, hi, rim] = POND_TINTS[id].tint; G['~' + id] = { base, lo, hi, rim, lip: POND_TINTS[id].bank, water: true }; }
export const lakeColor = id => col(G['~' + id].base);
export const landColor = k => col(k === 'plank' || k === 'bridge' ? '#b98350' : k === 'vine' ? '#5f8f38' : (G[k] || G.rock).base);
const col = c => rgb[c] ||= [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)];

// Repaints ground tiles x0..x1, y0..y1 into the big world picture.
export function paintGround(g, tileAt, natural, x0, y0, x1, y1, W, H, left = 0, top = 0) {
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(W - 1, x1); y1 = Math.min(H - 1, y1);
  const w = (x1 - x0 + 1) * 16, h = (y1 - y0 + 1) * 16, im = g.createImageData(w, h), ox = x0 * 16, oy = y0 * 16;
  const n = (a, b) => Math.floor(hash(a >> 1, b) * 2.6);
  const askTile = tileAt, tw = x1 - x0 + 7, tiles = new Array(tw * (y1 - y0 + 9)); tileAt = (a, b) => { const i = (b - y0 + 5) * tw + a - x0 + 3; return tiles[i] === undefined ? tiles[i] = askTile(a, b) || null : tiles[i]; };
  const kw = w + 8, kinds = new Array(kw * (h + 40)), kindAt = (px, py) => { const i = (py - oy + 34) * kw + px - ox + 4; return kinds[i] === undefined ? kinds[i] = findKind(px, py) : kinds[i]; };
  const findKind = (px, py) => {
    const tx = px >> 4, ty = py >> 4, k = tileAt(tx, ty); if (!k) return null; if (k === 'plank' || k === 'vine') return k;
    const lx = px & 15, ly = py & 15, L = !tileAt(tx - 1, ty), Rr = !tileAt(tx + 1, ty), T = !tileAt(tx, ty - 1), B = !tileAt(tx, ty + 1);
    if (L && lx < n(py, tx * 7)) return null; if (Rr && 15 - lx < n(py, tx * 7 + 3)) return null; if (T && ly < n(px, ty * 7 + 1)) return null; if (B && 15 - ly < n(px, ty * 7 + 2)) return null;
    const cx = L && lx < 6 ? 6 - lx : Rr && lx > 9 ? lx - 9 : 0, cy = T && ly < 6 ? 6 - ly : B && ly > 9 ? ly - 9 : 0; if (cx && cy && cx * cx + cy * cy > 38) return null;
    const jx = Math.floor(hash(px >> 1, py >> 1, 5) * 5) - 2, jy = Math.floor(hash(px >> 1, py >> 1, 6) * 5) - 2, k2 = tileAt((px + jx) >> 4, (py + jy) >> 4); return k2 && k2 !== 'plank' && k2 !== 'vine' ? k2 : k;
  };
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + ox, py = y + oy, k = kindAt(px, py); let c = null;
    if (k === 'plank') {
      const lx = px & 15, ly = py & 15, r = ly >> 2, tx = px >> 4, ty = py >> 4; const shade = hash(tx, ty * 4 + r, 2);
      c = (ly & 3) === 3 ? '#7d4f38' : shade < .33 ? '#b57e4d' : shade < .66 ? '#c28b56' : '#cb975f'; if ((ly & 3) === 0) c = shade < .5 ? '#d29d63' : '#dba96f'; if ((ly & 3) === 1 && (lx === 2 || lx === 13)) c = '#6b4234';
      if ((lx === 0 && !tileAt(tx - 1, ty)) || (lx === 15 && !tileAt(tx + 1, ty)) || (ly === 0 && !tileAt(tx, ty - 1))) c = INK;
    } else if (k === 'vine') {
      const lx = px & 15, ly = py & 15, tx = px >> 4, ty = py >> 4, down = tileAt(tx, ty - 1) === 'vine' || tileAt(tx, ty + 1) === 'vine', u = down ? lx - 7.5 : ly - 7.5, e = Math.sin((down ? py : px) * .4), w1 = Math.abs(u - e * 2.6 - 3), w2 = Math.abs(u + e * 2.6 + 3), w3 = Math.abs(u - Math.sin((down ? py : px) * .4 + 1.6) * 1.6), leaf = hash(px >> 2, py >> 2, 51) < .17;
      const m = Math.min(w1, w2, w3); c = m < .7 ? '#a3c658' : m < 1.6 ? '#6c9a3a' : m < 2.5 ? '#44702c' : leaf && Math.abs(u) < 7 ? '#83b545' : Math.abs(u) < 6 ? '#2c4a22' : Math.abs(u) < 7 ? INK : null; if (!c) continue;
    } else if (k) {
      const q = G[k], up = kindAt(px, py - 1), dn = kindAt(px, py + 1), le = kindAt(px - 1, py), ri = kindAt(px + 1, py), v = hash(px >> 1, py >> 1, 9), patch = hash(px >> 4, py >> 3, 11);
      if (q.water) { // still water: shade under the bank above it, foam where it meets land, and a low rim holding it in where there is only sky
        const wv = Math.sin(px * .21 + Math.sin(py * .17) * 2.1) + Math.sin(py * .62 + px * .05), up2 = kindAt(px, py - 2), out = !up || !dn || !le || !ri, rimmed = out || !up2 || !kindAt(px, py + 3) || !kindAt(px - 2, py) || !kindAt(px + 2, py), wet = o => o && G[o]?.water;
        c = wv > 1.35 ? q.hi : wv < -1.2 ? q.lo : q.base; if (hash(px >> 2, py >> 1, 31) > .985) c = q.rim;
        if (!wet(up) || !wet(up2) || !wet(kindAt(px, py - 3))) c = q.lo; else if (!wet(dn) || !wet(le) || !wet(ri)) c = q.rim;
        if (rimmed) c = out ? INK : hash(px >> 1, py >> 1, 33) < .3 ? '#ffffff' : q.lip; const v = col(c), i = (y * w + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; continue; }
      c = q.base; if (k === 'sand') { const wv = Math.sin(px * .22 + Math.sin(py * .11) * 2 + py * .75); if (wv > .8) c = q.hi; else if (wv < -.86) c = q.lo; } else { if (v < .07) c = q.lo; else if (v > .95) c = q.hi; if (patch < .16 && hash(px, py, 12) < .3) c = q.lo; }
      if (k === 'rock' && hash(px >> 3, py >> 3, 14) < .12 && ((px & 7) + (py & 7)) === 7) c = q.lip;
      if (!up) c = INK; else if (!le || !ri) c = INK; else if (!kindAt(px, py - 2)) c = q.rim; else if (!dn) c = q.lip; else if (!kindAt(px, py + 2)) c = q.lo;
      if (k === 'turf' && c === q.base) { const f = hash(px >> 3, py >> 3, 20), fx = px & 7, fy = py & 7; if (f < .13) { if ((fx === 2 && fy > 2 && fy < 6) || (fx === 4 && fy > 1 && fy < 6) || (fx === 6 && fy > 3 && fy < 6)) c = q.lip; } else if (f > .965) { if (fx === 3 && fy === 3) c = '#ffd76e'; else if (Math.abs(fx - 3) + Math.abs(fy - 3) === 1) c = '#fff7e2'; } }
    } else {
      // The underside of whatever hangs above.
      for (let d = 1; d < 27; d++) {
        const u = kindAt(px, py - d); if (!u) continue; const tx = px >> 4, ty = (py - d) >> 4;
        if (u === 'plank') { const lx = px & 15; if (d < 4) c = d === 3 ? INK : '#7d4f38'; else if (d < 9 && (lx === 3 || lx === 4 || lx === 11 || lx === 12)) c = d === 8 ? INK : '#5f3a34'; break; }
        if (u === 'vine') { if (d < 3) c = d === 2 ? INK : '#2c4a22'; else if (d < 12 && hash(px >> 1, tx, 52) < .16) c = d === 11 ? INK : '#44702c'; break; }
        if (G[u].water) { const q = G[u], run = 9 + Math.floor(hash(px >> 1, tx, 41) * 9); if (d > run) break; const z = hash(px >> 1, 0, 42); c = d < 3 ? q.lip : d === 3 ? INK : z < .3 ? q.rim : z < .6 ? q.hi : q.base; if (d > run - 4 && (px + py) & 1) c = null; break; }
        const deep = natural(tx, ty) ? 15 + Math.floor(hash(px >> 2, tx, 3) * 10) : 8 + Math.floor(hash(px >> 2, tx, 3) * 5);
        const L = !kindAt(px - 3, py - d - 2), Rr = !kindAt(px + 3, py - d - 2), lim = deep - (L || Rr ? 5 : 0); if (d > lim) break;
        const q = G[u].cliff; c = d === lim || d === 1 ? INK : q[Math.min(3, Math.floor((d + hash(px >> 1, py >> 1, 4) * 4) / deep * 4))]; if (hash(px >> 2, py >> 2, 8) < .09 && d > 3 && d < lim - 2) c = q[0]; break;
      }
    }
    if (c) { const v = col(c), i = (y * w + x) * 4; im.data[i] = v[0]; im.data[i + 1] = v[1]; im.data[i + 2] = v[2]; im.data[i + 3] = 255; }
  }
  g.putImageData(im, ox - left * 16, oy - top * 16);
}

// A tileable bank of clouds. Two of these drift at different speeds.
export function clouds(size, seed, count, cols, base) {
  const c = canvas(size, size), g = c.getContext('2d'); if (base) { g.fillStyle = base; g.fillRect(0, 0, size, size); }
  const disc = (x, y, r, f) => { g.fillStyle = f; for (const ox of [-size, 0, size]) for (const oy of [-size, 0, size]) { if (x + ox + r < 0 || x + ox - r > size || y + oy + r < 0 || y + oy - r > size) continue; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt(r * r - j * j)); g.fillRect(Math.round(x + ox - w), Math.round(y + oy + j), w * 2, 1); } } };
  const banks = []; for (let i = 0; i < count; i++) banks.push([hash(i, 1, seed) * size, hash(i, 2, seed) * size, 10 + hash(i, 3, seed) * 20]);
  for (const [i, [x, y, r]] of banks.entries()) { const puffs = []; for (let k = 0; k < 7; k++) { const t = (k - 3) / 3; puffs.push([x + t * r * 1.9, y - Math.cos(t * 1.4) * r * .55 + hash(i, k, seed + 1) * 5, Math.round(r * (.35 + .35 * Math.cos(t * 1.3)) + hash(k, i, seed) * 3)]); } cols.forEach((f, n) => { for (const [a, b, q] of puffs) if (q - n * 2 > 1) disc(a - n * .8, b - n * 2.6 + 4, q - n * 2, f); }); }
  return c;
}
