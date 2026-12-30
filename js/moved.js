// Worlds saved before the islands moved apart (rev 5 and older) used the small sheet as their map.
// Everything on or near an island travels with it. Bridges that crossed the old, narrow gaps are laid again, longer, so
// anywhere you could walk to before you can still walk to now.
import * as R from './rules.js'; import * as S from './sim.js';
const OW = R.DRAWN.W, NEAR = 3, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], old = S.MAP.drawn, sides = (x, y) => D4.map(([a, b]) => [x + a, y + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < OW && b < R.H);
const isleNear = (x, y) => { let best = null, bd = NEAR + 1; for (let b = -NEAR; b <= NEAR; b++) for (let a = -NEAR; a <= NEAR; a++) { const d = Math.abs(a) + Math.abs(b), t = x + a >= 0 && x + a < OW && y + b >= 0 && old[(y + b) * OW + x + a]; if (t && d < bd) { bd = d; best = t.isle; } } return best; };

export function moved(o) {
  o = { ...o, inv: { ...o.inv }, spare: { ...o.spare } }; const land = S.MAP.land, where = {}, tiles = {}, back = {};
  // Tiles first: which island does each one belong to now, if any?
  for (const k of Object.keys(old)) if (old[k]) where[k] = S.MAP.to(+k, old[k].isle);
  for (const k in o.tiles || {}) { if (!R.TILES[o.tiles[k]] || old[k]) continue; const x = k % OW, y = k / OW | 0, id = isleNear(x, y), n = id && S.MAP.to(+k, id); if (n && !land[n] && !tiles[n]) { tiles[n] = o.tiles[k]; where[k] = n; } else back[k] = 1; }
  const put = k => where[k], pos = (x, y) => { const k = Math.floor(y) * OW + Math.floor(x), n = put(k); return n == null ? null : [n % R.W + x - Math.floor(x), Math.floor(n / R.W) + y - Math.floor(y)]; };
  const keys = l => Object.fromEntries(Object.entries(l || {}).flatMap(([k, v]) => put(k) == null ? [] : [[put(k), v]])), nodes = keys(o.nodes), beds = keys(o.beds), machines = {};
  for (const id in o.machines || {}) { const m = o.machines[id], at = m && pos(+m.x, +m.y); if (at) { machines[id] = { ...m, x: at[0], y: at[1] }; continue; }
    if (!R.MACHINES[m?.kind]) continue; for (const l of [m.store, m.box]) for (const i in l || {}) if (R.ITEMS[i]) o.inv[i] = (+o.inv[i] || 0) + (+l[i] || 0); if (R.ITEMS[m.kind]) { o.inv[m.kind] = (+o.inv[m.kind] || 0) + 1; if (m.v > 0) (o.spare[m.kind] = [...(o.spare[m.kind] || [])]).push(m.v); } }
  // Where could you walk before? Lay those crossings again between the same islands, from home outward.
  const has = (x, y) => old[y * OW + x] || R.TILES[o.tiles?.[y * OW + x]], seen = new Set(), first = [Math.floor(R.SPAWN.x) - R.MOVE.home[0], Math.floor(R.SPAWN.y) - R.MOVE.home[1]], q = [first], isles = new Set(); seen.add(first[1] * OW + first[0]);
  while (q.length) { const [x, y] = q.pop(), t = old[y * OW + x]; if (t) isles.add(t.isle); for (const [a, b] of sides(x, y)) if (has(a, b) && !seen.has(b * OW + a)) { seen.add(b * OW + a); q.push([a, b]); } }
  const at = (x, y) => land[y * R.W + x] || tiles[y * R.W + x], joined = () => { const go = [[Math.floor(R.SPAWN.x), Math.floor(R.SPAWN.y)]], got = new Set([go[0][1] * R.W + go[0][0]]), found = new Set(); while (go.length) { const [x, y] = go.pop(), t = land[y * R.W + x]; if (t) found.add(t.isle); for (const [a, b] of D4) { const k = (y + b) * R.W + x + a; if (x + a > 0 && y + b > 0 && x + a < R.W && at(x + a, y + b) && !got.has(k)) { got.add(k); go.push([x + a, y + b]); } } } return { got, found }; };
  for (let turn = 0; turn < 40; turn++) {
    const { got, found } = joined(), want = [...isles].filter(i => !found.has(i)); if (!want.length) break;
    // The nearest island still cut off, by the shortest way over open sky.
    const from = new Map([...got].map(k => [k, -1])), line = [...got]; let end = null;
    for (let i = 0; i < line.length && end == null; i++) { const k = line[i], x = k % R.W, y = k / R.W | 0; for (const [a, b] of D4) { const u = x + a, v = y + b, n = v * R.W + u; if (u < 2 || v < 4 || u > R.W - 3 || v > 270 || from.has(n)) continue; const t = land[n]; if (t && !want.includes(t.isle)) continue; from.set(n, k); if (t) { end = n; break; } line.push(n); } }
    if (end == null) break; for (let k = from.get(end); k !== -1; k = from.get(k)) if (!land[k]) tiles[k] ||= 'rock';
  }
  for (const k in back) { const c = R.TILES[o.tiles[k]].cost; for (const i in c) o.inv[i] = (+o.inv[i] || 0) + c[i]; } // what the old bridges were made of comes back
  const folk = l => l && Object.fromEntries(Object.entries(l).map(([id, p]) => { const n = p && pos(+p.x, +p.y); return [id, { ...p, x: n ? n[0] : R.SPAWN.x, y: n ? n[1] : R.SPAWN.y }]; }));
  return { ...o, tiles, nodes, beds, machines, players: folk(o.players), guests: folk(o.guests) };
}
