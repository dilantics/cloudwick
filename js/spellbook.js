// The magic you can touch: the Cast button with its wheel of spells, the mana drops, the tree screen, and the lists for Glide, Moonstep and Moon pocket.
import * as R from './rules.js'; import * as S from './sim.js'; import * as M from './magic.js'; import * as Lode from './lode.js'; import * as Cr from './crowns.js'; import { LINES } from './spelllines.js';
const EL = R.ELEMENTS, SVG = 'http://www.w3.org/2000/svg'; let U, tab = null, sel = null, face = [1, 0], press = null, fan = false, place = 0, held = null, put1 = null, manaSig = '', btnSig = '';
const $ = id => document.getElementById(id), st = () => U.state(), me = () => U.me();
export function setup(o) {
  U = o; const b = $('castb');
  b.addEventListener('pointerdown', e => { if (press || e.button) return; e.preventDefault(); b.setPointerCapture(e.pointerId); press = { id: e.pointerId, x: e.clientX, y: e.clientY, at: -1, t: setTimeout(() => open(true), 240) }; });
  // Only the direction counts, from where the thumb went down, so it never has to reach a spell. A thumb that does go onto the wheel gets what is under it. Back where it began, it lets go of all.
  b.addEventListener('pointermove', e => { if (press?.id !== e.pointerId) return; const dx = e.clientX - press.x, dy = e.clientY - press.y, out = Math.hypot(dx, dy) > 20; if (!fan && out) open(true); if (!fan) return; if (out) press.far = true; const at = out ? under(e) ?? (Math.round(Math.atan2(dx, -dy) / TURN + N) % N) : -1; if (at !== press.at) { press.at = at; aim(at); } });
  const up = e => { if (press?.id !== e.pointerId) return; clearTimeout(press.t); const { at, far } = press; press = null; ghost = performance.now() + 500; if (e.type !== 'pointerup') return open(false); if (!fan) return cast(); if (!far) return rest(); const k = M.wheelOf(st(), me())[at]; if (k) choose(k); open(false); }; // let go without sliding and the wheel stays, to be tapped
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); cast(); } });
  // The tap that opens a list must not also press what appears under the finger.
  let ghost = 0; addEventListener('pointerdown', () => { ghost = 0; }, true); addEventListener('click', e => { if (e.isTrusted && e.detail && performance.now() < ghost && !e.target.closest?.('#castb')) { e.stopPropagation(); e.preventDefault(); } ghost = 0; }, true);
  addEventListener('pointerdown', e => { if (fan && !press && !e.target.closest?.('#spells, #castb')) open(false); }, true);
}
const N = R.MAGIC.carry, TURN = Math.PI * 2 / N, choose = k => { U.tap(); U.send({ t: 'choose', k }); btnSig = ''; };
// The wheel, beside Cast and on the Magic page. onTap gets a place and what is in it.
function wheel(l, on, onTap, mid) {
  const box = U.el('div', 'wheel', ...l.map((k, i) => { const b = U.el('button', 'seat' + (k ? '' : ' none') + (i === on ? ' on' : '')); if (k) b.append(U.img('sp_' + k, '')); b.type = 'button'; b.ariaLabel = k ? R.SPELLS[k].name : 'Empty place'; if (k) { b.dataset.k = k; b.style.setProperty('--el', EL[R.SPELLS[k].el].tone[1]); } b.style.setProperty('--x', Math.sin(i * TURN).toFixed(3)); b.style.setProperty('--y', (-Math.cos(i * TURN)).toFixed(3)); b.onclick = () => onTap(i, k); return b; }), mid); return box;
}
const middle = k => { const q = k && R.SPELLS[k], c = q && M.costOf(st(), me(), k); return q ? [U.el('b', '', q.name), U.el('small', '', q.cap ? '' : c ? c + ' mana' : 'Free')] : []; };
const line = k => k && R.SPELLS[k] ? LINES[k] || R.SPELLS[k].does : ''; // above the wheel, where no thumb is
function open(on) {
  fan = on; const box = $('spells'); box.hidden = !on; if (!on) return; const l = M.wheelOf(st(), me()), now = M.chosen(st(), me()), mid = U.el('div', 'mid', ...middle(now));
  box.replaceChildren(wheel(l, l.indexOf(now), (i, k) => { open(false); if (k) choose(k); else wheelPage(i); }, mid), U.el('p', 'say', line(now)));
  box.querySelectorAll('.seat').forEach((b, i) => { b.onpointerenter = e => { if (e.pointerType === 'mouse' && !press) box.querySelector('.say').textContent = line(l[i]); }; });
}
function under(e) { const r = $('spells').getBoundingClientRect(), d = Math.hypot(e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2); if (d < 56) return -1; const i = [...$('spells').querySelectorAll('.seat')].findIndex(b => { const q = b.getBoundingClientRect(); return Math.hypot(e.clientX - q.left - q.width / 2, e.clientY - q.top - q.height / 2) < 29; }); return i < 0 ? undefined : i; }
function aim(at) { const q = [...$('spells').querySelectorAll('.seat')], k = at < 0 ? M.chosen(st(), me()) : M.wheelOf(st(), me())[at]; q.forEach((b, i) => b.classList.toggle('over', i === at)); $('spells').querySelector('.mid').replaceChildren(...middle(k)); $('spells').querySelector('.say').textContent = line(k); }
// Nobody is sliding: the middle becomes the way to change the wheel.
function rest() { const b = U.el('button', 'mid edit', U.img('star', ''), U.el('b', '', 'Change')); b.type = 'button'; b.onclick = () => { open(false); wheelPage(); }; $('spells').querySelector('.mid').replaceWith(b); }
// Fill the wheel: a place, then a spell. held = a spell that is waiting for a place, when all were taken.
export function wheelPage(at, k = null) { const l = M.wheelOf(st(), me()), free = l.indexOf(null); place = at ?? Math.max(0, free); held = k; put1 = null; U.show(drawWheel); }
function drawWheel() {
  const s = st(), l = M.wheelOf(s, me()), now = l[place]; if (U.again('wheel' + place + held + put1 + JSON.stringify([l, s.magic?.own]))) return; const keep = $('sheet').scrollTop;
  const put = (i, k) => { U.tap(); U.send({ t: 'carry', k, on: true, at: i }); held = null; put1 = k; const free = M.wheelOf(st(), me()).indexOf(null); place = free < 0 ? i : free; U.redo(); };
  const say = held || now || put1, own = Object.keys(R.SPELLS).filter(k => M.knows(s, k)), mid = U.el('div', 'mid', ...middle(held || now));
  if (now && !held) { const x = U.btn('act alt', 'Take off', () => { U.send({ t: 'carry', k: now, on: false }); U.redo(); }); mid.append(x); }
  U.sheet('Spell wheel', held ? 'Pick a place for it.' : 'Pick a place, then a spell.', wheel(l, held ? -1 : place, i => { if (held) return put(i, held); U.tap(); place = i; put1 = null; U.redo(); }, mid), say ? U.el('p', 'says', U.el('b', '', R.SPELLS[say].name + '. '), line(say)) : U.el('p', 'says'),
    U.el('div', 'shelves four owned', ...own.map(k => { const b = U.btn('shelf' + (l.includes(k) ? ' bare' : ''), '', () => put(place, k)); b.append(U.img('sp_' + k, ''), U.el('span', '', R.SPELLS[k].name)); b.dataset.k = k; return b; })), U.el('div', 'row', U.btn('act alt', 'Learn spells', () => { const q = held || l[place]; tree(q && R.SPELLS[q].el); })));
  $('sheet').scrollTop = keep;
}
export const ready = () => U.live() && !me().ride && !me().line?.fish && !!M.chosen(st(), me());
// Glide, Moonstep and Moon pocket ask where first. Everything else goes off at once, the way Wick last walked.
export function cast() {
  if (!ready()) return; const s = st(), p = me(), k = M.chosen(s, p); if (M.showing(s, p, k)) { open(false); return U.send({ t: 'spell', k, dx: face[0], dy: face[1] }); } const short = M.manaOf(s, p) < M.costOf(s, p, k) || p.loose > s.time; open(false);
  if (Cr.ASKS[k] && !M.restOf(s, k)) return ask(k); if (!short && (k === 'glide' || k === 'step' || k === 'lampstep')) return where(k); if (k === 'pocket' && M.pocketOpen(s, p)) return chests(); if (k === 'bench' && M.benched(s, p)) return bench(); U.send({ t: 'spell', k, dx: face[0], dy: face[1] }); if (k === 'pocket' && !short) U.later(() => M.pocketOpen(st(), me()) && chests()); if (k === 'bench' && !short) U.later(() => M.benched(st(), me()) && bench());
}
export function next() { const l = M.handOf(st(), me()); if (l.length > 1) choose(l[(l.indexOf(M.chosen(st(), me())) + 1) % l.length]); }
// The optional quest, where mana will be later. x puts it away in this world.
let extraSig = '';
function extra(s) {
  const what = U.live() ? M.extra(s) : null, at = what === 'flame' && M.trailTo(s, me()), el = at ? at.el : 'fire', sig = what ? what + el + !!at : ''; if (sig === extraSig) return; extraSig = sig; let b = $('extra'); if (!what) { b?.remove(); U.measure(); return; }
  if (!b) { b = U.el('div', ''); b.id = 'extra'; $('mana').after(b); } const go = U.btn('card', '', () => U.quest('magic', what === 'glass' ? null : 'el_' + el)), x = U.btn('card', '\u00d7', () => { U.send({ t: 'noextra' }); U.tap(); }); x.ariaLabel = 'Hide this extra quest';
  go.append(U.img(what === 'glass' ? 'glass1' : 'el_' + el, ''), U.el('span', '', U.el('small', '', 'Extra'), what === 'glass' ? 'Make a lantern glass' : at ? 'Catch the wild flame' : 'A wild flame is on the Dunes')); b.replaceChildren(go, x); U.measure();
}
// Beside a boss's name: what it is weak to. Gold while it is hurting from it.
export function weak(f) { const box = $('boss'); let e = box.querySelector('em'); const el = f && f.st !== 'last' && st().found[EL.fire.isle] && M.weakOf(f); if (!el) return e?.remove(); if (!e) { e = U.el('em', ''); box.append(e); } if (e.dataset.el !== el) { e.dataset.el = el; e.replaceChildren('Weak to ', U.img('el_' + el, EL[el].name)); } e.classList.toggle('soft', f.soft > st().time); }
export function frame(dir) {
  extra(st());
  if (dir[0] || dir[1]) face = dir.slice(); const s = st(), p = me(), b = $('castb'), k = ready() && M.chosen(s, p); if (b.hidden === !!k) { b.hidden = !k; if (!k) { open(false); press = null; } }
  const max = k || (M.glassOf(s) && U.live() && M.chosen(s, p)) ? M.manaMax(s) : 0, now = M.manaOf(s, p), dark = Math.max(0, p.marks || 0), sig = max + '/' + now + '/' + dark; if (sig !== manaSig) { manaSig = sig; const bar = U.el('span', 'pool', U.el('i')); bar.firstChild.style.width = (max ? now / max * 100 : 0) + '%'; $('mana').replaceChildren(...max ? [U.img('mana', ''), bar, U.el('b', '', now + '/' + max)] : [], ...dark ? Array.from({ length: Math.max(dark, M.holds(s)) }, (_, i) => U.img(i < dark ? 'mark' : 'unmark', i ? '' : dark + ' marks of the dark')) : []); U.measure(); }
  if (k) { const c = M.costOf(s, p, k), grim = M.tooMuch(s, p, k), rest = M.restOf(s, k), off = now < c || p.loose > s.time || rest > 0, say = rest > 0 ? M.restText(rest) : R.SPELLS[k].cap ? 'Ready' : c ? c + ' mana' : 'Free', w = M.wheelOf(s, p), q = k + say + off + grim + w; if (q !== btnSig) { btnSig = q; b.classList.toggle('wait', off); b.classList.toggle('grim', grim); b.replaceChildren(U.img('sp_' + k, ''), U.el('span', '', say), ...w.filter(Boolean).length > 1 ? w.map((q, i) => { const d = U.el('i', q === k ? 'on' : ''); if (q) d.style.background = EL[R.SPELLS[q].el].tone[1]; d.style.setProperty('--x', Math.sin(i * TURN).toFixed(3)); d.style.setProperty('--y', (-Math.cos(i * TURN)).toFixed(3)); return d; }) : []); b.ariaLabel = 'Cast ' + R.SPELLS[k].name + '. Hold to change spell'; b.style.setProperty('--el', EL[R.SPELLS[k].el].tone[1]); } }
}
function where(k) { U.show(() => { const s = st(), l = k === 'lampstep' ? M.lampsFor(s, me()) : M.placesFor(s, me(), k), other = k === 'glide' && !M.knows(s, 'glide2') && M.placesFor(s, me(), 'step').length > l.length; if (U.again('where' + l.map(o => o.id))) return;
  U.sheet(R.SPELLS[k].name, l.length ? 'Where to?' : k === 'lampstep' ? 'No lamp of yours is far enough from here, on land joined to Home.' : 'No island you have walked on is in reach from here.', ...l.map(o => { const b = U.btn('go', '', () => { U.close(); U.send({ t: 'spell', k, to: o.id }); }); b.append(U.img('sp_' + k, ''), U.el('span', '', o.name)); return b; }), other ? U.el('small', '', 'Islands farther off need High wind.') : null); }); }
