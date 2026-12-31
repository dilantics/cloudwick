// How magic works. The world keeps s.magic (the lantern glass, the elements found, what has been counted and learned), shared by everyone in it.
// Each player keeps mana, up to six spells to hand and the one that is chosen. What a spell leaves in the world is in s.spells, for a few seconds.
// Everything comes in through act(): spell, choose, carry, learn, unlearn. Nothing in the game ever needs a spell.
import * as R from './rules.js'; import * as S from './sim.js';
const { ELEMENTS, NODES_OF, SPELLS, ROOT, GLASSES, MAGIC: M, W, H } = R, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => y * W + x, far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
let G = {}; export const wire = o => { G = o; }; // the few private pieces of sim.js that spells use
export const blank = () => ({ glass: 0, awake: {}, quest: {}, count: {}, own: {}, xp: {} });
export const magicOf = s => s.magic ||= blank();
export const glassOf = s => GLASSES[s.magic?.glass | 0] || null;
export const manaMax = s => glassOf(s)?.mana || 0;
export const manaOf = (s, p) => Math.min(manaMax(s), p?.mana ?? manaMax(s));
export const knows = (s, id) => !!s.magic?.own[id];
const plus = (s, id) => knows(s, id + '2') ? 1 : 0;
export const manaFor = (s, id) => plus(s, id) ? NODES_OF[id + '2'].cost ?? SPELLS[id].mana : SPELLS[id].mana;
export const handOf = (s, p) => (p?.hand || []).filter(id => knows(s, id));
export const chosen = (s, p) => { const l = handOf(s, p); return glassOf(s) && (l.includes(p.spell) ? p.spell : l[0]) || null; };
export const tintOf = (s, p) => { const c = chosen(s, p); return c ? SPELLS[c].el : ''; }; // the colour of Wick's flame

// ---------- mastery points. Milestones are read from the world itself, so an older world has already earned them.
const met = { shrine: (s, id) => S.blessed(s, id), boss: (s, id) => !!s.beaten[id], help: (s, id) => S.helped(s, id), mine: (s, id) => S.mineOf(s, id).done >= R.FLOORS };
// Every goal of an element, with how many points it has given and can give.
export const goalsOf = (s, el) => ELEMENTS[el].goals.map(([text, kind, id, steps]) => { if (kind !== 'n') { const got = met[kind](s, id) ? 1 : 0; return { text, got, of: 1 }; } const n = s.magic?.count[id] || 0, got = steps.filter(v => n >= v).length; return { text, got, of: steps.length, n, next: steps[got] }; });
// Casting teaches too: xp fills a bar, and each time it is full the element gains a level. from = where this bar began, need = how long it is.
export function castBar(s, el) { let n = 0, xp = s.magic?.xp?.[el] || 0; while (n < M.casts && xp >= M.need(n + 1)) xp -= M.need(++n); return { level: n, xp: n < M.casts ? xp : 0, need: n < M.casts ? M.need(n + 1) : 0 }; }
export const MOST_XP = Array.from({ length: M.casts }, (_, i) => M.need(i + 1)).reduce((a, b) => a + b, 0);
export const earned = (s, el) => goalsOf(s, el).reduce((a, g) => a + g.got, 0) + castBar(s, el).level;
export const levelOf = (s, el) => s.magic?.awake[el] ? 1 + earned(s, el) : 0;
export const power = (s, el) => 1 + M.perLevel * Math.max(0, levelOf(s, el) - 1); // every level makes that element hurt a little more
export const full = (s, el) => Object.keys(ELEMENTS[el].tree).every(id => knows(s, id));
// A cast teaches by the mana it took: most to its own element, a little to every other one that is awake.
function practise(s, el, mana, ev) { if (!mana) return; const m = magicOf(s), X = m.xp ||= {}; for (const k of Object.keys(ELEMENTS)) if (m.awake[k]) { const was = levelOf(s, k); X[k] = Math.min(MOST_XP, (X[k] || 0) + mana * (k === el ? M.learnOwn : M.learnAll)); if (levelOf(s, k) > was) leveled(s, k, ev); } }
const leveled = (s, el, ev) => ev.push({ e: 'mastery', el, level: levelOf(s, el), n: full(s, el) ? 0 : spare(s, el) });
export const spent = (s, el) => Object.keys(ELEMENTS[el].tree).reduce((a, id) => a + (knows(s, id) ? NODES_OF[id].pts : 0), 0);
export const spare = (s, el) => Math.max(0, earned(s, el) - spent(s, el));
export const canLearn = (s, id) => { const n = NODES_OF[id]; return !!s.magic?.awake[n.el] && !knows(s, id) && (!n.after || knows(s, n.after)) && spare(s, n.el) >= n.pts; };
function learn(s, id, ev, pid) { magicOf(s).own[id] = 1; if (SPELLS[id]) for (const p of Object.values(s.players)) { const l = p.hand ||= []; if (!l.includes(id) && handOf(s, p).length < M.carry) l.push(id); p.spell ||= id; } ev.push({ e: 'learned', id, pid }); }

