import * as Pp from './pipepick.js';
import * as Vt from './vault.js'; import * as Vn from './vaultnet.js';
import * as Lk from './locks.js'; import * as Mc from './moonchest.js'; import * as Wo from './wonders.js'; import * as Rn from './runes.js';
import * as Tr from './trash.js';
import { WATERED_PACE } from './growth.js';
import * as We from './wellspring.js';
// The whole game world as plain data plus rules. Nothing here touches the screen,
// sound or storage. Every change comes in through act(), so a second player's
// actions can arrive over a network later and go through exactly the same door.
import * as Ke from './kettle.js';
import * as Po from './potions.js'; import * as R from './rules.js'; import * as V from './moves.js'; import * as Mg from './magic.js'; import * as Cr from './crowns.js'; import * as G from './grid.js'; export { nets, stoker, windAt, sunUp, gives as sourceGives, holds, treesBy, whyNotWire, lineAt, endsOf, plugged, wiresBy, lampsBy, laidAs, shocks, heats, heatOf } from './grid.js'; import * as T from './pipes.js'; import * as Tp from './taps.js'; export { tapOn } from './taps.js'; export { lines, lineOf, linesOf, wholeLine, sidesOf, whyNotPipe, outlets } from './pipes.js'; import * as K from './kinds.js'; import * as Echo from './haunt.js'; import * as Rail from './rails.js';
import * as Wc from './watering.js'; export { thirsty, source as waterFor, pick as canOf, water as canLeft } from './watering.js';
import * as Mk from './makers.js'; import { settle, firstIsle, STARTERS } from './starters.js';
import * as Gd from './ground.js'; export { whyStays, isOwn, hole } from './ground.js';
import * as Br from './bridges.js'; export { bridgeAt, laidAt, covered, buried } from './bridges.js';
import * as Pl from './pools.js'; export { poured, stranded as tideStuck, dried, poolAt, sizeOf as poolSize, waterAt, whyNotPour, lively, near as waterBy } from './pools.js';
import * as Wild from './forage.js'; export { wilds, marked as markedFinds, findText } from './forage.js';
import * as Gulp from './gulp.js';
import * as Fb from './fishbook.js';
import * as Hu from './hunger.js'; import * as Te from './teach.js';
import * as Pk from './packs.js';
import * as Dl from './dolly.js'; export { loadOf, canSet as dollySpot } from './dolly.js';
import * as Re from './reach.js'; export { lenders, reachOf, stations as lendsTo, next as nextReach } from './reach.js';
import * as Ti from './tiers.js'; import { JOIN } from './autos.js';
import * as Fe from './feasts.js';
import * as La from './larder.js'; import * as Fu from './fuels.js';
import * as Tw from './towers.js'; export { towers, towersMax } from './towers.js';
import * as As from './away.js'; import * as Gr from './green.js'; import * as Far from './places.js'; import * as Ac from './acts.js'; import { halo } from './halo.js'; export * from './farways.js';
import { solved } from './puzzles.js'; import * as Lode from './lode.js';
const { W, H, TILES, NODES, MACHINES, RECIPES, TOOLS, ISLANDS, ISLETS, BEACON, SPAWN, HOME } = R;

export const key = (x, y) => y * W + x;
const D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];

