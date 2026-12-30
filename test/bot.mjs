// Plays the real rules from start to finish using only the actions a player has.
import * as S from '../js/sim.js'; import * as R from '../js/rules.js';
const s = S.newWorld(+process.argv[2] || 5), p = S.join(s, 'a'), dt = 1 / 20, SLOW = +process.argv[3] || 1, log = [];
let fixes = 0; const mark = m => log.push(`${(s.time / 60).toFixed(1)}m  ${m}`);
const go = (evs) => { for (const e of evs) if (e.e === 'found' || e.e === 'gift') mark(e.e + ' ' + (e.isle || e.id)); };
const step = () => { go(S.tick(s, dt)); if (s.time > 7200) { console.log(log.join('\n')); throw Error('stuck ' + JSON.stringify({ inv: s.inv, p, goal: S.goal(s) })); } };
const act = a => { const ev = S.act(s, 'a', a); go(ev); return !ev.some(e => e.e === 'no') };
function path(tx, ty, r = 1) {
  const st = S.key(Math.floor(p.x), Math.floor(p.y)), prev = new Map([[st, -1]]), q = [st];
  while (q.length) { const k = q.shift(), x = k % R.W, y = k / R.W | 0;
    if (Math.hypot(x - tx, y - ty) <= r) { const o = []; for (let c = k; c !== -1; c = prev.get(c)) o.unshift(c); return o; }
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = S.key(x + a, y + b); if (!prev.has(n) && S.tileAt(s, x + a, y + b) && !S.isBeacon(x + a, y + b)) { prev.set(n, k); q.push(n); } } }
  return null;
}
function walk(tx, ty, r = 1) {
  const o = path(tx, ty, r); if (!o) return false;
  for (const k of o) { const gx = k % R.W + .5, gy = (k / R.W | 0) + .5; let n = 0; while (Math.hypot(p.x - gx, p.y - gy) > .45 && n++ < 60) { act({ t: 'move', dx: gx - p.x, dy: gy - p.y }); step(); } }
  act({ t: 'move', dx: 0, dy: 0 }); return true;
}
const idle = sec => { for (let t = 0; t < sec; t += dt) step(); };
function gather(item, n) {
  if (s.tool && S.left(s, 'tool') < 8 && act({ t: 'fix', kind: 'tool' })) fixes++;
  while (s.inv[item] < n) {
    const pk = Object.values(s.machines).find(m => m.kind === 'picker' && m.store[item] >= 4); if (pk && walk(pk.x, pk.y, 1)) { idle(.1); if (s.inv[item] >= n) break; }
    const got = s.drops.find(d => d.item === item && d.age > 1.5); if (got && walk(Math.floor(got.x), Math.floor(got.y), 1)) idle(.6);
    if (item === 'wood' && s.inv.sapling && Object.values(s.nodes).filter(n => n.planted).length < 4) { walk(20, 58, 2); let done = false; for (let y = 55; y < 61 && !done; y += 2) for (let x = 19; x < 25 && !done; x += 2) if (!S.whyNotPlant(s, x, y)) { walk(x, y, 2); done = act({ t: 'plant', x, y }); } }
    const c = Object.keys(s.nodes).filter(k => { const N = s.nodes[k]; return N.k && N.t <= 0 && R.NODES[N.k].drop === item && R.NODES[N.k].tool <= s.tool; })
      .map(k => [Math.hypot(k % R.W - p.x, (k / R.W | 0) - p.y), +k]).sort((a, b) => a[0] - b[0]);
    let ok = false;
    for (const [, k] of c.slice(0, 6)) if (walk(k % R.W, k / R.W | 0, 1)) { let t = 0; act({ t: 'mine', x: k % R.W, y: k / R.W | 0 }); while (s.nodes[k]?.t <= 0 && t++ < 400) step(); idle(.9); ok = true; break; }
    if (!ok) idle(1);
  }
}
const need = cost => { for (let again = true; again;) { again = false; for (const i in cost) if (s.inv[i] < cost[i]) { again = true; if (R.CRAFT[i]) craft(i, cost[i]); else if (i === 'copper' || i === 'glass') smelt(i, cost[i]); else gather(i, cost[i]); } } };
const find = k => Object.values(s.machines).find(m => m.kind === k);
function smelt(what, n) { const r = R.RECIPES[what], f = find('furnace'), c = n - s.inv[what]; act({ t: 'recipe', id: f.id, recipe: what }); const cost = {}; for (const i in r.in) cost[i] = r.in[i] * c; need(cost); walk(f.x, f.y, 1); act({ t: 'load', id: f.id, n: c }); while (s.inv[what] < n && (f.queue || S.stored(f))) step(); }
const toBench = () => { const b = Object.values(s.machines).filter(m => m.kind === 'bench').sort((a, z) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(z.x - p.x, z.y - p.y))[0]; walk(b.x, b.y, 1); };
function craft(k, n) { const C = R.CRAFT[k], c = Math.ceil((n - s.inv[k]) / C.n), r = {}; for (const i in C.in) r[i] = C.in[i] * c; need(r); idle(.8 * SLOW); if (!C.hand) toBench(); if (!act({ t: 'craft', kind: k, n: c })) throw Error('craft ' + k); }
const tool = () => { toBench(); if (!act({ t: 'tool' })) throw Error('tool'); };
function put(kind, near) { need(R.MACHINES[kind].cost); idle(3 * SLOW); walk(near[0], near[1], 1);
  for (let r = 1; r < 6; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const a = Math.floor(p.x) + x, b = Math.floor(p.y) + y; if (!S.whyNotMachine(s, kind, a, b) && act({ t: 'machine', kind, x: a, y: b })) { mark('built ' + kind); return; } } throw Error('no room ' + kind); }
