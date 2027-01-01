// The magic you can touch: the Cast button with its row of spells, the mana drops, the tree screen, and the lists for Glide, Moonstep and Moon pocket.
import * as R from './rules.js'; import * as S from './sim.js'; import * as M from './magic.js'; 
const EL = R.ELEMENTS, SVG = 'http://www.w3.org/2000/svg'; let U, tab = null, sel = null, face = [1, 0], press = null, fan = false, manaSig = '', btnSig = '';
const $ = id => document.getElementById(id), st = () => U.state(), me = () => U.me();
export function setup(o) {
  U = o; const b = $('castb');
  b.addEventListener('pointerdown', e => { if (press || e.button) return; e.preventDefault(); b.setPointerCapture(e.pointerId); press = { id: e.pointerId, x: e.clientX, y: e.clientY, over: null, t: setTimeout(() => open(true), 240) }; });
  b.addEventListener('pointermove', e => { if (press?.id !== e.pointerId) return; if (!fan && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 16) open(true); if (fan) { const l = [...$('spells').children], c = l.find(q => { const r = q.getBoundingClientRect(); return e.clientY >= r.top - 3 && e.clientY <= r.bottom + 3 && e.clientX >= r.left - 4 && e.clientX <= r.right + 4; }); press.over = c || null; for (const q of l) q.classList.toggle('over', q === c); } });
  const up = e => { if (press?.id !== e.pointerId) return; clearTimeout(press.t); const { over } = press; press = null; ghost = performance.now() + 500; if (e.type !== 'pointerup') return open(false); if (!fan) return cast(); if (over) { pick(over); open(false); } }; // let go on nothing and the row stays, to be tapped
  b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('contextmenu', e => e.preventDefault()); b.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); cast(); } });
  // The tap that opens a list must not also press what appears under the finger.
  let ghost = 0; addEventListener('pointerdown', () => { ghost = 0; }, true); addEventListener('click', e => { if (e.isTrusted && e.detail && performance.now() < ghost && !e.target.closest?.('#castb')) { e.stopPropagation(); e.preventDefault(); } ghost = 0; }, true);
  addEventListener('pointerdown', e => { if (fan && !press && !e.target.closest?.('#spells, #castb')) open(false); }, true);
}
const pick = q => { U.tap(); if (q.dataset.k === 'tree') return tree(); U.send({ t: 'choose', k: q.dataset.k }); btnSig = ''; };
function open(on) { fan = on; const box = $('spells'); box.hidden = !on; if (!on) return; const now = M.chosen(st(), me()); box.replaceChildren(...[...M.handOf(st(), me()), 'tree'].map(k => { const b = U.el('button', 'card' + (k === now ? ' on' : ''), U.el('span', '', k === 'tree' ? 'Magic' : R.SPELLS[k].name), k === 'tree' ? U.img('star', '') : U.img('sp_' + k, '')); b.dataset.k = k; b.onclick = () => { pick(b); open(false); }; return b; })); }
export const ready = () => U.live() && !me().ride && !me().line?.fish && !!M.chosen(st(), me());
// Glide, Moonstep and Moon pocket ask where first. Everything else goes off at once, the way Wick last walked.
export function cast() {
  if (!ready()) return; const s = st(), p = me(), k = M.chosen(s, p); if (M.showing(s, p, k)) { open(false); return U.send({ t: 'spell', k, dx: face[0], dy: face[1] }); } const short = M.manaOf(s, p) < M.costOf(s, p, k) || p.loose > s.time; open(false);
  if (!short && (k === 'glide' || k === 'step' || k === 'lampstep')) return where(k); if (k === 'pocket' && M.pocketOpen(s, p)) return chests(); if (k === 'bench' && M.benched(s, p)) return bench(); U.send({ t: 'spell', k, dx: face[0], dy: face[1] }); if (k === 'pocket' && !short) U.later(() => M.pocketOpen(st(), me()) && chests()); if (k === 'bench' && !short) U.later(() => M.benched(st(), me()) && bench());
}
export function next() { const l = M.handOf(st(), me()); if (l.length > 1) { U.send({ t: 'choose', k: l[(l.indexOf(M.chosen(st(), me())) + 1) % l.length] }); U.tap(); btnSig = ''; } }
// The optional quest, where mana will be later. x puts it away in this world.
let extraSig = '';
function extra(s) {
  const what = U.live() ? M.extra(s) : null, at = what === 'flame' && M.trailTo(s, me()), el = at ? at.el : 'fire', sig = what ? what + el + (at ? M.questAt(s, el) : '') : ''; if (sig === extraSig) return; extraSig = sig; let b = $('extra'); if (!what) { b?.remove(); U.measure(); return; }
  if (!b) { b = U.el('div', ''); b.id = 'extra'; $('mana').after(b); } const Q = EL[el].quest, n = at ? M.questAt(s, el) : 0, go = U.btn('card', '', () => U.quest('magic', what === 'glass' ? null : 'el_' + el)), x = U.btn('card', '\u00d7', () => { U.send({ t: 'noextra' }); U.tap(); }); x.ariaLabel = 'Hide this extra quest';
  go.append(U.img(what === 'glass' ? 'glass1' : 'el_' + el, ''), U.el('span', '', U.el('small', '', 'Extra'), what === 'glass' ? 'Make a lantern glass' : at ? `Catch the wild flame${n ? `: ${n} of ${Q.n}` : ''}` : 'Catch the flame on the Dunes')); b.replaceChildren(go, x); U.measure();
}
// Beside a boss's name: what it is weak to. Gold while it is hurting from it.
export function weak(f) { const box = $('boss'); let e = box.querySelector('em'); const el = f && f.st !== 'last' && st().found[EL.fire.isle] && M.weakOf(f); if (!el) return e?.remove(); if (!e) { e = U.el('em', ''); box.append(e); } if (e.dataset.el !== el) { e.dataset.el = el; e.replaceChildren('Weak to ', U.img('el_' + el, EL[el].name)); } e.classList.toggle('soft', f.soft > st().time); }
export function frame(dir) {
  extra(st());
  if (dir[0] || dir[1]) face = dir.slice(); const s = st(), p = me(), b = $('castb'), k = ready() && M.chosen(s, p); if (b.hidden === !!k) { b.hidden = !k; if (!k) { open(false); press = null; } }
  const max = k || (M.glassOf(s) && U.live() && M.chosen(s, p)) ? M.manaMax(s) : 0, now = M.manaOf(s, p), dark = Math.max(0, p.marks || 0), sig = max + '/' + now + '/' + dark; if (sig !== manaSig) { manaSig = sig; $('mana').replaceChildren(...Array.from({ length: max }, (_, i) => U.img(i < now ? 'mana' : 'unmana', '')), ...dark ? Array.from({ length: Math.max(dark, M.holds(s)) }, (_, i) => U.img(i < dark ? 'mark' : 'unmark', i ? '' : dark + ' marks of the dark')) : []); U.measure(); }
  if (k) { const c = M.costOf(s, p, k), grim = M.tooMuch(s, p, k), off = now < c || p.loose > s.time, q = k + c + off + grim; if (q !== btnSig) { btnSig = q; b.classList.toggle('wait', off); b.classList.toggle('grim', grim); b.replaceChildren(U.img('sp_' + k, ''), U.el('span', '', c ? c + ' mana' : 'Free')); b.ariaLabel = 'Cast ' + R.SPELLS[k].name + '. Hold to change spell'; b.style.setProperty('--el', EL[R.SPELLS[k].el].tone[1]); } }
}
function where(k) { U.show(() => { const s = st(), l = k === 'lampstep' ? M.lampsFor(s, me()) : M.placesFor(s, me(), k), other = k === 'glide' && !M.knows(s, 'glide2') && M.placesFor(s, me(), 'step').length > l.length; if (U.again('where' + l.map(o => o.id))) return;
  U.sheet(R.SPELLS[k].name, l.length ? 'Where to?' : k === 'lampstep' ? 'No lamp of yours is far enough from here, on land joined to Home.' : 'No island you have walked on is in reach from here.', ...l.map(o => { const b = U.btn('go', '', () => { U.close(); U.send({ t: 'spell', k, to: o.id }); }); b.append(U.img('sp_' + k, ''), U.el('span', '', o.name)); return b; }), other ? U.el('small', '', 'Islands farther off need High wind.') : null); }); }
