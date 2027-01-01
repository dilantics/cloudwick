// Plays the real rules from start to finish using only the actions a player has.
import * as S from '../js/sim.js'; import * as Ac from '../js/acts.js'; import * as To from '../js/topple.js'; import * as Hu from '../js/hush.js'; import * as Z from '../js/puzzles.js'; import { LEVELS } from '../js/levels.js'; import * as R from '../js/rules.js'; import * as Pk from '../js/packs.js'; import * as Po from '../js/potions.js'; import * as H from '../js/hunger.js';
const all = process.argv[4] === 'all';
const s = S.newWorld(+process.argv[2] || 5), p = S.join(s, 'a'), dt = 1 / 20, SLOW = +process.argv[3] || 1, log = [];
let fixes = 0; const mark = m => log.push(`${(s.time / 60).toFixed(1)}m  ${m}`);
const go = (evs) => { for (const e of evs) if (e.e === 'found' || e.e === 'gift') mark(e.e + ' ' + (e.isle || e.id)); };
// Potions: drinks under half its hearts, and picks wild herbs for more before a boss. NOSIP=1 plays without any.
let sips = 0, brewed = 0, spent = 0; const sip = () => { if (!process.env.NOSIP && p.hp <= S.heartsOf(s, p) / 2 && Po.best(s) && !Po.wait(s, p) && act({ t: 'drink' })) sips++; };
const tick = (s, dt) => { sip(); return S.tick(s, dt); };
function potions(n = 3) {
  if (process.env.NOSIP || Po.count(s) >= n) return; const from = s.time, k = Object.keys(R.POTIONS).findLast(k => S.unlocked(s, R.CRAFT[k]) && !(R.CRAFT[k].in.embercore > s.inv.embercore)) || 'potion1', C = R.CRAFT[k], runs = Math.ceil((n - Po.count(s)) / C.n), want = { ...C.in }; for (const i in want) want[i] *= runs;
  const can = () => k === 'potion1' ? Math.floor(s.inv.berries / 3) + Math.floor(s.inv.herb / 2) >= runs : s.inv.herb >= want.herb; if (S.kinds(s) >= S.roomIn(s) - 3) store(['herb', 'berries']);
  wants.add('herb'); wants.add('berries'); while (!can() && s.time - from < 900) { const f = S.wilds(s).filter(f => /^(herb|berries)$/.test(R.FINDS[f.find]?.item) && (f.region === 'home' || s.found[f.region]) && !R.ISLANDS[S.isleAt(Math.floor(f.x), Math.floor(f.y))]?.foes && (k === 'potion1' || R.FINDS[f.find].item === 'herb')).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y)).find(f => S.reachSet(s).has(S.key(Math.floor(f.x), Math.floor(f.y)))); if (!f) { idle(10); continue; } if (!walk(Math.floor(f.x), Math.floor(f.y), 1) || !act({ t: 'forage', id: f.id })) idle(2); }
  if (can()) { const rest = Object.fromEntries(Object.entries(want).filter(([i]) => i !== 'herb' && i !== 'berries')); if (Object.keys(rest).length) need(rest); toBench(); const was = Po.count(s); act({ t: 'craft', kind: k, n: runs }); brewed += Po.count(s) - was; } wants.delete('herb'); wants.delete('berries'); spent += s.time - from; mark(`${Po.count(s)} potions, best ${Po.best(s)}, ${Math.round(s.time - from)} s`);
}
let look = 0; const meals = () => Object.keys(H.FILLS).filter(i => s.inv[i] > 0 && i !== 'ember').sort((a, b) => H.FILLS[a][0] - H.FILLS[b][0]); let ate = 0, starved = 0;
const step = () => { if (p.food <= 7 && !p.ride) { const f = meals()[0]; if (f) { act({ t: 'eat', kind: f }); ate++; } } if (p.food <= 0) starved += dt; { const evs = tick(s, dt); go(evs); if (evs.some(e => e.e === 'out')) { falls++; packUp(); } } if (!(look++ % 40)) { const c = S.goal(s).craft; if (R.CRAFT[c] && !S.unlocked(s, R.CRAFT[c])) throw Error('the goal asks for a hidden recipe: ' + c); } if (s.time > 99999) { console.log(log.join('\n')); throw Error('stuck ' + JSON.stringify({ inv: s.inv, p, goal: S.goal(s) })); } };
const act = a => { const ev = S.act(s, 'a', a); go(ev); return !ev.some(e => e.e === 'no') };
function path(tx, ty, r = 1, shy = true) { const here = [S.isleAt(tx, ty), S.isleAt(Math.floor(p.x), Math.floor(p.y))], den = (x, y) => { const i = S.isleAt(x, y); return s.stage > 4 && R.ISLANDS[i]?.foes && !here.includes(i); };
  const st = S.key(Math.floor(p.x), Math.floor(p.y)), prev = new Map([[st, -1]]), q = [st];
  while (q.length) { const k = q.shift(), x = k % R.W, y = k / R.W | 0;
    if (Math.hypot(x - tx, y - ty) <= r) { const o = []; for (let c = k; c !== -1; c = prev.get(c)) o.unshift(c); return o; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = S.key(x + a, y + b); if (!prev.has(n) && S.tileAt(s, x + a, y + b) && !S.isBeacon(x + a, y + b) && !(shy && den(x + a, y + b))) { prev.set(n, k); q.push(n); } } }
  return shy ? path(tx, ty, r, false) : null;
}
let falls = 0, felt;
function walk(tx, ty, r = 1) {
  const o = path(tx, ty, r), fell = falls; if (!o) return false;
  for (const k of o) { const gx = k % R.W + .5, gy = (k / R.W | 0) + .5; let n = 0; while (Math.hypot(p.x - gx, p.y - gy) > .45 && n++ < 60) { act({ t: 'move', dx: gx - p.x, dy: gy - p.y }); step(); if (falls !== fell) return walk(tx, ty, r); } }
  act({ t: 'move', dx: 0, dy: 0 }); return true;
}
const idle = sec => { for (let t = 0; t < sec; t += dt) step(); };
// The bag holds 28 kinds of things. When it fills up, put a chest down and store what isn't needed; fetch it again when it is.
const crates = () => Object.values(s.machines).filter(m => m.box); let stows = 0;
function fetch(item) { for (const m of crates()) if (m.box[item]) { if (!walk(m.x, m.y, 2)) continue; if (S.kinds(s) >= S.roomIn(s) - 1) store([item]); act({ t: 'stow', id: m.id, item, out: true }); return s.inv[item] > 0; } return false; }
function store(keep = []) {
  if (S.kinds(s) < R.SLOTS - 3 || busy) return; stows++; busy = true; try { stowAway(keep); } finally { busy = false; }
}
let busy = false;
function stowAway(keep) {
  const hold = new Set([...keep, ...Object.keys(R.ITEMS).filter(i => R.KEEP(i) && !R.ITEMS[i].gear), 'plank', 'stick', 'stone', 'tool' + s.tool, 'sword' + s.sword, 'coal', 'bread', 'cooked', 'fibre', 'coat', 'crate', 'hoe', 'rod', 'sapling', 'seed', ...wants]);
  let m = crates().filter(m => Object.keys(m.box).length < R.SLOTS - 6).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  if (m) walk(m.x, m.y, 2); else { if (!s.inv.crate) { if (s.inv.plank < 8) { if (s.inv.wood < 2) gather('wood', 2); act({ t: 'craft', kind: 'plank', n: 2 }); } toBench(); for (const i of ['sapling', 'melonseed', 'seed', 'dust', 'fibre']) if (!S.canCarry(s, 'crate') && s.inv[i]) act({ t: 'toss', item: i }); if (!act({ t: 'craft', kind: 'crate', n: 1 })) throw Error('crate ' + JSON.stringify(s.inv)); } out: for (let r = 1; r < 7; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (!S.whyNotMachine(s, 'crate', Math.floor(p.x) + x, Math.floor(p.y) + y)) { act({ t: 'machine', kind: 'crate', x: Math.floor(p.x) + x, y: Math.floor(p.y) + y }); break out; } m = crates().at(-1); mark('built chest'); }
  for (const i in s.inv) if (s.inv[i] > 0 && !hold.has(i) && S.kinds(s) > 14) act({ t: 'stow', id: m.id, item: i });
}
const wants = new Set();
// Lamps: solve a shrine's rooms (a minute's thought each), and help Cobb the miner.
const answer = (kind, i) => { const L = LEVELS[kind][i]; return kind === 'pipes' ? [...L.turn].flatMap((t, k) => L.rows.join('')[k] === '0' ? [] : Array((4 - t) % 4).fill(k)) : Z.solve(kind, L); };
function shrine(id) { walk(...S.SHRINE_AT[id], 1.8); for (let i = s.shrines[id] || 0; i < R.ROOMS; i++) { idle(30 * SLOW); act({ t: 'shrine', id, moves: answer(R.SHRINES[id].kind, i) }); } if (!S.blessed(s, id)) throw Error('shrine ' + id); mark(R.SHRINES[id].name + ', lamps ' + S.lamps(s)); }
function cobb() { const at = S.SPOTS.cobb, ask = give => { walk(at[0], at[1] + 1, 1); act({ t: 'help', id: 'cobb', ...(give ? { give: true } : {}) }); }, ready = () => S.askOf(s, 'cobb')?.ready; ask(); while (!ready()) gather('coal', s.inv.coal + 3); ask(1); if (!ready()) put('furnace', at); ask(1); hunt('pit', ready); ask(1); if (!S.helped(s, 'cobb')) throw Error('cobb ' + JSON.stringify(s.people)); mark('Cobb helped, lamps ' + S.lamps(s)); }
function gather(item, n) {
  const lair = { core: 'pit', amber: 'dpit', shell: 'flats', feather: 'ppit', frostcore: 'fpit', thorn: 'gpit', ...Object.fromEntries(R.STEPS.map(Q => [Q.drop, Q.den])) }[item]; if (lair && s.inv[item] < n) return hunt(lair, () => s.inv[item] >= n);
  if (item === 'fish') return angle(['reef', 'peaks'].find(k => s.found[k] && [...S.reachSet(s)].some(q => S.isleAt(q % R.W, q / R.W | 0) === k)), n);
  if (process.argv[4] === 'all' && ways?.[item] && s.inv[item] < n) return ways[item](n);
  if (crates().some(m => m.box[item]) && fetch(item) && s.inv[item] >= n) return; wants.add(item); store(); wants.delete(item);
  if (s.tool && S.left(s, 'tool') < 8 && act({ t: 'fix', kind: 'tool' })) fixes++;
  while (s.inv[item] < n) {
    const pk = Object.values(s.machines).find(m => (m.kind === 'picker' || m.kind === 'drill') && m.store[item] >= 3); if (pk && walk(pk.x, pk.y, 1)) { idle(.1); if (s.inv[item] >= n) break; }
    const got = s.drops.find(d => d.item === item && d.age > 1.5); if (got && walk(Math.floor(got.x), Math.floor(got.y), 1)) idle(.6);
    if (item === 'wood' && s.inv.sapling && Object.values(s.nodes).filter(n => n.planted).length < 4) { walk(62, 74, 2); let done = false; for (let y = 71; y < 77 && !done; y += 2) for (let x = 61; x < 67 && !done; x += 2) if (!S.whyNotPlant(s, x, y)) { walk(x, y, 2); done = act({ t: 'plant', x, y }); } }
    const RS = S.reachSet(s), c = Object.keys(s.nodes).filter(k => { const N = s.nodes[k]; return RS.has(+k) && N.k && N.t <= 0 && R.NODES[N.k].drop === item && R.NODES[N.k].tool <= s.tool && !S.sealed(s, N.k); })
      .map(k => [Math.hypot(k % R.W - p.x, (k / R.W | 0) - p.y), +k]).sort((a, b) => a[0] - b[0]);
    let ok = false;
    for (const [, k] of c.slice(0, 6)) if (walk(k % R.W, k / R.W | 0, 1)) { const den = S.isleAt(k % R.W, k / R.W | 0), busy = () => s.foes.some(f => f.isle === den && !R.FOES[f.kind].still && !['under', 'wait', 'sleep'].includes(f.st) && R.FOES[f.kind].blade <= s.sword); if (careful && !R.ISLANDS[den]?.boss && busy()) { const t0 = s.time; hunt(den, () => !busy() || s.time - t0 > 20); } if (careful && p.hp < 4) idle(6); if (!walk(k % R.W, k / R.W | 0, 1)) continue; let t = 0; act({ t: 'mine', x: k % R.W, y: k / R.W | 0 }); while (s.nodes[k]?.t <= 0 && t++ < 400 && !hurtHere()) step(); if (hurtHere()) rest(); idle(.9); ok = true; break; }
    if (!ok) idle(1);
  }
}
let baking = false; const pantry = () => { if (baking || !s.stage || p.food > 6 || s.inv.bread >= 2 || S.isleAt(Math.floor(p.x), Math.floor(p.y)) === undefined) return; const n = 10; baking = true; if (path(62, 74)) { farm(n * 3); craft('bread', n); } baking = false; };
let picking = false; const pass = () => { const l = Object.keys(s.beds).filter(k => s.beds[k].crop === 'wheat' && s.beds[k].t <= 0 && Math.hypot(k % R.W - p.x, (k / R.W | 0) - p.y) < 16); if (picking || baking || !s.stage || l.length < 4 || s.inv.wheat > 40) return; picking = true; for (const k of l) if (walk(k % R.W, k / R.W | 0, 1)) act({ t: 'harvest', x: k % R.W, y: k / R.W | 0 }); idle(1); if (s.inv.wheat >= 15 && s.inv.bread < 6) craft('bread', s.inv.bread + 4); picking = false; };
const need = cost => { pantry(); pass(); const mine = Object.keys(cost).filter(i => !wants.has(i)); mine.forEach(i => wants.add(i)); store(); need2(cost); mine.forEach(i => wants.delete(i)); };
const need2 = cost => { for (let again = true; again;) { again = false; for (const i in cost) if (s.inv[i] < cost[i]) { again = true; if (crates().some(m => m.box[i]) && fetch(i)) continue; if (i === 'coal' && s.found.quarry) gather(i, cost[i]); /* // mines coal like a person */ else if (R.CRAFT[i] && !R.CRAFT[i].alt) craft(i, cost[i]); else if (R.RECIPES[i]) smelt(i, cost[i]); else if (i === 'wheat') farm(cost[i]); else gather(i, cost[i]); } } };
const find = k => Object.values(s.machines).find(m => m.kind === k);
function smelt(what, n) { const r = R.RECIPES[what], f = find(r.at || 'furnace'), c = Math.ceil((n - s.inv[what]) / (r.n || 1)); act({ t: 'recipe', id: f.id, recipe: what }); if (r.hot) heat(f, r.pot); const cost = {}; for (const i in r.in) cost[i] = r.in[i] * c; need(cost); if (r.hot) { const kept = Object.keys(cost).filter(i => !wants.has(i)); kept.forEach(i => wants.add(i)); stoke(f); kept.forEach(i => wants.delete(i)); /* tidying up on the way must not put the ore away again */ } walk(f.x, f.y, 1); act({ t: 'load', id: f.id, n: c, recipe: what }); while (s.inv[what] < n && (f.queue || S.stored(f))) { step(); if (Math.hypot(p.x - f.x - .5, p.y - f.y - .5) > 3) walk(f.x, f.y, 1); /* it may have woken somewhere else */ if ((r.hot || f.dry > 0) && power(f) && !(power(f).fuel > 0) && s.inv.coal > 10) { stoke(f); walk(f.x, f.y, 1); } if (!S.canCarry(s, what) && !f.queue) { store(); walk(f.x, f.y, 1); if (!S.canCarry(s, what)) { const i = Object.keys(R.ITEMS).find(i => s.inv[i] > 0 && !wants.has(i) && !R.KEEP(i) && i !== 'stone' && i !== 'fibre'); if (i) act({ t: 'stow', id: crates()[0].id, item: i }) || act({ t: 'toss', item: i }); } } } }
const toBench = () => { const b = Object.values(s.machines).filter(m => m.kind === 'bench').sort((a, z) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(z.x - p.x, z.y - p.y))[0]; walk(b.x, b.y, 1); };
function craft(k, n) { const C = R.CRAFT[k], c = Math.ceil((n - s.inv[k]) / C.n), r = {}; for (const i in C.in) r[i] = C.in[i] * c; need(r); idle(.8 * SLOW); if (!C.hand) toBench(); if (!act({ t: 'craft', kind: k, n: c })) throw Error('craft ' + k); }
const satchel = () => { const n = s.pack + 1, C = R.CRAFT['pack' + n]; if (!C || !S.unlocked(s, C)) return; need(C.in); toBench(); if (!act({ t: 'craft', kind: 'pack' + n, n: 1 }) || s.pack !== n) throw Error('pack'); mark(R.PACKS[n].name); };
const tool = () => { toBench(); if (!act({ t: 'tool' })) throw Error('tool'); };
// Steel: improve the foundry, stand a dynamo by it and keep it in coal.
function heat(f, v) { while ((f.v | 0) < v) { need(R.UPGRADES[f.kind][f.v | 0].cost); walk(f.x, f.y, 1); if (!act({ t: 'upgrade', id: f.id, to: (f.v | 0) + 1 })) throw Error('pot'); mark(S.nameOf(f)); } if (!power(f)) { put('dynamo', [f.x, f.y]); if (!power(f)) throw Error('dynamo too far'); } for (let d; (d = power(f)) && S.statOf(d).volts < (R.MACHINES[f.kind].v[v | 0].volts || 0);) { need(R.UPGRADES.dynamo[d.v | 0].cost); walk(d.x, d.y, 1); if (!act({ t: 'upgrade', id: d.id, to: (d.v | 0) + 1 })) throw Error('dynamo'); mark(S.nameOf(d)); } }
function power(f) { return Object.values(s.machines).find(m => m.kind === 'dynamo' && Math.hypot(m.x - f.x, m.y - f.y) <= S.statOf(m).range); }
function stoke(f) { const d = power(f); if ((d.fuel || 0) >= 20) return; need({ coal: s.inv.coal + 0 || 30 }); walk(d.x, d.y, 1); act({ t: 'fuel', id: d.id, n: Math.min(30, s.inv.coal - 5) }); }
function put(kind, near, exact) { need(R.MACHINES[kind].cost); idle(3 * SLOW); walk(near[0], near[1], 1); if (exact && !S.whyNotMachine(s, kind, ...near) && act({ t: 'machine', kind, x: near[0], y: near[1] })) { mark('built ' + kind); return; }
  for (let r = 1; r < 6; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const a = Math.floor(p.x) + x, b = Math.floor(p.y) + y; if (!S.whyNotMachine(s, kind, a, b) && act({ t: 'machine', kind, x: a, y: b })) { mark('built ' + kind); return; } } throw Error('no room ' + kind); }
function bridge(tx, ty) { // greedy: straight line from the closest reachable tile
  let guard = 0;
  while (guard++ < 200) {
    const reach = S.reachSet(s); if (reach.has(S.key(tx, ty))) return;
    let best = null; for (const k of reach) { if (S.isleAt(k % R.W, k / R.W | 0) === 'wrecks' || S.isleAt(k % R.W, k / R.W | 0) === 'dark' || R.ISLANDS[S.isleAt(k % R.W, k / R.W | 0)]?.late === 4 && R.ISLANDS[S.isleAt(k % R.W, k / R.W | 0)].foes) continue; const x = k % R.W, y = k / R.W | 0, d = Math.abs(x - tx) + Math.abs(y - ty); if (!best || d < best[0]) best = [d, x, y]; }
    const [, x, y] = best, dx = tx - x, dy = ty - y; const c = Math.abs(dy) >= Math.abs(dx) ? [x, y + Math.sign(dy)] : [x + Math.sign(dx), y];
    const kind = S.lakeAt(s, ...c) ? 'bridge' : 'rock';
    need(R.TILES[kind].cost); walk(x, y, 3); idle(.4 * SLOW); let put = act({ t: 'tile', kind, x: c[0], y: c[1] }); for (let i = 0; i < 5 && !put; i++) { walk(x, y, 3); put = act({ t: 'tile', kind, x: c[0], y: c[1] }); } if (!put) throw Error('cannot place ' + kind + c + S.whyNotTile(s, kind, ...c));
  }
}
const I = R.ISLANDS;
idle(5 * SLOW); put('bench', [62, 74]); need(R.TOOLS[1].cost); tool(); mark('wooden pickaxe');
walk(65, 76, .5); if (!s.made || s.inv.bread < 10) throw Error('the start');
need(R.TOOLS[2].cost); tool(); mark('stone tools');
bridge(64, 67); walk(64, 67, .5); bridge(I.quarry.cx, I.quarry.cy); walk(I.quarry.cx, I.quarry.cy, 1);
put('furnace', [I.quarry.cx, I.quarry.cy]); put('bench', [I.quarry.cx, I.quarry.cy]);
const blade = () => { need(R.SWORDS[R.nextBlade(s.sword)].cost); toBench(); if (!act({ t: 'sword' })) throw Error('blade'); mark(R.SWORDS[s.sword].name); };
function hurtHere() { return p.hp <= 3 && felt?.has(S.isleAt(Math.floor(p.x), Math.floor(p.y))); }
function rest() { toBench(); for (let t = 0; t < 90 && p.hp < S.heartsOf(s, p); t++) idle(1); }
// After a fall: back to where it happened, as often as it takes.
let fetching = false;
function packUp() { if (fetching) return; fetching = true; for (let n = 0, k; (k = Pk.packsOf(s, 'a')[0]); n++) { (felt ||= new Set()).add(S.isleAt(k.x, k.y)); if (n > 30) throw Error('backpack out of reach ' + JSON.stringify(k)); const F = R.ISLANDS[S.isleAt(k.x, k.y)]; if (F?.floor && S.floorOf(p) !== F) into(F.mine, F.floor); walk(k.x, k.y, .5); idle(.1); }
  if (!S.floorOf(p)) { toBench(); act({ t: 'fix', kind: 'sword' }); } fetching = false; mark('got the backpack back'); } // and out of there, before anything else
let hits = 0, outs = 0;
// Fights in a patch until done() is true, stepping aside from every warning a little late, as a person would.
function hunt(id, done) {
  const from = s.time, i = I[id], k0 = s.kills, h0 = hits, o0 = outs; if (!i.floor && !S.reachSet(s).has(S.key(i.cx, i.cy))) bridge(i.cx, i.cy);
  while (!done()) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== id) { if (i.floor) into(i.mine, i.floor); else walk(i.cx, i.cy, 1.5); } if (s.sword && S.left(s, 'sword') < 8) act({ t: 'fix', kind: 'sword' });
    const f = s.foes.filter(f => f.isle === id && R.FOES[f.kind].blade <= s.sword && !['under', 'wait', 'sleep'].includes(f.st)).map(f => [Math.hypot(f.x - p.x, f.y - p.y), f]).sort((a, b) => a[0] - b[0])[0], warn = (b => b && { tx: b.x, ty: b.y })((s.blasts || []).find(b => b.t < .8 && Math.hypot(b.x - p.x, b.y - p.y) < b.r + .2)) || (o => o && { tx: o.x, ty: o.y })(s.foes.find(o => o.st === 'wait' && o.t < .6 && Math.hypot(o.x - p.x, o.y - p.y) < 1.4)) || s.foes.find(f => f.st === 'roll' && (p.x - f.x) * f.dx + (p.y - f.y) * f.dy > 0 && Math.abs((p.x - f.x) * f.dy - (p.y - f.y) * f.dx) < 1) || s.foes.find(f => f.st === 'wind' && f.t < .5 * (R.FOES[f.kind].lob ? 1.4 : 1) && (f.tx != null ? Math.hypot(f.tx - p.x, f.ty - p.y) < 1.3 : Math.hypot(f.x - p.x, f.y - p.y) < 3)), d = s.drops.find(d => d.age > 1);
    let dx = 0, dy = 0; if (warn) { dx = warn.tx != null ? (p.x - warn.tx || .3) : -warn.dy; dy = warn.tx != null ? p.y - warn.ty : warn.dx; const n = Math.hypot(dx, dy) || 1; dx /= n; dy /= n; if (!S.tileAt(s, Math.floor(p.x + dx), Math.floor(p.y + dy))) { dx = -dx; dy = -dy; } } else if (f && f[0] > 1.2) { dx = (f[1].x - p.x) / f[0]; dy = (f[1].y - p.y) / f[0]; } else if (!f && d) { dx = d.x - p.x; dy = d.y - p.y; }
    if (i.floor === 2 && !warn) { const gx = i.cx + .5, gy = i.cy - 2.3; dx = gx - p.x; dy = gy - p.y; if (Math.hypot(dx, dy) < .3) dx = dy = 0; }
    S.act(s, 'a', { t: 'move', dx, dy }); for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } if (e.e === 'unseal') mark(R.LOCKS[e.kind].name + ' opens'); } if (s.time > 99999) throw Error('stuck in ' + id + JSON.stringify({ inv: s.inv, foes: s.foes, p }));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); idle(1); mark(`${id}: ${s.kills - k0} kills in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
// Down a mine: in at the hatch, then every floor in turn.
const into = (m, n) => { const F = S.floorOf(p); if (F) { const q = S.STAIRS[F.mine + F.floor], down = F.mine === m && n === F.floor + 1; walk(...(down ? q.down : q.up), 1); if (down) { if (act({ t: 'stairs', m, to: n })) return; } else act({ t: 'stairs', m: F.mine, to: 0 }); } walk(...S.hatchAt(s, m), 1); if (!act({ t: 'stairs', m, to: n })) throw Error('hatch ' + m); };
function delve(m) { const from = s.time, M = R.MINES[m]; for (let n = 1; n <= R.FLOORS; n++) hunt(R.floorId(m, n), () => S.mineOf(s, m).done >= n); const id = R.floorId(m, 3); walk(...S.STAIRS[id].up, 1); act({ t: 'stairs', m, to: 0 }); if (S.floorOf(p) || !s.inv[M.mark]) throw Error('mine ' + m); mark(`${M.name} in ${Math.round(s.time - from)} s, shards ${s.inv.shard}`); }
// The Foreman: stand with a boulder behind you, step out of the lane, then hit it while it is open.
const REACT = +process.env.REACT || .3, late = (f, B) => f.t < (f.w || B.warn) - REACT, rock = () => (s.blasts || []).find(b => b.rock && b.t < b.max - REACT && Math.hypot(b.x - p.x, b.y - p.y) < b.r + .15);
const brains = {
  foreman(f, B, isle, gx, gy) { if (!f || f.st === 'sleep') { gx = I[isle].cx + .5; gy = I[isle].cy + .5; }
    else if (rock() && f.st !== 'run' && f.st !== 'aim') { const b = rock(), l = Math.hypot(p.x - b.x, p.y - b.y) || 1; for (const [u, v] of [[(p.x - b.x) / l, (p.y - b.y) / l], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (S.isleAt(Math.floor(b.x + u * 1.5), Math.floor(b.y + v * 1.5)) === isle) { gx = b.x + u * 1.5; gy = b.y + v * 1.5; break; } }
    else if (f.st === 'open') { gx = f.x; gy = f.y; if (Math.hypot(p.x - f.x, p.y - f.y) < 1.5) { gx = p.x; gy = p.y; } }
    else if (f.st === 'aim' ? f.t < B.set - Math.max(0, REACT - .23) : f.st === 'run') { const side = (p.x - f.x) * -f.dy + (p.y - f.y) * f.dx >= 0 ? 1 : -1; gx = p.x - f.dy * side * 2; gy = p.y + f.dx * side * 2; if (S.isleAt(Math.floor(gx), Math.floor(gy)) !== isle) { gx = p.x + f.dy * side * 2; gy = p.y - f.dx * side * 2; } }
    else if (f.st === 'slam') { if (late(f, B)) { const l = Math.hypot(p.x - f.x, p.y - f.y) || 1; gx = f.x + (p.x - f.x) / l * 3.2; gy = f.y + (p.y - f.y) / l * 3.2; if (S.isleAt(Math.floor(gx), Math.floor(gy)) !== isle) { gx = I[isle].cx + .5; gy = I[isle].cy + .5; } } }
    else { const [a, b] = B.rocks.filter((_, n) => f.rocks[n] <= 0).map(([a, b]) => [a + .5, b + .5]).sort((q, w) => Math.hypot(q[0] - p.x, q[1] - p.y) - Math.hypot(w[0] - p.x, w[1] - p.y))[0] || [p.x, p.y], l = Math.hypot(f.x - a, f.y - b) || 1; gx = a + (f.x - a) / l * 1.3; gy = b + (f.y - b) / l * 1.3; }
    return [gx, gy]; },
  tidecap(f, B, isle, gx, gy) { const m = I[isle].cx + .5; if (!f || f.st === 'sleep') { gx = m; gy = I[isle].cy + .5; } else if (f.st === 'claw' && f.ax) { if (late(f, B)) { gx = m; gy = I[isle].cy + .5 - f.side * 1.1; } } else if (f.st === 'claw') { if (late(f, B)) gx = m - f.side * (rock() || (s.blasts || []).some(b => b.rock) ? 2.1 : 1.1); } else if (f.st === 'open') { if (Math.hypot(p.x - f.x, p.y - f.y) > 2) { gx = f.x; gy = f.y; } } else { gx = m + .6; gy = f.y + 1.6; }
    return [gx, gy]; },
  snuffer(f, B, isle, gx, gy) { const inn = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)) === isle; const side = () => { for (const k of [2, -2, 1.2, -1.2]) if (inn(p.x - f.dy * k, p.y + f.dx * k)) { gx = p.x - f.dy * k; gy = p.y + f.dx * k; return; } }, m = s.foes.find(o => o.minion && Math.hypot(o.x - p.x, o.y - p.y) < 2.4 && o.st === 'wind' && o.t < .4);
    if (!f || f.st === 'sleep') { gx = I[isle].cx + .5; gy = I[isle].cy + .5; }
    else if ((f.st === 'breath' || f.st === 'aim' || f.st === 'run') && (f.st === 'run' || f.t < f.w - REACT)) { const bad = (x, y) => f.st === 'breath' ? S.inCone(f, x, y) : Math.abs((x - f.x) * f.dy - (y - f.y) * f.dx) < B.lane + .12; let best = 99; if (bad(p.x, p.y)) for (let i = 0; i < 24; i++) for (let r = .3; r < 5; r += .3) { const x = p.x + Math.cos(i / 24 * 6.283) * r, y = p.y + Math.sin(i / 24 * 6.283) * r; if (r < best && inn(x, y) && !bad(x, y)) { best = r; gx = p.x + Math.cos(i / 24 * 6.283) * (r + .3); gy = p.y + Math.sin(i / 24 * 6.283) * (r + .3); } } }
    else if (f.st === 'breath' && late(f, B) && S.inCone(f, p.x, p.y)) { const l = Math.hypot(p.x - f.x, p.y - f.y); if (l < 2) { gx = f.x - f.dx * 1.5; gy = f.y - f.dy * 1.5; if (!inn(gx, gy)) side(); } else side(); }
    else if ((f.st === 'aim' && late(f, B) || f.st === 'run') && Math.abs((p.x - f.x) * f.dy - (p.y - f.y) * f.dx) < 1.2) side(); else if (m) { gx = p.x - m.dy * 1.5; gy = p.y + m.dx * 1.5; }
    else { const at = B.lamps.map(([a, b]) => [a + .5, b + .5]), L = i => Math.hypot(at[i][0] - p.x, at[i][1] - p.y), ids = [0, 1, 2, 3], dark = ids.filter(i => !f.lit[i]).sort((a, b) => L(a) - L(b)), lit = ids.filter(i => f.lit[i]).sort((a, b) => L(a) - L(b)), on = S.cornerOf(B, p.x, p.y), due = i => f.dark?.[i] ?? 9, can = dark.find(i => !lit.length || (Math.max(0, L(i) - 1) / 4 + B.relight - (f.warm?.[i] || 0)) * 1.15 + .1 < due(i)), go = i => { const l = L(i) || 1, k = Math.max(0, l - 1) / l; gx = p.x + (at[i][0] - p.x) * k; gy = p.y + (at[i][1] - p.y) * k; };
      if (can != null && (lit.length < 4)) go(can); else if (!f.lit[on] && due(on) < B.cold - REACT && lit.length) go(lit[0]); else if (Math.hypot(p.x - f.x, p.y - f.y) > 1.7 && (f.lit[S.cornerOf(B, f.x, f.y)] || due(S.cornerOf(B, f.x, f.y)) > 1.5)) { gx = f.x; gy = f.y; } }
    return [gx, gy]; },
};
// Walks round it until the light closes, wider while it slams.
brains.halo = (f, B, isle, gx, gy) => { const C = I[isle], inn = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)) === isle; if (!f || f.st === 'sleep') return [C.cx + .5, C.cy + .5]; if (f.st === 'open') return Math.hypot(p.x - f.x, p.y - f.y) > 1.3 ? [f.x, f.y] : [gx, gy]; const a = Math.atan2(p.y - f.y, p.x - f.x), wide = f.st === 'slam' && late(f, B) ? 2.6 : 2.3; for (const r of [wide, wide + .4, 2, 1.7, 1.4]) { const x = f.x + Math.cos(a + .7) * r, y = f.y + Math.sin(a + .7) * r; if (inn(x, y)) return [x, y]; } return [f.x, f.y]; };
brains.last = (f, B, isle, gx, gy) => { if (f.spot) return late(f, B) ? Math.hypot(f.spot.x - p.x, f.spot.y - p.y) > .5 ? [f.spot.x, f.spot.y] : [gx, gy] : [gx, gy]; if (f.st === 'slam' && late(f, B)) { const l = Math.hypot(p.x - f.x, p.y - f.y) || 1, q = [f.x + (p.x - f.x) / l * 3.1, f.y + (p.y - f.y) / l * 3.1]; return S.isleAt(Math.floor(q[0]), Math.floor(q[1])) === isle ? q : [I[isle].cx + .5, I[isle].cy + .5]; } return Math.hypot(p.x - f.x, p.y - f.y) > 1.5 ? [f.x, f.y] : [gx, gy]; };
const besides = f => { if (!f) return []; const to = (o, v, r, l) => l.map(t => { const d = Math.hypot(p.x - o.x, p.y - o.y) || 1, m = Math.min(d, v * t); return { x: o.x + (p.x - o.x) / d * m, y: o.y + (p.y - o.y) / d * m, r, t }; }), Q = Ac.A; return [...(f.steps || []).flatMap(o => to(o, 4.5, Q.steps.hit + .15, [.05, .2, .4])), ...(f.hunt || []).flatMap(o => to(o, 3, Q.ball.hit + .15, [.05, .3, .6])), ...(f.gaps || []).map(o => ({ x: o.x, y: o.y, r: Q.gaps.r + .1, t: Math.max(.05, o.t - Q.gaps.secs) }))]; };
const orbiting = f => f?.kind === 'darksun' && f.orb > 0 && !['open', 'wake', 'last', 'blaze'].includes(f.st);
const deeper = (g, f, B, isle) => { if (p.food <= 7 && !p.ride) { const q = meals()[0]; if (q) { act({ t: 'eat', kind: q }); ate++; } } // eats in a fight, as a person would
  if (!f || f.st === 'sleep') return g; const C = I[isle], inn = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)) === isle, by = l => l.sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0], to = q => Math.hypot(q.x - p.x, q.y - p.y) > 1.2 ? [q.x, q.y] : [p.x, p.y];
  if (f.dusk && !(f.st === 'aim' && late(f, B)) && f.st !== 'run') g = to(by(B.lamps.map(([a, b]) => ({ x: a + .5, y: b + .5 }))));
  const e = by(s.foes.filter(o => R.FOES[o.kind].still)); if (e && (e.kind === 'egg' ? f.st === 'under' : f.st !== 'cast' && !(f.st === 'claw' && late(f, B) && (e.x < C.cx + .5 ? -1 : 1) === f.side))) g = to(e);
  if (f.st === 'aim' || f.st === 'run') return g; const bl = (s.blasts || []).filter(b => b.t < b.max - REACT).concat(orbiting(f) ? [.05, .25, .45, .7, 1].flatMap(t => Ac.orbs({ ...f, orb: f.orb + Ac.A.sun.orb.v * t }).map(([x, y]) => ({ x, y, r: Ac.A.sun.orb.hit + .1, t }))) : [], besides(f)); if (!bl.length) return g;
  const at = (a, t) => { const u = a ? a[0] : g[0] - p.x, v = a ? a[1] : g[1] - p.y, l = Math.hypot(u, v) || 1, m = Math.min(l, 5 * t); return [p.x + u / l * m, p.y + v / l * m]; }, cost = a => { let c = 0; for (const b of bl) { const q = at(a, b.t); if (Math.hypot(q[0] - b.x, q[1] - b.y) < b.r + .12) c += 10 / (.4 + b.t); } const w = at(a, 9); if (!inn(...w)) c += 40; if (f.st === 'claw' && !f.ax) { const q = at(a, f.t); if ((q[0] < C.cx + .4 ? -1 : q[0] > C.cx + .6 ? 1 : f.side) === f.side) c += 20 / (.4 + f.t); } return a ? c + Math.hypot(w[0] - g[0], w[1] - g[1]) * .05 : c; };
  let best = [cost(null), null]; if (best[0] < 1) return g; for (let i = 0; i < 24; i++) for (const m of [.05, .8, 1.6, 2.6, 3.8, 5]) { const a = [Math.cos(i / 24 * 6.283) * m, Math.sin(i / 24 * 6.283) * m], c = cost(a); if (c < best[0]) best = [c, a]; } return best[1] ? [p.x + best[1][0], p.y + best[1][1]] : g; };
function foreman() { potions();
  const B = R.BOSSES.foreman, i = I.yard, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy + 5); let out = true;
  while (!s.beaten.foreman) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'yard') { if (S.left(s, 'sword') < 40) { need({ iron: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy + 3, 1); }
    const f = s.foes.find(f => f.kind === 'foreman'); let gx = p.x, gy = p.y;
    [gx, gy] = deeper(brains.foreman(f, B, 'yard', gx, gy), f, B, 'yard');
    const l = Math.hypot(gx - p.x, gy - p.y); S.act(s, 'a', { t: 'move', dx: l > .15 ? (gx - p.x) / l : 0, dy: l > .15 ? (gy - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } if (e.e === 'crack') mark('  cracked'); } if (s.time - from > 900) throw Error('foreman ' + JSON.stringify(s.foes));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`the Foreman falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
// The Dune Swallower: wait on a slab, step off when the sand stops, hit it while it is dazed.
function swallower() { potions();
  const B = R.BOSSES.swallower, i = I.basin, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy + 5); let n = 0, still = 0;
  while (!s.beaten.swallower) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'basin') { if (S.left(s, 'sword') < 60) { need({ iron: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy + 3, 1); }
    const f = s.foes.find(f => f.kind === 'swallower'); let gx = p.x, gy = p.y; const away = (x, y, r) => { const l = Math.hypot(p.x - x, p.y - y) || 1; let q = l < .2 ? [0, 1] : [(p.x - x) / l, (p.y - y) / l]; for (const a of [0, .8, -.8, 1.6, -1.6, 3]) { const c = q[0] * Math.cos(a) - q[1] * Math.sin(a), d = q[0] * Math.sin(a) + q[1] * Math.cos(a); if (S.isleAt(Math.floor(x + c * r), Math.floor(y + d * r)) === 'basin') return [x + c * r, y + d * r]; } return [i.cx, i.cy]; };
    if (!f || f.st === 'sleep') { gx = i.cx + .5; gy = i.cy + .5; }
    else if (f.st === 'under') { for (let k = 0; k < 3 && f.rocks[n % 3] > 0; k++) n++; const [a, b] = B.slabs[n % 3]; [gx, gy] = deeper([a + .5, b + .5], f, B, 'basin'); still = 0; }
    else if (f.st === 'wait') { if (late(f, B) && Math.hypot(p.x - f.x, p.y - f.y) < 2) [gx, gy] = away(f.x, f.y, 2.2); if (!still++) n++; }
    else if (f.st === 'spit' && late(f, { warn: B.spit }) && f.shots.some(([a, b]) => Math.hypot(a - p.x, b - p.y) < 1.2)) { const [a, b] = f.shots.find(([a, b]) => Math.hypot(a - p.x, b - p.y) < 1.2); [gx, gy] = away(a, b, 1.5); }
    else if (Math.hypot(p.x - f.x, p.y - f.y) > 1.4) { gx = f.x; gy = f.y; }
    const l = Math.hypot(gx - p.x, gy - p.y); S.act(s, 'a', { t: 'move', dx: l > .15 ? (gx - p.x) / l : 0, dy: l > .15 ? (gy - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } } if (s.time - from > 900) throw Error('swallower ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`the Dune Swallower falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
// Old Tidecap: cross to the half that is not glowing, then hit it while it lies open.
function tidecap() { potions();
  const B = R.BOSSES.tidecap, i = I.shoal, m = i.cx + .5, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy - 5);
  while (!s.beaten.tidecap) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'shoal') { if (S.left(s, 'sword') < 80) { need({ silver: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy - 3, 1); }
    const f = s.foes.find(f => f.kind === 'tidecap'); let gx = p.x, gy = p.y;
    [gx, gy] = deeper(brains.tidecap(f, B, 'shoal', gx, gy), f, B, 'shoal');
    const l = Math.hypot(gx - p.x, gy - p.y); S.act(s, 'a', { t: 'move', dx: l > .15 ? (gx - p.x) / l : 0, dy: l > .15 ? (gy - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } } if (s.time - from > 900) throw Error('tidecap ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`Old Tidecap falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
// A rare fish on the line: hold while it rests, let go a moment after it pulls.
const fight = () => { const seen = []; while (p.line?.fish) { const f = S.tug(p.line, s.time); seen.push(!f.run && !f.tell); act({ t: 'pull', on: seen[Math.max(0, seen.length - 1 - Math.round(.5 * SLOW / dt))] }); step(); } };
const angle = (isle, n) => { need({ rod: 1 }); const at = (() => { for (const k of S.reachSet(s)) { const x = k % R.W, y = k / R.W | 0; if (S.isleAt(x, y) === isle && !S.tileAt(s, x - 1, y) && !S.tileAt(s, x - 2, y)) return [x, y]; } })(); while (s.inv.fish < n) { walk(...at, .5); act({ t: 'cast', x: at[0] - 1.5, y: at[1] + .5 }); let q = 0; while (!p.line?.bite && q++ < 400) step(); idle(Math.min(.9, .35 * SLOW)); act({ t: 'reel' }); fight(); } };
// Topplestone: out of the lane, in behind each ring, and keep your eyes on the stone that sang.
brains.topplestone = (f, B, isle, gx, gy) => { const C = I[isle], inn = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)) === isle, seen = f && f.t < (f.w || 9) - REACT; if (!f || f.st === 'sleep') return [C.cx + .5, C.cy + .5];
  const bad = f.st === 'tip' ? (x, y) => To.under(f, x, y) : f.st === 'drop' ? (x, y) => { const [a, b] = To.band(f), l = Math.hypot(x - f.x, y - f.y); return l > a - .1 && l < b + .1; } : null;
  if (bad) { if (!seen || !bad(p.x, p.y)) return [p.x, p.y]; let best = 99; for (let i = 0; i < 24; i++) for (let r = .3; r < 5; r += .3) { const c = Math.cos(i / 24 * 6.283), z = Math.sin(i / 24 * 6.283), x = p.x + c * r, y = p.y + z * r; if (r < best && inn(x, y) && !bad(x, y) && !bad(x + c * .2, y + z * .2)) { best = r; gx = x; gy = y; } } return [gx, gy]; }
  if (f.st === 'cups' || f.st === 'hum') { const c = f.cups[f.heart], l = Math.hypot(c.x - C.cx - .5, c.y - C.cy - .5) || 1; return [c.x - (c.x - C.cx - .5) / l * .9, c.y - (c.y - C.cy - .5) / l * .9]; }
  return Math.hypot(p.x - f.x, p.y - f.y) > (f.st === 'open' ? 1.2 : 2.4) ? [f.x, f.y] : [gx, gy]; };
function topplestone() { potions();
  const B = R.BOSSES.topplestone, i = I.crag, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy + 5);
  while (!s.beaten.topplestone) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'crag') { if (S.left(s, 'sword') < 120) { need({ [R.SWORDS[s.sword].fix]: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy + 3, 1); }
    const f = s.foes.find(f => f.kind === 'topplestone'), [gx, gy] = deeper(brains.topplestone(f, B, 'crag', p.x, p.y), f, B, 'crag'), l = Math.hypot(gx - p.x, gy - p.y); S.act(s, 'a', { t: 'move', dx: l > .15 ? (gx - p.x) / l : 0, dy: l > .15 ? (gy - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } } if (s.time - from > 900) throw Error('topplestone ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`Topplestone falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
// Hushfang: a wide circle while it follows your tracks, a clear spot before the stare, out of the lanes, then hit it in the hole.
brains.hushfang = (f, B, isle, gx, gy) => { const C = I[isle], inn = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)) === isle; if (!f || f.st === 'sleep') return [C.cx + .5, C.cy + .5]; if (f.st === 'hold') return [p.x, p.y];
  const seen = (s.blasts || []).filter(b => b.t < b.max - REACT).map(b => [(x, y) => Math.hypot(x - b.x, y - b.y) < b.r + .15, b.t]); for (const o of f.runs || []) if (!o.done && o.t < Hu.Q.run - REACT) seen.push([(x, y) => Hu.inRun(o, x, y), o.t]); if (f.st === 'pounce' && f.t < f.w - REACT) seen.push([(x, y) => Math.hypot(x - f.tx, y - f.ty) < Hu.Q.paw + .15, f.t]);
  const circle = () => { const a = Math.atan2((p.y - C.cy - .5) / 5, (p.x - C.cx - .5) / 4) + .35; return [C.cx + .5 + Math.cos(a) * 4, C.cy + .5 + Math.sin(a) * 5]; }, to = f.st === 'track' ? circle() : Math.hypot(p.x - f.x, p.y - f.y) > (f.st === 'open' ? 1.2 : 3) ? [f.x, f.y] : [p.x, p.y]; if (f.st === 'stare') { to[0] = p.x; to[1] = p.y; } if (!seen.length) return to;
  let best = 1e9; for (let i = -1; i < 24; i++) for (let r = i < 0 ? 0 : .5; r < (i < 0 ? .1 : 5); r += .5) { const c = Math.cos(i / 24 * 6.283), z = Math.sin(i / 24 * 6.283); let v = Math.hypot(p.x + c * r - to[0], p.y + z * r - to[1]) * (f.st === 'track' ? 1 : .15) + r * .05; if (i < 0 && f.st === 'track') v += 9; if (!inn(p.x + c * r, p.y + z * r) || r && !inn(p.x + c * (r + .2), p.y + z * (r + .2))) v += 99; for (const [bad, t] of seen) { const m = Math.min(r, t * 3.7); if (bad(p.x + c * m, p.y + z * m)) v += 30 / (.3 + t); } if (v < best) { best = v; gx = p.x + c * r; gy = p.y + z * r; } } return [gx, gy]; };
function hushfang() { potions();
  const B = R.BOSSES.hushfang, i = I.still, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy - 7);
  while (!s.beaten.hushfang) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'still') { if (S.left(s, 'sword') < 120) { need({ [R.SWORDS[s.sword].fix]: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy - 5, 1); }
    const f = s.foes.find(f => f.kind === 'hushfang'), [gx, gy] = brains.hushfang(f, B, 'still', p.x, p.y), l = Math.hypot(gx - p.x, gy - p.y); S.act(s, 'a', { t: 'move', dx: l > .15 ? (gx - p.x) / l : 0, dy: l > .15 ? (gy - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } } if (s.time - from > 900) throw Error('hushfang ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`Hushfang falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
// The Snuffer: hit it while three lamps burn, relight the ones it blows out, step out of the breath and the lane.
function snuffer() { potions();
  const B = R.BOSSES.snuffer, i = I.court, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy - 5); const inn = (x, y) => S.isleAt(Math.floor(x), Math.floor(y)) === 'court';
  while (!s.beaten.snuffer) {
    if (!inn(p.x, p.y)) { if (S.left(s, 'sword') < 120) { need({ [R.SWORDS[s.sword].fix]: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy - 3, 1); }
    const f = s.foes.find(f => f.kind === 'snuffer'); let gx = p.x, gy = p.y; [gx, gy] = deeper(brains.snuffer(f, B, 'court', gx, gy), f, B, 'court');
    const l = Math.hypot(gx - p.x, gy - p.y); S.act(s, 'a', { t: 'move', dx: l > .15 ? (gx - p.x) / l : 0, dy: l > .15 ? (gy - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } } if (s.time - from > 900) throw Error('snuffer ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`the Snuffer falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
// The Long Dark: the three fights above, one after another.
function longdark() { potions();
  const i = I.last, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy - 5); let part = 0;
  while (!s.beaten.longdark) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'last') { if (S.left(s, 'sword') < 250) { need({ [R.SWORDS[s.sword].fix]: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy - 3, 1); }
    const f = s.foes.find(f => f.kind === 'longdark'), B = S.bossOf(f || { kind: 'longdark' }), [gx, gy] = deeper(brains[B.as](f, B, 'last', p.x, p.y), f, B, 'last'), l = Math.hypot(gx - p.x, gy - p.y); if (f && f.part !== part) { part = f.part; mark('  part ' + (part + 1)); }
    S.act(s, 'a', { t: 'move', dx: l > .15 ? (gx - p.x) / l : 0, dy: l > .15 ? (gy - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } } if (s.time - from > 1500) throw Error('longdark ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`the Long Dark falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
function farm(n) { need({ hoe: 1 }); walk(62, 74, 1); for (let y = 71; y < 77; y++) for (let x = 60; x < 65; x++) if (Object.keys(s.beds).length < 8 && !S.whyNotTill(s, x, y) && Math.hypot(x - p.x, y - p.y) < 3) act({ t: 'till', x, y });
  while (s.inv.wheat < n) { for (const k in s.beds) { const b = s.beds[k], x = k % R.W, y = k / R.W | 0; if (b.crop && b.t > 0) continue; if (!b.crop) need({ seed: 1 }); walk(x, y, 1); act(b.crop ? { t: 'harvest', x, y } : { t: 'sow', kind: 'wheat', x, y }); } idle(2); if (s.time > 99999) throw Error('farm'); } mark('wheat ' + n); }
// ---- the second half. The sixth upgrade, then the Greenwild and its keeper.
brains.greenkeeper = (f, B, isle, gx, gy) => { const C = I[isle]; if (!f || f.st === 'sleep') return [C.cx + .5, C.cy + 1]; if (f.st === 'open') return Math.hypot(p.x - f.x, p.y - f.y) > 1.6 ? [f.x, f.y] : [gx, gy]; const r = s.foes.filter(o => o.isle === isle && o.kind === 'kroot').sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; return r && Math.hypot(r.x - p.x, r.y - p.y) > 1.2 ? [r.x, r.y] : [gx, gy]; };
function greenkeeper() { potions();
  const B = R.BOSSES.greenkeeper, i = I.grove, from = s.time, h0 = hits, o0 = outs; bridge(i.cx, i.cy - 5);
  while (!s.beaten.greenkeeper) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'grove') { if (S.left(s, 'sword') < 250) { need({ leafgold: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy - 4, 1); }
    const f = s.foes.find(f => f.kind === 'greenkeeper'); let g = brains.greenkeeper(f, B, 'grove', p.x, p.y); const q = deeper(g, f, B, 'grove'); if (f?.st !== 'open' || (s.blasts || []).length) g = q; const l = Math.hypot(g[0] - p.x, g[1] - p.y);
    S.act(s, 'a', { t: 'move', dx: l > .15 ? (g[0] - p.x) / l : 0, dy: l > .15 ? (g[1] - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') outs++; } if (s.time - from > 1500) throw Error('greenkeeper ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`the Greenkeeper falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
function clover() { const at = S.SPOTS.clover, ask = give => { walk(at[0], at[1] + 1, 1.5); act({ t: 'help', id: 'clover', ...(give ? { give: true } : {}) }); }, ready = () => S.askOf(s, 'clover')?.ready; ask(); for (let n = 0; n < R.PEOPLE.clover.asks.length && !S.helped(s, 'clover'); n++) { const w = R.PEOPLE.clover.asks[n]; if (!ready()) { if (w.bring) need(w.bring); else if (w.do[0] === 'broke:thicket') while (!ready()) gather('vine', s.inv.vine + 1); else hunt('gpit', ready); } ask(1); } if (!S.helped(s, 'clover')) throw Error('clover ' + JSON.stringify([s.people, S.askOf(s, 'clover')])); mark('Clover helped, lamps ' + S.lamps(s)); }
var careful = false, mending = false; // clears a dark place before mining in it, as a person would
function greenwild() {
  careful = true;
  bridge(I.greenwild.cx - 4, I.greenwild.cy); walk(I.greenwild.cx, I.greenwild.cy, 3); shrine('greenwild'); hunt('gpit', () => !S.sealed(s, 'leafore'));
  need(R.TOOLS[10].cost); tool(); mark('leafgold pickaxe'); need(R.SWORDS[9].cost); blade(); clover(); if (S.dim(s, 'greenkeeper')) throw Error('lamps ' + S.lamps(s)); greenkeeper(); mark('GREENWILD DONE');
}
// ---- past the Greenwild
import fs0 from 'fs'; import { pack as pack0 } from '../js/save.js';
// Each place: raise the light, cross, solve the shrine, open the ore, make the gear, help the creature, win the fight.
const far = (f, x, y) => [x, y, Math.hypot(f.x - x, f.y - y)], openTo = f => Math.hypot(p.x - f.x, p.y - f.y) > 1.6 ? [f.x, f.y] : null;
brains.keelback = (f, B, isle, gx, gy) => { const C = I[isle]; if (!f || f.st === 'sleep' || f.st === 'wake') return [C.cx + .5, C.cy + 1.5]; if (f.st === 'open') return openTo(f) || [gx, gy]; const o = s.foes.find(o => o.kind === 'dud' && o.t < R.FOES.dud.hatch - .5); if (o) return Math.hypot(o.x - p.x, o.y - p.y) > 1.2 ? [o.x, o.y] : [gx, gy]; const l = Math.hypot(p.x - f.x, p.y - f.y) || 1; return l < 3.4 && f.st !== 'fire' ? [p.x + (C.cx + .5 - p.x) * .3 + (p.x - f.x) / l * 2, p.y + (C.cy + .5 - p.y) * .3 + (p.y - f.y) / l * 2] : [gx, gy]; };
brains.stormcrown = (f, B, isle, gx, gy) => { const C = I[isle]; if (!f || f.st === 'sleep' || f.st === 'wake') return [C.cx + .5, C.cy + 1.5]; if (f.st === 'open') return openTo(f) || [gx, gy]; if (f.wind) return [C.cx + .5 - f.wind.x * 3, C.cy + .5 - f.wind.y * 3]; const l = Math.hypot(p.x - f.x, p.y - f.y) || 1; return f.st === 'cast' ? [gx, gy] : l > 1.8 ? [f.x + (p.x - f.x) / l * 1.6, f.y + (p.y - f.y) / l * 1.6] : [gx, gy]; };
// Ores that have to be coaxed first.
const ringed = () => (s.blasts || []).find(b => Math.hypot(b.x - p.x, b.y - p.y) < b.r + .4), dodgeTo = (x, y) => { for (let r = 2; r < 5; r++) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, u = Math.floor(x + Math.cos(a) * r), v = Math.floor(y + Math.sin(a) * r); if (S.tileAt(s, u, v) && !s.nodes[S.key(u, v)]?.k && walk(u, v, .6)) return; } };
const LAMPS = [[-8, 0], [-3, -3], [3, -3], [3, 3], [-3, 3], [3, 0], [7, 0]];
const burn = (back) => { const l = Object.values(s.machines).filter(m => m.kind === 'stonelamp' && Math.abs(m.x - I.dark.cx) < 14 && Math.abs(m.y - I.dark.cy) < 11).sort((a, b) => back ? b.x - a.x : a.x - b.x); if (!back && l.every(m => (s.dark?.till[m.id] ?? 1e9) - s.time > 45)) return; for (const m of l) { if ((s.dark?.till[m.id] ?? 1e9) < s.time + 5) idle(1.6); walk(m.x, m.y, 1.5); } if (back) walk(I.dark.cx - 11, I.dark.cy, 1); };
var ways = {
  sunore(n) { let from = s.time; while (s.inv.sunore < n) { if (s.time - from > 1500) throw Error('sun ' + JSON.stringify(s.dark)); if (S.left(s, 'tool') < 8) act({ t: 'fix', kind: 'tool' }); if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'dark') walk(I.dark.cx - 10, I.dark.cy, 1.5); burn(); const l = Object.keys(S.MAP.nodes).map(Number).filter(k => S.MAP.nodes[k] === 'sunore' && !(s.nodes[k]?.t > 0) && S.tileAt(s, k % R.W, k / R.W | 0)).sort((a, b) => Math.hypot(a % R.W - p.x, (a / R.W | 0) - p.y) - Math.hypot(b % R.W - p.x, (b / R.W | 0) - p.y)); let ok = false; for (const k of l) if (walk(k % R.W, k / R.W | 0, 1.5)) { act({ t: 'mine', x: k % R.W, y: k / R.W | 0 }); let t = 0; while (!(s.nodes[k]?.t > 0) && t++ < 200) step(); idle(.6); ok = true; break; } if (!ok) idle(1); } burn(1); },
  thunderore(n) { const C = I.storm; let from = s.time; while (s.inv.thunderore < n) { if (s.time - from > 900) throw Error('storm ' + JSON.stringify(s.storm)); if (S.left(s, 'tool') < 8) act({ t: 'fix', kind: 'tool' }); if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'storm') walk(C.cx, C.cy + 2, 2);
    const b = ringed(); if (b) { dodgeTo(b.x, b.y); idle(.1); continue; } const hot = Object.keys(s.storm?.hot || {}).filter(k => !(s.nodes[k]?.t > 0)).map(Number).sort((a, b) => Math.hypot(a % R.W - p.x, (a / R.W | 0) - p.y) - Math.hypot(b % R.W - p.x, (b / R.W | 0) - p.y));
    if (hot.length && walk(hot[0] % R.W, hot[0] / R.W | 0, 1)) { act({ t: 'mine', x: hot[0] % R.W, y: hot[0] / R.W | 0 }); let t = 0; while (!(s.nodes[hot[0]]?.t > 0) && s.storm.hot[hot[0]] > 0 && t++ < 200 && !ringed()) step(); idle(.5); continue; }
    const o = [[-8, -2], [-4, 1], [3, -4], [5, 1]].map(([x, y]) => [C.cx + x + 1, C.cy + y + 1]).filter(([x, y]) => !(s.nodes[S.key(x - 1, y - 1)]?.t > 0) || !(s.nodes[S.key(x + 1, y - 1)]?.t > 0)).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0]; if (o) walk(o[0], o[1], .7); idle(.3); if (p.hp < 4) { dodgeTo(p.x, p.y); rest(); } } },
  twinore(n) { const C = I.twins, up = k => S.MAP.nodes[k] === 'twinore' && !(s.nodes[k]?.t > 0), other = k => S.key(2 * C.cx - k % R.W, k / R.W | 0); let from = s.time; const chip = k => { if (!walk(k % R.W, k / R.W | 0, 1)) return; act({ t: 'mine', x: k % R.W, y: k / R.W | 0 }); let t = 0; while (up(k) && t++ < 300) step(); };
    while (s.inv.twinore < n) { if (s.time - from > 1500) throw Error('twins ' + JSON.stringify(s.half)); if (S.left(s, 'tool') < 8) act({ t: 'fix', kind: 'tool' }); const l = Object.keys(S.MAP.nodes).map(Number).filter(k => up(k) && up(other(k))).sort((a, b) => Math.hypot(a % R.W - p.x, (a / R.W | 0) - p.y) - Math.hypot(b % R.W - p.x, (b / R.W | 0) - p.y)); if (!l.length) { idle(1); continue; } chip(l[0]); chip(other(l[0])); idle(1); } },
};
// Ways that don't rest on a wreck, since those sink.
const round = { mirror: ['storm', [18, 1], [34, 0]], dark: ['dark', [-62, -3], [-42, -2], [-17, 0]], ddeep: ['dark', [-17, -3], [-17, -8], [-8, -13], [13, -14]], dsun: ['dark', [-15, 0], [-15, 24]], fleet: ['fleet', [-18, 0]], fhold: ['fleet', [17, 0]], flagship: ['fleet', [-2, 5], [-2, 13]] }, way = (id, x, y) => { const Z = round[id]; if (Z) for (const [a, b] of Z.slice(1)) bridge(I[Z[0]].cx + a, I[Z[0]].cy + b); bridge(x, y); };
brains.twinswan = (f, B, isle, gx, gy) => { const C = I[isle], mid = C.cx + .5; if (!f || f.st === 'sleep' || f.st === 'wake') return [C.cx + .5, C.cy + 1.5]; if (f.st === 'open') return openTo(f) || [gx, gy]; if (f.flip) return [2 * mid - f.flip.x, f.flip.y]; if (f.seq) { const q = f.seq[Math.max(0, f.hit)], o = f.hit > 0 ? f.seq[f.hit - 1] : q ^ 1; return [mid + (o % 2 ? 1 : -1), C.cy + .5 + (o > 1 ? 1 : -1)]; } return f.st === 'dive' ? [gx, gy] : [mid, Math.max(C.cy - 2, Math.min(C.cy + 3, gy))]; };
const round0 = (f, x, y, r = 2.6) => { const u = (x + p.x) / 2 - f.x, v = (y + p.y) / 2 - f.y, l = Math.hypot(u, v) || 1; return Math.hypot(x - p.x, y - p.y) > 2 && l < r ? [f.x + (u || .1) / l * 4.4, f.y + v / l * 4.4] : [x, y]; };
const stood = { t: -9, x: 0, y: 0, till: 0, way: 1 };
const lightHome = f => { const k = f.spark; if (!k) return [f.x, f.y + 2.3]; let u = (k.by ? f.x : k.x) - p.x, v = (k.by ? f.y : k.y) - p.y, l = Math.hypot(u, v) || 1; u /= l; v /= l; for (const h of f.hunts) { const d = Math.hypot(p.x - h.x, p.y - h.y); if (d < 2.4 && !(h.t > 0)) { const c = (2.4 - d) * .9; u += (p.x - h.x) / d * c; v += (p.y - h.y) / d * c; } } if (s.time - stood.t > 1.5) { if (s.time - stood.t < 3 && s.time > stood.till && Math.hypot(p.x - stood.x, p.y - stood.y) < .6) { stood.till = s.time + 1; stood.way *= -1; } stood.t = s.time; stood.x = p.x; stood.y = p.y; } if (s.time < stood.till) [u, v] = [-v * stood.way, u * stood.way]; return [p.x + u * 2, p.y + v * 2]; };
const shade = (f, B) => { const l = B.bowls.map(([a, b]) => { const n = Math.hypot(a, b), r = n + .9; return [f.x + a / n * r, f.y + b / n * r]; }).sort((a, b) => Math.hypot(a[0] - p.x, a[1] - p.y) - Math.hypot(b[0] - p.x, b[1] - p.y))[0]; return Math.hypot(l[0] - p.x, l[1] - p.y) < .3 ? [p.x, p.y] : round0(f, ...l); };
brains.darksun = (f, B, isle, gx, gy) => { if (f?.st === 'last') return lightHome(f); if (f?.st === 'blaze') return shade(f, B); { const o = f && f.st !== 'dim' && s.foes.filter(o => o.kind === 'gloam').sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (o) return Math.hypot(o.x - p.x, o.y - p.y) > 1.2 ? round0(f, o.x, o.y) : [gx, gy]; } const C = I[isle], at = i => [C.cx + .5 + B.bowls[i][0], C.cy + .5 + B.bowls[i][1]], far = i => Math.hypot(at(i)[0] - p.x, at(i)[1] - p.y), side = i => { const [x, y] = at(i), l = Math.hypot(x - p.x, y - p.y); if (l < 1.2) return [gx, gy]; const u = (x + p.x) / 2 - f.x, v = (y + p.y) / 2 - f.y; const wide = orbiting(f) ? 5 : 4; return Math.hypot(u, v) < wide * .6 ? [f.x + (u || .1) * wide / (Math.hypot(u, v) || 1), f.y + v * wide / (Math.hypot(u, v) || 1)] : [x, y]; }; if (!f || f.st === 'sleep' || f.st === 'wake') return [C.cx + .5, C.cy + 2.4]; if (f.st === 'open') return Math.hypot(p.x - f.x, p.y - f.y) > 2.4 ? [f.x, f.y] : [gx, gy]; const by = l => l.sort((a, b) => far(a) - far(b))[0], lit = by([0, 1, 2, 3].filter(i => f.fire?.[i] > (f.st === 'dim' ? f.t : 0))), out = by([0, 1, 2, 3].filter(i => !(f.fire?.[i] > 0))); return f.st === 'dim' ? side(lit ?? out ?? 0) : side(out ?? lit ?? 0); };
const before = { // what a place needs built before its ore can be mined
  fleet() { const C = I.wrecks; for (const [a, b] of R.FAR.wrecks.at) { bridge(C.cx + a, C.cy + b + (b > 0 ? -3 : 2)); } mark('ways to the wrecks'); },
  mirror() { const C = I.twins; bridge(C.cx - 6, C.cy); bridge(C.cx + 6, C.cy); mark('a way between the halves'); },
  dark() { const C = I.dark; for (const [a, b] of LAMPS) { if (Object.values(s.machines).some(m => m.x === C.cx + a && m.y === C.cy + b)) continue; { const c = R.MACHINES.stonelamp.cost, n = LAMPS.length; if (!Object.keys(c).every(k => s.inv[k] >= c[k])) need(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * n]))); } burn(); if (!walk(C.cx + a, C.cy + b, 1.5)) throw Error('no way to ' + a + ',' + b + JSON.stringify([p.x - C.cx, p.y - C.cy, s.time, s.dark, s.inv.stonelamp, Object.values(s.machines).filter(m => m.kind === 'stonelamp').map(m => [m.x - C.cx, m.y - C.cy])])); if (!act({ t: 'machine', kind: 'stonelamp', x: C.cx + a, y: C.cy + b })) throw Error('lamp ' + a + ',' + b + ' ' + S.whyNotMachine(s, 'stonelamp', C.cx + a, C.cy + b)); idle(.3); } mark('lamps out'); },
};
function faceIt(Q) { potions();
  const i = I[Q.lair], B = R.BOSSES[Q.boss]; if (S.dim(s, Q.boss)) throw Error('lamps ' + S.lamps(s)); if ((s.inv.bread || 0) < 8) need({ bread: 8 }); way(Q.lair, i.cx, i.cy - 3); const from = s.time, h0 = hits, o0 = outs; let n = 0;
  while (!s.beaten[Q.boss]) {
    if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== Q.lair) { if (S.left(s, 'sword') < 250) { need({ [Q.metal]: 1 }); act({ t: 'fix', kind: 'sword' }); } walk(i.cx, i.cy - 2, 1); }
    const f = s.foes.find(f => f.kind === Q.boss); let g = brains[Q.boss](f, B, Q.lair, p.x, p.y); const q = deeper(g, f, B, Q.lair), hot = (s.blasts || []).length || orbiting(f) || besides(f).length; if (hot) g = q; if (f?.st === 'slam' && f.t < f.w - REACT && f.t < .7) { const l = Math.hypot(p.x - f.x, p.y - f.y) || 1, w = [f.x + (p.x - f.x) / l * 3.2, f.y + (p.y - f.y) / l * 3.2]; g = S.isleAt(Math.floor(w[0]), Math.floor(w[1])) === Q.lair ? w : [i.cx + .5, i.cy + .5]; }
    const l = Math.hypot(g[0] - p.x, g[1] - p.y); S.act(s, 'a', { t: 'move', dx: l > .15 ? (g[0] - p.x) / l : 0, dy: l > .15 ? (g[1] - p.y) / l : 0 });
    for (const e of tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') { outs++; falls++; packUp(); } } if (p.food < 6 && !(n++ % 40)) { const m = meals()[0]; if (m) act({ t: 'eat', kind: m }); } if (s.time - from > 1500) throw Error(Q.boss + ' ' + JSON.stringify([s.foes, p]));
  }
  S.act(s, 'a', { t: 'move', dx: 0, dy: 0 }); mark(`${R.FOES[Q.boss].name} falls in ${Math.round(s.time - from)} s, hurt ${hits - h0}, out ${outs - o0}`);
}
function befriend(Q) { const id = Q.who, at = S.SPOTS[id], ask = give => { walk(at[0], at[1] + 1, 1.5); act({ t: 'help', id, ...(give ? { give: true } : {}) }); }, ready = () => S.askOf(s, id)?.ready; ask(); for (let n = 0; n < 3 && !S.helped(s, id); n++) { const w = R.PEOPLE[id].asks[n]; if (!ready()) { if (w.bring) need(w.bring); else if (w.do[0].startsWith('broke:')) { const d = R.NODES[w.do[0].slice(6)].drop; while (!ready()) gather(d, s.inv[d] + 1); } else hunt(Q.den, ready); } ask(1); } if (!S.helped(s, id)) throw Error(id + JSON.stringify([s.people, S.askOf(s, id)])); mark(R.PEOPLE[id].name + ' helped, lamps ' + S.lamps(s)); }
const tryOut = id => { if (!process.env.TRY) return; idle(1); fs0.writeFileSync(`${process.env.TRY}${id}.json`, pack0(s)); }; // where the worlds in js/try come from
function visit(Q) { const t0 = s.time, sec = m => mark(`  ${m} at ${((s.time - t0) / 60).toFixed(1)} min`);
  if (!Q.early) { need(R.REPAIRS[Q.stage - 1].cost); walk(64, 67, 1); tryOut(Q.isle); if (!act({ t: 'repair' }) || s.stage !== Q.stage) throw Error('stage ' + Q.stage); mark('upgrade ' + Q.stage); sec('raised'); } else tryOut(Q.isle);
  way(Q.isle, I[Q.isle].cx - (Q.isle === 'dark' ? 10 : 0), I[Q.isle].cy); if (Q.isle === 'dark') before.dark(); sec('across'); if (Q.isle === 'dark') burn(); shrine(Q.isle); if (Q.isle === 'dark') burn(1); way(Q.den, I[Q.den].cx, I[Q.den].cy); hunt(Q.den, () => !S.sealed(s, Q.lock)); before[Q.isle]?.(); need(R.TOOLS[Q.tool].cost); tool(); mark(R.TOOLS[Q.tool].name); need(R.SWORDS[Q.sword].cost); blade(); befriend(Q); faceIt(Q); after[Q.isle]?.(Q); sec(Q.name + ' DONE'); }
const after = { dark() { const C = I.dsun; walk(C.cx, C.cy + 2, 1); const t0 = s.time; while (!(s.stats.sunAt > 0) && s.time - t0 < 60) idle(.5); if (!(s.stats.sunAt > 0)) throw Error('the sun ' + JSON.stringify(s.dark)); mark('the sun is lit, and everyone comes home'); } };
function beyond(to = 99) { careful = true; for (const Q of R.STEPS) if (!Q.early && s.stage < Q.stage && Q.stage <= to) { visit(Q); if (process.env.KEEPALL) fs0.writeFileSync(`${process.env.KEEPALL}${Q.stage}.json`, pack0(s)); } }
// After the two places the fire ring opens: the key, the Long Dark, and the beacon is lit.
const lastly = () => { need({ dawnkey: 1 }); mark('dawn key'); if (S.dim(s, 'longdark')) throw Error('lamps ' + S.lamps(s)); tryOut('last'); longdark(); need(R.REPAIRS[5].cost); walk(64, 67, 1); act({ t: 'repair' }); if (s.stage !== R.WON) throw Error('stage ' + s.stage); mark('BEACON LIT  ' + JSON.stringify(p.skills)); };
// ---- the start
const mill = () => { // put it where it reaches the most copper, as a player would
  let best = [0]; for (let y = I.quarry.cy - 7; y < I.quarry.cy + 7; y++) for (let x = I.quarry.cx - 8; x < I.quarry.cx + 8; x++) if (S.isleAt(x, y) === 'quarry' && !s.nodes[S.key(x, y)]) { let c = 0; for (const k in S.MAP.nodes) if (Math.hypot(k % R.W - x, (k / R.W | 0) - y) <= 1.6) c += { ore: 2, coal: 1.5 }[S.MAP.nodes[k]] || 0; if (c > best[0]) best = [c, x, y]; } if (Math.hypot(p.x - best[1] - .5, p.y - best[2] - .5) < .8) walk(best[1] + 1, best[2], .5); put('drill', best.slice(1), true); };
blade(); hunt('pit', () => !S.sealed(s, 'ironore') && s.inv.dust >= 2);
need(R.TOOLS[3].cost); tool(); mark('copper pickaxe'); satchel();
blade(); hunt('pit', () => s.inv.core >= 2); need(R.TOOLS[4].cost); tool(); mark('iron pickaxe'); if (s.stage) throw Error('the iron pickaxe comes first'); foreman(); need(R.REPAIRS[0].cost); walk(64, 67, 1); act({ t: 'repair' }); mark('repair 1'); if (all) { hunt('pit', () => s.inv.core >= 6); mill(); }
bridge(I.dunes.cx, I.dunes.cy); walk(I.dunes.cx, I.dunes.cy, 1); if (all) { for (const i of R.ISLETS) { bridge(i.cx, i.cy); walk(i.cx, i.cy, .5); } }
hunt('dpit', () => !S.sealed(s, 'tinore') && s.inv.amber >= 5); need({ tin: 6 }); if (all) { need(R.CRAFT.coat.in); toBench(); if (!act({ t: 'craft', kind: 'coat', n: 1 })) throw Error('coat'); mark('coat, hearts ' + S.heartsOf(s)); }
satchel(); shrine('quarry'); shrine('dunes'); swallower(); if (!s.inv.waterbucket) { need({ bucket: 1 }); const m = Object.values(s.machines).find(m => m.kind === 'ice'); walk(m.x, m.y, 1.5); act({ t: 'scoop', x: m.x, y: m.y }); mark('a bucket of water'); } need(R.REPAIRS[1].cost); walk(64, 67, 1); act({ t: 'repair' }); mark('repair 2'); if (all) { bridge(I.dunes.cx, I.dunes.cy); hunt('dpit', () => s.inv.amber >= 10); put('jar', [I.dunes.cx, I.dunes.cy]); }
if (process.argv[4] === 'all') { const wa = Object.values(s.machines).find(m => m.kind === 'ice'); need({ hoe: 1 }); for (const [x, y] of [[62, 73], [62, 74], [62, 75]]) { walk(62, 76, 1); if (!S.whyNotTill(s, x, y)) act({ t: 'till', x, y }); } need({ seed: 3 }); walk(62, 76, 1); for (const k in s.beds) act({ t: 'sow', kind: 'wheat', x: k % R.W, y: k / R.W | 0 }); while (Object.values(s.beds).some(b => b.crop && b.t > 0)) step(); for (const k in s.beds) { walk(k % R.W, k / R.W | 0, 1); act({ t: 'harvest', x: k % R.W, y: k / R.W | 0 }); } idle(1); mark('harvested ' + s.inv.wheat + ' farming ' + p.skills.farming); }
need({ rod: 1 }); mark('rod'); bridge(I.reef.cx, I.reef.cy); walk(I.reef.cx, I.reef.cy, 1); let casts = 0;
const shore = (() => { for (const k of S.reachSet(s)) { const x = k % R.W, y = k / R.W | 0; if (S.isleAt(x, y) === 'reef' && !S.tileAt(s, x - 1, y) && !S.tileAt(s, x - 2, y)) return [x, y]; } })(); walk(...shore, .5);
while (s.inv.pearl < 2) { act({ t: 'cast', x: shore[0] - 1.5, y: shore[1] + .5 }); casts++; let n = 0; while (!p.line?.bite && n++ < 400) step(); idle(Math.min(.9, .35 * SLOW)); act({ t: 'reel' }); fight(); } mark(`pearls after ${casts} casts, fishing ${p.skills.fishing}`);
bridge(I.marsh.cx, I.marsh.cy); walk(I.marsh.cx, I.marsh.cy, 1); mark('marsh'); hunt('dpit', () => s.inv.amber >= 4); { const f = find('furnace'); put('pot', [f.x, f.y]); } need(R.TOOLS[5].cost); tool(); mark('bronze pickaxe'); blade(); if (all) delve('quarry');
bridge(I.bar.cx, I.bar.cy); walk(I.bar.cx, I.bar.cy, 1); blade();
hunt('flats', () => !S.sealed(s, 'wreck') && s.inv.shell >= 3); satchel(); shrine('reef'); shrine('marsh'); cobb(); tidecap(); angle('reef', 8); { const f = find('furnace'); put('compressor', [f.x, f.y]); } smelt('oil', 4); need({ coil: 4, sail: 2 }); need(R.REPAIRS[2].cost); walk(64, 67, 1); act({ t: 'repair' }); mark('repair 3');
if (all) { bridge(I.hollow.cx, I.hollow.cy - 5); hunt('hollow', () => s.inv.spark >= 3); }
if (s.inv.fish < 10) angle('reef', 12); hunt('flats', () => s.inv.shell >= 8); need(R.TOOLS[6].cost); tool(); mark('silver pickaxe'); if (all) delve('dunes');
careful = true; // the Storm Ledge with a silver blade: clear it before mining, as a person would
bridge(I.peaks.cx, I.peaks.cy); mark('peaks'); potions(); hunt('ppit', () => !S.sealed(s, 'stormore') && s.inv.feather >= 2); need(R.TOOLS[7].cost); tool(); mark('stormite pickaxe'); blade(); need({ skysteel: 8 }); mark('skysteel'); topplestone(); if (all) delve('reef');
bridge(I.garden.cx, I.garden.cy); hunt('garden', () => !S.sealed(s, 'court')); need({ petal: 6 }); shrine('garden'); if (S.dim(s, 'snuffer')) { bridge(I.peaks.cx, I.peaks.cy); shrine('peaks'); } snuffer();
need(R.REPAIRS[3].cost); walk(64, 67, 1); act({ t: 'repair' }); mark('repair 4');
bridge(I.frost.cx, I.frost.cy); hunt('fpit', () => !S.sealed(s, 'rimeore') && s.inv.frostcore >= 2); need(R.TOOLS[8].cost); tool(); mark('rime pickaxe'); blade(); if (all) delve('peaks');
hushfang(); bridge(I.ember.cx, I.ember.cy); { const h = p.hp, o = outs; blade(); mark('hearts on the Ember ' + h + ' to ' + p.hp + ', out ' + (outs - o)); } if (all) delve('frost'); hunt('epit', () => !S.sealed(s, 'crucible')); if (all) delve('ember'); hunt('epit', () => s.inv.embercore >= 6); need(R.TOOLS[9].cost); tool(); mark('emberite pickaxe'); need(R.REPAIRS[4].cost); mark('all for the fire ring'); walk(64, 67, 1); tryOut('greenwild'); act({ t: 'repair' }); if (s.stage !== 5) throw Error('the fire ring'); mark('repair 5'); farm(12); need({ reed: 6 }); if (s.inv.fish < 8) angle('reef', 8); need({ oil: 4 }); if (!S.blessed(s, 'peaks')) shrine('peaks'); shrine('frost'); shrine('ember'); mark('lamps ' + S.lamps(s)); greenwild(); visit(R.STEPS[0]); lastly(); if (process.env.KEEP) (await import('fs')).writeFileSync(process.env.KEEP, (await import('../js/save.js')).pack(s)); if (all) beyond();
console.log(log.join('\n')); console.log('potions brewed', brewed, 'drunk', sips, 'gathering', Math.round(spent), 's, sent home', falls); console.log('meals', ate, 'starved', Math.round(starved), 's'); console.log('chests', crates().length, 'trips', stows, 'mended', fixes, 'placed', s.stats.placed, 'gathered', s.stats.gathered, 'save bytes', JSON.stringify(s).length);
export { s };
