import { clean as cleanVault } from './vault.js'; import * as Vn from './vaultnet.js';
import * as Tu from './tieritems.js'; import * as Mc from './moonchest.js'; import * as Wo from './wonders.js';
import * as Lk from './locks.js'; import { clean as cleanTrash } from './trash.js';
import { cleanDry } from './pools.js'; import { clean as cleanDug } from './ground.js';
import { fitFor } from './grid.js';
// Turns a world into text and back. Where the texts are kept is in worlds.js, and the online copies are in cloud.js.
import * as Ke from './kettle.js';
import { unlump } from './meals.js';
import * as Fu from './fuels.js'; import { okHue } from './hues.js';
import { settle as settleTaps } from './taps.js';
import { clean as cleanFeasts } from './feasts.js'; import * as Gulp from './gulp.js'; import * as Fb from './fishbook.js'; import { clean as cleanBridges } from './bridges.js'; import * as S from './sim.js'; import * as Te from './teach.js'; import * as R from './rules.js'; import * as Mg from './magic.js'; import * as Lode from './lode.js'; import * as Echo from './haunt.js'; import { moved } from './moved.js'; import * as W from './worlds.js'; import { gift as giveCan } from './watering.js'; import * as Pk from './packs.js'; import * as Hu from './hunger.js'; import * as Po from './potions.js'; import { clean as cleanWild } from './forage.js'; import { clean as cleanReach, settle as settleReach, REACHES } from './reach.js'; import { clean as cleanLarder } from './larder.js'; import * as Mk from './makers.js';
import * as Rn from './runes.js'; // after sim.js, so sim.js is whole before anything asks it
import { kept as keptDolly } from './dolly.js';
import { keep as keepWild } from './green.js';
import { keep as keepFar } from './places.js';
import { cleanTube, oldSides } from './pipes.js'; import { settle, given } from './starters.js'; import { clean as cleanPools } from './pools.js';
const ALL = [...Object.keys(R.ITEMS), ...R.UNLISTED]; // every item there is
const REV = 54, GEAR = 25, BACK = 'cloudwick.backup';
function oldSky(o) {
  const count = n => Math.min(50, Math.max(0, n | 0));
  for (const m of Object.values(o.machines || {})) { if (m?.kind !== 'pot' || !(m.queue > 0)) continue; const l = [{ r: m.recipe, n: m.queue, dry: m.dry }, ...(Array.isArray(m.next) ? m.next : [])], sky = l.filter(q => q?.r === 'skysteel'); if (!sky.length) continue;
    const n = sky.reduce((a, q) => a + count(q.n), 0), [now, ...next] = l.filter(q => q && q.r !== 'skysteel'); m.store = { ...m.store, skysteel: (Number(m.store?.skysteel) || 0) + n * 2 }; if (m.recipe === 'skysteel') m.left = 0; m.batch = Math.max(0, (m.batch | 0) - n);
    m.recipe = now ? now.r : 'skysteel'; m.queue = now ? now.n : 0; if (now?.dry) m.dry = now.dry; else delete m.dry; m.next = next; }
  for (const v of Object.values(o.machines || {})) if (v?.kind === 'vault') for (const q of Array.isArray(v.orders) ? v.orders : []) if (q?.todo?.['r|skysteel'] > 0) { q.todo = {}; q.owe = {}; q.jobs = []; q.off = 1; }
}
export const pack = (s, at = Date.now()) => JSON.stringify({ app: 'cloudwick', at, rev: REV, s: { ...s, pipeAny: 1, pipeSides: 1, drives: 1, cableTiers: 1, addsUp: 1, cleanTwice: 1, silverHot: 1, skySteel: 1, seen: Object.keys(s.seen).map(Number).sort((a, b) => a - b).map((n, i, l) => (n - (l[i - 1] ?? 0)).toString(36)).join('.'), drift: null, _reach: undefined, _still: undefined, _loaves: undefined, _sips: undefined, _net: undefined, spells: undefined, foes: [], players: Object.fromEntries(Object.entries(s.players).map(([k, p]) => [k, { ...p, line: null, ...(p.ride ? { x: p.ride.x1, y: p.ride.y1, ride: null } : {}) }])) } });

