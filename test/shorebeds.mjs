// A bed on ground you laid beside a lake is watered by it, the same as a bed on the island's own ground.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js';
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], { W } = R, xy = k => [k % W, k / W | 0];
const grown = (x, y, edit = () => {}) => { const s = S.newWorld(4); S.join(s, 'a'); for (const k in R.ISLANDS) s.found[k] = true; s.tiles[S.key(x, y)] = 'turf'; s.beds[S.key(x, y)] = { crop: 'shellvine', t: 400, wet: 0 }; edit(s); for (let i = 0; i < 20; i++) S.tick(s, .05, []); return [400 - s.beds[S.key(x, y)].t, S.wet(s, x, y)]; };
const lakes = new Set(Object.values(S.LAKE)), seen = new Set(); let n = 0;
for (const q in S.LAKE) { const id = S.LAKE[q], [x, y] = xy(+q); if (seen.has(id)) continue;
  const at = D4.map(([a, b]) => [x + a, y + b]).find(([a, b]) => !S.MAP.land[S.key(a, b)] && !S.LAKE[S.key(a, b)]); if (!at) continue; seen.add(id); n++;
  const [near, wet] = grown(...at), [far, dry] = grown(...at, s => { s.dry = {}; for (const k in S.LAKE) s.dry[k] = 1; });
  assert(wet, id + ': beside the lake'); assert(!dry, id + ': the lake scooped out'); assert(near > far * 1.2, `${id}: ${near} against ${far}`); }
assert.equal(n, lakes.size, 'every lake');
console.log('shore beds ok', n, 'lakes');