const stairsOf = id => ({ down: [ISLANDS[id].cx, ISLANDS[id].cy - 4], up: [ISLANDS[id].cx, ISLANDS[id].cy + 4] });
function rng(seed) { let a = seed; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rand(s) { const r = rng(s.seed); const v = r(); s.seed = (s.seed + 0x9E3779B9) | 0; return v; }

// ---------- the fixed map (same for every world, so saves only store changes)
export const MAP = (() => {
  const W = R.DRAWN.W, ISLANDS = R.DRAWN.isles, ISLETS = R.DRAWN.islets, key = (x, y) => y * W + x; // shapes are drawn on the small sheet, then moved
  const land = new Array(W * H).fill(null), nodes = {}; let r = rng(77);
  const blob = (id, c, rx, ry, kind) => {
    const a = r() * 6, b = r() * 6;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = (x - c.cx) / rx, dy = (y - c.cy) / ry, t = Math.atan2(dy, dx);
      if (Math.hypot(dx, dy) < 1 + .1 * Math.sin(t * 3 + a) + .07 * Math.sin(t * 5 + b)) land[key(x, y)] = { kind, isle: id };
    }
  };
  const early = Object.keys(ISLANDS).filter(id => !ISLANDS[id].late), late = Object.keys(ISLANDS).filter(id => ISLANDS[id].late === true), dark = Object.keys(ISLANDS).filter(id => ISLANDS[id].late === 2);
  for (const id of early) { const i = ISLANDS[id]; if (i.rects) for (const [x, y, w, h] of i.rects) for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) land[key(x + a, y + b)] = { kind: i.kind, isle: id }; else blob(id, i, i.rx, i.ry, i.kind); }
  for (const i of ISLETS) blob(i.id, i, 1.9, 1.6, i.kind);
  // Trim stray single tiles off the shoreline.
  const trim = () => {for (let n = 0; n < 2; n++) land.forEach((t, k) => { if (t && D4.filter(([a, b]) => land[k + a + b * W]).length < 2) land[k] = null; }); };
  trim();
  const scatter = id => {
    const spots = [];
    land.forEach((t, k) => {
      if (t?.isle !== id) return;
      const x = k % W, y = k / W | 0;
      spots.push([r(), k, x, y]);
    });
    spots.sort((p, q) => p[0] - q[0]);
    const taken = [];
    for (const kind in ISLANDS[id].nodes) for (let n = ISLANDS[id].nodes[kind]; n > 0; n--) {
      let i = spots.findIndex(s => taken.every(t => Math.max(Math.abs(t[2] - s[2]), Math.abs(t[3] - s[3])) > 1));
      if (i < 0) i = spots.findIndex(s => taken.every(t => Math.abs(t[2] - s[2]) + Math.abs(t[3] - s[3]) > 1));
      if (i < 0) break;
      const s = spots.splice(i, 1)[0]; taken.push(s); nodes[s[1]] = kind;
    }
  };
  for (const id of early) scatter(id);
  r = rng(78); for (const id of late) blob(id, ISLANDS[id], ISLANDS[id].rx, ISLANDS[id].ry, ISLANDS[id].kind); trim(); for (const id of late) scatter(id);
  for (const id of dark) { r = rng(90 + dark.indexOf(id)); const I = ISLANDS[id]; for (let y = 0; y < H; y++) for (let x = 0; x < W - 1; x++) { const a = Math.atan2(y - I.cy, x - I.cx); if (!land[key(x, y)] && (I.rects ? I.rects.some(([rx, ry, w, h]) => x >= rx && y >= ry && x < rx + w && y < ry + h) : Math.hypot((x - I.cx) / I.rx, (y - I.cy) / I.ry) < 1 + .08 * Math.sin(a * 5))) land[key(x, y)] = { kind: I.kind, isle: id }; } scatter(id); }
  const big = { land: new Array(R.W * H).fill(null), nodes: {} }, to = (k, id) => (Math.floor(k / W) + R.MOVE[id][1]) * R.W + k % W + R.MOVE[id][0];
  land.forEach((t, k) => { if (!t) return; const n = to(k, t.isle); if (big.land[n]) throw Error('islands overlap at ' + t.isle); big.land[n] = t; if (nodes[k]) big.nodes[n] = nodes[k]; });
  for (const c of R.CHESTS) delete big.nodes[c.cy * R.W + c.cx];
  for (const id in ISLANDS) if (ISLANDS[id].floor) for (const [x, y] of Object.values(stairsOf(id))) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) delete big.nodes[(y + b) * R.W + x + a];
  for (const id in STARTERS) { const I = ISLANDS[id], a = rng(id.length * 31)() * 6; for (let y = Math.floor(I.cy - I.ry - 1); y <= I.cy + I.ry + 1; y++) for (let x = Math.floor(I.cx - I.rx - 1); x <= I.cx + I.rx + 1; x++) { const u = (x - I.cx) / I.rx, v = (y - I.cy) / I.ry, k = y * R.W + x; if (Math.hypot(u, v) >= 1 + .08 * Math.sin(Math.atan2(v, u) * 3 + a)) continue; if (big.land[k]) throw Error('islands overlap at ' + id); big.land[k] = { kind: I.kind, isle: id }; } }
  // Far places are drawn straight onto the big map.
  Object.entries(R.ISLANDS).filter(([, I]) => I.late === 4).forEach(([id, I], n) => { const r = rng(300 + id.length * 17 + I.cx), a = r() * 6, l = []; for (let y = I.cy - 14; y <= I.cy + 14; y++) for (let x = I.cx - 22; x <= I.cx + 22; x++) { const u = (x - I.cx) / I.rx, v = (y - I.cy) / I.ry; if (I.cut ? !I.cut.some(([p, q, w, h]) => x >= I.cx + p && y >= I.cy + q && x < I.cx + p + w && y < I.cy + q + h) : Math.hypot(u, v) >= 1 + .08 * Math.sin(Math.atan2(v, u) * 4 + a)) continue; const k = y * R.W + x; if (big.land[k]) throw Error('islands overlap at ' + id); big.land[k] = { kind: I.kind, isle: id }; l.push([r(), x, y]); }
    for (const [kind, x, y] of I.spots || []) big.nodes[(I.cy + y) * R.W + I.cx + x] = kind; l.sort((p, q) => p[0] - q[0]); const taken = (I.spots || []).map(([, x, y]) => [I.cx + x, I.cy + y]); for (const kind in I.nodes) for (let i = I.nodes[kind]; i > 0; i--) { const o = l.find(([, x, y]) => !(I.bare && Math.abs(x - I.cx) <= I.bare[0] && Math.abs(y - I.cy) <= I.bare[1]) && taken.every(t => Math.max(Math.abs(t[0] - x), Math.abs(t[1] - y)) > 1)); if (!o) break; taken.push([o[1], o[2]]); big.nodes[o[2] * R.W + o[1]] = kind; } });
  for (const id in R.ISLANDS) if (R.ISLANDS[id].lode) for (const [x, y, w, h] of R.ISLANDS[id].rects) for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) big.land[b * R.W + a] = { kind: 'gloom', isle: id };
  return { ...big, drawn: land, to };
})();
// Lakes lie against the side of an island, where there was only sky. To every rule but fishing, water is still open air: you
// can build a jetty across it, and whatever a world had already built there simply stays.
export const LAKE = {}, SHORE = {};
Object.entries(R.LAKES).forEach(([id, L], n) => { const isle = L.isle || id, I = ISLANDS[isle], cx = I.cx + L.at[0], cy = I.cy + L.at[1];
  for (let y = cy - 5; y <= cy + 5; y++) for (let x = cx - 6; x <= cx + 6; x++) { const u = Math.atan2(y - cy, x - cx); if (!MAP.land[key(x, y)] && Math.hypot((x - cx) / L.r[0], (y - cy) / L.r[1]) < 1 + .1 * Math.sin(u * 3 + n * 2)) LAKE[key(x, y)] = id; }
  // The crabs' walk: the longest way along open ground beside the water.
  const wet = (x, y) => { for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) if (Math.abs(a) + Math.abs(b) < 3 && LAKE[key(x + a, y + b)] === id) return true; return false; }, free = new Map();
  for (let y = cy - 7; y <= cy + 7; y++) for (let x = cx - 8; x <= cx + 8; x++) if (MAP.land[key(x, y)]?.isle === isle && !MAP.nodes[key(x, y)] && wet(x, y)) free.set(key(x, y), [x, y]);
  let best = [], left = 6000; const walk = (l, seen) => { if (l.length > best.length) best = [...l]; if (left-- < 0 || l.length > 9) return; const [x, y] = l.at(-1); for (const [a, b] of [...D4, [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const q = free.get(key(x + a, y + b)); if (q && !seen.has(q)) { l.push(q); seen.add(q); walk(l, seen); seen.delete(q); l.pop(); } } };
  for (const q of free.values()) { if (best.length > 9) break; left = 600; walk([q], new Set([q])); } SHORE[id] = best; });
// Lake water within reach of each bit of ground: garden beds there count as watered.
const SOAK = {}; for (const q in LAKE) { const x = q % W, y = q / W | 0; for (let b = -R.WET; b <= R.WET; b++) for (let a = -R.WET; a <= R.WET; a++) if (Math.hypot(a, b) <= R.WET) (SOAK[key(x + a, y + b)] ||= []).push([x, y]); }
export const lakeAt = (s, x, y) => (LAKE[key(x, y)] && !s.dry?.[key(x, y)] && !groundAt(s, x, y) ? LAKE[key(x, y)] : null);
// The water under a float: a region, and whether it is that region's lake.
export function watersAt(s, x, y) { if (s.pools?.[key(Math.floor(x), Math.floor(y))]) return { region: Pl.regionAt(Math.floor(x), Math.floor(y)), lake: false, pool: true }; const l = lakeAt(s, Math.floor(x), Math.floor(y)); if (l) return { region: l, lake: true }; let b = null, d = 1e9; for (const i of [...Object.entries(ISLANDS), ...ISLETS.map(q => [q.id, q])]) { const q = Math.hypot(i[1].cx + .5 - x, i[1].cy + .5 - y); if (q < d) { d = q; b = i; } } return { region: R.NEAR[b[0]] || (b[1].lode ? 'quarry' : b[1].floor ? b[1].mine : b[0]), lake: false }; }
// Crabs go up and down the shore by the clock, so nothing about them needs saving but when one was caught.
export function crabs(s) { const o = []; for (const id in SHORE) { const l = SHORE[id], n = l.length; if (n < 2) continue; for (let i = 0; i < R.CRAB.each; i++) { const k = id + i; if (s.crabs?.[k] > s.time) continue; const v = s.time / R.CRAB.pace + i * (n - 1) + n * 3, at = q => { const m = q % (2 * n - 2); return l[m < n ? m : 2 * n - 2 - m]; }, a = at(Math.floor(v)), b = at(Math.floor(v) + 1), f = v % 1, u = Math.max(0, (f - R.CRAB.rest) / (1 - R.CRAB.rest)); o.push({ id: k, region: id, x: a[0] + .5 + (b[0] - a[0]) * u, y: a[1] + .5 + (b[1] - a[1]) * u, walk: u > 0 }); } } return s.dry || s.dug ? o.filter(c => !Gd.hole(s, key(Math.floor(c.x), Math.floor(c.y))) && (!s.dry || Pl.lakeNear(s, Math.floor(c.x), Math.floor(c.y), 2))) : o; }

export function newWorld(seed = Date.now() | 0) {
  const s = {
    v: R.VERSION, seed, time: 0, inv: {}, tiles: {}, floors: {}, nodes: {}, machines: {}, nextId: 1,
    stage: 0, tool: 0, pack: 0, gifts: { start: true }, people: {}, boons: {}, shrines: {}, calm: {}, mines: {}, secrets: {}, seen: {}, tempers: { own: {}, tool: null, sword: null }, found: { home: true }, players: {}, drift: null, driftIn: 14, drops: [], beds: {}, foes: [], foeT: {}, locks: {}, beaten: {}, tries: {}, kills: 0, noPearl: 0, sword: 0, wear: {},
    stats: { placed: 0, gathered: 0, wonAt: 0, sunAt: 0 }, hunger: 2, fresh: true, planted: 0, made: false, clings: 0, cans: 1,
  };
  for (const i in R.ITEMS) s.inv[i] = 0; s.inv.bread = Hu.LOAVES; // friends get as many of their own when they join, in coop.js
  for (const k in MAP.nodes) s.nodes[k] = { k: MAP.nodes[k], hp: NODES[MAP.nodes[k]].hp, t: 0, nat: 1 };
  s.deep = 1; delete s.nodes[key(...DEEP)];
  s.nodes[key(...HOME.tree)] = { k: 'tree', hp: NODES.tree.hp, t: 0, planted: 1, big: 1 };
  for (const [i, c] of HOME.wild.entries()) s.nodes[key(...c)] = { k: null, hp: 0, t: 40 + i * 25 };
  settle(s, MAP.land, W);
  // The stone generator is there from the start. Without an iron bucket nobody can move it.
  for (const [kind, [x, y]] of [['lava', HOME.lava], ['ice', HOME.spring]]) { const id = s.nextId++; s.machines[id] = { id, kind, x, y, store: {}, cd: 0, ...(kind === 'ice' ? { left: 0 } : {}) }; }
  generators(s);
  return s;
}
export function join(s, id) { s.players[id] ||= { x: SPAWN.x, y: SPAWN.y, dx: 0, dy: 0, cd: 0, face: 1, target: null, mine: null, swing: 0, skills: Object.fromEntries(Object.keys(R.SKILLS).map(k => [k, 0])), lv: R.MOST, curve: R.SLOW, known: {}, hp: R.HEARTS, safe: 0, heal: 0, fed: 0, ride: null, foe: null, hits: 0, line: null, dash: 0, dashIn: 0, ...(s.fresh ? { sated: Hu.EXTRA } : {}) }; Hu.start(s.players[id]); return s.players[id]; }

// ---------- questions about the world
export const tileAt = (s, x, y) => s.bridges?.[key(x, y)] ? 'bridge' : s.pools?.[key(x, y)] ? null : groundAt(s, x, y); // water you poured is open air, like a lake
export const groundAt = (s, x, y) => x < 0 || y < 0 || x >= W || y >= H ? null : (landAt(s, key(x, y)) || s.tiles[key(x, y)] || null);
export const blockAt = (s, k) => Br.laidAt(s, k) || landAt(s, k); // what can be taken up here, whoever put it there
const landAt = (s, k) => { const l = MAP.land[k]; return l && !s.dug?.[k] && !(ISLANDS[l.isle]?.late === 4 && Far.gone(s, k, l.isle)) ? l.kind : null; }; // some ground comes and goes
export const isleAt = (x, y) => MAP.land[key(x, y)]?.isle;
export const sealed = (s, k) => { const L = R.LOCKS[k]; return !!L && (s.locks[k] || 0) < L.n; };
export const cooks = m => m?.kind === 'furnace' || m?.kind === 'pot' || m?.kind === 'compressor';
export const helped = (s, id) => s.people[id]?.step >= R.PEOPLE[id].asks.length;
export const blessed = (s, id) => s.shrines[id] >= R.ROOMS;
// A finished shrine can keep one dark place calm, for as long as its switch is on.
export const calm = (s, isle) => Object.keys(R.SHRINES).some(id => R.SHRINES[id].calms === isle && s.calm[id] && blessed(s, id));
export const dining = (s, p, k) => p?.until > s.time && (p.meal === k || Fe.counts(p.meal, k) || (p.meal === 'lunch' && [p.ma, p.mb].some(i => R.TASTES[i]?.as === k))); // which dish is still working
// ---------- whose bag. The world's own bag (s.inv and the rest of PACK) belongs to whoever hosts. A visiting friend carries theirs in p.own.
// as() puts a friend's bag in the world's place while something is done in their name, so everything else can go on using s.inv.
export const PACK = ['inv', 'bag', 'wear', 'kit', 'coatOff'];
export const bagOf = (s, p) => p?.own || s;
export const newPack = s => { const inv = {}; for (const i in R.ITEMS) inv[i] = 0; return { inv, bag: [], wear: {}, kit: { tool: Math.max(0, s.tool - 1), sword: Math.max(0, s.sword - 1) } }; }; // starts with the best pickaxe and blade the world knows
export function as(s, id, fn) {
  const o = s.players[id]?.own; if (!o || s.inv === o.inv) return fn(); const was = {}; for (const k of PACK) { was[k] = s[k]; s[k] = o[k]; }
  try { return fn(); } finally { for (const k of PACK) { o[k] = s[k]; if (was[k] === undefined) delete s[k]; else s[k] = was[k]; } }
}
const sharing = s => Object.values(s.players).filter(p => p.own ? p.own.inv === s.inv : !Object.values(s.players).some(q => q.own && q.own.inv === s.inv)); // the players whose things are in s.inv right now
const everyones = (s, i) => total(s, i) + Pk.inPacks(s, i, true) + Object.values(s.players).reduce((n, p) => n + (p.own && p.own.inv !== s.inv ? p.own.inv[i] || 0 : 0), 0);
// Things there is only one of, that the world needs to go on. They stay behind when a friend leaves.
export const ONE = i => /^(nap\w+|dawnkey)$/.test(i) || Object.hasOwn(R.TEMPERS, i) || Object.values(R.BOSSES).some(B => B.piece === i);
export function handBack(s, p) { if (p?.own) for (const i in p.own.inv) if (p.own.inv[i] > 0 && ONE(i)) { s.inv[i] = (s.inv[i] || 0) + p.own.inv[i]; p.own.inv[i] = 0; } }
// What a player has on. New things go on by themselves; '' means taken off.
export const wears = (s, p, slot) => { const c = p?.['w' + slot], b = bagOf(s, p), inv = b.inv; if (c === '' || (c == null && slot === 'coat' && b.coatOff)) return null; if (c && inv[c] > 0) return c; let best = null; for (const i in R.ARMOR) if (R.ARMOR[i].slot === slot && inv[i] > 0) best = i; return best; };
const wornBy = s => { const o = new Set(); for (const p of sharing(s)) for (const slot of R.WORN_IN) { const i = wears(s, p, slot); if (i && !(s.inv[i] > 1)) o.add(i); } return o; }; // a spare of what is worn sits in the bag
export const wearing = s => Object.values(s.players).some(p => wears(s, p, 'coat'));
// Whether a set's power is live. The Last ember lets a cap and a coat from two sets both count.
export const powers = (s, p) => { const a = R.ARMOR[wears(s, p, 'cap')]?.set, b = R.ARMOR[wears(s, p, 'coat')]?.set; return a && a === b ? [a] : wears(s, p, 'keep') === 'lastember' ? [a, b].filter(Boolean) : []; };
const has = (s, p, k) => powers(s, p).includes(k), keeps = (s, p, k) => wears(s, p, 'keep') === k;
// The Swallower's tooth: out of sight after standing still a while.
export const unseen = (s, p) => p.since != null && s.time - p.since > R.KEEPSAKES.tooth.secs && keeps(s, p, 'tooth');
export const setOf = (s, p) => { const a = R.ARMOR[wears(s, p, 'cap')]?.set; return a && a === R.ARMOR[wears(s, p, 'coat')]?.set ? a : null; };
export const heartsOf = (s, p) => (dining(s, p, 'salad') ? 1 : 0) + (dining(s, p, 'hearts') ? R.HEARTY : 0) + R.HEARTS + (wears(s, p, 'coat') ? R.COAT : 0) + (wears(s, p, 'cap') ? R.CAP : 0) + Object.keys(R.BOSSES).filter(k => s.beaten[k]).length;
export const personAt = (x, y) => Object.keys(SPOTS).find(id => SPOTS[id][0] === x && SPOTS[id][1] === y);
// How far along the thing they ask for is: [now, wanted] for each part.
export function askOf(s, id) {
  const P = R.PEOPLE[id], q = s.people[id] || { step: 0, n: 0 }, A = P.asks[q.step]; if (!A) return null; let parts;
  if (A.bring) parts = Object.entries(A.bring).map(([i, n]) => [s.inv[i], n, i]); else if (A.do) parts = [[q.n, A.do[1]]];
  else { const [k, n, r] = A.near, [x, y] = SPOTS[id], by = (a, b) => Math.hypot(a - x, b - y) <= r; parts = [[TILES[k] ? Object.keys(s.tiles).filter(t => s.tiles[t] === k && by(t % W, t / W | 0)).length : Object.values(s.machines).filter(m => m.kind === k && by(m.x, m.y)).length, n]]; }
  return { A, parts, ready: parts.every(([a, b]) => a >= b), step: q.step, of: P.asks.length };
}
// Counting only starts once they have asked, which is when Wick first talks to them.
function count(s, what) { Mg.beat(s, what); for (const id in s.people) { const q = s.people[id], A = R.PEOPLE[id].asks[q.step]; if (A?.do?.[0] === what && q.n < A.do[1]) q.n++; } }
// Shrines give shelter, so nothing interrupts a puzzle: no creatures, no gusts.
const sheltered = (x, y) => Object.values(SHRINE_AT).some(q => Math.hypot(q[0] + .5 - x, q[1] + .5 - y) < 3.2);
const safeAt = (s, x, y) => sheltered(x, y) || Object.values(s.machines).some(m => Rn.is(m) && Math.hypot(m.x + .5 - x, m.y + .5 - y) < Rn.CALM) || Object.values(s.machines).some(m => MACHINES[m.kind].safe && Math.hypot(m.x + .5 - x, m.y + .5 - y) < safeOf(s, m.kind));
// The lasting help a creature gave before rewards became things to use. Only worlds that had earned it still have it.
export const boon = (s, id) => !!s.boons?.[id];
export const safeOf = (s, kind) => MACHINES[kind].safe + (boon(s, 'taper') ? 1.5 : 0);
export const inReach = (s, p, x, y) => Math.hypot(p.x - x - .5, p.y - y - .5) <= R.REACH + (s.gifts.reach ? 1.3 : 0) + (left(s, 'tool', p) ? TOOLS[held(s, p, 'tool')].reach || 0 : 0);
// How many of a part the upgrades of the machine you stand by still lack. Those can be made right there, without a workbench.
export function shortAt(s, p, id, i) {
  const m = s.machines[id]; if (!m || m.box || Math.hypot(p.x - m.x - .5, p.y - m.y - .5) > 9) return 0; let n = Mk.pairOf(s, m) ? JOIN[i] || 0 : 0;
  for (let v = (m.v | 0) + 1, P; P = Ti.plan(s, m, v, p); v++) n = Math.max(n, P.cost[i] || 0); return Math.max(0, n - have(s, i, p));
}
export const atBench = (s, p) => Mg.benched(s, p) || Object.values(s.machines).some(m => m.kind === 'bench' && Math.hypot(p.x - m.x - .5, p.y - m.y - .5) < 3);
export const lightOf = s => R.LIGHT[s.stage];
// Tool wear. gearOf gives the tool in hand; left is how many uses it has before it needs mending.
// s.tool and s.sword are the best you ever made. What you carry are items, and each player holds one of them.
export const bestOf = (s, k, p) => { const inv = bagOf(s, p).inv; let n = k === 'sling' ? R.SLINGS.length - 1 : s[k]; while (n > 0 && !(inv[k + n] > 0)) n--; return n; };
// A blade with a share keeps up with the best one ever made. edge: what the blade in hand does now; cuts: the hardest creature the bag has a blade for.
export const edge = (s, p) => { const n = held(s, p, 'sword'), G = R.grown(R.SWORDS[n], s.sword) || R.SWORDS[n]; return { B: G, tier: G.share ? G.tier : n }; }, cuts = (s, p) => { const n = bestOf(s, 'sword', p); return R.SWORDS[n].share ? Math.max(n, s.sword) : n; };
export const held = (s, p, k) => { const inv = bagOf(s, p).inv; if (k === 'sling') return p?.aim > 0 && inv[k + p.aim] > 0 ? p.aim : 0; const n = p?.[k === 'tool' ? 'pick' : 'blade']; return n > 0 && inv[k + n] > 0 ? n : bestOf(s, k, p); };
const idOf = (s, k, p) => { if (k !== 'tool' && k !== 'sword' && k !== 'sling') return k; const n = held(s, p, k); return n ? k + n : null; };
export const gearOf = (s, k, p) => { const id = idOf(s, k, p), I = R.ITEMS[id]; return !id || !(bagOf(s, p).inv[id] > 0) ? null : I?.gear ? (I.gear === 'tool' ? TOOLS : I.gear === 'sling' ? R.SLINGS : R.SWORDS)[I.n] : R.GEAR[id]; };
export const left = (s, k, p) => { const g = gearOf(s, k, p); return g ? Math.min(g.uses, bagOf(s, p).wear[idOf(s, k, p)] ?? g.uses) : 0; };
export const worn = (s, k, p) => !!gearOf(s, k, p) && left(s, k, p) <= 0;
function wearOut(s, k, ev, pid) { if (Mg.spared(s, pid)) return; if (dining(s, s.players[pid], 'whole') || (s.players[pid] && dining(s, s.players[pid], 'sturdy') && rand(s) < .5)) return; k = idOf(s, k, s.players[pid]); const g = gearOf(s, k); if (!g) return; const n = left(s, k); if (n <= 0) return; s.wear[k] = n - 1; if (n - 1 === Math.floor(g.uses / 10) || n === 1) ev.push({ e: 'worn', kind: k, gone: n === 1, pid }); }
// What the map remembers: squares of 4 by 4 tiles that someone has been near.
const CELL = 4, ACROSS = Math.ceil(W / CELL), VIEW = 9;
export const cellOf = (x, y) => Math.floor(y / CELL) * ACROSS + Math.floor(x / CELL);
export function look(s, x, y, r = VIEW) { for (let b = Math.floor((y - r) / CELL); b <= (y + r) / CELL; b++) for (let a = Math.floor((x - r) / CELL); a <= (x + r) / CELL; a++) if (a >= 0 && b >= 0 && a < ACROSS && Math.hypot((a + .5) * CELL - x, (b + .5) * CELL - y) <= r) s.seen[b * ACROSS + a] = 1; }
export const lit = (s, x, y) => Math.hypot(x - BEACON.x, y - BEACON.y) <= lightOf(s) || Tw.towerLit(s, x, y);
// ---------- the bag. s.inv counts what you carry; s.bag remembers which slot each kind sits in.
export const roomIn = s => (R.PACKS[s.pack] || R.PACKS[0]).slots;
export const kinds = s => { let n = 0; for (const i in s.inv) if (s.inv[i] > 0) n++; return n - wornBy(s).size; };
// Everything piles up without end, meals too. Only a new kind of thing needs a free square.
export const fits = (s, i, n) => canCarry(s, i) ? n : 0;
export const canCarry = (s, i) => (s.inv[i] > 0 && !(R.ARMOR[i] && wornBy(s).has(i))) || kinds(s) < roomIn(s) || (!!R.ARMOR[i] && sharing(s).some(p => p['w' + R.ARMOR[i].slot] !== '' && !wears(s, p, R.ARMOR[i].slot)));
const full = (s, p, pid, ev, waits) => { if (p && s.time < (p._told || 0)) return; if (p) p._told = s.time + 6; ev.push({ e: 'full', pid, ...waits }); };
// Into the bag, or onto the ground beside you when there is no slot for it.
function give(s, item, n, x, y, ev, pid) { if (!(n > 0)) return true; if (s.players[pid]?.own && s.players[pid].own.inv !== s.inv) return as(s, pid, () => give(s, item, n, x, y, ev, pid)); const c = fits(s, item, n); if (c) s.inv[item] = (s.inv[item] || 0) + c; if (c === n) return true; drop(s, item, n - c, x, y); full(s, s.players[pid], pid, ev); return false; }
// Keeps slots and counts in step, and hands over any pickaxe or blade that was made but never given.
export function tidy(s) {
  const kit = s.kit ||= { tool: 0, sword: 0 }, b = s.bag ||= []; while (b.length < roomIn(s)) b.push(null);
  for (const k of ['tool', 'sword']) { while (kit[k] < s[k]) { const was = b.indexOf(k + kit[k]++); while (k === 'sword' && R.SWORDS[kit[k]].side && kit[k] < s[k]) kit[k]++; const p = sharing(s)[0], id = k + kit[k]; if (canCarry(s, id) || !p) { s.inv[id] = 1; if (was >= 0 && was < R.HOT) b[was] = id; } else drop(s, id, 1, p.x, p.y); } while (kit[k] > s[k]) s.inv[k + kit[k]--] = 0; } // a new one takes the old one's place in the hotbar
  const got = wornBy(s); for (let n = 0; n < b.length; n++) { if (!(s.inv[b[n]] > 0) || got.has(b[n])) b[n] = null; else got.add(b[n]); }
  const best = i => R.ITEMS[i].gear && (R.ITEMS[i].gear === 'sling' || R.ITEMS[i].n === s[R.ITEMS[i].gear]), rank = i => best(i) ? 0 : R.PLACE[i] ? 1 : 2, more = []; for (const i in s.inv) if (s.inv[i] > 0 && !got.has(i) && R.ITEMS[i]) more.push(i); if (more.length > 1) more.sort((a, b) => rank(a) - rank(b));
  for (const i of more) { let n = rank(i) < 2 ? b.indexOf(null) : b.indexOf(null, R.HOT); if (n < 0) n = b.indexOf(null); if (n < 0) break; if (n >= R.HOT && best(i)) { let h = R.HOT - 1; while (h >= 0 && (R.ITEMS[b[h]]?.gear || R.PLACE[b[h]]?.[0] === 'eat')) h--; if (h >= 0) { b[n] = b[h]; n = h; } } b[n] = i; } // a new tool never hides behind a full hotbar: the last block there moves back
}
export function tidyAll(s) { tidy(s); for (const id in s.players) if (s.players[id].own) as(s, id, () => tidy(s)); }
// A world from when bags had no end: whatever does not fit goes into chests at home. Old tools first, then raw materials.
export function unload(s) {
  tidy(s); if (kinds(s) <= roomIn(s)) return; const old = i => R.ITEMS[i].gear && R.ITEMS[i].n < s[R.ITEMS[i].gear], on = wornBy(s), rank = i => old(i) ? 0 : R.ITEMS[i].gear ? 9 : R.PLACE[i] ? 5 : 2, out = Object.keys(s.inv).filter(i => s.inv[i] > 0 && !on.has(i)).sort((a, b) => rank(a) - rank(b)).slice(0, kinds(s) - 20), had = s.inv.crate; s.inv.crate = 1;
  for (let r = 1; r < 14 && out.length; r++) for (let y = -r; y <= r && out.length; y++) for (let x = -r; x <= r && out.length; x++) { const a = HOME.chest[0] + x, b = HOME.chest[1] + y; if (Math.max(Math.abs(x), Math.abs(y)) !== r || !reachable(s).has(key(a, b)) || whyNotMachine(s, 'crate', a, b)) continue; const id = s.nextId++, box = {}; for (const i of out.splice(0, R.SLOTS)) if (i !== 'crate') { box[i] = s.inv[i]; s.inv[i] = 0; } delete s.nodes[key(a, b)]; s.machines[id] = { id, kind: 'crate', x: a, y: b, store: {}, cd: 0, box }; }
  s.inv.crate = had || 0; s._reach = null; s.bag = null; tidy(s);
}
// Each tier of a machine used to share a square. Where a bag has too few squares for them now, they lie at its owner's feet.
export function shed(s) {
  for (const id in s.players) as(s, id, () => { const p = s.players[id]; while (kinds(s) > roomIn(s)) { const i = R.TIER_KEYS.find(i => s.inv[i] > 0); if (!i) break; s.drops.push({ item: i, n: s.inv[i], x: p.x, y: p.y, age: 0, by: id }); s.inv[i] = 0; } }); tidyAll(s);
}
// Storage chests close enough to put things away in. Paying reaches into the ones that lend (reach.js).
export const cratesBy = (s, p) => p ? Object.values(s.machines).filter(m => m.box && !m.dolly && Math.hypot(m.x + .5 - p.x, m.y + .5 - p.y) <= Math.max(R.CRATE_NEAR, Re.putFrom(m))) : [];
// What a tap on Put away would move, and into which chest: the nearest one that has some.
export const toPutAway = (s, p, only) => { const l = only ? [only] : cratesBy(s, p).sort((a, b) => Math.hypot(a.x + .5 - p.x, a.y + .5 - p.y) - Math.hypot(b.x + .5 - p.x, b.y + .5 - p.y)), hot = new Set((s.bag || []).slice(0, R.HOT)), on = wornBy(s); return l.length ? Object.keys(s.inv).filter(i => s.inv[i] > 0 && !hot.has(i) && !on.has(i) && (!R.SINGLE(i) || l.some(m => Lk.has(m, i)))).map(i => [i, Lk.home(l, i)]).filter(x => x[1]) : []; };
export const have = (s, i, p) => Re.lenders(s, p).reduce((a, m) => a + (m.box[i] || 0), s.inv[i] || 0);
// Every storage chest, and of Moon chests that share one box only the first. Add chests up with this, never with s.machines.
export const boxes = s => Mc.once(Object.values(s.machines).filter(m => m.box));
export const total = (s, i) => boxes(s).reduce((a, m) => a + (m.box?.[i] || 0), s.inv[i] || 0) + Pk.inPacks(s, i) + Vn.apart(s, i); // a dropped backpack is still yours
export const canPay = (s, cost, p) => Object.keys(cost).every(i => have(s, i, p) >= cost[i]);
function pay(s, cost, p, m = 1) { for (const i in cost) { let n = cost[i] * m; const a = Math.min(n, s.inv[i]); s.inv[i] -= a; n -= a; for (const c of n > 0 ? Re.lenders(s, p) : []) { const b = Math.min(n, c.box[i] || 0); if (b) { Lk.take(c, i, b); n -= b; } } } }
export const bare = (s, x, y) => { if (TILES[tileAt(s, x, y)]?.grows && !s.floors[key(x, y)]) s.nodes[key(x, y)] = { k: null, hp: 0, t: R.SPROUT }; }; // ground that something stood on
const machineAt = (s, x, y) => s._still ? s._still.at.get(key(x, y)) : Object.values(s.machines).find(m => m.x === x && m.y === y);
// A chest found while exploring. chestAt is where one was made; chestHere is one still waiting, because an opened chest is gone and its tile is free.
export const chestHere = (s, x, y) => [...R.CHESTS, ...ISLETS].some(c => !s.gifts[c.id] && c.cx === x && c.cy === y);
export const chestAt = (x, y) => R.CHESTS.some(c => c.cx === x && c.cy === y) || ISLETS.some(i => i.cx === x && i.cy === y);
// Where each of them stands: the free spot nearest to where they like to be. It never depends on what you built.
const spotFor = (isle, off, far = [], open = false) => { const I = ISLANDS[isle], x0 = I.cx + off[0], y0 = I.cy + off[1]; let best = null; for (let y = y0 - 6; y <= y0 + 6; y++) for (let x = x0 - 6; x <= x0 + 6; x++) { const d = Math.hypot(x - x0, y - y0); if (isleAt(x, y) === isle && !MAP.nodes[key(x, y)] && !chestAt(x, y) && D4.every(([a, b]) => isleAt(x + a, y + b) === isle) && !far.some(f => Math.hypot(f[0] - x, f[1] - y) < 2.5) && !(open && [[1, 0], [-1, 0], [0, 1], [1, 1], [-1, 1]].some(([a, b]) => MAP.nodes[key(x + a, y + b)])) && (!best || d < best[2])) best = [x, y, d]; } return best.slice(0, 2); };
export const SPOTS = Object.fromEntries(Object.entries(R.PEOPLE).map(([id, P]) => [id, spotFor(P.isle, P.off)]));
export const SHRINE_AT = Object.fromEntries(Object.entries(R.SHRINES).map(([id, H]) => [id, spotFor(id, H.off, Object.values(SPOTS))]));
export const HATCH = Object.fromEntries(Object.entries(R.MINES).map(([id, M]) => [id, spotFor(M.isle, M.off, [...Object.values(SPOTS), ...Object.values(SHRINE_AT)], true)]));
// The way into the Quarry's mine in newer worlds (s.deep): at the back on the right, where a rock lies in older ones.
export const DEEP = [ISLANDS.quarry.cx + 4, ISLANDS.quarry.cy - 1];
// Hidden places. The two in the cliffs sit just below the edge, so they can always be reached from above.
export const SECRET_AT = {}; for (const [id, C] of Object.entries(R.SECRETS)) SECRET_AT[id] = C.under ? [ISLANDS[id].cx + C.off[0], ISLANDS[id].cy + C.off[1]] : spotFor(id, C.off, [SPOTS, SHRINE_AT, HATCH, SECRET_AT].flatMap(o => Object.values(o)));
export function secretOpen(s, id) { const N = R.SECRETS[id].need, [x, y] = SECRET_AT[id]; return N.tool ? s.tool >= N.tool : N.sword ? s.sword >= N.sword : N.beat ? !!s.beaten[N.beat] : N.won ? s.stage >= R.WON : Object.values(s.machines).some(m => m.kind === N.near && Math.hypot(m.x - x, m.y - y) <= R.NEAR_WAY); }
// SECRET_AT is where one was made; secretHere is one still waiting, because an opened one is gone and its tile is free.
export const secretHere = (s, x, y) => Object.keys(SECRET_AT).some(id => !s.secrets?.[id] && SECRET_AT[id][0] === x && SECRET_AT[id][1] === y);
export const secretBy = (s, p) => p.ride ? null : Object.keys(SECRET_AT).find(id => !s.secrets[id] && s.found[id] && Math.hypot(SECRET_AT[id][0] + .5 - p.x, SECRET_AT[id][1] + .5 - p.y) < 1.9) || null;
// Lamps: what helping, puzzling and exploring add up to.
export const lampsOf = s => ({ people: Object.keys(R.PEOPLE).filter(id => helped(s, id)).length, shrines: Object.keys(R.SHRINES).filter(id => blessed(s, id)).length, mines: Object.keys(R.MINES).filter(m => mineOf(s, m).done >= R.FLOORS).length });
export const lamps = s => { const L = lampsOf(s); return L.people + L.shrines + L.mines; };
export const LAMPS_ALL = Object.keys(R.PEOPLE).length + Object.keys(R.SHRINES).length + Object.keys(R.MINES).length;
// How many more lamps this boss wants before it wakes. One that is already half beaten asks for nothing.
export const dim = (s, kind) => s.beaten[kind] || (kind === 'longdark' && s.part > 0) ? 0 : Math.max(0, (R.LAMPS[kind] || 0) - lamps(s));
// The next lamp to light: the closest to the beacon that can be finished on ground already reached.
function nextLamp(s, kind) {
  if (!dim(s, kind)) return null; const all = [...Object.keys(R.PEOPLE).filter(id => s.found[R.PEOPLE[id].isle] && !helped(s, id)).map(id => [SPOTS[id], 'Help ' + R.PEOPLE[id].name]), ...Object.keys(R.SHRINES).filter(id => s.found[id] && !blessed(s, id)).map(id => [SHRINE_AT[id], 'Finish ' + R.SHRINES[id].name.replace('The', 'the')]), ...Object.keys(R.MINES).filter(m => s.found[R.MINES[m].isle] && hatchOpen(s, m) && mineOf(s, m).done < R.FLOORS).map(m => [hatchAt(s, m), 'Clear ' + R.MINES[m].name.replace('The', 'the')])].sort((a, b) => Math.hypot(a[0][0] - BEACON.x, a[0][1] - BEACON.y) - Math.hypot(b[0][0] - BEACON.x, b[0][1] - BEACON.y))[0];
  return all ? { text: `${all[1]} to light a lamp: ${lamps(s)} of ${R.LAMPS[kind]}`, lamp: true, at: { x: all[0][0], y: all[0][1] } } : null;
}
// ---------- mines
export const floorOf = p => { const I = ISLANDS[isleAt(Math.floor(p.x), Math.floor(p.y))]; return I?.floor ? I : null; };
export const hatchAt = (s, m) => m === 'lode' ? Lode.mouth(s).map(Math.floor) : m === 'quarry' && s.deep ? DEEP : HATCH[m]; // the way out of a mine
export const isHatch = (s, x, y) => Object.keys(HATCH).some(m => { const q = hatchAt(s, m); return q[0] === x && q[1] === y; });
export const mineOf = (s, m) => s.mines[m] || { done: 0, n: 0 };
export const hatchOpen = (s, m) => { const o = R.MINES[m].opens; return !(s.tool < o.tool) && !(s.sword < o.blade) && !(o.lock && sealed(s, o.lock)); };
export const STAIRS = Object.fromEntries(Object.keys(ISLANDS).filter(id => ISLANDS[id].floor).map(id => [id, stairsOf(id)]));
// Which creatures live on a floor right now: the plated one stands alone until it falls.
const packOf = (s, id) => { const I = ISLANDS[id]; return STARTERS[id] && Object.values(s.machines).some(m => isleAt(m.x, m.y) === id) ? {} : I.floor === R.FLOORS && mineOf(s, I.mine).done < R.FLOORS ? { [I.mine + '_elite']: 1 } : calm(s, id) ? { [Object.keys(I.foes)[0]]: 1 } : I.foes; };
function dig(s, m, done, ev, pid) { const M = s.mines[m]; if (M.done >= done) return; M.done = done; const I = ISLANDS[R.floorId(m, done)]; ev.push({ e: 'floor', m, n: done, x: I.cx + .5, y: done < R.FLOORS ? I.cy - 4 : I.cy, pid }); if (done === R.FLOORS) { const k = R.MINES[m].mark; s.inv[k] = 1; ev.push({ e: 'gain', item: k, n: 1, x: I.cx + .5, y: I.cy, pid }); } }
function delved(s, o, ev, pid) { const I = ISLANDS[o.isle], M = I?.floor && (s.mines[I.mine] ||= { done: 0, n: 0 }); if (!M) return; const crop = I.floor === 1 && Object.keys(R.CROPS).find(k => R.CROPS[k].mine === I.mine); if (crop && (M.done < 1 ? M.n + 1 >= R.FLOOR[1].beat : rand(s) < .3)) drop(s, crop, M.done < 1 ? 2 : 1, o.x, o.y); if (I.floor === 1 && M.done < 1) { M.n++; ev.push({ e: 'delve', n: M.n, of: R.FLOOR[1].beat, m: I.mine, pid }); if (M.n >= R.FLOOR[1].beat) { M.n = 0; dig(s, I.mine, 1, ev, pid); } } if (R.FOES[o.kind].elite) dig(s, I.mine, R.FLOORS, ev, pid); }
// An attack that lands beside the cracked wall breaks a piece off it.
function landed(s, f, x, y, ev) { const I = ISLANDS[f.isle], M = I.floor === 2 && (s.mines[I.mine] ||= { done: 0, n: 0 }); if (!M || M.done >= 2 || R.FOES[f.kind].base !== R.MINES[I.mine].foes[1]) return; const [a, b] = STAIRS[f.isle].down; if (Math.hypot(a + .5 - x, b + .5 - y) > R.FLOOR[2].near) return; M.n++; ev.push({ e: 'crack', x: a + .5, y: b + .5 }, { e: 'delve', wall: true, n: M.n, of: R.FLOOR[2].wall, m: I.mine }); if (M.n >= R.FLOOR[2].wall) { M.n = 0; dig(s, I.mine, 2, ev); } }
const temper = (s, on) => !worn(s, on) && s.tempers[on];
const shrineAt = (s, x, y) => [...Object.values(SHRINE_AT), ...Object.keys(HATCH).map(m => hatchAt(s, m))].some(q => q[0] === x && q[1] === y) || secretHere(s, x, y);
export const isBeacon = (x, y) => x === BEACON.x && y === BEACON.y;
// How many repairs are done by the time a boss is due: its piece goes into the next one.
export const dueAt = boss => { const r = R.nextFor(boss); return r ? R.REPAIRS.indexOf(r) : R.REPAIRS.length; };
// Which of the beacon's seven lights burn.
export const glows = s => R.GLOWS.map((_, n) => n < R.WON ? s.stage > n : !!s.beaten.darksun || s.stats.sunAt > 0);
// A boss you beat teaches you its machine. Worlds from before that count the repair its piece went into.
export const taught = (s, boss) => !boss || !!s.beaten[boss] || s.stage > dueAt(boss);
export const statOf = m => { const V = MACHINES[m.kind].v; return V ? V[m.v | 0] || V[0] : MACHINES[m.kind]; };
// The strongest power that reaches an electric machine, and where it comes from. volts is a step in R.VOLTS.
export const powerOf = (s, m) => G.powerOf(s, m);
export const mixes = (m, r) => (m.v | 0) >= (r.pot | 0); // is this foundry or furnace good enough
export const upgradeOf = m => R.UPGRADES[m.kind]?.[m.v | 0];
export const nameOf = m => m.v ? R.UPGRADES[m.kind][m.v - 1].name : MACHINES[m.kind].name;
export const unlocked = (s, d) => !d.off && (!d.magic || (d.magic === 'any' ? Rn.anyMagic(s) : !!s.magic?.awake?.[d.magic])) && Wild.known(s, d) && La.known(s, d) && Fe.known(s, d) && taught(s, d.plans) && !(s.stage < d.stage) && (!d.needs || s.found[d.needs]) && (!d.needsTool || s.tool >= d.needsTool) && (!d.mine || mineOf(s, d.mine).done >= 1) && !(d.lock && sealed(s, d.lock));

// Every tile you could walk to from the beacon.
function reachable(s, without = -1) {
  const start = key(Math.floor(SPAWN.x), Math.floor(SPAWN.y)), seen = new Set([start]), q = [start];
  while (q.length) {
    const k = q.pop(), x = k % W, y = k / W | 0;
    for (const [a, b] of D4) { const n = key(x + a, y + b); if (n !== without && !seen.has(n) && tileAt(s, x + a, y + b)) { seen.add(n); q.push(n); } }
  }
  return seen;
}
function solidNear(s, x, y, without = -1) {
  const n = R.PLANK_REACH;
  for (let b = -n; b <= n; b++) for (let a = -n + Math.abs(b); a <= n - Math.abs(b); a++) {
    const t = groundAt(s, x + a, y + b);
    if (t && TILES[t].solid && key(x + a, y + b) !== without) return true;
  }
  return false;
}
const leans = (s, k) => { for (const o in s.tiles) if (!TILES[s.tiles[o]].solid && !TILES[s.tiles[o]].hang && +o !== k && !solidNear(s, o % W, o / W | 0, k)) return true; return false; };
const BRIDGE = { reachable, canPay, leans, missing: (s, c) => missing(s, c), dark: (s, x, y) => lit(s, x, y) ? null : Tw.whyDark(s, x, y) };
// Returns null when allowed, or the reason why not.
export function whyNotTile(s, kind, x, y, reach) {
  if (kind === 'bridge') return Br.whyNot(s, x, y, reach, BRIDGE);
  if (x < 1 || y < 3 || x >= W - 1 || y >= H - 2) return 'Too far out';
  if (Pl.poured(s, x, y)) return 'Scoop up the water with a bucket first';
  if (tileAt(s, x, y)) return 'There is land here already'; if (lakeAt(s, x, y)) return Br.KEEP; { const w = Far.noGround(s, x, y); if (w) return w; }
  const refill = Gd.hole(s, key(x, y)); if (!refill && !lit(s, x, y)) return Tw.whyDark(s, x, y);
  reach ||= reachable(s);
  if (!D4.some(([a, b]) => (refill || reach.has(key(x + a, y + b))) && tileAt(s, x + a, y + b))) return 'Build from the edge of your land';
  if (!TILES[kind].solid && !TILES[kind].hang && !solidNear(s, x, y)) return 'Planks sag here. Add solid ground first';
  if (!canPay(s, TILES[kind].cost)) return 'Not enough ' + missing(s, TILES[kind].cost);
  return null;
}
export function whyNotMachine(s, kind, x, y, cost = MACHINES[kind].cost, v = 0) {
  if (ISLANDS[isleAt(x, y)]?.floor) return 'There is no room down here';
  const t = tileAt(s, x, y), M = MACHINES[kind];
  if (!t) return 'Needs land to stand on'; { const w = Far.noBuild(s, x, y); if (w) return w; }
  if (t === 'bridge') return 'A bridge is too light for this'; if (!TILES[t].solid) return 'Planks are too weak for this'; { const w = Mk.whyNot(s, kind, x, y, v); if (w) return w; } { const w = G.whyNot(s, kind, x, y); if (w) return w; }
  if (ISLANDS[isleAt(x, y)]?.boss) return 'Nothing will stay standing here';
  if (M.travel && !(s._reach ||= reachable(s)).has(key(x, y))) return 'Build a way there on foot first';
  if (isBeacon(x, y) || machineAt(s, x, y) || personAt(x, y) || shrineAt(s, x, y)) return 'Something is already here'; if (!M.flat && Rail.railAt(s, x, y)) return 'That would block the rails';
  if (chestHere(s, x, y)) return 'Something is already here';
  const n = s.nodes[key(x, y)]; if (kind !== 'tap' && ((n?.k && (n.t <= 0 || n.nat || n.planted)) || s.beds[key(x, y)])) return 'Something grows here';
  if (kind === 'lighttower') { const w = Tw.whyNotTower(s); if (w) return w; }
  if (M.max && Object.values(s.machines).filter(m => m.kind === kind).length >= M.max) return 'You already have one';
  if (M.wall && Object.values(s.players).some(q => Math.abs(q.x - x - .5) < .75 && Math.abs(q.y - y - .5) < .75)) return 'Someone is standing here';
  if (!canPay(s, cost)) return 'Not enough ' + missing(s, cost);
  return null;
}
export function whyNotFloor(s, kind, x, y) {
  if (ISLANDS[isleAt(x, y)]?.floor || ISLANDS[isleAt(x, y)]?.boss) return 'Not here'; if (!tileAt(s, x, y)) return 'Floors need land under them'; { const w = Far.noBuild(s, x, y); if (w) return w; }
  if (isBeacon(x, y) || chestHere(s, x, y) || personAt(x, y) || shrineAt(s, x, y)) return 'Something is already here'; if (R.RAILS.kinds[kind]) { const m = machineAt(s, x, y); if (m && !MACHINES[m.kind].flat) return 'A cart could not get past this'; } const n = s.nodes[key(x, y)];
  if ((n?.k && (n.t <= 0 || n.nat || n.planted || n.gen)) || n?.nat || s.beds[key(x, y)]) return 'Something grows here'; if (s.floors[key(x, y)] === kind) return 'It is here already';
  return canPay(s, R.COVERS[kind].cost) ? null : 'Not enough ' + missing(s, R.COVERS[kind].cost);
}
// The room around a tile, or null: land shut in on every side by walls, with at least one door.
export function roomAt(s, x, y) {
  const at = new Map(Object.values(s.machines).map(m => [key(m.x, m.y), m])), shut = k => { const m = at.get(k); return m && (MACHINES[m.kind].wall || m.kind === 'door'); }; if (!tileAt(s, x, y) || shut(key(x, y))) return null;
  const seen = new Set([key(x, y)]), q = [[x, y]], doors = new Set(); for (const [a, b] of q) for (const [u, v] of D4) { const c = a + u, d = b + v, k = key(c, d); if (seen.has(k)) continue; if (shut(k)) { if (at.get(k).kind === 'door') doors.add(k); continue; } if (!tileAt(s, c, d) || seen.size >= R.ROOM) return null; seen.add(k); q.push([c, d]); }
  return doors.size ? { tiles: [...seen], doors: doors.size, has: [...seen].map(k => at.get(k)?.kind).filter(Boolean) } : null;
}
export function whyNotPlant(s, x, y) {
  if (tileAt(s, x, y) !== 'turf' || s.floors[key(x, y)]) return 'Saplings need grass';
  if (isBeacon(x, y) || machineAt(s, x, y) || chestHere(s, x, y) || s.beds[key(x, y)]) return 'Something is already here';
  const n = s.nodes[key(x, y)]; if (n?.k) return 'Something grows here';
  return canPay(s, R.PLANT.cost) ? null : 'No saplings left. Trees drop them';
}
// The one crop an island's own ground takes, or undefined. Beds go there and on grass.
export const soilAt = (s, x, y) => tileAt(s, x, y) === Re.SOIL_KIND ? Re.SOIL[isleAt(x, y)] : undefined;
export const bedGround = (s, x, y) => tileAt(s, x, y) === 'turf' || !!soilAt(s, x, y);
export function whyNotTill(s, x, y) {
  if (!bedGround(s, x, y) || s.floors[key(x, y)]) return 'Beds need grass'; const stays = soilAt(s, x, y) && Gd.whyStays(s, x, y); if (stays) return stays;
  if (isBeacon(x, y) || machineAt(s, x, y) || chestHere(s, x, y) || s.beds[key(x, y)]) return 'Something is already here';
  const n = s.nodes[key(x, y)]; return n?.k && (n.t <= 0 || n.planted || n.gen) ? 'Something grows here' : null;
}
export const whyNotSow = (s, kind, x, y) => !s.beds[key(x, y)] ? 'Seeds need a garden bed. Make one with a hoe' : s.beds[key(x, y)].crop ? 'Something grows here' : (soilAt(s, x, y) || kind) !== kind ? `Only ${R.CROPS[soilAt(s, x, y)].name.toLowerCase()} takes root in this ground` : s.inv[R.CROPS[kind].seed] < 1 ? 'No seeds left' : null;
export const whyNotRich = (s, x, y) => { const b = s.beds[key(x, y)]; return !b?.crop || b.t <= 0 ? 'Fertilizer goes on a crop that is still growing' : b.rich ? 'This one has some already' : s.inv.compost < 1 ? 'No fertilizer left' : null; };
export const wet = (s, x, y) => s._still ? As.kept(s._still.wet, key(x, y), () => isWet(s, x, y)) : isWet(s, x, y);
const isWet = (s, x, y) => best(s, 'farming') >= 20 || !!SOAK[key(x, y)]?.some(q => lakeAt(s, ...q)) || Object.values(s.machines).some(m => We.flows(m) && Math.hypot(m.x - x, m.y - y) <= R.WET) || Pl.near(s, x, y, R.WET);
export const rodOf = s => Math.min(R.RODS.length - 1, s.rod | 0);
// ---------- skills
export const levelOf = (p, k) => R.LEVELS.filter(x => p.skills[k] >= x).length;
const best = (s, k) => Math.max(0, ...Object.values(s.players).map(p => levelOf(p, k)));
// Counts to three, for the perks that come every third time.
const third = (p, what, every = R.MAIN.every) => { const t = p.tally ||= {}; t[what] = (t[what] | 0) + 1; return t[what] % every ? 0 : 1; };
const extra = (p, skill) => p?.main === skill ? third(p, skill, skill === 'mining' ? R.luckAt(levelOf(p, skill)) : undefined) : 0; // the perk of a class
export const more = (p, skill) => 1 + R.EACH[skill] * levelOf(p, skill); // what the levels add up to
// Changing class later is paid in the newest metal this world knows.
export const classCost = s => { const m = Object.keys(R.METALS).filter(k => RECIPES[k] && unlocked(s, RECIPES[k])).at(-1); return m ? { [m]: R.MAIN.bars } : {}; };
function learn(s, pid, skill, n, cap, ev, item) { // cap: the stage 1 to 5 where this stops teaching, see TEACH
  const p = s.players[pid]; if (!p) return; const was = levelOf(p, skill); let first = 0; if (item && !p.known[item]) { p.known[item] = 1; first = R.FIRST; }
  if (was >= R.TEACH[cap]) return; n = n * (R.SKILLS[skill].pace || 1) + first; p.skills[skill] += n * (p.main === skill ? R.MAIN.learn : 1); const now = levelOf(p, skill); for (let l = was + 1; l <= now; l++) ev.push({ e: 'level', skill, level: l, pid });
}
// Lava and a spring, two apart in a straight line, make stone on the tile between them. Forever.
export function gapOf(s, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y; if (!(Math.abs(dx) === 2 && !dy) && !(Math.abs(dy) === 2 && !dx)) return null;
  const x = a.x + dx / 2, y = a.y + dy / 2; return tileAt(s, x, y) && !machineAt(s, x, y) && !isBeacon(x, y) && !chestHere(s, x, y) && !s.beds[key(x, y)] ? key(x, y) : null;
}
export function generators(s, ev = []) {
  const ms = Object.values(s.machines), on = new Set();
  for (const l of ms) if (l.kind === 'lava') for (const k of Pl.gapsBy(s, l)) on.add(k);
  for (const k in s.nodes) if (s.nodes[k].gen && !on.has(+k)) { delete s.nodes[k]; if (TILES[tileAt(s, k % W, k / W | 0)]?.grows) s.nodes[k] = { k: null, hp: 0, t: R.SPROUT }; }
  for (const k of on) if (!s.nodes[k]?.gen) { s.nodes[k] = { k: 'cobble', hp: 0, t: 1, gen: 1 }; s.made = true; ev.push({ e: 'gen', x: k % W, y: k / W | 0 }); }
  return on;
}
// Where a rope post, dock or gate can take you.
export const stops = (s, id) => { const m = s.machines[id], T = MACHINES[m?.kind]?.travel; return T ? Object.values(s.machines).filter(o => o !== m && o.kind === m.kind && Math.hypot(o.x - m.x, o.y - m.y) <= T.range) : []; };
export const placeName = (x, y) => { let b = null; for (const [id, i] of [...Object.entries(ISLANDS), ...ISLETS.map(i => [i.id, { ...i, name: i.gift + ' islet' }])]) { const d = isleAt(x, y) === id ? -1 : Math.hypot(i.cx - x, i.cy - y); if (!b || d < b[0]) b = [d, i.name]; } return b[0] < 0 ? b[1] : 'Near ' + b[1].replace(/^The /, 'the '); };
export const missing = (s, cost, p) => R.ITEMS[Object.keys(cost).find(i => have(s, i, p) < cost[i])]?.name.toLowerCase();
export const reachSet = reachable;

// ---------- actions: the only way anything outside changes the world
const nose = p => levelOf(p, 'cooking') >= 1 ? 1 : 0;
// Shared table: whoever stands close when a cook eats gets the same good out of it.
function shareTable(s, p, ev) { if (levelOf(p, 'cooking') < 20) return; for (const id in s.players) { const q = s.players[id]; if (q === p || Math.hypot(q.x - p.x, q.y - p.y) > 4) continue; if (p.until > s.time) { q.meal = p.meal; q.until = p.until; if (p.ma) { q.ma = p.ma; q.mb = p.mb; } } q.fed = Math.max(q.fed, p.fed); } }
export const kettleFor = p => ({ each: levelOf(p, 'cooking') >= 25 ? 1 : R.KETTLE.each, makes: levelOf(p, 'cooking') >= 5 ? 4 : R.KETTLE.makes });
// Seconds a kettle meal's buffs last for whoever eats it.
export const mealTime = (s, p, a, b) => R.mealLasts(a, b) * (boon(s, 'ladle') ? 2 : 1) * more(p, 'cooking') * (levelOf(p, 'cooking') >= 10 ? R.PORTIONS : 1);
function eatLunch(s, p, pid, L, ev, [x, y]) {
  const secs = mealTime(s, p, x, y); if (secs) { p.meal = 'lunch'; p.ma = x; p.mb = y; p.until = s.time + secs; }
  ev.push({ e: 'eat', kind: 'lunch', a: x, b: y, x: p.x, y: p.y, secs, pid });
}
// Where a fight stands at a given moment. Worked out from when the thumb last changed, so nothing has to be stored every frame.
export function tug(l, now) {
  const F = R.FISHES[l.fish], G = R.FIGHT, beat = R.RHYTHMS[F.body], round = beat.reduce((n, b) => n + b[0] + b[1], 0) * F.pace; let { got, strain } = l, t = l.since - l.at, end = null, run = false, tell = false; const to = Math.max(t, now - l.at);
  for (let i = 0; i < 400 && !end; i++) {
    let u = t % round + 1e-9, w = 0; for (const [a, b] of beat) { const r = a * F.pace, p = b * F.pace; if (u < r) { run = false; w = r - u; break; } u -= r; if (u < p) { run = true; w = p - u; break; } u -= p; } tell = !run && w - (to - t) < G.tell;
    const d = Math.min(w + 1e-9, to - t); if (d <= 0) break;
    got += d * (l.on ? (run ? G.held : G.reel) : run ? -G.run : -G.drift); strain = Math.max(0, strain + d * (l.on ? (run ? G.strain : G.rest) * l.slack : -G.ease[run ? 1 : 0])); t += d;
    if (strain >= 1) end = 'snap'; else if (got >= 1) end = 'won'; else if (got <= 0) end = 'slip';
  }
  return { got: Math.max(0, Math.min(1, got)), strain: Math.min(1, strain), run, tell, end };
}
// A fish on the bank: into the bag and into the book.
function land(s, p, pid, l, id, cm, ev) {
  const F = R.FISHES[id], big = F.kind === 3, best = s.fish?.[id] | 0, item = big ? 'prize' : 'fish', m = big ? 1 : (levelOf(p, 'fishing') >= 10 ? 2 : 1) * (sky(s) === 'shoal' ? 2 : 1) + (big ? 0 : extra(p, 'fishing')); if (big) s.noPrize = 0;
  (s.fish ||= {})[id] = Math.max(best, cm); count(s, 'catch'); give(s, item, m, p.x, p.y, ev, pid); learn(s, pid, 'fishing', R.FISH.xp * (big ? 4 : 1), 5, ev, 'f_' + id); ev.push({ e: 'caught', item, n: m, fish: id, cm, first: !best, best: cm > best, x: l.x, y: l.y, pid }, { e: 'gain', item, n: m, x: p.x, y: p.y - .6, pid }); Gulp.caught(s, id, ev, pid);
  if (F.kind === 2) { Fb.fished(s, 'glow'); give(s, 'glow', 1, p.x, p.y, ev, pid); ev.push({ e: 'gain', item: 'glow', n: 1, x: p.x, y: p.y - 1.2, pid }); }
}
export const act = (s, pid, a, ev = []) => { const n = ev.length; if (a.t !== 'move') { Te.stir(s, s.players[pid]); Vn.link(s); } as(s, pid, () => doAct(s, pid, a, ev)); if (a.t !== 'move') Vn.link(s); Mg.heed(s, ev, n); return ev; };
// Whether someone here can reach into a chest or a Vault: null, or why not.
const shutTo = (s, p, m, near) => Vt.is(m) ? Vt.refuse(s, p, m, near) : near(m.x, m.y) || Mg.pocketOpen(s, p) ? null : 'Walk closer to the chest';
function doAct(s, pid, a, ev) {
  const p = s.players[pid]; if (!p) return ev; if (s.kit?.tool !== s.tool || s.kit.sword !== s.sword) tidy(s);
  const no = why => ev.push({ e: 'no', pid, why });
  const near = (x, y, d = 9) => Math.hypot(p.x - x - .5, p.y - y - .5) <= d;
  { const w = Dl.refuse(s, pid, a); if (w) { no(w); return ev; } } if (a.t === 'dolly') { Dl.act(s, p, pid, a, ev, no); return ev; }
  if (Mg.ACTS.has(a.t)) { Mg.act(s, p, pid, a, ev, no); return ev; }
  if (Pl.ACTS.has(a.t)) { Pl.act(s, p, pid, a, ev, { no, near, reachable, generators, give: (i, n) => give(s, i, n, p.x, p.y, ev, pid) }); return ev; }
  switch (a.t) {
    case 'move': {
      const l = Math.hypot(a.dx, a.dy);
      if (!Number.isFinite(l)) return ev;
      if (l > .15) p.line = null; p.dx = l > 1 ? a.dx / l : a.dx; p.dy = l > 1 ? a.dy / l : a.dy; break;
    }
    case 'tile': {
      const T = TILES[a.kind]; if (!T || T.wild || !Number.isInteger(a.x) || !Number.isInteger(a.y)) break;
      if (!near(a.x, a.y)) { no('Walk closer to build there'); break; }
      const why = whyNotTile(s, a.kind, a.x, a.y); if (why) { no(why); break; }
      pay(s, T.cost); const k = key(a.x, a.y); s.stats.placed++; if (a.kind === 'bridge') { Br.lay(s, a.x, a.y, i => give(s, i, 1, p.x, p.y, ev, pid)); ev.push({ e: 'tile', x: a.x, y: a.y, kind: a.kind }); break; } s.tiles[k] = a.kind;
      if (T.grows) s.nodes[k] = { k: null, hp: 0, t: SPROUT_T(s) }; if (T.grow) Gr.vine(s, a.x, a.y, p, ev); Far.laid(s, a.x, a.y, a.kind, ev);
      ev.push({ e: 'tile', x: a.x, y: a.y, kind: a.kind }); break;
    }
    case 'wire': { // the same kind again takes it back up; the other kind swaps places with it
      if (!R.POWER.wires[a.kind] || !Number.isInteger(a.x) || !Number.isInteger(a.y)) break; if (!near(a.x, a.y)) { no('Walk closer to build there'); break; }
      const here = (s.wires ||= {})[key(a.x, a.y)], off = a.off === true && !!here; if (a.off === true && !here) break; const why = off || (here === G.laidAs(a.kind) && !R.POWER.wires[a.kind].core) ? null : G.whyNotWire(s, a.kind, a.x, a.y); if (why) { no(why); break; } G.lay(s, a.kind, a.x, a.y, (i, n = 1) => give(s, i, n, p.x, p.y, ev, pid), ev, { off }); break;
    }
    case 'plug': { // { id } plugs a machine in or out; { x, y, dir, wire, on } sets one end of one wire
      const m = s.machines[a.id]; if (m) { if (!near(m.x, m.y)) { no('Walk closer to the machine'); break; } const on = G.plug(s, m, typeof a.on === 'boolean' ? a.on : undefined); if (on === null) no('Lay a wire to it first'); else ev.push({ e: 'plug', x: m.x, y: m.y, id: m.id, on }); break; }
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y) || !near(a.x, a.y)) break; if (G.setEnd(s, a.x, a.y, a.dir, a.wire, a.on)) ev.push({ e: 'plug', x: a.x, y: a.y, dir: a.dir, on: !!a.on }); break;
    }
    case 'glow': { const m = s.machines[a.id]; if (m?.kind !== 'bulb' && m?.kind !== 'lightswitch') break; if (!near(m.x, m.y)) { no('Walk closer to the light'); break; } if (G.flick(s, m, a.glow)) ev.push({ e: 'glow', x: m.x, y: m.y, id: m.id, glow: a.glow }); break; }
    case 'air': { const m = s.machines[a.id]; if (m?.kind !== 'dynamo') break; if (a.on === false) m.air = false; else delete m.air; break; }
    case 'floor': {
      if (!Object.hasOwn(R.COVERS, a.kind) || !Number.isInteger(a.x) || !Number.isInteger(a.y)) break; if (!near(a.x, a.y)) { no('Walk closer to build there'); break; }
      const k = key(a.x, a.y), was = s.floors[k], why = was === a.kind ? null : whyNotFloor(s, a.kind, a.x, a.y); if (why) { no(why); break; }
      if (was) { delete s.floors[k]; if (canCarry(s, was)) s.inv[was]++; else drop(s, was, 1, p.x, p.y); }
      if (was === a.kind) { if (TILES[tileAt(s, a.x, a.y)]?.grows && !machineAt(s, a.x, a.y)) s.nodes[k] = { k: null, hp: 0, t: R.SPROUT }; } else { pay(s, R.COVERS[a.kind].cost); s.floors[k] = a.kind; delete s.nodes[k]; }
      ev.push({ e: 'tile', x: a.x, y: a.y, kind: a.kind }); break;
    }
    case 'machine': {
      const M = MACHINES[a.kind]; if (!M || a.kind === 'pipe' || !Number.isInteger(a.x) || !Number.isInteger(a.y)) break;
      if (!near(a.x, a.y)) { no('Walk closer to build there'); break; }
      const tier = a.kind === 'crate' && R.CRATES.includes(a.metal) ? a.metal : null, v = Object.hasOwn(R.UPGRADES, a.kind) && Number.isInteger(a.v) && R.UPGRADES[a.kind][a.v - 1] ? a.v : 0, link = a.kind === 'crate' && a.metal === 'moon', price = link ? { moonchest: 1 } : tier ? { [tier + 'crate']: 1 } : v ? { [R.tierItem(a.kind, v)]: 1 } : M.cost, why = whyNotMachine(s, a.kind, a.x, a.y, price, v); if (why) { no(why); break; }
      pay(s, price); const id = s.nextId++;
      s.machines[id] = { id, kind: a.kind, x: a.x, y: a.y, store: {}, cd: 0, ...(v ? { v } : {}), ...(a.kind === 'crate' ? { box: {}, ...(tier ? { tier } : {}) } : a.kind === 'vault' ? { box: {}, cells: {} } : a.kind === 'vdrive' ? { cells: {} } : {}), ...(a.kind === 'compressor' ? { recipe: 'seedoil', queue: 0, left: 0, auto: true } : a.kind === 'pot' ? { recipe: 'bronze', queue: 0, left: 0, auto: true } : a.kind === 'furnace' ? { recipe: 'copper', queue: 0, left: 0, auto: true } : a.kind === 'ice' ? { left: R.MELT } : a.kind === 'trough' ? { animal: 'hen', n: 0, hay: 0, t: R.ARRIVE } : {}) };
      if (link) Mc.tie(s, s.machines[id], 0); const n = s.nodes[key(a.x, a.y)]; if (n && a.kind !== 'tap') delete s.nodes[key(a.x, a.y)];
      if (Pl.holdsBucket(s, a.kind)) give(s, 'bucket', 1, p.x, p.y, ev, pid); ev.push({ e: 'machine', x: a.x, y: a.y, kind: a.kind, id }); generators(s, ev); if (M.wall || a.kind === 'door') for (const [u, v] of D4) { const q = roomAt(s, a.x + u, a.y + v); if (q) { ev.push({ e: 'room', x: a.x, y: a.y, n: q.tiles.length }); break; } } break;
    }
    case 'unmachine': {
      const m = s.machines[a.id]; if (!m) break;
      if (m.cells ? m.orders || Vn.cellsOf(m).some(Vn.kindsIn) : m.box && !Mc.is(m) && !Lk.empty(m)) { no(m.orders ? 'It is still making something' : m.cells ? 'Take its cells out first' : 'Empty it first'); break; } if (!Pl.byHand(s, m)) { if (!(s.inv.bucket > 0)) { no(`You need an empty iron bucket to move ${m.kind === 'lava' ? 'lava' : 'water'}`); break; } s.inv.bucket--; } G.plug(s, m, false); if (m.line) Mk.unscrap(s, m, (i, n) => give(s, i, n, p.x, p.y, ev, pid)); const back = { ...m.store }; Mk.spill(s, m, back); Ke.spill(m, back); if (m.queue) { const c = unmade(m); for (const i in c) back[i] = (back[i] || 0) + c[i]; } for (const i in Fu.FUELS) if (Fu.held(m, i)) back[i] = (back[i] || 0) + Fu.held(m, i); if (m.cores) back[Fu.CORE] = m.cores; if (m.pet) back['nap' + m.pet] = 1; if (m.hay) back.wheat = (back.wheat || 0) + m.hay; for (const i in m.box && !Vt.is(m) ? { [R.chestItem(m)]: 1 } : Pl.backs(s, m)) back[i] = 1; for (const c of Vn.cellsOf(m)) back[c.t] = (back[c.t] || 0) + 1; if (m.reach) for (const [i, n] of Object.entries(Re.spent(m))) back[i] = (back[i] || 0) + n; delete s.machines[a.id]; for (const i in back) if (give(s, i, back[i], p.x, p.y, ev, pid) && back[i] && i !== R.tierItem(m.kind, m.v) && !m.box) ev.push({ e: 'gain', item: i, n: back[i], x: p.x, y: p.y - .6, pid });
      const T = TILES[tileAt(s, m.x, m.y)]; if (T?.grows && !s.floors[key(m.x, m.y)] && m.kind !== 'tap') s.nodes[key(m.x, m.y)] = { k: null, hp: 0, t: R.SPROUT };
      generators(s, ev); ev.push({ e: 'unmachine', x: m.x, y: m.y, kind: m.kind }); break;
    }
    case 'pipe': { // lays one, or takes it up if there is one
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y)) break; if (!near(a.x, a.y)) { no('Walk closer to build there'); break; } if (s.tubes?.[key(a.x, a.y)]) { T.liftPipe(s, key(a.x, a.y), i => give(s, i, 1, p.x, p.y, ev, pid), ev); break; }
      const why = T.whyNotPipe(s, a.x, a.y); if (why) { no(why); break; } T.layPipe(s, a.x, a.y, ev); break;
    }
    case 'takeup': { // many pieces at once: a list of tiles someone dragged over, or the whole line from one tile. They come back in one go, and what does not fit lies at the player's feet.
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y) || !near(a.x, a.y, a.line ? 9 : 24)) { if (a.line) no('Walk closer first'); break; } const k = key(a.x, a.y), back = {}, gain = (i, n = 1) => { back[i] = (back[i] || 0) + n; }, quiet = []; let pipes = 0, wires = 0, vlines = 0;
      if (a.pipe === true) for (const q of a.line ? T.wholeLine(s, k) : [k]) if (s.tubes?.[q]) { T.liftPipe(s, q, gain, quiet); pipes++; }
      if (a.wire === true) for (const q of a.line ? [...(G.nets(s).all.find(L => L.tiles.has(k))?.tiles || [])] : [k]) if (s.wires?.[q]) { G.lay(s, s.wires[q], q % W, q / W | 0, gain, quiet, { off: true }); wires++; }
      if (a.vline === true) for (const q of a.line ? Vn.walk(s, k) : [k]) if (Vn.lift(s, q, gain, quiet)) vlines++;
      if (!pipes && !wires && !vlines) break; for (const i in back) give(s, i, back[i], p.x, p.y, ev, pid); ev.push({ e: pipes ? 'pipe' : wires ? 'wire' : 'vline', x: a.x, y: a.y, on: false }); if (a.line) ev.push({ e: 'tookup', pid, pipes, wires, vlines }); break;
    }
    case 'vline': { // lays one piece of Vault cable, or takes it up with what sits on it
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y)) break; if (!near(a.x, a.y)) { no('Walk closer to build there'); break; } if (Vn.lift(s, key(a.x, a.y), (i, n) => give(s, i, n, p.x, p.y, ev, pid), ev)) break; const why = Vn.why(s, a.x, a.y); if (why) { no(why); break; } Vn.lay(s, a.x, a.y, ev); break;
    }
    case 'vface': case 'vpick': case 'vback': Vn.face(s, a, pid, ev, { no, near, give: (i, n) => give(s, i, n, p.x, p.y, ev, pid) }); break;
    case 'lay': { p.lay = a.kind === 'pipe' || a.kind === 'vcable' || (Object.hasOwn(R.POWER.wires, a.kind ?? '') && R.ITEMS[a.kind]) ? a.kind : null; break; }
    case 'side': { if (!Number.isInteger(a.x) || !Number.isInteger(a.y)) break; if (!near(a.x, a.y)) { no('Walk closer to the pipe'); break; } if (T.setSide(s, key(a.x, a.y), a.dir, a.mode)) ev.push({ e: 'side', x: a.x, y: a.y, dir: a.dir, mode: a.mode }); break; }
    case 'trim': {
      const m = s.machines[a.id], look = a.look; if (!m || !R.TRIMS.includes(m.kind) || (m.look || '') === look) break; if (look !== '' && !(Object.hasOwn(R.LOOKS, look) && RECIPES[look] && unlocked(s, RECIPES[look]))) break;
      if (look) { if (!canPay(s, { [look]: 1 }, p)) { no(`That takes 1 ${R.ITEMS[look].name.toLowerCase()}`); break; } pay(s, { [look]: 1 }, p); }
      const all = [m]; if (m.kind === 'fence') for (const f of all) for (const o of Object.values(s.machines)) if (o.kind === 'fence' && Math.abs(o.x - f.x) + Math.abs(o.y - f.y) === 1 && !all.includes(o)) all.push(o);
      for (const o of all) look ? o.look = look : delete o.look; ev.push({ e: 'machine', x: m.x, y: m.y, kind: m.kind, id: m.id, look: true }); break;
    }
    case 'tune': { // the color of a Moon chest, and so what it shares
      const m = Object.hasOwn(s.machines, a.id) && s.machines[a.id]; if (!m?.box || !Mc.is(m) || !Mc.ok(a.to) || a.to === m.link) break; if (!near(m.x, m.y)) { no('Walk closer to the chest'); break; }
      Mc.tie(s, m, a.to); ev.push({ e: 'machine', x: m.x, y: m.y, kind: m.kind, id: m.id, look: true }); break;
    }
    case 'reach': { // feeds a chest, so that it lends to things farther off
      const m = s.machines[a.id], N = m?.box && !Vt.is(m) && Re.next(m); if (!N || (N.at && !s.found[N.at])) break; if (!near(m.x, m.y)) { no('Walk closer to the chest'); break; }
      if (!canPay(s, N.cost, p)) { no('Not enough ' + missing(s, N.cost, p)); break; } pay(s, N.cost, p); m.reach = (m.reach | 0) + 1; ev.push({ e: 'reach', x: m.x, y: m.y, id: m.id, n: Re.reachOf(m), pid }); break;
    }
    case 'upgrade': {
      const m = s.machines[a.id];
      if (m?.box && Mc.is(m)) break; if (m?.box && !Vt.is(m)) { // any better metal will do. What is inside stays inside
        const k = a.metal, c = { [k]: R.CHEST_BARS }; if (!(R.CRATES.indexOf(k) > R.CRATES.indexOf(m.tier)) || !unlocked(s, R.CRAFT[k + 'crate'])) break; if (!near(m.x, m.y)) { no('Walk closer to the chest'); break; }
        if (!canPay(s, c, p)) { no('Not enough ' + missing(s, c, p)); break; } pay(s, c, p); m.tier = k; ev.push({ e: 'machine', x: m.x, y: m.y, kind: m.kind, id: m.id, tier: k }); break; }
      if (m && a.to != null) { const P = Object.hasOwn(R.UPGRADES, m.kind) && Ti.plan(s, m, a.to, p); if (!P) break; if (!canPay(s, P.cost, p)) { no('Not enough ' + missing(s, P.cost, p)); break; }
        for (let v = m.v | 0; v < a.to; v++) (s.had ||= {})[R.kitOf(m.kind, v)] = 1; pay(s, P.cost, p); m.v = a.to; ev.push({ e: 'machine', x: m.x, y: m.y, kind: m.kind, id: m.id, v: m.v }); break; } // had: the book and the quests count a step made here like its kit
      const U = m && upgradeOf(m); if (!U || !unlocked(s, U)) break; const kit = { [R.kitOf(m.kind, m.v)]: 1 }; if (!canPay(s, kit, p)) { no(R.KIT_SHELF ? `Make a ${R.ITEMS[R.kitOf(m.kind, m.v)].name.toLowerCase()} at a workbench first` : `You have no ${R.ITEMS[R.kitOf(m.kind, m.v)].name.toLowerCase()}`); break; }
      pay(s, kit, p); m.v = (m.v | 0) + 1; ev.push({ e: 'machine', x: m.x, y: m.y, kind: m.kind, id: m.id, v: m.v }); break;
    }
    case 'forage': if (typeof a.id === 'string') Wild.pick(s, p, pid, a.id, ev, lend(s, pid, ev)); break;
    case 'uproot': { // a sapling that is still growing. The big trees that belong to an island only rest, so they stay.
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y) || !inReach(s, p, a.x, a.y)) break; const k = key(a.x, a.y); if (!young(s, a.x, a.y)) break;
      s.nodes[k] = { k: null, hp: 0, t: R.SPROUT }; if (p.mine === k) p.mine = null; if (give(s, 'sapling', 1, p.x, p.y, ev, pid)) ev.push({ e: 'gain', item: 'sapling', n: 1, x: p.x, y: p.y - .6, pid }); ev.push({ e: 'uproot', x: a.x, y: a.y, pid }); break;
    }
    case 'plant': {
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y)) break;
      if (!near(a.x, a.y)) { no('Walk closer to plant there'); break; }
      const why = whyNotPlant(s, a.x, a.y); if (why) { no(why); break; }
      s.inv.sapling--; s.planted++; s.nodes[key(a.x, a.y)] = { k: 'tree', hp: 0, t: NODES.tree.regrow, planted: 1 }; ev.push({ e: 'plant', x: a.x, y: a.y, count: s.planted }); break;
    }
    case 'recipe': {
      const m = s.machines[a.id], r = RECIPES[a.recipe]; if (!cooks(m) || !r || r.of || (r.at || 'furnace') !== m.kind || !unlocked(s, r) || m.queue) break; // while it works, looking at another recipe changes nothing
      m.recipe = a.recipe; break;
    }
    case 'load': {
      const m = s.machines[a.id]; if (!cooks(m)) break;
      const want = R.baseOf(String(a.recipe ?? m.recipe)), r = Object.hasOwn(RECIPES, want) && RECIPES[want]; if (!r || (r.at || 'furnace') !== m.kind || !unlocked(s, r)) break; if (!mixes(m, r)) { no(`This needs a ${R.UPGRADES[m.kind][r.pot - 1].name.toLowerCase()}`); break; } let n = 0; const room = 50 - loaded(m), most = Math.min(room, a.n);
      for (const w of R.waysOf(want)) { const c = costIn(s, m, RECIPES[w]); let k = 0; while (n < most && canPay(s, c)) { pay(s, c); n++; k++; } if (k) line(m, w, k, c === RECIPES[w].in ? 0 : k); }
      if (!n) { no(room < 1 ? 'It is full' : 'Not enough ' + lacks(s, m, want) + inBag(s, p, costIn(s, m, RECIPES[want]))); break; }
      ev.push({ e: 'load', x: m.x, y: m.y, n }); break;
    }
    // Everything not made yet comes back.
    case 'cancel': { const m = s.machines[a.id]; if (m?.kind === 'kettle' && m.pots?.length) { const c = Ke.empty(m); for (const i in c) give(s, i, c[i], p.x, p.y, ev, pid); ev.push({ e: 'cancel', x: m.x, y: m.y, pid }); break; } if (cooks(m) && m.queue) { refundQueue(s, m, p, ev, pid); ev.push({ e: 'cancel', x: m.x, y: m.y, pid }); } break; }
    case 'auto': { const m = s.machines[a.id]; if (m && cooks(m)) m.auto = !!a.on; break; }
    case 'tool': {
      const T = TOOLS[s.tool + 1]; if (!T) break; if (!atBench(s, p)) { no('Walk to a workbench first'); break; }
      if (!unlocked(s, T)) { no('Not discovered yet'); break; }
      if (!canPay(s, T.cost, p)) { no('Not enough ' + missing(s, T.cost, p)); break; }
      pay(s, T.cost, p); s.tool++; tidy(s); p.pick = s.tool; ev.push({ e: 'tool', level: s.tool, x: p.x, y: p.y, pid }); break;
    }
    // to: 0 climbs out, 1 to 3 is a floor. Only from the hatch, or from stairs you are standing by.
    case 'stairs': {
      const M = R.MINES[a.m], to = a.to, F = floorOf(p), id = R.floorId(a.m, to); if (!M || !Number.isInteger(to) || to < 0 || to > R.FLOORS || !s.found[M.isle] || p.ride) break; const by = q => Math.hypot(p.x - q[0] - .5, p.y - q[1] - .5) < 3;
      if (to > mineOf(s, a.m).done + 1 || !hatchOpen(s, a.m)) break; if (F ? F.mine !== a.m || !(to ? by(STAIRS[R.floorId(F.mine, F.floor)].down) && to === F.floor + 1 : by(STAIRS[R.floorId(F.mine, F.floor)].up) || (F.floor === R.FLOORS && by(STAIRS[R.floorId(F.mine, F.floor)].down))) : !to || !by(hatchAt(s, a.m))) { no('Walk to the stairs first'); break; }
      s.mines[a.m] ||= { done: 0, n: 0 }; const q = to ? STAIRS[id].up : hatchAt(s, a.m); p.x = q[0] + .5; p.y = q[1] + (to ? -.7 : 1.4); if (!tileAt(s, Math.floor(p.x), Math.floor(p.y))) p.y = q[1] + .5; p.mine = p.foe = p.line = null; p.safe = Math.max(p.safe, 1.2); ev.push({ e: 'stairs', m: a.m, to, pid, x: p.x, y: p.y }); break;
    }
    // A temper is paid for once, then swapped as often as you like.
    case 'temper': {
      const K = R.TEMPERS[a.mark], id = a.mark + '.' + a.on; if (!K || !['tool', 'sword'].includes(a.on) || !(have(s, a.mark, p) > 0) || !s[a.on]) break; if (!atBench(s, p)) { no('Walk to a workbench first'); break; }
      if (!s.tempers.own[id]) { const c = R.TEMPER_COST(a.mark); if (!canPay(s, c, p)) { no('Not enough ' + missing(s, c, p)); break; } pay(s, c, p); s.tempers.own[id] = true; }
      s.tempers[a.on] = s.tempers[a.on] === a.mark ? null : a.mark; ev.push({ e: 'temper', on: a.on, mark: s.tempers[a.on], pid }); break;
    }
    case 'rune': Rn.act(s, p, pid, a, ev); break;
    case 'calm': {
      const H = Object.hasOwn(R.SHRINES, a.id) && R.SHRINES[a.id]; if (!H || !blessed(s, a.id)) break; if (a.on) s.calm[a.id] = true; else delete s.calm[a.id];
      if (a.on) { const first = Object.keys(ISLANDS[H.calms].foes)[0]; let one = false; s.foes = s.foes.filter(f => { if (f.isle !== H.calms) return true; if (f.kind === first && !one) return one = true; ev.push({ e: 'poof', x: f.x, y: f.y, kind: f.kind }); return false; }); } else s.foeT[H.calms] = {};
      ev.push({ e: 'calm', id: a.id, on: !!a.on, pid }); break;
    }
    case 'feed': {
      const m = s.machines[a.id]; if (m?.kind !== 'trough') break; const n = Math.min(Math.max(0, Math.floor(a.n) || 0), R.HAY - m.hay, have(s, 'wheat'));
      if (n < 1) { no(m.hay >= R.HAY ? 'It is full' : 'Not enough wheat' + inBag(s, p, { wheat: 1 })); break; } pay(s, { wheat: n }); m.hay += n; ev.push({ e: 'load', x: m.x, y: m.y, n }); break;
    }
    case 'animal': {
      const m = s.machines[a.id]; if (m?.kind !== 'trough' || m.animal === a.kind || !Object.hasOwn(R.ANIMALS, a.kind) || !unlocked(s, R.ANIMALS[a.kind])) break;
      m.animal = a.kind; m.n = 0; m.t = R.ARRIVE; break;
    }
    case 'scrap': case 'unscrap': case 'empty': case 'pouch': case 'lure': case 'join': { const m = s.machines[a.id]; if (m) Mk.act(s, m, a, p, ev, { no, near, pid, worn: i => wornBy(s).has(i), give: (i, n) => give(s, i, n, p.x, p.y, ev, pid), pay: c => pay(s, c, p) }); break; }
    case 'fuel': {
      const m = s.machines[a.id]; if (m?.kind !== 'dynamo') break; const what = a.kind ?? 'coal';
      if (what === Fu.CORE) { const c = m.cores | 0, n = Math.min(Fu.pace(m) - c, have(s, what)); if (a.out) { if (c && give(s, what, c, p.x, p.y, ev, pid)) ev.push({ e: 'gain', item: what, n: c, x: p.x, y: p.y - .6, pid }); delete m.cores; break; } if (n < 1) { no(c >= Fu.pace(m) ? 'It is full' : 'Not enough everburning cores' + inBag(s, p, { [what]: 1 })); break; } pay(s, { [what]: n }); m.cores = c + n; ev.push({ e: 'load', x: m.x, y: m.y, n }); break; }
      if (!Fu.isFuel(what)) break; const room = Fu.most(m) - Fu.count(m), n = Math.min(Math.max(0, Math.floor(a.n) || 0), room, have(s, what));
      if (n < 1) { no(room < 1 ? 'It is full' : 'Not enough ' + R.ITEMS[what].name.toLowerCase() + inBag(s, p, { [what]: 1 })); break; } pay(s, { [what]: n }); Fu.add(m, what, n); ev.push({ e: 'load', x: m.x, y: m.y, n }); break;
    }
    case 'secret': { if (!Object.hasOwn(R.SECRETS, a.id) || s.secrets[a.id] || !secretOpen(s, a.id) || !s.found[a.id]) break; const [x, y] = SECRET_AT[a.id]; if (Math.hypot(p.x - x - .5, p.y - y - .5) > 3) { no('Walk closer first'); break; } s.secrets[a.id] = true; learn(s, pid, 'exploring', R.WILD.secret, 5, ev); ev.push({ e: 'secret', id: a.id, x: x + .5, y, pid }); break; }
    case 'scarf': { if (a.id == null) p.scarf = null; else if ((Object.hasOwn(R.SECRETS, a.id) && s.secrets[a.id]) || (Object.hasOwn(R.PAGES, a.id) && s.pages?.[a.id]) || (a.id === 'gulp' && Gulp.scarf(s))) p.scarf = a.id; break; }
    case 'shrine': {
      const H = R.SHRINES[a.id], n = s.shrines[a.id] || 0; if (!H || !s.found[a.id] || n >= R.ROOMS) break; const [x, y] = SHRINE_AT[a.id]; if (Math.hypot(p.x - x - .5, p.y - y - .5) > 3) { no('Walk closer first'); break; }
      if (!solved(H.kind, n, a.moves)) break; s.shrines[a.id] = n + 1; ev.push({ e: 'room', id: a.id, n: n + 1, done: n + 1 >= R.ROOMS, x: x + .5, y, pid }); break;
    }
    case 'help': {
      const P = R.PEOPLE[a.id]; if (!P || !s.found[P.isle]) break; const [x, y] = SPOTS[a.id]; if (Math.hypot(p.x - x - .5, p.y - y - .5) > 3) { no('Walk closer first'); break; }
      if (!s.people[a.id]) { s.people[a.id] = { step: 0, n: 0 }; ev.push({ e: 'met', id: a.id, x, y, pid }); break; }
      const q = askOf(s, a.id); if (!q?.ready || !a.give) break; if (q.A.bring) pay(s, q.A.bring); s.people[a.id] = { step: q.step + 1, n: 0 }; const done = helped(s, a.id); if (done) for (const i in P.gift) if (give(s, i, P.gift[i], p.x, p.y, ev, pid)) ev.push({ e: 'gain', item: i, n: P.gift[i], x: p.x, y: p.y - .6, pid });
      ev.push({ e: 'helped', id: a.id, done, x: x + .5, y, pid }); break;
    }
    case 'fix': { const g = gearOf(s, a.kind, p); if (!g || g.water || left(s, a.kind, p) >= g.uses) break; const c = boon(s, 'tongs') ? {} : { [g.fix]: 1 }; if (!canPay(s, c, p)) { no('Not enough ' + missing(s, c, p)); break; } pay(s, c, p); delete s.wear[idOf(s, a.kind, p)]; ev.push({ e: 'fix', kind: a.kind, pid }); break; }
    // Which pickaxe or blade is in hand. Everything else about the bag: moving slots, storing in a chest, throwing away.
    case 'unhand': { p.bare = !!a.on; if (p.bare) p.mine = p.foe = null; break; } // hands left empty on purpose: no swinging at what comes close
    case 'hold': { const I = R.ITEMS[a.item]; if (!I?.gear || !(s.inv[a.item] > 0)) break; p.aim = I.gear === 'sling' ? I.n : 0; if (p.aim) p.mine = null; else p[I.gear === 'tool' ? 'pick' : 'blade'] = I.n; break; }
    case 'wear': { // { item } puts it on, { slot } takes that slot off. { on } is the older way, for the coat.
      let slot = a.slot, i = a.item || null; if (a.on != null) { slot = 'coat'; i = a.on ? wears(s, {}, 'coat') || (s.inv.coat ? 'coat' : null) : null; if (a.on && !i) break; } if (i) { if (!Object.hasOwn(R.ARMOR, i) || !s.inv[i]) break; slot = R.ARMOR[i].slot; } if (!R.WORN_IN.includes(slot)) break; if (wears(s, p, slot) === i) break;
      const was = p['w' + slot], off = s.coatOff; p['w' + slot] = i || ''; if (slot === 'coat') s.coatOff = !i; if (kinds(s) > roomIn(s)) { p['w' + slot] = was; s.coatOff = off; no('Your bag is full'); break; }
      tidy(s); p.hp = Math.min(p.hp, heartsOf(s, p)); ev.push({ e: 'wear', on: !!i, item: i, set: setOf(s, p), pid }); break; }
    // The hotbar stays the way you set it. A chest that is sorted stays sorted.
    case 'sort': {
      if (a.id != null) { const m = s.machines[a.id]; if (m?.box) m.sorted = !!a.on; break; }
      tidy(s); const l = s.bag.slice(R.HOT).filter(Boolean).sort(R.byKind); for (let n = R.HOT; n < roomIn(s); n++) s.bag[n] = l[n - R.HOT] ?? null; break;
    }
    case 'lug': Pk.lug(s, p, pid, ev); break; // a friend's backpack, up or down
    case 'swap': { const ok = n => Number.isInteger(n) && n >= 0 && n < roomIn(s); if (ok(a.a) && ok(a.b)) { tidy(s); const b = s.bag; [b[a.a], b[a.b]] = [b[a.b], b[a.a]]; } break; }
    case 'stow': {
      const m = s.machines[a.id], i = a.item; if (!m?.box || !Object.hasOwn(R.ITEMS, i) || (!a.out && wornBy(s).has(i))) break; { const w = shutTo(s, p, m, near); if (w) { no(w); break; } }
      if (a.out) { if (!(m.box[i] > 0)) break; if (!canCarry(s, i)) { no('Your bag is full'); break; } const n = Math.min(m.box[i], R.SINGLE(i) ? 1 : fits(s, i, some(m.box[i], a.half))); s.inv[i] = (s.inv[i] || 0) + n; Lk.take(m, i, n); }
      else { if (!(s.inv[i] > 0)) break; if (Vt.is(m)) { const n = Lk.put(m, i, R.SINGLE(i) ? 1 : some(s.inv[i], a.half)); if (!n) { no(Vn.isFull(i) ? 'Cells go in a drive' : !m.net.cells.length ? 'It needs a drive with cells' : 'No room. Add a cell'); break; } s.inv[i] -= n; } else { if (!Object.hasOwn(m.box, i) && Object.keys(m.box).length >= R.chestRoom(m)) { no('This chest is full'); break; } const n = R.SINGLE(i) ? 1 : some(s.inv[i], a.half); m.box[i] = (m.box[i] || 0) + n; s.inv[i] -= n; } }
      ev.push({ e: 'stow', id: m.id, out: !!a.out, pid }); break;
    }
    case 'lock': { // an item locked to a chest keeps its slot there
      const m = Object.hasOwn(s.machines, a.id) && s.machines[a.id], i = a.item; if (!m?.box || Vt.is(m) || typeof i !== 'string' || !Object.hasOwn(R.ITEMS, i) || (a.on && !Object.hasOwn(m.box, i) && !(s.inv[i] > 0))) break; if (!near(m.x, m.y) && !Mg.pocketOpen(s, p)) { no('Walk closer to the chest'); break; }
      const why = Lk.set(m, i, !!a.on, R.chestRoom(m)); if (!why) Mc.agree(s, m); if (why) no(why); else ev.push({ e: 'lock', id: m.id, item: i, on: !!a.on, pid }); break;
    }
    case 'putaway': { // everything a chest close by already holds goes into it. What is in the hotbar stays in hand.
      const c = a.id != null && Object.hasOwn(s.machines, a.id) && s.machines[a.id]; if (a.id != null) { if (!c?.box) break; const w = shutTo(s, p, c, near); if (w) { no(w); break; } }
      const l = toPutAway(s, p, c); for (const [i, m] of l) s.inv[i] -= Lk.put(m, i, s.inv[i]); tidy(s); ev.push({ e: 'putaway', n: l.length, chests: new Set(l.map(x => x[1].id)).size, ...(c ? { one: true } : {}), pid }); break;
    }
    case 'sleep': {
      const m = s.machines[a.id]; if (m?.kind !== 'cot') break; if (!near(m.x, m.y)) { no('Walk closer to the bed'); break; } if (hour(s) < R.DAY.dusk) { no('It is still light out'); break; } if (bossAt(s, p) || s.foes.some(f => f.hp > 0 && f.st !== 'sleep' && Math.hypot(f.x - p.x, f.y - p.y) < 7)) { no('Not with something this close'); break; }
      s.shift = ((s.shift || 0) + (1 - hour(s)) * R.DAY.secs) % R.DAY.secs; for (const q of Object.values(s.players)) q.hp = heartsOf(s, q); ev.push({ e: 'slept', x: m.x, y: m.y, by: pid }); break;
    }
    case 'tuck': { // a sleeping bundle into a nest
      const m = s.machines[a.id], P = R.PETS; if (m?.kind !== 'nest' || m.pet || typeof a.pet !== 'string' || !Object.hasOwn(P, a.pet) || !(s.inv['nap' + a.pet] > 0)) break; if (!near(m.x, m.y)) { no('Walk closer to the nest'); break; }
      s.inv['nap' + a.pet]--; m.pet = a.pet; m.left = R.NEST.secs; ev.push({ e: 'load', x: m.x, y: m.y, n: 1 }); break;
    }
    case 'pet': { // who comes along; '' for nobody
      if (a.pet === '') { p.pet = ''; break; } if (typeof a.pet !== 'string' || !Object.hasOwn(s.pets || {}, a.pet)) break; p.pet = a.pet; p.petAt = s.time + 1; ev.push({ e: 'petin', kind: a.pet, pid }); break;
    }
    case 'teach': { const q = typeof a.pet === 'string' && Object.hasOwn(s.pets || {}, a.pet) && s.pets[a.pet]; if (!q || ![2, 4].includes(a.lv) || ![0, 1].includes(a.n) || petLevel(q) < a.lv) break; q['p' + a.lv] = a.n; ev.push({ e: 'taught', kind: a.pet, pid }); break; }
    // The first choice is free anywhere, and in a new world it comes with something to start on. Changing it takes the beacon and a few bars.
    case 'class': {
      if (!Object.hasOwn(R.CLASSES, a.skill) || p.main === a.skill) break; const K = a.skill, first = !p.main;
      if (Math.hypot(p.x - R.BEACON.x - .5, p.y - R.BEACON.y - .5) > R.MAIN.near) { no(`Stand by the beacon to ${first ? 'pick a' : 'change your'} class`); break; } if (!first) { const c = classCost(s); if (!canPay(s, c, p)) { no('Not enough ' + missing(s, c, p)); break; } pay(s, c, p); }
      p.main = K; if (p.skills[K] < R.LEVELS[0]) { p.skills[K] = R.LEVELS[0]; ev.push({ e: 'level', skill: K, level: 1, pid }); }
      ev.push({ e: 'class', skill: K, first, pid }); break;
    }
    case 'brew': { // two of each into the kettle, three meals out after a while. They wait in the kettle, and come along when someone with room walks by.
      const m = s.machines[a.id], T = R.TASTES; if (m?.kind !== 'kettle' || ![a.a, a.b].every(i => typeof i === 'string' && Object.hasOwn(T, i))) break; if (!near(m.x, m.y)) { no('Walk closer to the kettle'); break; }
      const Q = kettleFor(p), [x, y] = R.sameMeal(a.a, a.b), c = {}; for (const i of [x, y]) c[i] = (c[i] || 0) + Q.each; if (!Ke.room(m, Q.makes)) { no('Take out what is waiting in the kettle first'); break; } if (!canPay(s, c)) { no('Not enough ' + missing(s, c) + inBag(s, p, c)); break; }
      for (let k = Math.max(1, Math.min(Ke.HOLD, Math.floor(a.n) || 1)); k-- > 0 && Ke.room(m, Q.makes) && canPay(s, c);) { pay(s, c); Ke.add(m, { a: x, b: y, n: Q.makes, each: Q.each }); tidy(s); learn(s, pid, 'cooking', 12, 5, ev, 'm_' + x + y); } const id = x + '+' + y, first = !s.tried?.[id]; (s.tried ||= {})[id] = 1; ev.push({ e: 'brew', x: m.x, y: m.y, id: m.id, a: x, b: y, first, pid }); break;
    }
    case 'simmer': { // an electric kettle keeps cooking one meal, the way this cook makes it. Without a and b it stops.
      const m = s.machines[a.id]; if (m?.kind !== 'kettle' || !(m.v > 0)) break; if (a.a == null) { delete m.dish; break; } if (![a.a, a.b].every(i => typeof i === 'string' && Object.hasOwn(R.TASTES, i))) break;
      const Q = kettleFor(p), [x, y] = R.sameMeal(a.a, a.b); m.dish = { a: x, b: y, n: Q.makes, each: Q.each }; break;
    }
    case 'drop': { // out of the bag and onto the closest free floor, for anyone. Gear goes one at a time, everything else as a whole stack.
      const i = a.item; if (!Object.hasOwn(R.ITEMS, i) || !(s.inv[i] > 0) || wornBy(s).has(i)) break; if (p.ride) { no('Not on the way somewhere'); break; }
      const n = R.SINGLE(i) ? 1 : some(s.inv[i], a.half), [x, y] = floorBy(s, p); s.inv[i] -= n; s.drops.push({ item: i, n, x, y, age: 0, by: pid, ...(s.inv[i] || s.wear[i] == null ? {} : { w: s.wear[i] }) }); tidy(s); ev.push({ e: 'dropped', item: i, n, x, y, pid }); break;
    }
    case 'vorder': case 'vcancel': { const m = Object.hasOwn(s.machines, a.id ?? '') && s.machines[a.id]; if (m) Vt.act(s, m, a, p, pid, ev, { no, near }); break; }
    case 'vcell': { const m = Object.hasOwn(s.machines, a.id ?? '') && s.machines[a.id]; if (m) Vn.act(s, m, a, pid, ev, { no, near, give: (i, n) => give(s, i, n, p.x, p.y, ev, pid), canPay: c => canPay(s, c, p), pay: c => pay(s, c, p) }); break; }
    case 'pick': { const m = Object.hasOwn(s.machines, a.id ?? '') && s.machines[a.id]; if (!m?.box) break; if (!near(m.x, m.y)) { no('Walk closer to the chest'); break; } Pp.act(s, m, a); break; } // what one side of a pipe may take out
    case 'trash': case 'untrash': case 'eats': { const m = Object.hasOwn(s.machines, a.id ?? '') && s.machines[a.id]; if (m) Tr.act(s, m, a, pid, ev, { no, near, some, worn: i => wornBy(s).has(i), give: (i, n) => give(s, i, n, p.x, p.y, ev, pid) }); break; }
    case 'toss': { if (!Object.hasOwn(R.ITEMS, a.item) || !(s.inv[a.item] > 0) || R.KEEP(a.item)) break; s.inv[a.item] = 0; ev.push({ e: 'toss', item: a.item, pid }); break; }
    case 'sword': {
      const up = R.nextBlade(s.sword), T = R.SWORDS[up]; if (!T || !unlocked(s, T)) break; if (!atBench(s, p)) { no('Walk to a workbench first'); break; }
      if (!canPay(s, T.cost, p)) { no('Not enough ' + missing(s, T.cost, p)); break; } pay(s, T.cost, p); s.sword = up; tidy(s); p.blade = s.sword; ev.push({ e: 'sword', level: s.sword, x: p.x, y: p.y, pid }); break;
    }
    case 'till': {
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y) || !s.inv.hoe) break; if (!near(a.x, a.y)) { no('Walk closer first'); break; }
      const why = whyNotTill(s, a.x, a.y); if (why) { no(why); break; } if (worn(s, 'hoe')) { no('The hoe is worn out. Mend it in your bag'); break; } wearOut(s, 'hoe', ev, pid); delete s.nodes[key(a.x, a.y)]; s.beds[key(a.x, a.y)] = { crop: null, t: 0, wet: 0 }; ev.push({ e: 'till', x: a.x, y: a.y }); break;
    }
    case 'untill': { const k = key(a.x, a.y), b = s.beds[k]; if (!b || b.crop || !near(a.x, a.y)) break; delete s.beds[k]; bare(s, a.x, a.y); ev.push({ e: 'untill', x: a.x, y: a.y }); break; }
    case 'sow': {
      const C = R.CROPS[a.kind]; if (!C?.seed || !Number.isInteger(a.x) || !Number.isInteger(a.y)) break; if (!near(a.x, a.y)) { no('Walk closer first'); break; }
      const why = whyNotSow(s, a.kind, a.x, a.y); if (why) { no(why); break; } s.inv[C.seed]--; s.beds[key(a.x, a.y)] = { crop: a.kind, t: C.secs / more(p, 'farming'), wet: levelOf(p, 'farming') >= 5 ? R.SOAK : 0 }; learn(s, pid, 'farming', 1, 1, ev); ev.push({ e: 'sow', x: a.x, y: a.y, kind: a.kind }); break;
    }
    case 'rich': {
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y)) break; if (!near(a.x, a.y)) { no('Walk closer first'); break; }
      const why = whyNotRich(s, a.x, a.y); if (why) { no(why); break; } s.inv.compost--; s.beds[key(a.x, a.y)].rich = 1; learn(s, pid, 'farming', 1, 3, ev); ev.push({ e: 'rich', x: a.x, y: a.y }); break;
    }
    case 'harvest': {
      const k = key(a.x, a.y), b = s.beds[k]; if (!b?.crop || b.t > 0 || !inReach(s, p, a.x, a.y)) break;
      reap(s, p, pid, a.x, a.y, ev);
      break;
    }
    case 'water': { Wc.act(s, p, pid, a, ev, { no, near }); break; }
    case 'home': { if (!s.inv.homespark || p.ride || p.warpAt != null) break; if (bossAt(s, p)) { no(BIG); break; } p.mine = p.foe = p.line = null; p.dx = p.dy = 0; p.warpAt = s.time; ev.push({ e: 'mirror', pid, x: p.x, y: p.y }); break; }
    case 'drink': { Po.drink(s, p, pid, a.kind, ev, { no, dining, hearts: heartsOf, more: (s, p) => nose(p) + (boon(s, 'ladle') ? 1 : 0) }); break; }
    case 'eat': { const F = Object.hasOwn(R.FOOD, a.kind) && R.FOOD[a.kind]; if (!F || a.kind === 'lunch' || !s.inv[a.kind]) break; if (Hu.stuffed(p) && !(F.mana && Mg.manaOf(s, p) < Mg.manaMax(s)) && !R.mealOf(a.kind) && !R.DISHES[a.kind]) { no('You could not eat another bite'); break; } s.inv[a.kind]--; if (F.mana) p.mana = Mg.manaMax(s); const L = boon(s, 'ladle');
      for (const q of Object.values(s.players)) if (q === p || (levelOf(p, 'cooking') >= 20 && Math.hypot(q.x - p.x, q.y - p.y) <= 4)) Hu.feed(q, a.kind, (L ? 2 : 1) * more(p, 'cooking')); if (R.mealOf(a.kind)) { eatLunch(s, p, pid, L, ev, R.mealOf(a.kind)); shareTable(s, p, ev); break; } if (R.DISHES[a.kind]) { p.meal = a.kind; p.until = s.time + R.mealSecs(a.kind) * (L ? 2 : 1) * more(p, 'cooking'); } p.fed = Math.max(p.fed, F.fed * (L ? 2 : 1) * more(p, 'cooking')); shareTable(s, p, ev); ev.push({ e: 'eat', kind: a.kind, x: p.x, y: p.y, pid }); break; }
    case 'gulp': Gulp.act(s, p, pid, a, ev, { no, rand, teach: n => learn(s, pid, 'fishing', n, 5, ev), give: (i, n) => give(s, i, n, p.x, p.y, ev, pid) }); break;
    case 'cast': {
      if (!s.inv.rod || !Number.isFinite(a.x) || !Number.isFinite(a.y) || p.line) break;
      if (s.drift && levelOf(p, 'fishing') >= 5 && Math.hypot(s.drift.x - a.x, s.drift.y - a.y) < 2.2) { catchDrift(s, ev, p); learn(s, pid, 'fishing', R.FISH.xp, 5, ev); break; }
      if (tileAt(s, Math.floor(a.x), Math.floor(a.y)) && !Br.bridgeAt(s, Math.floor(a.x), Math.floor(a.y))) { no('Cast into the clouds or a lake'); break; } { const why = Pl.tooSmall(s, a.x, a.y); if (why) { no(why); break; } } if (Math.hypot(a.x - p.x, a.y - p.y) > R.CASTS[rodOf(s)]) { no('Too far. Cast closer to the edge'); break; }
      const [w0, w1] = R.FISH.wait; p.mine = null; p.face = Math.sign(a.x - p.x) || 1; p.line = { x: a.x, y: a.y, t: (w0 + rand(s) * (w1 - w0)) * (worn(s, 'rod') ? R.WORN : 1) * (levelOf(p, 'fishing') >= 20 ? .5 : 1) * R.BITES[rodOf(s)] / more(p, 'fishing') * (dining(s, p, 'lure') || p.call > s.time ? .5 : 1) * (night(s) > .5 ? R.DAY.bite : 1) * (Pl.poured(s, Math.floor(a.x), Math.floor(a.y)) ? R.POOL.slow : 1), bite: false }; if (s.inv.bait > 0) { p.line.bait = true; p.line.t *= R.BAIT.wait; } ev.push({ e: 'cast', x: a.x, y: a.y, pid }); break;
    }
    case 'net': {
      const c = crabs(s).find(c => c.id === a.id); if (!c) break; if (!s.inv.net) { no('You need a crab net. A workbench can make one'); break; } if (Math.hypot(c.x - p.x, c.y - p.y) > R.CRAB.near) { no('It got away'); break; } if (!canCarry(s, 'crab')) { no('Your bag is full'); break; }
      (s.crabs ||= {})[c.id] = s.time + R.CRAB.back; const id = c.region + 'k', first = !s.fish?.[id]; (s.fish ||= {})[id] = 1; p.face = Math.sign(c.x - p.x) || 1; p.swing = .25; give(s, 'crab', 1, p.x, p.y, ev, pid); learn(s, pid, 'fishing', R.FISH.xp, 5, ev, 'f_' + id); ev.push({ e: 'caught', item: 'crab', n: 1, fish: id, first, x: c.x, y: c.y, pid }, { e: 'gain', item: 'crab', n: 1, x: p.x, y: p.y - .6, pid }); break;
    }
    case 'reel': {
      const l = p.line; if (!l || (l.fish && !a.drop)) break; p.line = null; if (!l.bite || l.fish) { ev.push({ e: 'reel', pid }); break; } const bait = l.bait && s.inv.bait > 0; if (bait) s.inv.bait--;
      const { region, lake, pool } = watersAt(s, l.x, l.y), reef = region === 'reef' && !pool; let v = rand(s), got = null; for (const o of R.GOODS[region]) if ((v -= o[2]) < 0) { got = o; break; } if (pool) got = Pl.plain(region, got); got = Mk.snagged(s, got || ['fish', 1], rand, levelOf(p, 'fishing'));
      const known = R.CHEST.metals.filter(k => s.found[R.METALS[k].needs]); if (!pool && levelOf(p, 'fishing') >= 15 && known.length && rand(s) < R.CHEST.odds) { const item = known[Math.floor(rand(s) * known.length)]; give(s, item, R.CHEST.n, p.x, p.y, ev, pid); ev.push({ e: 'sunken', item, n: R.CHEST.n, first: Fb.fished(s, item), pid }, { e: 'gain', item, n: R.CHEST.n, x: p.x, y: p.y - 1.2, pid }); }
      if (reef) { if (got[0] !== 'pearl' && ++s.noPearl >= R.FISH.pity) got = ['pearl', 1]; if (got[0] === 'pearl') s.noPearl = 0; } const n = got[1] * (levelOf(p, 'fishing') >= 10 ? 2 : 1) * (sky(s) === 'shoal' ? 2 : 1);
      wearOut(s, 'rod', ev, pid); if (got[0] !== 'fish') { give(s, got[0], n, p.x, p.y, ev, pid); learn(s, pid, 'fishing', R.FISH.xp, 5, ev, 'f_' + got[0]); ev.push({ e: 'caught', item: got[0], n, first: Fb.fished(s, got[0]), x: l.x, y: l.y, pid }, { e: 'gain', item: got[0], n, x: p.x, y: p.y - .6, pid }); break; }
      // Which fish: a prize now and then, a night fish only after dark, and whatever is not in the book yet a little sooner.
      const w = region + (lake || pool ? 'l' : 'c'), had = k => s.fish?.[w + k]; if (!pool) s.noPrize = (s.noPrize | 0) + 1; let k = 'd'; // prizes stay in lakes and clouds
      const trophy = levelOf(p, 'fishing') >= 25 ? 2 : 1; if (pool || s.noPrize < R.PRIZE.pity / trophy && rand(s) >= (R.PRIZE.odds + (bait ? R.BAIT.prize : 0) + R.PRIZE.rod * rodOf(s) + R.PRIZE.level * levelOf(p, 'fishing') / 5) * trophy * (sky(s) === 'shoal' ? 2 : 1)) { const pot = R.ODDS.map((o, i) => (i === 2 && night(s) <= .5 ? 0 : o * (had(R.KEYS[i]) ? 1 : 2))); let q = rand(s) * pot.reduce((a, b) => a + b, 0), i = 0; while (i < 2 && (q -= pot[i]) >= 0) i++; if (!pot[i]) i = 0; k = R.KEYS[i]; }
      const id = w + k, F = R.FISHES[id], cm = Math.max(1, Math.round(F.size * (.75 + (rand(s) + rand(s)) * .3)));
      // Prizes fight back. One that gets away is on the line again within a few bites.
      if (F.kind === 3) { s.noPrize = R.PRIZE.pity - R.FIGHT.back; p.mine = null; p.line = { x: l.x, y: l.y, bite: true, fish: id, cm, at: s.time, since: s.time, on: false, got: R.FIGHT.from, strain: 0, slack: R.FIGHT.slack[rodOf(s)] * (worn(s, 'rod') ? R.FIGHT.worn : 1) * (1 - R.EACH.fishing * levelOf(p, 'fishing')) }; ev.push({ e: 'hooked', fish: id, x: l.x, y: l.y, pid }); break; }
      land(s, p, pid, l, id, cm, ev); break;
    }
    case 'pull': { const l = p.line, on = !!a.on; if (!l?.fish || l.on === on) break; const f = tug(l, s.time); l.got = f.got; l.strain = f.strain; l.since = s.time; l.on = on; break; }
    case 'travel': {
      const m = s.machines[a.id], o = stops(s, a.id).find(q => q.id === a.to); if (!o || p.ride) break; if (Math.hypot(p.x - m.x - .5, p.y - m.y - .5) > 3) { no('Walk up to it first'); break; }
      const q = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([x, y]) => [o.x + x, o.y + y]).find(([x, y]) => tileAt(s, x, y) && !machineAt(s, x, y) && !isBeacon(x, y)); if (!q) { no('There is no room to land there'); break; }
      const v = MACHINES[m.kind].travel.speed, d = Math.hypot(q[0] - p.x, q[1] - p.y); p.mine = p.foe = p.line = null; p.ride = { x0: p.x, y0: p.y, x1: q[0] + .5, y1: q[1] + .5, t: 0, d: v ? Math.max(.5, d / v / (boon(s, 'tully') ? 2 : 1)) : .35, kind: m.kind }; ev.push({ e: 'ride', kind: m.kind, pid, x: p.x, y: p.y }); break;
    }
    case 'fight': { if (s.foes.some(f => f.id === a.id)) { p.foe = a.id; p.mine = null; } break; }
    case 'rematch': { // a second fight: health to match the blade you own, and a boss that rages from the first moment
      const k = a.kind, Q = Object.hasOwn(R.REMATCH, k) && R.REMATCH[k]; if (!Q || !recalls(s).includes(k)) break; const [x, y] = recallAt(k); if (Math.hypot(p.x - x - .5, p.y - y - .5) > 3.2) { no('Walk closer to the stone'); break; } if (cuts(s) < R.FOES[k].blade) { no(`Bring ${R.bladeFor(k)}`); break; }
      if (!s.paid?.[k]) { if (!canPay(s, Q.cost, p)) { no('Not enough ' + missing(s, Q.cost, p)); break; } pay(s, Q.cost, p); (s.paid ||= {})[k] = true; }
      const hp = Q.hits * (R.grown(R.SWORDS[bestOf(s, 'sword')], s.sword) || {}).dmg * crowd(s), f = { id: s.nextId++, isle: R.BOSSES[k].isle, kind: k, x: x + .5, y: y + .5, st: 'wake', t: 1.6, hp, max: hp, again: true, kx: 0, ky: 0, hurt: 0, dx: 0, dy: 0, rocks: [] }; setPart(f, 0); s.foes = s.foes.filter(o => o.isle !== f.isle); s.foes.push(f); ev.push({ e: 'boss', kind: k, x: f.x, y: f.y }); break; }
    case 'guard': { if (wears(s, p, 'shield') !== 'buckler' || p.ride || s.time - (p.guardAt ?? -99) < R.SHIELD.again) break; p.guardAt = s.time; p.line = null; p.dash = 0; ev.push({ e: 'guard', pid, x: p.x, y: p.y }); break; }
    case 'dash': { if (guarding(s, p)) break; const l = Math.hypot(a.dx, a.dy); if (levelOf(p, 'combat') < 5 || p.dashIn > 0 || !(l > .1)) break; p.dash = .2; p.dashIn = .9; p.safe = Math.max(p.safe, .4); p.cut = []; p.ddx = a.dx / l; p.ddy = a.dy / l; p.line = null; if (temper(s, 'sword') === 'msand') p.ghost = { x: p.x, y: p.y, t: 2 }; ev.push({ e: 'dash', pid, x: p.x, y: p.y }); break; }
    case 'craft': {
      const I = Object.hasOwn(R.ITEMS, a.kind) && R.ITEMS[a.kind]; if (I && (I.gear === 'tool' || I.gear === 'sword')) { // another of a pickaxe or blade that was made before, as a spare or for a friend
        const T = (I.gear === 'tool' ? TOOLS : R.SWORDS)[I.n]; const side = I.gear === 'sword' && T.side; if (I.n > s[I.gear] + (side ? 1 : 0) || !unlocked(s, T)) break; if (!atBench(s, p)) { no('Walk to a workbench first'); break; } if (!canPay(s, T.cost, p)) { no('Not enough ' + missing(s, T.cost, p)); break; }
        if (!canCarry(s, a.kind)) { no('Your bag is full'); break; } pay(s, T.cost, p); if (!(s.inv[a.kind] > 0)) delete s.wear[a.kind]; s.inv[a.kind] = (s.inv[a.kind] || 0) + 1; if (I.n > s[I.gear]) { s.sword = s.kit.sword = I.n; p.blade = I.n; } tidy(s); if (side && !s.had?.[a.kind]) ev.push({ e: 'sword', level: I.n, x: p.x, y: p.y, pid }); ev.push({ e: 'craft', kind: a.kind, n: 1 }, { e: 'gain', item: a.kind, n: 1, x: p.x, y: p.y - 1, pid }); break; }
      if (a.v != null) { const P = Ti.recipe(s, a.kind, a.v, p), id = R.tierItem(a.kind, a.v); if (!P) break; if (!atBench(s, p)) { no('Walk to a workbench first'); break; } if (!canPay(s, P.cost, p)) { no('Not enough ' + missing(s, P.cost, p)); break; } if (!canCarry(s, id)) { no('Your bag is full'); break; }
        for (let v = 0; v < a.v; v++) (s.had ||= {})[R.kitOf(a.kind, v)] = 1; pay(s, P.cost, p); s.inv[id] = (s.inv[id] || 0) + 1; tidy(s); ev.push({ e: 'craft', kind: a.kind, n: 1, v: a.v }, { e: 'gain', item: id, n: 1, x: p.x, y: p.y - 1, pid }); break; }
      const C = Object.hasOwn(R.CRAFT, a.kind) && R.CRAFT[a.kind]; if (!C || !unlocked(s, C) || (R.ONLY(a.kind) && total(s, a.kind))) break; if (C.once) a = { ...a, n: 1 };
      if (!C.hand && !atBench(s, p)) { const q = a.at == null ? 0 : shortAt(s, p, a.at, a.kind); if (!q) { no('Walk to a workbench first'); break; } a = { ...a, n: Math.min(a.n, Math.ceil(q / (C.n || 1))) }; }
      if (R.ITEMS[a.kind].wonder) { if (Wo.has(s, a.kind)) break; if (!canPay(s, C.in, p)) { no('Not enough ' + missing(s, C.in, p)); break; } pay(s, C.in, p); (s.wonders ||= {})[a.kind] = 1; (s.had ||= {})[a.kind] = 1; tidy(s); ev.push({ e: 'craft', kind: a.kind, n: 1 }, { e: 'gain', item: a.kind, n: 1, x: p.x, y: p.y - 1, pid }); break; } // on for good
      if (R.ITEMS[a.kind].pack) { // a backpack goes straight on, and takes the place of the last one
        const n = R.ITEMS[a.kind].pack; if (n !== (s.pack | 0) + 1) break; if (!canPay(s, C.in, p)) { no('Not enough ' + missing(s, C.in, p)); break; } pay(s, C.in, p); s.pack = n; tidy(s); ev.push({ e: 'pack', n, slots: roomIn(s), x: p.x, y: p.y, pid }); break; }
      if (R.ITEMS[a.kind].glass) { const n = R.ITEMS[a.kind].glass; if (n !== (s.magic?.glass | 0) + 1) break; if (!canPay(s, C.in, p)) { no('Not enough ' + missing(s, C.in, p)); break; } pay(s, C.in, p); Mg.craftGlass(s, n, ev, p, pid); break; } // it goes straight into Wick's lantern
      if (R.ITEMS[a.kind].rod) { const n = R.ITEMS[a.kind].rod; if (n !== rodOf(s) + 1) break; if (!total(s, 'rod')) { no('Make a fishing rod first'); break; } if (!canPay(s, C.in, p)) { no('Not enough ' + missing(s, C.in, p)); break; } pay(s, C.in, p); s.rod = n; ev.push({ e: 'rod', n, x: p.x, y: p.y, pid }); break; } // it takes the old one's place
      const costOf = () => [C.in, ...(C.or || [])].find(c => canPay(s, c, p)) || C.in, first = costOf(); // some things can be made in more ways than one
      if (canPay(s, first, p) && !canCarry(s, a.kind) && !Object.keys(first).some(i => s.inv[i] > 0 && s.inv[i] <= first[i])) { no('Your bag is full'); break; }
      let n = 0; while (n < Math.min(99, a.n) && canPay(s, costOf(), p)) { pay(s, costOf(), p); if (R.SINGLE(a.kind) && !(s.inv[a.kind] > 0)) delete s.wear[a.kind]; s.inv[a.kind] += C.n; n++; }
      if (n) for (const i in C.also || {}) { give(s, i, C.also[i] * n, p.x, p.y, ev, pid); ev.push({ e: 'gain', item: i, n: C.also[i] * n, x: p.x, y: p.y - .4, pid }); }
      if (n && R.ARMOR[a.kind]) { p['w' + R.ARMOR[a.kind].slot] = a.kind; if (R.ARMOR[a.kind].slot === 'coat') s.coatOff = false; tidy(s); }
      if (n) ev.push({ e: 'craft', kind: a.kind, n: n * C.n }, { e: 'gain', item: a.kind, n: n * C.n, x: p.x, y: p.y - 1, pid }); else no('Not enough ' + missing(s, C.in, p)); break;
    }
    case 'mine': {
      if (a.x == null) { p.mine = null; break; }
      if (!Number.isInteger(a.x) || !Number.isInteger(a.y) || !inReach(s, p, a.x, a.y)) break;
      const k = key(a.x, a.y), n = s.nodes[k]; if (a.floor && blockAt(s, k) === 'turf' && !n?.gen && !(Gd.isOwn(s, a.x, a.y) && Gd.whyStays(s, a.x, a.y))) { if (p.mine !== k || !p.dig) p.floor = 3; p.mine = k; p.dig = true; p.aim = 0; p.foe = null; p.line = null; break; } p.dig = false;
      if (n?.k && (n.t <= 0 || n.gen)) { if (sealed(s, n.k)) { const L = R.LOCKS[n.k]; no(`Sealed. Beat ${L.n - (s.locks[n.k] || 0)} more ${L.what} to open it`); break; } if (NODES[n.k].tool > bestOf(s, 'tool')) { no('Needs ' + TOOLS[NODES[n.k].tool].name.toLowerCase() + (NODES[n.k].tool <= s.tool ? ', and yours is in a chest' : '')); break; } { const w = Far.dull(s, k, n); if (w) { no(w); break; } } if (p.mine !== k) p.cd = Math.min(p.cd, .1); p.aim = 0; p.mine = k; p.foe = null; p.line = null; }
      else if (a.floor && Gd.isOwn(s, a.x, a.y) && Gd.whyStays(s, a.x, a.y)) no(Gd.whyStays(s, a.x, a.y)); else if (a.floor && blockAt(s, k)) { if (p.mine !== k) { p.mine = k; p.floor = 3; } }
      break;
    }
    case 'repair': {
      const r = R.REPAIRS[s.stage]; if (!r) break;
      if (!near(BEACON.x, BEACON.y, 4)) { no('Walk to the beacon first'); break; }
      if (!canPay(s, r.cost, p)) { no('Not enough ' + missing(s, r.cost, p)); break; }
      pay(s, r.cost, p); p.safe = Math.max(p.safe || 0, 15); /* nothing can hurt whoever is watching the light spread */ s.stage++; if (s.stage === R.WON) s.stats.wonAt = s.time;
      ev.push({ e: 'repair', stage: s.stage }); break;
    }
  }
  return ev;
}
// Breaking land, yours or the island's. Refused, with a reason, if it would strand anyone or anything.
// Everything growing on a block comes off and drops what it always drops. A sapling comes back whole, and an unripe crop gives back its seed.
function clear(s, x, y, p, ev) {
  const k = key(x, y), pid = Object.keys(s.players).find(i => s.players[i] === p), b = s.beds[k], n = s.nodes[k];
  if (b) { const C = R.CROPS[b.crop]; if (C && b.t <= 0) reap(s, p, pid, x, y, ev); else if (C?.seed) drop(s, C.seed, 1, p.x, p.y); delete s.beds[k]; }
  if (n?.k && n.t <= 0) hit(s, k, 999, ev, null, pid, true); if (young(s, x, y)) drop(s, 'sapling', 1, p.x, p.y); delete s.nodes[k];
}
function breakTile(s, x, y, p, ev, no) {
  const a = { x, y }; do {
      const k = key(a.x, a.y), kind = blockAt(s, k), over = kind === 'bridge', own = Gd.isOwn(s, a.x, a.y), stays = own && Gd.whyStays(s, a.x, a.y);
      if (!kind) { no('Nothing to take back'); break; } if (stays) { no(stays); break; }
      if (!over && Pl.poured(s, a.x, a.y)) { no('Scoop up the water first'); break; }
      if (machineAt(s, a.x, a.y)) { no('Pick up the machine first'); break; }
      if (Object.values(s.players).some(q => Math.abs(q.x - a.x - .5) < .8 && Math.abs(q.y - a.y - .5) < .8)) { no('Someone is standing here'); break; }
      const before = reachable(s), after = reachable(s, k);
      if ((!(over && s.bridges[k] === 2) && after.size < before.size - 1) || (own && Gd.splits(s, a.x, a.y))) { no('That would cut off land behind it'); break; }
      if (!over && leans(s, k)) { no('Planks are leaning on this'); return; }
      if (!over) { const pid = Object.keys(s.players).find(i => s.players[i] === p); for (const f of Wild.wilds(s)) if (f.k === k && !f.dig) Wild.pick(s, p, pid, f.id, ev, lend(s, pid, ev), true); }
      if (kind === 'turf') clear(s, a.x, a.y, p, ev); if (s.nodes[k]?.planted) { no(young(s, a.x, a.y) ? 'Pull up the sapling first' : 'A tree has its roots here'); break; } if (s.beds[k]) { no('There is a garden bed here'); break; } if (s.floors[k]) { drop(s, s.floors[k], 1, p.x, p.y); delete s.floors[k]; } if (s.wires?.[k]) { for (const i of G.partsOf(s.wires[k])) drop(s, i, 1, p.x, p.y); delete s.wires[k]; G.pull(s, k); } T.liftPipe(s, k, i => drop(s, i, 1, p.x, p.y), ev); Vn.lift(s, k, (i, n) => drop(s, i, n, p.x, p.y), ev);
      for (const i in own ? { [Gd.backOf(kind)]: 1 } : TILES[kind].back || TILES[kind].cost) drop(s, i, 1, p.x, p.y); if (over) Br.lift(s, k); else { if (own) (s.dug ||= {})[k] = 1; delete s.tiles[k]; delete s.nodes[k]; } for (const o of s.drops) if (Math.floor(o.x) === a.x && Math.floor(o.y) === a.y) { o.x = p.x; o.y = p.y; } generators(s, ev);
      ev.push({ e: 'untile', x: a.x, y: a.y, kind }); if (!over && !own) Far.lifted(s, a.x, a.y, kind, ev);
  } while (false);
}
const SPROUT_T = s => R.SPROUT * (.5 + rand(s) * .7);
// What a furnace or pot has been given and not made yet: the batch it is on, then others in line.
export const costIn = (s, m, r) => { if (!r.in.coal || r.carbon || !G.strong(s, m)) return r.in; const { coal, ...rest } = r.in; return rest; };
export { line as lineUp }; export const addDry = (o, n) => { if (n) o.dry = (o.dry || 0) + n; };
export const young = (s, x, y) => { const n = s.nodes[key(x, y)]; return n?.k === 'tree' && !!n.planted && !n.nat && n.t > 0; };
// Puts n more in: on the batch it is making if that is the same, else in line behind it.
function line(m, r, n, dry) {
  if (!m.queue) { m.recipe = r; m.queue = n; m.left = 0; m.batch = n; m.next = []; delete m.dry; addDry(m, dry); return; }
  const l = m.next ||= [], last = l.at(-1); m.batch = (m.batch || 0) + n; if (!l.length && r === m.recipe) { m.queue += n; addDry(m, dry); } else if (last?.r === r) { last.n += n; addDry(last, dry); } else l.push({ r, n, ...(dry ? { dry } : {}) });
}
// Said when a chest close by has what the bag is short of: machines are loaded out of the bag.
const inBag = (s, p, c) => Object.keys(c).some(i => have(s, i) < c[i] && have(s, i, p) > have(s, i)) ? ' in your bag' : '';
const lacks = (s, m, k) => { const [a, b] = R.waysOf(k).map(w => costIn(s, m, RECIPES[w])), i = Object.keys(a).find(i => have(s, i) < a[i]); return !b || b[i] ? missing(s, a) : R.ITEMS[i].name.toLowerCase() + ' or ' + missing(s, b); };
// How many can be loaded out of the bag, all ways together.
export function canLoad(s, m, k) { const got = {}; let n = 0; for (const w of R.waysOf(k)) { const c = costIn(s, m, RECIPES[w]); for (const i in c) got[i] ??= have(s, i); while (n < 50 && Object.keys(c).every(i => got[i] >= c[i])) { for (const i in c) got[i] -= c[i]; n++; } } return n; }
// What it is making, in the player's words: steel is steel, whichever oil went in.
export const making = m => { const l = []; for (const o of m.queue ? [{ r: m.recipe, n: m.queue }, ...(m.next || [])] : []) { const r = R.baseOf(o.r); if (l.at(-1)?.r === r) l.at(-1).n += o.n; else l.push({ r, n: o.n }); } return l; };
// A foundry that pipes keep in steel. Dynamos on its line leave it some seed oil.
export const wantsOil = (s, m) => m.auto && m.kind === 'pot' && unlocked(s, RECIPES.steel) && mixes(m, RECIPES.steel);
export const loaded = m => (m.queue || 0) + (m.next || []).reduce((n, o) => n + o.n, 0);
const unmade = m => { const c = {}; for (const { r, n, dry = 0 } of m.queue ? [{ r: m.recipe, n: m.queue, dry: m.dry }, ...(m.next || [])] : []) for (const i in RECIPES[r].in) { const k = RECIPES[r].in[i] * (i === 'coal' ? Math.max(0, n - dry) : n); if (k) c[i] = (c[i] || 0) + k; } return c; };
function refundQueue(s, m, p, ev, pid) { const c = unmade(m); for (const i in c) give(s, i, c[i], p.x, p.y, ev, pid); m.queue = 0; m.left = 0; m.batch = 0; m.next = []; delete m.dry; delete m.early; }
// Broken blocks leave their goods on the ground for you to walk over.
const some = (n, half) => half ? Math.ceil(n / 2) : n; // half a stack, the bigger half if it is odd
// The closest free floor to put something down on: a step away, on the side Wick faces if there is a choice.
function floorBy(s, p) {
  const X = Math.floor(p.x), Y = Math.floor(p.y); let b = null, bd = 99; for (let y = Y - 3; y <= Y + 3; y++) for (let x = X - 3; x <= X + 3; x++) { const l = Math.hypot(x + .5 - p.x, y + .5 - p.y); if (l < R.DROP.near + .1 || !tileAt(s, x, y) || machineAt(s, x, y) || s.nodes[key(x, y)]?.k) continue; const d = l - (Math.sign(x + .5 - p.x) === (p.face || 1) && y === Y ? .6 : 0); if (d < bd) { bd = d; b = [x + .5, y + .5]; } }
  return b || [p.x, p.y];
}
function drop(s, item, n, x, y) {
  const o = s.drops.find(d => d.item === item && !d.by && Math.hypot(d.x - x, d.y - y) < .9); if (o) { o.n += n; return; }
  let a = x + (rand(s) - .5) * .7, b = y + (rand(s) - .5) * .5; if (!tileAt(s, Math.floor(a), Math.floor(b))) { a = x; b = y; }
  s.drops.push({ item, n, x: a, y: b, age: 0 }); if (s.drops.length > 150) { const k = s.drops.findIndex(d => canCarry(s, d.item) && !Vn.isFull(d.item)); if (k >= 0) { const d = s.drops.splice(k, 1)[0]; s.inv[d.item] = (s.inv[d.item] || 0) + d.n; } else if (s.drops.length > 400) s.drops.splice(s.drops.findIndex(d => !R.KEEP(d.item)), 1); }
}
// ---------- day and night, worked out from the clock alone. shift is the time slept away.
// The last boss's fire given back: the sun is lit, and the day turns so that night falls just as it has set. js/homeward.js shows it.
export function lightSun(s, ev) { if (s.stats.sunAt > 0) return; s.stats.sunAt = Math.max(1, s.time); s.shift = (((s.shift || 0) + ((R.DAY.night - hour(s) + 1) % 1) * R.DAY.secs - 26) % R.DAY.secs + R.DAY.secs) % R.DAY.secs; ev.push({ e: 'sunlit' }); }
export const hour = s => ((s.time + (s.shift || 0)) % R.DAY.secs) / R.DAY.secs;
export const night = s => { const h = hour(s), D = R.DAY; return h < D.dusk ? 0 : h < D.night ? (h - D.dusk) / (D.night - D.dusk) : h < D.dawn ? 1 : 1 - (h - D.dawn) / (1 - D.dawn); };
// ---------- things in the sky. One at a time; skyUntil and skyNext are moments on the clock.
export const sky = s => s.sky && s.skyUntil > s.time ? s.sky : null;
export function startSky(s, k, ev) { const E = R.SKIES[k]; s.sky = k; s.skyUntil = s.time + E.secs; s.stars = E.n || 0; (s.skies ||= {})[k] = 1; ev.push({ e: 'sky', kind: k }); }
function stepSky(s, ev) {
  const on = sky(s), ps = Object.values(s.players); if (!ps.length) return;
  if (on === 'stars' && s.stars > 0 && s.time > s.skyUntil - (s.stars * 13)) {
    s.stars--; const p = ps[Math.floor(rand(s) * ps.length)], spots = []; for (let y = Math.floor(p.y) - 7; y <= p.y + 7; y++) for (let x = Math.floor(p.x) - 5; x <= p.x + 5; x++) if (tileAt(s, x, y) && Math.hypot(x + .5 - p.x, y + .5 - p.y) > 2.6 && !machineAt(s, x, y) && !s.nodes[key(x, y)]?.k && !isBeacon(x, y)) spots.push([x, y]);
    const [x, y] = spots.length ? spots[Math.floor(rand(s) * spots.length)] : [Math.floor(p.x), Math.floor(p.y)]; drop(s, 'fallen', 1, x + .5, y + .5); ev.push({ e: 'starfall', x: x + .5, y: y + .5 });
  }
  if (on) return; if (s.sky) { s.sky = null; const [a, b] = R.SKY_EVERY; s.skyNext = s.time + a + rand(s) * (b - a); ev.push({ e: 'skydone' }); return; }
  if (!s.found.quarry) return; if (!s.skyNext) { s.skyNext = s.time + 120; return; } if (s.time < s.skyNext || ps.some(p => p.ride || floorOf(p) || bossAt(s, p))) return;
  const dark = night(s) > .5, l = Object.keys(R.SKIES).filter(k => (!R.SKIES[k].when || (R.SKIES[k].when === 'night') === dark) && k !== s.lastSky && (k !== 'shoal' || s.inv.rod || total(s, 'rod')) && (k !== 'rain' || Object.entries(s.beds).some(([q, b]) => b.crop && (s.found.meadow || isleAt(q % W, q / W | 0) !== 'meadow'))) && (k !== 'storm' || Object.values(s.machines).some(m => m.kind === 'rod480'))); if (!l.length) return;
  const k = l.find(k => !s.skies?.[k]) || l[Math.floor(rand(s) * l.length)]; s.lastSky = k; startSky(s, k, ev);
}
// ---------- pets
export const petLevel = q => 1 + R.PET_LEVELS.filter(n => (q?.xp || 0) >= n).length;
const picked = (s, k, lv, n) => petLevel(s.pets?.[k]) >= lv && s.pets[k]['p' + lv] === n;
export const cozy = (s, m) => Object.values(s.machines).some(o => (o.kind === 'furnace' || MACHINES[o.kind].safe) && Math.hypot(o.x - m.x, o.y - m.y) <= R.NEST.near);
// Counts what animals gave. The tenth of a kind has a bundle with it, once.
function given(s, i, n, x, y, ev) {
  const k = Object.keys(R.PETS).find(k => R.PETS[k].from === i); if (!k || !(n > 0)) return; const g = s.given ||= {}, was = g[i] || 0; if (was >= R.NEST.gifts) return; g[i] = Math.min(R.NEST.gifts, was + n);
  if (g[i] >= R.NEST.gifts) { drop(s, 'nap' + k, 1, x + .5, y + 1); ev.push({ e: 'bundle', kind: k, x: x + .5, y: y + 1 }); }
}
// One job at a time, measured from the player. Where the pet stands is only a picture.
function stepPet(s, p, pid, ev) {
  const k = p.pet, q = s.pets?.[k]; if (!q || p.ride || p.petAt > s.time) return; const P = R.PETS[k], lv = petLevel(q), n = (q.xp || 0) + 1, near = (x, y, r) => Math.hypot(x - p.x, y - p.y) <= r; let at = null;
  if (k === 'pip') {
    const d = s.drops.filter(d => d.age > 1 && !d.by && near(d.x, d.y, picked(s, k, 2, 0) ? 10 : P.range) && !near(d.x, d.y, R.REACH + .6)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)), box = d => picked(s, k, 4, 1) && Object.values(s.machines).find(m => m.box?.[d.item] && !m.dolly && Lk.space(m, d.item) > 0 && near(m.x + .5, m.y + .5, 8)), o = d.find(d => box(d) || canCarry(s, d.item)); if (!o) return;
    const m = box(o), all = o.n; if (!m) o.n = fits(s, o.item, o.n); const c = o.n + (!R.mealOf(o.item) && picked(s, k, 4, 0) && n % 10 === 0 && !R.KEEP(o.item) ? 1 : 0); if (m) { const n = Lk.put(m, o.item, c); if (n < o.n) { o.n = n; } } else s.inv[o.item] = (s.inv[o.item] || 0) + c; s.stats.gathered += o.n; ev.push(m ? { e: 'tidied', item: o.item, n: c, x: m.x + .5, y: m.y } : { e: 'gain', item: o.item, n: c, x: p.x, y: p.y - .6, pid }); o.n = all - o.n; s.drops = s.drops.filter(d => d.n > 0); at = o;
  } else if (k === 'flutter') {
    const o = s.foes.find(f => (f.id === p.foe || f.id === p.shotAt) && near(f.x, f.y, P.range)); if (!o || hidden(o)) return; const F = R.FOES[o.kind], { B, tier } = edge(s, p); if (!B || tier < F.blade || o.plate > 0 || o.st === 'sleep' || ((F.shell || o.shield > 0) && o.st !== 'rest') || (F.boss && !bossShare(o))) return;
    at = { x: o.x, y: o.y }; const small = !F.boss && !F.big; if (picked(s, k, 4, 0)) o.lamp = s.time + 5; if (small && picked(s, k, 4, 1)) o.dust = s.time + 4; cut(s, p, pid, [o], ev, false, 1, { tier, dmg: B.dmg * (picked(s, k, 2, 1) ? 1 / 3 : P.part), pet: true }); if (o.hp > 0 && small && picked(s, k, 2, 0) && n % 4 === 0) { o.st = 'rest'; o.t = 1.5; ev.push({ e: 'flare', x: o.x, y: o.y, small: true }); }
  } else {
    const r = P.range; let bed = null, tuft = null, bd = 99, td = 99; for (let y = Math.floor(p.y) - r; y <= p.y + r; y++) for (let x = Math.floor(p.x) - r; x <= p.x + r; x++) { const l = Math.hypot(x + .5 - p.x, y + .5 - p.y), b = s.beds[key(x, y)], w = s.nodes[key(x, y)]; if (l > r) continue; if (b?.crop && b.t <= 0 && l < bd && Object.keys(R.CROPS[b.crop].out).every(i => canCarry(s, i))) { bed = [x, y]; bd = l; } if (w && w.t <= 0 && (w.k === 'tuft' || w.k === 'bush') && l < td) { tuft = [x, y]; td = l; } }
    if (!bed && !(tuft && picked(s, k, 2, 1))) return; const [x, y] = bed || tuft; at = { x: x + .5, y: y + .5 }; if (bed) { reap(s, p, pid, x, y, ev, true); if (picked(s, k, 2, 0) && s.beds[key(x, y)]?.crop) s.beds[key(x, y)].wet = R.WATERED; if (picked(s, k, 4, 0) && n % 10 === 0 && p.hp < heartsOf(s, p)) { p.hp++; ev.push({ e: 'heal', pid }); } } else hit(s, key(x, y), 99, ev, null, null);
  }
  q.xp = n; p.petAt = s.time + P.every * (k === 'pip' && picked(s, k, 2, 1) ? .5 : 1) * (lv >= 3 ? .8 : 1) * (lv >= 5 ? .8 : 1); ev.push({ e: 'pet', kind: k, x: at.x, y: at.y, pid }); if (petLevel(q) > lv) ev.push({ e: 'petup', kind: k, n: petLevel(q), pid });
}
function reap(s, p, pid, ax, ay, ev, pet) { // a pet's harvest goes straight in the bag and teaches the player nothing
  if (!pet && dining(s, p, 'crops')) for (const i in R.CROPS[s.beds[key(ax, ay)].crop].out) drop(s, i, 1, ax + .5, ay + .7);
  const k = key(ax, ay), b = s.beds[k]; const same = (x, y) => { const q = s.beds[key(x, y)]; return q?.crop === b.crop && q.t <= 0; }, sq = levelOf(p, 'farming') >= 15 && [[0, 0], [-1, 0], [0, -1], [-1, -1]].map(([u, v]) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([c, d]) => [ax + u + c, ay + v + d])).find(q => q.every(([x, y]) => same(x, y)));
  const put = (i, n, x, y) => { if (!pet || !canCarry(s, i)) return drop(s, i, n, x, y); s.inv[i] += n; s.stats.gathered += n; ev.push({ e: 'gain', item: i, n, x: p.x, y: p.y - .6, pid }); };
  for (const [x, y] of sq || [[ax, ay]]) { const b = s.beds[key(x, y)], C = R.CROPS[b.crop];
    const plus = pet ? 0 : extra(p, 'farming') + (levelOf(p, 'farming') >= 25 ? 1 : 0); for (const i in C.out) put(i, (C.out[i] + (s.gifts.charm ? 1 : 0)) * (sq ? 2 : 1) + plus + (b.rich ? R.RICH.more : 0), x + .5, y + .6); if (C.seed && !C.out[C.seed]) put(C.seed, rand(s) < .5 ? 2 : 1, x + .5, y + .8);
    if (!pet) learn(s, pid, 'farming', C.xp[0] / (x === ax && y === ay ? 1 : 3), C.xp[1], ev, b.crop); count(s, 'harvest:' + b.crop); ev.push({ e: 'harvest', x, y, kind: b.crop, giant: !!sq });
    if (C.seed && levelOf(p, 'farming') >= 1) { b.t = C.secs / (pet ? 1 : more(p, 'farming')); b.wet = !pet && levelOf(p, 'farming') >= 5 ? R.SOAK : 0; delete b.rich; } else s.beds[key(x, y)] = { crop: null, t: 0, wet: 0 }; }
}
const near1 = (s, d) => { let b = null, bd = 1e9; for (const i in s.players) { const l = Math.hypot(s.players[i].x - d.x, s.players[i].y - d.y); if (l < bd) { bd = l; b = i; } } return b; };
function stepDrops(s, dt, ev) {
  for (const d of s.drops) {
    d.age += dt; if (d.age < .45) continue; const pull = Math.max(Wo.pullOf(s), as(s, near1(s, d), () => TOOLS[held(s, s.players[near1(s, d)], 'tool')]?.pull) || temper(s, 'tool') === 'mtide' && 8 || R.REACH + .6 + (s.gifts.reach ? 1.3 : 0)); // anything you can mine, you can also collect
    const who = Object.keys(s.players).filter(i => i !== d.by || (d.age >= R.DROP.wait && Math.hypot(s.players[i].x - d.x, s.players[i].y - d.y) < R.DROP.near)), far = i => Math.hypot(s.players[i].x - d.x, s.players[i].y - d.y); if (who.length > 1) who.sort((a, b) => far(a) - far(b)).length = 1; // the closest player gets it
    for (const id of who) if (as(s, id, () => { const p = s.players[id], dx = p.x - d.x, dy = p.y - d.y, l = Math.hypot(dx, dy); if (l < pull && !canCarry(s, d.item)) { if (l < 1.4) full(s, p, id, ev); return true; } if (l < .45) { if (d.by && !(s.inv[d.item] > 0)) { if (d.w != null) s.wear[d.item] = d.w; else delete s.wear[d.item]; } const c = fits(s, d.item, d.n); s.inv[d.item] = (s.inv[d.item] || 0) + c; s.stats.gathered += c; ev.push({ e: 'gain', item: d.item, n: c, x: p.x, y: p.y - .6, pid: id }); d.n -= c; return true; } if (l < pull) { const v = Math.min(l, 7 * dt); d.x += dx / l * v; d.y += dy / l * v; } })) break;
  }
  s.drops = s.drops.filter(d => d.n > 0);
}
// What a cook takes out of a furnace by hand.
function helpings(s, m, ev, pid) { const c = s.players[pid]; if (!c || m.kind !== 'furnace') return; for (const i in m.store) if (Object.hasOwn(R.FOOD, i) && canCarry(s, i)) for (let n = m.store[i]; n > 0; n--) { if (levelOf(c, 'cooking') >= 15 && third(c, 'dish')) m.store[i]++; learn(s, pid, 'cooking', R.DISHES[i] ? 10 : 4, R.DISHES[i] ? 5 : 3, ev, 'c_' + i); } }
function collect(s, m, ev, by, pid) {
  helpings(s, m, ev, pid); let any = false;
  for (const i in m.store) { if (!m.store[i] || R.ITEMS[i].junk || !canCarry(s, i)) continue; const c = fits(s, i, m.store[i]); s.inv[i] = (s.inv[i] || 0) + c; if (m.kind === 'trough') given(s, i, m.store[i], m.x, m.y, ev); ev.push({ e: 'gain', item: i, n: c, x: m.x + .5, y: m.y, by, from: m.kind, ...(pid ? { pid } : {}) }); m.store[i] -= c; if (R.mealOf(i) && !m.store[i]) delete m.store[i]; any = true; }
  return any;
}

