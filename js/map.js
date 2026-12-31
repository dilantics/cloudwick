// The map. It knows two things: ground the beacon's light reaches, and places Wick has walked past. The rest stays cloud.
import * as R from './rules.js'; import * as S from './sim.js'; import { landColor, lakeColor, hash, canvas } from './art.js';
const W = R.W, SKY = Math.max(...Object.values(R.ISLANDS).filter(I => !I.floor).map(I => I.cy + (I.ry || 4))) + 10 | 0;
const CLOUD = [[239, 199, 176], [248, 217, 194]], AIR = [[72, 120, 158], [80, 130, 167]];
export const known = (s, x, y) => S.lit(s, x + .5, y + .5) || !!s.seen[S.cellOf(x, y)];
// Paints one dot for each tile and says which part is worth showing.
export function chart(s) {
  const cv = canvas(W, SKY), g = cv.getContext('2d'), d = g.createImageData(W, SKY); let x0 = W, y0 = SKY, x1 = 0, y1 = 0;
  for (let y = 0; y < SKY; y++) for (let x = 0; x < W; x++) {
    const k = known(s, x, y); if (k) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const t = k && S.tileAt(s, x, y), l = k && !t && (S.poolAt(s, x, y) || S.lakeAt(s, x, y)), c = l ? lakeColor(l) : t ? landColor(t) : (k ? AIR : CLOUD)[hash(x >> 2, y >> 1, 7) < .22 ? 1 : 0], i = (y * W + x) * 4; d.data.set([c[0], c[1], c[2], 255], i);
  }
  g.putImageData(d, 0, 0); x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(W - 1, x1 + 4); y1 = Math.min(SKY - 1, y1 + 4);
  return { cv, x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}
// Coal and ores that grow on an island.
export const ores = id => Object.keys(R.ISLANDS[id].nodes).filter(k => R.NODES[k].vein && R.ITEMS[k]);
// The islands to write on the map, main ones first. One the light shows but nobody has reached yet is a question mark.
export const places = s => Object.entries(R.ISLANDS).filter(([id, I]) => !I.floor && (s.found[id] || known(s, I.cx, I.cy))).map(([id, I]) => ({ id, x: I.cx + .5, y: I.cy + .5, ores: s.found[id] ? ores(id) : [], main: !I.boss && I.kind !== 'gloom', name: s.found[id] || id === 'beacon' ? I.name.replace(/^The (.)/, (_, c) => c.toUpperCase()) : '?', known: !!s.found[id] || id === 'beacon' })).sort((a, b) => b.known - a.known || b.main - a.main);
