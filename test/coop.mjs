// Two players in one world, without a network: messages go through a pretend connection with delay and loss.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import { CoopHost, GuestHost, guestId, wire, okAction, diff, apply, VERSION } from '../js/coop.js'; import { pack, unpack } from '../js/save.js';
let now = 0; const mail = [];
const pipes = (lag, loss) => { const make = () => ({ onmessage: null, sent: 0, bytes: 0, send(m) { this.sent++; const t = JSON.stringify(m); this.bytes += t.length; this.big = Math.max(this.big || 0, t.length); if (loss() && m.k !== 'bye') return true; mail.push([now + lag, () => this.to.onmessage?.(JSON.parse(t))]); return true; }, close() { this.onmessage = null; } }); const a = make(), b = make(); a.to = b; b.to = a; return [a, b]; };
const world = () => { const s = S.newWorld(7); S.join(s, 'p1'); return s; };
function pair(lag = .12, loss = () => false, s = world()) { const [a, b] = pipes(lag, loss), said = [], h = new CoopHost(s, 'p1', a, w => said.push('h:' + w)), g = new GuestHost(guestId('abc-123-def'), b, (w, y) => said.push('g:' + w + (y || ''))); g.hi(); return { h, g, a, b, said, he: [], ge: [] }; }
const deliver = () => { for (let i = 0; i < mail.length; i++) if (mail[i][0] <= now) { mail.splice(i--, 1)[0 + 0][1](); } };
function run(x, secs, each) { for (let t = 0; t < secs; t += 1 / 30) { now += 1 / 30; deliver(); each?.(); x.he.push(...x.h.step(1 / 30)); x.ge.push(...x.g.step(1 / 30)); } }
// The two sides agree, apart from countdowns, which may differ by a little.
// Something is always growing, so give the news a few moments to arrive.
function same(x) { let d; for (let i = 0; i < 250; i++) { if (!(d = gap(x))) return; run(x, .1); } assert.fail(JSON.stringify(d).slice(0, 600)); }
function gap(x) { const id = x.g.me, a = wire(x.h.state, id), b = wire(x.g.state, id); for (const o of [a, b]) { delete o.drift; for (const d of o.drops) delete d.age; for (const p of Object.values(o.players)) for (const k of ['x', 'y', 'swing', 'cold', 'ride', 'vent']) delete p[k]; for (const f of o.foes) { delete f.x; delete f.y; } } return diff(b, a); }
const act = (x, a) => x.g.send(x.g.me, a), G = x => x.g.state.players[x.g.me], HG = x => x.h.state.players[x.g.me];
const walk = (x, tx, ty, secs = 6) => { run(x, secs, () => { const p = G(x), dx = tx - p.x, dy = ty - p.y, l = Math.hypot(dx, dy); act(x, { t: 'move', dx: l < .08 ? 0 : dx / Math.max(l, .3), dy: l < .08 ? 0 : dy / Math.max(l, .3) }); }); act(x, { t: 'move', dx: 0, dy: 0 }); };

