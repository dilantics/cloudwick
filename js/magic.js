// How magic works. The world keeps s.magic (the lantern glass, the elements found, what has been counted and learned), shared by everyone in it.
// Each player keeps mana, a wheel of eight places for spells (p.hand, null = empty) and the one that is chosen. What a spell leaves in the world is in s.spells, for a few seconds.
// Dark is the odd one: its spells leave marks on Wick, and past what Wick can hold, Wick's own shadow gets loose. Light clears marks.
// Everything comes in through act(): spell, choose, carry, learn, unlearn. Nothing in the game ever needs a spell.
import * as Lk from './locks.js'; import * as R from './rules.js'; import * as S from './sim.js'; import * as Lode from './lode.js'; import * as Cr from './crowns.js'; import * as Wo from './wonders.js';
const { ELEMENTS, NODES_OF, SPELLS, ROOT, GLASSES, MAGIC: M, W, H } = R, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => y * W + x, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let G = {}; export const wire = o => { G = o; }; // the few private pieces of sim.js that spells use
export const blank = () => ({ glass: 0, awake: {}, quest: {}, own: {}, xp: {}, free: {} });
export const magicOf = s => s.magic ||= blank();
export const glassOf = s => GLASSES[s.magic?.glass | 0] || null;
export const manaMax = s => glassOf(s) ? glassOf(s).mana + Wo.holds(s) : 0;
export const manaOf = (s, p) => Math.min(manaMax(s), p?.mana ?? manaMax(s));
export const knows = (s, id) => !!s.magic?.own[id];
const plus = (s, id) => knows(s, id + '2') ? 1 : 0;
export const manaFor = (s, id) => plus(s, id) ? NODES_OF[id + '2'].cost ?? SPELLS[id].mana : SPELLS[id].mana;
// What a cast costs this player right now. An eclipse makes Dark free.
export const costOf = (s, p, id) => p?.golden > s.time && id !== 'golden' ? 0 : p?.eclipse > s.time && SPELLS[id].el === 'dark' && id !== 'eclipse' ? 0 : manaFor(s, id);
// How many marks of the dark Wick can hold, and whether the next cast would be too many.
export const holds = s => M.hold + Math.floor(levelOf(s, 'dark') / M.holdEvery);
export const tooMuch = (s, p, id) => !!M.marks[id] && !(p.eclipse > s.time) && (p.marks || 0) + M.marks[id] > holds(s);
// The wheel: place 0 is at the top, the rest go clockwise. A spell keeps its place until the player moves it. handOf = the same without the gaps.
export const wheelOf = (s, p) => Array.from({ length: M.carry }, (_, i) => knows(s, p?.hand?.[i]) ? p.hand[i] : null);
export const handOf = (s, p) => wheelOf(s, p).filter(Boolean);
function setWheel(s, p, l) { l = l.slice(); while (l.length && !l.at(-1)) l.pop(); p.hand = l; if (!l.includes(p.spell)) p.spell = l.find(Boolean) || null; }
function seat(s, p, id) { const l = wheelOf(s, p), i = l.indexOf(null); if (l.includes(id)) return true; if (i < 0) return false; l[i] = id; p.spell ||= id; setWheel(s, p, l); return true; }
export const chosen = (s, p) => { const l = handOf(s, p); return glassOf(s) && (l.includes(p.spell) ? p.spell : l[0]) || null; };
export const tintOf = (s, p) => { const c = chosen(s, p); return c ? SPELLS[c].el : ''; }; // the colour of Wick's flame

// ---------- levels and points. Only casting and the Rune table teach: xp fills a bar, and each time it is full the element gains a level. need = how long it is.
// free = points for what was learned while shrines, bosses and the like still gave levels. They stay with the element, also when the points are taken back.
export function castBar(s, el) { let n = 0, xp = s.magic?.xp?.[el] || 0; while (n < M.casts && xp >= M.need(n + 1)) xp -= M.need(++n); return { level: n, xp: n < M.casts ? xp : 0, need: n < M.casts ? M.need(n + 1) : 0 }; }
export const MOST_XP = Array.from({ length: M.casts }, (_, i) => M.need(i + 1)).reduce((a, b) => a + b, 0);
export const earned = (s, el) => castBar(s, el).level;
export const levelOf = (s, el) => s.magic?.awake[el] ? 1 + earned(s, el) : 0;
export const power = (s, el) => 1 + M.perLevel * Math.max(0, levelOf(s, el) - 1); // every level makes that element hurt a little more
export const full = (s, el) => Object.keys(ELEMENTS[el].tree).every(id => knows(s, id));
// A cast teaches its own element by the mana it took. learnAll = what every other awake element gets too, nothing for now.
function practise(s, el, mana, ev) { if (!mana) return; const m = magicOf(s), X = m.xp ||= {}; for (const k of Object.keys(ELEMENTS)) { const xp = mana * (k === el ? M.learnOwn : M.learnAll); if (!m.awake[k] || !xp) continue; const was = levelOf(s, k); X[k] = Math.min(MOST_XP, (X[k] || 0) + xp); if (levelOf(s, k) > was) leveled(s, k, ev); } }
// What the puzzle table calls: points for one element that is awake.
export function study(s, el, n, ev) { const m = s.magic; if (!m?.awake[el] || !(n > 0)) return; const was = levelOf(s, el); (m.xp ||= {})[el] = Math.min(MOST_XP, (m.xp[el] || 0) + n); if (levelOf(s, el) > was) leveled(s, el, ev); }
// The last spell of an element. restOf = seconds of play until it can be used again; everyone in the world shares it.
export const restOf = (s, id) => SPELLS[id]?.cap ? Math.max(0, (s.magic?.cap?.[SPELLS[id].el] || 0) - s.time) : 0;
const restFor = id => M[id]?.rest ?? M.rest;
export const restText = t => t > 60 ? Math.ceil(t / 60) + ' min' : Math.ceil(t) + ' s';
function crown(s, ev) { for (const el in R.CAPS) if (s.magic?.awake[el] && s.magic.xp && !knows(s, R.CAPS[el]) && levelOf(s, el) >= M.top) { magicOf(s).own[R.CAPS[el]] = 1; for (const p of Object.values(s.players)) seat(s, p, R.CAPS[el]); ev.push({ e: 'crowned', el, id: R.CAPS[el] }); } for (const el in R.TURNS) { const id = R.TURNS[el], at = NODES_OF[id].lv; if (s.magic?.awake[el] && s.magic.xp && !knows(s, id) && levelOf(s, el) >= at) { magicOf(s).own[id] = 1; if (levelOf(s, el) === at) for (const p of Object.values(s.players)) seat(s, p, id); } } } // the second kind waits quietly in the tree of whoever is past that level already
const leveled = (s, el, ev) => ev.push({ e: 'mastery', el, level: levelOf(s, el), n: full(s, el) ? 0 : spare(s, el), ...(R.TURNS[el] && !knows(s, R.TURNS[el]) && levelOf(s, el) >= NODES_OF[R.TURNS[el]].lv ? { id: R.TURNS[el] } : {}) });
export const spent = (s, el) => Object.keys(ELEMENTS[el].tree).reduce((a, id) => a + (knows(s, id) ? NODES_OF[id].pts : 0), 0);
export const spare = (s, el) => Math.max(0, earned(s, el) + (s.magic?.free?.[el] || 0) - spent(s, el));
export const canLearn = (s, id) => { const n = NODES_OF[id]; if (n.cap) return !!s.magic?.awake[n.el] && !knows(s, id) && levelOf(s, n.el) >= M.top; if (n.lv) return !!s.magic?.awake[n.el] && !knows(s, id) && levelOf(s, n.el) >= n.lv; return !!s.magic?.awake[n.el] && !knows(s, id) && (!n.after || knows(s, n.after)) && spare(s, n.el) >= n.pts; };
function learn(s, id, ev, pid) { magicOf(s).own[id] = 1; if (SPELLS[id]) for (const p of Object.values(s.players)) seat(s, p, id); ev.push({ e: 'learned', id, pid }); }

// ---------- the quests listen to what already happens in the game.
export const beat = (s, what) => { const k = what.startsWith('beat:') && what.slice(5); if (k === 'ownshade') { (s._beat ||= []).push(k); } }; // creatures, by the name they go by
export function heed(s, ev, from) {
  const at = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)), end = ev.length;
  for (let i = from; i < end; i++) { const e = ev[i];
    if (e.e === 'strike') { const p = s.players[e.pid]; if (p) { if (p.cloak > s.time) { p.cloak = 0; ev.push({ e: 'uncloak', x: p.x, y: p.y, pid: e.pid }); } } }
    else if (e.e === 'arrive' && e.kind === 'leap') ev.push({ e: 'leapt', x: e.x, y: e.y, pid: e.pid });
    else if (e.e === 'caught' && e.fish && e.item !== 'crab') { if (/^reef/.test(e.fish)) quest(s, 'water', ev, e.pid); }
    else if (e.e === 'broke') { if (e.kind === 'clay' && at(e.x, e.y) === 'marsh') quest(s, 'earth', ev); } }
  for (const k of s._beat || []) { if (k === 'ownshade') ev.push({ e: 'shadowback', won: true }); } s._beat = null;
}

