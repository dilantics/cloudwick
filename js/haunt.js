// The rules of echoes. The host picks each place and decides when one is finished; s.echoes is saved and sent, so two players see the same scene.
// s.echoes[id] = { x, y, f, n, done }: its corner, 1 or -1 for mirrored, the night it was last checked, and whether it is at rest.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Mg from './magic.js';
const { ECHOES, PIECES } = R, NEAR = 7, WAKE = 26, near = (p, x, y, d) => Math.hypot(p.x - x - .5, p.y - y - .5) <= d;
export const at = (e, [x, y]) => [e.x + x * e.f, e.y + y];
export const awake = (s, id) => !!s.found[id] && !(ECHOES[id].after && !s.beaten[ECHOES[id].after]);
export const dark = s => S.night(s) > .5;
// The echoes to be seen right now.
export const about = s => (dark(s) ? Object.keys(ECHOES).filter(id => s.echoes?.[id]?.f && !s.echoes[id].done && awake(s, id)) : []);
export const atRest = (s, id) => !!s.echoes?.[id]?.done;
const thing = (s, x, y) => Object.values(s.machines).find(m => m.x === x && m.y === y);
export function filled(s, what, x, y) {
  if (what === 'plank') return !!S.tileAt(s, x, y); if (what === 'sapling') { const n = s.nodes[S.key(x, y)]; return !!n?.planted && n.k === 'tree'; }
  if (what === 'wick') return Object.values(s.players).some(p => !p.ride && near(p, x, y, .6)); return PIECES[what].any.includes(thing(s, x, y)?.kind);
}
const RICH = new Proxy({}, { get: () => 1e9 });
// Whether the piece could still be put there, going by the same rules as the player's own hands.
function room(s, what, x, y) {
  const rich = { ...s, inv: RICH, players: {} };
  if (what === 'plank') return !S.tileAt(s, x, y) && !S.lakeAt(s, x, y) && !S.poured(s, x, y) && S.lit(s, x, y) && x > 1 && y > 3 && x < R.W - 2 && y < R.H - 3; if (what === 'sapling') return !S.whyNotPlant(rich, x, y);
  return what === 'wick' ? open(s, x, y) : !S.whyNotMachine(rich, PIECES[what].show, x, y);
}
const open = (s, x, y) => { const n = s.nodes[S.key(x, y)]; return !!S.tileAt(s, x, y) && !(n?.k && (n.nat || n.planted || n.t <= 0)) && !s.beds[S.key(x, y)] && !thing(s, x, y) && !S.isBeacon(x, y) && !S.chestHere(s, x, y) && !S.personAt(x, y) && ![S.SHRINE_AT, S.HATCH, S.SECRET_AT].some(o => Object.values(o).some(q => q[0] === x && q[1] === y)); };
// The closest place to where it likes to be that nobody has built on. Land the player added counts, so there can always be one.
export function place(s, id) {
  const E = ECHOES[id], I = R.ISLANDS[id], far = E.far || 12, x0 = I.cx + E.off[0], y0 = I.cy + E.off[1], w = Math.max(...E.land.map(q => q[0]), ...E.want.map(q => q[0])), all = [], folk = [...Object.values(S.SPOTS), ...Object.values(S.SHRINE_AT), ...Mg.flames(s).map(o => o.at)]; let reach = null; const doors = [S.SPOTS, S.SHRINE_AT, S.HATCH, S.SECRET_AT].flatMap(o => Object.values(o)); // nothing goes up right in front of a door. And not on top of whoever or whatever is there, if there is a choice
  for (let y = y0 - far; y <= y0 + far; y++) for (let x = x0 - far; x <= x0 + far; x++) for (const f of [1, -1]) all.push([Math.hypot(x + f * w / 2 - x0, y - y0) + (f < 0 ? .01 : 0) + (folk.some(q => Math.hypot(x + f * w / 2 - q[0], y - q[1]) < 3) ? 5 : 0), x, y, f]);
  all.sort((a, b) => a[0] - b[0]); const mine = (x, y) => S.isleAt(x, y) === id || (reach ||= S.reachSet(s)).has(S.key(x, y));
  for (const [, x, y, f] of all) { const e = { x, y, f }; if (E.land.every(q => { const [a, b] = at(e, q); return S.tileAt(s, a, b) && !(S.isleAt(a, b) && S.isleAt(a, b) !== id) && open(s, a, b) && mine(a, b); }) && E.want.every(q => { const [a, b] = at(e, q); return !(S.isleAt(a, b) && S.isleAt(a, b) !== id) && !doors.some(d => Math.hypot(d[0] - a, d[1] - b) < 1.5) && room(s, q[2], a, b); })) return e; }
  return null;
}
// Once a night, a place that has been built over moves. One that is half finished stays, as long as the rest still fits.
const stands = (s, id, e) => !!e.f && ECHOES[id].want.every(q => { const [x, y] = at(e, q); return filled(s, q[2], x, y) || room(s, q[2], x, y); });
export function step(s, ev, give) {
  if (!dark(s) || s.time - (s._echo ?? -9) < .25 && s.time >= s._echo) return; s._echo = s.time; const ps = Object.entries(s.players).filter(([, p]) => !p.ride && !S.floorOf(p)), night = s.nights | 0;
  for (const id in ECHOES) {
    const E = ECHOES[id], I = R.ISLANDS[id]; let e = s.echoes?.[id]; if (e?.done || !awake(s, id) || !ps.some(([, p]) => near(p, I.cx, I.cy, WAKE))) continue;
    if (!e || e.n !== night) { if (!e || !stands(s, id, e)) e = place(s, id) || { x: 0, y: 0, f: 0 }; e.n = night; (s.echoes ||= {})[id] = e; return; } // one search at a time
    if (!e.f) continue; const [x, y] = at(e, E.end), by = ps.filter(([, p]) => near(p, x, y, NEAR)); if (!by.length || !E.want.every(q => filled(s, q[2], ...at(e, q)))) continue;
    e.done = 1; ev.push({ e: 'echo', id, x: x + .5, y: y + .5 }); for (const [pid, p] of by) for (const i in E.gift) { give(s, i, E.gift[i], p.x, p.y, ev, pid); ev.push({ e: 'gain', item: i, n: E.gift[i], x: p.x, y: p.y - .6, pid }); }
  }
}
// From a save: only what makes sense.
export function restore(s, o) { for (const id in ECHOES) { const e = o.echoes?.[id]; if (!e || ![e.x, e.y].every(Number.isInteger) || e.x < 0 || e.y < 0 || e.x >= R.W || e.y >= R.H) continue; (s.echoes ||= {})[id] = { x: e.x, y: e.y, f: e.f === 1 || e.f === -1 ? e.f : 0, n: e.n | 0, ...(e.done ? { done: 1 } : {}) }; } }
// What the book says. It never explains a scene.
export const hint = (s, id) => { const n = R.ISLANDS[id].name.replace(/^The /, 'the '), on = id === 'home' ? 'at home' : id === 'beacon' ? 'by the beacon' : /Night/.test(n) ? 'in ' + n : /Windy/.test(n) ? 'on ' + n : `at ${n}`; return atRest(s, id) ? `Seen ${on}, after dark.` : !awake(s, id) ? 'Not yet.' : s.echoes?.[id] && !s.echoes[id].f ? `Something ${on} has no open ground left to stand on.` : `Something is ${on} after dark, and it is missing a piece.`; };
