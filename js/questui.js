// The questbook on screen: tabs down the left, a map of steps joined by lines, and a card about the one you tapped.
import * as R from './rules.js'; import * as Q from './quests.js';
const SVG = 'http://www.w3.org/2000/svg', WIDE = 5, TALL = 64, HEAD = 40, PAD = 34; let U, tab = 'main', sel = {}, tabs = null, fresh = new Set(), top = {}, PIC = {}, wait = 0, step = null;
const $ = id => document.getElementById(id), st = () => U.state(), me = () => U.me();
export function setup(o) { U = o; $('questb').onclick = () => { U.tap(); U.isOpen() ? U.close() : open(); }; }
export function begin() { tabs = step = null; tab = 'main'; sel = {}; top = {}; fresh.clear(); $('questb')?.classList.remove('dot'); } // another world, another book
// Pictures come from all over: items, islands, creatures, people and machines that have no icon of their own.
function pic(name, cls = '') {
  const A = U.art(); if (A.icons[name]) return U.img(name, cls); const src = PIC[name] ||= (R.PEOPLE[name] ? [A.people[name]].flat()[0] : name.startsWith('shrine_') ? A.shrine(name.slice(7))[0] : [A[name]].flat().find(Boolean))?.toDataURL(); return Object.assign(U.img('quests', cls), src ? { src } : {});
}
export function open(to, at) { if (to && Q.TABS[to]) tab = to; if (!Q.tabsOf(st(), me()).includes(tab)) tab = 'main'; delete sel[tab]; delete top[tab]; if (at) sel[tab] = at; U.show(draw); }
const word = { done: 'Done', open: 'To do', note: 'Good to know', locked: 'Locked' };
function draw() {
  const s = st(), p = me(), now = Q.tabsOf(s, p), v = Q.look(s, p, tab), T = Q.TABS[tab], next = T.main ? Q.nowAt(v) : null; fresh.delete(tab); $('questb').classList.toggle('dot', fresh.size > 0);
  let id = sel[tab]; if (!v.nodes.some(n => n.id === id)) id = sel[tab] = next || (v.nodes.find(n => n.state === 'open') || v.nodes[0]).id; const N = v.nodes.find(n => n.id === id);
  if (U.again('quest' + tab + id + now + now.map(k => +Q.shut(s, p, k)) + [...fresh] + JSON.stringify([v.nodes.map(n => n.id + n.state), N.text, N.state === 'open' && N.cost && Object.keys({ ...N.cost, ...R.EITHER.get(N.cost) }).map(i => U.have(i)), N.ways?.map(([, c]) => Object.keys(c).map(i => U.have(i)))]))) return;
  const was = $('sheet').querySelector('.qmap'), first = top[tab] == null; if (was?.dataset.tab === tab && !first) top[tab] = was.scrollTop;
  const side = U.el('div', 'qtabs', ...now.map(k => { const b = U.btn('qtab' + (fresh.has(k) ? ' dot' : ''), '', () => { const m = $('sheet').querySelector('.qmap'); top[tab] = m.scrollTop; tab = k; U.redo(); }); b.append(pic(Q.TABS[k].icon)); const shut = Q.shut(s, p, k); b.classList.toggle('locked', shut); b.ariaLabel = b.title = Q.TABS[k].name + (shut ? ', locked' : ''); b.ariaPressed = k === tab; b.dataset.tab = k; return b; }));
  const map = U.el('div', 'qmap'), box = U.el('div', 'qbox'), svg = document.createElementNS(SVG, 'svg'); map.dataset.tab = tab; let y = 0; const at = {}; box.append(svg);
  for (const part of v.parts) { const h = U.el('h3', '', part.name); h.style.top = y + 'px'; box.append(h); for (const n of part.nodes) at[n.id] = [(n.x + .5) / WIDE * 100, y + HEAD + PAD + n.y * TALL]; y += HEAD + PAD * 2 + (part.rows - 1) * TALL; }
  box.style.height = y + 'px'; svg.setAttribute('viewBox', `0 0 100 ${y}`); svg.setAttribute('preserveAspectRatio', 'none');
  for (const part of v.parts) for (const l of part.lines) { const e = document.createElementNS(SVG, 'line'); ['x1', 'y1'].forEach((k, i) => e.setAttribute(k, at[l.from][i])); ['x2', 'y2'].forEach((k, i) => e.setAttribute(k, at[l.to][i])); if (l.done) e.setAttribute('class', 'has'); svg.append(e); }
  for (const n of v.nodes) { const b = U.btn(`qnode ${n.state}${n.big ? ' huge' : ''}${n.id === id ? ' on' : ''}${n.id === next ? ' next' : ''}`, '', () => { sel[tab] = n.id; U.redo(); }); b.append(pic(n.icon)); if (n.tag) b.append(U.el('em', '', n.tag)); if (n.state === 'done') b.append(U.el('i', 'tick')); b.style.left = at[n.id][0] + '%'; b.style.top = at[n.id][1] + 'px'; b.ariaLabel = `${n.name}, ${word[n.state].toLowerCase()}`; b.ariaPressed = n.id === id; b.dataset.q = n.id; box.append(b); }
  map.append(box); const about = U.el('div', 'qabout ' + N.state, pic(N.icon), U.el('div', '', U.el('b', '', N.name), U.el('small', '', N.id === next && N.state === 'open' ? 'Next step' : word[N.state])), N.state === 'open' && N.cost && Object.keys(N.cost).length ? U.cost(N.cost) : null, N.state === 'open' && N.ways ? U.el('div', 'qways', ...N.ways.map(([w, c]) => U.el('div', '', U.el('b', '', w), U.cost(c)))) : null, N.path ? U.el('div', 'qpath', ...N.path.flatMap(([i, w]) => [pic(i), w && U.el('span', '', w)].filter(Boolean))) : null, U.el('p', '', N.text));
  U.sheet(T.name, '', U.el('div', 'qbook', side, map, about)); const head = $('sheet').querySelector('h2'); head.append(U.el('small', '', T.main ? `${v.done} done` : v.done + v.open ? `${v.done} of ${v.done + v.open} so far` : ''));
  const m = $('sheet').querySelector('.qmap'); m.scrollTop = first ? at[id][1] - m.clientHeight / 2 : top[tab]; top[tab] = m.scrollTop;
}
// Once a second: has a new tab come in, or a locked one opened? The first look at a world only takes note.
export function frame() {
  if (performance.now() < wait) return; wait = performance.now() + 1000; const now = Q.tabsOf(st(), me()).filter(k => !Q.shut(st(), me(), k)), was = tabs, at = Q.nowAt(Q.look(st(), me(), 'main')); if (step && at !== step && !U.isOpen()) { fresh.add('main'); $('questb').classList.add('dot'); } step = at; tabs = now; if (!was) return;
  for (const k of now) if (!was.includes(k)) { fresh.add(k); $('questb').classList.add('dot'); if (k !== 'skills') U.news([`${Q.TABS[k].about} Top left, whenever you like.`, `New in the questbook: ${Q.TABS[k].name}`]); }
}