// ---------- counting. Points and quests listen to what already happens in the game.
function count(s, what, ev, n = 1) { const C = magicOf(s).count, els = Object.keys(ELEMENTS).filter(el => ELEMENTS[el].goals.some(g => g[2] === what && g[1] === 'n')), was = els.map(el => earned(s, el)); C[what] = (C[what] || 0) + n; els.forEach((el, i) => { if (earned(s, el) > was[i] && s.magic.awake[el]) leveled(s, el, ev); }); }
export const beat = (s, what) => { const k = what.startsWith('beat:') && what.slice(5); if (k && R.COUNTED.includes(k)) { (s._beat ||= []).push(k); } }; // creatures, by the name they go by
export function heed(s, ev, from) {
  const at = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)), end = ev.length;
  for (let i = from; i < end; i++) { const e = ev[i];
    if (e.e === 'smelt') { if (R.METALS[e.item] || e.item === 'steel') count(s, 'smelt', ev); }
    else if (e.e === 'harvest') count(s, 'harvest', ev); else if (e.e === 'arrive' && e.kind === 'leap') ev.push({ e: 'leapt', x: e.x, y: e.y, pid: e.pid }); else if (e.e === 'arrive' && /^(post|dock|gate)$/.test(e.kind)) count(s, 'trip', ev);
    else if (e.e === 'caught' && e.fish && e.item !== 'crab') { count(s, 'fish', ev); if (/^reef/.test(e.fish)) quest(s, 'water', ev, e.pid); }
    else if (e.e === 'broke') { if (R.NODES[e.kind].vein) count(s, 'vein', ev); else if (e.kind === 'nightbud') count(s, 'nightbud', ev); else if (e.kind === 'clay' && at(e.x, e.y) === 'marsh') quest(s, 'earth', ev); } }
  for (const k of s._beat || []) { count(s, k, ev); if (k === 'nshade' && S.night(s) > .5) quest(s, 'moon', ev); } s._beat = null;
}

// ---------- the wild flames. Each one is loose on its island until its quest is done, and only a lantern with glass can hold it.
export const questOpen = (s, el) => !!s.found[ELEMENTS[el].isle] && !s.magic?.awake[el];
function quest(s, el, ev, pid) {
  if (!questOpen(s, el) || !glassOf(s)) return; const m = magicOf(s), Q = ELEMENTS[el].quest, n = m.quest[el] = (m.quest[el] || 0) + 1; if (n < Q.n) { ev.push({ e: 'flamequest', el, n, of: Q.n, pid }); return; }
  delete m.quest[el]; m.awake[el] = 1; for (const p of Object.values(s.players)) p.mana = manaMax(s); const [x, y] = flameAt(s, el, true) || [0, 0]; learn(s, ROOT[el], ev, pid); ev.push({ e: 'awake', el, x, y, pid });
}
const spots = {}; // where a flame can stand: open ground on its island, each spot well away from the one before
function spotsOf(el) {
  if (spots[el]) return spots[el]; const I = R.ISLANDS[ELEMENTS[el].isle], busy = [...Object.values(S.SPOTS), ...Object.values(S.SHRINE_AT), ...Object.values(S.HATCH), ...Object.values(S.SECRET_AT)], l = [];
  for (let y = I.cy - 12; y <= I.cy + 12; y++) for (let x = I.cx - 14; x <= I.cx + 14; x++) if (S.isleAt(x, y) === ELEMENTS[el].isle && !S.MAP.nodes[key(x, y)] && D4.every(([a, b]) => S.tileAt({ tiles: {} }, x + a, y + b)) && !busy.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.8)) l.push([x + .5, y + .5]);
  const o = []; let c = l[0]; for (let i = 0; i < 12 && l.length > 1; i++) { const next = l.map(q => [Math.hypot(q[0] - c[0], q[1] - c[1]) + ((q[0] * 7 + q[1] * 13 + i * 5) % 3), q]).filter(q => !o.includes(q[1])).sort((a, b) => b[0] - a[0]); c = next[0][1]; o.push(c); } return spots[el] = o;
}
// Where a flame is now, worked out from the clock and how far its quest has got, so nothing about it is sent or saved. Null when it can't be seen.
export function flameAt(s, el, any) {
  if (!any && !questOpen(s, el)) return null; const l = spotsOf(el), n = s.magic?.quest[el] || 0, I = R.ISLANDS[ELEMENTS[el].isle];
  if (el === 'fire') return l[n % l.length]; if (el === 'wind') return l[(n + Math.floor(s.time / M.hops)) % l.length];
  if (el === 'moon') return any || S.night(s) > .5 ? l[2] : null; if (el === 'earth') return n || any ? l[1] : null;
  const a = s.time * .25, r = 1.9 - n * .15; return [I.cx + .5 + Math.cos(a) * I.rx * r, I.cy + .5 + Math.sin(a) * I.ry * r]; // out over the water
}
export const flames = s => Object.keys(ELEMENTS).map(el => ({ el, at: flameAt(s, el) })).filter(f => f.at);

