// How big the buttons and windows are. Auto keeps the big-phone layout as it is and shrinks the whole of it to fit a smaller phone; a player can pick their own size.
// Kept on this device only, never in a world: the same world may be played on a phone and on a computer.
const KEY = 'cloudwick.gui', STEPS = [.7, .8, .9, 1, 1.1, 1.2, 1.3], CLEAR = [1, .75, .5], root = () => document.documentElement.style;
const WIDE = 430, TALL = 660, LONG = 930, LEAST = .8; // the smallest phone that gets the full layout: its width and height upright, its length on its side. Auto never goes below LEAST, so a thumb still hits
let set = { hud: 0, win: 0, clear: 1 }, U; // 0 is Auto
try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; for (const k of ['hud', 'win']) if (STEPS.includes(o[k])) set[k] = o[k]; if (CLEAR.includes(o.clear)) set.clear = o.clear; } catch {}

// What Auto picks for the buttons on a screen of w by h. A hair under full size stays full size.
export function auto(w, h, touch) { if (!touch) return 1; const k = h >= w ? Math.min(w / WIDE, h / TALL) : w / LONG; return k > .95 ? 1 : Math.round(Math.max(LEAST, k) * 100) / 100; }
// The biggest size that still leaves room for everything.
export const most = (w, h) => Math.max(LEAST, Math.min(w / 320, h / (h >= w ? 480 : 330)));
const touch = () => matchMedia('(pointer: coarse)').matches, base = k => k === 'hud' ? auto(innerWidth, innerHeight, touch()) : 1, top = k => Math.max(base(k), most(innerWidth, innerHeight));
export const size = k => set[k] ? Math.min(set[k], top(k)) : base(k);
const tight = () => base('hud') < 1; // a smaller phone, whatever size its player picked
export function fit() { document.body.classList.toggle('tight', tight()); goal(); root().setProperty('--hud', size('hud')); root().setProperty('--win', size('win')); root().setProperty('--clear', set.clear); }
function put(o) { Object.assign(set, o); try { localStorage.setItem(KEY, JSON.stringify(set)); } catch {} fit(); U.measure(); U.redo(); }
const step = (k, d) => { const now = size(k), l = d > 0 ? STEPS.filter(s => s > now + .005 && s <= top(k) + .005) : STEPS.filter(s => s < now - .005).reverse(); return l[0]; };
const pct = n => Math.round(n * 100) + '%';

// The quest banner: one short line on smaller phones, all of it elsewhere, until the player opens or closes it. An open one leads to the questbook.
const GOAL = 'cloudwick.goal'; let shut = null; try { shut = { 1: true, 0: false }[localStorage.getItem(GOAL)] ?? null; } catch {}
const isShut = () => shut ?? tight();
function goal() { const s = isShut(), b = document.getElementById('goalarrow'); document.getElementById('goalbox').classList.toggle('shut', s); b.ariaExpanded = !s; b.ariaLabel = s ? 'Show the whole quest' : 'Make the quest shorter'; }
function turn() { shut = !isShut(); try { localStorage.setItem(GOAL, shut ? 1 : 0); } catch {} goal(); U.measure(); }
export function setup(o) {
  U = o; fit(); document.getElementById('goalarrow').onclick = () => { U.tap(); turn(); };
  document.getElementById('goal').onclick = () => { U.tap(); isShut() ? turn() : U.quest(); };
}
// A short window at the top, so the buttons below show each change as it is made.
export function open() { U.show(() => {
  if (U.again('gui' + JSON.stringify(set) + innerWidth + 'x' + innerHeight)) return;
  const row = (k, name) => { const go = d => { const to = step(k, d), b = U.btn('pick', d < 0 ? '\u2212' : '+', () => put({ [k]: to }), !to); b.ariaLabel = name + (d < 0 ? ', smaller' : ', bigger'); return b; }; return U.el('div', 'line sizes', U.el('span', '', name), go(-1), U.el('b', '', set[k] ? pct(size(k)) : 'Auto'), go(1)); };
  const same = !set.hud && !set.win && set.clear === 1;
  U.sheet('Screen', '', row('hud', 'Buttons'), row('win', 'Windows'),
    U.el('div', 'line', 'See-through buttons', U.btn('pick', set.clear === 1 ? 'Off' : set.clear === .75 ? 'A little' : 'A lot', () => put({ clear: CLEAR[(CLEAR.indexOf(set.clear) + 1) % CLEAR.length] }))),
    U.el('div', 'row', U.btn('act alt', 'Back to Auto', () => put({ hud: 0, win: 0, clear: 1 }), same), U.btn('act', 'Done', U.done)));
  document.getElementById('sheet').classList.add('gui');
}); }
