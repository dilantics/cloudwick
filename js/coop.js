// Two players in one world. The host's device runs the world; the guest's device sends what it does and draws what it is told.
// Both classes have the same send() and step() as LocalHost, and talk through a pipe: { send(message), onmessage, onstate, close() }.
// The guest walks on its own device so walking never lags; everything else is decided by the host.
import { hueFor, okHue } from './hues.js';
import * as S from './sim.js'; import * as R from './rules.js'; import * as Mg from './magic.js'; import { LocalHost } from './host.js'; import { nameOf } from './worlds.js'; import * as Pk from './packs.js'; import * as Vn from './vaultnet.js'; import { LOAVES } from './hunger.js';
const EVERY = .2, BEAT = 8, GONE = 25;
export const VERSION = [92, R.VERSION, R.W, R.H, Object.keys(R.ITEMS).length, Object.keys(R.NODES).length, Object.keys(R.MACHINES).length, Object.keys(R.ISLANDS).length].join('.');
export const guestId = account => 'g_' + account.replace(/[^a-z0-9]/g, '').slice(0, 12);

// ---------- the world as plain data, and the difference between two moments of it
const SKIP = new Set(['time', 'seed', 'driftIn', 'fresh', 'foeT', 'guests']), SMALL = new Set(['starve', 'cd', 'safe', 'heal', 'dashIn', 'vent', 'gone']);
const own = p => ({ ...p, x: 0, y: 0, dx: 0, dy: 0, face: 0, dash: 0, dashIn: 0, ddx: 0, ddy: 0, shove: 0, sx: 0, sy: 0 }); // the guest's device looks after these itself
const plain = (v, k) => { if (typeof v === 'number' && (k === 'food' || k === 'sated')) return Math.ceil(v * 2) / 2; /* half bars, so it is sent twice a minute at most */ if (typeof v === 'number') return Number.isFinite(v) ? Math.round(v * 100) / 100 : 0; if (Array.isArray(v)) return v.map(x => plain(x) ?? null); if (!v || typeof v !== 'object') return v; const o = {}; for (const i in v) if (i[0] !== '_' && v[i] !== undefined && typeof v[i] !== 'function' && !SMALL.has(i)) o[i] = plain(v[i], i); return o; };
// The guest is sent their own bag where the world's bag would be. Of the host's they only get what shows: tools in hand and things worn.
const shows = i => !!R.ITEMS[i]?.gear || !!R.ARMOR[i], outfit = s => ({ inv: Object.fromEntries(Object.entries(s.inv).filter(([i, n]) => n > 0 && shows(i)).map(([i]) => [i, 1])), wear: Object.fromEntries(Object.entries(s.wear).filter(([i, n]) => n <= 0 && shows(i))), ...(s.coatOff ? { coatOff: true } : {}) });
export function wire(s, guest) {
  const g = s.players[guest], mine = g?.own, src = mine ? { ...s } : s, o = {}; if (mine) { for (const k of S.PACK) src[k] = mine[k]; const mask = outfit(s); src.players = Object.fromEntries(Object.entries(s.players).map(([id, p]) => [id, id === guest ? { ...p, own: undefined } : p.own ? p : { ...p, own: mask }])); }
  for (const k in src) if (k[0] !== '_' && !SKIP.has(k) && src[k] !== undefined) o[k] = plain(k === 'players' && g ? { ...src.players, [guest]: own(src.players[guest]) } : src[k], k); return o;
}
// Countdowns run on both sides, so they are only sent when the two would drift apart.
const TIMERS = new Set(['t', 'left', 'wet', 'fed', 'slow']), COUNT = { nodes: 1, beds: 1, machines: 1, players: 1 };
export function run(s, dt) { for (const g in COUNT) for (const k in s[g]) { const o = s[g][k]; for (const t of TIMERS) if (o[t] > 0) o[t] = Math.max(.02, o[t] - dt); if (o.ride) o.ride.t = Math.min(o.ride.d, o.ride.t + dt); } for (const d of s.drops || []) d.age = (d.age || 0) + dt; if (s.drift) { s.drift.x += s.drift.v * dt; s.drift.left -= dt; } }
const near = (a, b) => (a > 0) === (b > 0) && Math.abs(a - b) <= Math.max(2.5, a * .3);
const isObj = v => v && typeof v === 'object' && !Array.isArray(v), bare = l => JSON.stringify(l, (k, v) => k === 'age' ? undefined : v);
// Changes that turn a into b. '-' lists keys that are gone. Returns undefined if there are none. a is brought up to date as it goes.
export function diff(a, b, group, depth = 0) {
  let d; const set = (k, v) => { (d ||= {})[k] = v; a[k] = structuredClone(v); };
  for (const k in b) {
    const x = a[k], y = b[k]; if (x === y) continue;
    if (isObj(x) && isObj(y)) { if (k === 'ride' && x.x1 === y.x1 && x.y1 === y.y1) continue; const c = diff(x, y, depth ? group : k, depth + 1); if (c) (d ||= {})[k] = c; }
    else if (Array.isArray(x) && Array.isArray(y)) { if (bare(x) !== bare(y)) set(k, y); }
    else if (group === 'drift' && depth === 1 && (k === 'left' || (k === 'x' && Math.abs(x - y) < .4))) continue;
    else if (depth === 2 && COUNT[group] && TIMERS.has(k) && typeof x === 'number' && near(x, y)) continue;
    else if (depth === 2 && group === 'machines' && k === 'charge' && (x > 0) === (y > 0) && Math.abs(x - y) < 25) continue;
    else set(k, y);
  }
  for (const k in a) if (!(k in b)) { ((d ||= {})['-'] ||= []).push(k); delete a[k]; }
  return d;
}
const bad = k => k === '__proto__' || k === 'constructor' || k === 'prototype';
export function apply(a, d) { for (const k of Array.isArray(d['-']) ? d['-'] : []) if (!bad(k)) delete a[k]; for (const k in d) { if (k === '-' || bad(k)) continue; if (isObj(d[k]) && isObj(a[k])) apply(a[k], d[k]); else a[k] = d[k]; } }