// Great haul, Mirror image and Shadow hunt ask which one first.
function ask(k) { U.show(() => { const s = st(), l = S.as(s, U.id(), () => Cr.ASKS[k](s)); if (U.again('ask' + k + JSON.stringify(l))) return; const row = (o, pic, a, b) => { const q = U.btn('go', '', () => { U.close(); U.send({ t: 'spell', k, to: o.id }); }); q.append(...(pic ? [U.img(pic, '')] : []), U.el('b', '', a), b); q.dataset.to = o.id; return q; }, n = i => U.el('span', 'gives', ...i.flatMap(([i, c]) => [U.img(i, R.ITEMS[i].name), String(c)]));
  U.sheet(R.SPELLS[k].name, l.length ? k === 'haul' ? 'Which water?' : k === 'copy' ? 'Copy what?' : 'Hunt what?' : k === 'copy' ? 'Nothing in your bag can be copied.' : 'You have not beaten a creature yet.', ...l.map(o => k === 'haul' ? row(o, null, o.name, n(o.gives)) : k === 'copy' ? row(o, o.id, R.ITEMS[o.id].name, U.el('span', '', '+' + o.n)) : row(o, o.item, o.name, U.el('span', '', `${R.MAGIC.hunt.n} ${R.ITEMS[o.item].name.toLowerCase()}`)))); $('sheet').scrollTop = 0; }); }