for (const [lag, rate] of [[.05, 0], [.15, 0], [.12, .08]]) {
  let r = 1; const x = pair(lag, () => (r = r * 16807 % 2147483647) / 2147483647 < rate); run(x, rate ? 12 : 1); assert(x.said.includes('g:ready')); assert(x.said.includes('h:joined')); assert.deepEqual(Object.keys(x.h.state.players), ['p1', x.g.me]);
  // the guest walks to the tree and chops it: the host's world changes and the guest sees it
  const [tx, ty] = R.HOME.tree; walk(x, tx + .5, ty + 1.5); for (let i = 0; i < 6 && !x.h.state.inv.wood; i++) { act(x, { t: 'mine', x: tx, y: ty }); run(x, 3); } run(x, 6); assert(x.h.state.inv.wood > 0, 'wood arrives'); if (!rate) { same(x); assert.equal(x.g.state.inv.wood, x.h.state.inv.wood); assert(x.ge.some(e => e.e === 'hit' && e.who === x.g.me)); }
  assert(Math.hypot(G(x).x - HG(x).x, G(x).y - HG(x).y) < .4, 'positions agree');
  // both spend from the same bag: planks by the guest, sticks by the host
  x.h.state.inv.wood = 40; run(x, 1); act(x, { t: 'craft', kind: 'plank', n: 3 }); run(x, 1.5); if (!rate) assert(x.h.state.inv.plank > 0); x.h.send('p1', { t: 'craft', kind: 'stick', n: 1 }); run(x, 12); same(x);
  // land laid by either shows on both sides
  Object.assign(x.h.state.inv, { stone: 30, copper: 30, coal: 9 }); run(x, rate ? 9 : 2); const kind = R.PLACE.stone[1], q = (() => { const s = x.g.state, p = G(x); for (let b = -5; b < 6; b++) for (let a = -5; a < 6; a++) if (!S.whyNotTile(s, kind, Math.floor(p.x) + a, Math.floor(p.y) + b)) return [Math.floor(p.x) + a, Math.floor(p.y) + b]; })(); assert(q); for (let i = 0; i < 4 && !x.h.state.tiles[S.key(...q)]; i++) { act(x, { t: 'tile', kind, x: q[0], y: q[1] }); run(x, 1); } run(x, rate ? 14 : 2); assert.equal(x.h.state.tiles[S.key(...q)], kind); assert.equal(x.g.state.tiles[S.key(...q)], kind); same(x);
}
{ // what the new creatures carry reaches the second player: thread, lightning, cloud, wall, hurry and embers
  const { KIN } = await import('../js/kin.js'); let bytes = 0; for (const id in KIN) { const x = pair(); run(x, 2); const s = x.h.state, I = R.ISLANDS[id]; for (const l in R.LOCKS) s.locks[l] = 99; s.foeT = { [id]: Object.fromEntries(Object.keys(R.FOES).map(k => [k, 1e9])) }; for (const p of Object.values(s.players)) { p.x = I.cx + .5; p.y = I.cy + .5; p.safe = 1e6; } x.h.warp?.(); s.sword = 0; const kinds = [...Object.keys(KIN[id]), Object.keys(I.foes)[0]]; run(x, 1);
    kinds.flatMap(k => k === 'sparkimp' || k === 'gnat' ? [k, k] : [k]).forEach((k, i) => s.foes.push({ id: s.nextId++, isle: id, kind: k, x: I.cx + .5 + Math.cos(i * 1.3) * 2.6, y: I.cy + .5 + Math.sin(i * 1.3) * 2.6, hp: Math.max(1, R.FOES[k].hp - 1), shield: 0, st: 'chase', t: i * .3, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 })); const b0 = x.a.bytes, saw = { h: new Set(), g: new Set() };
    run(x, 10, () => { for (const [w, st] of [['h', s], ['g', x.g.state]]) for (const f of st.foes) for (const k of ['arc', 'ash', 'link', 'cloud', 'face']) if (f[k]) saw[w].add(k); for (const [w, st] of [['h', s], ['g', x.g.state]]) for (const f of st.foes) if (f.fast > st.time) saw[w].add('fast'); }); assert.deepEqual([...saw.g].sort(), [...saw.h].sort(), id); bytes = Math.max(bytes, (x.a.bytes - b0) / 10); run(x, 1); assert.deepEqual(x.g.state.foes.map(f => f.id).sort(), s.foes.map(f => f.id).sort(), id); assert(!x.said.includes('g:lost')); if (id === 'ppit') assert(saw.g.has('arc')); if (id === 'flats') assert(saw.g.has('link')); if (id === 'garden') assert(saw.g.has('cloud')); if (id === 'fpit') assert(saw.g.has('face')); }
  console.log(`new creatures online ok, at most ${Math.round(bytes)} bytes a second`); }
{ // a guest picks an older pickaxe and moves things about; only their own hand changes
  const x = pair(); run(x, 4); const s = x.h.state; s.tool = 2; run(x, 4); assert.equal(G(x).inv?.tool1 ?? x.g.state.inv.tool1, 1); x.g.send(x.g.me, { t: 'hold', item: 'tool1' }); run(x, 4); assert.equal(HG(x).pick, 1); assert.equal(G(x).pick, 1); assert.equal(S.held(s, s.players.p1, 'tool'), 2);
  const a = s.bag.indexOf('tool1'); x.g.send(x.g.me, { t: 'swap', a, b: 20 }); run(x, 4); assert.equal(x.g.state.bag[20], 'tool1'); s.machines[90] = { id: 90, kind: 'crate', x: Math.floor(HG(x).x) + 1, y: Math.floor(HG(x).y), box: {}, store: {} }; s.inv.stone = 5; run(x, 4); x.g.send(x.g.me, { t: 'stow', id: 90, item: 'stone' }); run(x, 4); assert.equal(x.g.state.machines[90].box.stone, 5); assert.equal(x.g.state.inv.stone, 0); console.log('guest tools ok');
}
{ // nobody doing anything costs almost nothing
  const x = pair(); run(x, 40); const a = x.a.sent, b = x.b.sent; run(x, 120); console.log('idle, two minutes: host sent', x.a.sent - a, 'guest sent', x.b.sent - b, '| first message', x.a.big, 'bytes'); assert(x.a.sent - a < 130 && x.b.sent - b < 25);
  // busy: both walking about without a rest
  let t = 0; const a2 = x.a.sent, b2 = x.b.sent; run(x, 60, () => { t += 1 / 30; act(x, { t: 'move', dx: Math.cos(t), dy: Math.sin(t) }); x.h.send('p1', { t: 'move', dx: Math.sin(t), dy: Math.cos(t) }); }); console.log('busy, one minute: host sent', x.a.sent - a2, 'guest sent', x.b.sent - b2); assert(x.a.sent - a2 <= 310 && x.b.sent - b2 <= 310);
}
{ // leaving keeps skills for next time, in the save too, and no lantern is left standing about
  const x = pair(); run(x, 1); HG(x).skills.mining = 44; x.h.state.players.p1.skills.mining = 5; run(x, 1); assert.equal(G(x).skills.mining, 44); x.g.stop(); run(x, 1); assert(x.said.includes('h:left')); assert.deepEqual(Object.keys(x.h.state.players), ['p1']);
  const w = unpack(pack(x.h.state)).s; assert.deepEqual(Object.keys(w.players), ['p1']); assert.equal(w.guests[x.g.me].skills.mining, 44); const y = pair(.1, () => false, w); run(y, 1); assert.equal(HG(y).skills.mining, 44); assert.equal(w.guests[y.g.me], undefined);
  // saving while a friend is here gives the same
  const v = unpack(pack(w)).s; assert.deepEqual(Object.keys(v.players), ['p1']); assert.equal(v.guests[y.g.me].skills.mining, 44);
  // the host goes away: the guest is told, and back again
  y.h.pause(true); run(y, 1); assert(y.said.includes('g:paused')); y.h.pause(false); run(y, 1); assert(y.said.includes('g:back')); y.h.stop(); run(y, 1); assert(y.said.includes('g:overbye')); assert.deepEqual(Object.keys(w.players), ['p1']);
}
{ // a guest who falls silent is let go after a while; a third player is turned away; a stranger's version is refused
  const x = pair(); run(x, 1); const got = []; x.a.to = { onmessage: m => got.push(m) }; x.h.hear({ k: 'hi', from: 'g_zzzz9', v: VERSION }); x.h.hear({ k: 'hi', from: 'g_yyyy9', v: 'old' }); run(x, 1); assert(got.some(m => m.k === 'no' && m.why === 'full')); assert(got.some(m => m.k === 'no' && m.why === 'version')); x.b.to = { onmessage() {} }; run(x, 40); assert(x.said.includes('h:left'));
}
{ // a drop between two players goes to one of them
  const x = pair(); run(x, 1); const w = x.h.state, p = w.players.p1; x.h.state.drops.push({ item: 'wood', n: 1, x: p.x + 1, y: p.y, age: 1 }); HG(x).x = p.x + 2; HG(x).y = p.y; x.h.to = [p.x + 2, p.y]; const had = w.inv.wood; for (let i = 0; i < 60; i++) { now += 1 / 30; x.h.step(1 / 30); } assert.equal(w.inv.wood, had + 1);
}
{ // gates and falls: when the host's world moves the guest, the guest's screen follows
  const x = pair(); run(x, 1); x.h.state.inv.homespark = 1; walk(x, 21.5, 58.5, 2); run(x, 1); const p = HG(x); act(x, { t: 'home' }); run(x, 2); assert(Math.hypot(G(x).x - R.SPAWN.x, G(x).y - R.SPAWN.y) < .8, 'home'); assert(Math.hypot(HG(x).x - G(x).x, HG(x).y - G(x).y) < .3); walk(x, R.SPAWN.x + 1, R.SPAWN.y, 2); assert(Math.hypot(HG(x).x - G(x).x, HG(x).y - G(x).y) < .3, 'walks on afterwards');
}
{ // nonsense from a guest changes nothing and breaks nothing
  const x = pair(); run(x, 1); const before = JSON.stringify(x.h.state.inv); for (const a of [null, 5, {}, { t: 'tile', kind: '__proto__', x: 1, y: 1 }, { t: 'machine', kind: 'constructor', x: 20, y: 58 }, { t: 'craft', kind: 'toString', n: 5 }, { t: 'craft', kind: 'plank', n: Infinity }, { t: 'load', id: 'hasOwnProperty', n: 5 }, { t: 'mine', x: {}, y: [] }, { t: 'eat', kind: 'valueOf' }, { t: 'travel', id: 'constructor', to: 1 }]) x.h.hear({ k: 'g', from: x.g.me, p: [1e9, NaN, 0, 0, 7, x.h.epoch], a: [a] }); x.h.hear({ k: 'g', from: 'p1', a: [{ t: 'repair' }] }); x.h.hear('hi'); run(x, 1); assert.equal(JSON.stringify(x.h.state.inv), before); assert(!okAction({ t: 'craft', kind: 'constructor' })); const o = {}; apply(o, JSON.parse('{"__proto__":{"bad":1}}')); assert.equal({}.bad, undefined); assert.equal(o.bad, undefined);
}
console.log('coop ok');