// ---------- the wild flames. Each one is loose on its island until its quest is done, and only a lantern with glass can hold it.
const OTHERS = Object.keys(ELEMENTS).filter(el => !ELEMENTS[el].last);
export const risen = s => s.stats?.sunAt > 0, hidden = (s, el) => !!ELEMENTS[el].last && !risen(s); // nothing says a word about Sun before the ending
export const sunReady = s => risen(s) && !s.magic?.awake.sun && OTHERS.every(el => s.magic?.awake[el]), lacks = s => OTHERS.filter(el => !s.magic?.awake[el]).length;
// A spell cast beside the sun's flame is shown to it instead, one of each element. It never fails there, whatever it usually needs.
export const showing = (s, p, k) => { if (!SPELLS[k] || !sunReady(s) || p.ride || S.floorOf(p)) return false; const f = sunSpot(); return Math.hypot(p.x - f[0], p.y - f[1]) < M.by && !((s.magic.shown | 0) & 1 << OTHERS.indexOf(SPELLS[k].el)); };
const sunSpot = () => [R.BEACON.x + 2.5, R.BEACON.y + .7], ones = b => { let n = 0; for (b |= 0; b; b >>= 1) n += b & 1; return n; };
export const shownTo = (s, el) => !!((s.magic?.shown | 0) & 1 << OTHERS.indexOf(el));
function show(s, pid, k, ev) { const m = s.magic, [x, y] = sunSpot(), p = s.players[pid], el = SPELLS[k].el; m.shown = (m.shown | 0) | 1 << OTHERS.indexOf(el); ev.push({ e: 'shown', el, x: p.x, y: p.y - .6, tx: x, ty: y - .6, pid }); m.quest.sun = ones(m.shown) - 1; quest(s, 'sun', ev, pid); }
// Whether an element's flame can be found yet: its island is, and whatever held it there is beaten.
export const reached = (s, el) => !!ELEMENTS[el].last || !!s.found[ELEMENTS[el].isle] && (!ELEMENTS[el].after || !!s.beaten[ELEMENTS[el].after]);
export const questOpen = (s, el) => ELEMENTS[el].last ? risen(s) && !s.magic?.awake[el] : reached(s, el) && !s.magic?.awake[el];
function quest(s, el, ev, pid) {
  if (!questOpen(s, el) || !glassOf(s)) return; const m = magicOf(s), Q = ELEMENTS[el].quest, n = m.quest[el] = (m.quest[el] || 0) + 1; if (n < Q.n) { if (el === 'moon' ? n === 6 : el !== 'light' || n % 10 === 0) ev.push({ e: 'flamequest', el, n, of: Q.n, pid }); return; }
  delete m.quest[el]; if (el === 'sun') delete m.shown; if (el === 'dark') { delete m.ring; delete m.still; } m.awake[el] = 1; for (const p of Object.values(s.players)) p.mana = manaMax(s); const [x, y] = flameAt(s, el, true) || [0, 0]; delete m.greet; for (const id of [ROOT[el], R.GIFT[el]]) if (!knows(s, id)) learn(s, id, ev, pid); ev.push({ e: 'awake', el, x, y, pid }); if (el === 'moon') { delete m.shy; delete m.seen; }
}
const spots = {}; // where a flame can stand: open ground on its island, each spot well away from the one before
function spotsOf(el) {
  if (spots[el]) return spots[el]; const I = R.ISLANDS[ELEMENTS[el].isle], busy = [...Object.values(S.SPOTS), ...Object.values(S.SHRINE_AT), ...Object.values(S.HATCH), ...Object.values(S.SECRET_AT)], l = [];
  for (let y = I.cy - 12; y <= I.cy + 12; y++) for (let x = I.cx - 14; x <= I.cx + 14; x++) if (S.isleAt(x, y) === ELEMENTS[el].isle && !S.MAP.nodes[key(x, y)] && D4.every(([a, b]) => S.tileAt({ tiles: {} }, x + a, y + b)) && !busy.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.8)) l.push([x + .5, y + .5]);
  const o = []; let c = l[0]; for (let i = 0; i < 12 && l.length > 1; i++) { const next = l.map(q => [Math.hypot(q[0] - c[0], q[1] - c[1]) + ((q[0] * 7 + q[1] * 13 + i * 5) % 3), q]).filter(q => !o.includes(q[1])).sort((a, b) => b[0] - a[0]); c = next[0][1]; o.push(c); } return spots[el] = o;
}
// Where a flame is now, worked out from the clock and how far its quest has got, so nothing about it is sent or saved. Null when it can't be seen.
export function flameAt(s, el, any) {
  if (!any && !questOpen(s, el)) return null; const l = ELEMENTS[el].late ? [] : spotsOf(el), n = s.magic?.quest[el] || 0, I = R.ISLANDS[ELEMENTS[el].isle];
  if (el === 'sun') return sunSpot(); if (el === 'light') { const t = s.time; return [I.cx + .5 + Math.sin(t * .42) * 4.7, I.cy + .5 + Math.sin(t * .29 + 1) * 3.7]; } if (el === 'dark') return any || lampsOut(s) >= M.six.length ? [I.cx + .5, I.cy - 1.6] : null; // north of the stone that wakes the Long Dark again
  if (el === 'fire') return l[n % l.length]; if (el === 'wind') return l[(n + Math.floor(s.time / M.hops)) % l.length];
  if (el === 'moon') return any || S.night(s) > .5 ? s.magic?.shy || l[2] : null; if (el === 'earth') return n || any ? l[1] : null;
  const a = s.time * .25, r = 1.9 - n * .15; return [I.cx + .5 + Math.cos(a) * I.rx * r, I.cy + .5 + Math.sin(a) * I.ry * r]; // out over the water
}
// The six lamps round the dark flame. m.ring has a bit for each one that is out; they only change here.
export const ringAt = () => { const I = R.ISLANDS[ELEMENTS.dark.isle]; return M.six.map(([a, b]) => [I.cx + .5 + a, I.cy + .5 + b]); };
export const lampsOut = s => { let n = 0; for (let b = s.magic?.ring | 0; b; b >>= 1) n += b & 1; return n; };
export const questAt = (s, el) => el === 'sun' ? ones(s.magic?.shown) : el === 'dark' ? lampsOut(s) + Math.floor(s.magic?.still || 0) : s.magic?.quest[el] || 0;
// The shy flame creeps up on whoever has their back to it, and stops when anyone on the Frost looks its way. m.shy is where it is, m.seen whether it is being looked at.
function stepShy(s, dt, ev) {
  const m = s.magic, K = M.shy, f = flameAt(s, 'moon'); if (!f) { delete m.shy; delete m.seen; return; }
  let best = null, bd = 99, seen = false; for (const [pid, p] of Object.entries(s.players)) { if (p.ride || S.floorOf(p) || S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== ELEMENTS.moon.isle) continue; if (Math.hypot(p.dx, p.dy) > .15) p._look = [p.dx, p.dy]; const [a, b] = p._look || [p.face || 1, 0], x = f[0] - p.x, y = f[1] - p.y, d = Math.hypot(x, y); if (d < K.sees && a * x + b * y > 0) seen = true; if (d < bd) { bd = d; best = [pid, p]; } }
  if (!best || m.greet) { delete m.seen; return; } if (seen) { m.seen = 1; return; } delete m.seen;
  if (bd > K.gap) { const p = best[1], k = Math.min(1, K.creep * dt / bd); m.shy = [f[0] + (p.x - f[0]) * k, f[1] + (p.y - f[1]) * k]; } if (bd < K.near && (m._shy = (m._shy || 0) + dt) >= 1) { m._shy -= 1; quest(s, 'moon', ev, best[0]); }
}
function stepLate(s, dt, ev) {
  const m = s.magic; if (!m) return; if (questOpen(s, 'moon')) stepShy(s, dt, ev);
  if (questOpen(s, 'light')) { const f = flameAt(s, 'light'), at = Object.entries(s.players).find(([, p]) => !p.ride && Math.hypot(p.x - f[0], p.y - f[1]) < M.wander.r); if (at && (m._beam = (m._beam || 0) + dt) >= 1) { m._beam -= 1; quest(s, 'light', ev, at[0]); } }
  if (!questOpen(s, 'dark')) return;
  ringAt().forEach(([x, y], i) => { if ((m.ring | 0) & 1 << i) return; for (const [pid, p] of Object.entries(s.players)) if (!p.ride && Math.hypot(p.x - x, p.y - y) < 1) { m.ring = (m.ring | 0) | 1 << i; ev.push({ e: 'lampout', x, y, n: lampsOut(s), of: M.six.length, pid }); return; } });
  const f = flameAt(s, 'dark'); if (!f) return; const by = Object.entries(s.players).filter(([, p]) => !p.ride && Math.hypot(p.x - f[0], p.y - f[1]) < 1.7), calm = by.filter(([, p]) => Math.hypot(p.dx, p.dy) < .1 && !(p.swing > 0) && !(s.time - (p.castAt ?? -9) < .3));
  if (!by.length || calm.length < by.length) { if (m.still > 1) ev.push({ e: 'stirred', x: f[0], y: f[1], pid: by[0]?.[0] }); m.still = 0; return; }
  const was = Math.floor(m.still || 0); m.still = (m.still || 0) + dt; if (Math.floor(m.still) > was && Math.floor(m.still) % 5 === 0 && m.still < M.still) ev.push({ e: 'gather', x: f[0], y: f[1], n: Math.floor(m.still) }); if (m.still >= M.still) { m.quest.dark = ELEMENTS.dark.quest.n - 1; quest(s, 'dark', ev, calm[0][0]); }
}
export const flames = s => Object.keys(ELEMENTS).map(el => ({ el, at: greeting(s, el) || flameAt(s, el) })).filter(f => f.at);
// The first time somebody sets foot on its island, a wild flame flies up, circles them, and goes back to where it lives.
function meet(s, ev) {
  const g = s.magic?.greet, K = R.GREET; if (g && (s.time > g.at + K.come + K.stay + K.go || !s.players[g.pid] || !questOpen(s, g.el))) delete s.magic.greet; if (s.magic?.greet) return;
  for (const [pid, p] of Object.entries(s.players)) { if (p.ride || S.floorOf(p)) continue; const here = S.isleAt(Math.floor(p.x), Math.floor(p.y)), el = here && Object.keys(ELEMENTS).find(el => ELEMENTS[el].isle === here || ELEMENTS[el].last && here === 'home'); if (!el || s.magic?.met?.[el] || !questOpen(s, el) || ELEMENTS[el].after && s.time - (s._fell ??= s.time) < 12) continue; const m = magicOf(s); (m.met ||= {})[el] = 1; m.greet = { el, pid, at: s.time }; ev.push({ e: 'greet', el, x: p.x, y: p.y, glass: !!glassOf(s), ...(el === 'sun' ? { lacks: lacks(s) } : {}), pid }); return; }
}
function greeting(s, el) {
  const g = s.magic?.greet, p = g?.el === el && s.players[g.pid]; if (!p) return null; const K = R.GREET, t = s.time - g.at, a = t * 2.6, by = [p.x + Math.cos(a) * K.r, p.y - .2 + Math.sin(a) * K.r * .7], mix = (u, v, k) => { k = Math.max(0, Math.min(1, k)); k = k * k * (3 - 2 * k); return [u[0] + (v[0] - u[0]) * k, u[1] + (v[1] - u[1]) * k]; };
  return t < K.come ? mix([p.x + 7, p.y - 6], by, t / K.come) : t < K.come + K.stay ? by : mix(by, flameAt(s, el) || [p.x, p.y - 12], (t - K.come - K.stay) / K.go);
}
// The flame worth pointing at: one on this island that can be won now and is not at hand.
export const trailTo = (s, p) => { if (!glassOf(s) || S.floorOf(p) || s.magic.greet) return null; const here = S.isleAt(Math.floor(p.x), Math.floor(p.y)), el = here && Object.keys(ELEMENTS).find(el => ELEMENTS[el].isle === here && !ELEMENTS[el].late), at = el && flameAt(s, el); return at ? { el, at } : null; };
// The optional quest under the hearts, until the first element is won: a glass, then a flame. null when there is nothing to say.
export const extra = s => s.magic?.quiet || Object.values(s.magic?.awake || {}).some(Boolean) ? null : glassOf(s) ? 'flame' : S.unlocked(s, R.CRAFT.glass1) ? 'glass' : null;
// What a boss is weak to right now. The Long Dark borrows it from the shape it has.
export const weakOf = f => R.WEAK[S.bossOf(f).as || f.kind];

