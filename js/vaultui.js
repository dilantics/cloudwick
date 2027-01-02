// The Vault's window: everything in it in one list, making things to order, and its cells, power and pipes. Opened at the Vault, at a terminal or from the pocket.
// The search box stays in place while the list behind it changes, or a phone would put its keyboard away every second.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Vt from './vault.js'; import * as Pp from './pipepick.js'; import * as Vn from './vaultnet.js'; import * as Du from './driveui.js'; import { num, full } from './driveui.js'; import { gets } from './grid.js';
let tab = 'items', find = '', sel = null, many = 1, W = null, cans = null;
export const reset = () => { find = ''; sel = null; many = 1; W = null; cans = null; Du.reset(); };
export const show = t => { tab = t; }; // where the window opens
const match = i => !find || R.ITEMS[i].name.toLowerCase().includes(find);
// The glow on the Vault and its terminals, looked up twice a second.
const lit = new WeakMap(), joined = new WeakMap(); export const glows = (s, m) => { const t = Math.floor(s.time * 2), o = lit.get(m); if (o?.t === t) return o.on; const v = Vt.is(m) ? m : Vt.vaultOf(s, m), on = v && Vt.on(s, v) ? 1 : 0; lit.set(m, { t, on }); return on; };
// A drive shows how many cells sit in it, lit while its Vault has power.
export const fills = (s, d) => { const t = Math.floor(s.time * 2), o = joined.get(d); if (o?.t === t) return o.n; const v = Vn.vaultOfDrive(s, d), n = Object.keys(d.cells || {}).length + (v && Vt.on(s, v) ? 9 : 0); joined.set(d, { t, n }); return n; };
export function panel(U, v, desk) {
  const { s, me, send, el, btn, img, fill, sheet, again, carried, redo, sortBag, kit, better, close } = U, id = v.id, box = document.getElementById('sheet'), wide = innerWidth >= 820;
  const core = Math.hypot(me.x - v.x - .5, me.y - v.y - .5) <= 9, makes = Vt.canOrder(s, v), on = Vt.on(s, v); let at = tab; if ((at === 'make' && !makes) || (at === 'setup' && !core)) at = 'items'; if (at !== 'make') sel = null;
  const key = [id, desk?.id, at, wide, core, makes, sel].join(), fresh = !W || W.key !== key || !W.root.isConnected;
  const free = m => !Vn.cellsOf(m).some(Vn.kindsIn) && !m.orders, lift = m => el('div', 'row', btn('act alt', m.kind === 'vterm' ? 'Pick up the terminal' : free(m) ? 'Pick up' : m.orders ? 'Cancel its orders to pick it up' : 'Take the filled cells out to pick it up', () => { send({ t: 'unmachine', id: m.id }); close(); }, m.kind !== 'vterm' && !free(m)));
  const tabs = () => el('div', 'vtabs', ...[['items', 'Items'], makes && ['make', 'Craft'], core && ['setup', 'Setup']].filter(Boolean).map(([k, n]) => { const b = btn('pick', n, () => { tab = k; sel = null; redo(); box.scrollTop = 0; }); b.ariaPressed = k === at; return b; }));
  const search = () => { const i = document.createElement('input'); i.type = 'search'; i.placeholder = i.ariaLabel = 'Search'; i.value = find; i.autocomplete = 'off'; i.spellcheck = false; i.enterKeyHint = 'done'; i.oninput = () => { find = i.value.trim().toLowerCase(); redo(); }; i.onkeydown = e => { if (e.key === 'Enter') i.blur(); if (e.key === 'Escape') { if (find) { i.value = find = ''; redo(); } else close(); } }; return i; };
  const grid = Du.keyed, square = (...a) => Du.square(U, ...a);
  if (fresh) build(); if (!fresh && again('vault' + key + find + many + on + JSON.stringify([v.box, v.cells, v.v, v.orders, v.state]) + (at === 'setup' ? Pp.sig(s, v) + Du.cellSig(s, v) + JSON.stringify([kit.key(v), v.got, v.net?.drives.map(d => [d.id, d.cells]), v.net?.faces.map(q => [q.k, q.dir, q.m.id, q.f]), Math.floor(S.powerOf(s, v).sum)]) : '') + carried())) return; draw();

  function build() {
    const keep = box.scrollTop; W = { key }; const power = W.power = el('p', 'vpower', 'The Vault has no power.'), count = W.count = el('small', 'vcount', ''), head = [tabs(), power];
    if (at === 'items') {
      W.grid = el('div', 'grid'); W.none = el('p', 'hint', ''); W.pack = el('div', 'pack'); W.stack = btn('pick stackb', 'Quick stack', () => send({ t: 'putaway', id }));
      const bagp = el('div', 'half bagp', el('div', 'line', el('b', '', wide ? 'Your bag' : 'Bag'), W.stack, sortBag()), W.pack, desk ? lift(desk) : null), chestp = el('div', 'half chestp', ...head, el('div', 'vfind', search(), count), el('div', 'pack box boxin', W.grid), W.none);
      W.root = el('div', 'sides vault', chestp, bagp); sheet('Vault', '', W.root); chestp.prepend(...box.querySelectorAll(':scope > .x, :scope > h2')); box.style.setProperty('--rows', Math.ceil(S.roomIn(s) / R.HOT));
    } else if (at === 'make') {
      W.orders = el('div', 'vorders'); W.root = el('div', 'vault', ...head, W.orders);
      if (sel) { // one thing: how many, and what that takes
        const i = document.createElement('input'), set = n => { many = Math.max(1, Math.min(Vt.MOST, Math.floor(n) || 1)); i.value = many; redo(); }; i.type = 'text'; i.inputMode = 'numeric'; i.ariaLabel = 'How many'; i.value = many; i.oninput = () => { const n = parseInt(i.value, 10); if (n > 0) { many = Math.min(Vt.MOST, n); redo(); } }; i.onblur = () => { i.value = many; };
        W.has = el('small', '', ''); W.takes = el('div', 'vtakes'); W.go = btn('act', 'Make', () => { send({ t: 'vorder', id, item: sel, n: many }); sel = null; redo(); });
        W.root.append(el('div', 'item', img(sel, ''), el('p', '', el('b', '', R.ITEMS[sel].name), W.has)), el('div', 'vmany', btn('pick', '−', () => set(many - 1)), i, btn('pick', '+', () => set(many + 1)), btn('pick', '+10', () => set(many === 1 ? 10 : many + 10)), btn('pick', 'Most', () => set(Vt.most(s, v, sel)))), W.takes, el('div', 'row', btn('act alt', 'Back', () => { sel = null; redo(); }), W.go));
      } else { W.grid = el('div', 'grid'); W.none = el('p', 'hint', ''); W.root.append(el('div', 'vfind', search()), el('div', 'pack box', W.grid), W.none); if (desk) W.root.append(lift(desk)); }
      sheet('Vault', '', W.root);
    } else { W.body = el('div', ''); W.root = el('div', 'vault', ...head, W.body); sheet(S.nameOf(v), '', W.root); }
    box.classList.add('vaulted'); if (at !== 'items') box.scrollTop = keep;
  }
  function draw() {
    W.power.hidden = on;
    if (at === 'items') {
      const l = Object.keys(v.box).filter(i => v.box[i] > 0 && match(i)).sort(R.byKind), b = s.bag || [], room = Vn.room(v); W.count.replaceChildren(el('span', room.kinds >= room.most ? 'low' : '', `${full(room.kinds)} of ${full(room.most)} kinds`), el('span', room.items >= room.cap ? 'low' : '', `${num(room.items)} of ${num(room.cap)} items`));
      grid(W.grid, l.map(i => [i, v.box[i]]), (i, old) => { const c = square(i, v.box[i], old, 'Take', () => send({ t: 'stow', id, item: i, out: true })); c.dataset.out = 1; return c; });
      W.none.hidden = l.length > 0; W.none.textContent = find ? 'Nothing by that name.' : room.most ? 'Empty.' : v.net?.drives.length ? 'Put a cell in its drive.' : 'It needs a drive with a cell.'; box.style.setProperty('--crows', Math.max(3, Math.min(8, Math.ceil(room.kinds / R.HOT)) + 1));
      const cell = k => { const i = b[k], c = btn('cell' + (i ? '' : ' none'), '', () => { if (i) send({ t: 'stow', id, item: i }); }); if (i) { fill(c, i); c.dataset.tip = i; } c.dataset.slot = k; c.ariaLabel = i ? `Store ${R.ITEMS[i].name}` : 'Empty slot'; return c; }, slots = (a, z) => Array.from({ length: z - a }, (_, k) => cell(a + k)), sc = W.pack.querySelector('.rows')?.scrollTop | 0, sig = carried();
      if (W.bag !== sig) { W.bag = sig; W.pack.replaceChildren(el('div', 'grid rows', ...slots(R.HOT, S.roomIn(s))), el('div', 'grid hot', ...slots(0, R.HOT))); const r = W.pack.firstChild; r.classList.toggle('long', r.scrollHeight > r.clientHeight + 1); r.scrollTop = sc; } W.stack.dataset.any = +(S.toPutAway(s, me, v).length > 0);
    } else if (at === 'make') {
      const jobs = Vt.jobsOf(v); grid(W.orders, (v.orders || []).map((o, n) => [o.id, [Vt.left(o), v.state, n < jobs, Object.keys(o.pool).length].join(), o, n]), (_, old, o, n) => { const left = Vt.left(o), word = !left ? 'No room in the Vault' : n >= jobs ? 'Waiting' : v.state === 'power' ? 'No power' : Object.keys(o.owe).length ? `Waiting for ${R.ITEMS[Object.keys(o.owe)[0]].name.toLowerCase()}` : '', bar = el('div', 'bar', el('i')); bar.firstChild.style.width = Math.round((1 - left / o.all) * 100) + '%'; const x = btn('pick', 'Cancel', () => send({ t: 'vcancel', id, o: o.id })), r = old || el('div', 'vorder'); r.replaceChildren(img(o.i, ''), el('div', '', el('b', '', `${o.n > 1 ? o.n + ' × ' : ''}${R.ITEMS[o.i].name}`), word ? el('small', '', word) : null, bar), x); return r; });
      const st = Vt.stations(s, v); if (sel) {
        const P = Vt.plan(s, v, sel, many, st), chips = (o, cls) => el('span', 'cost', ...Object.keys(o).sort(R.byKind).map(i => { const e = el('span', cls, img(i), full(o[i])); e.dataset.tip = i; return e; })), row = (name, o, cls) => Object.keys(o).length ? el('div', 'vline', el('b', '', name), chips(o, cls)) : null, need = [...new Set(P.wants.map(k => { const r = R.RECIPES[k], m = r.at || 'furnace'; return (r.pot ? R.UPGRADES[m][r.pot - 1].name : R.MACHINES[m].name).toLowerCase(); }))];
        W.has.textContent = `${full(v.box[sel] || 0)} in the Vault`; W.takes.replaceChildren(...[row('Missing', P.miss, 'lack'), P.miss && need.length ? el('small', '', `Or put a Vault interface on a ${need.join(' and a ')}.`) : null, row('Uses', P.uses, 'ok'), row('Makes first', P.made, 'ok')].filter(Boolean)); W.go.disabled = !P.ok || !on || (v.orders || []).length >= Vt.ORDERS; W.go.textContent = `Make ${full(many)}`;
      } else {
        if (!cans || cans.v !== id || (cans.box !== JSON.stringify(v.box) && performance.now() - cans.at > 2500)) { const l = Vt.orderable(s, v, st); cans = { v: id, at: performance.now(), box: JSON.stringify(v.box), l, ok: new Set(l.filter(i => Vt.plan(s, v, i, 1, st).ok)) }; }
        const l = cans.l.filter(match).sort((a, b) => cans.ok.has(b) - cans.ok.has(a)); grid(W.grid, l.map(i => [i, (v.box[i] || 0) + '/' + cans.ok.has(i)]), (i, old) => { const c = square(i, v.box[i] || 0, old, 'Make', () => { sel = i; many = 1; redo(); box.scrollTop = 0; }); if (!v.box[i]) c.querySelector('span').textContent = ''; c.classList.toggle('faint', !cans.ok.has(i)); return c; }); W.none.hidden = l.length > 0; W.none.textContent = 'Nothing by that name.';
      }
    } else {
      const G = gets(s, v, S.powerOf(s, v)), T = S.statOf(v), N = Vn.room(v), D = v.net?.drives || [], F = v.net?.faces || [], old = Object.keys(v.cells || {}).length > 0;
      const at0 = W.body.querySelector('.pipepicks .pack')?.scrollTop | 0, kindsOf = d => Vn.cellsOf(d).length;
      W.body.replaceChildren(...[el('h3', '', 'Drives'), el('p', '', D.length || old ? `${full(N.kinds)} of ${full(N.most)} kinds. ${full(N.items)} of ${full(N.cap)} items.` : 'Stand a drive beside it, or join one with Vault cable.'),
        ...D.map(d => el('div', 'part', img('vdrive', ''), el('div', '', el('b', '', 'Drive'), el('small', '', `${kindsOf(d)} of ${Vn.slots(d)} cells`)), btn('act', 'Open', () => U.go(d.id)))), old ? el('h3', '', 'Cells in the Vault') : null, old ? Du.cells(U, v) : null,
        F.length ? el('h3', '', 'Interfaces') : null, ...F.map(q => el('div', 'part', img(q.m.kind, ''), el('div', '', el('b', '', S.nameOf(q.m)), el('small', '', [q.f.in && `${Object.keys(q.f.in).length} ${Object.keys(q.f.in).length > 1 ? 'things' : 'thing'} in`, q.f.back && 'back to the Vault'].filter(Boolean).join(', ') || 'Nothing set')), btn('act', 'Open', () => U.face(q.k, q.dir)))),
        el('h3', '', 'Power'), el('p', '', on ? `Has its ${full(R.VOLTS[T.volts])} volts.` : `Needs ${full(R.VOLTS[T.volts])} volts, gets ${full(Math.floor(G.got))}.`), kit.plug(v),
        v.old ? Pp.box({ s, m: v, send, el, btn, img, redo }) : null,
        better(), lift(v)].filter(Boolean)); const q = W.body.querySelector('.pipepicks .pack'); if (q) q.scrollTop = at0;
    }
  }
}