function bridge(tx, ty) { // greedy: straight line from the closest reachable tile
  let guard = 0;
  while (guard++ < 200) {
    const reach = S.reachSet(s); if (reach.has(S.key(tx, ty))) return;
    let best = null; for (const k of reach) { const x = k % R.W, y = k / R.W | 0, d = Math.abs(x - tx) + Math.abs(y - ty); if (!best || d < best[0]) best = [d, x, y]; }
    const [, x, y] = best, dx = tx - x, dy = ty - y; const c = Math.abs(dy) >= Math.abs(dx) ? [x, y + Math.sign(dy)] : [x + Math.sign(dx), y];
    const kind = 'rock';
    need(R.TILES[kind].cost); walk(x, y, 3); idle(.4 * SLOW); if (!act({ t: 'tile', kind, x: c[0], y: c[1] })) throw Error('cannot place ' + kind + c + S.whyNotTile(s, kind, ...c));
  }
}
const I = R.ISLANDS;
idle(5 * SLOW); put('bench', [20, 58]); need(R.TOOLS[1].cost); tool(); mark('wooden pickaxe');
walk(24, 59, .5); mark('chest'); walk(23, 60, .5); idle(2 * SLOW); if (!act({ t: 'machine', kind: 'lava', x: 22, y: 60 }) || !act({ t: 'machine', kind: 'ice', x: 24, y: 60 })) throw Error('generator'); while (!s.made) step(); mark('generator');
need(R.TOOLS[2].cost); tool(); mark('stone tools');
bridge(22, 51); walk(22, 51, .5); bridge(I.quarry.cx, I.quarry.cy); walk(I.quarry.cx, I.quarry.cy, 1);
put('furnace', [I.quarry.cx, I.quarry.cy]); put('bench', [I.quarry.cx, I.quarry.cy]);
if (process.argv[4] !== 'rush') { if (process.argv[4] !== 'picker') { need(R.TOOLS[3].cost); tool(); mark('copper tools'); } if (process.argv[4] !== 'tools') { // put it where it reaches the most copper, as a player would
  let best = [0]; for (let y = 28; y < 42; y++) for (let x = 20; x < 36; x++) if (S.isleAt(x, y) === 'quarry' && !s.nodes[S.key(x, y)]) { let c = 0; for (const k in S.MAP.nodes) if (Math.hypot(k % R.W - x, (k / R.W | 0) - y) <= 2.5) c += { ore: 2, coal: 1.5, rock: .5 }[S.MAP.nodes[k]] || 0; if (c > best[0]) best = [c, x, y]; } put('picker', best.slice(1)); } }
