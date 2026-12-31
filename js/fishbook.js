// The Fishing tab of the collection book: every fish by the place it lives, then everything else a line or a drift net brings up.
// What was caught is in s.fish (id -> biggest cm) and s.fished (item -> 1). The page itself is PAGES.fishing in rules.js, which the
// two older pages, clouds and lakes, are now parts of: they keep their scarves.
import * as R from './rules.js'; import * as S from './sim.js';
const the = n => n.replace(/^The /, 'the '), cap = t => t[0].toUpperCase() + t.slice(1), and = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);
const ALL = new Set(Object.values(R.LOOT).flat());
// Written down the first time something other than a fish comes up. True if it was new.
export function fished(s, i) { if (!ALL.has(i) || s.fished?.[i]) return false; (s.fished ||= {})[i] = 1; return true; }
// Worlds from before this page: what each player was taught by, what only fishing gives, and the glow every night fish leaves.
export function restore(s, o) {
  if (o.fished && typeof o.fished === 'object') { for (const i of ALL) if (o.fished[i]) fished(s, i); return; }
  for (const p of [...Object.values(s.players), ...Object.values(s.guests || {})]) for (const i of ALL) if (p.known?.['f_' + i]) fished(s, i);
  for (const i of R.LOOT.junk) if (s.had?.[i]) fished(s, i); if (Object.keys(s.fish || {}).some(k => R.FISHES[k]?.kind === 2)) fished(s, 'glow');
}
// ---------- the places, in the order you reach them
const mine = r => R.PAGES.fishing.list.filter(k => (R.FISHES[k] || R.CRABS[k])?.region === r);
export const reached = (s, r) => r === 'home' || !!s.found[r] || mine(r).some(k => s.fish?.[k]);
const lakeSeen = (s, r) => !!s.found[R.LAKES[r]?.isle || r] || mine(r).some(k => (R.CRABS[k] || R.FISHES[k].lake) && s.fish?.[k]);
const isle = r => r === 'home' ? 'Home' : the(R.ISLANDS[r].name);
const pondy = r => mine(r).some(k => R.FISHES[k]?.pond);
function water(s, k) { // where it lives, or as much of that as is known
  const F = R.FISHES[k], r = (F || R.CRABS[k]).region; if (!reached(s, r)) return F?.lake || !F ? 'water you have not reached' : 'clouds you have not reached';
  return F && !F.lake ? 'the clouds around ' + isle(r) : F?.pond ? 'a pool you pour near ' + isle(r) : lakeSeen(s, r) ? the(R.LAKES[r].name) : 'a lake you have not reached';
}
// Name and lines for one picture.
export function about(s, k) {
  const got = S.inBook(s, 'fishing', k); if (k.startsWith('i_')) { const i = k.slice(2); return { name: got ? R.ITEMS[i].name : 'Not found yet', lines: loot(s, i) }; }
  const F = R.FISHES[k], r = (F || R.CRABS[k]).region, at = water(s, k), far = !reached(s, r); if (!F) return { name: got ? R.CRABS[k].name : 'Not found yet', lines: [`${got ? 'Walks' : 'Something scuttles along'} the shore of ${at}, day and night.`, far ? null : 'Scoop it up with a crab net.'] };
  const how = F.pond ? 'It lives nowhere else. Pour a pool of 6 tiles with a bucket.' : F.kind === 3 ? 'A prize fish, so it fights. Hold while it rests, let go while it pulls.' : F.lake && !far ? 'Also bites in pools you pour close by.' : 'Any rod will do.';
  return { name: got ? F.name : 'Not found yet', lines: [`${got ? 'Bites in' : 'Something in'} ${at}, ${F.kind === 2 ? 'only after dark' : 'day and night'}.`, far ? null : how, got ? `Your biggest: ${s.fish[k]}\u00a0cm.` : null] };
}
function loot(s, i) {
  if (R.LOOT.junk.includes(i)) return ['Junk. It comes up anywhere, on a line below Fishing level 15 or in a drift net.', 'A recycler makes something of it.'];
  if (i === 'glow') return ['Every fish that only bites after dark leaves one.'];
  if (R.LOOT.sunken.includes(i)) return [s.found[R.METALS[i].needs] ? 'From a sunken chest, in the clouds or a lake.' : 'From a sunken chest, once you have been farther out.', 'Needs Fishing level 15, or an upgraded drift net.'];
  const l = Object.keys(R.GOODS).filter(r => R.GOODS[r].some(g => g[0] === i)), known = l.filter(r => reached(s, r)); return [known.length ? `Comes up in the water around ${and(known.map(isle))}${known.length < l.length ? ', and farther out' : ''}.` : 'Comes up somewhere you have not fished yet.', 'Any rod will do.'];
}
// ---------- the page
export const sig = s => JSON.stringify([s.fish, s.fished, s.found, s.pages]);
const GOALS = [['clouds', 'All fish of the clouds'], ['lakes', 'All fish and crabs of lakes and pools'], ['fishing', 'Everything on this page']];
export function body(U) {
  const { el, btn, img, s } = U, L = R.PAGES.fishing, leaf = L.list.includes(U.leaf) ? U.leaf : null, on = k => S.inBook(s, 'fishing', k), head = (a, l, r) => { const h = el('h3', 'leafh', a, el('small', '', `${l.filter(on).length} of ${l.length}`)); if (r) h.dataset.region = r; return h; };
  const grid = l => el('div', 'grid leafs', ...l.map(k => { const got = on(k), b = btn('cell' + (got ? '' : ' shade') + (leaf === k ? ' on' : ''), '', () => U.pick(k)); b.append(img(k.startsWith('i_') ? k.slice(2) : 'fish_' + k, '')); if (R.FISHES[k]?.kind === 3) b.classList.add('trophy'); if (R.FISHES[k]?.kind === 2) b.classList.add('bynight'); b.dataset.leaf = k; b.ariaLabel = got ? about(s, k).name : 'Not found yet'; return b; }));
  const part = (t, l) => l.length ? [el('p', 'each', t), grid(l)] : [], A = leaf && about(s, leaf), regions = Object.keys(R.REGIONS), here = regions.filter(r => reached(s, r)), away = regions.filter(r => !here.includes(r)).flatMap(mine);
  return [head(L.title, L.list),
    el('div', 'leafnote stay fishnote', el('b', '', A ? A.name : 'Tap a picture to read about it'), ...(A ? A.lines : ['A gold edge is a prize fish. A blue one only bites after dark.']).filter(Boolean).map(t => el('small', '', t))),
    ...here.flatMap(r => { const l = mine(r), F = R.FISHES, lake = l.filter(k => F[k] ? F[k].lake && !F[k].pond : true); return [head(cap(isle(r)), l, r), ...part('In the clouds', l.filter(k => F[k] && !F[k].lake)), ...part(lakeSeen(s, r) && R.LAKES[r] ? 'In ' + the(R.LAKES[r].name) : 'In a lake you have not reached', lake), ...(pondy(r) ? part('In pools you pour there', l.filter(k => F[k]?.pond)) : [])]; }),
    ...(away.length ? [head('Waters you have not reached', away), grid(away)] : []),
    ...[['Other things on the line', 'goods'], ['From sunken chests', 'sunken'], ['Junk', 'junk']].flatMap(([t, k]) => { const l = R.LOOT[k].map(i => 'i_' + i); return [head(t, l), grid(l)]; }),
    el('h3', 'leafh', 'Scarves'), ...GOALS.map(([k, t]) => { const P = R.PAGES[k], done = s.pages?.[k]; return el('div', 'part goalrow', el('div', '', el('b', '', `${P.scarf} scarf`), el('small', '', `${t}. ${done ? 'Finished.' : `${S.pageOf(s, k)} of ${P.list.length}.`}`)), done ? btn('act', U.worn === k ? 'Wearing it' : 'Wear it', () => U.wear(k), U.worn === k) : null); })];
}