// A guest's action is checked for shape here and for sense by act().
const NAMES = new Set(Object.getOwnPropertyNames(Object.prototype)), okVal = v => v == null || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (typeof v === 'string' && v.length < 40 && !NAMES.has(v));
export const okAction = a => isObj(a) && typeof a.t === 'string' && Object.keys(a).length < 9 && Object.entries(a).every(([k, v]) => okVal(v) || (k === 'moves' && Array.isArray(v) && v.length < 2000 && v.every(m => okVal(m) || (Array.isArray(m) && m.length < 9 && m.every(okVal)))));
const tag = (evs, from, who) => { for (let i = from; i < evs.length; i++) evs[i].who ??= evs[i].pid ?? who; };
const PRIVATE = new Set(['hungry', 'starve', 'no', 'level', 'worn', 'fix', 'bite', 'reel', 'lost', 'snapped', 'shut', 'slip']);

// ---------- the host's side
export class CoopHost extends LocalHost {
  constructor(state, me, pipe, tell) { super(state); Object.assign(this, { me, pipe, tell, guest: null, heard: 0, clock: 0, wait: 0, quiet: 0, out: [], n: 0, epoch: 0 }); pipe.onmessage = m => { try { this.hear(m); } catch (e) { console.warn('co-op message ignored', e); } }; }
  send(id, a) { const i = this.queue.length; super.send(id, a); tag(this.queue, i, id); }
  hear(m) {
    if (!isObj(m) || typeof m.from !== 'string' || !/^g_[a-z0-9]{4,12}$/.test(m.from)) return;
    if (m.k === 'hi') {
      if (m.v !== VERSION) return this.pipe.send({ k: 'no', to: m.from, why: 'version' }); if (this.guest && this.guest === m.was) this.leave(); if (this.guest && this.guest !== m.from) return this.pipe.send({ k: 'no', to: m.from, why: 'full' });
      const came = !this.guest; if (came) { this.guest = m.from; this.enter(m.from, m.was); } const name = nameOf(m.name); if (name) this.state.players[m.from].name = name; if (came) this.tell('joined'); this.heard = this.clock; return this.full();
    }
    if (m.from !== this.guest) { if (m.k !== 'bye') this.pipe.send({ k: 'again', to: m.from }); return; } this.heard = this.clock; const p = this.state.players[this.guest];
    if (m.k === 'bye') return this.leave(); if (m.k === 'zz') { p.dx = p.dy = 0; p.mine = null; return; }
    if (Array.isArray(m.p)) { const [x, y, dx, dy, face, ep] = m.p; if (ep === this.epoch && [x, y, dx, dy].every(Number.isFinite) && !p.ride) {
      if (S.stands(this.state, p, Math.floor(x), Math.floor(y)) && Math.hypot(x - this.to[0], y - this.to[1]) < 8) { this.to = [x, y]; const l = Math.hypot(dx, dy) || 1, q = Math.max(1, l); p.dx = dx / q; p.dy = dy / q; if (l > .15 && (dx || dy)) p.line = null; if (face === 1 || face === -1) p.face = face; } else this.warp(); } }
    if (Array.isArray(m.a)) for (const a of m.a.slice(0, 40)) if (okAction(a) && a.t !== 'move') { if (!p.ride) { p.x = this.to[0]; p.y = this.to[1]; } const x = p.x, y = p.y; try { this.send(this.guest, a); } catch (e) { console.warn('co-op action ignored', a.t, e); } p.dash = 0; if (Math.hypot(p.x - x, p.y - y) > .01) this.warp(); }
  }
  // Someone who has been here before comes back with their skills and their bag, where they left off if there is still land there.
  // was: the name of their browser, for someone now signed in. What they earned here before they had an account becomes the account's.
  enter(id, was) { const s = this.state; if (typeof was === 'string' && /^g_[a-z0-9]{4,12}$/.test(was) && was !== id && !s.guests?.[id] && s.guests?.[was]) { s.guests[id] = s.guests[was]; delete s.guests[was]; Pk.rename(s, was, id); } const old = s.guests?.[id]; if (old) { s.players[id] = old; delete s.guests[id]; } const p = this.join(id), h = s.players[this.me]; if (!okHue(p.hue)) p.hue = hueFor(s); p.own ||= S.newPack(s); for (const k of ['tool', 'sword']) p.own.kit[k] = Math.max(p.own.kit[k] | 0, s[k] - 1); Mg.welcome(s, p); if (!old) p.own.inv.bread += LOAVES; S.tidyAll(s); p.dx = p.dy = 0; p.mine = p.foe = p.line = p.ride = null; if (!old || !S.tileAt(s, Math.floor(p.x), Math.floor(p.y))) { p.x = h.x; p.y = h.y; } this.warp(); }
  leave() { const id = this.guest, s = this.state; if (!id) return; this.guest = null; if (s.players[id]) { Pk.parted(s, id); S.handBack(s, s.players[id]); (s.guests ||= {})[id] = { ...s.players[id], line: null, ride: null, mine: null, foe: null }; delete s.players[id]; } this.out = []; this.tell('left'); }
  warp() { const p = this.state.players[this.guest]; if (!p) return; this.epoch++; this.to = [p.x, p.y]; this.moved = true; }
  full() { this.base = wire(this.state, this.guest); this.n++; this.out = []; const p = this.state.players[this.guest]; this.pipe.send({ k: 'full', to: this.guest, v: VERSION, n: this.n, s: this.base, w: [this.epoch, p.x, p.y, 0], time: this.state.time, host: this.me }); this.base = structuredClone(this.base); this.moved = false; this.quiet = 0; }
  step(dt) {
    this.clock += dt; const s = this.state, g = this.guest && s.players[this.guest]; if (this.guest && this.clock - this.heard > GONE) this.leave();
    let dx, dy; if (g) { dx = g.dx; dy = g.dy; if (!g.ride && !(g.shove > 0)) { const f = Math.min(1, dt * 12); g.x += (this.to[0] - g.x) * f; g.y += (this.to[1] - g.y) * f; } g.dx = g.dy = 0; g.dash = 0; }
    const x = g?.x, y = g?.y, i = this.queue.length, evs = super.step(dt); tag(evs, i, undefined); tag(evs, 0, undefined);
    if (g && s.players[this.guest]) { g.dx = dx; g.dy = dy; const far = Math.hypot(g.x - x, g.y - y), push = g.ride || g.shove > 0; if (push || far > .5 || this.pushed) this.warp(); this.pushed = push; this.out.push(...evs.filter(e => e.who === this.guest || !PRIVATE.has(e.e))); this.talk(dt); }
    return evs;
  }
  talk(dt) {
    if (this.base) run(this.base, dt); const s = this.state, live = p => p.dx || p.dy || p.mine != null || p.line || p.ride || p.foe; if (Object.values(s.players).some(live) || s.foes.length || this.moved || this.out.some(e => e.who)) this.lively = this.clock; if ((this.wait -= dt) > 0 || !this.base) return; if (this.clock - (this.lively ?? -9) > 1 && this.quiet < 1) { this.wait = EVERY; this.quiet += EVERY; return; } this.wait = EVERY;
    const d = diff(this.base, wire(this.state, this.guest)), p = this.state.players[this.guest]; this.quiet += EVERY; if (!d && !this.out.length && !this.moved && this.quiet < (this.last ? 2 : BEAT)) return; this.last = !!(d || this.out.length || this.moved); // one more shortly after the last change, so a lost message is noticed
    const m = { k: 'd', n: ++this.n, time: Math.round(this.state.time * 10) / 10 }; if (d) m.d = d; if (this.out.length) m.e = plain(this.out); if (this.moved || this.pushed) m.w = [this.epoch, p.x, p.y, this.pushed ? 1 : 0]; this.out = []; this.moved = false; this.quiet = 0; this.pipe.send(m);
  }
  // The host put the game away for a moment, or came back.
  pause(on) { if (!this.guest) return; if (on) this.pipe.send({ k: 'zz' }); else { this.heard = this.clock; this.full(); } }
  stop() { this.pipe.send({ k: 'bye' }); this.leave(); this.pipe.close(); return this.state; }
}