// Your own mine: a button for every floor, and one for the way out.
export function mine() { U.show(() => { const s = st(), p = me(), F = Lode.here(p), l = Lode.floors(s), g = Lode.gate(s), T = M.knows(s, 'portal') ? M.restOf(s, 'portal') : 0; if (!g || U.again('lode' + F?.floor + l.map(o => o.n + ':' + (Lode.fresh(s, o.n) ? '?' : Lode.left(s, o.n))) + Math.ceil(T / 60))) return;
  const go = n => () => { U.send({ t: 'lode', to: n }); U.close(); }, row = (n, pic, a, b, off) => { const q = U.btn('go', '', go(n), off); q.append(U.img(pic, ''), U.el('b', '', a)); if (b) q.append(U.el('span', '', b)); return q; };
  U.sheet('Your mine', T > 0 ? `New veins in ${M.restText(T)}.` : 'Open the portal again for new veins.', ...(F ? [row(0, 'el_earth', 'Climb out')] : []), ...l.map(o => { const n = Lode.fresh(s, o.n) ? -1 : Lode.left(s, o.n); return row(o.n, o.ore, R.METALS[o.metal].name, F?.floor === o.n ? 'You are here' : n < 0 ? 'Untouched' : n ? `${n} left` : 'Empty', F?.floor === o.n); })); $('sheet').scrollTop = 0; }); }
