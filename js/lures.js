import { amount } from './toolkit.js';
// The lure lamp and the spark coil. The lamp brings creatures you have already beaten in that part of the sky, one at a time; the coil strikes the ones it has dazed and keeps what they leave.
// A lured creature is not one of s.foes: it never hurts anyone, can't be fought, gives a coil the small share of points any machine gets (teach.js) and counts for no lock, quest or book page.
// Numbers are in autos.js. m.lured = [{ k: kind, i: island it comes from, x, y: where it set out from, at: when, hp }]. Where it is now follows from the time, so co-op sends it only once.
import * as R from './rules.js'; import * as S from './sim.js'; import { note } from './teach.js';
export const GAP = 8, PACE = 1.3, STAND = .95, FROM = 5;   // tiles between lamps, how fast they drift in, how close they stop, how far off they appear
const regionOf = id => R.NEAR[id] || id, has = k => Object.hasOwn(R.FOES, k ?? '');
// Everything that could ever come to a lamp here: the everyday creatures of the dark places nearby, and the two kinds in the mine below. Never bosses, plated ones or things a boss makes.
const LIVES = {};
for (const [id, I] of Object.entries(R.ISLANDS)) if (I.foes && !I.boss && !I.floor) for (const k in I.foes) (LIVES[regionOf(id)] ||= []).push({ k, isle: id, n: I.foes[k], blade: R.FOES[k].blade, drop: I.drop?.[k] || R.FOES[k].drop });
for (const m in R.MINES) for (const b of R.MINES[m].foes) (LIVES[regionOf(R.MINES[m].isle)] ||= []).push({ k: m + '_' + b, isle: m, mine: m, n: 2, blade: Math.max(R.MINES[m].blade, R.FOES[b].blade), drop: R.FOES[m + '_' + b].drop });
export const livesBy = (s, m) => LIVES[S.watersAt(s, m.x + .5, m.y + .5).region] || [];
// Beaten: written down in the book and its island reached. A mine's creatures only come up once the whole mine is cleared.
export const beaten = (s, o) => o.mine ? S.mineOf(s, o.mine).done >= R.FLOORS : !!s.found[o.isle] && !!s.met?.[R.FOES[o.k].base || o.k];
// What the lamp can call right now.
export const calls = (s, m) => { const V = S.statOf(m), l = livesBy(s, m).filter(o => o.blade <= V.tier && beaten(s, o)); return l.some(o => o.k === m.wants) ? l.filter(o => o.k === m.wants) : l; };
export const slow = k => R.FOES[k].big ? 2 : 1; // big ones take twice as long
export function whyNot(s, kind, x, y) {
  if (kind !== 'lurelamp') return null; if (!livesBy(s, { x, y }).length) return 'No creatures live around here';
  return Object.values(s.machines).some(m => m.kind === kind && Math.hypot(m.x - x, m.y - y) < GAP) ? `Too close to another lamp. They need ${GAP} tiles` : null;
}
// Where a lured creature is at this moment, and whether it has arrived.
export function where(s, m, c) { const cx = m.x + .5, cy = m.y + .5, d = Math.hypot(c.x - cx, c.y - cy) || 1, gone = Math.max(0, s.time - c.at) * PACE, left = Math.max(STAND, d - gone), u = left / d; return { x: cx + (c.x - cx) * u, y: cy + (c.y - cy) * u, there: left <= STAND }; }
const SEEN = new WeakMap(), look = (s, m, f) => { let c = SEEN.get(m); if (!c || !(s.time < c.till) || c.till - s.time > 1) SEEN.set(m, c = { till: s.time + .5, of: f() }); return c.of; };
export function lure(s, m, dt, ev, io) {
  const V = S.statOf(m), l = m.lured ||= [], C = look(s, m, () => { const on = S.powerOf(s, m).volts > 0; if (on) m.lit = true; else delete m.lit; return calls(s, m); }); if (l.length >= V.waits || !C.length) return;
  const go = io.feed(s, m, dt, true); if (!go) return; if (!C.some(o => o.k === m.call)) { let v = io.rand(s) * C.reduce((n, o) => n + o.n, 0); const o = C.find(o => (v -= o.n) < 0) || C[0]; m.call = o.k; m.left = V.secs * slow(o.k); }
  if ((m.left -= dt * go) > 0) return; const o = C.find(o => o.k === m.call);
  // It sets out from land if there is any that way, and from the clouds if not.
  let x, y; for (let i = 0; i < 12; i++) { const a = io.rand(s) * 6.283; x = m.x + .5 + Math.cos(a) * FROM; y = m.y + .5 + Math.sin(a) * FROM; if (S.tileAt(s, Math.floor(x), Math.floor(y))) break; }
  l.push({ k: o.k, i: o.isle, x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, at: Math.round(s.time * 100) / 100, hp: R.FOES[o.k].hp }); delete m.call; m.left = 0; ev.push({ e: 'lured', x, y, id: m.id, kind: o.k });
}
// The first creature standing in the light of a lamp within reach. It counts from the lamp, so it never matters which side a creature came from.
export function target(s, m) { const V = S.statOf(m); for (const id in s.machines) { const o = s.machines[id]; if (o.kind !== 'lurelamp' || !o.lured?.length || Math.hypot(o.x - m.x, o.y - m.y) > V.range) continue; for (const c of o.lured) { const q = where(s, o, c), L = q.there && livesBy(s, o).find(z => z.k === c.k); if (L && L.blade <= V.tier) return { lamp: o, c, q, L }; } } return null; }
export function zap(s, m, dt, ev, io) {
  const V = S.statOf(m); if (S.stored(m) >= V.cap) return; const T = target(s, m); if (!T) return; const go = io.feed(s, m, dt, true); if (!go) return;
  m.left ??= V.secs; if ((m.left -= dt * go) > 0) return; m.left = V.secs; const { lamp, c, q, L } = T; c.hp -= V.dmg; c.z = Math.round(s.time * 100) / 100; const done = c.hp <= 0;
  if (done) { const F = R.FOES[c.k]; note(m, 'combat', F.xp, F.blade > 2 || F.deep ? 5 : 3); lamp.lured = lamp.lured.filter(o => o !== c); m.store[L.drop[0]] = (m.store[L.drop[0]] || 0) + L.drop[1]; } ev.push({ e: 'coil', id: m.id, x: m.x + .5, y: m.y - .5, tx: q.x, ty: q.y - .4, kind: c.k, ...(done ? { done } : {}) });
}
export const busy = (s, m) => !!S.powerOf(s, m).volts && (m.kind === 'lurelamp' ? (m.lured?.length || 0) < S.statOf(m).waits && calls(s, m).length > 0 : S.stored(m) < S.statOf(m).cap && !!target(s, m));
export function want(s, m, k) { if (m.kind !== 'lurelamp') return; if (k == null) delete m.wants; else if (has(k) && livesBy(s, m).some(o => o.k === k && beaten(s, o))) m.wants = k; else return; delete m.call; SEEN.delete(m); }
export const clean = (m, o) => { if (m.kind === 'lurelamp' && has(m.wants)) o.wants = m.wants; if (m.kind === 'lurelamp' && has(m.call)) o.call = m.call; return o; }; // creatures on their way are not saved: they wander off
// ---------- the window
const low = t => t[0].toLowerCase() + t.slice(1), nm = i => low(R.ITEMS[i].name);
export function panel(h, { item, row, every, holds, held, sig, V, Pw }) {
  const { s, m, id, send, el, btn, img, sheet, redo, better, away } = h, watts = Pw.volts ? el('p', '', el('b', '', amount(s, m, Pw)[0]), amount(s, m, Pw)[1]) : el('p', '', el('b', '', 'No power, so it does nothing. '), 'It needs electricity: a source nearby, or a wire plugged in.');
  if (m.kind === 'sparkcoil') {
    const T = target(s, m), lamp = Object.values(s.machines).some(o => o.kind === 'lurelamp' && Math.hypot(o.x - m.x, o.y - m.y) <= V.range), inside = Object.keys(m.store).filter(i => m.store[i] > 0); if (sig(!!T, lamp, JSON.stringify(m.store))) return;
    return sheet(S.nameOf(m), V.does, item(inside[0] || 'sparkcoil', held >= V.cap ? 'It is full.' : !lamp ? 'No lure lamp close enough.' : T ? `Striking ${low(R.FOES[T.c.k].name)}.` : 'Waiting for something to strike.', `${holds}${inside.length ? ` Inside: ${inside.map(i => `${m.store[i]} ${nm(i)}`).join(', ')}.` : ''}`), watts, el('small', '', `It only strikes creatures a lure lamp has dazed, so stand it within ${Math.floor(V.range)} tiles of one.`), held ? row(btn('act', 'Take everything', () => { send({ t: 'empty', id }); redo(); })) : null, better(), row(away));
  }
  const all = livesBy(s, m), known = all.filter(o => beaten(s, o)), can = known.filter(o => o.blade <= V.tier), n = m.lured?.length || 0, tough = known.length - can.length, wild = all.filter(o => !o.mine && !beaten(s, o)).length, deep = all.find(o => o.mine && !beaten(s, o)); if (sig(n, m.wants, known.length, can.length, m.call)) return;
  const pick = (k, icon, label) => { const b = btn('pick', '', () => { send({ t: 'lure', id, kind: k }); redo(); }); b.append(img(icon), el('span', '', label)); b.ariaPressed = (m.wants ?? null) === k; return b; }, secs = m.wants && can.some(o => o.k === m.wants) ? every(V.secs * slow(m.wants)) : null;
  const more = [tough ? `${tough} more need${tough === 1 ? 's' : ''} a better lamp.` : '', wild ? `${wild} kind${wild === 1 ? '' : 's'} here you have not beaten yet.` : '', deep ? `Clear ${R.MINES[deep.mine].name.replace('The ', 'the ')} and its creatures come up too.` : ''].filter(Boolean).join(' ');
  return sheet(S.nameOf(m), V.does, item('lurelamp', !can.length ? 'Nothing will come yet.' : n >= V.waits ? 'It has all it can hold.' : !Pw.volts ? 'It is dark.' : secs ? `One every ${secs} seconds.` : `One every ${every()} seconds, or twice that for a big one.`, `${n} of ${V.waits} waiting in its light.`), watts,
    can.length ? el('div', '', el('h3', '', 'What it calls'), el('div', 'picks', pick(null, 'lurelamp', 'Anything'), ...can.map(o => pick(o.k, o.drop[0], R.FOES[o.k].name)))) : null, el('small', '', [more, 'They stand dazed and harm no one. A spark coil close by finishes them.'].filter(Boolean).join(' ')), better(), row(away));
}