// The nearest workbench opens here, wherever it stands.
function bench() { const p = me(), b = Object.values(st().machines).filter(m => m.kind === 'bench').sort((a, z) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(z.x - p.x, z.y - p.y))[0]; if (b) U.machine(b.id); }
function chests() { U.show(() => { const s = st(), l = Object.values(s.machines).filter(m => m.box); if (U.again('chests' + l.map(m => m.id + ':' + Object.keys(m.box).length))) return;
  U.sheet('Moon pocket', 'Every chest you own.', ...l.map(m => { const b = U.btn('go', '', () => U.machine(m.id)), top = Object.keys(m.box).sort((a, z) => m.box[z] - m.box[a]).slice(0, 3); b.append(U.img(m.tier ? m.tier + 'crate' : 'crate', ''), U.el('span', '', S.placeName(m.x, m.y) + (top.length ? ': ' + top.map(i => R.ITEMS[i].name.toLowerCase()).join(', ') : ': empty'))); return b; })); }); }

// ---------- the tree screen
const known = el => !!st().magic?.awake[el], shown = () => Object.keys(EL).filter(el => !M.hidden(st(), el) && (!EL[el].late || EL[el].last || st().found[EL[el].isle] || known(el))); // Light and Dark only show once their islands are found, Sun after the ending
export const news = s => Object.keys(EL).some(el => known(el) && Object.keys(EL[el].tree).some(id => M.canLearn(s, id))); // something can be learned right now
export function tree(at) { if (at && EL[at]) tab = at; if (!tab) tab = Object.keys(EL).find(el => known(el)) || 'fire'; sel = null; U.show(draw); $('sheet').scrollTop = 0; }
const WIDE = 100, TALL = 92, colOf = n => n.col ?? (n.tier === 0 ? 1 : n.id.replace(/2$/, '') === R.ROOT[n.el] ? 0 : /^(hop|raft|bridge|glide|step)/.test(n.id) ? 2 : 1);
function draw() {
  const s = st(), p = me(), G = M.glassOf(s), E = EL[tab], m = s.magic || M.blank(), sig = 'tree' + tab + sel + JSON.stringify([m, p.hand, M.chosen(s, p)]) + S.lamps(s) + Object.keys(s.beaten) + Object.keys(s.found).length; if (U.again(sig)) return; const keep = $('sheet').scrollTop;
  const tabs = U.el('div', 'elrows', ...Object.entries(R.ROWS).map(([name, l]) => U.el('div', 'elrow', U.el('small', '', name), U.el('div', 'shelves four', ...l.filter(el => shown().includes(el)).map(el => { const b = U.btn('shelf' + (known(el) ? '' : ' bare'), '', () => { tab = el; sel = null; U.redo(); $('sheet').scrollTop = 0; }); b.append(U.img('el_' + el, ''), U.el('span', '', EL[el].name)); b.ariaPressed = el === tab; b.dataset.el = el; if (known(el) && Object.keys(EL[el].tree).some(id => M.canLearn(s, id))) b.classList.add('dot'); return b; })))));
  const goals = M.goalsOf(s, tab), list = [U.el('h3', '', 'Level up faster'), U.el('p', '', `Each level gives a point and makes ${E.name.toLowerCase()} hit harder.`), ...goals.map(g => U.el('div', 'line goalrow' + (g.got >= g.of ? ' done' : ''), U.el('span', '', g.text + (g.next ? `: ${g.n} of ${g.next}` : '')), U.el('b', '', `${g.got} of ${g.of}`)))]; let body;
  if (!known(tab)) {
    const Q = E.quest, found = E.last || s.found[E.isle], most = E.last ? M.lacks(s) : 0, n = M.questAt(s, tab), wait = most > 0 || tab === 'dark' && !known('light'), bar = U.el('div', 'bar', U.el('i')); bar.firstChild.style.width = n / Q.n * 100 + '%'; bar.firstChild.style.background = E.tone[1];
    body = [U.el('div', 'item quest', U.img('el_' + tab, ''), U.el('div', '', U.el('h3', '', found ? Q.name : 'Not found yet'), U.el('p', '', most ? `It waits by the beacon for the other seven flames. ${most} to go.` : wait && found ? 'It won\u2019t let you near it. Win Light first, on the Mirror Sky.' : found ? Q.how : `Something glows on an island you have not reached.`), found && G && !wait ? U.el('div', '', bar, U.el('small', '', tab === 'dark' ? `${M.lampsOut(s)} of 6 lamps out` : tab === 'light' ? `${n} of ${Q.n} seconds` : `${n} of ${Q.n}`), tab === 'sun' ? U.el('div', 'seven', ...Object.keys(EL).filter(el => el !== 'sun').map(el => { const i = U.img('el_' + el, EL[el].name); i.classList.toggle('off', !M.shownTo(s, el)); return i; })) : null) : null)),
      found && !G ? U.el('p', 'needglass', U.img('glass1', 'i'), S.unlocked(s, R.CRAFT.glass1) ? 'It slips away. A workbench can make a lantern glass to hold it.' : 'It slips away. Beat the Foreman to learn to make a lantern glass.') : null];
  } else {
    const nodes = Object.keys(E.tree).map(id => R.NODES_OF[id]), rows = Math.max(...nodes.map(n => n.tier)) + 1, cols = E.cols || 3, box = U.el('div', 'treebox' + (cols > 3 ? ' wide' : '')), svg = document.createElementNS(SVG, 'svg'); box.style.height = rows * TALL + 'px'; svg.setAttribute('viewBox', `0 0 ${WIDE * cols} ${rows * TALL}`); box.append(svg);
    const X = n => colOf(n) * WIDE + WIDE / 2, Y = n => n.tier * TALL + 32; for (const n of nodes) if (n.after) { const a = R.NODES_OF[n.after], l = document.createElementNS(SVG, 'path'), mid = Y(n) - 46; l.setAttribute('d', `M${X(a)} ${Y(a)}V${mid}H${X(n)}V${Y(n)}`); l.setAttribute('class', M.knows(s, n.id) ? 'has' : ''); l.style.setProperty('--el', E.tone[1]); svg.append(l); }
    sel ||= nodes.find(n => M.canLearn(s, n.id))?.id || R.ROOT[tab];
    for (const n of nodes) { const has = M.knows(s, n.id), can = M.canLearn(s, n.id), b = U.btn('leaf' + (has ? ' has' : can ? ' can' : '') + (n.plus ? ' plus' : '') + (sel === n.id ? ' on' : ''), '', () => { sel = n.id; U.redo(); }); b.append(U.img('sp_' + (n.plus || n.id), ''), U.el('span', '', n.name)); if (!has && n.pts) b.append(U.el('em', '', String(n.pts))); b.style.left = X(n) / (WIDE * cols) * 100 + '%'; b.style.top = Y(n) + 'px'; b.style.setProperty('--el', E.tone[1]); b.dataset.k = n.id; box.append(b); }
    const n = R.NODES_OF[sel], has = M.knows(s, sel), left = M.spare(s, tab), carry = M.handOf(s, p).includes(sel), spell = R.SPELLS[sel], short = n.after && !M.knows(s, n.after), need = n.pts - left;
    const about = U.el('div', 'about leafinfo', U.el('b', '', n.name + (spell ? ` (${M.manaFor(s, sel) ? M.manaFor(s, sel) + ' mana' : 'free'})` : '')), U.el('p', '', n.does + (spell && G && M.manaFor(s, sel) > G.mana ? ` Your lantern holds ${G.mana}, so this needs a better glass.` : '')),
      has ? spell ? U.el('div', 'row', U.btn(carry ? 'act alt' : 'act', carry ? 'Carried. Put it back' : 'Carry it', () => { U.send({ t: 'carry', k: sel, on: !carry }); U.redo(); })) : U.el('small', '', 'Learned. It works by itself.')
        : U.el('div', 'row', U.btn('act', short ? `Learn ${R.NODES_OF[n.after].name} first` : need > 0 ? `Needs ${need} more point${need > 1 ? 's' : ''}` : `Learn for ${n.pts} point${n.pts > 1 ? 's' : ''}`, () => { U.send({ t: 'learn', k: sel }); U.redo(); }, !M.canLearn(s, sel))));
    const L = M.castBar(s, tab), done = M.full(s, tab), bar = U.el('div', 'bar', U.el('i')); bar.firstChild.style.width = (L.need ? L.xp / L.need * 100 : 100) + '%'; bar.firstChild.style.background = E.tone[1];
    if (tab === 'dark') list.unshift(U.el('h3', '', 'What it costs'), U.el('p', 'toll', U.img('mark', 'i'), `You can hold ${M.holds(s)} marks. Each makes Dark hit harder, but one too many lets your shadow loose. Lamps and Light spells clear them.`));
    body = [U.el('div', 'line points', U.el('b', '', `${E.name} level ${M.levelOf(s, tab)}`), U.el('b', '', done ? 'All learned' : `${left} point${left === 1 ? '' : 's'} to spend`)), U.el('div', 'castbar', bar, U.el('small', '', L.need ? `Cast ${E.name} spells to fill this.` : 'Casting has taught you all it can.')), box, about]; if (M.spent(s, tab)) list.push(U.el('div', 'row', U.btn('act alt', 'Take the points back', () => { sel = null; U.send({ t: 'unlearn', k: tab }); U.redo(); })));
  }
  U.sheet('Magic', G ? `${G.name}: ${G.mana} mana` : 'Each element is a wild flame on an island somewhere.', tabs, ...body.filter(Boolean), ...list); $('sheet').scrollTop = keep;
}
// The row on the Skills page. It shows up once there is anything to know.
export function row() { const s = st(); if (!Object.keys(EL).some(el => s.found[EL[el].isle])) return null; const n = Object.keys(EL).filter(known).length, b = U.btn('go' + (news(s) ? ' dot' : ''), '', () => tree()); b.append(U.img('el_' + (Object.keys(EL).find(known) || 'fire'), ''), U.el('span', '', n ? `Magic: ${n} of ${shown().length} elements` + (news(s) ? ', points to spend' : '') : 'Magic')); b.id = 'magicrow'; return b; }

