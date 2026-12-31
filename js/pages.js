// Two more tabs in the collection book: the lamps by the beacon, and the pictures from hidden places.
// They are not in R.PAGES, so they add nothing to the book's count and need no scarf of their own.
import { scarf as gulpScarf } from './gulp.js';
import { taskOf, thanked } from './skyhelp.js';
import * as R from './rules.js'; import * as S from './sim.js';
export const TABS = { lamps: { name: 'Lamps', icon: 'lamp' }, pictures: { name: 'Pictures', icon: 'photo' } };
const the = n => n.replace(/^The /, 'the '), on = id => id === 'home' ? 'At home' : id === 'beacon' ? 'By the beacon' : 'On ' + the(R.ISLANDS[id].name);
const PICS = Object.keys(R.SECRETS).sort((a, b) => R.SECRETS[a].pic - R.SECRETS[b].pic);
export const full = (s, tab) => tab === 'lamps' ? S.lamps(s) >= S.LAMPS_ALL : PICS.every(id => s.secrets[id]);
export const sig = (s, tab) => tab === 'lamps' ? JSON.stringify([s.people, s.shrines, s.mines, s.calm, s.found, s.tool, s.sword, s.beaten]) : JSON.stringify([s.secrets, s.found, s.pages]);
// The three ways to light a lamp, and where each one is.
export const WAYS = {
  people:  { title: 'Help a sky creature', how: 'Walk up to one to see what it wants and what it gives.', list: Object.keys(R.PEOPLE), at: k => R.PEOPLE[k].isle, name: k => R.PEOPLE[k].name, done: S.helped,
    text: (s, k) => S.helped(s, k) ? thanked(s, k) : `${on(R.PEOPLE[k].isle)}. Wishes granted: ${s.people[k]?.step | 0} of ${R.PEOPLE[k].asks.length}.${s.people[k] ? ` Now: ${taskOf(s, k).text}.` : ''}` },
  shrines: { title: 'Finish a shrine', how: `Each one is a puzzle in ${R.ROOMS} rooms.`, list: Object.keys(R.SHRINES), at: k => k, name: k => R.SHRINES[k].name, done: S.blessed,
    text: (s, k) => S.blessed(s, k) ? 'Finished. Its switch is below.' : `${on(k)}. Rooms solved: ${s.shrines[k] | 0} of ${R.ROOMS}.` },
  mines:   { title: 'Clear a mine', how: `Go down the hatch and finish all ${R.FLOORS} floors.`, list: Object.keys(R.MINES), at: k => R.MINES[k].isle, name: k => R.MINES[k].name, done: (s, k) => S.mineOf(s, k).done >= R.FLOORS,
    text: (s, k, U) => S.mineOf(s, k).done >= R.FLOORS ? 'Cleared to the bottom.' : `${on(R.MINES[k].isle)}. ${S.hatchOpen(s, k) ? `Floors finished: ${S.mineOf(s, k).done} of ${R.FLOORS}.` : `The hatch needs ${U.opens(R.MINES[k].opens)}.`}` } };