// ---------- the guest's side
export class GuestHost {
  // tell('ready' | 'lost' | 'paused' | 'back' | 'over', why)
  constructor(me, pipe, tell, who = {}) { Object.assign(this, { me, pipe, tell, who, remote: true, state: null, queue: [], acts: [], wait: 0, quiet: 0, silent: 0, asked: 0, n: 0, epoch: 0, held: false, last: '', up: false }); pipe.onmessage = m => { try { this.hear(m); } catch (e) { console.warn('co-op message ignored', e); } }; }
  hi() { this.asked = 0; this.pipe.send({ k: 'hi', from: this.me, v: VERSION, ...this.who }); }
  join() { return this.state?.players[this.me]; }
  send(id, a) {
    const p = this.join(); if (!p) return;
    if (a.t === 'move') { const l = Math.hypot(a.dx, a.dy); if (l > .15) p.line = null; p.dx = l > 1 ? a.dx / l : a.dx; p.dy = l > 1 ? a.dy / l : a.dy; return; }
    if (a.t === 'mine') p.mine = a.x == null ? null : p.mine; // stopping shows at once
    if (a.t === 'dash' || a.t === 'guard') S.act(this.state, id, a, []); this.acts.push(a);
  }
  hear(m) {
    if (!isObj(m) || m.from || (m.to && m.to !== this.me)) return; this.silent = 0;
    if (m.k === 'no') { this.done = true; return this.tell('over', m.why); } if (m.k === 'bye') { this.done = true; return this.tell('over', 'bye'); } if (m.k === 'zz') { this.up = false; this.paused = true; return this.tell('paused'); } if (m.k === 'again') return this.hi();
    if (m.k === 'full') {
      if (!isObj(m.s) || !m.s.players?.[this.me]) return; const first = !this.state, mine = this.join(), s = { ...S.newWorld(1), fresh: false, ...m.s, time: m.time, _reach: null }; Object.assign(s.players[this.me], mine && !first ? { dx: mine.dx, dy: mine.dy, face: mine.face } : { dx: 0, dy: 0, face: 1 }, { cd: 0, dashIn: 0, safe: 0, heal: 0 });
      Vn.link(s); this.state = s; this.host = m.host; this.n = m.n; this.gap = false; this.eye = {}; const was = !this.up; this.up = true; this.paused = false; const p = this.join(); if (mine && m.w[0] === this.epoch) { p.x = mine.x; p.y = mine.y; } else [this.epoch, p.x, p.y] = m.w; this.held = false; return this.tell(first ? 'ready' : was ? 'back' : 'fresh');
    }
    if (m.k !== 'd' || !this.state) return; if (m.n !== this.n + 1) { if (m.n > this.n) { this.gap = true; if (this.asked > 1) this.hi(); } return; } this.n = m.n; const s = this.state;
    if (!this.up) { this.up = true; this.tell('back'); }
    if (Math.abs(s.time - m.time) > .4) s.time = m.time; const eased = this.things(), from = new Map(eased.map(([k, o]) => [k, [o.x, o.y]])), p = this.join(), mine = { x: p.x, y: p.y, dx: p.dx, dy: p.dy, face: p.face, dash: p.dash, dashIn: p.dashIn, ddx: p.ddx, ddy: p.ddy };
    for (const [k, o] of eased) if (this.eye[k]) [o.x, o.y] = this.eye[k]; // back to what the host last said, then on to the news
    if (isObj(m.d)) { apply(s, m.d); Vn.link(s); s._reach = null; } const q = this.join(); if (!q) return this.hi(); Object.assign(q, mine);
    this.eye = {}; for (const [k, o] of this.things()) { this.eye[k] = [o.x, o.y]; const f = from.get(k); if (f && Math.hypot(f[0] - o.x, f[1] - o.y) < 3) [o.x, o.y] = f; }
    if (Array.isArray(m.w)) { const [ep, x, y, on] = m.w; this.epoch = ep; this.held = !!on && !q.ride; if (q.ride) this.pull = null; else if (on && Math.hypot(x - q.x, y - q.y) < 3) this.pull = [x, y]; else { this.pull = null; q.x = x; q.y = y; } } else this.held = false;
    if (Array.isArray(m.e)) this.queue.push(...m.e.filter(e => isObj(e) && typeof e.e === 'string' && !NAMES.has(e.e)));
  }
  things() { const s = this.state, l = []; for (const id in s.players) if (id !== this.me) l.push(['p' + id, s.players[id]]); for (const f of s.foes || []) l.push(['f' + f.id, f]); return l; }
  step(dt) {
    this.silent += dt; this.asked += dt; if (this.done) return []; if (this.gap && this.asked > 2) this.hi(); if ((!this.up && this.asked > 5 && this.silent < 180) || (this.up && this.silent > 14 && this.asked > 5)) { if (this.up && this.silent > 20) { this.up = false; this.tell('lost'); } this.hi(); }
    const s = this.state; if (!s) return []; if (!this.up) return []; s.time += dt; const p = this.join(), rode = p.ride; run(s, dt); const f = Math.min(1, dt * 11); for (const [k, o] of this.things()) if (this.eye[k]) { o.x += (this.eye[k][0] - o.x) * f; o.y += (this.eye[k][1] - o.y) * f; }
    p.dashIn = Math.max(0, (p.dashIn || 0) - dt); p.swing = Math.max(0, (p.swing || 0) - dt);
    if (this.held && this.pull) { p.x += (this.pull[0] - p.x) * f; p.y += (this.pull[1] - p.y) * f; } else if (!rode) S.walk(s, p, dt); else S.glide(p);
    this.talk(dt); const e = this.queue; this.queue = []; return e;
  }
  talk(dt) {
    this.wait -= dt; this.quiet += dt; const p = this.join(), r = v => Math.round(v * 100) / 100, pos = [r(p.x), r(p.y), r(p.dx), r(p.dy), p.face, this.epoch], sig = pos.join(), moved = sig !== this.last && !p.ride && !this.held;
    if (this.acts.length ? this.wait > EVERY - .1 : this.wait > 0) return; if (!this.acts.length && !moved && this.quiet < BEAT) return;
    const m = { k: 'g', from: this.me }; if (moved || this.acts.length) m.p = pos; if (this.acts.length) m.a = this.acts.splice(0, 40); if (this.pipe.send(m) === false) return; this.last = sig; this.wait = EVERY; this.quiet = 0;
  }
  pause(on) { if (this.done) return; if (on) { const p = this.join(); if (p) p.dx = p.dy = 0; this.pipe.send({ k: 'zz', from: this.me }); } else { this.silent = 0; this.hi(); } }
  stop() { this.done = true; this.pipe.send({ k: 'bye', from: this.me }); this.pipe.close(); }
}