// ---------- what to say when something magical happens
const slipped = new Set(), told = new Set();
export function react(e, fx, toast, cheer, save) {
  const mine = !e.pid || e.pid === U.id(), E = e.el && EL[e.el];
  // Every spell has its own sound, and so do the moments that come later. Only what happens close by is heard.
  const LATER = { rise: 'sp_rise', shown: 'sp_shown', halohit: 'sp_halohit', gulp: 'sp_gulp', eclipseend: 'sp_eclipseend', doorway: 'sp_doorway', lampout: 'sp_lampout', stirred: 'sp_stirred', undoor: 'till', blast: 'sp_blast', moonfall: 'sp_moonhit', sting: 'sp_sting', skinhit: 'sp_skinhit', unburrow: 'sp_unburrow', leapt: 'sp_leapt', starhit: 'sp_starhit', doublegone: 'sp_doublegone', unmark: 'till' };
  if (e.e === 'spell' || LATER[e.e]) { if (Math.hypot(e.x - me().x, e.y - me().y) < 12) fx(LATER[e.e] || 'sp_' + e.k); }
  if (e.e === 'shadowback') { fx('sp_shadowback'); if (mine && !told.has('back')) { told.add('back'); toast(e.won ? 'You beat it. It is only your shadow again.' : 'It is only your shadow again.', '', 3); } }
  else if (e.e === 'loose' && mine) { fx('sp_loose'); toast('Too many marks. Beat it, or lead it to a lamp.', 'Your shadow is loose!', 4); }
  else if (e.e === 'lampout') toast(e.n < e.of ? `${e.n} of ${e.of} lamps out` : 'Stand still beside the dark flame for 20 seconds. Don\u2019t strike.', e.n < e.of ? '' : 'All the lamps are out', e.n < e.of ? 2 : 5);
  else if (e.e === 'gather') toast(`${20 - e.n} seconds more. They won\u2019t touch you.`, 'Hold still', 2.4); else if (e.e === 'stirred') toast('You moved, and it hid again. Stand still beside it.', '', 3);
  else if (e.e === 'awake') { fx('level'); cheer(3); toast(`You learned ${R.SPELLS[R.ROOT[e.el]].name} and ${R.SPELLS[R.GIFT[e.el]].name}. ${e.el === 'dark' ? 'Too many marks, and your shadow gets loose.' : 'Tap Cast to use one, hold it to switch.'}`, `${E.name} is yours!`, 6); if (e.el !== 'sun' && M.sunReady(st())) U.news(['Bring your spells to the beacon.', 'The sun\u2019s flame is ready']); if (e.el === 'water') U.news(['Endless water. Make it at a workbench.', 'New: the Wellspring']); save(); }
  else if (e.e === 'greet') { if (mine) { fx('spark', 'level'); toast(e.el === 'sun' ? e.lacks ? `Win the other seven flames first. ${e.lacks} to go.` : E.quest.how : e.glass ? E.quest.how : 'It likes you. A lantern glass could hold it.', e.el === 'sun' ? `${E.quest.name}!` : `A wild ${E.name.toLowerCase()} flame!`, 5); save(); } }
  else if (e.e === 'rise' && mine) toast('', 'Second dawn!', 2);
  else if (e.e === 'flamequest') { fx('spark'); toast(`${e.n} of ${e.of}`, E.quest.step, 2); }
  else if (e.e === 'mastery') U.news([e.n ? `${e.n} point${e.n > 1 ? 's' : ''} to spend in the Magic tree.` : `Your ${E.name.toLowerCase()} spells hit a little harder.`, `${E.name} level ${e.level}`]);
  else if (e.e === 'learned') { if (R.NODES_OF[e.id].pts) { fx('craft'); cheer(1.4); } } else if (e.e === 'unlearned') fx('till');
  else if (e.e === 'glass') { fx('tool'); cheer(2); toast(e.n === 1 ? 'Now it can hold a wild flame. One is loose on the Dunes.' : `${R.GLASSES[e.n].mana} mana, and your spells hit harder.`, R.GLASSES[e.n].name, 6); save(); }
  else if (e.e === 'slip' && mine && !slipped.has(e.el)) { slipped.add(e.el); toast('It slips through your fingers. A lantern glass could hold it.', E.quest.name, 4); }
}
