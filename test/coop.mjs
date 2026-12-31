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
const GB = x => HG(x).own.inv; // the friend's own bag, as the host keeps it
const walk = (x, tx, ty, secs = 6) => { run(x, secs, () => { const p = G(x), dx = tx - p.x, dy = ty - p.y, l = Math.hypot(dx, dy); act(x, { t: 'move', dx: l < .08 ? 0 : dx / Math.max(l, .3), dy: l < .08 ? 0 : dy / Math.max(l, .3) }); }); act(x, { t: 'move', dx: 0, dy: 0 }); };

for (const [lag, rate] of [[.05, 0], [.15, 0], [.12, .08]]) {
  let r = 1; const x = pair(lag, () => (r = r * 16807 % 2147483647) / 2147483647 < rate); run(x, rate ? 12 : 1); assert(x.said.includes('g:ready')); assert(x.said.includes('h:joined')); assert.deepEqual(Object.keys(x.h.state.players), ['p1', x.g.me]);
  // the guest walks to the tree and chops it: the host's world changes and the guest sees it
  const [tx, ty] = R.HOME.tree; walk(x, tx + .5, ty + 1.5); for (let i = 0; i < 6 && !GB(x).wood; i++) { act(x, { t: 'mine', x: tx, y: ty }); run(x, 3); } run(x, 6); assert(GB(x).wood > 0, 'wood arrives'); assert.equal(x.h.state.inv.wood, 0, 'and not in the bag of the host'); if (!rate) { same(x); assert.equal(x.g.state.inv.wood, GB(x).wood); assert(x.ge.some(e => e.e === 'hit' && e.who === x.g.me)); }
  assert(Math.hypot(G(x).x - HG(x).x, G(x).y - HG(x).y) < .4, 'positions agree');
  // each spends from their own bag: planks by the guest, sticks by the host
  GB(x).wood = 40; x.h.state.inv.plank = 9; run(x, 1); act(x, { t: 'craft', kind: 'plank', n: 3 }); run(x, 1.5); if (!rate) { assert(GB(x).plank > 0); assert.equal(x.h.state.inv.plank, 9); } x.h.send('p1', { t: 'craft', kind: 'stick', n: 1 }); run(x, 12); same(x);
  // land laid by either shows on both sides
  assert(x.h.state.inv.stick > 0 || rate); if (!rate) assert.equal(GB(x).stick, 0); Object.assign(GB(x), { stone: 30, copper: 30, coal: 9 }); run(x, rate ? 9 : 2); const kind = R.PLACE.stone[1], q = (() => { const s = x.g.state, p = G(x); for (let b = -5; b < 6; b++) for (let a = -5; a < 6; a++) if (!S.whyNotTile(s, kind, Math.floor(p.x) + a, Math.floor(p.y) + b)) return [Math.floor(p.x) + a, Math.floor(p.y) + b]; })(); assert(q); for (let i = 0; i < 4 && !x.h.state.tiles[S.key(...q)]; i++) { act(x, { t: 'tile', kind, x: q[0], y: q[1] }); run(x, 1); } run(x, rate ? 14 : 2); assert.equal(x.h.state.tiles[S.key(...q)], kind); assert.equal(x.g.state.tiles[S.key(...q)], kind); same(x);
}
{ // what the new creatures carry reaches the second player: thread, lightning, cloud, wall, hurry and embers
  const { KIN } = await import('../js/kin.js'); let bytes = 0; for (const id in KIN) { const x = pair(); run(x, 2); const s = x.h.state, I = R.ISLANDS[id]; for (const l in R.LOCKS) s.locks[l] = 99; s.foeT = { [id]: Object.fromEntries(Object.keys(R.FOES).map(k => [k, 1e9])) }; for (const p of Object.values(s.players)) { p.x = I.cx + .5; p.y = I.cy + .5; p.safe = 1e6; } x.h.warp?.(); s.sword = 0; const kinds = [...Object.keys(KIN[id]), Object.keys(I.foes)[0]]; run(x, 1);
    kinds.flatMap(k => k === 'sparkimp' || k === 'gnat' ? [k, k] : [k]).forEach((k, i) => s.foes.push({ id: s.nextId++, isle: id, kind: k, x: I.cx + .5 + Math.cos(i * 1.3) * 2.6, y: I.cy + .5 + Math.sin(i * 1.3) * 2.6, hp: Math.max(1, R.FOES[k].hp - 1), shield: 0, st: 'chase', t: i * .3, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 })); const b0 = x.a.bytes, saw = { h: new Set(), g: new Set() };
    run(x, 10, () => { for (const [w, st] of [['h', s], ['g', x.g.state]]) for (const f of st.foes) for (const k of ['arc', 'ash', 'link', 'cloud', 'face']) if (f[k]) saw[w].add(k); for (const [w, st] of [['h', s], ['g', x.g.state]]) for (const f of st.foes) if (f.fast > st.time) saw[w].add('fast'); }); assert.deepEqual([...saw.g].sort(), [...saw.h].sort(), id); bytes = Math.max(bytes, (x.a.bytes - b0) / 10); run(x, 1); assert.deepEqual(x.g.state.foes.map(f => f.id).sort(), s.foes.map(f => f.id).sort(), id); assert(!x.said.includes('g:lost')); if (id === 'ppit') assert(saw.g.has('arc')); if (id === 'flats') assert(saw.g.has('link')); if (id === 'garden') assert(saw.g.has('cloud')); if (id === 'fpit') assert(saw.g.has('face')); }
  console.log(`new creatures online ok, at most ${Math.round(bytes)} bytes a second`); }
{ // a guest picks an older pickaxe and moves things about; only their own hand changes
  const x = pair(); run(x, 4); const s = x.h.state; s.tool = 2; run(x, 4); assert.equal(x.g.state.inv.tool2, 1); assert.equal(s.inv.tool2, 1); x.g.send(x.g.me, { t: 'hold', item: 'tool1' }); run(x, 4); assert.equal(HG(x).pick, 1); assert.equal(G(x).pick, 1); assert.equal(S.held(s, s.players.p1, 'tool'), 2);
  const a = HG(x).own.bag.indexOf('tool1'), hostBag = JSON.stringify(s.bag); x.g.send(x.g.me, { t: 'swap', a, b: 20 }); run(x, 4); assert.equal(x.g.state.bag[20], 'tool1'); assert.equal(JSON.stringify(s.bag), hostBag); s.machines[90] = { id: 90, kind: 'crate', x: Math.floor(HG(x).x) + 1, y: Math.floor(HG(x).y), box: {}, store: {} }; GB(x).stone = 5; run(x, 4); x.g.send(x.g.me, { t: 'stow', id: 90, item: 'stone' }); run(x, 4); assert.equal(x.g.state.machines[90].box.stone, 5); assert.equal(x.g.state.inv.stone, 0); console.log('guest tools ok');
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
  const x = pair(); run(x, 1); GB(x).homespark = 1; walk(x, 21.5, 58.5, 2); run(x, 1); const p = HG(x); act(x, { t: 'home' }); run(x, 2); assert(Math.hypot(G(x).x - R.SPAWN.x, G(x).y - R.SPAWN.y) < .8, 'home'); assert(Math.hypot(HG(x).x - G(x).x, HG(x).y - G(x).y) < .3); walk(x, R.SPAWN.x + 1, R.SPAWN.y, 2); assert(Math.hypot(HG(x).x - G(x).x, HG(x).y - G(x).y) < .3, 'walks on afterwards');
}
{ // nonsense from a guest changes nothing and breaks nothing
  const x = pair(); run(x, 1); const before = JSON.stringify(x.h.state.inv); for (const a of [null, 5, {}, { t: 'tile', kind: '__proto__', x: 1, y: 1 }, { t: 'machine', kind: 'constructor', x: 20, y: 58 }, { t: 'craft', kind: 'toString', n: 5 }, { t: 'craft', kind: 'plank', n: Infinity }, { t: 'load', id: 'hasOwnProperty', n: 5 }, { t: 'mine', x: {}, y: [] }, { t: 'eat', kind: 'valueOf' }, { t: 'travel', id: 'constructor', to: 1 }]) x.h.hear({ k: 'g', from: x.g.me, p: [1e9, NaN, 0, 0, 7, x.h.epoch], a: [a] }); x.h.hear({ k: 'g', from: 'p1', a: [{ t: 'repair' }] }); x.h.hear('hi'); run(x, 1); assert.equal(JSON.stringify(x.h.state.inv), before); assert(!okAction({ t: 'craft', kind: 'constructor' })); const o = {}; apply(o, JSON.parse('{"__proto__":{"bad":1}}')); assert.equal({}.bad, undefined); assert.equal(o.bad, undefined);
}
{ // two bags: apart in play, in the save and on the screen, with chests, unlocks and repairs shared
  const w = world(); w.tool = 3; w.sword = 1; Object.assign(w.inv, { wood: 7, coat: 1, stone: 4 }); w.wear.tool3 = 11; S.tidy(w); const solo = JSON.stringify([w.inv, w.bag, w.wear]); assert(!('own' in w.players.p1)); assert(JSON.stringify((v => { S.tidy(v); return [v.inv, v.bag, v.wear]; })(unpack(pack(w)).s)) === solo, 'a world with one player is saved as before');
  const x = pair(.05, () => false, w); run(x, 2); const s = x.h.state, id = x.g.me, b = GB(x); assert.equal(b.tool3, 1); assert.equal(b.tool2, 0); assert.equal(b.sword1, 1); assert.equal(b.wood, 0); assert.equal(x.g.state.inv.wood, 0); assert.equal(x.g.state.inv.coat, 0); assert.equal(s.inv.wood, 7);
  // each sees what the other wears and holds, and nothing else of theirs is sent
  for (const v of [s, x.g.state]) { assert.equal(S.wears(v, v.players.p1, 'coat'), 'coat'); assert.equal(S.wears(v, v.players[id], 'coat'), null); assert.equal(S.held(v, v.players.p1, 'tool'), 3); assert.equal(S.heartsOf(v, v.players.p1) - S.heartsOf(v, v.players[id]), R.COAT); } assert.deepEqual(Object.keys(x.g.state.players.p1.own.inv).filter(i => !R.ITEMS[i].gear && !R.ARMOR[i]), []);
  assert.equal(S.left(s, 'tool', s.players.p1), 11); assert.equal(S.left(s, 'tool', HG(x)), R.TOOLS[3].uses);
  // a full bag stops only its owner
  for (const i of Object.keys(R.ITEMS).filter(i => !R.ITEMS[i].gear && !R.ARMOR[i] && i !== 'wood' && i !== 'lunch' && !S.ONE(i)).slice(0, 60)) s.inv[i] ||= 1; assert(!S.canCarry(s, 'wood') || s.inv.wood); assert(S.as(s, id, () => S.canCarry(s, 'wood'))); for (const i in s.inv) if (!['wood', 'coat', 'stone'].includes(i) && !R.ITEMS[i].gear) s.inv[i] = 0;
  // passing things over in a chest
  s.machines[91] = { id: 91, kind: 'crate', x: Math.floor(HG(x).x) + 1, y: Math.floor(HG(x).y), box: {}, store: {}, cd: 0 }; x.h.send('p1', { t: 'stow', id: 91, item: 'wood' }); run(x, 1); act(x, { t: 'stow', id: 91, item: 'wood', out: true }); run(x, 1); assert.equal(GB(x).wood, 7); assert.equal(s.inv.wood, 0);
  // the next pickaxe is made once, and both have it
  s.tool = 4; run(x, 1); assert.equal(s.inv.tool4, 1); assert.equal(GB(x).tool4, 1);
  // meals stay with whoever packed them
  s.lunch = ['wheat', 'melon']; s.inv.lunch = 2; S.as(s, id, () => { s.lunch = ['berry', 'melon']; s.inv.lunch = 1; }); run(x, 1); assert.deepEqual(x.g.state.lunch, ['berry', 'melon']); act(x, { t: 'eat', kind: 'lunch' }); run(x, 1); assert.equal(s.inv.lunch, 2); assert.equal(GB(x).lunch, 0); s.inv.lunch = 0;
  // a bad action leaves the right bag in place
  assert.throws(() => S.as(s, id, () => { throw 1; })); assert.equal(s.inv.wood, 0); assert.equal(s.inv.coat, 1); assert(s.inv !== HG(x).own.inv);
  // leaving: what the world needs stays, the rest waits for next time, in the save too
  GB(x).pin = 1; GB(x).dawnkey = 1; GB(x).coal = 13; S.tidyAll(s); const during = unpack(pack(s)).s; assert.equal(during.guests[id].own.inv.coal, 13); assert.equal(during.guests[id].own.inv.wood, 7); assert.equal(during.inv.wood, 0);
  x.g.stop(); run(x, 1); assert.equal(s.inv.pin, 1); assert.equal(s.inv.dawnkey, 1); assert.equal(s.guests[id].own.inv.pin, 0); const later = unpack(pack(s)).s; assert.equal(later.guests[id].own.inv.coal, 13); assert.equal(later.inv.coal, 0); assert(later.guests[id].own.bag.includes('coal'));
  const y = pair(.05, () => false, later); run(y, 1); assert.equal(y.g.state.inv.coal, 13); assert.equal(GB(y).tool4, 1); y.g.stop(); run(y, 1);
  // a friend from before there were two bags gets one, and a spoiled one does no harm
  const old = JSON.parse(pack(later)); delete old.s.guests[id].own; const z = pair(.05, () => false, unpack(JSON.stringify(old)).s); run(z, 1); assert.equal(GB(z).tool4, 1); assert.equal(GB(z).coal, 0);
  for (const own of [5, [], { inv: 'x', bag: 3, wear: null, kit: 9, lunch: {} }, { inv: { wood: -5, nope: 4, stone: 'z', constructor: 3 }, bag: ['constructor', {}, null] }]) { old.s.guests[id].own = own; const v = unpack(JSON.stringify(old)).s, q = pair(.05, () => false, v); run(q, 1); assert(q.said.includes('g:ready')); assert.equal(GB(q).wood, 0); assert(!Object.hasOwn(GB(q), 'nope')); } console.log('two bags ok');
}
{ // names, and a friend who makes an account: their things move from the browser to the account, once
  const w = world(), meet = (me, who) => { const [a, b] = pipes(.05, () => false), said = [], h = new CoopHost(w, 'p1', a, q => said.push('h:' + q)), g = new GuestHost(me, b, (q, y) => said.push('g:' + q + (y || '')), who); g.hi(); const x = { h, g, a, b, said, he: [], ge: [] }; run(x, 1); return x; }; w.players.p1.name = 'Ada';
  let x = meet('g_browser1', { name: '  Sam\n\u202eA very long name indeed ' }); assert.equal(HG(x).name, 'Sam A very long'); assert.equal(G(x).name, 'Sam A very long'); assert.equal(x.g.state.players.p1.name, 'Ada'); GB(x).coal = 6; HG(x).skills.mining = 9; x.g.stop(); run(x, 1); assert.equal(unpack(pack(w)).s.guests.g_browser1.name, 'Sam A very long'); assert.equal(unpack(pack(w)).s.players.p1.name, 'Ada');
  x = meet('g_account1', { name: 'Sam', was: 'g_browser1' }); assert.equal(GB(x).coal, 6); assert.equal(HG(x).skills.mining, 9); assert.equal(HG(x).name, 'Sam'); assert(!w.guests.g_browser1); x.g.stop(); run(x, 1);
  x = meet('g_browser1', {}); assert.equal(GB(x).coal, 0); GB(x).coal = 2; x.g.stop(); run(x, 1); x = meet('g_account1', { was: 'g_browser1' }); assert.equal(GB(x).coal, 6); assert.equal(w.guests.g_browser1.own.inv.coal, 2, 'two bags are never mixed or lost');
  // the page was refreshed right after signing in, before the host noticed
  const y = [...x.said]; x.h.hear({ k: 'hi', from: 'g_account9', was: 'g_account1', v: VERSION }); assert.equal(x.h.guest, 'g_account9'); assert.equal(HG({ ...x, g: { me: 'g_account9' } }).own.inv.coal, 6); for (const was of [5, {}, '__proto__', 'p1', 'g_constructor']) x.h.enter('g_q' + String(was).length + 'aaaa', was); console.log('names ok');
}
{ // each friend has a color of their own, kept for next time; a spell's color shows over it for a moment
  const { hueFor, colorsOf, HUES } = await import('../js/hues.js'), w = world(), meet = me => { const [a, b] = pipes(.05, () => false), h = new CoopHost(w, 'p1', a, () => {}), g = new GuestHost(me, b, () => {}); g.hi(); const x = { h, g, a, b, said: [], he: [], ge: [] }; run(x, 1); return x; }, seen = [];
  for (const id of ['g_aaaa1', 'g_bbbb1', 'g_cccc1']) { const x = meet(id); seen.push(HG(x).hue); assert.equal(G(x).hue, HG(x).hue); x.g.stop(); run(x, 1); } assert.deepEqual(seen, [1, 2, 3]); const v = unpack(pack(w)).s; assert.equal(v.guests.g_bbbb1.hue, 2); assert.equal(v.players.p1.hue, undefined);
  const x = meet('g_bbbb1'), p = HG(x), s = x.h.state; assert.equal(p.hue, 2); assert.deepEqual(colorsOf(s, p, 'fire'), ['', 2]); assert.deepEqual(colorsOf(s, s.players.p1, 'fire'), ['', 0]); p.castAt = s.time; p.castEl = 'moon'; run(x, .6); for (const [st, q] of [[s, p], [x.g.state, G(x)]]) assert.deepEqual(colorsOf(st, q, 'fire'), ['moon', 2]); run(x, 6); for (const [st, q] of [[s, p], [x.g.state, G(x)]]) assert.deepEqual(colorsOf(st, q, 'fire'), ['', 2]); x.g.stop(); run(x, 1); assert.deepEqual(colorsOf(s, s.players.p1, 'fire'), ['fire', 0], 'alone, as before');
  for (let i = 0; i < 30; i++) { s.guests['g_x' + i] = { hue: hueFor(s) }; } assert(Object.values(s.guests).every(q => HUES[q.hue])); console.log('colors ok');
}
{ // more than one of the same tool: made again at a workbench, handed over in a chest one at a time, and it works for the friend
  const x = pair(); run(x, 1); const s = x.h.state, id = x.g.me, p = s.players.p1, q = HG(x); s.found.quarry = s.found.pit = s.found.dunes = true; s.sword = 2; s.tool = 3; run(x, 1); assert.equal(s.inv.sword2, 1); assert.equal(GB(x).sword2, 1, 'a blade is made once and each gets one');
  s.machines[92] = { id: 92, kind: 'bench', x: Math.floor(p.x) + 1, y: Math.floor(p.y), store: {}, cd: 0 }; s.machines[93] = { id: 93, kind: 'crate', x: Math.floor(p.x), y: Math.floor(p.y) + 1, box: {}, store: {}, cd: 0 }; q.x = p.x; q.y = p.y; const h = a => { x.h.send('p1', a); run(x, .5); }, buy = c => { for (const i in c) s.inv[i] = c[i]; };
  GB(x).sword2 = 0; h({ t: 'craft', kind: 'sword2', n: 1 }); assert.equal(s.inv.sword2, 1, 'not for free'); s.wear.sword2 = 5; buy(R.SWORDS[2].cost); h({ t: 'craft', kind: 'sword2', n: 1 }); assert.equal(s.inv.sword2, 2); assert.equal(s.inv.iron, 0); assert.equal(s.sword, 2);
  h({ t: 'stow', id: 93, item: 'sword2' }); assert.equal(s.inv.sword2, 1); assert.equal(s.machines[93].box.sword2, 1); act(x, { t: 'stow', id: 93, item: 'sword2', out: true }); run(x, 1); assert.equal(GB(x).sword2, 1); assert(!s.machines[93].box.sword2); act(x, { t: 'hold', item: 'sword2' }); run(x, 1); assert.equal(S.held(s, q, 'sword'), 2); assert.equal(S.left(s, 'sword', q), R.SWORDS[2].uses); assert.equal(S.left(s, 'sword', p), 5);
  // giving your only one away and making a new one: the new one is new
  h({ t: 'stow', id: 93, item: 'sword2' }); assert.equal(s.inv.sword2, 0); buy(R.SWORDS[2].cost); h({ t: 'craft', kind: 'sword2', n: 1 }); assert.equal(S.left(s, 'sword', p), R.SWORDS[2].uses); for (const bad of ['sword3', 'tool9', 'sword0', '__proto__', 'constructor', null, 5]) { h({ t: 'craft', kind: bad, n: 1 }); } assert(!s.inv.sword3);
  // a chest is no way to mend
  s.wear.sword2 = 7; h({ t: 'stow', id: 93, item: 'sword2' }); assert.equal(s.inv.sword2, 0); s.machines[93].box = { sword2: 1 }; h({ t: 'stow', id: 93, item: 'sword2', out: true }); assert.equal(S.left(s, 'sword', p), 7);
  // a coat for each: the spare lies in the bag while the first is worn, and only the spare is handed over
  for (const k of ['coat', 'hoe']) for (let n = 1; n < 3; n++) { buy(R.CRAFT[k].in); h({ t: 'craft', kind: k, n: 1 }); assert.equal(s.inv[k], n, k); } assert(s.bag.includes('coat')); assert.equal(S.wears(s, p, 'coat'), 'coat'); s.machines[93].box = {}; h({ t: 'stow', id: 93, item: 'coat' }); assert.equal(s.inv.coat, 1); assert.equal(S.wears(s, p, 'coat'), 'coat'); assert(!s.bag.includes('coat')); h({ t: 'stow', id: 93, item: 'coat' }); assert.equal(s.inv.coat, 1, 'the worn one stays on'); act(x, { t: 'stow', id: 93, item: 'coat', out: true }); run(x, 1); assert.equal(S.wears(s, q, 'coat'), 'coat');
  const v = unpack(pack(s)).s; assert.equal(v.inv.hoe, 2); assert.equal(v.inv.sword2, 1); assert(R.ONLY('pack1') && R.ONLY('dawnkey') && R.ONLY('glass1') && !R.ONLY('sling1')); console.log('spare tools ok');
}
{ // dropping things: whoever dropped it waits 3 seconds and then has to walk up to it, a friend may take it at once
  const x = pair(); run(x, 1); const s = x.h.state, id = x.g.me, p = s.players.p1, q = HG(x), on = i => s.drops.filter(d => d.item === i).reduce((n, d) => n + d.n, 0), h = a => x.h.send('p1', a); s.drops.length = 0; s.inv.wood = 9; s.inv.lunch = 1; q.x = p.x; q.y = p.y; const own = GB(x).wood || 0;
  h({ t: 'drop', item: 'wood' }); x.h.step(1 / 30); const d = s.drops.find(d => d.item === 'wood'); assert.equal(d.n, 9); assert.equal(s.inv.wood, 0); assert.equal(d.by, 'p1'); assert(S.tileAt(s, Math.floor(d.x), Math.floor(d.y)), 'on the ground'); assert(Math.hypot(d.x - p.x, d.y - p.y) > .9);
  run(x, 2); assert.equal(HG(x).own.inv.wood, own + 9, 'the friend beside it has it before the 3 seconds are over'); assert.equal(s.inv.wood, 0); act(x, { t: 'drop', item: 'wood' }); run(x, 2); assert.equal(s.inv.wood, own + 9, 'and back'); assert.equal(GB(x).wood, 0);
  // alone
  x.g.stop(); run(x, 1); h({ t: 'drop', item: 'wood' }); const e = s.drops.find(d => d.item === 'wood'); p.x = e.x; p.y = e.y; run(x, 2.7); assert.equal(on('wood'), own + 9, 'not yet'); run(x, .6); assert.equal(s.inv.wood, own + 9, 'now'); h({ t: 'drop', item: 'wood' }); run(x, 6); assert.equal(on('wood'), own + 9, 'it does not fly back by itself');
  const v = unpack(pack(s)).s, w = v.drops.find(d => d.item === 'wood'); assert(w && w.by === 'p1' && w.n === own + 9 && !v.inv.wood, 'still there after a reload');
  // gear: one at a time, as worn as it was. Meals, worn things and nonsense stay
  s.tool = 3; run(x, .2); s.inv.tool3 = 2; s.wear.tool3 = 8; h({ t: 'drop', item: 'tool3' }); assert.equal(s.inv.tool3, 1); assert.equal(on('tool3'), 1); assert.equal(s.drops.at(-1).w, undefined); h({ t: 'drop', item: 'tool3' }); assert.equal(s.drops.at(-1).w, 8); assert.equal(s.inv.tool3, 0); s.drops = [s.drops.at(-1)]; p.x = s.drops[0].x; p.y = s.drops[0].y; run(x, 4); assert.equal(s.inv.tool3, 1); assert.equal(S.left(s, 'tool', p), 8);
  s.inv.coat = 1; delete p.wcoat; s.coatOff = false; run(x, .1); const n = s.drops.length; for (const item of ['coat', 'lunch', 'iron', '__proto__', 'nope', null, 4]) h({ t: 'drop', item }); assert.equal(s.drops.length, n); assert.equal(s.inv.lunch, 1); console.log('dropping ok');
}
{ // half a stack: into a chest, out of it and onto the ground, the bigger half first, and gear is never split
  const x = pair(); run(x, 1); const s = x.h.state, p = s.players.p1, h = a => x.h.send('p1', a); x.g.stop(); run(x, 1); s.drops.length = 0; s.machines[93] = { id: 93, kind: 'crate', x: Math.floor(p.x), y: Math.floor(p.y) + 1, box: {}, store: {}, cd: 0 }; const b = s.machines[93].box; s.inv.wood = 9;
  h({ t: 'stow', id: 93, item: 'wood', half: true }); assert.deepEqual([s.inv.wood, b.wood], [4, 5]); h({ t: 'stow', id: 93, item: 'wood', half: true, out: true }); assert.deepEqual([s.inv.wood, b.wood], [7, 2]); h({ t: 'drop', item: 'wood', half: true }); assert.deepEqual([s.inv.wood, s.drops.at(-1).n], [3, 4]);
  for (let i = 0; i < 3; i++) h({ t: 'stow', id: 93, item: 'wood', half: true, out: true }); assert.equal(s.inv.wood, 5); assert(!('wood' in b), 'an empty slot is gone'); s.inv.hoe = 3; h({ t: 'stow', id: 93, item: 'hoe', half: true }); assert.equal(b.hoe, 1); console.log('halves ok');
}
console.log('coop ok');
// A visitor who picks a class gets its starting things in their own bag, once, and the host's bag stays as it was.
{
  const { newWorld, join, newPack, act } = S, z = newWorld(7); join(z, 'a'); const g = join(z, 'g_kit1'); g.own = newPack(z); z.time = 900;
  const was = z.inv.seed, ev = []; act(z, 'g_kit1', { t: 'class', skill: 'farming' }, ev);
  if (g.main !== 'farming' || g.own.inv.hoe !== 1 || g.own.inv.seed !== 3 || z.inv.seed !== was || z.inv.hoe) throw new Error('visitor kit ' + JSON.stringify([g.main, g.own.inv.hoe, g.own.inv.seed, z.inv.hoe, z.inv.seed]));
}
console.log('visitor kit ok');
// Bosses have twice the health with a friend in the world, first fights and rematches, and the old amount once the friend has left.
{ const x = pair(); run(x, 1); const s = x.h.state, p = s.players.p1; assert.equal(S.crowd(s), 2); s.sword = R.SWORDS.length - 1; S.tidy(s); s.stage = R.REPAIRS.length; for (const k in R.ISLANDS) s.found[k] = true; for (const k in R.LOCKS) s.locks[k] = 99;
  const kinds = Object.keys(R.BOSSES), wake = k => { const I = R.ISLANDS[R.BOSSES[k].isle]; s.foes = []; p.x = I.cx + .5; p.y = I.cy + 4; p.hp = 9; p.safe = 9; S.tick(s, .05, []); return s.foes.find(f => f.kind === k); }, call = k => { s.foes = []; s.beaten[k] = true; (s.paid ||= {})[k] = true; const [a, b] = S.recallAt(k); p.x = a + .5; p.y = b + 2.5; S.act(s, 'p1', { t: 'rematch', kind: k }, []); const f = s.foes.find(f => f.again); s.beaten[k] = false; return f; };
  const all = () => kinds.map(k => { s.beaten = {}; const f = wake(k); assert(f, k + ' is there'); const r = call(k); assert(r, k + ' comes back'); assert.equal(r.hp, r.max); return [f.max, r.max]; }), two = all();
  s.beaten = {}; const f = wake('foreman'); f.st = 'walk'; f.t = 1; x.h.leave(); assert.equal(S.crowd(s), 1); assert(Object.keys(s.guests).length); S.tick(s, .05, []); assert.equal(f.max, two[kinds.indexOf('foreman')][0], 'a fight that has begun stays as it is');
  const one = all(); kinds.forEach((k, i) => { assert.equal(one[i][0], S.bossHp(s, k)); assert(Math.abs(two[i][0] - one[i][0] * 2) <= 1 && two[i][1] === one[i][1] * 2, k + ' ' + two[i] + ' ' + one[i]); }); console.log('bosses with a friend: twice the health, ' + kinds.length + ' of them'); }