// ---------- travel by spell
const mainIsle = id => { const I = R.ISLANDS[id]; return !!I && !I.floor && !I.boss && I.kind !== 'gloom'; };
const free = (s, x, y) => S.tileAt(s, x, y) && !Object.values(s.machines).some(m => m.x === x && m.y === y && !R.MACHINES[m.kind].flat) && !(s.nodes[key(x, y)]?.k && s.nodes[key(x, y)].t <= 0) && !S.isBeacon(x, y);
const landing = (s, id, reach = S.reachSet(s)) => { const I = R.ISLANDS[id]; let b = null, d = 99; for (let y = I.cy - 8; y <= I.cy + 8; y++) for (let x = I.cx - 10; x <= I.cx + 10; x++) { const q = Math.hypot(x - I.cx, y - I.cy); if (q < d && S.isleAt(x, y) === id && reach.has(key(x, y)) && free(s, x, y)) { d = q; b = [x, y]; } } return b; };
export const placesFor = (s, p, k) => { const here = S.isleAt(Math.floor(p.x), Math.floor(p.y)), reach = S.reachSet(s); return Object.keys(R.ISLANDS).filter(id => mainIsle(id) && s.found[id] && id !== here).map(id => ({ id, name: R.ISLANDS[id].name, d: Math.hypot(R.ISLANDS[id].cx - p.x, R.ISLANDS[id].cy - p.y) })).filter(o => (k !== 'glide' || plus(s, 'glide') || o.d <= M.glide) && landing(s, o.id, reach)).sort((a, b) => a.d - b.d); };
// Standing on a raft of cloud: open sky holds Wick, as far as the beacon's light.
export const afloat = (s, p, x, y) => p?.raft > s.time && x > 0 && y > 2 && x < W - 1 && y < 272 && (S.lit(s, x, y) || !!S.tileAt(s, x, y));
export const raftPace = (s, p) => (p.raft > s.time && !S.tileAt(s, Math.floor(p.x), Math.floor(p.y)) ? M.raftSpeed[plus(s, 'raft')] : 1) * (p.haste > s.time ? M.haste.speed : 1) * (under(s, p) ? M.burrow.speed : 1);
// What sim.js asks: is Wick under the ground, warm, at a moonlit bench? Does stone skin soften this hit? Which Wick does a small creature see?
export const under = (s, p) => p?.burrow > s.time, warm = (s, p) => p?.coat > s.time, benched = (s, p) => p?.bench > s.time;
export function soften(s, p, pid, n, ev) { if (n <= 0 || !(p.skin > s.time)) return n; if (--p.skinN <= 0) p.skin = 0; ev.push({ e: 'skinhit', x: p.x, y: p.y, left: Math.max(0, p.skinN), pid }); return n - 1; }
export function seen(s, f, ps) { const o = s.spells?.length && small(f) && s.spells.find(o => o.k === 'double' && far(o, f) < M.double.r && S.isleAt(Math.floor(o.x), Math.floor(o.y)) === f.isle); return o ? [[o.by, { x: o.x, y: o.y, safe: 9, hp: 9 }]] : ps; }
export const pocketOpen = (s, p) => p?.pocket > s.time;

