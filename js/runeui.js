// The rune table's window: which element to train, then one board after another. Every board is drawn on one canvas that a thumb can use,
// and is made here in small slices, so that the world (and a friend in it) never stops for it.
import * as R from './rules.js'; import * as Ru from './runes.js'; import * as Mg from './magic.js'; import { dice } from './runekit.js'; import { order } from './runesun.js';
import earth from './runeearth.js'; import fire from './runefire.js'; import water from './runewater.js'; import wind from './runewind.js'; import moon from './runemoon.js'; import light from './runelight.js'; import dark from './runedark.js';
export const KINDS = { earth, fire, water, wind, moon, light, dark };
const SOUND = { earth: 'till', fire: 'stone', water: 'water', wind: 'dash', moon: 'tap', light: 'spark', dark: 'tile' };
let U, runs = {}, now = null, view = 0, told = new Set(), live = null; // runs: one for each element, kept while the game is open. now: the element on the table, or nothing for the list
export const setup = o => { U = o; addEventListener('keydown', key, true); }, reset = () => { runs = {}; now = null; view++; };
const $ = id => document.getElementById(id), name = el => R.ELEMENTS[el].name;
// Tries to make a board for a few milliseconds at a time. If a hard one won't come, it settles for one round easier.
function build(of, n, shape, done) { const K = KINDS[of], rnd = dice(Math.random() * 2 ** 32); let t0 = performance.now(), off = false; const go = () => { if (off) return; const t = performance.now(); let B = null; while (!B && performance.now() - t < 9) B = K.make(n, rnd, shape); if (B) return done(B); if (performance.now() - t0 > 2500 && n > 1) { n--; t0 = performance.now(); } setTimeout(go, 4); }; setTimeout(go, 30); return () => { off = true; }; }
function room() { const box = $('sheet'), wide = Math.min(innerWidth, 460) - 36, V = parseFloat(getComputedStyle(box).getPropertyValue('--vh')) || innerHeight / 100; return [Math.max(240, (box.clientWidth || wide + 36) - 36), Math.max(250, V * 96 - 214)]; }
const shapeFor = of => { const [w, h] = room(), K = KINDS[of], g = K.drag ? [40, 62] : [0, 0]; return [Math.max(5, Math.floor((w - g[0]) / K.min)), Math.max(5, Math.floor((h - g[1]) / K.min))]; };
function round(r) { const all = Object.keys(KINDS).filter(k => Ru.open(U.state(), k)); r.of = r.el === 'sun' ? order(r.n, r.past, all, Math.random) : r.el; r.past.push(r.of); r.mode = KINDS[r.of].modes?.[0][0]; r.now = 'making'; r.stop?.(); r.stop = build(r.of, r.n, shapeFor(r.of), B => { r.B = B; r.s = KINDS[r.of].start(B); r.v = {}; r.now = 'play'; view++; U.redo(); }); view++; }
const fresh = el => { runs[el]?.stop?.(); runs[el] = { el, n: 1, hearts: Ru.HEARTS, past: [], got: 0 }; round(runs[el]); };
function play(r, x, y, mode, from) {
  const K = KINDS[r.of]; if (r.now !== 'play') return; return said(r, K.tap(r.s, x, y, mode, from));
}
function said(r, a) {
  const K = KINDS[r.of]; if (!a) return a; if (a === 'no') U.fx('clunk', 'no'); else if (a === 'ok') U.fx(r.of === 'earth' && r.mode === 'flag' ? 'tap' : SOUND[r.of], 'tap'); else { r.hearts--; U.fx('hurt', 'no'); live?.cv.classList.remove('shaken'); void live?.cv.offsetWidth; live?.cv.classList.add('shaken'); try { navigator.vibrate?.(60); } catch {} }
  if (a === 'burnt' && r.hearts > 0) { r.now = 'wait'; setTimeout(() => { if (r.now !== 'wait') return; r.s = K.start(r.B); r.v = {}; r.now = 'play'; bar(r); }, 1100); } else if (r.hearts <= 0) { r.now = 'lost'; U.fx('faint', 'no'); } else if (K.done(r.s)) win(r); bar(r); return a;
}
function win(r) { r.now = 'won'; r.pay = Ru.pay(r.of, r.n); r.got += r.pay; r.healed = r.n % Ru.BACK === 0 && r.hearts < Ru.HEARTS; if (r.healed) r.hearts++; U.fx('craft'); U.send({ t: 'rune', el: r.el, of: r.of, n: r.n }); }
// What changes during a round is changed in place, so the board under the finger stays the same element.
function bar(r) {
  if (!live || live.r !== r || !live.cv.isConnected) return; const K = KINDS[r.of], { el, btn, img } = U;
  const info = r.now === 'won' ? '' : K.info(r.s), sig = r.hearts + info; if (live.sig !== sig) { live.sig = sig; live.top.replaceChildren(el('span', 'runeh', ...Array.from({ length: Ru.HEARTS }, (_, i) => img('heart', i < r.hearts ? 'i' : 'i off'))), el('b', '', info)); live.top.firstChild.ariaLabel = `${r.hearts} of ${Ru.HEARTS} hearts`; }
  const f = r.now === 'wait' ? 'play' : r.now, foot = f + r.mode; if (live.foot === foot) return; live.foot = foot; const stop = btn('act alt', 'Stop', () => { if (stop.textContent === 'Stop') { stop.textContent = 'End run?'; setTimeout(() => { stop.textContent = 'Stop'; }, 2500); } else if (r.now === 'play') { r.now = 'lost'; bar(r); } }); // it sits beside the other buttons, so it asks once
  live.end.replaceChildren(...(f === 'won' ? [el('p', 'runewon', el('b', '', `+${r.pay} ${name(r.el)}`), r.healed ? ' and a heart back' : ''), el('div', 'row', btn('act', 'Next round', () => { r.n++; round(r); U.redo(); }))]
    : f === 'lost' ? [el('p', 'runewon', el('b', '', `You reached round ${r.n}. `), r.got ? `+${r.got} ${name(r.el)}` : ''), el('div', 'row', btn('act', 'Play again', () => { fresh(r.el); U.redo(); }), btn('act alt', 'Done', () => { delete runs[r.el]; now = null; view++; U.redo(); }))]
      : [el('div', 'row runerow', ...(K.modes || []).map(([k, t]) => { const b = btn('pick', t, () => { r.mode = k; bar(r); }); b.ariaPressed = r.mode === k; b.dataset.mode = k; return b; }), K.undo ? btn('act alt', 'Undo', () => { if (r.now === 'play') said(r, K.back(r.s)); }) : null, stop)]));
}
function board(r, away) {
  const { el, sheet } = U, K = KINDS[r.of], title = `${name(r.el)}, round ${r.n}`; if (r.now === 'making' || !r.s) { live = null; sheet(title, '', el('p', 'runewait', 'The runes are moving\u2026')); $('sheet').classList.add('rune'); return; }
  const cv = el('canvas', 'board'), top = el('div', 'runetop'), end = el('div', 'runeend'), say = !told.has(r.of) || r.n === 1 ? el('p', 'runesay', K.say) : null; told.add(r.of); sheet(title, '', top, say, cv, end); $('sheet').classList.add('rune'); live = { r, cv, top, end }; bar(r);
  const [w, h] = K.size(r.s), [W, H] = room(), dpr = Math.min(3, devicePixelRatio || 1), k = Math.min(W / w, H / h, 2.3), q = Math.max(1, Math.floor(k * dpr * 20) / 20); cv.width = Math.round(w * q); cv.height = Math.round(h * q); cv.style.width = cv.width / dpr + 'px'; cv.style.height = cv.height / dpr + 'px'; cv.ariaLabel = K.say;
  let d = null; const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * w, (e.clientY - b.top) / b.height * h]; }, other = () => K.modes?.find(([m]) => m !== r.mode)?.[0];
  cv.onpointerdown = e => { if (d || e.button > 0 && e.button !== 2) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} const [x, y] = at(e), mode = e.button === 2 && other() || r.mode; d = { id: e.pointerId, x: e.clientX, y: e.clientY, mode };
    if (K.drag) { const i = K.cell(r.s, x, y); d.cell = i; d.from = i < 0 ? null : r.s.v[i]; if (play(r, x, y, mode) === 'bad' || i < 0) d.off = true; } else if (K.hold && e.button !== 2) d.t = setTimeout(() => requestAnimationFrame(() => { if (!d || d.off) return; d.off = true; if (play(r, x, y, other())) try { navigator.vibrate?.(15); } catch {} }), 340); }; // a frame later, so a quick tap on a slow phone is never taken for a long one
  cv.onpointermove = e => { if (d?.id !== e.pointerId) return; if (K.drag) { if (d.off) return; const [x, y] = at(e), i = K.cell(r.s, x, y); if (i === d.cell || i < 0) return; d.cell = i; if (play(r, x, y, d.mode, d.from) === 'bad') d.off = true; } else if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 16) { clearTimeout(d.t); d.off = true; } };
  cv.onpointerup = e => { if (d?.id !== e.pointerId) return; clearTimeout(d.t); const q = d; d = null; if (!K.drag && !q.off) play(r, ...at(e), q.mode); }; cv.onpointercancel = e => { if (d?.id === e.pointerId) { clearTimeout(d.t); d = null; } };
  const mine = live, g = cv.getContext('2d'); let last = performance.now(); const frame = t => { if (live !== mine || !cv.isConnected) { if (live === mine) live = null; return; } const dt = Math.min(.05, (t - last) / 1000); last = t; g.setTransform(q, 0, 0, q, 0, 0); K.draw(g, r.s, t / 1000, r.v, r.now === 'won' || r.now === 'lost' && r.of === 'earth', dt); requestAnimationFrame(frame); }; requestAnimationFrame(frame);
}
function key(e) { const r = live?.r, K = r && KINDS[r.of]; if (!K || !live.cv.isConnected || r.now !== 'play' || e.ctrlKey || e.metaKey || e.altKey || /TEXTAREA|INPUT/.test(e.target.tagName)) return; if (!K.key || !/^[1-9]$/.test(e.key)) return; e.stopPropagation(); e.preventDefault(); said(r, K.key(r.s, +e.key, r.mode)); }
export function panel({ away }) {
  const s = U.state(), l = Ru.offers(s), r = now && runs[now], best = U.me().runes || {}; if (now && (!r || !l.includes(now))) now = null; if (U.again('rune' + view + now + (now ? innerWidth + 'x' + innerHeight : l.map(k => k + Mg.levelOf(s, k) + best[k])))) return; if (now) return board(r);
  live = null; const { el, btn, img, sheet } = U;
  sheet('Rune table', l.length ? 'Each round is harder, and teaches more.' : 'Win a wild flame first.', ...l.map(k => { const b = btn('go', '', () => { now = k; view++; if (!runs[k]) fresh(k); U.redo(); }), on = runs[k]; b.append(img('el_' + k, ''), el('span', 'runename', el('b', '', name(k)), el('small', '', `Level ${Mg.levelOf(s, k)}`)), el('small', '', on ? `Round ${on.n}` : best[k] ? `Best: round ${best[k]}` : '')); b.dataset.el = k; return b; }), el('div', 'row', away));
}
// For tests: what is on the table, and a way to start at a later round.
export const test = { now: () => live && { r: live.r, K: KINDS[live.r.of] }, jump: n => { const r = runs[now]; r.n = n; round(r); U.redo(); } };