// ---------- travel by spell
const mainIsle = id => { const I = R.ISLANDS[id]; return !!I && !I.floor && !I.boss && I.kind !== 'gloom'; };
export const free = (s, x, y) => S.tileAt(s, x, y) && !Object.values(s.machines).some(m => m.x === x && m.y === y && !R.MACHINES[m.kind].flat) && !(s.nodes[key(x, y)]?.k && s.nodes[key(x, y)].t <= 0) && !S.isBeacon(x, y);
const landing = (s, id, reach = S.reachSet(s)) => { const I = R.ISLANDS[id]; let b = null, d = 99; for (let y = I.cy - 8; y <= I.cy + 8; y++) for (let x = I.cx - 10; x <= I.cx + 10; x++) { const q = Math.hypot(x - I.cx, y - I.cy); if (q < d && S.isleAt(x, y) === id && reach.has(key(x, y)) && free(s, x, y)) { d = q; b = [x, y]; } } return b; };
export const placesFor = (s, p, k) => { const here = S.isleAt(Math.floor(p.x), Math.floor(p.y)), reach = S.reachSet(s); return Object.keys(R.ISLANDS).filter(id => mainIsle(id) && s.found[id] && id !== here).map(id => ({ id, name: R.ISLANDS[id].name, d: Math.hypot(R.ISLANDS[id].cx - p.x, R.ISLANDS[id].cy - p.y) })).filter(o => (k !== 'glide' || plus(s, 'glide') || o.d <= M.glide) && landing(s, o.id, reach)).sort((a, b) => a.d - b.d); };
// Standing on a raft of cloud: open sky holds Wick, as far as the beacon's light.
export const afloat = (s, p, x, y) => (p?.raft > s.time || flying(s, p)) && x > 0 && y > 2 && x < W - 1 && y < 272 && (p.sunwalk > s.time || S.lit(s, x, y) || !!S.tileAt(s, x, y));
export const raftPace = (s, p) => (flying(s, p) ? M.soar.speed : p.raft > s.time && !S.tileAt(s, Math.floor(p.x), Math.floor(p.y)) ? p.sunwalk > s.time ? M.sunwalk.speed : M.raftSpeed[plus(s, 'raft')] : 1) * (p.haste > s.time ? M.haste.speed : 1) * (under(s, p) ? M.burrow.speed : 1);
export const flyLift = t => 15 + Math.round(Math.sin(t * 2.6) * 2); // how high a flying Wick is drawn
// What sim.js asks: is Wick under the ground, warm, at a moonlit bench? Does stone skin soften this hit? Which Wick does a small creature see?
export const under = (s, p) => p?.burrow > s.time, warm = (s, p) => p?.coat > s.time, benched = (s, p) => p?.bench > s.time;
export function soften(s, p, pid, n, ev) { if (n <= 0) return n; if (p.halo > s.time) { if (--p.haloN <= 0) p.halo = 0; ev.push({ e: 'halohit', x: p.x, y: p.y, pid }); return 0; } if (!(p.skin > s.time)) return n; if (--p.skinN <= 0) p.skin = 0; ev.push({ e: 'skinhit', x: p.x, y: p.y, left: Math.max(0, p.skinN), pid }); return n - 1; }
// Second dawn: in place of falling, Wick gets up where they stand.
export function rise(s, p, pid, ev) { if (!(p.dawn > s.time)) return false; p.dawn = 0; p.hp = S.as(s, pid, () => S.heartsOf(s, p)); p.safe = 3; ev.push({ e: 'rise', x: p.x, y: p.y, pid }); return true; }
export const unseen = (s, p) => under(s, p) || p?.cloak > s.time; // small creatures lose sight of Wick
export const helped = (s, p) => p?.helper > s.time ? .5 : 1, spared = (s, pid) => s.players[pid]?.bright > s.time; // digging with a second shadow; tools that don't wear
export function seen(s, f, ps) { const o = s.spells?.length && small(f) && s.spells.find(o => o.k === 'double' && far(o, f) < M.double.r && S.isleAt(Math.floor(o.x), Math.floor(o.y)) === f.isle); return o ? [[o.by, { x: o.x, y: o.y, safe: 9, hp: 9 }]] : ps; }
export const pocketOpen = (s, p) => p?.pocket > s.time;

// Lamps to step to: one for each place, the nearest there, with lit ground beside it on land joined to Home.
const LAMP = m => !!R.MACHINES[m.kind].safe, beside = (s, m, reach) => D4.map(([a, b]) => [m.x + a, m.y + b]).find(([x, y]) => reach.has(key(x, y)) && free(s, x, y));
export function lampsFor(s, p) { const reach = S.reachSet(s), o = {}; for (const m of Object.values(s.machines)) if (LAMP(m)) { const d = Math.hypot(m.x + .5 - p.x, m.y + .5 - p.y), name = S.placeName(m.x, m.y); if (d > 6 && (!o[name] || d < o[name].d) && beside(s, m, reach)) o[name] = { id: m.id, name, d, kind: m.kind }; } return Object.values(o).sort((a, b) => a.d - b.d); }
const byLamp = (s, p) => Object.values(s.machines).some(m => LAMP(m) && (s.stats.sunAt > 0 || m.kind === 'bulb' && m.lit || !(s.dark?.till?.[m.id] <= s.time)) && Math.hypot(m.x + .5 - p.x, m.y + .5 - p.y) < 3);

// ---------- the dark's price. Marks fade on their own; one too many and they all leave at once, as Wick's shadow.
function mark(s, p, pid, n, ev) { if (!n) return; p.marks = (p.marks || 0) + n; if (p.marks <= holds(s)) return; loose(s, p, pid, ev); }
function loose(s, p, pid, ev) {
  p.marks = 0; p.loose = s.time + M.shadow.still; p.cloak = 0; s.foes = s.foes.filter(f => f.kind !== 'ownshade' || f.by !== pid); const hp = M.shadow.hp * R.grown(glassOf(s), s.sword).dmg, a = (s.time * 7) % 6.283;
  s.foes.push({ id: s.nextId++, isle: 'home', kind: 'ownshade', by: pid, minion: true, x: p.x + Math.cos(a) * 1.8, y: p.y + Math.sin(a) * 1.4, hp, full: hp, shield: 0, st: 'rest', t: 1.2, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0, born: s.time }); ev.push({ e: 'loose', x: p.x, y: p.y, pid });
}
// Wick's shadow walks after Wick over anything, a little slower, and gives up beside a lamp or when left far behind.
function stalk(s, dt, ev) {
  for (const f of s.foes) { if (f.kind !== 'ownshade') continue; const p = s.players[f.by], K = M.shadow; f.hurt -= dt; if (!p || far(f, p) > 24 || byLamp(s, f) || s.time - f.born > K.secs) { f.hp = 0; ev.push({ e: 'shadowback', x: f.x, y: f.y, pid: f.by }); continue; }
    if (f.bub > s.time) continue; if (f.chill > 0) { f.chill -= dt; } const v = f.chill > 0 ? dt / 2 : dt; f.t -= v; f.x += f.kx * dt; f.y += f.ky * dt; f.kx *= 1 - Math.min(1, dt * 7); f.ky *= 1 - Math.min(1, dt * 7); const d = far(f, p) || .01;
    if (f.st === 'rest' || f.st === 'idle') { if (f.t <= 0) f.st = 'chase'; } else if (f.st === 'chase') { if (p.ride || p.cloak > s.time) continue; if (d < 1.1) { f.st = 'wind'; f.t = K.wind; f.dx = (p.x - f.x) / d; f.dy = (p.y - f.y) / d; } else { f.x += (p.x - f.x) / d * K.speed * v; f.y += (p.y - f.y) / d * K.speed * v; } }
    else if (f.st === 'wind') { if (f.t <= 0) { f.st = 'lunge'; f.t = .2; } } else if (f.st === 'lunge') { f.x += f.dx * 6 * v; f.y += f.dy * 6 * v; if (d < .7) { S.as(s, f.by, () => G.harm(s, p, f.by, 1, ev)); f.st = 'rest'; f.t = K.rest; } else if (f.t <= 0) { f.st = 'rest'; f.t = K.rest; } } }
  if (s.foes.some(f => f.kind === 'ownshade' && f.hp <= 0)) s.foes = s.foes.filter(f => f.kind !== 'ownshade' || f.hp > 0);
}
R.FOES.ownshade = { name: 'Your shadow', blade: 0, hp: 1, speed: 1, dmg: 1, wind: .6, rest: 1.3, drop: ['dust', 1], xp: 0 };
// Shadow doors. m.doors = pairs, { by, a: [x, y], b: [x, y] or null }. Anyone can walk through, and has to step off before walking back.
export const doorsOf = s => (s.magic?.doors || []).flatMap(d => [[d.a, d.b], [d.b, d.a]].filter(q => q[0]).map(([at, to]) => ({ x: at[0] + .5, y: at[1] + .5, to, by: d.by })));
function stepDoors(s, ev) {
  if (!s.magic?.doors?.length) return; const l = doorsOf(s);
  for (const [pid, p] of Object.entries(s.players)) { if (p.ride) continue; const d = l.find(q => Math.hypot(q.x - p.x, q.y - p.y) < .55); if (!d) { p._door = 0; continue; } if (p._door || !d.to || S.bossAt(s, p)) continue; p._door = 1; if (!S.tileAt(s, ...d.to)) continue; p.mine = p.foe = p.line = null; p.raft = 0; p.ride = { x0: p.x, y0: p.y, x1: d.to[0] + .5, y1: d.to[1] + .5, t: 0, d: .35, kind: 'gate' }; ev.push({ e: 'doorway', x: p.x, y: p.y, pid }); }
}