// ---------- pipes. A line is every pipe that touches another, and whatever stands beside any of them.
export const joins = m => m.dolly ? false : m.kind === 'vault' || m.kind === 'vterm' ? !!m.old : m.kind === 'pipe' || m.kind === 'trashcan' || m.box || m.kind === 'kettle' || cooks(m) || m.kind === 'picker' || m.kind === 'tap' || m.kind === 'dynamo' || Mk.is(m);
// The rest of the pipes is in pipes.js.

// ---------- time
// Power for the machines in autos.js: how fast this one works right now.
const feedMk = (s, m, dt, hot) => { if (typeof G !== 'undefined') return G.feed(s, m, dt, hot); const P = powerOf(s, m); if (P.volts && P.from.kind === 'dynamo') { const d = P.from; Fu.light(d); d.burn -= dt; } return R.HASTE[P.volts]; }; // G is grid.js, there once the electricity pieces are in
const MK = { rand, feed: feedMk, hit };
// What picking a wild find needs from here.
const lend = (s, pid, ev) => ({ give, learn, rand, no: why => ev.push({ e: 'no', pid, why }) });
export function tick(s, dt, ev = [], away = false) { const n = ev.length; if (!away) Vn.link(s); turn(s, dt, ev, away); if (!away) { Mg.step(s, dt, ev); Mg.heed(s, ev, n); } return ev; }
function turn(s, dt, ev, away) {
  s.time += dt; s._reach = null; if (!s._still || s._still.look) tidyAll(s);
  for (const k in s.slick) if ((s.slick[k] -= dt) <= 0) delete s.slick[k];
  if (!s._still || s._still.look) noteDown(s, ev); if (!away) { const h = hour(s), was = h - dt / R.DAY.secs; if (h >= R.DAY.dusk && was < R.DAY.dusk) { s.nights = (s.nights || 0) + 1; ev.push({ e: 'dusk', n: s.nights }); } Gulp.step(s, ev, rand); stepSky(s, ev); Echo.step(s, ev, give); }
  if (!away) { for (const id in s.players) as(s, id, () => { stepPlayer(s, s.players[id], id, dt, ev); G.unroll(s, s.players[id], id, i => give(s, i, 1, s.players[id].x, s.players[id].y, ev, id), ev); T.unroll(s, s.players[id], id, ev); Vn.unroll(s, s.players[id], id, ev); shock(s, s.players[id], id, ev); if (s.players[id].pet) stepPet(s, s.players[id], id, ev); }); stepDrops(s, dt, ev); Pk.step(s, dt, ev); Dl.step(s, ev); stepDrift(s, dt, ev); stepFoes(s, dt, ev); }
  if (!away) Rail.watch(s, dt); if ((!away || away.leap) && Math.floor(s.time) !== Math.floor(s.time - dt)) T.flow(s, ev, { loaded, given });
  if (away.late) away.late.clear(); const ms = Object.values(s.machines), jars = ms.filter(m => m.kind === 'jar'), storms = away && !away.closed ? [] : ms.filter(m => m.kind === 'stormjar'), DT = dt, rain = (x, y) => { let v = 1; for (const j of jars) { const J = statOf(j); if (J.speed > v && Math.hypot(j.x - x, j.y - y) <= J.range) v = J.speed; } return v; };
  const base = dt * (s.gifts.seeds ? 2 : 1);
  for (const k in s.nodes) {
    const n = s.nodes[k]; if (n.t <= 0 || NODES[n.k]?.own) continue; // the Far Sky's ores wake in their own ways
    const x = k % W, y = k / W | 0;
    n.t -= Math.min(base * rain(x, y) * R.freed(s, n.k), dt * R.QUICKEST);
    if (n.t > 0) continue;
    if (!n.nat && !n.gen && !n.planted) {
      let c = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = s.nodes[key(x + a, y + b)]; if (o && o !== n && o.k && o.t <= 0) c++; }
      if (c >= 3) { n.k = null; n.t = 8; continue; }
      const g = TILES[tileAt(s, x, y)]?.grows; if (!g) { delete s.nodes[k]; continue; }
      let v = rand(s); n.k = g[g.length - 1][0]; for (const [kind, w] of g) { if ((v -= w) < 0) { n.k = kind; break; } }
    }
    if (n.gen) n.k = 'cobble';
    if (away.late) away.late.set(+k, Math.max(n.t, -dt)); n.t = 0; n.hp = NODES[n.k].hp; ev.push({ e: 'grow', x, y, kind: n.k });
  }
  if (!away) Gr.spread(s, dt, ev, rand); Gr.creep(s, dt, ev, rand); Far.step(s, dt, ev, away, { rand, drop, harm, shove, give, cut });
  for (const k in s.beds) {
    const b = s.beds[k]; if (!b.crop || b.t <= 0) continue; const x = k % W, y = k / W | 0; let v = base * (wet(s, x, y) ? 1 : R.DRY); if (b.wet > 0) { b.wet -= dt; v = base * WATERED_PACE; } else if (!away && sky(s) === 'rain') v = base * WATERED_PACE; v *= rain(x, y); if (boon(s, 'fen')) v *= 1.5; if (b.rich) v *= R.RICH.speed; if (Wo.shone(s, x, y)) v *= Wo.SUNNY.grow;
    if ((b.t -= v) > 0) continue; b.t = 0;
    if (b.crop !== 'ember' && !soilAt(s, x, y) && best(s, 'farming') >= 10 && D4.some(([c, d]) => { const o = s.beds[key(x + c, y + d)]; return o?.crop && o.crop !== b.crop && o.crop !== 'ember'; }) && rand(s) < R.CROSS) b.crop = 'ember';
    ev.push({ e: 'ripe', x, y, kind: b.crop });
  }
  const stormy = m => storms.some(j => Math.hypot(j.x - m.x, j.y - m.y) <= statOf(j).range); G.begin(s, DT);
  for (const m of ms) {
    if (m.kind === 'tap') { G.drip(s, m, DT, away); continue; } if (m.kind === 'bulb') { G.shine(s, m, DT, away); continue; }
    const M = statOf(m), dt = storms.length && (s._still ? As.kept(s._still.quick, m, () => stormy(m)) : stormy(m)) ? DT * statOf(storms[0]).speed : DT;
    if (m.kind === 'ice') { if (m.left > 0 && (m.left -= dt) <= 0) { m.left = 0; ev.push({ e: 'melt', x: m.x, y: m.y }); generators(s, ev); } }
    else if (m.kind === 'kettle') { Ke.step(m, () => DT * G.feed(s, m, DT), ev); }
    else if (cooks(m)) {
      if (m.queue > 0) {
        if (m.left <= 0) m.left = RECIPES[m.recipe].secs;
        const go = G.feed(s, m, DT, (RECIPES[m.recipe].hot && !m.early) || m.dry >= m.queue); if (!go) { m.left = Math.max(m.left, .01); continue; } m.left -= DT * go;
        while (m.left <= 0 && m.queue > 0) { m.queue--; if (m.dry > m.queue) m.dry = m.queue; const o = RECIPES[m.recipe].out; m.store[o] = (m.store[o] || 0) + (o === 'glass' && boon(s, 'sill') ? 2 : RECIPES[m.recipe].n || 1); Vt.smelted(s, m); ev.push({ e: 'smelt', x: m.x, y: m.y, item: o }); if (!m.queue && m.next?.length) { const o = m.next.shift(); m.recipe = o.r; m.queue = o.n; delete m.dry; addDry(m, o.dry); } m.left = m.queue ? m.left + RECIPES[m.recipe].secs : 0; if (!m.queue) { m.batch = 0; delete m.early; break; } }
      }
    } else if (Mk.is(m)) { const n = away.closed ? Mk.parts(s, m, DT) : 1; if (n < 2) Mk.step(s, m, DT, away && !away.leap, ev, MK); else { let go; const io = { ...MK, feed: (s, m, dt, hot) => go ??= G.feed(s, m, DT, hot) }; for (let i = 0; i < n; i++) Mk.step(s, m, DT / n, false, ev, io); }
    } else if (m.kind === 'motor') { if (!away && Rail.running(s, m)) G.feed(s, m, DT);
    } else if (m.kind === 'nest') {
      if (!m.pet || away || !cozy(s, m) || (m.left -= DT) > 0) continue; const k = m.pet; m.pet = null; m.left = 0; (s.pets ||= {})[k] = { xp: 0 }; const l = Object.keys(s.players).sort((a, b) => Math.hypot(s.players[a].x - m.x, s.players[a].y - m.y) - Math.hypot(s.players[b].x - m.x, s.players[b].y - m.y))[0]; if (l && !s.players[l].pet) s.players[l].pet = k; ev.push({ e: 'hatch', kind: k, x: m.x, y: m.y, pid: l });
    } else if (m.kind === 'trough') {
      if (!m.hay) continue; const A = R.ANIMALS[m.animal]; let full = stored(m) >= MACHINES.trough.cap; if (full && m.n >= R.HERD) continue;
      if ((m.t -= DT * (m.n || 1) * (!away && picked(s, 'button', 4, 1) && Object.values(s.players).some(p => p.pet === 'button' && Math.hypot(p.x - m.x, p.y - m.y) < 8) ? 1.25 : 1)) > 0) continue;
      if (m.n < R.HERD) { if (grassBy(s, m) >= R.GRASS) { m.n++; ev.push({ e: 'herd', x: m.x, y: m.y, id: m.id }); } m.t = m.n ? m.n < R.HERD ? R.ARRIVE * m.n : A.secs : 5; continue; }
      m.t += A.secs; m.hay--; m.store[A.out] = (m.store[A.out] || 0) + 1; ev.push({ e: 'lay', x: m.x, y: m.y, id: m.id });
    } else if (m.kind === 'picker') {
      if (M.dig) { if (!away || away.leap || away.closed) Mk.gather(s, m, DT, ev, MK); continue; }
      const seek = () => nearest(s, m.x + .5, m.y + .5, M.range, M.tier, k => Mk.isVein(s.nodes[k]) || Mk.claimed(s, k) || (s.nodes[k].k === 'tree' && Tp.tapOn(s, k)));
      if (M.volts && !(Mk.picks(s, m, seek) && MK.feed(s, m, DT) > 0)) continue;
      if ((m.cd -= dt) > 0) continue; m.cd = MACHINES.picker.every + (dt > .25 ? Math.max(m.cd, -dt) : 0);
      if (stored(m) >= capOf(s, m)) continue;
      const k = seek(); if (k != null) hit(s, +k, M.dmg, ev, m); for (let n = 1; k != null && n < (M.hits || 1); n++) { const o = seek(); if (o != null) hit(s, +o, M.dmg, ev, m); }
    } else if (m.kind === 'kite') {
      if ((m.cd -= dt) > 0) continue; m.cd = M.every + (dt > .25 ? Math.max(m.cd, -dt) : 0);
      for (const o of ms) {
        if (o === m || Math.hypot(o.x - m.x, o.y - m.y) > M.range) continue;
        let moved = o.store && collect(s, o, ev, 'kite');
        const F = o.kind === 'furnace' && o.auto && (!away || away.closed) && RECIPES[o.recipe]; // tops up a small stock, and never takes your last few materials
        if (F && !o.next?.length && mixes(o, F) && (!F.hot || G.heats(o, F, powerOf(s, o)))) { const c = costIn(s, o, F); while (o.queue < 3 && s.inv[F.out] < 20 && Object.keys(c).every(i => s.inv[i] >= c[i] + 8)) { pay(s, c); o.queue++; if (c !== F.in) addDry(o, 1); moved = true; } }
        if (o.kind === 'dynamo' && (!away || away.closed)) for (const i of Fu.PIPED) while (Fu.count(o) < Fu.topUp(o) && s.inv[i] > (i === 'coal' ? 16 : i === 'seedoil' && unlocked(s, RECIPES.steel) ? R.STEEL_OIL : 0)) { s.inv[i]--; Fu.add(o, i, 1); moved = true; }
        if (moved) ev.push({ e: 'kite', x: m.x, y: m.y, tx: o.x, ty: o.y });
      }
    }
  }
  if (!away || away.leap) for (const m of ms) if (Vt.is(m)) Vt.step(s, m, DT, ev);
  G.end(s, DT, ev, away);
  return ev;
}
export const grassBy = (s, m) => { let n = 0; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) if (tileAt(s, m.x + x, m.y + y) === 'turf' && !s.floors[key(m.x + x, m.y + y)] && !machineAt(s, m.x + x, m.y + y) && !s.beds[key(m.x + x, m.y + y)]) n++; return n; };
export const stored = m => Object.values(m.store).reduce((a, b) => a + b, 0);