// Worlds and friends from before hunger: everyone starts full, with bread for the road. The loaves used to wait in the first chest, so a world where nobody opened it gets them too.
function loaves(s, id, p) {
  if (!p.own && s._loaves) return; S.as(s, id, () => { if (S.canCarry(s, 'bread')) s.inv.bread += Hu.LOAVES; else s.drops.push({ item: 'bread', n: Hu.LOAVES, x: p.x, y: p.y, age: 0 }); }); if (!p.own) s._loaves = 1;
}
// A friend's own bag, kept with them in s.guests.
function bagFrom(s, o, num, eats) {
  const b = S.newPack(s); for (const i in R.ITEMS) b.inv[i] = Math.floor(num(o.inv?.[i])); for (const i of R.UNLISTED) if (o.inv?.[i] >= 1) b.inv[i] = Math.floor(num(o.inv[i])); for (const k of ['tool', 'sword']) b.kit[k] = Math.min(s[k], num(o.kit?.[k]) | 0); if (Array.isArray(o.bag)) b.bag = o.bag.slice(0, S.roomIn(s)).map(i => typeof i === 'string' && Object.hasOwn(R.ITEMS, i) ? i : null);
  for (const k in R.ITEMS) if ((R.ITEMS[k].gear || R.GEAR[k]) && o.wear?.[k] != null) b.wear[k] = Math.floor(num(o.wear[k], 0, 1e5)); if (o.coatOff === true) b.coatOff = true;
  unlump(b, o.lunch, b.inv.lunch, R); return b;
}
// Worlds from when the sky was OLD_W tiles wide.
function widen(o) {
  const A = R.OLD_W, a = Math.ceil(A / 4), b = Math.ceil(R.W / 4), all = l => l && Object.fromEntries(Object.entries(l).map(([k, v]) => [(k / A | 0) * R.W + k % A, v])); o = { ...o }; for (const k of ['tiles', 'floors', 'nodes', 'beds', 'tubes', 'wires', 'ends', 'slick', 'pools']) o[k] = all(o[k]);
  if (typeof o.seen === 'string') { let n = 0, was = 0; o.seen = o.seen.split('.').map(g => { n += parseInt(g, 36); const k = (n / a | 0) * b + n % a, r = (k - was).toString(36); was = k; return r; }).join('.'); } return o;
}
// The bronze, stormite and rime blades and the emberite pickaxe came in between older ones. Worlds from before them number what comes after lower, in bags, chests, packs and everywhere else.
const past = { tool: n => n >= 9 ? n + 1 : n, sword: n => n >= 5 ? n + 3 : n >= 3 ? n + 1 : n };
function regear(d, text) {
  if (!d?.s || d.rev >= GEAR) return d; d = JSON.parse(text.replace(/"(tool|sword)(\d+)"/g, (_, k, n) => `"${k}${past[k](+n)}"`)); const o = d.s, kit = b => { if (b?.kit) for (const k in past) if (b.kit[k]) b.kit[k] = past[k](+b.kit[k]); };
  o.tool = past.tool(+o.tool); if (d.rev >= 2) o.sword = past.sword(+o.sword); kit(o); for (const l of [o.players, o.guests]) for (const k in l || {}) { const p = l[k]; if (p?.blade) p.blade = past.sword(+p.blade); if (p?.pick) p.pick = past.tool(+p.pick); kit(p?.own); } return d;
}
// Rebuilds a clean world from saved data. Returns null if it isn't one of ours.
export function unpack(text) {
  let d; try { d = regear(JSON.parse(text), text); } catch { return null; }
  let o = d?.s; if (d?.app !== 'cloudwick' || !o || typeof o !== 'object' || o.v !== R.VERSION || d.rev > REV) return null; /* a world from a newer game is left alone */ if (!(d.rev >= 6)) o = moved(o); else if (!(d.rev >= 8)) o = widen(o); if (!(d.rev >= 49)) Tu.reseat(o, 'picker', [0, 2, 4, 5, 6]); /* the copper and steel pickers came in between */ if (!(d.rev >= 52)) Mg.ballFirst(o); const parted = Tu.split(o, R); // each tier of a machine is an item of its own now
  const s = S.newWorld(o.seed | 0), num = (v, a = 0, b = 1e9) => Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : a;
  if (!o.deep) { delete s.deep; const k = S.key(...S.DEEP), n = S.MAP.nodes[k]; s.nodes[k] = { k: n, hp: R.NODES[n].hp, t: 0, nat: 1 }; } // an older world keeps its mine where it was
  s.fresh = false; s.machines = {}; s.nextId = 1; for (const k in s.nodes) if (!s.nodes[k].nat) delete s.nodes[k]; s.made = !!o.made; s.planted = num(o.planted) | 0; s.time = num(o.time); s.stage = num(o.stage, 0, d.rev >= 46 ? R.REPAIRS.length : 11) | 0; s.tool = num(o.tool, 0, R.TOOLS.length - 1) | 0; s.sword = d.rev >= 2 ? num(o.sword, 0, R.SWORDS.length - 1) | 0 : num(o.sword) ? 1 : 0; s.kills = num(o.kills); for (const k in R.BOSSES) { if (o.beaten?.[k]) s.beaten[k] = true; s.tries[k] = num(o.tries?.[k], 0, 5) | 0; } for (const k in R.LOCKS) s.locks[k] = k === 'ironore' && s.stage > 0 && !o.locks ? R.LOCKS[k].n : num(o.locks?.[k], 0, R.LOCKS[k].n) | 0; if (!(d.rev >= 7) && o.wear) o.wear = { ...o.wear, ['tool' + s.tool]: o.wear.tool, ['sword' + s.sword]: o.wear.sword };
  for (const k of Object.keys(R.ITEMS).filter(i => R.ITEMS[i].gear || R.GEAR[i])) if (o.wear?.[k] != null) s.wear[k] = Math.floor(num(o.wear[k], 0, 1e5)); s.noPearl = num(o.noPearl); s.noPrize = num(o.noPrize, 0, 99) | 0; if (o.rod > 0) s.rod = num(o.rod, 0, R.RODS.length - 1) | 0; for (const k in o.fish || {}) if (o.fish[k] > 0 && (Object.hasOwn(R.FISHES, k) || Object.hasOwn(R.CRABS, k))) (s.fish ||= {})[k] = Math.ceil(num(o.fish[k], 1, 999)); for (const k in o.crabs || {}) if (/^[a-z]+[01]$/.test(k) && o.crabs[k] > num(o.time)) (s.crabs ||= {})[k] = Math.min(num(o.crabs[k]), num(o.time) + R.CRAB.back);
  s.pack = o.pack == null ? 1 : num(o.pack, 0, R.PACKS.length - 1) | 0; // bags always held 28 before there were backpacks
  for (const i in R.ITEMS) s.inv[i] = Math.floor(num(o.inv?.[i])); for (const i of R.UNLISTED) if (o.inv?.[i] >= 1) s.inv[i] = Math.floor(num(o.inv[i])); if (!(d.rev >= 7) && s.sword >= 5) s.inv.sword5 = 1; if (d.rev >= 7) { s.kit = { tool: Math.min(s.tool, num(o.kit?.tool) | 0), sword: Math.min(s.sword, num(o.kit?.sword) | 0) }; if (Array.isArray(o.bag)) s.bag = o.bag.slice(0, S.roomIn(s)).map(i => typeof i === 'string' && Object.hasOwn(R.ITEMS, i) ? i : null); }
  s.coatOff = o.coatOff === true;
  // The heart flame used to be the last repair, third and then fourth. Later ones took its place, so its cost comes back.
  if (!(d.rev >= 4) && s.stage === (d.rev >= 3 ? 4 : 3)) { s.stage--; s.inv.spark += 8; s.inv.pearl += 2; s.inv.gear += 2; }
  // Worlds from before the fire ring: a lit beacon stays lit, and keeps every upgrade.
  if (!(d.rev >= 14) && s.stage >= 5) s.stage = Math.min(s.stage + 1, 11);
  // Worlds from when the Greenwild and the Sunken Fleet had an upgrade each, after the lit beacon. It stays lit, and parts made for those two go back to what they were made of.
  if (!(d.rev >= 46)) { const i = { 6: 'mast', 7: 'lens' }[s.stage]; if (i && s.inv[i]) { for (const j in R.CRAFT[i].in) s.inv[j] += R.CRAFT[i].in[j] * s.inv[i]; s.inv[i] = 0; } if (s.stage > 6) s.stage = Math.max(6, s.stage - 2); } s.stage = Math.min(s.stage, R.REPAIRS.length);
  const rungs = s.stage > 4 ? s.stage - 1 : s.stage;
  // A pickaxe that a finished repair now counts on: worlds from before it was needed get what creatures would have dropped.
  if (s.tool >= 2 && s.tool < rungs + 2) { const c = R.TOOLS[s.tool + 1].cost, ms = Object.values(o.machines || {}), held = [...ms, ...ms.flatMap(m => Object.values(m?.cells || {})), ...Object.values(o.cellbox || {}), ...Object.values(o.links || {}), ...Object.values(o.packs || {})]; for (const i in c) if (!R.RECIPES[i] && !R.CRAFT[i]) s.inv[i] = Math.max(s.inv[i], c[i] - held.reduce((n, m) => n + num(m?.box?.[i] ?? m?.inv?.[i]), 0)); } // wherever it is kept, it counts
  if (s.stage < R.WON) o.stats = { ...o.stats, wonAt: 0 };
  const eats = i => typeof i === 'string' && Object.hasOwn(R.TASTES, i); unlump(s, o.lunch, s.inv.lunch, R); for (const k in o.tried || {}) { const l = k.split('+'); if (l.length === 2 && l.every(eats)) (s.tried ||= {})[R.sameMeal(...l).join('+')] = 1; }
  for (const k in R.PETS) { const q = o.pets?.[k], i = R.PETS[k].from; if (o.given?.[i] > 0) (s.given ||= {})[i] = num(o.given[i], 0, R.NEST.gifts) | 0; if (q && typeof q === 'object') { const n = (s.pets ||= {})[k] = { xp: num(q.xp, 0, 1e6) | 0 }; for (const l of ['p2', 'p4']) if (q[l] === 0 || q[l] === 1) n[l] = q[l]; } }
  for (const i in o.had || {}) if (Object.hasOwn(R.ITEMS, i)) (s.had ||= {})[i] = 1; for (const k of R.PAGES.creatures.list) if (o.met?.[k]) (s.met ||= {})[k] = 1; for (const k in R.PAGES) if (o.pages?.[k]) (s.pages ||= {})[k] = 1;
  for (const k in R.SKIES) if (o.skies?.[k]) (s.skies ||= {})[k] = 1; if (o.skyNext > 0) s.skyNext = Math.min(num(o.skyNext), s.time + R.SKY_EVERY[1]); if (typeof o.sky === 'string' && Object.hasOwn(R.SKIES, o.sky) && o.skyUntil > s.time) { s.sky = o.sky; s.skyUntil = Math.min(num(o.skyUntil), s.time + R.SKIES[o.sky].secs); s.stars = num(o.stars, 0, 3) | 0; }
  if (o.shift > 0) s.shift = num(o.shift, 0, R.DAY.secs); if (o.nights > 0) s.nights = num(o.nights, 0, 1e6) | 0;
  s.part = num(o.part, 0, R.BOSSES.longdark.parts.length - 1) | 0; for (const k in R.REMATCH) { const n = num(o.again?.[k], 0, 1e4) | 0; if (n) (s.again ||= {})[k] = n; if (o.paid?.[k] === true) (s.paid ||= {})[k] = true; }
  Mk.cleanWorld(s, o);
  cleanWild(s, o, num); cleanFeasts(s, o, num); cleanLarder(s, o, num); cleanReach(s, o, num);
  for (const id in R.SHRINES) if (o.shrines?.[id] > 0) s.shrines[id] = num(o.shrines[id], 0, R.ROOMS) | 0;
  for (const id in R.SHRINES) if (o.calm?.[id] && S.blessed(s, id)) s.calm[id] = true;
  for (const id in R.SECRETS) if (o.secrets?.[id]) s.secrets[id] = true; Echo.restore(s, o);
  for (const m in R.MINES) { const q = o.mines?.[m]; if (q) s.mines[m] = { done: num(q.done, 0, R.FLOORS) | 0, n: num(q.n, 0, 99) | 0 }; }
  for (const k in R.TEMPERS) for (const on of ['tool', 'sword']) if (o.tempers?.own?.[k + '.' + on]) { s.tempers.own[k + '.' + on] = true; if (o.tempers[on] === k) s.tempers[on] = k; }
  for (const id in R.PEOPLE) { const q = o.people?.[id]; if (q) s.people[id] = { step: num(q.step, 0, R.PEOPLE[id].asks.length) | 0, n: num(q.n, 0, 999) | 0 }; }
  for (const id in R.PEOPLE) if (S.helped(s, id) && (!o.boons || o.boons[id])) s.boons[id] = 1; // a world from before creatures gave items keeps the lasting help it earned
  cleanDug(s, o); for (const k in o.tiles || {}) if (R.TILES[o.tiles[k]] && +k >= 0 && +k < R.W * R.H && (!S.MAP.land[k] || s.dug?.[k])) s.tiles[+k] = o.tiles[k];
  cleanPools(s, o); cleanDry(s, o); cleanBridges(s, o);
  keepFar(s, o, num); // before anything that asks what stands on solid ground
  for (const k in o.floors || {}) if (Object.hasOwn(R.COVERS, o.floors[k]) && S.tileAt(s, k % R.W, k / R.W | 0)) s.floors[+k] = o.floors[k];
  s.tubes = {}; for (const k in o.tubes || {}) if (+k >= 0 && S.tileAt(s, k % R.W, k / R.W | 0)) s.tubes[+k] = cleanTube(o.tubes[k]); for (const m of Object.values(o.machines || {})) if (m?.kind === 'pipe' && S.tileAt(s, m.x | 0, m.y | 0)) { s.tubes[S.key(m.x | 0, m.y | 0)] = {}; (s.had ||= {}).pipe = 1; } if (!o.pipeSides) oldSides(s);
  s.wires = {}; for (const k in o.wires || {}) if (Object.hasOwn(R.POWER.wires, o.wires[k]) && S.tileAt(s, k % R.W, k / R.W | 0)) s.wires[+k] = o.wires[k];
  for (const k in o.vlines || {}) if (+k >= 0 && S.tileAt(s, k % R.W, k / R.W | 0)) (s.vlines ||= {})[+k] = Vn.cleanLine(o.vlines[k]);
  s.ends = {}; for (const k in s.wires) { const v = num(o.ends?.[k], 0, 511) | 0; if (v) s.ends[k] = v; }
  for (const m of Object.values(o.machines || {})) if (m?.kind === 'rug' && S.tileAt(s, m.x | 0, m.y | 0)) s.floors[S.key(m.x | 0, m.y | 0)] = 'rug'; // rugs were machines for an hour
  for (const k in o.nodes || {}) { const n = o.nodes[k] || {}, nat = S.MAP.nodes[k]; if (nat) s.nodes[k] = { k: nat, nat: 1, hp: num(n.hp, 0, R.NODES[nat].hp) || (n.t > 0 ? 0 : R.NODES[nat].hp), t: num(n.t, 0, 999) }; else if (n.k === 'thicket') keepWild(s, +k, n); else if (n.planted && S.tileAt(s, k % R.W, k / R.W | 0) === 'turf') s.nodes[k] = { k: 'tree', planted: 1, hp: num(n.hp, 0, R.NODES.tree.hp) || (n.t > 0 ? 0 : R.NODES.tree.hp), t: num(n.t, 0, 999), ...(n.big ? { big: 1 } : {}) }; else if (!n.gen && R.TILES[S.tileAt(s, k % R.W, k / R.W | 0)]?.grows) { const kind = R.NODES[n.k] ? n.k : null; s.nodes[k] = { k: kind, hp: num(n.hp), t: kind ? num(n.t, 0, 999) : num(n.t, .1, 999) }; } }
  for (const k in s.dug || {}) if (!s.tiles[k]) delete s.nodes[k];
  if (!o.skySteel) oldSky(o);
  for (const m of Object.values(o.machines || {})) {
    if (!R.MACHINES[m?.kind] || m.kind === 'pipe' || !S.tileAt(s, m.x, m.y)) continue; if (!o.drives && m.kind === 'vterm') m.old = 1; if (!o.drives && m.kind === 'vault') { m.old = 1; const q = Vn.renew(m, ALL, num), c = q.cells[0]; m.cells = q.cells; q.loose.vdrive = 1; for (const i in q.loose) { const b = c ? c.box : s.inv; b[i] = (b[i] || 0) + q.loose[i]; } } Fu.oldOil(m); const id = s.nextId++, store = {}; for (const i in m.store || {}) if (R.ITEMS[i]) store[i] = Math.floor(num(m.store[i], 0, 1e6));
    s.machines[id] = { id, kind: m.kind, x: m.x | 0, y: m.y | 0, store, cd: num(m.cd, 0, 9), ...(R.TRIMS.includes(m.kind) && Object.hasOwn(R.LOOKS, m.look) ? { look: m.look } : {}), ...(m.kind === 'trough' ? { animal: Object.hasOwn(R.ANIMALS, m.animal) ? m.animal : 'hen', n: num(m.n, 0, R.HERD) | 0, hay: num(m.hay, 0, R.HAY) | 0, t: num(m.t, 0, 120) } : {}), ...(m.kind === 'nest' && Object.hasOwn(R.PETS, m.pet) ? { pet: m.pet, left: num(m.left, 0, R.NEST.secs) } : {}), ...(m.kind === 'battery' && m.charge > 0 ? { charge: num(m.charge * (o.addsUp ? 1 : R.POWER.store[Math.min(3, m.v | 0)] / [600, 1500, 4000, 10000][Math.min(3, m.v | 0)]), 0, R.POWER.store[Math.min(R.POWER.store.length - 1, m.v | 0)]) } : {}), ...(m.kind === 'dynamo' && m.air === false ? { air: false } : {}), ...((m.kind === 'bulb' || m.kind === 'lightswitch') && ['on', 'off'].includes(m.glow) ? { glow: m.glow } : {}), ...(m.kind === 'tap' ? { t: num(m.t, 0, R.POWER.sap.every) } : {}), ...Te.clean(m, num), ...(Mk.is(m) ? Mk.clean(m, num) : {}), ...(m.kind === 'picker' && m.left > 0 ? { left: num(m.left, 0, 60) } : {}), ...(m.kind === 'trashcan' ? cleanTrash(m, num) : {}), ...(m.kind === 'vault' ? { ...cleanVault(m, ALL, num), ...keptDolly(m, o) } : m.kind === 'vdrive' ? { cells: Vn.cleanCells(m, ALL, num) } : m.kind === 'vterm' && m.old ? { old: 1 } : {}), ...(m.kind === 'kettle' ? Ke.clean(m, num, R) : {}), ...(m.kind === 'dynamo' ? { ...(m.cores >= 1 ? { cores: num(m.cores, 0, Fu.pace({ v: R.UPGRADES.dynamo.length })) | 0 } : {}), fuel: num(m.fuel, 0, Fu.most(m)) | 0, burn: num(m.burn, 0, Fu.LONGEST), ...Fu.clean(m, num, Fu.most(m)) } : {}), ...(m.kind === 'crate' ? { ...(m.sorted === true ? { sorted: true } : {}), ...keptDolly(m, o), ...(Mc.ok(m.link) ? { link: m.link } : R.CRATES.includes(m.tier) ? { tier: m.tier } : {}), ...(m.reach > 0 ? { reach: num(m.reach, 0, REACHES.length - 1) | 0 } : {}), ...Lk.clean(m, [...Object.keys(R.ITEMS), ...R.UNLISTED], R.chestRoom(m), num) } : {}), ...(R.UPGRADES[m.kind] && m.v > 0 ? { v: num(m.v, 0, R.UPGRADES[m.kind].length) | 0 } : {}), ...(S.cooks(m) ? { recipe: R.RECIPES[m.recipe] && (R.RECIPES[m.recipe].at || 'furnace') === m.kind ? m.recipe : m.kind === 'pot' ? 'bronze' : m.kind === 'compressor' ? 'seedoil' : 'copper', queue: num(m.queue, 0, 50) | 0, ...(m.queue > 0 && m.kind === 'furnace' && (m.early || (!o.silverHot && [m.recipe, ...(Array.isArray(m.next) ? m.next : []).map(q => q?.r)].includes('silver'))) ? { early: true } : {}), ...(m.dry > 0 ? { dry: num(m.dry, 0, 50) | 0 } : {}), batch: num(m.batch, 0, 99) | 0, next: (Array.isArray(m.next) ? m.next : []).filter(o => Object.hasOwn(R.RECIPES, o?.r) && (R.RECIPES[o.r].at || 'furnace') === m.kind && o.n > 0).slice(0, 50).map(o => ({ r: o.r, n: Math.floor(num(o.n, 0, 50)), ...(o.dry > 0 ? { dry: Math.floor(num(o.dry, 0, 50)) } : {}) })), left: num(m.left, 0, 9), auto: m.auto !== false || (!o.pipeAny && m.kind !== 'furnace') } : m.kind === 'ice' ? { left: num(m.left, 0, R.MELT) } : {}) };
    if (m.kind !== 'tap') delete s.nodes[S.key(m.x, m.y)];
  }
  settleTaps(s); // taps from before they hung on trees
  s.beds = {}; for (const k in o.beds || {}) { const b = o.beds[k] || {}; if (!S.bedGround(s, k % R.W, k / R.W | 0) || Object.values(s.machines).some(m => S.key(m.x, m.y) === +k)) continue; const c = R.CROPS[b.crop] ? b.crop : null; s.beds[+k] = { crop: c, t: c ? num(b.t, 0, R.CROPS[c].secs) : 0, wet: num(b.wet, 0, 600), ...(c && b.rich ? { rich: 1 } : {}) }; delete s.nodes[k]; }
  if (!(d.rev >= 53)) Mk.adopt(s); // steel farmhands no longer tend beds
  // Worlds used to start with a chest. One nobody opened hands over its lava and ice here, and its bread in loaves(), once: every save from now on says it was opened.
  Mc.restore(s, o, num); s.gifts.start = true; if (!s.made && !o.gifts?.start && !s.inv.lava && !Object.values(s.machines).some(m => m.kind === 'lava' || m.box?.lava)) { s.inv.lava = 1; s.inv.ice = 1; }
  S.generators(s); for (const c of R.CHESTS) if (o.gifts?.[c.id]) s.gifts[c.id] = true;
  const lost = []; if (o.made && !o.gifts?.start) for (const [i, n] of [['sapling', 2], ['seed', 3]]) if (S.canCarry(s, i)) s.inv[i] += n; else lost.push({ item: i, n, age: 0 }); /* with the generator built, the chest held these */ if (!o.starters) { settle(s, S.MAP.land, R.W); const b = given(o, S.MAP.land, R.TILES); for (const i in b) if (S.canCarry(s, i)) s.inv[i] += b[i]; else lost.push({ item: i, n: b[i], age: 0 }); } S.tidy(s); for (const d of Array.isArray(o.drops) ? o.drops : []) if (R.ITEMS[d?.item]) { const n = Math.floor(num(d.n, 0, 1e6)), mine = /^(p1|g_[a-z0-9]{4,12})$/.test(d.by) && d.x > 0 && S.tileAt(s, Math.floor(d.x), Math.floor(d.y)); if (mine) { if (n) s.drops.push({ item: d.item, n, x: +d.x, y: +d.y, age: 0, by: d.by, ...(d.w != null ? { w: Math.floor(num(d.w, 0, 1e5)) } : {}) }); } else if (S.canCarry(s, d.item)) s.inv[d.item] = (s.inv[d.item] || 0) + n; else (d.x > 0 && S.tileAt(s, Math.floor(d.x), Math.floor(d.y)) ? s.drops : lost).push({ item: d.item, n, x: +d.x, y: +d.y, age: 0 }); }
  for (const i of R.ISLETS) if (o.gifts?.[i.id]) s.gifts[i.id] = true; Wo.restore(s, o);
  for (const i of [...Object.keys(R.ISLANDS), ...R.ISLETS.map(i => i.id)]) if (o.found?.[i]) s.found[i] = true;
  // The map's memory, written as gaps between squares. Worlds from before the map know the islands they reached and the ground they built.
  if (typeof o.seen === 'string') { let n = 0; for (const g of o.seen.split('.').slice(0, 4000)) { n += parseInt(g, 36); if (n >= 0 && n < R.W * R.H / 16) s.seen[n] = 1; } }
  else { for (const i in s.found) { const I = R.ISLANDS[i] || R.ISLETS.find(q => q.id === i); if (I && !I.floor) S.look(s, I.cx, I.cy, 11); } for (const k in s.tiles) S.look(s, k % R.W, k / R.W | 0, 6); }
  if (o.greened) s.greened = 1; keepFar(s, o, num);
  for (const i in s.stats) s.stats[i] = num(o.stats?.[i]);
  Gulp.restore(s, o, num);
  Mg.restore(s, o); Lode.restore(s, o); const all = { ...o.guests, ...o.players }; for (const id of Object.keys(all).filter(k => /^[a-z][a-z0-9_]{0,15}$/.test(k)).slice(-40)) { const q = all[id] || {}, p = S.join(s, id); if (W.nameOf(q.name)) p.name = W.nameOf(q.name); if (id.startsWith('g_') && okHue(q.hue)) p.hue = q.hue; if (S.tileAt(s, Math.floor(q.x), Math.floor(q.y))) { p.x = +q.x; p.y = +q.y; } for (const k in p.skills) { const n = num(q.skills?.[k], 0, 1e6); p.skills[k] = q.lv === R.MOST || k === 'exploring' ? n * (q.curve === R.SLOW ? 1 : R.SLOW) : R.fromFive(n); } if (typeof q.main === 'string' && Object.hasOwn(R.CLASSES, q.main)) p.main = q.main; Te.restore(p, q, num); for (const i in q.known || {}) if (/^[a-z_]{1,12}$/.test(i)) p.known[i] = 1; for (const k of R.WORN_IN) { const i = q['w' + k]; if (i === '' || (typeof i === 'string' && Object.hasOwn(R.ARMOR, i) && R.ARMOR[i].slot === k)) p['w' + k] = i; } if (id.startsWith('g_') && q.own && typeof q.own === 'object') p.own = bagFrom(s, q.own, num, eats); p.food = num(q.food ?? Hu.BARS, 0, Hu.BARS); p.sated = Math.min(p.food, num(q.sated)); if (q.food == null || (!p.own && !o.gifts?.start && !(o.hunger >= 2))) loaves(s, id, p); p.hp = num(q.hp, 1, S.heartsOf(s, p)) || R.HEARTS; if (q.hp == null) p.hp = R.HEARTS; p.fed = num(q.fed, 0, 999); if (typeof q.pet === 'string' && Object.hasOwn(s.pets || {}, q.pet)) p.pet = q.pet; if (typeof q.scarf === 'string' && (s.secrets[q.scarf] === true || (Object.hasOwn(R.PAGES, q.scarf) && s.pages?.[q.scarf]) || (q.scarf === 'gulp' && Gulp.scarf(s)))) p.scarf = q.scarf; if ((R.DISHES[q.meal] || (q.meal === 'lunch' && [q.ma, q.mb].every(i => typeof i === 'string' && Object.hasOwn(R.TASTES, i)))) && q.until > s.time) { p.meal = q.meal; if (q.meal === 'lunch') { p.ma = q.ma; p.mb = q.mb; } p.until = Math.min(+q.until, s.time + R.mealSecs(q.meal) * 4); } Mg.restorePlayer(s, p, q); Po.restore(s, p, q, num); if (!(d.rev >= 50) && (p.own || !s._sips)) { if (!p.own) s._sips = 1; const i = Po.gift(s, R.CRAFT); S.as(s, id, () => { if (S.canCarry(s, i)) s.inv[i] = (s.inv[i] || 0) + Po.OLD_GIFT; else s.drops.push({ item: i, n: Po.OLD_GIFT, x: p.x, y: p.y, age: 0 }); }); } Rn.restore(s, p, q); for (const [k, L] of [['pick', R.TOOLS], ['blade', R.SWORDS]]) if (q[k] > 0) p[k] = num(q[k], 0, L.length - 1) | 0; }
  if (lost.length) { const p = Object.values(s.players)[0] || R.SPAWN; for (const d of lost) s.drops.push({ ...d, x: p.x, y: p.y }); }
  if (o.coatOff === undefined && !s.inv.coat) for (const m of Object.values(s.machines)) if (m.box?.coat) { s.inv.coat = 1; delete m.box.coat; S.tidy(s); break; } // from before there was a place to wear it
  if (!(d.rev >= 7)) S.unload(s);
  settleReach(s, o);
  giveCan(s, o);
  if (parted) S.shed(s);
  for (const id in s.players) if (id.startsWith('g_')) { (s.guests ||= {})[id] = s.players[id]; delete s.players[id]; } // friends who have visited, kept for next time
  Pk.restore(s, o, num);
  S.recollect(s); Fb.restore(s, o); if (!o.addsUp || !o.cleanTwice) fitCables(s, !o.addsUp); Vn.restore(s, o, ALL, num); return { s, at: num(d.at, 0, 1e15) };
}
// Worlds from before the skyblock opening don't fit the new map. Keep a copy, then start fresh.
export let retired = false;
// The world this tab has open; worlds.js keeps the list of all of them.
export const local = {
  load() {
    const id = W.current(), t = id && W.text(id), w = t && unpack(t); if (w) { try { localStorage.setItem(BACK, t); } catch {} return w; }
    if (t) { let old; try { old = JSON.parse(t).s?.v === 1; } catch {} if (old) { retired = true; try { localStorage.setItem('cloudwick.v1', t); } catch {} W.drop(id); } } W.choose(null); return null; // one that can't be read stays in the list, and a new world gets its own place
  },
  save(s, t) { const id = W.current() || W.add(null, { name: W.fresh() }); if (W.current() !== id) W.choose(id); return W.write(id, t || pack(s), s); },
};

// Cable used to look only at its strongest source, and before that at nothing. Every line that is too weak for all its sources together becomes a cable that holds them, once. The same again when wind, sun, tide and moon doubled (cleanTwice).
function fitCables(s, old) { for (const L of [...S.nets(s).all]) { let need = 0; for (const day of [1, 0]) need = Math.max(need, L.ms.reduce((n, m) => { const v = R.VOLTS[S.statOf(m).volts | 0] || 0; return n + (m.kind === 'dynamo' ? v : m.kind === 'mill' ? S.windAt(m.x, m.y).n * v : m.kind === 'sun' ? day * R.POWER.sun * v : m.kind === 'moon' ? (1 - day) * R.POWER.moon * v : m.kind === 'tide' ? R.POWER.tide * v : 0); }, 0)); if (old && L.ms.some(m => m.kind === 'dawnheart' || m.kind === 'rod480')) need = Math.max(need, 4096); const to = fitFor(need); for (const k of L.tiles) if (R.POWER.wires[s.wires[k]].max < need) s.wires[k] = to; } }