const head = (U, a, b) => U.el('h3', 'leafh', a, U.el('small', '', b)), note = (U, a, b) => U.el('div', 'leafnote stay', U.el('b', '', a), U.el('small', '', b));
function lamps(U) {
  const { el, s } = U, n = S.lamps(s), boss = Object.keys(R.LAMPS).find(k => S.dim(s, k)), [way, id] = (U.leaf || '').split(':'), W = WAYS[way], seen = W && s.found[W.at(id)];
  const face = (w, k) => w === 'people' ? U.drawn('hammer', [U.art.people[k]].flat()[0]) : w === 'shrines' ? U.drawn('hammer', U.art.shrine(k)[W_LIT(s, k)]) : U.img(R.MINES[k].mark, '');
  return [head(U, 'Lamps by the beacon', `${n} of ${S.LAMPS_ALL} lit`),
    el('p', '', 'Some bosses stay asleep until enough lamps are lit. You light one by helping a sky creature, finishing a shrine or clearing a mine. A lit lamp stays lit.'),
    el('div', 'part lampnext', U.img('lamp', ''), el('div', '', el('b', '', boss ? `${S.dim(s, boss)} more to wake ${the(R.FOES[boss].name)}` : 'Enough are lit for every boss'), boss ? el('small', '', `It needs ${R.LAMPS[boss]}, and you have ${n}.`) : null)),
    W ? note(U, seen ? W.name(id) : 'Not found yet', seen ? W.text(s, id, U) : 'Somewhere you have not been yet.') : note(U, 'Which ones are left?', 'Faded ones are not lit yet. Tap one to see where it is.'),
    ...Object.entries(WAYS).flatMap(([w, Y]) => [head(U, Y.title, `${Y.list.filter(k => Y.done(s, k)).length} of ${Y.list.length}`), el('p', 'each', Y.how), el('div', 'grid leafs', ...Y.list.map(k => {
      const t = w + ':' + k, b = U.btn('cell' + (Y.done(s, k) ? '' : s.found[Y.at(k)] ? ' unlit' : ' shade') + (U.leaf === t ? ' on' : ''), '', () => U.pick(t)); b.append(face(w, k)); b.dataset.leaf = t; b.ariaLabel = (s.found[Y.at(k)] ? Y.name(k) : 'Not found yet') + (Y.done(s, k) ? ', lit' : ''); return b; }))]),
    ...(S.lampsOf(s).shrines ? [el('h3', '', 'Shrine switches'), el('p', 'each', 'A finished shrine can calm one dark place, so fewer creatures come. Leave it off when you want what they drop.'), ...Object.keys(R.SHRINES).filter(k => S.blessed(s, k)).map(U.calmSwitch)] : [])];
}
const W_LIT = (s, k) => S.blessed(s, k) ? 3 : 0;
function pictures(U) {
  const { el, s } = U, n = PICS.filter(k => s.secrets[k]).length, id = U.leaf, C = R.SECRETS[id], got = s.secrets[id], worn = U.worn || '';
  const dot = (k, name, tone) => { const b = U.btn('dye', '', () => U.send({ t: 'scarf', id: k || null })); b.style.background = `linear-gradient(${tone[2]} 0 30%, ${tone[1]} 30% 72%, ${tone[0]} 72%)`; b.ariaPressed = worn === k; b.ariaLabel = name + ' scarf'; return b; };
  return [head(U, 'Pictures', `${n} of 10 found`),
    el('p', '', 'Ten islands each hide one small place, such as a flooded shaft or a sealed door. Open it to find a picture and a scarf in a new color.'),
    !C ? note(U, n < 10 ? 'Where are the rest?' : 'All ten found', n < 10 ? 'Tap a question mark for a hint.' : 'Every hidden place is open.') : !s.found[id] ? note(U, 'Not found yet', 'On an island you have not been to yet.') : note(U, C.name, got ? `${on(id)}. It held the ${C.scarf.toLowerCase()} scarf.` : `${on(id)}. ${S.secretOpen(s, id) ? 'Walk up to it and it will open.' : U.wants(C.need)}`),
    el('div', 'photos', ...PICS.map(k => { const b = U.btn('photo' + (id === k ? ' on' : ''), '', () => U.pick(k)); b.append(s.secrets[k] ? U.shown(R.SECRETS[k].pic) : el('div', 'blank', '?')); b.dataset.leaf = k; b.ariaLabel = s.secrets[k] ? R.SECRETS[k].name : 'Not found yet'; return b; })),
    el('h3', '', 'Scarf'), el('p', 'each', 'Pictures and finished pages of this book each bring one.'), el('div', 'dyes', dot('', 'Coral', ['#b83a3a', '#e85b45', '#ff8d63']), ...PICS.filter(k => s.secrets[k]).map(k => dot(k, R.SECRETS[k].scarf, R.SECRETS[k].tone)), ...Object.keys(R.PAGES).filter(k => s.pages?.[k]).map(k => dot(k, R.PAGES[k].scarf, R.PAGES[k].tone)), ...(gulpScarf(s) ? [dot('gulp', R.scarfOf('gulp').scarf, R.scarfOf('gulp').tone)] : []))];
}
export const body = (tab, U) => (tab === 'lamps' ? lamps : pictures)(U);