function nearest(s, x, y, range, tool, not) {
  let best = null, bd = range;
  const x0 = Math.floor(x - range), y0 = Math.floor(y - range);
  for (let b = y0; b <= y + range; b++) for (let a = x0; a <= x + range; a++) {
    const n = s.nodes[key(a, b)]; if (!n?.k || n.t > 0 || NODES[n.k].tool > tool || sealed(s, n.k) || Far.dull(s, key(a, b), n)) continue;
    const d = Math.hypot(a + .5 - x, b + .5 - y); if (d < bd && !not?.(key(a, b))) { bd = d; best = key(a, b); }
  }
  return best;
}
const capFor = n => { const N = NODES[n.k]; return N.xp[0] === 'mining' && (!N.vein || n.gen) && N.xp[2] > 1 ? R.LOOSE : N.xp[2]; };
function hit(s, k, dmg, ev, m, pid, chained) {
  const n = s.nodes[k]; if (!n?.k || n.t > 0 || Far.dull(s, k, n)) return; const N = NODES[n.k], x = k % W, y = k / W | 0;
  n.hp -= dmg; ev.push({ e: 'hit', x, y, kind: n.k, dmg, left: Math.max(0, n.hp / N.hp), pid, m: m?.id });
  if (n.hp > 0) return;
  if (n.k === 'tree') Tp.fell(s, k, (i, c) => drop(s, i, c, x + .5, y + .7));
  const c = (n.lode ? (...q) => q[3] * R.LODE.rich : Far.yields)(s, +k, n, (n.big ? HOME.big : N.n) + (s.gifts.charm || (m && !n.gen) ? 1 : 0) + (R.ORES.has(n.k) && !m && sky(s) === 'hum' ? 1 : 0), !m && s.players[pid], m); // a picker's careful work loses nothing
  const w = !m && c && N.vein && s.players[pid], bonus = w ? extra(w, 'mining') + (levelOf(w, 'mining') >= 25 ? third(w, 'fortune', R.FORTUNE) : 0) + (dining(s, w, 'ore') ? third(w, 'tart', R.TART) : 0) : 0;
  if (m) { m.store[N.drop] = (m.store[N.drop] || 0) + c; Te.note(m, N.xp[0], N.xp[1], capFor(n)); }
  else { const power = pid && temper(s, 'tool'), bar = power === 'mfire' && Object.keys(R.METALS).find(k => R.METALS[k].ore === N.drop); if (power === 'msand' && /^(sand|stone)$/.test(N.fx) && !N.vein && rand(s) < (n.gen ? .02 : .12)) { const l = Object.keys(R.METALS).filter(k => R.METALS[k].tool <= s.tool && RECIPES[k] && unlocked(s, RECIPES[k])); if (l.length) { drop(s, l[Math.floor(rand(s) * l.length)], 1, x + .5, y + .4); ev.push({ e: 'spark', x: x + .5, y: y + .5 }); } }
    if (c) drop(s, bar || N.drop, c + bonus, x + .5, y + .6); if (N.extra) drop(s, N.extra, 1, x + .5, y + .8); if (n.k === 'tuft' && pid && Re.inGrass(s)) { drop(s, 'cling', 1, x + .7, y + .7); if (!s.had?.cling) ev.push({ e: 'newcrop', item: 'cling', pid }); } if (n.k === 'tuft' && pid && La.inGrass(s)) { drop(s, 'flax', 1, x + .3, y + .7); if (!s.had?.flax) ev.push({ e: 'newcrop', item: 'flax', pid }); } learn(s, pid, N.xp[0], N.xp[1] / (chained ? 3 : 1), capFor(n), ev, N.drop); count(s, 'broke:' + n.k); const P = N.vein && s.players[pid]; if (P && has(s, P, 'bronze')) { if (!(P.vein > s.time)) ev.push({ e: 'charge', pid, x: P.x, y: P.y }); P.vein = s.time + R.SETS.bronze.secs; } }
  if (N.vein && pid && !chained && !n.gen && temper(s, 'tool') === 'mstorm') { const l = []; for (let b = -5; b < 6; b++) for (let a = -5; a < 6; a++) { const q = key(x + a, y + b), o = s.nodes[q]; if ((a || b) && Math.hypot(a, b) <= 5 && o?.k === n.k && o.t <= 0 && !sealed(s, o.k)) l.push([Math.hypot(a, b), q]); } for (const [, q] of l.sort((a, b) => a[0] - b[0]).slice(0, 3)) { ev.push({ e: 'zap', x: x + .5, y: y + .5, tx: q % W + .5, ty: (q / W | 0) + .5 }); hit(s, q, 99, ev, null, pid, true); } }
  if (pid && !chained && temper(s, 'tool') === 'mstone' && (s.shook = (s.shook || 0) + 1) % 4 === 0) { ev.push({ e: 'quake', x: x + .5, y: y + .5 }); for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) { const q = key(x + a, y + b), o = s.nodes[q]; if ((a || b) && o?.k && o.t <= 0 && !o.gen && NODES[o.k].fx === 'stone' && NODES[o.k].tool <= s.tool && !sealed(s, o.k)) hit(s, q, 99, ev, null, pid, true); } }
  ev.push({ e: 'broke', x, y, kind: n.k }); n.t = (shut?.late.get(+k) || 0) + (n.gen ? NODES.cobble.regrow : N.regrow * (N.vein && !m && s.players[pid] && levelOf(s.players[pid], 'mining') >= 10 ? R.QUICK : 1)); Gr.broke(s, k, n, c, !m && s.players[pid], { drop }); if (n.lode) delete s.nodes[k]; else Far.broke(s, +k, n, c, !m && s.players[pid], { drop, hit, ev, pid, chained, m });
  if (N.vein && !m && !chained && !n.gen && levelOf(s.players[pid], 'mining') >= 15 && !worn(s, 'tool', s.players[pid])) for (let b = -2; b < 3; b++) for (let a = -2; a < 3; a++) { const q = key(x + a, y + b), o = s.nodes[q]; if ((a || b) && o?.k === n.k && o.t <= 0) hit(s, q, 99, ev, null, pid, true); }
  // Only what a pickaxe breaks, and only around what you broke yourself.
  if (!m && !chained && !n.gen && N.fx === 'stone' && s.players[pid]?.mine === k && levelOf(s.players[pid], 'mining') >= 20 && !worn(s, 'tool', s.players[pid])) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = key(x + a, y + b), o = s.nodes[q]; if (o?.k && o.t <= 0 && !o.gen && NODES[o.k].fx === 'stone' && NODES[o.k].tool <= s.tool && !sealed(s, o.k)) hit(s, q, 999, ev, null, pid, true); }
  if (n.planted && !m) { // a felled tree is gone; its saplings are how you get the next one
    const got = n.big ? HOME.saplings : rand(s) < .45 ? 2 : 1; drop(s, 'sapling', got, x + .5, y + .8); delete n.big;
    if (s.planted >= R.AUTO_REPLANT && s.inv.sapling > 0) { s.inv.sapling--; ev.push({ e: 'replant', x, y }); } else s.nodes[k] = { k: null, hp: 0, t: R.SPROUT };
  }
}

