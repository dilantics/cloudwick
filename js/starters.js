// Two small islands close to Home, for the skills that are not mining. Each is about ten stones away, and reachable before the first repair.
// They sit straight on the big map, so no older island moves. Nothing on them opens a recipe, a tool or a place.
export const STARTERS = {
  meadow: { name: 'The Meadow', cx: 80, cy: 78, rx: 4.7, ry: 3.8, kind: 'turf', nodes: {}, late: 3 },
  // The shades here leave coal, not dust: dust makes the copper pickaxe, and stays in the Dark End.
  dusk: { name: 'The Dusk Patch', cx: 47, cy: 79, rx: 3.9, ry: 3.4, kind: 'gloom', nodes: {}, late: 3, foes: { snuff: 2 }, drop: { snuff: ['coal', 1] } },
};
// What stands on the Meadow at first: [x, y, seconds until ripe] for the wheat, the rest from the island's middle.
const BEDS = [[1, -1, 0], [2, -1, 0], [1, 0, 0], [2, 0, 0], [1, 1, 40], [2, 1, 70]];
const GRASS = [[-4, 0], [-3, -1], [-3, 1], [-2, -2], [-2, 0], [-2, 2], [-1, -3], [-1, -1], [-1, 1], [0, -2], [0, 2], [0, 3]], BUSHES = [[-3, 0], [-1, 3], [1, -3], [2, 3]];
// Where a class can use its skill first.
export const FIRST_ISLE = { farming: ['meadow', 'Build stone east to the Meadow'], fishing: ['meadow', 'Build stone east to the Meadow'], combat: ['dusk', 'Build stone south-west to the Dusk Patch'] };
export const firstIsle = (s, p) => { const F = !s.found.beacon && FIRST_ISLE[p?.main], I = F && !s.found[F[0]] && STARTERS[F[0]]; return I ? { text: F[1], at: { x: I.cx, y: I.cy }, build: 'stone' } : null; };
// Once for every world, new or old. Ground that is already in use is left alone.
export function settle(s, land, W) {
  s.starters = 1; const I = STARTERS.meadow, used = new Set(Object.values(s.machines).map(m => m.y * W + m.x)), put = (l, f) => { for (const [a, b, t] of l) { const k = (I.cy + b) * W + I.cx + a; if (land[k]?.isle === 'meadow' && !used.has(k) && !s.beds[k] && !s.floors[k] && !s.nodes[k]?.k) f(k, t); } };
  put(BEDS, (k, t) => { s.beds[k] = { crop: 'wheat', t, wet: 0 }; delete s.nodes[k]; }); put(GRASS, k => { s.nodes[k] = { k: 'tuft', hp: 1, t: 0 }; }); put(BUSHES, k => { s.nodes[k] = { k: 'bush', hp: 2, t: 0 }; });
}
// An older world may have built where these islands are now. What it placed there comes back: o is the saved world.
export function given(o, land, TILES) { const back = {}, on = k => !!STARTERS[land[k]?.isle]; for (const k in o.tiles || {}) if (on(k)) for (const i in TILES[o.tiles[k]]?.cost || {}) back[i] = (back[i] || 0) + TILES[o.tiles[k]].cost[i]; for (const k in o.nodes || {}) if (o.nodes[k]?.planted && land[k]?.isle === 'dusk') back.sapling = (back.sapling || 0) + 1; for (const k in o.beds || {}) if (o.beds[k]?.crop === 'wheat' && land[k]?.isle === 'dusk') back.seed = (back.seed || 0) + 1; return back; }