// ---------- casting. Each returns a reason when it can't be done, and then costs nothing.
const small = f => { const F = R.FOES[f.kind]; return !F.big && !F.boss && !F.still; }, bare = f => !S.hidden(f) && !(f.plate > 0);
const near = (s, p, r) => s.foes.filter(f => !S.hidden(f) && far(p, f) < r).sort((a, b) => far(p, a) - far(p, b));
// A spell can hurt what the best blade here can hurt. The glass only says how hard.
const strikes = s => { const g = R.grown(glassOf(s), s.sword); return g && { ...g, tier: Math.max(g.tier, s.sword) }; };
const hurt = (s, p, pid, l, times, ev, el) => { const g = strikes(s); if (!g) return; const weak = l.filter(f => R.FOES[f.kind].boss && el && weakOf(f) === el); if (weak.length) l = l.filter(f => !weak.includes(f)); for (const f of weak) { if (!(f.plate > 0) && g.tier >= R.FOES[f.kind].blade && S.bossShare(f) && f.st !== 'sleep') { if (!(f.soft > s.time)) ev.push({ e: 'weak', el, x: f.x, y: f.y, pid }); f.soft = s.time + R.SOFT.secs; } } for (const [l2, times2] of [[weak, 1], [l, M.boss]]) if (l2.length) G.cut(s, p, pid, l2, ev, false, times2, { tier: g.tier, dmg: g.dmg * times * power(s, el) * (el === 'dark' ? 1 + M.markPower * (p.marks || 0) : 1), pet: true }); };
// Creatures made of the dark. Light hurts them twice as much.
const GLOOMY = new Set(['snuff', 'nshade', 'elder', 'brute', 'murk', 'murkling', 'snuffer', 'longdark', 'ashling', 'wane', 'darksun', 'ownshade']), gloomy = f => GLOOMY.has(R.FOES[f.kind].base || f.kind);
const shine = (s, p, pid, l, times, ev) => { hurt(s, p, pid, l.filter(f => !gloomy(f)), times, ev, 'light'); hurt(s, p, pid, l.filter(gloomy), times * M.beam.kin, ev, 'light'); };
const stop = (f, t) => { if (R.FOES[f.kind].boss || R.FOES[f.kind].still || f.plate > 0) return; f.st = 'rest'; f.t = Math.max(f.t, t); };
const touching = (s, x, y, r) => s.foes.filter(f => !S.hidden(f) && Math.hypot(f.x - x, f.y - y) < r + (R.FOES[f.kind].size || 0) * .8);
const stun = (f, t) => { if (small(f) && !(f.plate > 0)) { f.st = 'rest'; f.t = Math.max(t, f.st === 'rest' ? f.t : 0); } };
const add = (s, o) => { (s.spells ||= []).push(o); if (s.spells.length > 60) s.spells.shift(); };
const square = (dx, dy) => Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dy)];
export const hand = (...a) => G.give(...a), flying = (s, p) => Cr.flying(s, p); // for js/crowns.js
export const shut = (s, p) => S.floorOf(p) ? 'Not down in a mine' : S.bossAt(s, p) ? 'Not in the middle of this fight' : null;
const fly = (s, p, pid, id, kind, d, ev) => { const q = landing(s, id); if (!q) return 'There is no safe ground to land on there'; p.mine = p.foe = p.line = null; p.raft = 0; p.ride = { x0: p.x, y0: p.y, x1: q[0] + .5, y1: q[1] + .5, t: 0, d, kind }; ev.push({ e: 'ride', kind, pid, x: p.x, y: p.y }); return null; };
export const ORE_BARS = Object.keys(R.METALS).filter(k => R.RECIPES[k] && !R.RECIPES[k].at && !R.RECIPES[k].hot && R.RECIPES[k].in[R.METALS[k].ore]);
const lone = (s, k, pid) => { s.spells = (s.spells || []).filter(o => o.k !== k || o.by !== pid); }; // one of these at a time for each player
const crew = (s, p, on, r = M.friend) => Object.entries(s.players).filter(([, q]) => q === p || (on && !q.ride && far(p, q) < r)); // Wick, and friends close by when the spell reaches them
const mend = (s, id, q, n, ev) => { for (let i = 0; i < n && S.as(s, id, () => q.hp < S.heartsOf(s, q)); i++) { q.hp++; ev.push({ e: 'heal', pid: id }); } };
const NONE = 'No creature close enough', ROCKS = k => k === 'rock' || k === 'coral' || (!!R.NODES[k]?.vein && k !== 'leafore');
const flare = (s, p, pid, ev) => { const l = near(s, p, M.burst.r); ev.push({ e: 'sunburst', x: p.x, y: p.y, r: M.burst.r, pid }); hurt(s, p, pid, l, M.burst.times, ev, 'sun'); };
const FREE = {}; // done, and it cost nothing
const CAST = {
  ball(s, p, pid, a, ev, dx, dy) { const f = near(s, p, M.ball.seek)[0]; if (f) { const d = far(p, f) || 1; dx = (f.x - p.x) / d; dy = (f.y - p.y) / d; } add(s, { k: 'ball', x: p.x, y: p.y, dx, dy, at: s.time, until: s.time + M.ball.secs, by: pid }); },
  ring(s, p, pid) { s.spells = (s.spells || []).filter(o => o.k !== 'ring' || o.by !== pid); add(s, { k: 'ring', x: p.x, y: p.y, r: M.ring.r[plus(s, 'ring')], at: s.time, until: s.time + M.ring.secs[plus(s, 'ring')], by: pid }); },
  rain(s, p, pid) { const l = near(s, p, M.rain.reach).slice(0, M.rain.n[plus(s, 'rain')]); if (!l.length) return 'No creature close enough'; l.forEach((f, i) => add(s, { k: 'drop', x: f.x, y: f.y, r: M.rain.r, at: s.time, until: s.time + M.rain.wait + i * .08, by: pid })); },
  camp(s, p, pid) { if (S.bossAt(s, p)) return 'Not in the middle of this fight'; const up = plus(s, 'camp'); s.spells = (s.spells || []).filter(o => o.k !== 'camp' || o.by !== pid); add(s, { k: 'camp', x: p.x, y: p.y, next: s.time + M.camp.every[up], every: M.camp.every[up], at: s.time, until: s.time + M.camp.secs[up] + .01, by: pid }); },
  mark(s, p, pid, a, ev) {
    const no = shut(s, p); if (no) return no; const up = plus(s, 'mark'), q = p.mark, d = q ? far(p, q) : 0; if (q && d < M.mark.near) { p.mark = null; ev.push({ e: 'unmark', x: q.x, y: q.y, pid }); return FREE; }
    const x = Math.floor(p.x), y = Math.floor(p.y); if (!q || d > M.mark.reach[up]) { if (!S.tileAt(s, x, y)) return 'Stand on solid ground first'; p.mark = { x: x + .5, y: y + .5 }; ev.push({ e: 'mark', x: x + .5, y: y + .5, pid }); return; }
    if (!free(s, Math.floor(q.x), Math.floor(q.y)) || !S.reachSet(s).has(key(Math.floor(q.x), Math.floor(q.y)))) return 'Something is in the way of your flame'; p.mine = p.foe = p.line = null; p.raft = 0; p.ride = { x0: p.x, y0: p.y, x1: q.x, y1: q.y, t: 0, d: .35, kind: 'gate' }; ev.push({ e: 'ride', kind: 'gate', pid, x: p.x, y: p.y }); if (!up) p.mark = null; },
  trail(s, p) { p.trail = s.time + M.trail[plus(s, 'trail')]; p._fire = null; },
  smelt(s, p, pid, a, ev) { let left = M.smelt[plus(s, 'smelt')], why = s.inv.silverore > 1 ? 'Silver needs an electric furnace' : 'No ore in your bag'; const got = {}; for (const k of [...ORE_BARS].reverse()) { const r = R.RECIPES[k]; if (!(s.inv[R.METALS[k].ore] >= r.in[R.METALS[k].ore]) || !S.unlocked(s, r)) continue; while (left > 0) { if (!Object.keys(r.in).every(i => s.inv[i] >= r.in[i])) { if (!got[k]) why = s.inv.coal ? 'Not enough ore' : 'Not enough coal'; break; } for (const i in r.in) s.inv[i] -= r.in[i]; got[k] = (got[k] || 0) + 1; left--; } }
    if (!Object.keys(got).length) return why; for (const k in got) { G.give(s, k, got[k], p.x, p.y, ev, pid); ev.push({ e: 'gain', item: k, n: got[k], x: p.x, y: p.y - .6, pid }); } },
  hop(s, p, pid, a, ev, dx, dy) { const tied = shut(s, p), here = S.isleAt(Math.floor(p.x), Math.floor(p.y)), reach = S.reachSet(s), was = [p.x, p.y]; for (let n = M.hop[plus(s, 'hop')]; n >= 1.4; n -= .5) for (const side of [0, .6, -.6]) { const x = Math.floor(p.x + dx * n - dy * side), y = Math.floor(p.y + dy * n + dx * side); if (!free(s, x, y) || (tied ? S.isleAt(x, y) !== here : !reach.has(key(x, y)) && S.isleAt(x, y) !== here)) continue; p.x = x + .5; p.y = y + .5; p.mine = p.line = null; p.dash = 0; p.safe = Math.max(p.safe, .35); ev.push({ e: 'hop', x: was[0], y: was[1], tx: p.x, ty: p.y, pid }); return; } return 'Nowhere to land that way'; },
  sprite(s, p, pid) { p.sprite = s.time + M.sprite.secs[plus(s, 'sprite')]; p._sting = 0; },
  coat(s, p) { const up = plus(s, 'coat'); for (const [, q] of crew(s, p, up)) { q.coat = s.time + M.coat[up]; q.cold = 0; } },
  wave(s, p, pid, a, ev, dx, dy) { const up = plus(s, 'wave'); add(s, { k: 'wave', x: p.x, y: p.y, dx, dy, r: M.wave.r[up], at: s.time, until: s.time + M.wave.secs[up], by: pid }); },
  spring(s, p, pid, a, ev) { if (S.bossAt(s, p)) return 'Not in the middle of this fight'; const up = plus(s, 'spring'), l = crew(s, p, up).filter(([id, q]) => S.as(s, id, () => q.hp < S.heartsOf(s, q))); if (!l.length) return 'Your hearts are full already'; for (const [id, q] of l) mend(s, id, q, M.spring[up], ev); },
  whirl(s, p, pid) { const f = near(s, p, 8)[0], up = plus(s, 'whirl'); if (!f) return NONE; lone(s, 'whirl', pid); add(s, { k: 'whirl', x: f.x, y: f.y, r: M.whirl.r[up], next: s.time + .2, at: s.time, until: s.time + M.whirl.secs[up], by: pid }); },
  cloud(s, p, pid) { const up = plus(s, 'cloud'), r = M.cloud.r[up], l = Object.keys(s.beds).filter(k => Math.hypot(k % W + .5 - p.x, (k / W | 0) + .5 - p.y) <= r); if (!l.length) return 'No garden beds close by'; for (const k of l) s.beds[k].wet = Math.max(s.beds[k].wet, M.cloud.wet[up]); lone(s, 'cloud', pid); add(s, { k: 'cloud', x: p.x, y: p.y, r, at: s.time, until: s.time + 4, by: pid }); },
  call(s, p) { p.call = s.time + M.call[plus(s, 'call')]; if (p.line && !p.line.bite) p.line.t /= 2; },
  quake(s, p, pid, a, ev) { const r = M.quake.r[plus(s, 'quake')], l = touching(s, p.x, p.y, r); hurt(s, p, pid, l, M.quake.times, ev, 'earth'); for (const f of l) stun(f, M.quake.stun); ev.push({ e: 'quake', x: p.x, y: p.y, r, pid }); },
  skin(s, p) { p.skin = s.time + M.skin.secs; p.skinN = M.skin.n[plus(s, 'skin')]; },
  thorns(s, p, pid) { const up = plus(s, 'thorns'); lone(s, 'thorns', pid); add(s, { k: 'thorns', x: p.x, y: p.y, r: M.thorns.r[up], next: s.time + .4, at: s.time, until: s.time + M.thorns.secs[up], by: pid }); },
  seam(s, p, pid, a, ev) { const l = [], n = M.seam.near; for (let b = -n; b <= n; b++) for (let c = -n; c <= n; c++) { const x = Math.floor(p.x) + c, y = Math.floor(p.y) + b, o = s.nodes[key(x, y)], d = Math.hypot(b, c); if (d <= n && o?.k && o.t > .1 && !o.gen && ROCKS(o.k)) l.push([d, o, x, y]); } if (!l.length) return 'No dug-out rocks or ore close by'; for (const [, o, x, y] of l.sort((a, b) => a[0] - b[0]).slice(0, M.seam.n[plus(s, 'seam')])) { o.t = .01; ev.push({ e: 'bloom', x: x + .5, y: y + .5 }); } },
  portal(s, p, pid, a, ev) { const no = shut(s, p); if (no) return no; if (!S.tileAt(s, Math.floor(p.x), Math.floor(p.y))) return 'Stand on solid ground first'; return Lode.build(s, p, free, ev, pid) || undefined; },
  burrow(s, p) { if (S.bossAt(s, p)) return 'Not in the middle of this fight'; if (!S.tileAt(s, Math.floor(p.x), Math.floor(p.y))) return 'Stand on solid ground first'; p.burrow = s.time + M.burrow.secs[plus(s, 'burrow')]; p.mine = p.foe = p.line = null; },
  blade(s, p, pid, a, ev, dx, dy) { const B = M.blade; for (const t of plus(s, 'blade') ? [0, B.fan, -B.fan] : [0]) add(s, { k: 'blade', x: p.x, y: p.y, dx: dx * Math.cos(t) - dy * Math.sin(t), dy: dy * Math.cos(t) + dx * Math.sin(t), at: s.time, until: s.time + B.secs, by: pid }); },
  haste(s, p) { const up = plus(s, 'haste'); for (const [, q] of crew(s, p, up)) q.haste = s.time + M.haste.secs[up]; },
  twister(s, p, pid, a, ev, dx, dy) { const T = M.twister; lone(s, 'twister', pid); add(s, { k: 'twister', x: p.x + dx, y: p.y + dy, dx, dy, next: s.time + .2, at: s.time, until: s.time + T.secs[plus(s, 'twister')], by: pid }); },
  gather(s, p, pid, a, ev) { const r = M.gather[plus(s, 'gather')], F = S.floorOf(p), l = s.drops.filter(d => !d.by && far(d, p) < r && far(d, p) > 1 && S.floorOf(d) === F); if (!l.length) return 'Nothing is lying about close by'; for (const d of l) { ev.push({ e: 'swept', x: d.x, y: d.y, tx: p.x, ty: p.y }); d.x = p.x; d.y = p.y; } },
  leap(s, p, pid, a, ev, dx, dy) { const no = shut(s, p); if (no) return no; const reach = S.reachSet(s); for (let n = M.leap[plus(s, 'leap')]; n >= 3; n -= .5) for (const side of [0, 1, -1]) { const x = Math.floor(p.x + dx * n - dy * side), y = Math.floor(p.y + dy * n + dx * side); if (!reach.has(key(x, y)) || !free(s, x, y)) continue; p.mine = p.foe = p.line = null; p.raft = 0; p.ride = { x0: p.x, y0: p.y, x1: x + .5, y1: y + .5, t: 0, d: .5 + n * .04, kind: 'leap' }; return; } return 'No ground to land on that way'; },
  arc(s, p, pid, a, ev, dx, dy) { for (const w of plus(s, 'arc') ? [1, -1] : [1]) add(s, { k: 'arc', x: p.x, y: p.y, dx: dx * w, dy: dy * w, at: s.time, until: s.time + M.arc.secs, by: pid }); },
  lull(s, p, pid, a, ev) { const l = near(s, p, M.lull.r).filter(f => !R.FOES[f.kind].boss && !R.FOES[f.kind].still); if (!l.length) return NONE; for (const f of l) { f.chill = Math.max(f.chill || 0, M.lull.secs[plus(s, 'lull')]); f.lull = s.time + f.chill; ev.push({ e: 'lulled', x: f.x, y: f.y }); } },
  stars(s, p, pid) { const n = M.stars.n[plus(s, 'stars')]; if (!near(s, p, M.stars.reach).length) return NONE; lone(s, 'stars', pid); add(s, { k: 'stars', x: p.x, y: p.y, left: n, next: s.time, at: s.time, until: s.time + n * M.stars.every + 1, by: pid }); },
  bench(s, p) { if (!Object.values(s.machines).some(m => m.kind === 'bench')) return 'You have no workbench yet'; p.bench = s.time + M.bench[plus(s, 'bench')]; },
  double(s, p, pid) { lone(s, 'double', pid); add(s, { k: 'double', x: p.x, y: p.y, face: p.face || 1, at: s.time, until: s.time + M.double.secs[plus(s, 'double')], by: pid }); },
  beam(s, p, pid, a, ev, dx, dy) { const B = M.beam, hit = new Set(); for (const t of plus(s, 'beam') ? [0, B.fan, -B.fan] : [0]) { const x = dx * Math.cos(t) - dy * Math.sin(t), y = dy * Math.cos(t) + dx * Math.sin(t); add(s, { k: 'beam', x: p.x, y: p.y, dx: x, dy: y, at: s.time, until: s.time + .35, by: pid }); for (const f of s.foes) { const u = (f.x - p.x) * x + (f.y - p.y) * y, v = Math.abs((f.y - p.y) * x - (f.x - p.x) * y); if (!S.hidden(f) && u > -.3 && u < B.long && v < B.r + (R.FOES[f.kind].size || 0) * .8) hit.add(f); } } shine(s, p, pid, [...hit], B.times, ev); },
  halo(s, p) { const up = plus(s, 'halo'); p.halo = s.time + M.halo.secs[up]; p.haloN = M.halo.n[up]; },
  flash(s, p, pid, a, ev) { const up = plus(s, 'flash'), r = M.flash.r[up], l = near(s, p, r); if (!l.length) return NONE; for (const f of l) stop(f, M.flash.secs); if (up) shine(s, p, pid, l, M.flash.times, ev); ev.push({ e: 'flash', x: p.x, y: p.y, r, pid }); },
  pillar(s, p, pid) { const f = near(s, p, 8)[0], up = plus(s, 'pillar'); if (!f) return NONE; lone(s, 'pillar', pid); add(s, { k: 'pillar', x: f.x, y: f.y, r: M.pillar.r[up], next: s.time + .4, at: s.time, until: s.time + M.pillar.secs[up], by: pid }); },
  day(s, p) { p.day = s.time + M.day.secs[plus(s, 'day')]; },
  lampstep(s, p, pid, a, ev) { const no = shut(s, p); if (no) return no; const m = Object.hasOwn(s.machines, a.to) && s.machines[a.to], q = m && LAMP(m) && beside(s, m, S.reachSet(s)); if (!q) return 'You can\u2019t step there'; for (const [id, o] of crew(s, p, plus(s, 'lampstep')).filter(([, o]) => !shut(s, o))) { o.mine = o.foe = o.line = null; o.raft = 0; o.ride = { x0: o.x, y0: o.y, x1: q[0] + .5, y1: q[1] + .5, t: 0, d: .5, kind: 'gate' }; ev.push({ e: 'ride', kind: 'gate', pid: id, x: o.x, y: o.y }); } },
  sunny(s, p, pid) { const up = plus(s, 'sunny'); lone(s, 'sunny', pid); add(s, { k: 'sunny', x: p.x, y: p.y, r: M.sunny.r[up], at: s.time, until: s.time + M.sunny.secs[up], by: pid }); },
  bright(s, p) { const up = plus(s, 'bright'); for (const [, q] of crew(s, p, up)) q.bright = s.time + M.bright[up]; },
  grasp(s, p, pid) { const l = near(s, p, 7).filter(f => !(f.plate > 0) && !R.FOES[f.kind].still).slice(0, M.grasp.n[plus(s, 'grasp')]); if (!l.length) return NONE; for (const f of l) { stop(f, M.grasp.secs); add(s, { k: 'grasp', x: f.x, y: f.y, on: f.id, next: s.time + .3, at: s.time, until: s.time + M.grasp.secs, by: pid }); } },
  swallow(s, p, pid) { const f = near(s, p, 8)[0]; if (!f) return NONE; add(s, { k: 'swallow', x: f.x, y: f.y, r: M.swallow.r[plus(s, 'swallow')], at: s.time, until: s.time + M.swallow.secs, by: pid }); },
  sip(s, p, pid, a, ev) { if (S.bossAt(s, p)) return 'Not in the middle of this fight'; const l = near(s, p, 7).filter(bare).slice(0, M.sip.n[plus(s, 'sip')]); if (!l.length) return NONE; for (const f of l) ev.push({ e: 'sipped', x: f.x, y: f.y - .4, tx: p.x, ty: p.y - .5 }); hurt(s, p, pid, l, M.sip.times, ev, 'dark'); mend(s, pid, p, l.length, ev); },
  eclipse(s, p) { if (p.eclipse > s.time) return 'The dark is already out'; p.eclipse = s.time + M.eclipse[plus(s, 'eclipse')]; p.owed = 0; },
  cloak(s, p) { p.cloak = s.time + M.cloak[plus(s, 'cloak')]; p.foe = null; },
  helper(s, p) { p.helper = s.time + M.helper[plus(s, 'helper')]; },
  door(s, p, pid, a, ev) {
    const no = shut(s, p); if (no) return no; const m = magicOf(s), l = m.doors ||= [], x = Math.floor(p.x), y = Math.floor(p.y), mine = l.filter(d => d.by === pid), by = mine.find(d => [d.a, d.b].some(q => q && Math.hypot(q[0] + .5 - p.x, q[1] + .5 - p.y) < 1.7));
    if (by) { m.doors = l.filter(d => d !== by); ev.push({ e: 'undoor', x: p.x, y: p.y, pid }); return FREE; } if (!S.tileAt(s, x, y) || !S.reachSet(s).has(key(x, y)) || !R.TILES[S.tileAt(s, x, y)]) return 'Stand on ground joined to Home first'; if (l.some(d => [d.a, d.b].some(q => q && Math.hypot(q[0] - x, q[1] - y) < 1.5))) return 'Too close to another door';
    const half = mine.find(d => !d.b); if (half) half.b = [x, y]; else { const most = M.doors[plus(s, 'door')]; if (mine.length >= most) { const old = mine.slice(0, mine.length - most + 1); m.doors = l.filter(d => !old.includes(d)); } m.doors.push({ by: pid, a: [x, y], b: null }); } p._door = 1; },
  nightfall(s, p, pid, a, ev) { const h = S.hour(s), D = R.DAY, dark = h >= D.dusk && h < D.dawn; if (S.bossAt(s, p)) return 'Not in the middle of this fight'; if (dark && !plus(s, 'nightfall')) return 'It is night already'; s.shift = ((s.shift || 0) + ((dark ? 1 : D.night) - h + (h >= D.dawn && !dark ? 1 : 0)) * D.secs) % D.secs; ev.push({ e: dark ? 'daybreak' : 'nightfall', x: p.x, y: p.y, pid }); },
  burst(s, p, pid, a, ev) { if (s.time - (p._burst ?? -9) < M.burst.rest) return 'The sun needs a moment'; if (!near(s, p, M.burst.r).length) return NONE; p._burst = s.time; flare(s, p, pid, ev); if (plus(s, 'burst')) add(s, { k: 'burst', x: p.x, y: p.y, at: s.time, until: s.time + M.burst.wait, by: pid }); },
  harvest(s, p, pid, a, ev) { const r = M.harvest[plus(s, 'harvest')], l = []; for (let y = Math.floor(p.y - r); y <= p.y + r; y++) for (let x = Math.floor(p.x - r); x <= p.x + r; x++) { const d = Math.hypot(x + .5 - p.x, y + .5 - p.y), b = s.beds[key(x, y)], n = s.nodes[key(x, y)]; if (d > r || x < 0 || x >= W) continue; if (b?.crop && b.t > .1) l.push([d, b, x, y]); else if (n?.k && n.t > .1 && !n.gen && /^(tree|tuft|bush|cactus|reed|nightbud)$/.test(n.k)) l.push([d, n, x, y]); } if (!l.length) return 'Nothing is growing close by'; l.sort((a, b) => a[0] - b[0]).forEach(([, o, x, y], i) => { o.t = .01; if (i < 40) ev.push({ e: 'bloom', x: x + .5, y: y + .5 }); }); },
  noon(s, p, pid) { lone(s, 'noon', pid); add(s, { k: 'noon', x: p.x, y: p.y, r: M.noon.r, next: s.time + .3, at: s.time, until: s.time + M.noon.secs[plus(s, 'noon')], by: pid }); },
  sunwalk(s, p) { const no = shut(s, p); if (no) return no; p.sunwalk = p.raft = s.time + M.sunwalk.secs[plus(s, 'sunwalk')]; },
  dawn(s, p) { for (const [, q] of crew(s, p, plus(s, 'dawn'))) q.dawn = s.time + M.dawn; },
  golden(s, p) { if (p.golden > s.time) return 'It is golden already'; p.golden = s.time + M.golden[plus(s, 'golden')]; },
  bubble(s, p, pid, a, ev) { const l = near(s, p, 6.5).filter(f => small(f) && bare(f) && !(f.bub > s.time)).slice(0, M.bubbles[plus(s, 'bubble')]); if (!l.length) return 'No small creature close enough'; for (const f of l) { f.st = 'rest'; f.t = M.bubble; f.bub = s.time + M.bubble; f.kx = f.ky = 0; ev.push({ e: 'bubble', x: f.x, y: f.y }); } },
  stream(s, p, pid, a, ev) { const hot = new Set((s.bag || []).slice(0, R.HOT)), on = G.wornBy(s), boxes = Object.values(s.machines).filter(m => m.box && !m.dolly), l = Object.keys(s.inv).filter(i => s.inv[i] > 0 && !hot.has(i) && !on.has(i) && (!R.SINGLE(i) || boxes.some(m => Lk.has(m, i)))).map(i => [i, Lk.home(boxes, i)]).filter(q => q[1]); if (!l.length) return 'Nothing here matches what is in your chests'; for (const [i, m] of l) { m.box[i] += s.inv[i]; s.inv[i] = 0; } S.tidy(s); ev.push({ e: 'putaway', n: l.length, chests: new Set(l.map(q => q[1].id)).size, pid }); },
  raft(s, p) { const no = shut(s, p); if (no) return no; p.raft = s.time + M.raft[plus(s, 'raft')]; },
  boulder(s, p, pid, a, ev, dx, dy) { for (const o of plus(s, 'boulder') ? [0, 1.1, -1.1] : [0]) add(s, { k: 'roll', x: p.x - dy * o, y: p.y + dx * o, dx, dy, at: s.time, until: s.time + M.roll.secs, by: pid }); },
  regrow(s, p, pid, a, ev) { const up = plus(s, 'regrow'), l = []; for (let b = -M.growNear; b <= M.growNear; b++) for (let c = -M.growNear; c <= M.growNear; c++) { const x = Math.floor(p.x) + c, y = Math.floor(p.y) + b, k = key(x, y), d = Math.hypot(b, c), bed = s.beds[k], n = s.nodes[k]; if (d > M.growNear) continue; if (bed && up) bed.wet = Math.max(bed.wet, 30); if (bed?.crop && bed.t > 0) l.push([d, bed, x, y]); else if (n?.k && n.t > 0 && !n.gen && /^(tree|tuft|bush|cactus|reed|nightbud)$/.test(n.k)) l.push([d, n, x, y]); } if (!l.length) return 'Nothing is growing close by'; for (const [, o, x, y] of l.sort((a, b) => a[0] - b[0]).slice(0, M.grow[up])) { o.t = .01; ev.push({ e: 'bloom', x: x + .5, y: y + .5 }); } },
  bridge(s, p, pid, a, ev, dx, dy) { [dx, dy] = square(dx, dy); const kinds = () => Object.keys(R.TILES).filter(k => !R.TILES[k].wild && Object.keys(R.TILES[k].cost).every(i => s.inv[i] >= R.TILES[k].cost[i])).sort((u, v) => (s.inv[Object.keys(R.TILES[v].cost)[0]] || 0) - (s.inv[Object.keys(R.TILES[u].cost)[0]] || 0)); let x = Math.floor(p.x), y = Math.floor(p.y), n = 0, left = 5, why = 'No blocks in your bag'; while (S.tileAt(s, x, y) && left-- > 0) { x += dx; y += dy; } if (S.tileAt(s, x, y)) return 'Stand nearer the edge, facing the sky';
    const max = M.bridge[plus(s, 'bridge')]; for (; n < max && !S.tileAt(s, x, y); x += dx, y += dy) { const k = kinds().find(k => !(why = S.whyNotTile(s, k, x, y))); if (!k) break; const c = R.TILES[k].cost; for (const i in c) s.inv[i] -= c[i]; if (k === 'bridge') (s.bridges ||= {})[key(x, y)] = 1; else s.tiles[key(x, y)] = k; s.stats.placed++; n++; if (R.TILES[k].grows) s.nodes[key(x, y)] = { k: null, hp: 0, t: R.SPROUT }; ev.push({ e: 'tile', x, y, kind: k }); } if (!n) return why; },
  gust(s, p, pid, a, ev) { const up = plus(s, 'gust'), r = M.gust[up], l = near(s, p, r); for (const f of l) if (small(f) && !(f.plate > 0)) { const d = far(p, f) || 1; f.kx = (f.x - p.x) / d * 12; f.ky = (f.y - p.y) / d * 12; if (f.st !== 'rest') { f.st = 'rest'; f.t = .7; } } if (s.blasts) s.blasts = s.blasts.filter(b => b.vent || far(p, b) > r + 1.5); if (up) hurt(s, p, pid, l, 1, ev, 'wind'); ev.push({ e: 'gale', x: p.x, y: p.y, r }); },
  reap(s, p, pid, a, ev) { const up = plus(s, 'reap'), l = Object.keys(s.beds).filter(k => s.beds[k].crop && s.beds[k].t <= 0).map(k => [Math.hypot(k % W + .5 - p.x, (k / W | 0) + .5 - p.y), k % W, k / W | 0]).filter(q => q[0] < M.reapNear[up]).sort((a, b) => a[0] - b[0]).slice(0, M.reap[up]); if (!l.length) return 'No ripe crops close by'; for (const [, x, y] of l) { const b = s.beds[key(x, y)]; if (b?.crop && b.t <= 0) G.reap(s, p, pid, x, y, ev); } for (const d of s.drops) if (l.some(q => Math.hypot(q[1] + .5 - d.x, q[2] + .5 - d.y) < 2.2)) { d.x = p.x; d.y = p.y; } },
  glide(s, p, pid, a, ev) { const no = shut(s, p); if (no) return no; const o = placesFor(s, p, 'glide').find(q => q.id === a.to); return o ? fly(s, p, pid, o.id, 'glide', Math.max(1.2, Math.min(6, o.d / 28)), ev) : 'Too far to glide'; },
  moonfall(s, p, pid, a, ev) { const f = near(s, p, M.fall.reach)[0]; if (!f) return 'No creature close enough'; add(s, { k: 'fall', x: f.x, y: f.y, r: M.fall.r[plus(s, 'moonfall')], at: s.time, until: s.time + M.fall.wait, by: pid }); },
  pocket(s, p) { const no = shut(s, p); if (no) return no; if (!Object.values(s.machines).some(m => m.box)) return 'You have no chests yet'; p.pocket = s.time + M.pocket; },
  step(s, p, pid, a, ev) { const no = shut(s, p); if (no) return no; const o = placesFor(s, p, 'step').find(q => q.id === a.to); if (!o) return 'You can\u2019t step there'; const from = { x: p.x, y: p.y }, why = fly(s, p, pid, o.id, 'gate', .5, ev); if (why) return why; if (plus(s, 'step')) for (const [id, q] of Object.entries(s.players)) if (q !== p && !q.ride && far(from, q) < M.friend && !shut(s, q)) fly(s, q, id, o.id, 'gate', .5, ev); },
};
Object.assign(CAST, Cr.cast);
// One spell of each element turns something plain in your bag into its material.
for (const id of Object.values(R.TURNS)) { const [from, each, to] = NODES_OF[id].turn; CAST[id] = (s, p, pid, a, ev) => { const n = Math.min(R.TURN_MOST, Math.floor((s.inv[from] || 0) / each)); if (!n) return `You need ${each} ${R.ITEMS[from].name.toLowerCase()}`; if (!S.canCarry(s, to) && s.inv[from] > n * each) return 'Your bag is full'; s.inv[from] -= n * each; G.give(s, to, n, p.x, p.y, ev, pid); ev.push({ e: 'gain', item: to, n, x: p.x, y: p.y - .6, pid }); }; }
// Which way a cast goes: the way it was aimed, or the way Wick looks.
const aim = (p, a) => { const l = Math.hypot(a.dx, a.dy); return l > .1 && Number.isFinite(l) ? [a.dx / l, a.dy / l] : [p.face || 1, 0]; };
export function act(s, p, pid, a, ev, no) {
  const m = magicOf(s), has = k => typeof k === 'string' && Object.hasOwn(NODES_OF, k);
  if (a.t === 'spell') {
    const k = a.k ?? chosen(s, p); if (!has(k) || !SPELLS[k] || !knows(s, k) || !glassOf(s)) return; if (p.ride || p.line?.fish || s.time - (p.castAt ?? -9) < M.again) return;
    if (p.loose > s.time) { no('Your shadow is loose. Your magic comes back in a moment'); return; }
    const cost = costOf(s, p, k), have = manaOf(s, p); if (have < cost) { no(cost > manaMax(s) ? `This takes ${cost} mana. A better lantern glass would hold it` : 'Not enough mana yet'); return; }
    if (showing(s, p, k)) { p.castAt = s.time; p.castEl = SPELLS[k].el; p.mana = have - cost; practise(s, SPELLS[k].el, cost, ev); show(s, pid, k, ev); return; }
    { const t = restOf(s, k); if (t > 0) { no('Ready in ' + restText(t)); return; } }
    const [dx, dy] = aim(p, a), why = CAST[k](s, p, pid, a, ev, dx, dy); if (why === FREE) { p.castAt = s.time; p.castEl = SPELLS[k].el; return; } if (why) { no(why); return; } if (SPELLS[k].cap) (m.cap ||= {})[SPELLS[k].el] = s.time + restFor(k); p.castAt = s.time; p.castEl = SPELLS[k].el; p.mana = have - cost; if (k !== 'burrow' && under(s, p)) p.burrow = s.time; if (dx) p.face = Math.sign(dx); ev.push({ e: 'spell', k, el: SPELLS[k].el, x: p.x, y: p.y, pid }); practise(s, SPELLS[k].el, cost, ev);
    if (SPELLS[k].el === 'light' && p.marks > 0) p.marks = Math.max(0, p.marks - M.clears); if (M.marks[k]) { if (p.eclipse > s.time) p.owed = (p.owed || 0) + M.marks[k]; else mark(s, p, pid, M.marks[k], ev); }
  } else if (a.t === 'choose') { if (handOf(s, p).includes(a.k)) p.spell = a.k; }
  else if (a.t === 'carry') { // at = which place; without it the first free one. Two spells trade places.
    if (!has(a.k) || !SPELLS[a.k] || !knows(s, a.k)) return; const l = wheelOf(s, p), was = l.indexOf(a.k);
    if (!a.on) { if (was >= 0) { l[was] = null; setWheel(s, p, l); } return; }
    if (Number.isInteger(a.at) && a.at >= 0 && a.at < M.carry) { if (was >= 0) l[was] = l[a.at]; l[a.at] = a.k; } else if (was < 0) { const i = l.indexOf(null); if (i < 0) { no('Your wheel is full'); return; } l[i] = a.k; }
    p.spell = a.k; setWheel(s, p, l); }
  else if (a.t === 'noextra') m.quiet = 1;
  else if (a.t === 'lode') Lode.go(s, p, pid, a.to, ev, no);
  else if (a.t === 'learn') { if (has(a.k) && canLearn(s, a.k)) learn(s, a.k, ev, pid); }
  else if (a.t === 'unlearn') { if (!Object.hasOwn(ELEMENTS, a.k) || !m.awake[a.k]) return; for (const id in ELEMENTS[a.k].tree) if (id !== ROOT[a.k] && id !== R.GIFT[a.k] && id !== R.CAPS[a.k] && id !== R.TURNS[a.k]) delete m.own[id]; for (const q of Object.values(s.players)) { setWheel(s, q, wheelOf(s, q)); if (!knows(s, 'mark')) q.mark = null; } if (!knows(s, 'door')) m.doors = []; ev.push({ e: 'unlearned', el: a.k, pid }); }
}
const TIMED = ['golden', 'dawn', 'sunwalk', 'halo', 'day', 'bright', 'cloak', 'helper', 'loose', 'sprite', 'coat', 'call', 'skin', 'haste', 'bench'];
export const ACTS = new Set(['lode', 'spell', 'choose', 'carry', 'learn', 'unlearn', 'noextra']);
// The Shadow bracelet: blows that land with a blade bring mana back, every few of them. Spells and slings never count, so magic can't feed itself.
export function drink(s, p, pid, f, ev) { const n = Wo.sips(s); if (!n || manaOf(s, p) >= manaMax(s)) return; p._blows = (p._blows || 0) + 1; if (p._blows < n) return; p._blows = 0; p.mana = manaOf(s, p) + 1; ev.push({ e: 'sipped', x: f.x, y: f.y - .4, tx: p.x, ty: p.y - .5 }); }
export function craftGlass(s, n, ev, p, pid) { magicOf(s).glass = n; for (const q of Object.values(s.players)) q.mana = manaMax(s); ev.push({ e: 'glass', n, x: p.x, y: p.y, pid }); }