// Land, or clouds frozen by Ice step.
const footing = (s, x, y) => tileAt(s, x, y) || s.slick?.[key(x, y)] > 0;
// What a furnace or foundry is still working on, done at once, up to this many. Returns what came out.
export function finish(s, m, most) { const got = {}; while (m.queue > 0 && most-- > 0) { const q = RECIPES[m.recipe], o = q.out, k = o === 'glass' && boon(s, 'sill') ? 2 : q.n || 1; m.store[o] = (m.store[o] || 0) + k; got[o] = (got[o] || 0) + k; m.queue--; m.left = 0; if (m.dry > m.queue) m.dry = m.queue; if (!m.queue && m.next?.length) { const a = m.next.shift(); m.recipe = a.r; m.queue = a.n; delete m.dry; addDry(m, a.dry); } } if (!m.queue) { m.batch = 0; delete m.early; delete m.dry; } return got; }
// Long sleep: what grows and what works gets further by up to this many seconds, a second at a time, and stops after ms of real time so a big world never stands still.
// The clock itself stays, so nothing that waits for it comes sooner. from = how far this sleep has got already. Returns how much was done.
export function leapAhead(s, secs, from, ms) { const was = s.time, t0 = performance.now(), ahead = { leap: true }, shift = d => { for (const m of Object.values(s.machines)) for (const c of m.lured || []) { c.at += d; if (c.z) c.z += d; } }; let n = 0; shift(from); s.time += from; while (n < secs) { turn(s, 1, NULL, ahead); n++; if (performance.now() - t0 > ms) break; } s.time = was; s._reach = null; shift(-from - n); return n; }
export const stands = (s, p, x, y) => footing(s, x, y) || Mg.afloat(s, p, x, y); // or on a raft of cloud
// Where a ride has got to. Returns 1 when it is over.
export function glide(p) { const q = p.ride, u = Math.min(1, q.t / q.d), e = q.kind === 'gate' ? (u < .5 ? 0 : 1) : u * u * (3 - 2 * u); if (Math.abs(q.x1 - q.x0) > .3) p.face = Math.sign(q.x1 - q.x0); p.x = q.x0 + (q.x1 - q.x0) * e; p.y = q.y0 + (q.y1 - q.y0) * e; p.swing = 0; return u; }
// The Magic mirror: a moment of holding still, then Home. Walking or dashing away calls it off, and so does a boss waking up.
const BIG = 'Not while something this big is awake';
function mirror(s, p, pid, ev) {
  const why = bossAt(s, p) ? BIG : Math.hypot(p.dx, p.dy) > .1 || p.dash > 0 ? 'Hold still to use the mirror' : null; if (why) { delete p.warpAt; ev.push({ e: 'no', pid, why }); return; }
  if (s.time - p.warpAt < R.MIRROR_SECS) return; delete p.warpAt; p.raft = 0; p.mine = p.foe = p.line = null; p.ride = { x0: p.x, y0: p.y, x1: SPAWN.x, y1: SPAWN.y, t: 0, d: .35, kind: 'gate' }; ev.push({ e: 'ride', kind: 'gate', pid, x: p.x, y: p.y });
}
function stepPlayer(s, p, pid, dt, ev) {
  Te.step(s, p, dt, !!p.ride || !!Rail.cartOf(p));
  if (p.ride) delete p.warpAt; else if (p.warpAt != null) mirror(s, p, pid, ev);
  if (p.ride) { const q = p.ride; q.t += dt; const u = glide(p); if (u >= 1) { p.ride = null; ev.push({ e: 'arrive', pid, kind: q.kind, x: p.x, y: p.y }); } return; }
  if (Cr.alight(s, p, pid, ev)) return;
  if (tileAt(s, Math.floor(p.x), Math.floor(p.y))) { p.lx = p.x; p.ly = p.y; p.ice = 0; } else if (stands(s, p, Math.floor(p.x), Math.floor(p.y))) p.ice = 1; else if (p.ice && !p.ride) { p.x = p.lx; p.y = p.ly; p.ice = 0; ev.push({ e: 'thaw', pid, x: p.x, y: p.y }); }
  if (temper(s, 'tool') === 'mfrost' && !floorOf(p) && Math.hypot(p.dx, p.dy) > .3) { const l = Math.hypot(p.dx, p.dy), ax = Math.abs(p.dx) >= Math.abs(p.dy), x = Math.floor(p.x + (ax ? p.dx / l * .8 : 0)), y = Math.floor(p.y + (ax ? 0 : p.dy / l * .8)); if (x > 0 && y > 2 && x < W - 1 && y < 272 && !footing(s, x, y) && Object.keys(s.slick ||= {}).length < R.SLICK.tiles) { s.slick[key(x, y)] = R.SLICK.secs; ev.push({ e: 'freeze', x: x + .5, y: y + .5 }); } }
  if (p.meal && !(p.until > s.time)) { p.meal = null; p.until = 0; p.hp = Math.min(p.hp, heartsOf(s, p)); ev.push({ e: 'mealdone', pid }); }
  const speed = guarding(s, p) ? 0 : speedOf(s, p); if (Math.hypot(p.dx, p.dy) > .1 && speed) p.since = null; else p.since ??= s.time; chill(s, p, pid, dt, ev); p.dashIn -= dt; if (p.ghost && (p.ghost.t -= dt) <= 0) p.ghost = null; p.safe -= dt; if (p.slow > 0) p.slow -= dt; p.fed = Math.max(0, p.fed - dt);
  const [cx, cy] = walk(s, p, dt, speed);
  if (p.dash > 0 && keeps(s, p, 'whistle')) for (const r of [.3, 1]) { const k = key(Math.floor(p.x + p.ddx * r), Math.floor(p.y + p.ddy * r)), n = s.nodes[k]; if (/^(rock|cobble)$/.test(n?.k) && n.t <= 0) hit(s, k, n.hp, ev, null, pid); }
  if (p.line?.fish) { const l = p.line, f = tug(l, s.time); if (f.end) { p.line = null; if (f.end === 'won') land(s, p, pid, l, l.fish, l.cm, ev); else ev.push({ e: 'snapped', why: f.end, fish: l.fish, x: l.x, y: l.y, pid }); } }
  else if (p.line && (p.line.t -= dt) <= 0) {
    if (!p.line.bite) { p.line.bite = true; p.line.t = R.FISH.bite * (levelOf(p, 'fishing') >= 1 ? 2 : 1); ev.push({ e: 'bite', x: p.line.x, y: p.line.y, pid }); }
    else { p.line = null; ev.push({ e: 'lost', pid }); }
  }
  if (Hu.pass(p, dining(s, p, 'fed') ? 0 : dt * (has(s, p, 'scale') ? R.SETS.scale.hunger : 1), s.time, n => ev.push({ e: 'hungry', n, pid }))) { p.hp--; p.heal = 0; ev.push({ e: 'starve', pid, x: p.x, y: p.y }); if (p.hp <= 0) return faint(s, p, pid, ev); } // nothing shields from this, not even a safe place
  // Mining: you choose the block, Wick keeps swinging until it breaks or you walk off.
  // A generator block stays chosen, because it always comes back.
  const pick = Math.max(held(s, p, 'tool'), (n => n && NODES[n.k]?.tool > held(s, p, 'tool') ? bestOf(s, 'tool') : 0)(p.mine != null && s.nodes[p.mine])), T = TOOLS[pick]; p.swing = Math.max(0, p.swing - dt); p.cd -= dt * Hu.acts(p);
  if (p.mine != null && !threat(s, p)) { // a creature in reach comes first; the block waits its turn
    const mx = p.mine % W, my = p.mine / W | 0, n = s.nodes[p.mine], dig = p.dig && p.floor > 0 && blockAt(s, p.mine) === 'turf', live = !dig && n?.k && n.t <= 0, floor = dig || (!(n?.k && (n.t <= 0 || n.gen || n.planted)) && p.floor > 0 && blockAt(s, p.mine));
    if (!inReach(s, p, mx, my) || (!live && !n?.gen && !floor)) p.mine = null;
    else if (p.cd <= 0 && (live || floor)) {
      if (pick !== held(s, p, 'tool')) p.pick = pick; const old = worn(s, 'tool', p) && n?.k !== 'tuft' && n?.k !== 'bush'; p.cd = (p.fed > 0 ? .3 : .42) * Mg.helped(s, p) * (dining(s, p, 'dig') ? .8 : 1) * (old ? R.WORN : 1) / more(p, 'mining'); p.swing = .26; if (Math.abs(p.dx) < .15 && Math.abs(mx + .5 - p.x) > .1) p.face = Math.sign(mx + .5 - p.x);
      // A sap tap comes off first, with its sap, and that ends the swing: the tree is only chopped by asking again.
      if (live && n.k === 'tree' && Tp.fell(s, p.mine, (i, c) => drop(s, i, c, mx + .5, my + .7))) { ev.push({ e: 'hit', x: mx, y: my, kind: 'tree', dmg: 0, left: n.hp / NODES.tree.hp, pid }); p.mine = null; }
      else if (live) { const k = p.mine, kind = n.k; if (T.sweep && !old) for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const o = s.nodes[key(mx + a, my + b)]; if ((a || b) && Math.abs(a) + Math.abs(b) <= T.sweep.near && o?.k && o.t <= 0 && NODES[o.k].tool <= pick && !sealed(s, o.k) && !(o.k === 'tree' && Tp.tapOn(s, key(mx + a, my + b)))) hit(s, key(mx + a, my + b), T.dmg * T.sweep.part, ev, null, pid); } hit(s, k, T.dmg * (!old && levelOf(p, 'mining') >= 1 && third(p, 'strike') ? 2 : 1), ev, null, pid); const q = s.nodes[k]; if (!(q?.k && q.t <= 0) && kind !== 'tuft' && kind !== 'bush' && !(levelOf(p, 'mining') >= 5 && rand(s) < .5)) wearOut(s, 'tool', ev, pid); if (!q?.gen && !(q?.k && q.t <= 0)) { p.mine = null;
          { let bd = 9; for (let b = -4; b < 5; b++) for (let a = -4; a < 5; a++) { const x = cx + a, y = cy + b, o = s.nodes[key(x, y)], d = Math.hypot(x + .5 - p.x, y + .5 - p.y); if (o?.k === kind && o.t <= 0 && d < bd && inReach(s, p, x, y) && !(kind === 'tree' && Tp.tapOn(s, key(x, y)))) { bd = d; p.mine = key(x, y); } } } } }
      else { ev.push({ e: 'hit', x: mx, y: my, kind: 'rock', dmg: T.dmg, left: p.floor / 3, pid }); if ((p.floor -= Math.max(1, T.dmg)) <= 0) { breakTile(s, mx, my, p, ev, why => ev.push({ e: 'no', pid, why })); p.mine = null; } }
    }
  }
  if (!guarding(s, p)) fight(s, p, pid, dt, ev);
  p.target = p.mine;
  if (p.cd < 0) p.cd = 0;
  for (const id in s.machines) { const q = s.machines[id]; if (Math.hypot(q.x + .5 - p.x, q.y + .5 - p.y) < (q.kind === 'kettle' ? 2.3 : 2)) { if (q.know) Te.pay(s, q, pid, ev, { learn, levelOf }); const eggs = q.kind === 'trough' ? stored(q) : 0; collect(s, q, ev, 'player', pid); if (eggs > stored(q)) learn(s, pid, 'farming', 3 * (eggs - stored(q)), 5, ev); if (kinds(s) >= roomIn(s) && Object.keys(q.store).some(i => q.store[i] > 0 && !R.ITEMS[i].junk)) { const i = q.kind === 'kettle' && Object.keys(q.store).find(i => q.store[i] > 0); full(s, p, pid, ev, i ? { item: i, n: q.store[i] } : null); } } }

  Wild.stroll(s, p, pid, ev, lend(s, pid, ev));
  const c4 = cellOf(p.x, p.y); if (p._cell !== c4 && !floorOf(p)) { p._cell = c4; look(s, p.x, p.y, Wild.sight(p, VIEW)); }
  const isle = isleAt(cx, cy);
  if (isle && !s.found[isle] && !ISLANDS[isle]?.lode) { s.found[isle] = true; Wild.reached(s, pid, isle, ev, lend(s, pid, ev)); ev.push({ e: 'found', isle, x: cx, y: cy }); }
  for (const c of R.CHESTS) if (!s.gifts[c.id] && Math.hypot(c.cx + .5 - p.x, c.cy + .5 - p.y) < 1.15) { s.gifts[c.id] = true; for (const i in c.give) give(s, i, c.give[i], p.x, p.y, ev, pid); ev.push({ e: 'gift', id: c.id, x: c.cx, y: c.cy }); }
  for (const i of ISLETS) if (!s.gifts[i.id] && Math.hypot(i.cx + .5 - p.x, i.cy + .5 - p.y) < 1.1) { s.gifts[i.id] = true; learn(s, pid, 'exploring', R.WILD.islet, 5, ev); ev.push({ e: 'gift', id: i.id, x: i.cx, y: i.cy }); }
}
const speedOf = (s, p) => 3.9 * Hu.walks(p) * Wild.stride(p) * Mg.raftPace(s, p) * (sky(s) === 'wind' ? R.SKIES.wind.speed : 1) * Wo.pace(s, () => !Mg.flying(s, p) && !bossAt(s, p), () => Pl.beside(s, Math.floor(p.x), Math.floor(p.y))) * (boon(s, 'wren') ? 1.12 : 1) * (p.slow > 0 && !Mg.warm(s, p) && !keeps(s, p, 'softpaw') ? R.BOSSES.tidecap.slow : 1) * (dining(s, p, 'slip') || Mg.flying(s, p) ? 1 : Gr.tangle(s, p)) * Far.pace(s, p) * (chilled(p) && !keeps(s, p, 'softpaw') ? ISLANDS.frost.cold.slow : 1);
// Walking, sliding round things, shoves and dashes. Changes only where p is.
export function walk(s, p, dt, speed = speedOf(s, p)) {
  const up = Mg.flying(s, p); if (!up && Rail.ride(s, p, dt, speed)) return [Math.floor(p.x), Math.floor(p.y)];
  const m = .2;
  const walls = new Set(); if (!up) for (const id in s.machines) { const q = s.machines[id]; if (MACHINES[q.kind].wall && Math.abs(q.x - p.x) < 3 && Math.abs(q.y - p.y) < 3) walls.add(key(q.x, q.y)); }
  const on = (x, y) => stands(s, p, x, y) && !walls.has(key(x, y)), ok = (x, y) => on(Math.floor(x - m), Math.floor(y - m)) && on(Math.floor(x + m), Math.floor(y - m)) && on(Math.floor(x - m), Math.floor(y + m)) && on(Math.floor(x + m), Math.floor(y + m));
  const vx = p.dx * speed * dt, vy = p.dy * speed * dt;
  if (Math.abs(p.dx) > .15) p.face = Math.sign(p.dx);
  const step = (ax, ay) => { if (ok(p.x + ax, p.y + ay)) { p.x += ax; p.y += ay; return true; } return false; };
  // Blocked along the main direction: slide toward the nearest opening, so narrow bridges are easy to enter.
  const main = Math.abs(p.dx) > Math.abs(p.dy) ? 'x' : 'y', sp = speed * dt * .8;
  if (vx && !step(vx, 0) && main === 'x') { const fx = Math.floor(p.x + Math.sign(vx) * .7); for (const o of [0, 1, -1]) { const ty = Math.floor(p.y) + o; if (tileAt(s, fx, ty) && !walls.has(key(fx, ty))) { const d = ty + .5 - p.y; if (Math.abs(d) < 1.01) step(0, Math.sign(d) * Math.min(sp, Math.abs(d))); break; } } }
  if (vy && !step(0, vy) && main === 'y') { const fy = Math.floor(p.y + Math.sign(vy) * .7); for (const o of [0, 1, -1]) { const tx = Math.floor(p.x) + o; if (tileAt(s, tx, fy) && !walls.has(key(tx, fy))) { const d = tx + .5 - p.x; if (Math.abs(d) < 1.01) step(Math.sign(d) * Math.min(sp, Math.abs(d)), 0); break; } } }
  // Soft round obstacles you slide around.
  const cx = Math.floor(p.x), cy = Math.floor(p.y);
  const push = (x, y, r) => { if (up) return; const ox = p.x - x, oy = p.y - y, d = Math.hypot(ox, oy); if (d < r) { const f = Math.min(r - d, speed * dt * .95), nx = d > .01 ? ox / d : 1, ny = d > .01 ? oy / d : 0; const tx = p.x + nx * f, ty = p.y + ny * f; if (ok(tx, ty)) { p.x = tx; p.y = ty; } else if (ok(tx, p.y)) p.x = tx; else if (ok(p.x, ty)) p.y = ty; } };
  for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const n = s.nodes[key(cx + a, cy + b)]; if (n?.k && n.t <= 0 && n.k !== 'bush' && n.k !== 'thicket') push(cx + a + .5, cy + b + .6, .34); }
  for (const id in s.machines) { const q = s.machines[id]; if (!MACHINES[q.kind].flat && !MACHINES[q.kind].wall && Math.abs(q.x - cx) < 2 && Math.abs(q.y - cy) < 2) push(q.x + .5, q.y + .6, .4); }
  push(BEACON.x + .5, BEACON.y + .5, .72); { const F = floorOf(p); if (F?.floor === 2 && mineOf(s, F.mine).done < 2) push(F.cx + .5, F.cy - 3.5, .95); }

  // Thrown by a gust or a wingbeat: a quick slide that stops at any edge.
  if (p.shove > 0) { p.shove -= dt; for (let i = 0; i < 3; i++) { const n = dt * 4 * (keeps(s, p, 'levelstone') ? R.KEEPSAKES.levelstone.times : 1), u = p.sx * n, v = p.sy * n; if (!step(u, v)) step(u, 0) || step(0, v); } }
  if (p.dash > 0) { p.dash -= dt; for (let i = 0; i < 4; i++) { const u = p.ddx * dt * 4, v = p.ddy * dt * 4; if (!step(u, v)) step(u, 0) || step(0, v); } }
  return [cx, cy];
}