// The nearest workbench opens here, wherever it stands.
function bench() { const p = me(), b = Object.values(st().machines).filter(m => m.kind === 'bench').sort((a, z) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(z.x - p.x, z.y - p.y))[0]; if (b) U.machine(b.id); }
function chests() { U.show(() => { const s = st(), l = S.boxes(s); if (U.again('chests' + l.map(m => m.id + ':' + Object.keys(m.box).length))) return;
  U.sheet('Moon pocket', 'Every chest you own.', ...l.map(m => { const b = U.btn('go', '', () => U.machine(m.id)), top = Object.keys(m.box).filter(i => m.box[i] > 0).sort((a, z) => m.box[z] - m.box[a]).slice(0, 3); b.append(U.img(m.link != null ? 'moonchest' + m.link : m.tier ? m.tier + 'crate' : 'crate', ''), U.el('span', '', (m.link != null ? 'Moon chest' : S.placeName(m.x, m.y)) + (top.length ? ': ' + top.map(i => R.ITEMS[i].name.toLowerCase()).join(', ') : ': empty'))); return b; })); }); }

// ---------- the tree screen
const known = el => !!st().magic?.awake[el], shown = () => Object.keys(EL).filter(el => !M.hidden(st(), el) && (!EL[el].late || EL[el].last || M.reached(st(), el) || known(el))); // Light and Dark only show once their islands are found, Sun after the ending
export const news = s => Object.keys(EL).some(el => known(el) && Object.keys(EL[el].tree).some(id => M.canLearn(s, id))); // something can be learned right now
export function tree(at) { if (at && EL[at]) tab = at; if (!tab) tab = Object.keys(EL).find(el => known(el)) || 'fire'; sel = null; seenPoints = points(st()); U.show(draw); $('sheet').scrollTop = 0; }
const WIDE = 100, TALL = 92, colOf = n => n.col ?? (n.tier === 0 ? 1 : n.id.replace(/2$/, '') === R.ROOT[n.el] ? 0 : /^(hop|raft|bridge|glide|step)/.test(n.id) ? 2 : 1);
// The last spell of an element can be cast right from its page.
function useIt(s, p, k) { const t = M.restOf(s, k); return U.btn('act', t > 0 ? 'Ready in ' + M.restText(t) : 'Use it', () => { if (Cr.ASKS[k]) return ask(k); U.close(); U.send({ t: 'spell', k, dx: face[0], dy: face[1] }); }, t > 0 || !!p.ride); }
function draw() {
  const s = st(), p = me(), G = M.glassOf(s), E = EL[tab], m = s.magic || M.blank(), sig = 'tree' + tab + sel + JSON.stringify([m, p.hand, M.chosen(s, p)]) + S.lamps(s) + Object.keys(s.beaten) + Object.keys(s.found).length + (R.CAPS[tab] && M.knows(s, R.CAPS[tab]) ? M.restText(M.restOf(s, R.CAPS[tab])) : ''); if (U.again(sig)) return; const keep = $('sheet').scrollTop;
  const tabs = U.el('div', 'elrows', ...Object.entries(R.ROWS).map(([name, l]) => U.el('div', 'elrow', U.el('small', '', name), U.el('div', 'shelves four', ...l.filter(el => shown().includes(el)).map(el => { const b = U.btn('shelf' + (known(el) ? '' : ' bare'), '', () => { tab = el; sel = null; U.redo(); $('sheet').scrollTop = 0; }); b.append(U.img('el_' + el, ''), U.el('span', '', EL[el].name)); b.ariaPressed = el === tab; b.dataset.el = el; if (known(el) && Object.keys(EL[el].tree).some(id => M.canLearn(s, id))) b.classList.add('dot'); return b; })))));
  const list = known(tab) ? [U.el('p', '', `Each level gives a point and makes ${E.name.toLowerCase()} hit harder.`)] : []; let body;
  if (!known(tab)) {
    const Q = E.quest, found = M.reached(s, tab), most = E.last ? M.lacks(s) : 0, n = M.questAt(s, tab), wait = most > 0, bar = U.el('div', 'bar', U.el('i')); bar.firstChild.style.width = n / Q.n * 100 + '%'; bar.firstChild.style.background = E.tone[1];
    body = [U.el('div', 'item quest', U.img('el_' + tab, ''), U.el('div', '', U.el('h3', '', found ? Q.name : 'Not found yet'), U.el('p', '', most ? `It waits by the beacon for the other seven flames.` : found ? Q.how : `Something glows on an island you have not reached.`), found && G && !wait && n > 0 ? U.el('div', '', bar, tab === 'sun' ? U.el('div', 'seven', ...Object.keys(EL).filter(el => el !== 'sun').map(el => { const i = U.img('el_' + el, EL[el].name); i.classList.toggle('off', !M.shownTo(s, el)); return i; })) : null) : null)),
      found && !G ? U.el('p', 'needglass', U.img('glass1', 'i'), S.unlocked(s, R.CRAFT.glass1) ? 'It slips away. A workbench can make a lantern glass to hold it.' : 'It slips away. Beat the Foreman to learn to make a lantern glass.') : null];
  } else {
    const nodes = Object.keys(E.tree).map(id => R.NODES_OF[id]), rows = Math.max(...nodes.map(n => n.tier)) + 1, cols = E.cols || 3, box = U.el('div', 'treebox' + (cols > 3 ? ' wide' : '')), svg = document.createElementNS(SVG, 'svg'); box.style.height = rows * TALL + 'px'; svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('viewBox', `0 0 ${WIDE * cols} ${rows * TALL}`); box.append(svg);
    const X = n => colOf(n) * WIDE + WIDE / 2, Y = n => n.tier * TALL + 32; for (const n of nodes) if (n.after) { const a = R.NODES_OF[n.after], l = document.createElementNS(SVG, 'path'), mid = Y(n) - 46; l.setAttribute('d', `M${X(a)} ${Y(a)}V${mid}H${X(n)}V${Y(n)}`); l.setAttribute('class', M.knows(s, n.id) ? 'has' : ''); l.style.setProperty('--el', E.tone[1]); svg.append(l); }
    for (const n of nodes) if (n.cap) for (let c = 0; c < cols; c++) { const a = nodes.filter(q => !q.cap && Math.abs(colOf(q) - c) < .5).sort((u, v) => v.tier - u.tier)[0]; if (!a) continue; const l = document.createElementNS(SVG, 'path'); l.setAttribute('d', `M${X(a)} ${Y(a)}V${Y(n) - 46}H${X(n)}V${Y(n)}`); l.setAttribute('class', M.knows(s, n.id) ? 'has' : ''); l.style.setProperty('--el', E.tone[1]); svg.append(l); }
    sel ||= nodes.find(n => M.canLearn(s, n.id))?.id || R.ROOT[tab];
    for (const n of nodes) { const has = M.knows(s, n.id), can = M.canLearn(s, n.id), b = U.btn('leaf' + (has ? ' has' : can ? ' can' : '') + (n.plus ? ' plus' : '') + (n.cap ? ' cap' : n.lv ? ' turn' : '') + (sel === n.id ? ' on' : ''), '', () => { sel = n.id; U.redo(); }); b.append(U.img('sp_' + (n.plus || n.id), ''), U.el('span', '', n.name)); if (!has && n.pts) b.append(U.el('em', '', String(n.pts))); if (!has && (n.cap || n.lv)) b.append(U.el('em', '', 'Level ' + (n.lv || R.MAGIC.top))); b.style.left = X(n) / (WIDE * cols) * 100 + '%'; b.style.top = Y(n) + 'px'; b.style.setProperty('--el', E.tone[1]); b.dataset.k = n.id; box.append(b); }
    const n = R.NODES_OF[sel], has = M.knows(s, sel), left = M.spare(s, tab), seats = M.wheelOf(s, p), seat = seats.indexOf(sel), onWheel = U.btn(seat < 0 ? 'act' : 'act alt', seat < 0 ? 'Put on the wheel' : 'On your wheel', () => { if (seat >= 0) return wheelPage(seat); if (!seats.includes(null)) return wheelPage(0, sel); U.send({ t: 'carry', k: sel, on: true }); U.redo(); }), spell = R.SPELLS[sel], short = n.after && !M.knows(s, n.after), need = n.pts - left;
    const about = U.el('div', 'about leafinfo', U.el('b', '', n.name + (spell && !n.cap ? ` (${M.manaFor(s, sel) ? M.manaFor(s, sel) + ' mana' : 'free'})` : '')), U.el('p', '', n.does + (spell && G && M.manaFor(s, sel) > M.manaMax(s) ? ` Your lantern holds ${M.manaMax(s)}, so this needs a better glass.` : '')),
      n.cap ? has ? U.el('div', 'row', useIt(s, p, sel), onWheel) : U.el('small', '', `Comes at ${E.name} level ${R.MAGIC.top}. Once an hour.`) :
      !has && n.lv ? U.el('small', '', `Comes at ${E.name} level ${n.lv}.`) : has ? spell ? U.el('div', 'row', onWheel) : U.el('small', '', 'Learned. It works by itself.')
        : U.el('div', 'row', U.btn('act', short ? `Learn ${R.NODES_OF[n.after].name} first` : need > 0 ? `Needs ${need} more point${need > 1 ? 's' : ''}` : `Learn for ${n.pts} point${n.pts > 1 ? 's' : ''}`, () => { U.send({ t: 'learn', k: sel }); U.redo(); }, !M.canLearn(s, sel))));
    const towheel = U.btn('wheelb', '', () => wheelPage()); towheel.append(U.img('sp_' + (M.chosen(s, p) || R.ROOT[tab]), ''), 'Wheel');
    const L = M.castBar(s, tab), done = M.full(s, tab), bar = U.el('div', 'bar', U.el('i')); bar.firstChild.style.width = (L.need ? L.xp / L.need * 100 : 100) + '%'; bar.firstChild.style.background = E.tone[1];
    if (tab === 'dark') list.unshift(U.el('h3', '', 'What it costs'), U.el('p', 'toll', U.img('mark', 'i'), `You can hold ${M.holds(s)} marks. Each makes Dark hit harder, but one too many lets your shadow loose. Lamps and Light spells clear them.`));
    body = [U.el('div', 'line points', U.el('b', '', `${E.name} level ${M.levelOf(s, tab)}`), U.el('b', '', done ? 'All learned' : `${left} point${left === 1 ? '' : 's'} to spend`), towheel), U.el('div', 'castbar', bar, U.el('small', '', L.need ? `Cast ${E.name} spells${R.ITEMS.runetable ? ' or play its runes' : ''} to fill this.` : 'Casting has taught you all it can.')), box, about]; if (M.spent(s, tab)) list.push(U.el('div', 'row', U.btn('act alt', 'Take the points back', () => { sel = null; U.send({ t: 'unlearn', k: tab }); U.redo(); })));
  }
  U.sheet('Magic', G ? `${G.name}: ${M.manaMax(s)} mana` : 'Each element is a wild flame on an island somewhere.', tabs, ...body.filter(Boolean), ...list); $('sheet').scrollTop = keep;
}
// The button beside the star. It shows up once there is anything to know. Its dot means points to spend, until the window has been opened.
let seenPoints = 0; const points = s => Object.keys(EL).reduce((n, el) => n + (known(el) ? M.spare(s, el) : 0), 0);
export function button(b) { const s = st(), off = !Object.keys(EL).some(el => s.found[EL[el].isle]), n = points(s); if (n < seenPoints) seenPoints = n; if (b.hidden !== off) { b.hidden = off; U.measure(); } b.classList.toggle('dot', n > seenPoints && news(s)); }