// ---------- a moment of magic
export function step(s, dt, ev) {
  meet(s, ev);
  if (!glassOf(s)) { for (const el of ['fire', 'wind']) { const f = flameAt(s, el); if (f) for (const [pid, p] of Object.entries(s.players)) if (!p.ride && Math.hypot(p.x - f[0], p.y - f[1]) < M.catch + .4 && !(s.time < p._slip)) { p._slip = s.time + 8; ev.push({ e: 'slip', el, pid }); } } return; }
  crown(s, ev); Cr.stepHunt(s, ev); Cr.stepSleep(s, ev); const max = manaMax(s); stepLate(s, dt, ev); stalk(s, dt, ev); stepDoors(s, ev);
  for (const [pid, p] of Object.entries(s.players)) {
    if (p.mana == null || p.mana > max) p.mana = max; if (p.mana < max) { if ((p._sip = (p._sip || 0) + dt * (Wo.flow(s) + (S.dining(s, p, 'sip') ? R.SIPS - 1 : 0))) >= M.every) { p._sip = 0; p.mana++; } } else p._sip = 0;
    if (under(s, p)) p.cd = Math.max(p.cd || 0, .1); else if (p.burrow) { p.burrow = 0; p.safe = Math.max(p.safe || 0, .5); ev.push({ e: 'unburrow', x: p.x, y: p.y, pid }); } // nothing to strike with down there
    if (p.marks > 0) { if ((p._fade = (p._fade || 0) + dt) >= M.fade[byLamp(s, p) ? 1 : 0]) { p._fade = 0; p.marks--; } } else p._fade = 0;
    if (p.eclipse && p.eclipse <= s.time) { p.eclipse = 0; ev.push({ e: 'eclipseend', x: p.x, y: p.y, pid }); const n = p.owed || 0; p.owed = 0; mark(s, p, pid, n, ev); }
    for (const k of TIMED) if (p[k] && p[k] <= s.time) p[k] = 0;
    if (p.sprite && !p.ride && !(s.time < p._sting)) { const l = near(s, p, M.sprite.r).slice(0, M.sprite.n[plus(s, 'sprite')]); p._sting = s.time + (l.length ? M.sprite.every : .2); for (const f of l) ev.push({ e: 'sting', x: p.x, y: p.y - .9, tx: f.x, ty: f.y - .3, pid }); if (l.length) S.as(s, pid, () => hurt(s, p, pid, l, M.sprite.times, ev, 'fire')); }
    if (p.raft && p.raft <= s.time) p.raft = 0; if (p.pocket && p.pocket <= s.time) p.pocket = 0; if (p.trail && p.trail <= s.time) p.trail = 0;
    if (p.trail && !p.ride && (!p._fire || far(p, p._fire) > .7)) { p._fire = { x: p.x, y: p.y }; add(s, { k: 'burn', x: p.x, y: p.y, at: s.time, until: s.time + M.burn[plus(s, 'trail')], by: pid }); }
    if (!p.ride) for (const el of ['fire', 'wind']) { const f = flameAt(s, el); if (f && Math.hypot(p.x - f[0], p.y - f[1]) < M.catch) { ev.push({ e: 'caughtflame', el, x: f[0], y: f[1], pid }); quest(s, el, ev, pid); } }
  }
  if (!s.spells?.length) return; const burns = [];
  for (const o of s.spells) { const p = s.players[o.by]; if (!p) { o.until = 0; continue; } S.as(s, o.by, () => {
    if (o.k === 'burn') { const l = s.foes.filter(f => far(o, f) < .8 + (R.FOES[f.kind].size || 0) * .8 && !S.hidden(f) && !(f._lit > s.time)); for (const f of l) f._lit = s.time + M.burnEvery; hurt(s, p, o.by, l, M.burnHit, ev, 'fire'); }
    else if (o.k === 'ring') { const l = touching(s, p.x, p.y, o.r).filter(f => !(f._lit > s.time)); for (const f of l) f._lit = s.time + M.burnEvery; hurt(s, p, o.by, l, M.burnHit, ev, 'fire'); }
    else if (o.k === 'ball') { const [x, y] = ballAt(o, s.time); if (touching(s, x, y, .5).length) { const up = plus(s, 'ball'), r = M.ball.r[up]; o.until = 0; ev.push({ e: 'blast', x, y, r }); hurt(s, p, o.by, touching(s, x, y, r), M.ball.times, ev, 'fire'); if (up) for (const [c, d] of [[0, 0], [1, .3], [-.8, .7], [-.2, -1]]) burns.push({ k: 'burn', x: x + c, y: y + d, at: s.time, until: s.time + M.burn[0], by: o.by }); } }
    else if (o.k === 'drop' && o.until <= s.time) { ev.push({ e: 'blast', x: o.x, y: o.y, r: o.r }); hurt(s, p, o.by, touching(s, o.x, o.y, o.r), M.rain.times, ev, 'fire'); }
    else if (o.k === 'camp' && o.next <= s.time) { o.next += o.every; for (const [id, q] of Object.entries(s.players)) if (far(o, q) < M.camp.r && !q.ride && !S.bossAt(s, q) && S.as(s, id, () => q.hp < S.heartsOf(s, q))) { q.hp++; ev.push({ e: 'heal', pid: id }); } }
    else if (o.k === 'roll') { const [x, y] = rollAt(o, s.time); o._hit ||= []; const l = s.foes.filter(f => !o._hit.includes(f.id) && !S.hidden(f) && Math.hypot(f.x - x, f.y - y) < M.roll.r + (R.FOES[f.kind].size || 0) * .8); if (l.length) { o._hit.push(...l.map(f => f.id)); hurt(s, p, o.by, l, 1.5, ev, 'earth'); for (const f of l) stun(f, M.roll.stun); } }
    else if (o.k === 'wave' || o.k === 'blade' || o.k === 'arc') { const [x, y, back] = flyAt(o, s.time), B = M[o.k], r = o.r || B.r; if (back && !o._back) { o._back = 1; o._hit = []; } o._hit ||= []; const l = s.foes.filter(f => !o._hit.includes(f.id) && !S.hidden(f) && (o.k === 'wave' ? Math.abs((f.x - x) * o.dx + (f.y - y) * o.dy) < .8 && Math.abs((f.y - y) * o.dx - (f.x - x) * o.dy) < r + (R.FOES[f.kind].size || 0) * .8 : Math.hypot(f.x - x, f.y - y) < r + (R.FOES[f.kind].size || 0) * .8)); if (l.length) { o._hit.push(...l.map(f => f.id)); hurt(s, p, o.by, l, B.times, ev, SPELLS[o.k].el); if (o.k === 'wave') for (const f of l) if (small(f) && !(f.plate > 0)) { stun(f, .6); f.kx = o.dx * B.push; f.ky = o.dy * B.push; } } }
    else if (o.k === 'pillar') { if (o.next <= s.time) { o.next += M.pillar.every; shine(s, p, o.by, touching(s, o.x, o.y, o.r), M.pillar.times, ev); } }
    else if (o.k === 'noon') { o.x = p.x; o.y = p.y; if (o.next <= s.time) { o.next += M.noon.every; if (!p.ride) hurt(s, p, o.by, touching(s, p.x, p.y, o.r), M.noon.times, ev, 'sun'); } }
    else if (o.k === 'burst' && o.until <= s.time) { if (!p.ride) flare(s, p, o.by, ev); }
    else if (o.k === 'sunny') { for (let y = Math.floor(o.y - o.r); y <= o.y + o.r; y++) for (let x = Math.floor(o.x - o.r); x <= o.x + o.r; x++) { if (Math.hypot(x + .5 - o.x, y + .5 - o.y) > o.r) continue; const k = key(x, y), b = s.beds[k], n = s.nodes[k]; if (b?.crop && b.t > .1) b.t = Math.max(.05, b.t - dt * (b.wet > 0 ? 3 : 1)); if (n?.k && n.t > .1 && !n.gen && /^(tree|tuft|bush|cactus|reed|nightbud)$/.test(n.k)) n.t = Math.max(.05, n.t - dt); } }
    else if (o.k === 'grasp') { const f = s.foes.find(f => f.id === o.on); if (!f) { o.until = 0; return; } o.x = f.x; o.y = f.y; stop(f, Math.min(.3, o.until - s.time)); if (o.next <= s.time) { o.next += M.grasp.every; hurt(s, p, o.by, [f], M.grasp.times, ev, 'dark'); } }
    else if (o.k === 'swallow') { const l = touching(s, o.x, o.y, o.r); for (const f of l) if (small(f) && bare(f)) { const d = far(o, f), v = Math.min(M.swallow.pull, d * 5) / (d || 1); f.kx = (o.x - f.x) * v; f.ky = (o.y - f.y) * v; } if (o.until <= s.time) { ev.push({ e: 'gulp', x: o.x, y: o.y, r: o.r }); hurt(s, p, o.by, l, M.swallow.times, ev, 'dark'); } }
    else if (o.k === 'whirl') { const l = touching(s, o.x, o.y, o.r); for (const f of l) if (small(f) && bare(f)) { const d = far(o, f), v = Math.min(M.whirl.pull, d * 4) / (d || 1); f.kx = (o.x - f.x) * v; f.ky = (o.y - f.y) * v; } if (o.next <= s.time) { o.next += M.whirl.every; hurt(s, p, o.by, l, M.whirl.times, ev, 'water'); } }
    else if (o.k === 'thorns') { const l = touching(s, o.x, o.y, o.r); for (const f of l) if (small(f)) f.chill = Math.max(f.chill || 0, .3); if (o.next <= s.time) { o.next += M.thorns.every; hurt(s, p, o.by, l, M.thorns.times, ev, 'earth'); } }
    else if (o.k === 'twister') { const T = M.twister, f = near(s, o, 9)[0]; if (f && far(o, f) > .3) { const d = far(o, f); o.dx = (f.x - o.x) / d; o.dy = (f.y - o.y) / d; } if (!f || far(o, f) > .3) { o.x += o.dx * T.speed * dt * (f ? 1 : .4); o.y += o.dy * T.speed * dt * (f ? 1 : .4); } if (o.next <= s.time) { o.next += T.every; const l = touching(s, o.x, o.y, T.r); hurt(s, p, o.by, l, T.times, ev, 'wind'); l.forEach((f, i) => { if (small(f) && !(f.plate > 0)) { const a = s.time * 5 + i * 2; f.kx = Math.cos(a) * 7; f.ky = Math.sin(a) * 7; } }); } }
    else if (o.k === 'stars' && o.next <= s.time && o.left > 0) { o.next += M.stars.every; o.left--; const f = near(s, p, M.stars.reach + 2)[0]; if (f) burns.push({ k: 'star', x: f.x, y: f.y, r: M.stars.r, at: s.time, until: s.time + M.stars.wait, by: o.by }); }
    else if (o.k === 'star' && o.until <= s.time) { ev.push({ e: 'starhit', x: o.x, y: o.y }); hurt(s, p, o.by, touching(s, o.x, o.y, o.r), M.stars.times, ev, 'moon'); }
    else if (o.k === 'double' && o.until <= s.time) ev.push({ e: 'doublegone', x: o.x, y: o.y, pid: o.by });
    else if (o.k === 'fall' && o.until <= s.time) { const l = s.foes.filter(f => !S.hidden(f) && far(o, f) < o.r + (R.FOES[f.kind].size || 0) * .8); ev.push({ e: 'moonfall', x: o.x, y: o.y, r: o.r }); hurt(s, p, o.by, l, M.fall.times, ev, 'moon'); if (plus(s, 'moonfall')) for (const f of l) stun(f, M.fall.stun); }
  }); }
  s.spells = s.spells.filter(o => o.until > s.time).concat(burns);
}
export const ballAt = (o, now) => { const d = (now - o.at) * M.ball.speed; return [o.x + o.dx * d, o.y + o.dy * d]; };
// Where a wave, a wind blade or a crescent is now. A crescent turns round halfway, and then the third value is true.
export const flyAt = (o, now) => { const t = now - o.at, d = o.k === 'arc' ? Math.sin(Math.min(1, t / M.arc.secs) * Math.PI) * M.arc.far : t * M[o.k].speed; return [o.x + o.dx * d, o.y + o.dy * d, o.k === 'arc' && t > M.arc.secs / 2]; };
export const rollAt = (o, now) => { const d = (now - o.at) * M.roll.speed; return [o.x + o.dx * d, o.y + o.dy * d]; };

