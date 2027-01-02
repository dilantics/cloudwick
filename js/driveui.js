// The windows of a drive and of a Vault interface, and what they share with the Vault's own window (vaultui.js). The rules are in vaultnet.js.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Vt from './vault.js'; import * as Vn from './vaultnet.js'; import { CELLS, CAPS } from './vaultart.js'; import { LEAVE } from './pipepick.js'; import { short } from './toolkit.js';
export const num = n => n < 1000 ? String(n) : n < 1e6 ? Math.floor(n / 1000) + 'k' : Math.floor(n / 1e5) / 10 + 'm', full = n => n.toLocaleString('en-US');
// A grid that keeps the squares it has, so a tap never lands on one that was just swapped out.
export const keyed = (at, list, draw) => { const o = at.cells ||= new Map(), l = list.map(([i, sig, ...more]) => { let c = o.get(i); if (!c || c.sig !== sig) { const n = draw(i, c?.el, ...more); o.set(i, c = { el: n, sig }); } return c.el; }); for (const i of o.keys()) if (!list.some(q => q[0] === i)) o.delete(i); if (l.length !== at.children.length || l.some((e, n) => at.children[n] !== e)) at.replaceChildren(...l); };
export const square = ({ btn, fill }, i, n, old, word, fn) => { const c = old || btn('cell', '', fn); c.replaceChildren(); fill(c, i, n); const t = c.querySelector('span'); if (t && n >= 1000) t.textContent = num(n); c.dataset.tip = i; c.ariaLabel = `${word} ${R.ITEMS[i].name}`; return c; };
export const held = c => `${Vn.kindsIn(c)} of ${CELLS[c.t]} kinds, ${full(Vn.itemsIn(c))} of ${full(CAPS[c.t])} items`;
const level = (el, c) => { const b = el('i', 'level', el('i')); b.firstChild.style.width = Math.min(100, Math.ceil(Math.max(Vn.itemsIn(c) / CAPS[c.t], Vn.kindsIn(c) / CELLS[c.t]) * 100)) + '%'; return b; };
// ---------- cells: the slots, the one being looked at, and those in the bag
let seen = {};
export const reset = () => { seen = {}; };
export const cellSig = (s, m) => JSON.stringify([m.id, m.cells, seen, s.cellbox && Object.keys(s.cellbox), R.FULL_KEYS.filter(i => s.inv[i] > 0), Object.keys(CELLS).map(i => s.inv[i])]);
export function cells(U, m) {
  const { s, me, send, el, btn, img, cost, redo } = U, l = m.cells || {}, id = m.id, drive = Vn.isDrive(m), size = Vn.slots(m), at = seen.id === id && l[seen.n] ? seen.n : null, c = at == null ? null : l[at], up = c && Vn.better(c.t), C = up && R.CRAFT[up];
  const slot = n => { const q = l[n], b = btn('cell vslot' + (q ? '' : ' none') + (at === n ? ' on' : ''), '', () => { if (!q) return; seen = at === n ? {} : { id, n }; redo(); }); if (q) { b.append(img(q.t, ''), level(el, q)); b.dataset.tip = q.t; } b.dataset.n = n; b.ariaLabel = q ? `${R.ITEMS[q.t].name}, ${held(q)}` : 'Empty slot'; b.ariaPressed = at === n; return b; };
  const mine = drive ? [...R.FULL_KEYS.filter(i => s.inv[i] > 0 && s.cellbox?.[i]), ...Object.keys(CELLS).filter(i => s.inv[i] > 0).reverse()] : [], free = Array.from({ length: size }, (_, n) => n).some(n => !l[n]);
  return el('div', 'vcellbox', el('div', 'pack box', el('div', 'grid vcells', ...Array.from({ length: size }, (_, n) => slot(n)))),
    c ? el('div', 'vcell', el('div', 'item', img(c.t, ''), el('p', '', el('b', '', R.ITEMS[c.t].name), el('small', '', held(c))), btn('pick', 'Take out', () => { send({ t: 'vcell', id, n: at, out: true }); seen = {}; redo(); })),
      Vn.kindsIn(c) ? el('div', 'grid vholds', ...Object.keys(c.box).sort(R.byKind).map(i => { const e = el('div', 'cell', img(i, ''), el('span', '', num(c.box[i]))); e.dataset.tip = i; e.title = R.ITEMS[i].name; return e; })) : null,
      C && S.unlocked(s, C) ? el('div', 'part', img(up, ''), el('div', '', el('b', '', `Make it a ${R.ITEMS[up].name.toLowerCase()}`), el('small', '', `Up to ${full(CAPS[up])} items. Keeps what is in it.`), cost(C.in)), btn('act', 'Upgrade', () => send({ t: 'vcell', id, n: at, up: true }), !S.canPay(s, C.in, me))) : null) : null,
    ...mine.map(i => { const q = Vn.isFull(i) ? s.cellbox[i] : null; return el('div', 'part', img(Vn.tierOf(i), ''), el('div', '', el('b', '', R.ITEMS[Vn.tierOf(i)].name), el('small', '', q ? held(q) : `${CELLS[i]} kinds, ${full(CAPS[i])} items`)), btn('act', 'Put in', () => send({ t: 'vcell', id, item: i }), !free)); }));
}
export function drive(U, m) {
  const { s, el, btn, sheet, again, carried, send, close } = U, v = Vn.vaultOfDrive(s, m), box = document.getElementById('sheet'), some = Vn.cellsOf(m).some(Vn.kindsIn); if (again('drive' + !!v + cellSig(s, m) + carried())) return; const top = box.scrollTop;
  sheet('Drive', v ? '' : 'No Vault yet. Stand it beside one, or join them with Vault cable.', el('div', 'vault', cells(U, m)), el('div', 'row', btn('act alt', some ? 'Take the filled cells out to pick it up' : 'Pick up', () => { send({ t: 'unmachine', id: m.id }); close(); }, some))); box.scrollTop = top;
}
// ---------- an interface: what goes in, and whether anything comes back
let W = null, from = 'vault', find = '', adding = null;
export const open = () => { W = null; from = 'vault'; find = ''; adding = null; };
export const ownerOf = (s, k, dir) => Object.values(s.machines).find(v => Vt.is(v) && v.net?.faces.some(q => q.k === k && q.dir === dir)) || null;
export function face(U, k, dir) {
  const { s, send, el, btn, img, sheet, again, carried, redo, close } = U, f = s.vlines?.[k]?.f?.[dir]; if (!f) return close(); const q = Vn.sidesOf(s, k)[dir], m = s.machines[q.id], v = ownerOf(s, k, dir), x = k % R.W, y = k / R.W | 0, l = f.in || {}, mine = Object.keys(l).sort(R.byKind), name = m ? short(m) : 'nothing';
  adding ??= !mine.length; const show = adding || !mine.length, key = [k, dir, q.id, show, from].join(), fresh = !W || W.key !== key || !W.root.isConnected, pick = (item, on, leave) => send({ t: 'vpick', x, y, dir, item, on, ...(leave == null ? {} : { leave }) }), has = i => v?.box[i] || 0;
  const sig = 'face' + key + find + JSON.stringify([f, v?.box, v && Vt.on(s, v)]) + carried(); if (fresh) build(); if (again(sig) && !fresh) return; draw();
  function build() {
    const box = document.getElementById('sheet'), top = W?.root.isConnected ? box.scrollTop : 0; W = { key, note: el('p', 'vpower', ''), rows: el('div', 'pipepicks'), back: btn('pick', '', () => send({ t: 'vback', x, y, dir, on: !st().back })) }; const st = () => U.now().vlines?.[k]?.f?.[dir] || {};
    const add = []; if (show) {
      const i = document.createElement('input'); i.type = 'search'; i.placeholder = i.ariaLabel = from === 'vault' ? 'Search the Vault' : 'Search your bag'; i.value = find; i.autocomplete = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.oninput = () => { find = i.value.trim().toLowerCase(); redo(); }; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); if (e.key === 'Escape') { if (find) { i.value = find = ''; redo(); } else close(); } };
      W.grid = el('div', 'grid'); W.none = el('p', 'hint', ''); add.push(el('div', 'picks', ...[['vault', 'Vault'], ['bag', 'Bag']].map(([t, n]) => { const b = btn('pick', n, () => { from = t; find = ''; redo(); }); b.ariaPressed = from === t; return b; })), el('div', 'vfind', i), el('div', 'pack box vadd', W.grid), W.none);
    }
    W.more = btn('pick', '', () => { adding = !show; find = ''; redo(); });
    W.root = el('div', 'vault vface', W.note, el('div', 'line', el('span', '', el('b', '', 'Back to the Vault'), el('small', '', `What comes out of the ${name}.`)), W.back), el('h3', '', `Into ${name}`), ...add, W.rows, el('div', 'row', W.more, btn('act alt', 'Take it off', () => { send({ t: 'vface', x, y, dir, off: true }); close(); })));
    sheet('Vault interface', '', W.root); box.scrollTop = top;
  }
  function draw() {
    W.note.textContent = !m ? 'Nothing stands here.' : !v ? 'No Vault on this cable.' : !Vt.on(s, v) ? 'The Vault has no power.' : ''; W.note.hidden = !W.note.textContent; W.back.textContent = f.back ? 'On' : 'Off'; W.back.ariaPressed = !!f.back; W.back.ariaLabel = `Back to the Vault: ${f.back ? 'on' : 'off'}`;
    const row = i => { const at = LEAVE.findLastIndex(n => n <= l[i]), step = (t, n) => { const b = btn('pick', t, () => pick(i, true, n), n == null); b.ariaLabel = `${t === '+' ? 'Leave more' : 'Leave less'} ${R.ITEMS[i].name}`; return b; }, off = btn('pick off', '×', () => pick(i, false)); off.ariaLabel = `Stop sending ${R.ITEMS[i].name}`; return el('div', 'pipepick', img(i, ''), el('div', '', el('b', '', R.ITEMS[i].name), el('small', '', l[i] ? `Leaves ${full(l[i])} in the Vault` : has(i) ? 'Sends all' : 'None in the Vault')), step('−', l[i] > LEAVE[at] ? LEAVE[at] : LEAVE[at - 1]), step('+', LEAVE[at + 1]), off); };
    W.rows.replaceChildren(...mine.map(row)); W.more.hidden = !mine.length; W.more.textContent = show ? 'Done' : 'Add more';
    if (!show) return; const src = from === 'vault' ? v?.box || {} : s.inv, all = Object.keys(src).filter(i => src[i] > 0 && !Vn.isFull(i) && R.ITEMS[i] && !R.ITEMS[i].hidden).sort(R.byKind), list = all.filter(i => !find || R.ITEMS[i].name.toLowerCase().includes(find));
    keyed(W.grid, list.map(i => [i, src[i] + '/' + Object.hasOwn(l, i)]), (i, old) => { const c = square(U, i, src[i], old, 'Send', () => pick(i, !Object.hasOwn(U.now().vlines?.[k]?.f?.[dir]?.in || {}, i))); c.classList.toggle('on', Object.hasOwn(l, i)); c.ariaPressed = Object.hasOwn(l, i); return c; });
    W.none.hidden = list.length > 0; W.none.textContent = all.length ? 'Nothing by that name.' : from === 'vault' ? 'The Vault is empty.' : 'Your bag is empty.';
  }
}
