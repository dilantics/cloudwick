// What a pipe may take out of a chest. Each side of a pipe can have a list, p.only[dir] = { item: how many to leave behind }. No list: everything, as pipes always did.
// The list sits on the side that touches the chest, so two pipes on one chest can carry different things.
import * as R from './rules.js'; import * as S from './sim.js';
export const MOST = 60, LEAVE = [0, 1, 4, 16, 32, 64, 128, 256, 512, 1000, 2000, 5000, 10000], SIDES = ['Left', 'Right', 'Above', 'Below', 'Under it'];
const known = i => typeof i === 'string' && Object.hasOwn(R.ITEMS, i);
// One line can touch a chest in several places: what any of them may take can go, and the smallest number to leave counts.
export const join = (a, b) => { if (!a || !b) return null; const o = { ...a }; for (const i in b) o[i] = Math.min(o[i] ?? Infinity, b[i]); return o; };
// How many of something a line may take out of this chest. lists = Map of chest to its list.
export const spare = (lists, c, i) => { const l = lists.get(c), n = c.box[i] || 0; return !l ? n : Object.hasOwn(l, i) ? Math.max(0, n - l[i]) : 0; };
// a = { k: the pipe's tile, dir: its side, item, on, leave }
export function act(s, m, a) {
  if (!m?.box || !known(a.item) || !S.outlets(s, m).some(q => q.k === a.k && q.dir === a.dir)) return false; const p = s.tubes[a.k], l = { ...p.only?.[a.dir] }; if (a.on === true && Object.keys(l).length >= MOST && !Object.hasOwn(l, a.item)) return false;
  if (a.on === true) l[a.item] = Number.isInteger(a.leave) ? Math.max(0, Math.min(1e6, a.leave)) : l[a.item] || 0; else delete l[a.item]; const all = { ...p.only }; if (Object.keys(l).length) all[a.dir] = l; else delete all[a.dir]; if (Object.keys(all).length) p.only = all; else delete p.only; return true;
}
export const clean = only => { const o = {}; for (let d = 0; d < 5; d++) { const l = only?.[d], e = l && typeof l === 'object' ? Object.entries(l).filter(([i, n]) => known(i) && n >= 0).slice(0, MOST) : []; if (e.length) o[d] = Object.fromEntries(e.map(([i, n]) => [i, Math.min(1e6, Math.floor(n))])); } return Object.keys(o).length ? o : null; };
// ---------- in the chest's window. Nothing at all while no pipe can take from it.
let side = null, adding = false;
export const sig = (s, m) => JSON.stringify([S.outlets(s, m), side, adding]);
export function box({ s, m, send, el, btn, img, redo }) {
  const outs = S.outlets(s, m); if (!outs.length) return null; const n = Math.max(0, outs.findIndex(q => q.k + '/' + q.dir === side)), o = outs[n], l = o.only || {}, mine = Object.keys(l).sort(R.byKind), rest = Object.keys(m.box).filter(i => m.box[i] > 0 && !Object.hasOwn(l, i)).sort(R.byKind), put = (item, on, leave) => send({ t: 'pick', id: m.id, k: o.k, dir: o.dir, item, on, ...(leave == null ? {} : { leave }) });
  const row = i => { const at = LEAVE.findLastIndex(v => v <= l[i]), step = (name, v) => { const b = btn('pick', name, () => put(i, true, v), v == null); b.ariaLabel = `${name === '+' ? 'Leave more' : 'Leave less'} ${R.ITEMS[i].name}`; return b; }, x = btn('pick off', '×', () => put(i, false)); x.ariaLabel = `Stop sending ${R.ITEMS[i].name}`; return el('div', 'pipepick', img(i, ''), el('div', '', el('b', '', R.ITEMS[i].name), el('small', '', l[i] ? `Leaves ${l[i].toLocaleString('en-US')}` : 'Sends all')), step('−', l[i] > LEAVE[at] ? LEAVE[at] : LEAVE[at - 1]), step('+', LEAVE[at + 1]), x); };
  const open = mine.length ? adding : true;
  return el('div', 'pipepicks', el('h3', '', 'Pipes take out'), outs.length > 1 ? el('div', 'picks', ...outs.map((q, k) => { const b = btn('pick', SIDES[q.dir], () => { side = q.k + '/' + q.dir; adding = false; redo(); }); b.ariaPressed = k === n; return b; })) : null,
    el('p', '', mine.length ? 'Only these:' : 'Everything. Tap to send only some things.'), ...mine.map(row), mine.length && rest.length ? el('div', 'row', btn('pick', adding ? 'Done' : 'Add more', () => { adding = !adding; redo(); })) : null,
    open && rest.length ? el('div', 'pack box', el('div', 'grid', ...rest.map(i => { const b = btn('cell', '', () => put(i, true)); b.append(img(i, '')); b.dataset.tip = i; b.ariaLabel = `Send ${R.ITEMS[i].name}`; return b; }))) : null);
}
export const reset = () => { side = null; adding = false; };