// ---------- what to say when something magical happens
const BORROWED = { kindle: 'sp_smelt', tidemelt: 'sp_stream', stonepress: 'sp_skin', silkspin: 'sp_gust', moonbath: 'sp_bench', lightcatch: 'sp_day', shadowspin: 'sp_cloak', sungild: 'sp_harvest' }; // until each has a sound of its own
const slipped = new Set(), told = new Set();
export function react(e, fx, toast, cheer, save) {
  const mine = !e.pid || e.pid === U.id(), E = e.el && EL[e.el];
  // Every spell has its own sound, and so do the moments that come later. Only what happens close by is heard.
  const LATER = { rise: 'sp_rise', shown: 'sp_shown', halohit: 'sp_halohit', cloakhit: 'sp_halohit', gulp: 'sp_gulp', eclipseend: 'sp_eclipseend', doorway: 'sp_doorway', lampout: 'sp_lampout', stirred: 'sp_stirred', undoor: 'till', blast: 'sp_blast', moonfall: 'sp_moonhit', sting: 'sp_sting', skinhit: 'sp_skinhit', unburrow: 'sp_unburrow', leapt: 'sp_leapt', starhit: 'sp_starhit', doublegone: 'sp_doublegone', unmark: 'till' };
  if (e.e === 'spell' || LATER[e.e]) { if (Math.hypot(e.x - me().x, e.y - me().y) < 12) fx(LATER[e.e] || BORROWED[e.k] || 'sp_' + e.k); }
  if (e.e === 'shadowback') { fx('sp_shadowback'); if (mine && !told.has('back')) { told.add('back'); toast(e.won ? 'You beat it. It is only your shadow again.' : 'It is only your shadow again.', '', 3); } }
  else if (e.e === 'loose' && mine) { fx('sp_loose'); toast('Too many marks. Beat it, or lead it to a lamp.', 'Your shadow is loose!', 4); }
  else if (e.e === 'lampout') toast('', e.n < e.of ? 'A lamp goes out' : 'Something stirs in the dark', e.n < e.of ? 2 : 4);
  else if (e.e === 'gather') toast('', 'It is watching you', 2.4); else if (e.e === 'stirred') toast('It hid again.', '', 3);
  else if (e.e === 'awake') { fx('level'); cheer(3); toast(`You learned ${R.SPELLS[R.ROOT[e.el]].name} and ${R.SPELLS[R.GIFT[e.el]].name}. ${e.el === 'dark' ? 'Too many marks, and your shadow gets loose.' : 'Tap Cast to use one, hold it to switch.'}`, `${E.name} is yours!`, 6); if (e.el !== 'sun' && M.sunReady(st())) U.news(['Bring your spells to the beacon.', 'The sun\u2019s flame is ready']); if (e.el === 'water') U.news(['Endless water. Make it at a workbench.', 'New: the Wellspring']); save(); }
  else if (e.e === 'greet') { if (mine) { fx('spark', 'level'); toast(e.el === 'sun' ? e.lacks ? 'It waits for the other seven flames.' : E.quest.how : e.glass ? E.quest.how : 'It likes you. A lantern glass could hold it.', e.el === 'sun' ? `${E.quest.name}!` : `A wild ${E.name.toLowerCase()} flame!`, 5); save(); } }
  else if (e.e === 'rise' && mine) toast('', 'Second dawn!', 2);
  else if (e.e === 'flamequest') { fx('spark'); if (E.quest.step) toast(E.quest.step, '', 2); }
  else if (e.e === 'mastery') U.news([e.id ? `New spell: ${R.SPELLS[e.id].name}.` : e.n ? `${e.n} point${e.n > 1 ? 's' : ''} to spend in the Magic tree.` : `Your ${E.name.toLowerCase()} spells hit a little harder.`, `${E.name} level ${e.level}`]);
  else if (e.e === 'crowned') { fx('level'); cheer(3); toast(R.NODES_OF[e.id].does, `${E.name} is mastered: ${R.NODES_OF[e.id].name}!`, 7); save(); }
  else if (e.e === 'allforged' && mine) toast('', `${e.n} things are done`, 3); else if (e.e === 'slumbered') toast('', '10 minutes went by'.replace('10', R.MAGIC.slumber.secs / 60), 3);
  else if (e.e === 'hunted' && mine) { fx('sp_shadowback'); toast('', 'Your shadow is back', 3); } else if (e.e === 'spell' && e.k === 'zenith' && mine) toast('', 'Your last spells are ready', 3); else if (e.e === 'spell' && e.k === 'hunt' && mine) toast('', 'Your shadow is off to hunt', 3);
  else if (e.e === 'soarend' && mine) { fx('sp_leapt'); toast('', 'Your flight is over', 3); }
  else if (e.e === 'portal' && mine) toast('Walk up to it and pick a floor.', 'The portal is open', 3);
  else if (e.e === 'learned') { if (R.NODES_OF[e.id].pts) { fx('craft'); cheer(1.4); } } else if (e.e === 'unlearned') fx('till');
  else if (e.e === 'glass') { fx('tool'); cheer(2); toast(e.n === 1 ? 'Now it can hold a wild flame. One is loose on the Dunes.' : `${M.manaMax(st())} mana, and your spells hit harder.`, R.GLASSES[e.n].name, 6); save(); }
  else if (e.e === 'slip' && mine && !slipped.has(e.el)) { slipped.add(e.el); toast('It slips through your fingers. A lantern glass could hold it.', E.quest.name, 4); }
}