// ---------- casting. Each returns a reason when it can't be done, and then costs nothing.
const small = f => { const F = R.FOES[f.kind]; return !F.big && !F.boss && !F.still; }, bare = f => !S.hidden(f) && !(f.plate > 0);
const near = (s, p, r) => s.foes.filter(f => !S.hidden(f) && far(p, f) < r).sort((a, b) => far(p, a) - far(p, b));
const hurt = (s, p, pid, l, times, ev, el) => { const g = glassOf(s); if (g && l.length) G.cut(s, p, pid, l, ev, false, M.boss, { tier: g.tier, dmg: g.dmg * times * power(s, el), pet: true }); };
const touching = (s, x, y, r) => s.foes.filter(f => !S.hidden(f) && Math.hypot(f.x - x, f.y - y) < r + (R.FOES[f.kind].size || 0) * .8);
const stun = (f, t) => { if (small(f) && !(f.plate > 0)) { f.st = 'rest'; f.t = Math.max(t, f.st === 'rest' ? f.t : 0); } };
const add = (s, o) => { (s.spells ||= []).push(o); if (s.spells.length > 60) s.spells.shift(); };
const square = (dx, dy) => Math.abs(dx) >= Math.abs(dy) ? [Math.sign(dx) || 1, 0] : [0, Math.sign(dy)];
const shut = (s, p) => S.floorOf(p) ? 'Not down in a mine' : S.bossAt(s, p) ? 'Not in the middle of this fight' : null;
const fly = (s, p, pid, id, kind, d, ev) => { const q = landing(s, id); if (!q) return 'There is no safe ground to land on there'; p.mine = p.foe = p.line = null; p.raft = 0; p.ride = { x0: p.x, y0: p.y, x1: q[0] + .5, y1: q[1] + .5, t: 0, d, kind }; ev.push({ e: 'ride', kind, pid, x: p.x, y: p.y }); return null; };
export const ORE_BARS = Object.keys(R.METALS).filter(k => R.RECIPES[k] && !R.RECIPES[k].at && R.RECIPES[k].in[R.METALS[k].ore]);
const lone = (s, k, pid) => { s.spells = (s.spells || []).filter(o => o.k !== k || o.by !== pid); }; // one of these at a time for each player
const crew = (s, p, on, r = M.friend) => Object.entries(s.players).filter(([, q]) => q === p || (on && !q.ride && far(p, q) < r)); // Wick, and friends close by when the spell reaches them
const mend = (s, id, q, n, ev) => { for (let i = 0; i < n && S.as(s, id, () => q.hp < S.heartsOf(s, q)); i++) { q.hp++; ev.push({ e: 'heal', pid: id }); } };
const NONE = 'No creature close enough', ROCKS = k => k === 'rock' || k === 'coral' || (!!R.NODES[k]?.vein && k !== 'leafore');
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
  smelt(s, p, pid, a, ev) { let left = M.smelt[plus(s, 'smelt')], why = 'No ore in your bag'; const got = {}; for (const k of [...ORE_BARS].reverse()) { const r = R.RECIPES[k]; if (!(s.inv[R.METALS[k].ore] >= r.in[R.METALS[k].ore]) || !S.unlocked(s, r)) continue; while (left > 0) { if (!Object.keys(r.in).every(i => s.inv[i] >= r.in[i])) { if (!got[k]) why = s.inv.coal ? 'Not enough ore' : 'Not enough coal'; break; } for (const i in r.in) s.inv[i] -= r.in[i]; got[k] = (got[k] || 0) + 1; left--; } }
    if (!Object.keys(got).length) return why; for (const k in got) { G.give(s, k, got[k], p.x, p.y, ev, pid); ev.push({ e: 'gain', item: k, n: got[k], x: p.x, y: p.y - .6, pid }); count(s, 'smelt', ev, got[k]); } },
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
  bubble(s, p, pid, a, ev) { const l = near(s, p, 6.5).filter(f => small(f) && bare(f) && !(f.bub > s.time)).slice(0, M.bubbles[plus(s, 'bubble')]); if (!l.length) return 'No small creature close enough'; for (const f of l) { f.st = 'rest'; f.t = M.bubble; f.bub = s.time + M.bubble; f.kx = f.ky = 0; ev.push({ e: 'bubble', x: f.x, y: f.y }); } },
  stream(s, p, pid, a, ev) { const hot = new Set((s.bag || []).slice(0, R.HOT)), on = G.wornBy(s), boxes = Object.values(s.machines).filter(m => m.box), l = Object.keys(s.inv).filter(i => s.inv[i] > 0 && !hot.has(i) && !on.has(i) && !R.SINGLE(i)).map(i => [i, boxes.find(m => m.box[i] > 0)]).filter(q => q[1]); if (!l.length) return 'Nothing here matches what is in your chests'; for (const [i, m] of l) { m.box[i] += s.inv[i]; s.inv[i] = 0; } S.tidy(s); ev.push({ e: 'putaway', n: l.length, chests: new Set(l.map(q => q[1].id)).size, pid }); },
  raft(s, p) { const no = shut(s, p); if (no) return no; p.raft = s.time + M.raft[plus(s, 'raft')]; },
  boulder(s, p, pid, a, ev, dx, dy) { for (const o of plus(s, 'boulder') ? [0, 1.1, -1.1] : [0]) add(s, { k: 'roll', x: p.x - dy * o, y: p.y + dx * o, dx, dy, at: s.time, until: s.time + M.roll.secs, by: pid }); },
  regrow(s, p, pid, a, ev) { const up = plus(s, 'regrow'), l = []; for (let b = -M.growNear; b <= M.growNear; b++) for (let c = -M.growNear; c <= M.growNear; c++) { const x = Math.floor(p.x) + c, y = Math.floor(p.y) + b, k = key(x, y), d = Math.hypot(b, c), bed = s.beds[k], n = s.nodes[k]; if (d > M.growNear) continue; if (bed && up) bed.wet = Math.max(bed.wet, 30); if (bed?.crop && bed.t > 0) l.push([d, bed, x, y]); else if (n?.k && n.t > 0 && !n.gen && /^(tree|tuft|bush|cactus|reed|nightbud)$/.test(n.k)) l.push([d, n, x, y]); } if (!l.length) return 'Nothing is growing close by'; for (const [, o, x, y] of l.sort((a, b) => a[0] - b[0]).slice(0, M.grow[up])) { o.t = .01; ev.push({ e: 'bloom', x: x + .5, y: y + .5 }); } },
  bridge(s, p, pid, a, ev, dx, dy) { [dx, dy] = square(dx, dy); const kinds = () => Object.keys(R.TILES).filter(k => !R.TILES[k].wild && Object.keys(R.TILES[k].cost).every(i => s.inv[i] >= R.TILES[k].cost[i])).sort((u, v) => (s.inv[Object.keys(R.TILES[v].cost)[0]] || 0) - (s.inv[Object.keys(R.TILES[u].cost)[0]] || 0)); let x = Math.floor(p.x), y = Math.floor(p.y), n = 0, left = 5, why = 'No blocks in your bag'; while (S.tileAt(s, x, y) && left-- > 0) { x += dx; y += dy; } if (S.tileAt(s, x, y)) return 'Stand nearer the edge, facing the sky';
    const max = M.bridge[plus(s, 'bridge')]; for (; n < max && !S.tileAt(s, x, y); x += dx, y += dy) { const k = kinds().find(k => !(why = S.whyNotTile(s, k, x, y))); if (!k) break; const c = R.TILES[k].cost; for (const i in c) s.inv[i] -= c[i]; s.tiles[key(x, y)] = k; s.stats.placed++; n++; if (R.TILES[k].grows) s.nodes[key(x, y)] = { k: null, hp: 0, t: R.SPROUT }; ev.push({ e: 'tile', x, y, kind: k }); } if (!n) return why; },
  gust(s, p, pid, a, ev) { const up = plus(s, 'gust'), r = M.gust[up], l = near(s, p, r); for (const f of l) if (small(f) && !(f.plate > 0)) { const d = far(p, f) || 1; f.kx = (f.x - p.x) / d * 12; f.ky = (f.y - p.y) / d * 12; if (f.st !== 'rest') { f.st = 'rest'; f.t = .7; } } if (s.blasts) s.blasts = s.blasts.filter(b => b.vent || far(p, b) > r + 1.5); if (up) hurt(s, p, pid, l, 1, ev, 'wind'); ev.push({ e: 'gale', x: p.x, y: p.y, r }); },
  reap(s, p, pid, a, ev) { const up = plus(s, 'reap'), l = Object.keys(s.beds).filter(k => s.beds[k].crop && s.beds[k].t <= 0).map(k => [Math.hypot(k % W + .5 - p.x, (k / W | 0) + .5 - p.y), k % W, k / W | 0]).filter(q => q[0] < M.reapNear[up]).sort((a, b) => a[0] - b[0]).slice(0, M.reap[up]); if (!l.length) return 'No ripe crops close by'; for (const [, x, y] of l) { const b = s.beds[key(x, y)]; if (b?.crop && b.t <= 0) G.reap(s, p, pid, x, y, ev); } for (const d of s.drops) if (l.some(q => Math.hypot(q[1] + .5 - d.x, q[2] + .5 - d.y) < 2.2)) { d.x = p.x; d.y = p.y; } },
  glide(s, p, pid, a, ev) { const no = shut(s, p); if (no) return no; const o = placesFor(s, p, 'glide').find(q => q.id === a.to); return o ? fly(s, p, pid, o.id, 'glide', Math.max(1.2, Math.min(6, o.d / 28)), ev) : 'Too far to glide'; },
  moonfall(s, p, pid, a, ev) { const f = near(s, p, M.fall.reach)[0]; if (!f) return 'No creature close enough'; add(s, { k: 'fall', x: f.x, y: f.y, r: M.fall.r[plus(s, 'moonfall')], at: s.time, until: s.time + M.fall.wait, by: pid }); },
  pocket(s, p) { const no = shut(s, p); if (no) return no; if (!Object.values(s.machines).some(m => m.box)) return 'You have no chests yet'; p.pocket = s.time + M.pocket; },
  step(s, p, pid, a, ev) { const no = shut(s, p); if (no) return no; const o = placesFor(s, p, 'step').find(q => q.id === a.to); if (!o) return 'You can\u2019t step there'; const from = { x: p.x, y: p.y }, why = fly(s, p, pid, o.id, 'gate', .5, ev); if (why) return why; if (plus(s, 'step')) for (const [id, q] of Object.entries(s.players)) if (q !== p && !q.ride && far(from, q) < M.friend && !shut(s, q)) fly(s, q, id, o.id, 'gate', .5, ev); },
};
// Which way a cast goes: the way it was aimed, or the way Wick looks.
const aim = (p, a) => { const l = Math.hypot(a.dx, a.dy); return l > .1 && Number.isFinite(l) ? [a.dx / l, a.dy / l] : [p.face || 1, 0]; };
export function act(s, p, pid, a, ev, no) {
  const m = magicOf(s), has = k => typeof k === 'string' && Object.hasOwn(NODES_OF, k);
  if (a.t === 'spell') {
    const k = a.k ?? chosen(s, p); if (!has(k) || !SPELLS[k] || !knows(s, k) || !glassOf(s)) return; if (p.ride || p.line?.fish || s.time - (p.castAt ?? -9) < M.again) return;
    const cost = manaFor(s, k), have = manaOf(s, p); if (have < cost) { no(cost > manaMax(s) ? `This takes ${cost} mana. A better lantern glass would hold it` : 'Not enough mana yet'); return; }
    const [dx, dy] = aim(p, a), why = CAST[k](s, p, pid, a, ev, dx, dy); if (why === FREE) { p.castAt = s.time; p.castEl = SPELLS[k].el; return; } if (why) { no(why); return; } p.castAt = s.time; p.castEl = SPELLS[k].el; p.mana = have - cost; if (k !== 'burrow' && under(s, p)) p.burrow = s.time; if (dx) p.face = Math.sign(dx); ev.push({ e: 'spell', k, el: SPELLS[k].el, x: p.x, y: p.y, pid }); practise(s, SPELLS[k].el, cost, ev);
  } else if (a.t === 'choose') { if (handOf(s, p).includes(a.k)) p.spell = a.k; }
  else if (a.t === 'carry') { if (!has(a.k) || !SPELLS[a.k] || !knows(s, a.k)) return; const l = handOf(s, p).filter(k => k !== a.k); if (a.on) { if (l.length >= M.carry) { no(`You can carry ${M.carry} spells. Put one back first`); return; } l.push(a.k); p.spell = a.k; } p.hand = l; if (!l.includes(p.spell)) p.spell = l[0] || null; }
  else if (a.t === 'learn') { if (has(a.k) && canLearn(s, a.k)) learn(s, a.k, ev, pid); }
  else if (a.t === 'unlearn') { if (!Object.hasOwn(ELEMENTS, a.k) || !m.awake[a.k]) return; for (const id in ELEMENTS[a.k].tree) if (id !== ROOT[a.k]) delete m.own[id]; for (const q of Object.values(s.players)) { q.hand = handOf(s, q); if (!q.hand.includes(q.spell)) q.spell = q.hand[0] || null; if (!knows(s, 'mark')) q.mark = null; } ev.push({ e: 'unlearned', el: a.k, pid }); }
}
const TIMED = ['sprite', 'coat', 'call', 'skin', 'haste', 'bench'];
export const ACTS = new Set(['spell', 'choose', 'carry', 'learn', 'unlearn']);
export function craftGlass(s, n, ev, p, pid) { magicOf(s).glass = n; for (const q of Object.values(s.players)) q.mana = manaMax(s); ev.push({ e: 'glass', n, x: p.x, y: p.y, pid }); }