// ---------- saving
// Fireball used to cost a point, and Flame trail came first. A world from then keeps its spells and the points it had left, and gets Fireball.
export function ballFirst(o) { const q = o.magic; if (!q?.awake?.fire || q.own?.ball) return; q.own = { ...q.own, ball: 1, trail: 1 }; q.free = { ...q.free, fire: (+q.free?.fire || 0) + 1 }; for (const p of Object.values(o.players || {})) if (Array.isArray(p?.hand)) { const i = p.hand.findIndex(k => !k); if (i >= 0) p.hand[i] = 'ball'; else if (p.hand.length < M.carry) p.hand.push('ball'); } }
export function restore(s, o) {
  const q = o.magic; if (q && typeof q === 'object') { const m = magicOf(s), n = (v, b) => Number.isFinite(+v) ? Math.max(0, Math.min(b, Math.floor(+v))) : 0; m.glass = n(q.glass, GLASSES.length - 1); for (const el in ELEMENTS) if (q.met?.[el] && (el !== 'moon' || o.found?.frost)) (m.met ||= {})[el] = 1; if (q.quiet) m.quiet = 1; if (!q.awake?.sun && q.shown > 0) { m.shown = n(q.shown, (1 << OTHERS.length) - 1); } if (q.awake?.dark && Array.isArray(q.doors)) { const ok = a => Array.isArray(a) && a.length === 2 && a.every(Number.isInteger) && !!S.tileAt(s, ...a), l = q.doors.filter(d => ok(d?.a) && /^[a-z][a-z0-9_]{0,15}$/.test(d.by)).slice(-20); if (l.length) m.doors = l.map(d => ({ by: d.by, a: d.a.slice(), b: ok(d.b) ? d.b.slice() : null })); } if (!q.awake?.dark && q.ring > 0) m.ring = n(q.ring, (1 << M.six.length) - 1);
    for (const el in ELEMENTS) if (q.awake?.[el] && q.xp?.[el] > 0) (m.xp ||= {})[el] = n(q.xp[el], MOST_XP);
    for (const el in ELEMENTS) if (q.awake?.[el]) m.free[el] = M.casts; // what was learned stays, whatever taught it
    for (const el in R.CAPS) if (q.awake?.[el] && q.cap?.[el] > s.time) (m.cap ||= {})[el] = Math.min(s.time + restFor(R.CAPS[el]), +q.cap[el]);
    for (const el in ELEMENTS) { if (q.awake?.[el]) { m.awake[el] = 1; m.own[ROOT[el]] = m.own[R.GIFT[el]] = 1; if (R.CAPS[el] && q.own?.[R.CAPS[el]]) m.own[R.CAPS[el]] = 1; if (R.TURNS[el] && q.own?.[R.TURNS[el]]) m.own[R.TURNS[el]] = 1; /* kept, also by whoever had it while it came sooner */ let more = true; while (more) { more = false; for (const id in ELEMENTS[el].tree) if (q.own?.[id] && !NODES_OF[id].cap && canLearn(s, id)) { m.own[id] = 1; more = true; } } } else if (el !== 'dark' && el !== 'sun' && q.quest?.[el] > 0) m.quest[el] = n(q.quest[el], ELEMENTS[el].quest.n - 1); } for (const el in m.free) { m.free[el] = Math.max(n(q.free?.[el], M.casts), spent(s, el) - earned(s, el)); if (!m.free[el]) delete m.free[el]; } Cr.restore(s, q); }
}
export function restorePlayer(s, p, q) { if (!glassOf(s)) return; p.mana = Math.min(manaMax(s), Math.max(0, Math.floor(+q.mana) || 0)); if (Array.isArray(q.hand)) setWheel(s, p, q.hand.slice(0, M.carry).map((k, i) => typeof k === 'string' && Object.hasOwn(SPELLS, k) && knows(s, k) && q.hand.indexOf(k) === i ? k : null)); if (p.hand?.includes(q.spell)) p.spell = q.spell; if (knows(s, 'soar') && q.soar > s.time) p.soar = Math.min(+q.soar, s.time + M.soar.secs); if (knows(s, 'mark') && q.mark && S.tileAt(s, Math.floor(q.mark.x), Math.floor(q.mark.y))) p.mark = { x: Math.floor(q.mark.x) + .5, y: Math.floor(q.mark.y) + .5 }; }
export function welcome(s, p) { p.hand ||= Object.keys(SPELLS).filter(k => knows(s, k)).slice(0, M.carry); p.spell ||= handOf(s, p)[0] || null; } // a friend who joins later