// ---------- the dark patches. Creatures want Wick's flame, and never leave their patch.
// Asleep, waking or under the sand: nothing to hit.
export const hidden = f => ['sleep', 'wake', 'under', 'wait', 'cups', 'prowl'].includes(f.st);
// The Frost: away from a lamp or furnace for a while, Wick slows down. It never hurts.
export const chilled = p => p.cold > ISLANDS.frost.cold.after;
export const capOf = (s, m) => statOf(m).cap * (boon(s, 'cobb') ? 2 : 1);
const warmAt = (s, x, y) => Object.values(s.machines).some(m => (MACHINES[m.kind].safe || m.kind === 'furnace') && Math.hypot(m.x + .5 - x, m.y + .5 - y) < Math.max(4, MACHINES[m.kind].safe || 0));
function chill(s, p, pid, dt, ev) { const id = isleAt(Math.floor(p.x), Math.floor(p.y)); if (!ISLANDS[id]?.cold && id !== 'fpit' || dining(s, p, 'soup') || Mg.warm(s, p) || warmAt(s, p.x, p.y)) { p.cold = 0; return; } const was = chilled(p); p.cold = (p.cold || 0) + dt; if (!was && chilled(p)) ev.push({ e: 'cold', pid }); }
export const guarding = (s, p) => s.time - (p.guardAt ?? -99) < R.SHIELD.up * (keeps(s, p, 'barnacle') ? R.KEEPSAKES.barnacle.times : 1);
// What a sling can reach: on the same ground, awake, and not behind a plate or a shell.
export const inShot = (s, p, f) => { const F = R.FOES[f.kind], G = R.grown(R.SLINGS[held(s, p, 'sling')], s.sword); return !!G && G.tier >= F.blade && !hidden(f) && !(f.plate > 0) && !(F.shell && f.st !== 'rest') && gapTo(p, f) < R.SLING.range && isleAt(Math.floor(p.x), Math.floor(p.y)) === f.isle; };
const gapTo = (p, f) => Math.hypot(f.x - p.x, f.y - p.y) - (R.FOES[f.kind].size || (R.FOES[f.kind].big ? .3 : 0));
// Something close enough to hit that this blade can hurt.
export const threat = (s, p) => !p.ride && s.foes.some(f => R.FOES[f.kind].blade <= cuts(s) && f.st !== 'sleep' && !hidden(f) && gapTo(p, f) < 1.6 + (R.SWORDS[held(s, p, 'sword')].reach || 0));
function fight(s, p, pid, dt, ev) {
  const full = heartsOf(s, p); const foes = p.hp < full && s.foes.some(f => Math.hypot(f.x - p.x, f.y - p.y) < 6), root = p.hp < full ? Gr.rooted(s, p, foes) : 0; if (p.hp < full && Hu.mends(p) && (!foes || root)) { if ((p.heal += dt * (root || 1) * (dining(s, p, 'mend') ? 2 : 1)) > 6) { p.heal = 0; p.hp++; ev.push({ e: 'heal', pid }); } } else p.heal = 0;
  let f = s.foes.find(f => f.id === p.foe); if (!f) p.foe = null; const gap = f => gapTo(p, f);
  if (p.dash > 0 && has(s, p, 'silver')) { const l = s.foes.filter(o => !hidden(o) && gap(o) < .95 && !p.cut?.includes(o.id)); if (l.length) { (p.cut ||= []).push(...l.map(o => o.id)); cut(s, p, pid, l, ev, false, R.SETS.silver.boss); } }
  if (p.bare) return; const far = 1.6 + (R.SWORDS[held(s, p, 'sword')].reach || 0); if (!f || gap(f) > far || hidden(f)) f = s.foes.filter(o => gap(o) < far && !hidden(o)).sort((a, b) => gap(a) - gap(b))[0]; const lay = s.foes.filter(o => R.FOES[o.kind].still && gap(o) < far).sort((a, b) => gap(a) - gap(b))[0]; if (lay) f = lay; if (f) f = K.instead(s, f, s.foes.filter(o => gap(o) < far && !hidden(o) && R.FOES[o.kind].blade <= cuts(s)).sort((a, b) => gap(a) - gap(b)), p); if (p.cd > 0 || p.dash > 0) return; if (!f) return shoot(s, p, pid, ev);
  // A plate stops any blade. Wick switches to the pickaxe by himself, and three swings lift it.
  if (f.plate > 0) { const w = worn(s, 'tool', p); p.cd = .5 * (w ? R.WORN : 1); p.swing = .26; p.face = Math.sign(f.x - p.x) || 1; p.foe ??= f.id; wearOut(s, 'tool', ev, pid); f.plate -= temper(s, 'sword') === 'mstone' ? 2 : 1; f.hurt = .1; ev.push({ e: 'block', x: f.x, y: f.y, broke: f.plate <= 0, pid }); if (f.plate <= 0) { f.plate = 0; f.open = R.FLOOR[3].open; f.st = 'rest'; f.t = 2; ev.push({ e: 'crack', x: f.x, y: f.y }); } return; }
  if (edge(s, p).tier < R.FOES[f.kind].blade && bestOf(s, 'sword') >= R.FOES[f.kind].blade) p.blade = bestOf(s, 'sword'); // the right blade comes out by itself
  const blade = held(s, p, 'sword'), old = worn(s, 'sword', p), B = R.SWORDS[blade], power = temper(s, 'sword'), breaks = power === 'mstone'; p.cd = (p.fed > 0 || dining(s, p, 'quick') ? .32 : .42) * (old ? R.WORN : 1); wearOut(s, 'sword', ev, pid); p.swing = .26; p.face = Math.sign(f.x - p.x) || 1; p.foe ??= f.id; p.hits++;
  const flare = !old && levelOf(p, 'combat') >= 10 && p.hits % (levelOf(p, 'combat') >= 20 ? 3 : 5) === 0, struck = flare ? s.foes.filter(o => gap(o) < (keeps(s, p, 'snuffwick') ? 6 : 3)) : !old && (B.spread || levelOf(p, 'combat') >= 1) ? s.foes.filter(o => gap(o) < Math.max(1.8, B.spread || 0)) : [f]; if (flare) ev.push({ e: 'flare', x: p.x, y: p.y });
  if (power === 'mstorm' && p.hits % 6 === 0) for (const o of s.foes.filter(o => !struck.includes(o) && !hidden(o) && gap(o) < 5).sort((a, b) => gap(a) - gap(b)).slice(0, 3)) { struck.push(o); ev.push({ e: 'zap', x: f.x, y: f.y - .4, tx: o.x, ty: o.y - .4 }); }
  cut(s, p, pid, struck, ev, flare, 1); Far.blow(s, p, pid, f, ev, { cut, rand });
}
// Standing still with a sling in hand: a stone for the creature you chose, or the nearest.
function shoot(s, p, pid, ev) {
  const n = held(s, p, 'sling'); if (!n || p.since == null || s.time - p.since < R.SLING.still || p.line) return; const l = s.foes.filter(o => inShot(s, p, o)).sort((a, b) => (b.id === p.foe) - (a.id === p.foe) || gapTo(p, a) - gapTo(p, b)), f = l[0]; if (!f) return; p.shotAt = f.id;
  if (!(s.inv[R.SLING.ammo] > 0)) { if (!(s.time < p._dry)) { p._dry = s.time + 5; ev.push({ e: 'no', pid, why: 'No stone left to throw' }); } return; } s.inv[R.SLING.ammo]--;
  const G = R.grown(R.SLINGS[n], s.sword); p.cd = R.SLING.every * (worn(s, 'sling', p) ? R.WORN : 1); wearOut(s, 'sling', ev, pid); p.face = Math.sign(f.x - p.x) || 1; ev.push({ e: 'shot', pid, n, x: p.x, y: p.y - .6, tx: f.x, ty: f.y - .4 }); cut(s, p, pid, [f], ev, false, 1, G);
  if (has(s, p, 'stormite')) { const o = s.foes.filter(o => o.id !== f.id && inShot(s, { ...p, x: f.x, y: f.y }, o) && Math.hypot(o.x - f.x, o.y - f.y) < R.SETS.stormite.near).sort((a, b) => Math.hypot(a.x - f.x, a.y - f.y) - Math.hypot(b.x - f.x, b.y - f.y))[0]; if (o) { ev.push({ e: 'shot', pid, n, x: f.x, y: f.y - .4, tx: o.x, ty: o.y - .4 }); cut(s, p, pid, [o], ev, false, 1, { ...G, dmg: G.dmg / 2 }); } }
}
// One blow lands on everything in struck. onBoss = how much of it a boss feels.
function cut(s, p, pid, struck, ev, flare, onBoss, stone) { // stone = thrown by a sling, so no blade powers
  const E = stone ? null : edge(s, p), blade = stone ? stone.tier : E.tier, B = stone || E.B, power = stone ? null : temper(s, 'sword'), breaks = power === 'mstone', full = heartsOf(s, p), on = stone ? [] : powers(s, p), fury = on.includes('bronze') && p.vein > s.time, sneak = !stone && unseen(s, p), times = (fury ? R.SETS.bronze.times : 1) * (on.includes('emberite') && s.time - (p.sore ?? -99) > R.SETS.emberite.secs ? R.SETS.emberite.times : 1) * (dining(s, p, 'hard') ? R.HARDER : 1) * Wo.might(s); if (sneak) p.since = s.time; let landedOne = false;
  for (const o of struck) {
    const F = R.FOES[o.kind], l = gapTo(p, o) || 1; if (blade < F.blade) { ev.push({ e: 'block', x: o.x, y: o.y, need: F.blade, pid }); continue; }
    if (o.plate > 0) { ev.push({ e: 'block', x: o.x, y: o.y, pid }); continue; }
    const by = !breaks && K.cover(s, o, p); if (by) { ev.push({ e: 'block', x: o.x, y: o.y, by, pid }); continue; }
    if (F.shell && o.st !== 'rest' && !breaks) { ev.push({ e: 'block', x: o.x, y: o.y, pid }); continue; }
    if (o.shield > 0 && o.st !== 'rest') { o.shield = Math.max(0, o.shield - (breaks ? 2 : 1)); ev.push({ e: 'block', x: o.x, y: o.y, broke: !o.shield, pid }); continue; }
    if (hidden(o)) continue; const raw = F.boss ? bossShare(o) : F.shell && o.st !== 'rest' ? .5 : 1, share = breaks && F.boss ? Math.min(1, raw * 2) : raw, full = share === 1, dmg = (stone?.pet ? B.dmg : Math.floor(B.dmg * (1 + R.EACH[F.boss ? 'boss' : 'combat'] * levelOf(p, 'combat')) + 1e-9)) * share * times * (F.boss ? onBoss : sneak ? R.KEEPSAKES.tooth.times : 1) * (stone && !stone.pet && o.lamp > s.time ? 1.5 : 1) * (o.bub > s.time ? 2 : 1) * (o.soft > s.time ? R.SOFT.times : 1); if (!dmg) { ev.push({ e: 'block', x: o.x, y: o.y - .6, pid }); continue; } if (o.bub) o.bub = 0; o.full ??= o.hp; o.hp -= dmg; if (!F.boss && !stone?.pet && o.hp < o.full / 4 && levelOf(p, 'combat') >= 25) o.hp = 0; o.hurt = .18; if (fury && !landedOne) { p.vein = 0; ev.push({ e: 'flare', x: o.x, y: o.y }); } if (!landedOne && !stone) Mg.drink(s, p, pid, o, ev); landedOne = true; if (F.boss) { ev.push({ e: 'strike', x: o.x, y: o.y - .8, n: dmg, left: o.hp, dull: !full, far: !!stone, pet: !!stone?.pet, pid }); if (nextPart(s, o, ev)) continue; if (o.hp <= 0 && Ac.out(s, o, ev)) continue; if (o.hp <= 0) win(s, o, pid, ev); continue; } if (!stone?.pet && (!F.big || flare)) { const v = power === 'mtide' && l > 1 ? -5 : 3.2; o.kx = (o.x - p.x) / l * v; o.ky = (o.y - p.y) / l * v; } if (B.snare) o.chill = Math.max(o.chill || 0, B.snare); if (power === 'mfrost') o.chill = 2; if (flare) { o.st = 'rest'; o.t = 2; }
    ev.push({ e: 'strike', x: o.x, y: o.y, n: dmg, left: o.hp, far: !!stone, pet: !!stone?.pet, pid }); if (o.hp > 0) continue;
    const [item, n] = ISLANDS[o.isle].drop?.[o.kind] || F.drop; s.kills++; (s.met ||= {})[F.elite ? o.kind : F.base || o.kind] = 1; count(s, 'beat:' + (F.base || o.kind)); delved(s, o, ev, pid); landed(s, o, o.x, o.y, ev); if (o.minion) { ev.push({ e: 'poof', x: o.x, y: o.y, kind: o.kind }); if (p.foe === o.id) p.foe = null; continue; } for (const k in R.LOCKS) { const L = R.LOCKS[k]; if (L.isle === o.isle && L.foe === o.kind && sealed(s, k)) { s.locks[k] = (s.locks[k] || 0) + 1; ev.push({ e: sealed(s, k) ? 'seal' : 'unseal', kind: k, n: s.locks[k], pid }); } } { const more = (stone?.pet ? 0 : extra(p, 'combat')) + (dining(s, p, 'loot') ? 1 : 0); drop(s, item, n + more, o.x, o.y); if (F.too) drop(s, F.too[0], F.too[1] + more, o.x + .3, o.y); } learn(s, pid, 'combat', F.xp, F.blade > 2 || F.deep ? 5 : 3, ev, F.base || o.kind); ev.push({ e: 'poof', x: o.x, y: o.y, kind: o.kind }); if (B.mana && !stone && Mg.manaMax(s) && Mg.manaOf(s, p) < Mg.manaMax(s)) { p.mana = Math.min(Mg.manaMax(s), Mg.manaOf(s, p) + B.mana); ev.push({ e: 'sipped', x: o.x, y: o.y - .4, tx: p.x, ty: p.y - .5 }); } if (levelOf(p, 'combat') >= 20 && p.hp < full) { p.hp++; ev.push({ e: 'heal', pid }); } if (power === 'mfire') { ev.push({ e: 'flare', x: o.x, y: o.y }); for (const q of s.foes) if (q !== o && q.hp > 0 && !hidden(q) && !(q.plate > 0) && Math.hypot(q.x - o.x, q.y - o.y) < 2.5) { q.hp = Math.max(1, q.hp - B.dmg * 2 * (R.FOES[q.kind].boss ? .5 : 1)); q.hurt = .18; } } K.fell(s, o, ev, rand); if (F.burst) (s.blasts ||= []).push({ x: o.x, y: o.y, t: 1, max: 1, r: F.burst }); if (p.foe === o.id) p.foe = null;
  }
  s.foes = s.foes.filter(o => o.hp > 0);
}
// The Long Dark changes shape at two thirds and one third. A lost fight starts again at the part you reached.
// How long this warning lasts; f.w remembers it, for drawing.
const winds = (f, n) => f.w = f.t = n * (f.mad ? R.RAGE : 1);
export const bossOf = f => { const B = R.BOSSES[f.kind]; return B.parts ? { ...B, ...B.parts[f.part || 0] } : B; };
function setPart(f, n) { f.part = n; const B = bossOf(f), I = ISLANDS[f.isle]; f.x = I.cx + .5; f.y = I.cy + .5; f.rocks = (B.rocks || B.slabs || []).map(() => 0); f.loose = []; f.pools = []; f.laid = 0; f.dusk = null; f.dusks = 0; f.casts = 0; f.lit = B.lamps?.map(() => 1); f.warm = null; f.tide = 0; f.slams = 0; f.moves = 0; f.twice = f.both = false; f.ax = 0; f.light = f.dark = f.doomed = f.spot = f.wind = f.seq = f.balls = f.spark = null; f.rim = f.given = 0; f.hunts = []; f.steps = []; f.hunt = []; f.gaps = []; f.flip = null; }
function nextPart(s, f, ev) { const P = R.BOSSES[f.kind].parts, n = P?.length, at = f.part || 0; if (!P || at >= n - 1 || f.hp > f.max * (n - 1 - at) / n) return false; f.hp = f.max * (n - 1 - at) / n; ev.push({ e: 'poof', x: f.x, y: f.y, kind: f.kind }); setPart(f, at + 1); if (!f.again) s.part = at + 1; f.st = 'wake'; f.t = 2; ev.push({ e: 'boss', kind: f.kind, x: f.x, y: f.y, part: at + 1 }); return true; }
// Anything that glows for a moment and then goes off: vents on the Ember, and what is left of a cinder.
function stepBlasts(s, dt, ev) {
  for (const id in ISLANDS) { const V = ISLANDS[id].vents; if (V) for (const p of Object.values(s.players)) { if (p.ride || isleAt(Math.floor(p.x), Math.floor(p.y)) !== id || (p.vent = (p.vent || 0) + dt) < V.every) continue; p.vent = 0; const x = Math.floor(p.x + (rand(s) - .5) * 5), y = Math.floor(p.y + (rand(s) - .5) * 5); if (isleAt(x, y) === id && !safeAt(s, x + .5, y + .5) && !machineAt(s, x, y) && !s.nodes[key(x, y)]?.k) (s.blasts ||= []).push({ x: x + .5, y: y + .5, t: V.warn, max: V.warn, r: V.r, vent: true }); } }
  if (!s.blasts?.length) return;
  for (const b of s.blasts) if ((b.t -= dt) <= 0) { ev.push({ e: 'blast', x: b.x, y: b.y, r: b.r }); K.caught(s, b, ev); for (const [id, q] of Object.entries(s.players)) if (Math.hypot(q.x - b.x, q.y - b.y) < b.r && (b.rock || !dining(s, q, 'pie'))) harm(s, q, id, R.bites(b.by, b.n || 1), ev); const o = b.loose && s.foes.find(f => f.id === b.loose); if (o) { (o.loose ||= []).push([b.x, b.y]); if (o.loose.length > R.MOVES.toss.keep) o.loose.shift(); } }
  s.blasts = s.blasts.filter(b => b.t > 0);
}
// A boss piece goes straight into the shared store, so it can't fall off the edge.
// The stone where a beaten boss fell. Standing by it, you can call the boss back.
export const recalls = s => Object.keys(R.REMATCH).filter(k => s.beaten[k] && (!R.REMATCH[k].won || s.stage >= R.WON) && !s.foes.some(f => f.kind === k));
export const recallAt = k => { const I = ISLANDS[R.BOSSES[k].isle]; return [I.cx, I.cy]; };
export const rewardOf = s => ({ [Object.keys(R.METALS).filter(k => unlocked(s, RECIPES[k])).at(-1)]: R.REWARD.bars, ...(Object.values(s.mines).some(m => m.done >= 1) ? { shard: R.REWARD.shards } : {}) });
function winAgain(s, o, pid, ev) {
  const mine = s.inv, Q = R.REMATCH[o.kind], q = s.players[pid] || Object.values(s.players)[0], first = !((s.again ||= {})[o.kind] > 0); s.again[o.kind] = (s.again[o.kind] || 0) + 1; if (s.paid) delete s.paid[o.kind]; for (const f of s.foes) if (f.minion && f.isle === o.isle) f.hp = 0; s.kills++;
  const got = { ...rewardOf(s), ...(first && !total(s, Q.keep) ? { [Q.keep]: 1 } : {}) }; if (first) for (const id in s.players) if (id !== pid && s.players[id] !== q && as(s, id, () => s.inv !== mine && !(s.inv[Q.keep] > 0))) give(s, Q.keep, 1, s.players[id].x, s.players[id].y, ev, id); for (const i in got) if (give(s, i, got[i], q.x, q.y, ev, pid)) ev.push({ e: 'gain', item: i, n: got[i], x: q.x, y: q.y - .6, pid }); learn(s, pid, 'combat', Math.round(R.FOES[o.kind].xp / 2), 5, ev); tidy(s);
  for (const u of Object.values(s.players)) { u.hp = heartsOf(s, u); if (u.foe === o.id) u.foe = null; } ev.push({ e: 'poof', x: o.x, y: o.y, kind: o.kind }, { e: 'won', kind: o.kind, x: o.x, y: o.y, again: true, item: got[Q.keep] ? Q.keep : '', pid });
}
function win(s, o, pid, ev) {
  if (o.again) return winAgain(s, o, pid, ev);
  const B = R.BOSSES[o.kind]; s.beaten[o.kind] = true; (s.met ||= {})[o.kind] = 1; for (const f of s.foes) if (f.minion && f.isle === o.isle) f.hp = 0; s.kills++; if (!total(s, B.piece)) { const q = s.players[pid] || Object.values(s.players)[0]; give(s, B.piece, 1, q.x, q.y, ev, pid); } learn(s, pid, 'combat', R.FOES[o.kind].xp, 5, ev, o.kind);
  for (const q of Object.values(s.players)) { q.hp = heartsOf(s, q); if (q.foe === o.id) q.foe = null; } ev.push({ e: 'poof', x: o.x, y: o.y, kind: o.kind }, { e: 'won', kind: o.kind, x: o.x, y: o.y, item: B.piece, pid });
}
function shock(s, p, pid, ev) {
  const x = Math.floor(p.x), y = Math.floor(p.y), k = key(x, y); if (p.lay || p.ride || !G.shocks(s, x, y)) { delete p.zap; return; } if (p.zap === k || p.safe > 0) return;
  const n = ev.length; p.zap = k; harm(s, p, pid, R.POWER.shock, ev, true); const h = ev.slice(n).find(e => e.e === 'hurt' && e.pid === pid); if (h) h.by = 'wire';
}
function harm(s, p, pid, n, ev, home) { // home: the light of a camp keeps creatures away, but not this
  if (p.safe > 0 || p.ride || Mg.under(s, p) || (!home && safeAt(s, p.x, p.y))) return;
  if (guarding(s, p)) { // a raised buckler: early enough and nothing gets through
    const Q = R.SHIELD, perfect = s.time - p.guardAt < (pid.startsWith('g_') ? Q.late : Q.perfect); n = perfect ? 0 : n - Q.less;
    if (perfect) { for (const f of s.foes) if (!R.FOES[f.kind].boss && !hidden(f) && gapTo(p, f) < 2) { f.st = 'rest'; f.t = Q.stun; } if (has(s, p, 'moonsilver') && !(s.time < p.moon) && p.hp < heartsOf(s, p)) { p.hp++; p.moon = s.time + R.SETS.moonsilver.every; ev.push({ e: 'heal', pid }); } }
    ev.push({ e: 'parry', perfect, pid, x: p.x, y: p.y }); if (n <= 0) { p.safe = .6; return; }
  }
  n = Mg.soften(s, p, pid, n, ev); if (n <= 0) { p.safe = .6; return; }
  if (Wo.cloaked(s, p, pid, ev)) { p.safe = .8; return; }
  if ((n = Far.spared(s, p, pid, n, ev)) <= 0) return; if (p.hp <= 2 && has(s, p, 'iron')) n = Math.min(n, 1); p.sore = s.time; p.hp -= n; p.safe = 1.1; p.heal = 0; p.line = null; ev.push({ e: 'hurt', pid, x: p.x, y: p.y }); if (p.hp > 0) return;
  if (dining(s, p, 'spare')) { p.hp = 1; p.safe = 1.8; p.until = 0; ev.push({ e: 'secondwind', pid, x: p.x, y: p.y }); return; }
  if (levelOf(p, 'combat') >= 15 && !(s.time < p.wind)) { p.hp = 2; p.safe = 1.8; p.wind = s.time + 60; ev.push({ e: 'secondwind', pid, x: p.x, y: p.y }); return; }
  const boss = s.foes.find(f => R.FOES[f.kind].boss && f.isle === isleAt(Math.floor(p.x), Math.floor(p.y))); if (boss && !boss.again) s.tries[boss.kind] = Math.min(5, (s.tries[boss.kind] || 0) + 1);
  faint(s, p, pid, ev);
}
function faint(s, p, pid, ev) { if (Mg.rise(s, p, pid, ev)) return; delete p.warpAt; Dl.back(s, pid, ev); const pack = !!Pk.fall(s, p, pid, ev); Hu.wake(p);
  // Out of light: Wick wakes by the nearest workbench outside the dark, or at Home. The bag stays where Wick fell.
  const b = Object.values(s.machines).filter(m => m.kind === 'bench' && !ISLANDS[isleAt(m.x, m.y)]?.foes).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0], q = b && D4.map(([x, y]) => [b.x + x, b.y + y]).find(([x, y]) => tileAt(s, x, y) && !machineAt(s, x, y));
  const F = floorOf(p); if (F) { const h = hatchAt(s, F.mine); p.x = h[0] + .5; p.y = h[1] + 1.4; if (!tileAt(s, h[0], Math.floor(p.y))) p.y = h[1] + .5; p.hp = heartsOf(s, p); p.safe = 2; p.mine = p.foe = null; ev.push({ e: 'out', pid, pack }); return; }
  p.x = q ? q[0] + .5 : SPAWN.x; p.y = q ? q[1] + .5 : SPAWN.y; p.hp = heartsOf(s, p); p.safe = 2; p.mine = p.foe = null; ev.push({ e: 'out', pid, pack });
}
const PITS = Object.keys(ISLANDS).filter(id => ISLANDS[id].foes);
export const shove = (p, dx, dy, n) => { const l = Math.hypot(dx, dy) || 1; p.sx = dx / l; p.sy = dy / l; p.shove = n / 12; };
// Wind on the Peaks: a second of warning, then everyone out there slides the same way.
export const gustOf = (s, id) => { const G = ISLANDS[id]?.gust; if (!G) return null; const n = Math.floor(s.time / G.every), at = s.time % G.every; return { in: G.every - at, warn: at > G.every - G.warn, dir: [[1, 0], [-1, 0], [0, 1], [1, 0], [0, -1]][n % 5], blow: at < .3 }; };
function gusts(s, dt, ev) { for (const id in ISLANDS) { const G = ISLANDS[id].gust; if (!G || Math.floor(s.time / G.every) === Math.floor((s.time - dt) / G.every)) continue; const n = Math.floor(s.time / G.every) - 1, d = [[1, 0], [-1, 0], [0, 1], [1, 0], [0, -1]][n % 5]; for (const [pid, p] of Object.entries(s.players)) if (!p.ride && !boon(s, 'wren') && !dining(s, p, 'bake') && !sheltered(p.x, p.y) && isleAt(Math.floor(p.x), Math.floor(p.y)) === id) { shove(p, ...d, G.push); ev.push({ e: 'gust', pid, x: p.x, y: p.y, dir: d }); } } }
function stepFoes(s, dt, ev) {
  gusts(s, dt, ev); stepBlasts(s, dt, ev);
  for (const id of PITS) {
    const I = ISLANDS[id], ps = Object.entries(s.players).filter(([, p]) => I.floor ? isleAt(Math.floor(p.x), Math.floor(p.y)) === id : Math.hypot(p.x - I.cx, p.y - I.cy) < Math.max(I.rx, I.ry) + 7), pack = packOf(s, id), seen = ps.map(([k, p]) => p.ghost ? [k, { x: p.ghost.x, y: p.ghost.y, safe: 9, hp: 9 }] : [k, p]).filter(([k]) => !unseen(s, s.players[k]) && !Mg.unseen(s, s.players[k])); /* a mirage is seen in Wick's place */ if (!ps.length) { if (s.foes.some(f => f.isle === id)) s.foes = s.foes.filter(f => f.isle !== id); s.foeT[id] = {}; continue; }
    // Each kind keeps its own number. The first ones are already there; later ones take a while.
    const T = s.foeT[id] ||= {}; for (const kind in pack) { if (I.boss) break; if ((kind === I.after || R.FOES[kind].late) && Object.keys(R.LOCKS).some(k => R.LOCKS[k].isle === id && sealed(s, k))) continue; if (s.foes.filter(f => f.isle === id && f.kind === kind).length >= pack[kind]) { T[kind] = Math.max(T[kind] || 0, 1); continue; } if (T[kind] && (T[kind] = Math.max(.001, T[kind] - dt / (I.floor ? 4 : calm(s, id) ? 30 : 9))) > .001) continue;
      for (let i = 0; i < 14; i++) { const a = rand(s) * 6.283, r = Math.sqrt(rand(s)) * .85, x = I.cx + .5 + Math.cos(a) * r * I.rx, y = I.cy + .5 + Math.sin(a) * r * I.ry; if (isleAt(Math.floor(x), Math.floor(y)) !== id || Gd.hole(s, key(Math.floor(x), Math.floor(y))) || safeAt(s, x, y) || ps.some(([, p]) => Math.hypot(p.x - x, p.y - y) < (i < 9 ? 4 : 2.6))) continue; // closer when there is nowhere else, or a small patch would stay empty around you
        s.foes.push({ id: s.nextId++, isle: id, kind, x, y, hp: R.FOES[kind].hp, shield: R.FOES[kind].shield || 0, ...(R.FOES[kind].elite ? { plate: R.FLOOR[3].plate } : {}), st: 'idle', t: 1, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 }); ev.push({ e: 'spawn', x, y }); break; } }
    if (I.boss) { let b = s.foes.find(f => f.isle === id && f.kind === I.boss); if (!b && !s.beaten[I.boss]) s.foes.push(b = { id: s.nextId++, isle: id, kind: I.boss, x: I.cx + .5, y: I.cy + .5, st: 'sleep', t: 0, hp: 0, kx: 0, ky: 0, hurt: 0, dx: 0, dy: 0, rocks: [] }), setPart(b, s.part && R.BOSSES[I.boss].parts ? s.part : 0); if (b) named(b, ev, () => stepBoss(s, b, ps, dt, ev)); for (const f of s.foes) if (f.isle === id && f !== b) stepFoe(s, f, Mg.seen(s, f, seen), f.chill > 0 ? dt / 2 : f.dust > s.time ? dt * 2 / 3 : dt, ev, dt); continue; }
    for (const f of s.foes) if (f.isle === id) stepFoe(s, f, Mg.seen(s, f, seen), f.chill > 0 ? dt / 2 : f.dust > s.time ? dt * 2 / 3 : dt, ev, dt);
  }
}
// The boss you are fighting right now, if any.
export const bossAt = (s, p) => s.foes.find(f => R.FOES[f.kind].boss && f.st !== 'sleep' && f.isle === isleAt(Math.floor(p.x), Math.floor(p.y)));
// Players in the world right now. A friend who left is in s.guests, not here. A boss has its health times this, set as it wakes and not changed during the fight.
export const crowd = s => Math.max(1, Object.keys(s.players).length);
export const bossHp = (s, k) => Math.round(R.FOES[k].hp * (1 - .1 * (s.tries[k] || 0)) * crowd(s));
// The Foreman: runs in straight lines and slams the ground. Only a boulder cracks its armour.
const CALM = new Set(['sleep', 'wake', 'rise', 'open', 'rest', 'last']); // states that keep their own time
// A boss's warning carries which attack is coming, such as 'foreman_slam', so each can sound like itself.
function named(f, ev, step) {
  const n = ev.length, was = f.st, as = bossOf(f).as || f.kind; step(); let w = ev.slice(n).find(e => e.e === 'wind' && e.kind === f.kind); if (!w && f.st === 'call' && was !== 'call') ev.push(w = { e: 'wind', x: f.x, y: f.y, kind: f.kind }); if (!w) return;
  if (f.st === 'more' && f.move === 'wind' && was === 'walk') { ev.splice(ev.indexOf(w), 1); return; } // Stormcrown's wind says so itself, once it knows which way
  w.as = as + '_' + (f.st === 'more' && as !== 'last' ? f.move : as === 'darksun' && f.st === 'cast' ? ev.slice(n).some(e => e.e === 'spawn') || f.t < .2 ? 'steal' : 'flare' : f.st);
}
function stepBoss(s, f, ps, dt, ev) {
  const Z = R.FIERCE[f.kind]; if (!Z) return bossTurn(s, f, ps, dt, ev, harm); const was = new Set(s.blasts);
  bossTurn(s, f, ps, CALM.has(f.st) ? dt : dt * Z.pace, ev, (s, p, id, n, ev, home) => harm(s, p, id, R.bites(f.kind, n), ev, home));
  for (const b of s.blasts || []) if (!was.has(b)) { b.by = f.kind; b.t /= Z.pace; b.max /= Z.pace; }
}
function bossTurn(s, f, ps, dt, ev, harm) {
  const F = R.FOES[f.kind], B = bossOf(f), I = ISLANDS[f.isle], ok = (x, y) => isleAt(Math.floor(x), Math.floor(y)) === f.isle, here = ps.filter(([, p]) => ok(p.x, p.y) && !p.ride), near = here.map(([id, p]) => [Math.hypot(p.x - f.x, p.y - f.y), p, id]).sort((a, b) => a[0] - b[0])[0];
  f.t -= dt; f.hurt -= dt; f.rocks.forEach((r, i) => { if (r > 0) f.rocks[i] = Math.max(0, r - dt); });
  const thud = f.st === 'sleep' && s.sword >= F.blade && !dim(s, f.kind) && !(B.lock && sealed(s, B.lock)) && Math.min(99, ...ps.map(([, p]) => Math.hypot(p.x - f.x, p.y - f.y))); if (thud > 2.8 && thud < R.MOVES.thud.from && (f.thud = (f.thud || 0) - dt) <= 0) { f.thud = R.MOVES.thud.every; ev.push({ e: 'near', kind: f.kind, x: f.x, y: f.y, d: thud }); }
  // Nobody left to fight: back to the middle and to sleep, good as new.
  if (!near) { if (f.st !== 'sleep' && (f.gone = (f.gone || 0) + dt) > 2.5) { if (f.again) { s.foes = s.foes.filter(o => o.isle !== f.isle); return; } f.st = 'sleep'; f.x = I.cx + .5; f.y = I.cy + .5; setPart(f, f.part || 0); f.gone = 0; f.t = 0; } if (f.st === 'sleep') return; } else f.gone = 0;
  const d = near ? near[0] : 99, p = near?.[1];
  if (f.st === 'sleep') { f.max = bossHp(s, f.kind); f.hp = B.parts ? f.max * (B.parts.length - (f.part || 0)) / B.parts.length : f.max; if (B.lamps) f.lit = B.lamps.map(() => 1); s.foes = s.foes.filter(o => !(o.minion && o.isle === f.isle)); if (d < 2.8 && !(f.t > 0) && B.lock && sealed(s, B.lock)) { f.t = 3; const L = R.LOCKS[B.lock]; ev.push({ e: 'shut', x: f.x, y: f.y - .6, left: L.n - (s.locks[B.lock] || 0), what: L.what, pid: near[2] }); } else if (d < 2.8 && !(f.t > 0) && B.key && !everyones(s, B.key) && !(s.part > 0)) { f.t = 3; ev.push({ e: 'shut', x: f.x, y: f.y - .6, key: B.key, pid: near[2] }); } else if (d < 2.8 && !(f.t > 0) && dim(s, f.kind)) { f.t = 4; ev.push({ e: 'shut', x: f.x, y: f.y - .6, lamps: R.LAMPS[f.kind], have: lamps(s), pid: near[2] }); } else if (d < 2.8 && !(f.t > 0)) { if (s.sword < F.blade) { f.t = 2.5; ev.push({ e: 'block', x: f.x, y: f.y - .6, need: F.blade, asleep: true, pid: near[2] }); } else { f.st = 'wake'; f.t = 1.6; f.slams = 0; ev.push({ e: 'boss', kind: f.kind, x: f.x, y: f.y }); } } return; }
  const mad = !!f.again || f.hp < f.max / 2; if (mad && !f.mad) ev.push({ e: 'rage', kind: f.kind, x: f.x, y: f.y }); f.mad = mad;
  Ac.beside(s, f, here, p, dt, ev, ok, { rand, harm });
  const as = B.as || f.kind; if (as === 'swallower') return stepWorm(s, f, here, near, dt, ev, ok, harm);
  if (as === 'tidecap') return stepCrab(s, f, here, near, dt, ev, ok, harm);
  if (as === 'snuffer') return stepSnuffer(s, f, here, near, dt, ev, ok, harm); if (as === 'halo') return halo(s, f, here, near, dt, ev, ok, { harm });
  if (as === 'greenkeeper') return Gr.stepKeeper(s, f, B, here, near, dt, ev, ok, { rand, winds, harm });
  { const own = Far.boss(as); if (own) return own(s, f, B, here, near, dt, ev, ok, { rand, winds, harm, shove, win }); }
  if (as === 'last') return stepLast(s, f, here, near, dt, ev, ok, harm);
  // Whatever it slams into shakes stones loose: one over you, and one or two close by.
  const rubble = () => { if (!p || Ac.borrows(f)) return; const a = rand(s) * 6.283; for (const [r, w] of [[0, 0], [2.1, a], ...(f.mad ? [[2.1, a + 2.4]] : [])]) { const x = p.x + Math.cos(w) * r, y = p.y + Math.sin(w) * r; if (ok(x, y)) (s.blasts ||= []).push({ x, y, r: R.RUBBLE.r, t: R.RUBBLE.secs, max: R.RUBBLE.secs, rock: true }); } };
  const aim = (w = 1) => { const l = d || 1; f.dx = (p.x - f.x) / l; f.dy = (p.y - f.y) / l; f.st = 'aim'; winds(f, B.warn * w); f.fixed = false; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); };
  if (f.st === 'wake') { if (f.t <= 0) { f.st = 'walk'; f.t = .8; f.twice = 0; } }
  else if (f.st === 'walk') { if (!p) return; if (d > 1.7) { const x = f.x + (p.x - f.x) / d * F.speed * dt, y = f.y + (p.y - f.y) / d * F.speed * dt; if (ok(x, y)) { f.x = x; f.y = y; } }
    // A slam answers staying close, never twice running, and the first move is always a charge.
    const T = R.MOVES.toss, up = f.t <= 0 && (f.again || f.hp < f.max * T.below) && f.moves % T.every === 2 && f.tossed !== f.moves ? B.rocks.map((q, i) => [Math.hypot(q[0] + .5 - f.x, q[1] + .5 - f.y), i]).filter(q => f.rocks[q[1]] <= 0).sort((a, b) => a[0] - b[0])[0] : null;
    if (up) { f.tossed = f.moves; f.st = 'lift'; f.t = T.lift; f.rocks[up[1]] = B.rockBack; ev.push({ e: 'lift', x: B.rocks[up[1]][0] + .5, y: B.rocks[up[1]][1] + .5 }); return; }
    if (f.again && f.t <= 0 && f.moves % 4 === 3 && f.caved !== f.moves) { f.caved = f.moves; f.st = 'cast'; f.t = V.rows(s, f, p, I, ok, rand) + .2; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); return; }
    if (f.t <= 0) { if (d < 2.5 && f.moves && f.slams < 1) { f.st = 'slam'; winds(f, B.warn); f.slams++; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else { aim(); f.slams = 0; f.twice = f.mad ? 2 : f.hp < f.max * .8 ? 1 : 0; } f.moves = (f.moves || 0) + 1; } }
  else if (f.st === 'lift') { if (f.t <= 0) { const T = R.MOVES.toss; if (p) (s.blasts ||= []).push({ x: p.x, y: p.y, r: T.r, t: T.secs, max: T.secs, rock: true, n: T.dmg, loose: f.id }); f.st = 'rest'; f.t = T.after; } }
  else if (f.st === 'aim') { if (f.t > B.set) { if (p && d > .3) { const a = Math.atan2(f.dy, f.dx), w = Math.atan2(p.y - f.y, p.x - f.x), o = Math.atan2(Math.sin(w - a), Math.cos(w - a)), n = a + Math.max(-B.turn * dt, Math.min(B.turn * dt, o)); f.dx = Math.cos(n); f.dy = Math.sin(n); } } else if (!f.fixed) { f.fixed = true; ev.push({ e: 'fixed', x: f.x, y: f.y }); } if (f.t <= 0) { f.st = 'run'; f.t = 2; } }
  else if (f.st === 'run') { const x = f.x + f.dx * B.run * dt, y = f.y + f.dy * B.run * dt, i = B.rocks.findIndex(([a, b], i) => f.rocks[i] <= 0 && Math.hypot(a + .5 - x, b + .5 - y) < 1.15 && (a + .5 - f.x) * f.dx + (b + .5 - f.y) * f.dy > 0), j = (f.loose || []).findIndex(([a, b]) => Math.hypot(a - x, b - y) < 1.15 && (a - f.x) * f.dx + (b - f.y) * f.dy > 0);
    if (i < 0 && j >= 0) { const [a, b] = f.loose.splice(j, 1)[0]; f.st = 'open'; f.t = B.open; f.twice = 0; ev.push({ e: 'crack', x: a, y: b }); return; }
    if (i >= 0) { f.rocks[i] = B.rockBack; f.st = 'open'; f.t = B.open; f.twice = 0; ev.push({ e: 'crack', x: B.rocks[i][0] + .5, y: B.rocks[i][1] + .5 }); }
    else if (!ok(x + f.dx * .6, y + f.dy * .6) || f.t <= 0) { ev.push({ e: 'thud', x: f.x, y: f.y }); if (f.twice && p) { f.twice--; aim(Ac.borrows(f) && !f.twice ? Ac.A.wait : 1); } else if (f.moves > 1) { rubble(); f.st = 'rest'; f.t = 1; } else { f.st = 'rest'; f.t = 1; } }
    else { f.x = x; f.y = y; if (Ac.borrows(f)) Ac.trail(s, f, ok); for (const [, q, id] of here.map(([id, q]) => [0, q, id])) if (Math.hypot(q.x - f.x, q.y - f.y) < B.lane) harm(s, q, id, F.dmg, ev); } }
  else if (f.st === 'slam') { if (f.t <= 0) { ev.push({ e: 'slam', x: f.x, y: f.y }); for (const [id, q] of here) if (Math.hypot(q.x - f.x, q.y - f.y) < B.ring) harm(s, q, id, Ac.borrows(f) ? 2 : 1, ev); if (f.mad) rubble(); f.st = 'rest'; f.t = f.mad ? .6 : 1; } }
  else if (f.t <= 0) { f.st = 'walk'; f.t = f.mad ? .5 : 1; }
}
// The Dune Swallower: follows under the sand, bursts up where it stopped, and bumps its head on stone.
function stepWorm(s, f, here, near, dt, ev, ok, harm) {
  const F = R.FOES[f.kind], B = bossOf(f), p = near?.[1], dive = () => { f.st = 'under'; f.t = f.quick ? .25 : (f.mad ? 1 : 1.6) + rand(s); f.shots = null; f.fakes = []; if (!f.quick && p) { const Q = R.MOVES.mounds, n = f.again ? Q.again : Q.at.reduce((n, q) => f.hp < f.max * q.below ? q.n : n, 0), a0 = rand(s) * 6.283; for (let i = 0; i < n; i++) { const a = a0 + i * 6.283 / n, at = r => [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r], [x, y] = [Q.from, Q.off, 1.4].map(at).find(q => ok(...q)) || [f.x, f.y]; f.fakes.push({ x, y, a }); } } ev.push({ e: 'dive', x: f.x, y: f.y }); };
  V.pools(s, f, here, dt); if (f.st !== 'wake') V.lays(s, f, R.MOVES.eggs, ISLANDS[f.isle], ok, rand, ev, p);
  const follow = (o, v) => { if (!p) return; const l = Math.hypot(p.x - o.x, p.y - o.y); if (l > .1) { const m = Math.min(l, v * dt), x = o.x + (p.x - o.x) / l * m, y = o.y + (p.y - o.y) / l * m; if (ok(x, y)) { o.x = x; o.y = y; } } return l; };
  if (f.st === 'wake') { if (f.t <= 0) { f.ups = 0; dive(); } }
  else if (f.st === 'under') { const l = follow(f, F.speed * (f.quick ? 1.35 : f.mad ? 1.2 : 1)); for (const o of f.fakes || []) { const Q = R.MOVES.mounds; if (!p) break; const gx = p.x + Math.cos(o.a) * Q.off - o.x, gy = p.y + Math.sin(o.a) * Q.off - o.y, g = Math.hypot(gx, gy), m = Math.min(g, F.speed * Q.pace * dt); if (g > .05 && ok(o.x + gx / g * m, o.y + gy / g * m)) { o.x += gx / g * m; o.y += gy / g * m; } } if (p && f.t <= 0 && (l < .5 || f.t < -2.5)) { f.st = 'wait'; f.w = f.t = B.warn * (f.again ? R.MOVES.bite : f.mad ? R.RAGE : 1); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } }
  else if (f.st === 'wait') { if (f.t <= 0) { const twins = f.fakes || []; f.fakes = []; const on = B.slabs.findIndex(([a, b], i) => !(f.rocks[i] > 0) && Math.hypot(a + .5 - f.x, b + .5 - f.y) < 1.15), slab = on >= 0; if (slab) f.rocks[on] = R.MOVES.slabBack; else f.pools.push({ x: f.x, y: f.y, r: R.MOVES.sink.r, t: R.MOVES.sink.secs }); for (const o of twins) { ev.push({ e: f.again ? 'slam' : 'sift', x: o.x, y: o.y, soft: true }); if (f.again) for (const [id, q] of here) if (Math.hypot(q.x - o.x, q.y - o.y) < B.ring) harm(s, q, id, 1, ev); } ev.push({ e: slab ? 'crack' : 'slam', x: f.x, y: f.y, soft: !slab }); for (const [id, q] of here) if (Math.hypot(q.x - f.x, q.y - f.y) < B.ring) harm(s, q, id, F.dmg, ev); f.ups++; f.quick = !slab && f.mad && !f.quick; f.st = slab ? 'open' : 'up'; f.t = slab ? B.open : f.quick ? .5 : B.up; } }
  // On sand it spits every second time: one blot at you, two beside you. Once it rages it dives straight back for a second bite, then spits.
  else if (f.st === 'up') { if (f.t <= B.up - .3 && !f.quick && (f.mad || f.ups % 2 === 0) && p && !f.shots) { const a = rand(s) * 6.283; f.shots = [[0, 0], [2.3, a], [2.3, a + 2.6]].map(([r, a]) => [p.x + Math.cos(a) * r, p.y + Math.sin(a) * r]); f.st = 'spit'; winds(f, B.spit); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else if (f.t <= 0) dive(); }
  else if (f.st === 'spit') { if (f.t <= 0) { for (const [x, y] of f.shots) { ev.push({ e: 'spit', x, y }); for (const [id, q] of here) if (Math.hypot(q.x - x, q.y - y) < B.blot) harm(s, q, id, 1, ev); } f.st = 'up'; f.t = .9; } }
  else if (f.t <= 0) dive();
}
// Old Tidecap: sweeps the half of the shoal you stand in, often twice and three times in a rage, then lies open. The last sweep goes for you. With the first sweep a stone falls just past the middle, so a short step is not enough. Now and then the tide comes in.
function stepCrab(s, f, here, near, dt, ev, ok, harm) {
  const F = R.FOES[f.kind], B = bossOf(f), I = ISLANDS[f.isle], mid = I.cx + .5, p = near?.[1], side = q => f.ax ? q.y < I.cy + .5 ? -1 : 1 : q.x < mid ? -1 : 1;
  if (f.tide > 0) { f.tide -= dt; for (const [, q] of here) if (wading(f, q)) q.slow = .15; }
  const claw = (w, again) => { if (Ac.borrows(f)) { f.ax = f.ax ? 0 : 1; if (p) w = side(p); } f.side = w; f.st = 'claw'; f.w = f.t = B.warn * (Ac.borrows(f) ? (f.ax ? Ac.A.tall : Ac.A.broad) * (again && rand(s) < .5 ? Ac.A.wait : 1) : 1); if (f.turns > 1 && !again && p && !Ac.borrows(f) && ok(mid - w * 1.05, p.y)) (s.blasts ||= []).push({ x: mid - w * 1.05, y: p.y, r: .8, t: f.t + .05, max: f.t + .05, rock: true }); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); };
  if (f.st !== 'wake' && !Ac.borrows(f)) V.lays(s, f, R.MOVES.pearls, I, ok, rand, ev, p);
  if (f.st === 'wake') { if (f.t <= 0) { f.st = 'walk'; f.t = 1; f.turns = 0; f.tide = 0; } }
  else if (f.st === 'walk') { if (p) { const x = f.x + Math.sign(p.x - f.x) * F.speed * dt, y = f.y + Math.sign(p.y - f.y) * F.speed * dt; if (Math.abs(p.x - f.x) > .2 && Math.abs(x - mid) < 1.2) f.x = x; if (Math.abs(p.y - f.y) > 1.2 && Math.abs(y - I.cy - .5) < 2.6) f.y = y; if (f.t <= 0) { if (!Ac.borrows(f) && (f.again || f.hp < f.max * R.MOVES.bubbles) && f.turns % 3 === 2 && f.blown !== f.turns) { f.blown = f.turns; f.st = 'cast'; f.t = V.ring(s, f, p, I, ok, rand) + .25; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); return; } f.both = f.mad || Ac.borrows(f) ? 2 : f.turns % 2; if (++f.turns % 3 === 0 && !Ac.borrows(f)) { f.tide = B.tide; ev.push({ e: 'tide', x: f.x, y: f.y }); } claw(side(p)); } } }
  else if (f.st === 'claw') { if (f.t <= 0) { ev.push(f.ax ? { e: 'slam', x: mid, y: I.cy + .5 + f.side * 2.8 } : { e: 'slam', x: mid + f.side * 2.4, y: f.y, ...(f.kind === 'tidecap' ? { half: f.side, isle: f.isle } : {}) }); for (const [id, q] of here) if (side(q) === f.side) harm(s, q, id, F.dmg, ev); if (f.both) { f.both--; claw(f.both || !p ? -f.side : side(p), true); } else { f.st = 'open'; f.t = B.open; } } }
  else if (f.t <= 0) { f.st = 'walk'; f.t = 1; }
}
export const wading = (f, q) => { const I = ISLANDS[f.isle]; return Math.max(Math.abs(q.x - I.cx - .5) / 2.7, Math.abs(q.y - I.cy - .5) / 3.7) > 1; };
// The Snuffer: breathes at you, charges, then draws the light out of several lamps at once, over and over. In a rage it turns and breathes again after a charge. Stand by a dark lamp to light it; a corner left dark is struck again and again.
export const inCone = (f, x, y) => { const B = R.BOSSES.snuffer, l = Math.hypot(x - f.x, y - f.y); return l < B.cone && (l < .6 || ((x - f.x) * f.dx + (y - f.y) * f.dy) / l > Math.cos(B.wide)); };
export const cornerOf = (B, x, y) => { let best = 0, l = 1e9; B.lamps.forEach(([a, b], i) => { const d = Math.hypot(x - a - .5, y - b - .5); if (d < l) { l = d; best = i; } }); return best; };
function stepSnuffer(s, f, here, near, dt, ev, ok, harm) {
  const F = R.FOES[f.kind], B = bossOf(f), p = near?.[1], d = near?.[0], at = i => [B.lamps[i][0] + .5, B.lamps[i][1] + .5]; f.warm ||= B.lamps.map(() => 0);
  if (f.dusk && V.dusk(s, f, B, here, dt, ev, harm)) return;
  if (!f.dusk) B.lamps.forEach((_, i) => { if (f.lit[i]) return; const [x, y] = at(i); if (here.some(([, q]) => Math.hypot(q.x - x, q.y - y) < 1.25)) { if ((f.warm[i] += dt) >= B.relight) { f.lit[i] = 1; f.warm[i] = 0; ev.push({ e: 'relit', x, y }); } } else f.warm[i] = 0; });
  f.dark ||= []; B.lamps.forEach((_, i) => { if (f.lit[i] || f.dusk || f.st === 'wake') { f.dark[i] = B.first; return; } if ((f.dark[i] = (f.dark[i] ?? B.first) - dt) > 0) return; f.dark[i] = B.every; const [x, y] = at(i); ev.push({ e: 'slam', x, y }); for (const [id, q] of here) if (cornerOf(B, q.x, q.y) === i) harm(s, q, id, 1, ev); });
  const face = (x, y) => { const l = Math.hypot(x - f.x, y - f.y) || 1; f.dx = (x - f.x) / l; f.dy = (y - f.y) / l; }, walk = (x, y) => { face(x, y); const a = f.x + f.dx * F.speed * dt, b = f.y + f.dy * F.speed * dt; if (ok(a, b)) { f.x = a; f.y = b; } }, ready = st => { f.st = st; f.w = f.t = (st === 'breath' ? B.blow : B.aim)[f.mad ? 1 : 0] + (st === 'breath' && rand(s) < .4 ? B.hold : 0); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); };
  if (f.st === 'wake') { if (f.t <= 0) { f.st = 'walk'; f.t = 1; f.turn = 0; f.helped = !B.helpers; } return; }
  if (f.st === 'walk') { if (!p) return; const turn = f.turn % 3, far = i => Math.hypot(at(i)[0] - p.x, at(i)[1] - p.y), lit = B.lamps.map((_, i) => i).filter(i => f.lit[i]).sort((a, b) => far(b) - far(a));
    if (!f.helped && f.hp < f.max / 2) { f.helped = true; for (let i = 0; i < B.helpers; i++) s.foes.push({ id: s.nextId++, isle: f.isle, kind: 'nshade', minion: true, x: f.x + (i ? 1.5 : -1.5), y: f.y, hp: R.FOES.nshade.hp, shield: 0, st: 'rest', t: 1.5, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 }); ev.push({ e: 'boss', kind: f.kind, x: f.x, y: f.y, again: true }); }
    const due = f.again ? R.MOVES.dusk.again : R.MOVES.dusk.at; if (!f.dusk && f.hp < f.max * due[f.dusks || 0]) { f.dusks = (f.dusks || 0) + 1; f.lit = B.lamps.map(() => 0); f.dusk = { t: 0, hold: B.lamps.map(() => 0) }; f.t = 1.4; ev.push({ e: 'lightsout', x: f.x, y: f.y }); return; }
    if (f.dusk) { if (f.t <= 0) { face(p.x, p.y); ready('aim'); } return; }
    if (f.t <= 0 && turn === 2) { f.turn++; if (lit.length > 1) { f.doomed = lit.slice(0, B.puts[f.mad ? 1 : 0]); f.st = 'gulp'; f.w = f.t = B.gulp; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); return; } }
    if (d > 2) walk(p.x, p.y); if (f.t <= 0) { face(p.x, p.y); f.turn++; ready(turn === 1 ? 'aim' : 'breath'); } }
  else if (f.st === 'breath') { if (f.t <= 0) { ev.push({ e: 'breath', x: f.x, y: f.y, dx: f.dx, dy: f.dy }); B.lamps.forEach((_, i) => { const [x, y] = at(i); if (f.lit[i] && inCone(f, x, y)) { f.lit[i] = 0; ev.push({ e: 'snuffed', x, y }); } }); for (const [id, q] of here) if (inCone(f, q.x, q.y)) harm(s, q, id, F.dmg, ev); f.st = 'rest'; f.t = B.rest; } }
  else if (f.st === 'gulp') { if (f.t <= 0) { for (const i of f.doomed) if (f.lit[i]) { const [x, y] = at(i); f.lit[i] = 0; ev.push({ e: 'snuffed', x, y }); } f.doomed = null; f.st = 'rest'; f.t = B.rest / 2; } }
  else if (f.st === 'aim') { if (f.t <= 0) { f.st = 'run'; f.t = .6; } }
  else if (f.st === 'run') { const x = f.x + f.dx * B.run * dt, y = f.y + f.dy * B.run * dt; if (ok(x + f.dx * .6, y + f.dy * .6) && f.t > 0) { f.x = x; f.y = y; for (const [id, q] of here) if (Math.hypot(q.x - f.x, q.y - f.y) < B.lane) harm(s, q, id, F.dmg, ev); } else if (f.mad && p && !f.dusk) { face(p.x, p.y); ready('breath'); } else { f.st = 'rest'; f.t = B.rest; } }
  else if (f.t <= 0) { f.st = 'walk'; f.t = B.calm[f.mad ? 1 : 0]; }
}
// The Long Dark, almost out: no armour left, only everything it has learned. It is short, and there is nowhere to rest.
function stepLast(s, f, here, near, dt, ev, ok, harm) {
  const F = R.FOES[f.kind], B = bossOf(f), I = ISLANDS[f.isle], L = R.MOVES.last, p = near?.[1], d = near?.[0];
  if (f.st === 'wake') { if (f.t <= 0) { f.st = 'walk'; f.t = .8; f.casts = 0; } }
  else if (f.st === 'walk') { if (!p) return; if (d > 1.7) { const x = f.x + (p.x - f.x) / d * F.speed * dt, y = f.y + (p.y - f.y) / d * F.speed * dt; if (ok(x, y)) { f.x = x; f.y = y; } }
    if (f.t <= 0) { const n = f.casts++ % 3; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); if (n === 2) { f.st = 'slam'; winds(f, B.warn); } else if (n === 0) { f.st = 'more'; f.spot = null; f.t = 0; } else { f.st = 'cast'; f.t = V.ring(s, f, p, I, ok, rand) + .2; } } }
  else if (f.st === 'more') Ac.spot(s, f, here, p, ok, ev, { rand, harm }, () => { f.st = 'rest'; f.t = L.rest; });
  else if (f.st === 'slam') { if (f.t <= 0) { ev.push({ e: 'slam', x: f.x, y: f.y }); for (const [id, q] of here) if (Math.hypot(q.x - f.x, q.y - f.y) < B.ring) harm(s, q, id, F.dmg, ev); f.st = 'rest'; f.t = L.rest; } }
  else if (f.t <= 0) { f.st = 'walk'; f.t = L.every; }
}
// One line on what matters right now. Whatever a boss has just left lying about comes before its usual weak spot.
export const bossTag = (s, f) => Ac.tag(s, f) || (f.dusk ? 'Stay by one lamp until they all come back' : s.foes.some(o => o.isle === f.isle && o.kind === 'tpearl') ? 'Crack the pearls with your pickaxe' : s.foes.some(o => o.isle === f.isle && o.kind === 'egg') ? 'Break the eggs before they hatch' : f.st === 'lift' ? 'It is going to throw that. Move' : bossOf(f).tag);
export const bossShare = f => { if (f.st === 'last') return 0; const B = bossOf(f); return B.lamps && f.lit ? B.by[f.lit.reduce((a, b) => a + b, 0)] : B.full.includes(f.st) ? 1 : B.armour; };
function stepFoe(s, f, ps, dt, ev, real) {
  if (R.FOES[f.kind].still) return V.still(s, f, real || dt, ev);
  if (f.bub > s.time) { f.t -= dt; f.hurt -= dt; return; } if (f.chill > 0) f.chill -= real; if (f.fast > s.time && f.st !== 'wind') dt *= 1.5;
  const F = R.FOES[f.kind], over = (x, y) => Gd.hole(s, key(Math.floor(x), Math.floor(y))), ok = (x, y) => isleAt(Math.floor(x), Math.floor(y)) === f.isle && (!over(x, y) || over(f.x, f.y)), free = (x, y) => ok(x, y) && (!safeAt(s, x, y) || safeAt(s, f.x, f.y)), go = (x, y) => { if (free(f.x + x, f.y)) f.x += x; if (free(f.x, f.y + y)) f.y += y; };
  const near = ps.filter(([id, p]) => ok(p.x, p.y) && !(F.spares && bestOf(s, 'sword', p) < F.spares) && !safeAt(s, p.x, p.y) && !p.ride).map(([id, p]) => [Math.hypot(p.x - f.x, p.y - f.y), p, id]).sort((a, b) => a[0] - b[0])[0], d = near ? near[0] : 99, p = near?.[1]; f.t -= dt; f.hurt -= dt; if (f.open > 0 && (f.open -= dt) <= 0) { f.plate = R.FLOOR[3].plate; ev.push({ e: 'thud', x: f.x, y: f.y }); }
  go(f.kx * dt, f.ky * dt); f.kx *= 1 - Math.min(1, dt * 7); f.ky *= 1 - Math.min(1, dt * 7);
  const toward = v => { let ax = (p.x - f.x) / (d || 1) * v, ay = (p.y - f.y) / (d || 1) * v; for (const o of s.foes) if (o !== f) { const g = Math.hypot(f.x - o.x, f.y - o.y); if (g < 1.1 && g > .01) { ax += (f.x - o.x) / g * .9; ay += (f.y - o.y) / g * .9; } } go(ax * F.speed * dt, ay * F.speed * dt); };
  if (f.ice && (f.ice.t -= dt) > 0) { for (const [, q] of ps) if (Math.hypot(q.x - f.ice.x, q.y - f.ice.y) < F.ice.r) q.slow = .15; } else f.ice = null;
  if (F.trick && K.trick({ s, f, F, ps: ps.filter(([, q]) => ok(q.x, q.y) && !q.ride), p, d, pid: near?.[2], dt, ev, ok, go, toward, harm, shove, rand })) return;
  if (f.st === 'idle') { if (d < 6) f.st = 'chase'; else { if (f.t <= 0) { const a = rand(s) * 6.283; f.dx = Math.cos(a) * .6; f.dy = Math.sin(a) * .6; f.t = 1 + rand(s) * 2; } go(f.dx * dt, f.dy * dt); } }
  else if (f.st === 'chase') {
    if (d > 8) { f.st = 'idle'; f.t = 0; }
    else if (F.lob) { if (d < F.lob && f.t <= 0) { f.st = 'wind'; f.t = F.wind; f.tx = p.x; f.ty = p.y; ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else toward(d < 2.4 ? -.8 : d > 4.5 ? 1 : 0); }
    else if (d < 1.7) { f.st = 'wind'; f.t = F.wind; f.dx = (p.x - f.x) / (d || 1); f.dy = (p.y - f.y) / (d || 1); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else toward(1);
  }
  else if (f.st === 'wind') { if (f.t <= 0) { if (F.lob) { ev.push({ e: 'spit', x: f.tx, y: f.ty }); landed(s, f, f.tx, f.ty, ev); for (const [id, q] of ps) if (Math.hypot(q.x - f.tx, q.y - f.ty) < .95) harm(s, q, id, F.dmg, ev); f.st = 'rest'; f.t = F.rest; } else { f.st = 'lunge'; f.t = .24; } } }
  else if (f.st === 'lunge') { go(f.dx * 9 * dt, f.dy * 9 * dt); if (p && d < (F.big ? .95 : .65)) { if (F.push && !boon(s, 'wren') && !dining(s, p, 'bake') && !(p.shove > 0) && !(p.safe > 0)) shove(p, f.dx, f.dy, F.push); harm(s, p, near[2], F.dmg, ev); } if (f.t <= 0) { landed(s, f, f.x, f.y, ev); if (F.twice && !f.again && p) { f.again = true; f.st = 'wind'; f.t = F.twice; f.dx = (p.x - f.x) / (d || 1); f.dy = (p.y - f.y) / (d || 1); ev.push({ e: 'wind', x: f.x, y: f.y, kind: f.kind }); } else { f.again = false; f.st = 'rest'; f.t = F.rest; if (F.ice) { f.ice = { x: f.x, y: f.y, t: F.ice.secs }; ev.push({ e: 'freeze', x: f.x, y: f.y }); } } } }
  else if (f.t <= 0) { f.st = 'chase'; f.t = .4; if (F.shield && !f.shield) f.shield = 0; }
}

// A small balloon drifts by now and then. It also means nobody can ever run dry.
function catchDrift(s, ev, p) { const d = s.drift; give(s, d.item, d.n, p.x, p.y, ev); ev.push({ e: 'catch', x: d.x, y: d.y }, { e: 'gain', item: d.item, n: d.n, x: d.x, y: d.y }); s.drift = null; s.driftIn = 28 + rand(s) * 20; }
function stepDrift(s, dt, ev) {
  const ps = Object.values(s.players).filter(p => !floorOf(p)); if (!ps.length) return;
  const bare = !everyones(s, 'sapling') && !Object.values(s.nodes).some(n => n.planted); if (!s.made && !bare) return;
  if (!s.drift) {
    if ((s.driftIn -= dt) > 0) return;
    const p = ps[Math.floor(rand(s) * ps.length)], side = rand(s) < .5 ? -1 : 1;
    const pool = ['wood', 'stone', 'fibre']; if (s.found.quarry) pool.push('coal', 'ore'); if (s.found.dunes) pool.push('sand', 'thread');
    s.drift = { x: p.x + side * 9, y: p.y + (rand(s) - .5) * 4, v: -side * .9, item: bare ? 'sapling' : pool[Math.floor(rand(s) * pool.length)], n: bare ? 2 : 4 + Math.floor(rand(s) * 4), left: 22 };
    return;
  }
  const d = s.drift; d.x += d.v * dt; d.left -= dt;
  const by = ps.find(p => Math.hypot(p.x - d.x, p.y - d.y) < 1.7); if (by) return catchDrift(s, ev, by);
  if (d.left <= 0) { s.drift = null; s.driftIn = 20 + rand(s) * 20; }
}

// What the machines made while the game was closed. A small welcome-back gift, never a reason to leave:
// one total for the whole world, no parts, and furnaces only finish what you loaded yourself.
// One or two sentences on where something comes from.
export const source = i => [R.POTIONS[i] && Po.says(i), whence(i), R.FOOD[i]?.does, Hu.says(i)].filter(Boolean).join(' ');
const only = (a, b) => Object.fromEntries(Object.entries(a).filter(([k]) => !b[k]));
function whence(i) {
  { const U = R.ITEMS[i]?.up; if (U) return MACHINES[U.kind].v[U.v].does; }
  const list = c => Object.entries(c).map(([k, n]) => `${n} ${R.ITEMS[k].name.toLowerCase()}${n > 1 && /( bar|petal|core|shard|plate|feather|pearl|coil|gear|bracket|cord|pane|spark|log)$/i.test(R.ITEMS[k].name) ? 's' : ''}`).join(' and ').replace(/ and (?=.* and )/g, ', '), q = RECIPES[i], C = R.CRAFT[i], many = n => n > 1 ? ` That makes ${n}.` : '';
  if (/^nap./.test(i)) return 'It wakes in a nest beside a furnace or a lamp.'; if (i === 'lunch') return 'Cooked in a kettle, from any two ingredients.'; if (R.mealOf(i)) return ''; if (R.KEEPSAKES[i]) return R.KEEPSAKES[i].does; if (/crate$/.test(i)) return `Holds ${R.chestRoom({ tier: i.slice(0, -5) })} kinds of things.`; if (R.ITEMS[i].pack) return `Holds ${R.PACKS[R.ITEMS[i].pack].slots} kinds of things.`; if (R.ITEMS[i].glass) return `Lets Wick hold ${R.GLASSES[R.ITEMS[i].glass].mana} mana.`; if (R.ITEMS[i].rod) return R.RODS[R.ITEMS[i].rod].does; if (i === 'net') return 'Tap a crab by a lake to scoop it up.'; if (i === 'buckler') return R.OUTFIT.shield.does; if (R.ITEMS[i].gear === 'sling') return R.SLINGS[R.ITEMS[i].n].blurb + ' Each throw takes a stone.';
  if (R.ARMOR[i]?.set) { const Z = R.SETS[R.ARMOR[i].set]; return `${R.ARMOR[i].slot === 'cap' ? 'One extra heart' : 'Two extra hearts'}. With the matching ${R.ARMOR[i].slot === 'cap' ? 'coat' : 'cap'}, ${Z.power}: ${Z.does[0].toLowerCase() + Z.does.slice(1)}`; }
  if (R.KITS[i]) { const K = R.KITS[i], M = MACHINES[K.kind]; return `Turns a ${(K.v ? R.UPGRADES[K.kind][K.v - 1].name : M.name).toLowerCase()} into a ${R.UPGRADES[K.kind][K.v].name.toLowerCase()}. ${M.v[K.v + 1].does} ${R.KIT_SHELF ? 'Made at a workbench from' : 'Made in the machine\u2019s own window from'} ${list(R.CRAFT[i].in)}.`; }
  if (R.DISHES[i]) return `Cook ${list(q.in)} in a furnace. For ${R.mealSecs(i) / 60} minutes: ${R.DISHES[i].does[0].toLowerCase() + R.DISHES[i].does.slice(1)}`;
  if (R.WHERE[i]) return R.WHERE[i]; if (q?.hot && !q.at) return `Smelt ${list(q.in)} in an electric furnace, with power. ${R.WHERE[R.METALS[i].ore].replace(/^Mine it/, 'The ore is').replace(/,? with an? .*/, '.')}`; if (q) return `${q.at === 'pot' ? 'Mix' : q.at === 'compressor' ? 'Press' : 'Smelt'} ${list(q.in)} in a ${q.at === 'pot' ? 'foundry' : q.at || 'furnace'}.${many(q.n)}${q.or ? ` Or use ${list(only(RECIPES[q.or].in, q.in))} in place of ${list(only(q.in, RECIPES[q.or].in))}.` : ''}` + (Object.values(R.METALS).some(M => M.ore in q.in) ? ' ' + R.WHERE[R.METALS[i].ore].replace(/^Mine it/, 'The ore is').replace(/,? with an? .*/, '.') : '');
  return C ? `Make ${C.hand ? 'by hand' : 'at a workbench'} from ${list(C.in)}${(C.or || []).map(c => ', or from ' + list(c)).join('')}.${many(C.n)}${C.also ? ` It leaves ${list(C.also)} too.` : ''}` : '';
}
// ---------- the collection book
export const inBook = (s, page, k) => !!(page === 'wild' ? s.finds?.[k] : page === 'meals' ? s.tried?.[k] : page === 'creatures' ? s.met?.[k] : page === 'places' ? s.found[k] : page === 'sky' ? s.skies?.[k] : page === 'echoes' ? Echo.atRest(s, k) : page === 'fishing' && k.startsWith('i_') ? s.fished?.[k.slice(2)] : page === 'fishing' || page === 'clouds' || page === 'lakes' ? s.fish?.[k] : page === 'friends' ? (Object.hasOwn(R.PEOPLE, k) ? helped(s, k) : s.pets?.[k]) : s.had?.[k]);
export const pageOf = (s, page) => R.PAGES[page].list.filter(k => inBook(s, page, k)).length;
// What an unfinished world must already have come across, for worlds that began before the book.
export function recollect(s) {
  const see = s.had ||= {}, met = s.met ||= {}, all = i => { if (Object.hasOwn(R.ITEMS, i)) { see[i] = 1; const U = R.ITEMS[i].up; if (U) see[U.kind] = 1; } }; for (const i in s.inv) if (s.inv[i] > 0) all(i); for (const m of Object.values(s.machines)) { all(m.kind); for (const b of [m.store, m.box]) for (const i in b || {}) if (b[i] > 0) all(i); }
  for (let n = 1; n <= s.tool; n++) all('tool' + n); for (let n = 1; n <= s.sword; n++) if (!R.SWORDS[n].side || n === s.sword) all('sword' + n); for (let n = 1; n <= s.pack; n++) all('pack' + n); for (let n = 1; n <= rodOf(s); n++) all('rod' + n); for (let n = 1; n <= (s.magic?.glass | 0); n++) all('glass' + n); for (const f of Object.values(s.floors || {})) all(typeof f === 'string' ? f : f?.k);
  for (const p of [...Object.values(s.players), ...Object.values(s.guests || {})]) for (const i in p.known || {}) { all(i); if (R.PAGES.creatures.list.includes(i)) met[i] = 1; } for (const k in s.beaten) if (s.beaten[k]) { met[k] = 1; all(R.BOSSES[k]?.piece); } for (const k in s.again || {}) if (s.again[k]) all(R.REMATCH[k].keep);
  for (const k of R.PAGES.creatures.list) if (R.FOES[k].elite && (s.mines[R.FOES[k].deep]?.done || 0) >= R.FLOORS) met[k] = 1; for (const k in s.tried || {}) k.split('+').forEach(all);
  for (let again = true; again;) { again = false; for (const i in see) for (const c of [R.RECIPES[i], R.CRAFT[i]]) for (const j in c && !c.alt ? c.in : {}) if (!see[j]) { all(j); again = see[j] ? true : again; } } // whatever something was made of was in hand once
}
function noteDown(s, ev) {
  const see = s.had ||= {}; if (s.rod) see['rod' + s.rod] = 1; if (s.magic?.glass) see['glass' + s.magic.glass] = 1; for (const l of [s.inv, ...Object.values(s.players).map(p => p.own?.inv)]) for (const i in l || {}) if (l[i] > 0 && !see[i]) { see[i] = 1; const U = R.ITEMS[i]?.up; if (U) see[U.kind] = 1; }
  if (Math.floor(s.time) === s._page) return; s._page = Math.floor(s.time); for (const k in R.PAGES) if (!s.pages?.[k] && R.PAGES[k].list.every(i => inBook(s, k, i))) { (s.pages ||= {})[k] = 1; ev.push({ e: 'page', kind: k }); }
}
// Why the next pickaxe or blade is not on offer yet.
export function heldBack(s, d) { if (d.needs && !s.found[d.needs]) return `Reach ${ISLANDS[d.needs].name.replace('The ', 'the ')} to learn this.`; return null; }
// While the game was closed. away.js decides what is played out; the clock itself stays where it was. Hands back what there is more of, in machines and chests too.
let shut = null;
const holdings = s => { const o = {}, add = (b, n = 1) => { for (const i in b || {}) if (b[i] > 0) o[i] = (o[i] || 0) + b[i] * n; }; add(s.inv); const ms = Object.values(s.machines); for (const m of ms) { add(m.store); for (const q of m.orders || []) add(q.pool); if (Vn.isDrive(m) && !Vn.vaultOfDrive(s, m)) for (const c of Vn.cellsOf(m)) add(c.box); } for (const m of Mc.once(ms.filter(m => m.box))) add(m.box); return o; };
export function* catchingUp(s, secs) {
  Vn.link(s); const before = holdings(s), away = { leap: true, closed: true, late: new Map() }, was = s.time; let at = was;
  const end = () => { shut = null; for (const m of Object.values(s.machines)) for (const c of m.lured || []) { c.at += was - at; if (c.z) c.z += was - at; } s._reach = null; };
  try { for (const part of As.run(s, secs, dt => { shut = away; s.time = at; try { turn(s, dt, NULL, away); } finally { shut = null; at = s.time; s.time = was; } })) yield part; } finally { end(); }
  tidyAll(s); const now = holdings(s), out = {}; for (const i in now) { const d = Math.floor(now[i] - (before[i] || 0)); if (d > 0) out[i] = d; } return out;
}
export function catchUp(s, secs) { const g = catchingUp(s, secs); let q; while (!(q = g.next()).done); return q.value; }
const NULL = { push() {} };
Mg.wire({ cut, reap, give, wornBy, harm });

// ---------- what to do next
// The next step, and a small line under it: what the beacon needs from a boss, for as long as it is missing.
const brief = g => { if (!g?.text || g.where) return g; const m = /^([^,.]{6,}?)(?:, (?!and |then |to |or |within |floor )|\. )(.+)$/.exec(g.text); return m ? { ...g, text: m[1], where: m[2][0].toUpperCase() + m[2].slice(1) } : g; };
export function goal(s, who) { const g = brief(plan(s, who)), r = R.REPAIRS[s.stage], Z = r && R.wanted(s, r.cost, c => total(s, c)), p = s.players[who] || Object.values(s.players)[0]; if (g.aim || g.pack || !Z || s.tool < 4 || s.sword < 2 || p && floorOf(p) || total(s, Z) >= r.cost[Z]) return g;
  const nm = R.ITEMS[Z].name.toLowerCase(); return !g.text || (g.text + (g.where || '')).includes(nm) ? g : { ...g, aim: `The beacon needs the ${nm}, from ${R.FOES[R.holderOf(Z)].name.replace('The ', 'the ')}` }; }
function plan(s, who) { const lost = Pk.packGoal(s, who ?? Object.keys(s.players)[0]); if (lost) return lost;
  const bench = () => { const p = Object.values(s.players)[0], l = Object.values(s.machines).filter(m => m.kind === 'bench'); return l.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; };
  const ms = Object.values(s.machines), has = k => ms.some(m => m.kind === k), i = { ...s.inv }; for (const m of boxes(s)) for (const k in m.box) if (k in i) i[k] += m.box[k]; else if (R.ITEMS[k]?.up) i[k] = m.box[k] + (i[k] || 0); for (const k of R.TIER_KEYS) if (i[k] > 0) i[R.ITEMS[k].up.kind] += i[k]; const isl = ISLANDS, can = c => Object.keys(c).every(k => i[k] >= c[k]); // what lies in chests counts too
  const to = k => ({ x: isl[k].cx, y: isl[k].cy });
  const tree = () => { const k = Object.keys(s.nodes).find(k => s.nodes[k].planted); return k ? { x: k % W, y: k / W | 0 } : null; };
  const wood = (cost, then) => { for (const c in cost) if (i[c] < cost[c]) { if (c === 'plank' || c === 'stick') { const need = c === 'plank' ? { plank: cost.plank } : { plank: 2 }; if (c === 'stick' && i.plank >= 2 + (cost.plank || 0)) return { text: 'Make sticks', craft: 'stick' }; return i.wood ? { text: 'Make planks', craft: 'plank' } : { text: 'Tap a tree to chop it', at: tree(), build: i.sapling && !tree() ? 'sapling' : null }; } } return then; };
  const pl = Object.values(s.players)[0], F = pl && floorOf(pl); if (F?.lode) { const n = Lode.left(s, F.floor), [x, y] = STAIRS['lode' + F.floor].up; return n ? { text: `${n} vein${n > 1 ? 's' : ''} left` } : { text: 'This floor is empty', at: { x, y } }; } if (F) { const M = mineOf(s, F.mine), D = R.MINES[F.mine], id = R.floorId(F.mine, F.floor), at = q => ({ x: q[0], y: q[1] });
    if (M.done >= F.floor) return F.floor < R.FLOORS ? { text: 'The stairs down are open', at: at(STAIRS[id].down) } : { text: 'Take the stairs back up', at: at(STAIRS[id].up) };
    if (R.hushed(F.mine)) return { text: F.floor === 1 && D.quiet ? 'Too crowded down here' : `${D.name}, floor ${F.floor}` };
    return F.floor === 1 ? { text: `Beat the creatures down here: ${M.n} of ${R.FLOOR[1].beat}` } : F.floor === 2 ? { text: `Make a ${R.FOES[D.foes[1]].name.toLowerCase()} hit the cracked wall: ${M.n} of ${R.FLOOR[2].wall}`, at: at(STAIRS[id].down) } : { text: `Break ${D.elite.replace('The ', 'the ')}${D.elite.endsWith('s') ? '\u2019' : '\u2019s'} plate with your pickaxe, then strike` }; }
  if (!has('bench')) return i.bench ? { text: 'Place your workbench', build: 'bench' } : wood({ plank: 4 }, { text: 'Make a workbench', craft: 'bench' });
  if (s.tool < 1) return wood(TOOLS[1].cost, { text: 'Make a wooden pickaxe', craft: 'tool', at: bench() });
  if (!s.made) return !has('lava') ? { text: 'Place the lava', build: 'lava' } : !has('ice') ? { text: 'Place the ice. Leave one empty tile between it and the lava', build: 'ice' } : Object.values(s.machines).some(m => m.kind === 'ice' && m.left > 0) ? { text: 'Wait for it\u2026' } : { text: 'Lava and water need one empty tile between them. Tap one to move it' };
  if (!s.planted && s.inv.sapling && s.tool < 2) return { text: 'Plant a sapling', build: 'sapling' };
  if (s.tool < 2) return i.stone < 3 ? { text: 'Mine some stone', where: 'At the stone generator', cost: { stone: 3 } } : wood(TOOLS[2].cost, { text: 'Make a stone pickaxe', craft: 'tool', at: bench() });
  { const F = firstIsle(s, pl); if (F) return F; }
  if (!s.found.beacon) return { text: 'Build to the beacon', at: BEACON, build: 'stone' };
  if (!s.found.quarry) return { text: 'Build to the Quarry', at: { x: isl.quarry.cx, y: isl.quarry.cy }, build: 'stone' };
  // What a missing item asks of you.
  const pit = to('pit'), HOW = { copper: { text: 'Mine and smelt copper', at: to('quarry') }, iron: { text: 'Mine and smelt iron', where: 'In the Dark End, east of the Quarry', at: pit }, dust: { text: 'Beat shades for dust', where: 'In the Dark End, east of the Quarry', at: pit }, core: { text: 'Beat the brute', where: 'In the Dark End, east of the Quarry', at: pit }, tin: { text: 'Mine and smelt tin', where: 'In the Dune Hollow, west of the Dunes', at: to('dpit') }, eye: nextLamp(s, 'swallower') || { text: 'Beat the Dune Swallower', where: 'North of the Dunes', at: to('basin') }, pin: s.sword < 2 ? { text: 'Make an iron blade', craft: 'sword', at: bench() } : { text: 'Beat the Foreman', where: 'North of the Quarry', at: to('yard') }, amber: { text: 'Beat spitters for amber', where: 'In the Dune Hollow, west of the Dunes', at: to('dpit') }, spark: { text: 'Beat shades for sparks', where: 'In the Hollow', at: to('hollow') }, stone: { text: 'Mine stone' }, coal: { text: 'Mine coal', where: 'At the Quarry, or burn logs in a furnace', at: to('quarry') }, thread: { text: 'Cut cacti for thread', at: to('dunes') }, glass: { text: 'Smelt sand into glass', at: to('dunes') }, pearl: { text: 'Fish for moon pearls', where: 'At the Reef', at: to('reef'), build: 'rod' } };
  const locked = k => sealed(s, k) && (L => ({ text: `Beat ${L.what}: ${s.locks[k] || 0} of ${L.n}`, where: `In ${ISLANDS[L.isle].name.replace('The', 'the')}${R.nearTo(L.isle)}`, at: to(L.isle) }))(R.LOCKS[k]);
  Object.assign(HOW, { seed: { text: 'Find some seeds', where: 'In tall grass, or grow wheat' }, clay: { text: 'Dig clay at the Marsh', at: to('marsh') }, reed: { text: 'Cut reeds at the Marsh', at: to('marsh') }, silver: { text: 'Mine and smelt silver', where: 'On the Silver Isle, west of the Reef. It takes an electric furnace', at: to('bar') }, shell: { text: 'Beat shellbacks', where: 'On the Shell Flats, east of the Reef', at: to('flats') }, stormite: { text: 'Mine and smelt stormite', where: 'On the Storm Ledge, west of the Windy Peaks', at: to('ppit') }, feather: { text: 'Beat gale moths', where: 'On the Storm Ledge, west of the Windy Peaks', at: to('ppit') }, petal: { text: 'Pick nightbuds', where: 'In the Night Garden, south of the Hollow', at: to('garden') }, rime: { text: 'Mine and smelt rime', where: 'In the Ice Hollow, west of the Frost', at: to('fpit') }, frostcore: { text: 'Beat the icebound', where: 'In the Ice Hollow, west of the Frost', at: to('fpit') }, emberite: { text: 'Mine and smelt emberite', where: 'On the Ember, south-east of the Lamp Court', at: to('ember') }, embercore: { text: 'Beat cinders', where: 'By the crucible, south-east of the Ember', at: to('epit') }, waterbucket: total(s, 'bucket') ? { text: 'Fill your iron bucket', where: 'At your spring or a lake', build: 'bucket' } : can(R.CRAFT.bucket.in) ? { text: 'Make an iron bucket', craft: 'bucket', at: bench() } : { text: 'Mine iron for a bucket', at: pit }, wheat: { text: 'Grow some wheat', build: i.hoe ? 'hoe' : null }, firstlight: nextLamp(s, 'longdark') || { text: 'Beat the Long Dark', where: 'At the far south', at: to('last') }, nheart: locked('court') || nextLamp(s, 'snuffer') || { text: 'Beat the Snuffer', where: 'In the Lamp Court', at: to('court') }, cloth: locked('wreck') || { text: 'Salvage sailcloth', where: 'From the wreck', at: to('flats') }, fish: { text: 'Catch some fish', where: 'From any edge or lake', build: 'rod' }, oil: { text: 'Press fish into oil', where: 'Two fish, in a compressor', build: 'rod' }, bell: nextLamp(s, 'tidecap') || { text: 'Beat Old Tidecap', where: 'On the Shoal', at: to('shoal') } });
  // Silver wants an electric furnace with power reaching it, steel an electric foundry, and skysteel a steel one.
  const heat = (pot, c) => {
    const P = powerOf(s, pot), U = upgradeOf(pot), at = { x: pot.x, y: pot.y }, its = pot.kind === 'pot' ? 'foundry' : 'furnace'; if (!mixes(pot, RECIPES[c])) { const k = R.kitOf(pot.kind, pot.v), nm = R.ITEMS[k].name.toLowerCase(); return total(s, k) ? { text: `Use the ${nm} on your ${its}`, at } : { ...parts(U.cost, `Upgrade your ${its}. ${R.ITEMS[c].name.replace(' bar', '')} needs more heat`, at), ...(can(U.cost) ? { cost: U.cost } : {}) }; } if (G.heats(pot, RECIPES[c], P)) return null;
    const by = k => Object.values(s.machines).filter(m => m.kind === k).sort((a, b) => Math.hypot(a.x - pot.x, a.y - pot.y) - Math.hypot(b.x - pot.x, b.y - pot.y))[0], d = by('dynamo'), mill = by('mill'), C = R.CRAFT.dynamo.in, Wm = R.CRAFT.mill.in, wind = unlocked(s, R.CRAFT.mill), aim = 'Coal or wind, either will do';
    if (!d && !mill) { if (i.dynamo) return { text: `Place your dynamo within 4 tiles of the ${its}`, build: 'dynamo', at }; if (i.mill) return { text: `Place your windmill, then run wire to the ${its}`, build: 'mill', at };
      const coal = can(C), air = wind && can(Wm); if (coal || air) return { text: `Make a ${coal && air ? 'dynamo or windmill' : coal ? 'dynamo' : 'windmill'}`, where: `It powers the ${its}`, craft: coal ? 'dynamo' : 'mill', cost: coal ? C : Wm, at: bench(), aim };
      return { ...parts(wind && !(i.core >= C.core) && i.cord >= Wm.cord ? Wm : C, '', at), aim }; } // cords but no core: closer to a windmill
    if (P.sum > 0) { const aim = `It gets ${Math.floor(P.sum)} of ${R.VOLTS[G.heatOf(pot, RECIPES[c])].toLocaleString('en-US')} volts`, k = d ? 'dynamo' : 'mill', o = d || mill, U = upgradeOf(o), C = R.CRAFT[k].in, nm = d ? 'dynamo' : 'windmill'; if (i[k]) return { text: `Place another ${nm} for the ${its}`, build: k, at, aim }; if (U && unlocked(s, U)) return { ...parts(U.cost, `Upgrade your ${nm}`, { x: o.x, y: o.y }), aim }; return can(C) ? { text: `Make another ${nm} for the ${its}`, craft: k, cost: C, at: bench(), aim } : { ...parts(C, '', at), aim }; }
    if (!d) { const wire = ['bare', 'cable'].find(k => i[k] > 0), W1 = R.CRAFT.bare.in; return wire || Object.keys(s.wires || {}).length ? { text: 'Wire up the windmill', where: `Join it to the ${its}, and plug both in`, build: wire, at: { x: mill.x, y: mill.y } } : can(W1) ? { text: 'Make some wire', where: `To join the windmill to the ${its}`, craft: 'bare', cost: W1, at: bench() } : parts(W1, '', at); }
    return Math.hypot(d.x - pot.x, d.y - pot.y) > statOf(d).range ? { text: `Bring the dynamo within 4 tiles of the ${its}, or run a wire`, at: { x: d.x, y: d.y } } : { text: 'Put coal in the dynamo', at: { x: d.x, y: d.y } };
  };
  // An older world can be behind on pickaxes. Ask for the pickaxe before the ore that needs it.
  const make = (cost, done) => { for (const c in cost) if (i[c] < cost[c] && (HOW[c] || RECIPES[c]?.at)) { const N = R.METALS[c], T = TOOLS[s.tool + 1]; if (N && T && N.tool > s.tool && !(i[N.ore] >= 2)) return s.tool < 2 ? wood(T.cost, i.stone >= (T.cost.stone || 0) ? { text: `Make a ${T.name.toLowerCase()}`, craft: 'tool', cost: T.cost, at: bench() } : { text: 'Mine stone', cost: T.cost }) : make(T.cost, { text: `Make a ${T.name.toLowerCase()}. ${R.ITEMS[N.ore].name} needs it`, craft: 'tool' }); const q0 = RECIPES[c], alt = q0?.or && RECIPES[q0.or], press = Object.values(s.machines).some(m => m.kind === 'compressor'), q = alt && !(i.oil >= q0.in.oil) && i.seedoil + (press ? Math.floor(i.seed / RECIPES.seedoil.in.seed) : 0) >= alt.in.seedoil ? alt : q0, where = q?.at === 'compressor' ? 'compressor' : q?.at === 'pot' ? 'foundry' : 'furnace', it = q && Object.values(s.machines).filter(m => m.kind === (q.at || 'furnace')).sort((a, b) => (statOf(b).volts | 0) - (statOf(a).volts | 0))[0], cold = q?.hot && it && heat(it, c); if (cold) return cold; if (q && it && c !== 'coal' && can(costIn(s, it, q))) return { text: `${q.at === 'compressor' ? 'Press' : q.at ? 'Mix' : 'Smelt'} ${R.ITEMS[c].name.toLowerCase().replace(' bar', '')}`, where: `In a ${where}`, cost, at: { x: it.x, y: it.y } }; if (q?.at) { if (!it && q.at === 'compressor') { const C = R.CRAFT.compressor.in; return i.compressor ? { text: 'Place your compressor', build: 'compressor' } : can(C) ? { text: 'Make a compressor', where: 'It presses oil for steel', craft: 'compressor', cost: C, at: bench() } : parts(C, '', bench()); } if (!it) return i.pot ? { text: 'Place your foundry', build: 'pot' } : s.found.marsh ? make(R.CRAFT.pot.in, { text: 'Make a foundry', craft: 'pot' }) : { text: 'Cross to the Marsh, far to the east of the Reef', at: to('marsh'), build: 'stone' }; return make(costIn(s, it, q), done); } const k = sealed(s, R.METALS[c]?.ore) ? (L => ({ text: `Beat ${L.what}: ${s.locks[R.METALS[c].ore] || 0} of ${L.n}`, where: `In ${ISLANDS[L.isle].name.replace('The', 'the')}${R.nearTo(L.isle)}, to open the seam`, at: to(L.isle) }))(R.LOCKS[R.METALS[c].ore]) : HOW[c]; return { ...k, cost }; } return wood(cost, { ...done, cost, at: bench() }); };
  const parts = (cost, done, at) => { if (can(cost)) return { text: done, at }; const Z = R.wanted(s, cost, c => i[c]); if (Z) return { ...(HOW[Z] || { text: `Beat ${R.FOES[R.holderOf(Z)].name.replace('The ', 'the ')}`, at: to(R.BOSSES[R.holderOf(Z)].isle) }), cost }; const p = Object.keys(cost).find(c => R.CRAFT[c] && i[c] < cost[c] && can(R.CRAFT[c].in)); if (p) return { text: `Make ${R.ITEMS[p].name.toLowerCase()}s`, cost, craft: p, at: bench() }; for (const c in cost) if (i[c] < cost[c]) { const o = make(R.CRAFT[c]?.in || { [c]: cost[c] }, {}); return { ...o, cost }; } };
  // The way to the iron pickaxe, before any repair. Copper blade for the shades, copper pickaxe for the iron, iron blade for the brute, whose cores the pickaxe needs.
  if (s.tool < 4 || s.sword < 2) {
    const G = !has('furnace') && s.stage < 2 ? i.furnace ? { text: 'Place your furnace', build: 'furnace' } : { text: 'Make a furnace', cost: R.CRAFT.furnace.in, craft: 'furnace' }
      : s.sword < 1 ? make(R.SWORDS[1].cost, { text: 'Make a copper blade', craft: 'sword' })
      : s.tool < 3 ? make(TOOLS[3].cost, { text: 'Make a copper pickaxe', craft: 'tool' })
      : s.sword < 2 ? make(R.SWORDS[2].cost, { text: 'Make an iron blade', craft: 'sword' })
      : make(TOOLS[4].cost, { text: 'Make an iron pickaxe', craft: 'tool' });
    const way = [has('furnace') || s.tool > 2, s.sword > 0, i.dust >= TOOLS[3].cost.dust || s.tool > 2, s.tool > 2, !sealed(s, 'ironore') || s.sword > 1, s.sword > 1, i.core >= TOOLS[4].cost.core, false], n = way.indexOf(false) + 1;
    return s.tool < 4 ? { ...G, aim: `Step ${n} of ${way.length} to the iron pickaxe` } : G;
  }
  if (s.stage === 0) return parts(R.REPAIRS[0].cost, 'Set the earth frame', BEACON);
  if (s.stage === 1) {
    if (!s.found.dunes) return { text: 'Cross to the Dunes', at: to('dunes'), build: 'stone' };
    return parts(R.REPAIRS[1].cost, 'Fit the water lens', BEACON);
  }
  if (s.stage === 2) {
    if (s.tool < 5) return make(TOOLS[5].cost, { text: 'Make a bronze pickaxe. It breaks silver', craft: 'tool' });
    if (s.sword < 3) return make(R.SWORDS[3].cost, { text: 'Make a bronze blade. It hits harder than iron', craft: 'sword' });
    if (s.sword < 4) return make(R.SWORDS[4].cost, { text: 'Make a silver blade. It slips under shells', craft: 'sword' });
    if (s.tool < 6) return make(TOOLS[6].cost, { text: 'Make a silver pickaxe. It breaks stormite', craft: 'tool' });
    return parts(R.REPAIRS[2].cost, 'Fit the wind coil', BEACON);
  }
  if (s.stage === 3) {
    const crag = () => s.found.crag ? { ...parts({ singstone: 1 }, ''), cost: R.REPAIRS[3].cost } : { text: 'Cross to the Bald Crag, north of the Storm Ledge', at: to('crag'), build: 'stone' };
    if (R.stormFirst(s) && !i.nheart) {
      const why = g => ({ ...g, aim: g.aim || 'The beacon needs the singing stone, from Topplestone' }), sky = Math.max(0, R.REPAIRS[3].cost.mirror - i.mirror) * R.CRAFT.mirror.in.skysteel;
      if (s.tool < 6) return why(make(TOOLS[6].cost, { text: 'Make a silver pickaxe. It breaks stormite', craft: 'tool' }));
      if (s.tool < 7 || s.sword < 6) { if (!s.found.peaks) return why({ text: 'Cross to the Windy Peaks, far to the south-west', at: to('peaks'), build: 'stone' }); if (!s.found.ppit) return why({ text: 'Cross to the Storm Ledge, west of the Windy Peaks', at: to('ppit'), build: 'stone' }); }
      if (s.tool < 7) return why(make(TOOLS[7].cost, { text: 'Make a stormite pickaxe. It breaks rime', craft: 'tool' }));
      if (s.sword < 6) return why(make(R.SWORDS[6].cost, { text: 'Make a stormite blade. Old shadows feel it', craft: 'sword' }));
      if (i.skysteel < sky) return why(make({ skysteel: sky }, {}));
      if (!i.singstone) return crag();
    }
    if (!s.found.garden) return { text: 'Cross to the Night Garden, south of the Hollow', at: to('garden'), build: 'stone' };
    if (s.tool < 6 && i.nheart) return make(TOOLS[6].cost, { text: 'Make a silver pickaxe. It breaks stormite', craft: 'tool' });
    if (i.nheart && !i.singstone) {
      if (s.tool < 7) return make(TOOLS[7].cost, { text: 'Make a stormite pickaxe. It breaks rime', craft: 'tool' });
      if (s.sword < R.FOES.topplestone.blade) return make(R.SWORDS[6].cost, { text: 'Make a stormite blade. Topplestone feels it', craft: 'sword' });
      return crag();
    }
    return parts(R.REPAIRS[3].cost, 'Set the moon mirror', BEACON);
  }
  if (s.stage === 4) {
    if (s.tool < 7) return make(TOOLS[7].cost, { text: 'Make a stormite pickaxe. It breaks rime', craft: 'tool' });
    if (s.sword < 6) return make(R.SWORDS[6].cost, { text: 'Make a stormite blade', craft: 'sword' });
    if (!s.found.frost) return { text: 'Cross to the Frost, south of the Peaks', at: to('frost'), build: 'stone' };
    if (s.tool < 8) return make(TOOLS[8].cost, { text: 'Make a rime pickaxe. It breaks emberite', craft: 'tool' });
    if (s.sword < 7) return make(R.SWORDS[7].cost, { text: 'Make a rime blade. Creatures on the Ember feel it', craft: 'sword' });
    if (!i.huntclaw) return s.found.still ? { ...parts({ huntclaw: 1 }, ''), cost: R.REPAIRS[4].cost } : { text: 'Cross to the Still Water, south of the Frost', at: to('still'), build: 'stone' };
    if (!s.found.ember) return { text: 'Cross to the Ember, south-east of the Lamp Court', at: to('ember'), build: 'stone' };
    if (s.sword < 8) return make(R.SWORDS[8].cost, { text: 'Make an emberite blade', craft: 'sword' });
    if (s.tool < 9) return make(TOOLS[9].cost, { text: 'Make an emberite pickaxe', craft: 'tool' });
    return parts(R.REPAIRS[4].cost, 'Set the fire ring', BEACON);
  }
  // The dark before the dawn light: what waits once the Greenwild and the Sunken Fleet are done.
  const lastDark = () => {
    if (sealed(s, 'crucible')) return locked('crucible');
    if (!total(s, 'dawnkey') && !s.beaten.longdark && !s.part) return i.dawnmetal >= 4 ? { text: 'Make the Dawn key', craft: 'dawnkey', cost: R.CRAFT.dawnkey.in, at: bench() } : { ...make(R.CRAFT.dawnkey.in, {}), cost: R.CRAFT.dawnkey.in };
    return parts(R.REPAIRS[5].cost, 'Light the beacon', BEACON);
  };
  Object.assign(HOW, { leafgold: { text: 'Mine and smelt leafgold', where: 'In the Gold Roots', at: to('gpit') }, thorn: { text: 'Beat briarlings in the Gold Roots', at: to('gpit') }, vine: { text: 'Cut thickets in the Greenwild', at: to('greenwild') } });
  // A beacon that was lit before these two came first still has them ahead.
  const near = s.stage === 5 || s.stage === 6; if (near && !s.beaten.greenkeeper) {
    if (!s.found.greenwild) return { text: 'Cross to the Greenwild, far to the east of the Crucible', at: to('greenwild'), build: 'stone' };
    if (!s.found.gpit) return { text: 'Cross to the Gold Roots, beside the Greenwild', at: to('gpit'), build: 'stone' };
    if (sealed(s, 'leafore')) return locked('leafore');
    if (s.tool < 10) return make(TOOLS[10].cost, { text: 'Make a leafgold pickaxe', craft: 'tool' });
    if (s.sword < 9) return make(R.SWORDS[9].cost, { text: 'Make a leafgold blade', craft: 'sword' });
    return nextLamp(s, 'greenkeeper') || { text: 'Face the Greenkeeper, in the grove south of the Greenwild', at: to('grove') };
  }
  // The places past the Greenwild all go the same way: raise the light, cross over, open the ore, make the gear, light the lamps, face what lives there.
  for (const Q of R.STEPS) { Object.assign(HOW, { [Q.metal]: { text: Q.mine, at: to(Q.veins || Q.isle) }, [Q.drop]: { text: Q.beat, at: to(Q.den) } });
    if (!Q.early && s.stage === Q.stage - 1) return parts(R.REPAIRS[Q.stage - 1].cost, Q.raise, BEACON); if (Q.early && s.stage === 5 && s.beaten[Q.boss]) return lastDark(); if (!(Q.early ? near : s.stage === Q.stage) || s.beaten[Q.boss]) continue;
    if (!s.found[Q.isle]) return { text: Q.cross, at: to(Q.isle), build: 'stone' }; if (!s.found[Q.den]) return { text: Q.hold, at: to(Q.den), build: 'stone' }; if (sealed(s, Q.lock)) return locked(Q.lock);
    if (s.tool < Q.tool) return make(TOOLS[Q.tool].cost, { text: `Make a ${TOOLS[Q.tool].name.toLowerCase()}`, craft: 'tool' }); if (s.sword < Q.sword) return make(R.SWORDS[Q.sword].cost, { text: `Make a ${R.SWORDS[Q.sword].name.toLowerCase()}`, craft: 'sword' });
    return nextLamp(s, Q.boss) || { text: Q.face, at: to(Q.lair) }; }
  { const w = Far.hooks.goal(s); if (w) return w; }
  const past = R.STEPS.filter(Q => s.beaten[Q.boss]).at(-1), last = true, done = past ? past.after : 'The Greenwild breathes again.';
  const n = ISLETS.filter(x => !s.gifts[x.id]).length;
  return { text: `${done}${n ? ` ${n} ${n > 1 ? 'gifts' : 'gift'} still out there` : !R.STEPS.some(Q => Q.final) && last ? ' The sky past it is still dark' : ''}` };
}
