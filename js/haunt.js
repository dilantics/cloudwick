// The rules of echoes. The host picks each place and decides when one is finished; s.echoes is saved and sent, so two players see the same scene.
// s.echoes[id] = { x, y, f, n, done }: its corner, 1 or -1 for mirrored, the night it was last checked, and whether it is at rest.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Mg from './magic.js';
const { ECHOES, PIECES } = R, NEAR = 7, WAKE = 26, near = (p, x, y, d) => Math.hypot(p.x - x - .5, p.y - y - .5) <= d;
export const at = (e, [x, y]) => [e.x + x * e.f, e.y + y * (e.v || 1)]; // v: -1 when a digging scene is upside down, with its blocks on the near side
export const awake = (s, id) => !!s.found[id] && !(ECHOES[id].after && !s.beaten[ECHOES[id].after]);
export const dark = s => S.night(s) > .5;
// The echoes to be seen right now.
export const about = s => (dark(s) ? Object.keys(ECHOES).filter(id => s.echoes?.[id]?.f && !s.echoes[id].done && awake(s, id)) : []);
export const atRest = (s, id) => !!s.echoes?.[id]?.done;
const thing = (s, x, y) => Object.values(s.machines).find(m => m.x === x && m.y === y);
export function filled(s, what, x, y) {
  if (what === 'plank') return !!S.tileAt(s, x, y); if (what === 'dig') return !S.tileAt(s, x, y); if (what === 'sapling') { const n = s.nodes[S.key(x, y)]; return !!n?.planted && n.k === 'tree'; }
  if (what === 'wick') return Object.values(s.players).some(p => !p.ride && near(p, x, y, .6)); return PIECES[what].any.includes(thing(s, x, y)?.kind);
}
// The loose block at a spot, if an echo is waiting for it to be dug out right now.
export const loose = (s, x, y) => about(s).find(id => ECHOES[id].dig && s.tiles[S.key(x, y)] && ECHOES[id].want.some(q => { const [a, b] = at(s.echoes[id], q); return a === x && b === y; }));
// Whether the loose blocks can lie here: open sky or a block nobody has used, each with ground behind it, and nothing beside them that digging would cut off.
function bare(s, id, e) {
  const spots = ECHOES[id].want.map(q => at(e, q)), keys = spots.map(q => S.key(...q)), back = e.v || 1, own = (x, y) => S.isleAt(x, y) === id;
  if (!spots.every(([x, y], i) => { const k = keys[i], n = s.nodes[k]; return !(S.isleAt(x, y) || S.lakeAt(s, x, y) || S.poured(s, x, y) || S.bridgeAt(s, x, y) || !S.lit(s, x, y) || x < 2 || y < 4 || x > R.W - 3 || y > R.H - 4 || (s.tiles[k] && s.tiles[k] !== ECHOES[id].dig) || n?.k || s.beds[k] || s.floors[k] || s.wires?.[k] || s.tubes?.[k] || s.vlines?.[k] || thing(s, x, y) || !S.tileAt(s, x, y + back) || S.bridgeAt(s, x, y + back) || (S.isleAt(x, y + back) && !own(x, y + back))); })) return false;
  const had = keys.map(k => s.tiles[k]); for (const k of keys) delete s.tiles[k]; const way = S.reachSet(s); keys.forEach((k, i) => { if (had[i]) s.tiles[k] = had[i]; }); const fine = (x, y) => own(x, y) || way.has(S.key(x, y)); // the way things are without the blocks
  return spots.every(([x, y]) => fine(x, y + back) && [[x - 1, y], [x + 1, y], [x, y - back]].every(([a, b]) => keys.includes(S.key(a, b)) || fine(a, b) || (!S.tileAt(s, a, b) && !S.poured(s, a, b))));
}
// Sets out the loose blocks that are not there. A new night always starts with all of them.
function lay(s, id, e, ev) { const E = ECHOES[id]; if (!E.dig || !e.f) return; e.dug = 1; for (const q of E.want) { const [x, y] = at(e, q), k = S.key(x, y); if (s.tiles[k]) continue; s.tiles[k] = E.dig; delete s.nodes[k]; ev.push({ e: 'tile', x, y, kind: E.dig, run: 1 }); } }
const RICH = new Proxy({}, { get: () => 1e9 });
// Whether the piece could still be put there, going by the same rules as the player's own hands.
function room(s, what, x, y) {
  const rich = { ...s, inv: RICH, players: {} };
  if (what === 'plank') return !S.tileAt(s, x, y) && !S.lakeAt(s, x, y) && !S.poured(s, x, y) && S.lit(s, x, y) && x > 1 && y > 3 && x < R.W - 2 && y < R.H - 3; if (what === 'sapling') return !S.whyNotPlant(rich, x, y);
  return what === 'wick' ? open(s, x, y) : !S.whyNotMachine(rich, PIECES[what].show, x, y);
}
const open = (s, x, y) => { const n = s.nodes[S.key(x, y)]; return !!S.tileAt(s, x, y) && !(n?.k && (n.nat || n.planted || n.t <= 0)) && !s.beds[S.key(x, y)] && !thing(s, x, y) && !S.isBeacon(x, y) && !S.chestHere(s, x, y) && !S.personAt(x, y) && !S.secretHere(s, x, y) && !S.isHatch(s, x, y) && !Object.values(S.SHRINE_AT).some(q => q[0] === x && q[1] === y); };
// The closest place to where it likes to be that nobody has built on. Land the player added counts, so there can always be one.
export function place(s, id) {
  const E = ECHOES[id], I = R.ISLANDS[id], far = E.far || 12, x0 = I.cx + E.off[0], y0 = I.cy + E.off[1], w = Math.max(...E.land.map(q => q[0]), ...E.want.map(q => q[0])), all = [], folk = [...Object.values(S.SPOTS), ...Object.values(S.SHRINE_AT), ...Mg.flames(s).map(o => o.at)]; let reach = null; const doors = [...[S.SPOTS, S.SHRINE_AT, S.HATCH, S.SECRET_AT].flatMap(o => Object.values(o)), ...(s.deep ? [S.DEEP] : [])]; // nothing goes up right in front of a door. And not on top of whoever or whatever is there, if there is a choice
  for (let y = y0 - far; y <= y0 + far; y++) for (let x = x0 - far; x <= x0 + far; x++) for (const f of [1, -1]) for (const v of E.dig ? [1, -1] : [1]) all.push([Math.hypot(x + f * w / 2 - x0, y - y0) + (f < 0 ? .01 : 0) + (folk.some(q => Math.hypot(x + f * w / 2 - q[0], y - q[1]) < 3) ? 5 : 0), x, y, f, v]);
  all.sort((a, b) => a[0] - b[0]); const mine = (x, y) => S.isleAt(x, y) === id || (reach ||= S.reachSet(s)).has(S.key(x, y));
  for (const [, x, y, f, v] of all) { const e = v < 0 ? { x, y, f, v } : { x, y, f }; if ((!E.dig || bare(s, id, e)) && E.land.every(q => { const [a, b] = at(e, q); return S.tileAt(s, a, b) && !(S.isleAt(a, b) && S.isleAt(a, b) !== id) && open(s, a, b) && mine(a, b); }) && E.want.every(q => { const [a, b] = at(e, q); return !(S.isleAt(a, b) && S.isleAt(a, b) !== id) && !doors.some(d => Math.hypot(d[0] - a, d[1] - b) < 1.5) && (q[2] === 'dig' || room(s, q[2], a, b)); })) return e; }
  return null;
}
// Once a night, a place that has been built over moves. One that is half finished stays, as long as the rest still fits.
const stands = (s, id, e) => !!e.f && (ECHOES[id].dig ? bare(s, id, e) : ECHOES[id].want.every(q => { const [x, y] = at(e, q); return filled(s, q[2], x, y) || room(s, q[2], x, y); }));
export function step(s, ev, give) {
  if (!dark(s) || s.time - (s._echo ?? -9) < .25 && s.time >= s._echo) return; s._echo = s.time; const ps = Object.entries(s.players).filter(([, p]) => !p.ride && !S.floorOf(p)), night = s.nights | 0;
  for (const id in ECHOES) {
    const E = ECHOES[id], I = R.ISLANDS[id]; let e = s.echoes?.[id]; if (e?.done || !awake(s, id) || !ps.some(([, p]) => near(p, I.cx, I.cy, WAKE))) continue;
    if (!e || e.n !== night) { if (!e || !stands(s, id, e)) e = place(s, id) || { x: 0, y: 0, f: 0 }; e.n = night; (s.echoes ||= {})[id] = e; lay(s, id, e, ev); return; } // one search at a time
    if (!e.f) continue; const [x, y] = at(e, E.end), by = ps.filter(([, p]) => near(p, x, y, NEAR)); if (!by.length || !E.want.every(q => filled(s, q[2], ...at(e, q)))) continue;
    e.done = 1; ev.push({ e: 'echo', id, x: x + .5, y: y + .5 }); for (const [pid, p] of by) for (const i in E.gift) { give(s, i, E.gift[i], p.x, p.y, ev, pid); ev.push({ e: 'gain', item: i, n: E.gift[i], x: p.x, y: p.y - .6, pid }); }
  }
}
// From a save: only what makes sense.
export function restore(s, o) { for (const id in ECHOES) { const e = o.echoes?.[id]; if (!e || ![e.x, e.y].every(Number.isInteger) || e.x < 0 || e.y < 0 || e.x >= R.W || e.y >= R.H || (ECHOES[id].dig && !e.done && !e.dug)) continue; (s.echoes ||= {})[id] = { x: e.x, y: e.y, f: e.f === 1 || e.f === -1 ? e.f : 0, n: e.n | 0, ...(e.done ? { done: 1 } : {}), ...(e.dug ? { dug: 1 } : {}), ...(e.v === -1 && ECHOES[id].dig ? { v: -1 } : {}) }; } }
// What to put in the outline, by the piece that is missing.
const NEEDS = { sapling: 'It needs a sapling planted', plank: 'It needs three planks laid', light: 'It needs a lamp', chair: 'It needs a chair', flag: 'It needs a banner', flowers: 'It needs a flower pot', fire: 'It needs a campfire', wall: 'It needs three walls', wick: 'It needs you to stand' };
export const needs = id => `${NEEDS[ECHOES[id].want[0][2]] || 'It is missing a piece'} where the outline is.`;
// What the book says. It tells what is missing, but never explains a scene.
// The one that teaches something says plainly what to do. touch: whether the last press was a finger.
export const howDig = touch => (touch ? 'Hold your finger on a marked block until it breaks.' : 'Hold the left mouse button on a marked block until it breaks.');
export const hint = (s, id, touch) => { const n = R.ISLANDS[id].name.replace(/^The /, 'the '), on = id === 'home' ? 'at home' : id === 'beacon' ? 'by the beacon' : /Night/.test(n) ? 'in ' + n : /Windy/.test(n) ? 'on ' + n : `at ${n}`; return atRest(s, id) ? `Seen ${on}, after dark.` : !awake(s, id) ? 'Not yet.' : s.echoes?.[id] && !s.echoes[id].f ? `Something ${on} has no open ground left to stand on.` : ECHOES[id].dig ? `After dark, a faint wick ${on} digs at the edge. Dig out its three blocks. ${howDig(touch)}` : `Something is ${on} after dark. ${needs(id)}`; };