need(R.REPAIRS[0].cost); walk(22, 51, 1); act({ t: 'repair' }); mark('repair 1');
if (process.argv[4] === 'picker') { need(R.TOOLS[3].cost); tool(); mark('copper tools'); }
bridge(I.dunes.cx, I.dunes.cy); walk(I.dunes.cx, I.dunes.cy, 1);
if (process.argv[4] === 'all') { put('jar', [I.dunes.cx, I.dunes.cy]); put('kite', [I.quarry.cx, I.quarry.cy]); need(R.TOOLS[4].cost); tool(); mark('glass tools'); for (const i of R.ISLETS) { bridge(i.cx, i.cy); walk(i.cx, i.cy, .5); } }
need(R.REPAIRS[1].cost); walk(22, 51, 1); act({ t: 'repair' }); mark('repair 2');

// south: rod and pearls at the Reef, sword and sparks in the Hollow
if (process.argv[4] === 'all') { const wa = Object.values(s.machines).find(m => m.kind === 'ice'); need({ hoe: 1 }); for (const [x, y] of [[20, 57], [20, 58], [20, 59]]) { walk(20, 60, 1); if (!S.whyNotTill(s, x, y)) act({ t: 'till', x, y }); } need({ seed: 3 }); walk(20, 60, 1); for (const k in s.beds) act({ t: 'sow', kind: 'wheat', x: k % R.W, y: k / R.W | 0 }); while (Object.values(s.beds).some(b => b.crop && b.t > 0)) step(); for (const k in s.beds) { walk(k % R.W, k / R.W | 0, 1); act({ t: 'harvest', x: k % R.W, y: k / R.W | 0 }); } idle(1); mark('harvested ' + s.inv.wheat + ' farming ' + p.skills.farming); }
need({ rod: 1 }); mark('rod'); bridge(I.reef.cx, I.reef.cy); walk(I.reef.cx, I.reef.cy, 1); let casts = 0;
const shore = (() => { for (const k of S.reachSet(s)) { const x = k % R.W, y = k / R.W | 0; if (S.isleAt(x, y) === 'reef' && !S.tileAt(s, x - 1, y) && !S.tileAt(s, x - 2, y)) return [x, y]; } })(); walk(...shore, .5);
while (s.inv.pearl < 2) { act({ t: 'cast', x: shore[0] - 1.5, y: shore[1] + .5 }); casts++; let n = 0; while (!p.line?.bite && n++ < 400) step(); idle(Math.min(.9, .35 * SLOW)); act({ t: 'reel' }); } mark(`pearls after ${casts} casts, fishing ${p.skills.fishing}`);
need({ gear: 2 }); { const T = R.SWORDS[1].cost; need(T); toBench(); if (!act({ t: 'sword' })) throw Error('sword'); } need(R.SWORDS[2].cost); toBench(); act({ t: 'sword' }); mark('stone sword');
bridge(I.hollow.cx, I.hollow.cy - 5); let outs = 0; const old = go; let hits = 0;
while (s.inv.spark < 8) { if (S.isleAt(Math.floor(p.x), Math.floor(p.y)) !== 'hollow') walk(I.hollow.cx, I.hollow.cy - 1, 1); const f = s.foes.map(f => [Math.hypot(f.x - p.x, f.y - p.y), f]).sort((a, b) => a[0] - b[0])[0]; const d = s.drops.find(d => d.item === 'spark');
  let dx = 0, dy = 0; if (f && f[0] < 3 && f[1].st === 'wind' && f[1].t < .45) { dx = -f[1].dy; dy = f[1].dx; } else if (f) { const l = f[0]; if (l > 1.4) { dx = (f[1].x - p.x) / l; dy = (f[1].y - p.y) / l; } } else if (d) { dx = d.x - p.x; dy = d.y - p.y; }
  S.act(s, 'a', { t: 'move', dx, dy }); for (const e of S.tick(s, dt)) { if (e.e === 'hurt') hits++; if (e.e === 'out') outs++; } if (s.time > 7200) throw Error('stuck in hollow'); } S.act(s, 'a', { t: 'move', dx: 0, dy: 0 });
mark(`sparks: ${s.kills} kills, hurt ${hits}, out ${outs}, combat ${p.skills.combat}`);
need(R.REPAIRS[2].cost); walk(22, 51, 1); act({ t: 'repair' }); if (s.stage !== 3) throw Error('stage'); mark('BEACON LIT  ' + JSON.stringify(p.skills));
console.log(log.join('\n')); console.log('mended', fixes, 'placed', s.stats.placed, 'gathered', s.stats.gathered, 'save bytes', JSON.stringify(s).length);
export { s };