// ---------- a moment of magic
export function step(s, dt, ev) {
  if (!glassOf(s)) { for (const el of ['fire', 'wind']) { const f = flameAt(s, el); if (f) for (const [pid, p] of Object.entries(s.players)) if (!p.ride && Math.hypot(p.x - f[0], p.y - f[1]) < M.catch + .4 && !(s.time < p._slip)) { p._slip = s.time + 8; ev.push({ e: 'slip', el, pid }); } } return; }
  const max = manaMax(s);
  for (const [pid, p] of Object.entries(s.players)) {
    if (p.mana == null || p.mana > max) p.mana = max; if (p.mana < max) { if ((p._sip = (p._sip || 0) + dt * (S.dining(s, p, 'sip') ? R.SIPS : 1)) >= M.every) { p._sip = 0; p.mana++; } } else p._sip = 0;
    if (under(s, p)) p.cd = Math.max(p.cd || 0, .1); else if (p.burrow) { p.burrow = 0; p.safe = Math.max(p.safe || 0, .5); ev.push({ e: 'unburrow', x: p.x, y: p.y, pid }); } // nothing to strike with down there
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
export function restore(s, o) {
  const q = o.magic; if (q && typeof q === 'object') { const m = magicOf(s), n = (v, b) => Number.isFinite(+v) ? Math.max(0, Math.min(b, Math.floor(+v))) : 0; m.glass = n(q.glass, GLASSES.length - 1); for (const c of R.COUNTED) if (q.count?.[c] > 0) m.count[c] = n(q.count[c], 1e6); for (const el in ELEMENTS) if (q.awake?.[el] && q.xp?.[el] > 0) (m.xp ||= {})[el] = n(q.xp[el], MOST_XP);
    for (const el in ELEMENTS) { if (q.awake?.[el]) { m.awake[el] = 1; m.own[ROOT[el]] = 1; let more = true; while (more) { more = false; for (const id in ELEMENTS[el].tree) if (q.own?.[id] && canLearn(s, id)) { m.own[id] = 1; more = true; } } } else if (q.quest?.[el] > 0) m.quest[el] = n(q.quest[el], ELEMENTS[el].quest.n - 1); } }
}
export function restorePlayer(s, p, q) { if (!glassOf(s)) return; p.mana = Math.min(manaMax(s), Math.max(0, Math.floor(+q.mana) || 0)); if (Array.isArray(q.hand)) p.hand = [...new Set(q.hand)].filter(k => typeof k === 'string' && Object.hasOwn(SPELLS, k) && knows(s, k)).slice(0, M.carry); if (p.hand?.includes(q.spell)) p.spell = q.spell; if (knows(s, 'mark') && q.mark && S.tileAt(s, Math.floor(q.mark.x), Math.floor(q.mark.y))) p.mark = { x: Math.floor(q.mark.x) + .5, y: Math.floor(q.mark.y) + .5 }; }
export function welcome(s, p) { p.hand ||= Object.keys(SPELLS).filter(k => knows(s, k)).slice(0, M.carry); p.spell ||= p.hand[0] || null; } // a friend who joins later
