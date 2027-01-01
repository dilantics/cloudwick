// Things made from what spells make: one spell of each element turns something plain into something magical (js/spells.js, the nodes with turn),
// and a workbench makes useful things out of that. WONDERS go straight on and stay on, for everyone in the world: s.wonders[id] = 1.
// The Moon chest is a storage chest with m.link, and is in js/moonchest.js. Nothing here is ever needed to go on.
import { TURNS, NODES_OF, ELEMENTS } from './spells.js';
export const WONDERS = {
  windboots:  { name: 'Wind boots', icon: 'boots', pace: 1.5, does: 'You walk half again as fast, but not in boss fights.' },
  cometboots: { name: 'Comet boots', icon: 'boots', pace: 1.7, after: 'windboots', does: 'Faster than Wind boots, but not in boss fights.' },
  lodering:   { name: 'Lodestone ring', pull: 7, does: 'Things on the ground come to you from much farther away.' },
  emberring:  { name: 'Ember ring', does: 'Ore you mine by hand turns into bars. Not silver.' },
  tidecork:   { name: 'Tide cork', does: 'Your watering cans never run dry.' },
  farlens:    { name: 'Far lens', reach: 1.5, does: 'You mine, build and gather from farther away.' },
  nightstrap: { name: 'Night strap', does: 'Your backpack stays on when you fall.' },
};
export const has = (s, k) => !!s.wonders?.[k];
// How fast Wick's shoes are. In a boss fight and in the air, no better than Cloud boots, so fights stay as they were made.
export const pace = (s, calm) => { const best = has(s, 'cometboots') ? WONDERS.cometboots.pace : has(s, 'windboots') ? WONDERS.windboots.pace : 1, cloud = s.gifts.boots ? 1.34 : 1; return calm() ? Math.max(best, cloud) : best > 1 ? 1.34 : cloud; };
export const boots = s => ['cometboots', 'windboots'].find(k => has(s, k)) || null;
export const pullOf = s => has(s, 'lodering') ? WONDERS.lodering.pull : 0, reachOf = s => has(s, 'farlens') ? WONDERS.farlens.reach : 0;
// Two ore make a bar, as in a furnace. What is left over stays ore. Returns [[item, n], ...].
export function melt(s, R, known, ore, n) {
  if (!has(s, 'emberring')) return [[ore, n]]; const k = Object.keys(R.METALS).find(k => R.METALS[k].ore === ore), Q = k && R.RECIPES[k]; if (!Q || Q.hot || !known(Q)) return [[ore, n]];
  const each = Q.in[ore], bars = Math.floor(n / each), rest = n - bars * each; return [[Q.out, bars * (Q.n || 1)], [ore, rest]].filter(q => q[1] > 0);
}
export const restore = (s, o) => { for (const k in WONDERS) if (o.wonders?.[k] && !(WONDERS[k].after && !o.wonders[WONDERS[k].after])) (s.wonders ||= {})[k] = 1; };

// ---------- what rules.js takes in
const STUFF = { heartcoal: 'Heartcoal', tideglass: 'Tideglass', lodestone: 'Lodestone', windsilk: 'Windsilk', moonstone: 'Moonstone', prism: 'Prism', shadowthread: 'Shadow thread' };
export const W_KINDS = Object.keys(STUFF);
export const W_ITEMS = { ...Object.fromEntries(W_KINDS.map(k => [k, { name: STUFF[k] }])), ...Object.fromEntries(Object.entries(WONDERS).map(([k, W]) => [k, { name: W.name, wonder: true }])), moonchest: { name: 'Moon chest' } };
export const W_PLACE = { moonchest: ['machine', 'crate', 'moon'] };
export const W_CRAFT = {
  windboots:  { in: { windsilk: 6, cord: 2 }, n: 1, once: true, needs: 'peaks', magic: 'wind' },
  cometboots: { in: { windsilk: 12, moonstone: 4, moonsilver: 6 }, n: 1, once: true, needs: 'garden', magic: 'moon' },
  lodering:   { in: { lodestone: 6, bronze: 4 }, n: 1, once: true, needs: 'marsh', magic: 'earth' },
  emberring:  { in: { heartcoal: 9, bronze: 6, amber: 4 }, n: 1, once: true, needs: 'marsh', magic: 'fire' },
  tidecork:   { in: { tideglass: 6, pearl: 2 }, n: 1, once: true, needs: 'reef', magic: 'water' },
  farlens:    { in: { prism: 9, twinsilver: 3 }, n: 1, once: true, needs: 'mden', magic: 'light' },
  nightstrap: { in: { shadowthread: 9, coldash: 4 }, n: 1, once: true, needs: 'ddeep', magic: 'dark' },
  moonchest:  { in: { moonstone: 6, moonsilver: 6, plank: 8 }, n: 2, needs: 'garden', magic: 'moon' },
};
const PLAIN = { silver: 'silver bars', thread: 'thread' };
export const W_WHERE = { ...Object.fromEntries(Object.values(TURNS).map(id => { const n = NODES_OF[id]; return [n.turn[2], `Made from ${PLAIN[n.turn[0]] || n.turn[0]} with ${n.name}, a ${ELEMENTS[n.el].name} spell.`]; })), ...Object.fromEntries(Object.entries(WONDERS).map(([k, W]) => [k, W.does])), moonchest: 'Moon chests of one color share what is inside, however far apart.' };
// The eight colors a Moon chest can have.
export const COLORS = [['Violet', '#8d62d8', '#e6dcff'], ['Blue', '#2f7fd0', '#bfe4ff'], ['Teal', '#1fa08c', '#c4fff0'], ['Green', '#5cab3c', '#dcffb0'], ['Yellow', '#e0a81c', '#fff3b0'], ['Orange', '#e8702c', '#ffe0b0'], ['Red', '#c9364a', '#ffc8c8'], ['White', '#aab4c8', '#ffffff']];

// ---------- pictures
export function wonderArt(P, S, I) {
  I.heartcoal = P(16, 16).b(8, 9, 5.6, 4.8, ['#1f1a28', '#34293a', '#4a3848']).r(5, 8, 3, 2, '#f47b34').r(8, 9, 3, 3, '#ffb347').r(9, 6, 2, 2, '#f47b34').r(9, 10, 1, 1, '#fff0a8').o().c();
  I.tideglass = P(16, 16).r(5, 3, 6, 10, '#2f9fd0').r(4, 5, 8, 6, '#2f9fd0').r(5, 4, 3, 7, '#7fd8ee').r(5, 4, 1, 4, '#e6fbff').r(9, 9, 2, 3, '#1f6fa8').o().c();
  I.lodestone = P(16, 16).b(8, 9, 5.6, 4.8, ['#3c4058', '#5d6178', '#7b8096', '#9ba1b3']).r(4, 7, 2, 4, '#c9364a').r(10, 7, 2, 4, '#b5dc6a').r(7, 6, 2, 1, '#c3c8d2').o().c();
  I.windsilk = P(16, 16).r(3, 3, 10, 2, '#8c5a3c').r(3, 12, 10, 2, '#8c5a3c').r(4, 5, 8, 7, '#a9d3dc').r(4, 6, 8, 1, '#ffffff').r(4, 8, 8, 1, '#ffffff').r(4, 10, 8, 1, '#ddf4f2').r(12, 9, 2, 1, '#ddf4f2').o().c();
  I.moonstone = P(16, 16).b(8, 8.5, 5.2, 5.2, ['#5a3a9c', '#8d62d8', '#c9a8ff', '#f8ecff']).b(10.4, 7.4, 3.2, 3.6, ['#5a3a9c', '#6b48b4']).r(4, 6, 1, 3, '#ffffff').o().c();
  I.prism = P(16, 16).l(8, 2, 2, 13, '#ffffff', 2).l(8, 2, 13, 13, '#ffe98a', 2).r(3, 12, 11, 2, '#ffc93c').r(7, 6, 2, 6, '#fffdf0').r(5, 9, 6, 3, '#ffe98a').r(9, 9, 1, 3, '#f47b34').r(10, 10, 1, 2, '#6bab45').r(11, 11, 1, 1, '#2f9fd0').o().c();
  I.shadowthread = P(16, 16).r(3, 3, 10, 2, '#8c5a3c').r(3, 12, 10, 2, '#8c5a3c').r(4, 5, 8, 7, '#3a2260').r(4, 6, 8, 1, '#7a48b8').r(4, 8, 8, 1, '#7a48b8').r(4, 10, 8, 1, '#d8b8ff').r(12, 9, 2, 1, '#7a48b8').o().c();
  const boots = (a, b, c, x) => { const q = P(16, 16); for (const d of [0, 7]) q.r(2 + d, 3, 4, 8, a).r(2 + d, 3, 1, 8, b).r(2 + d, 10, 6, 3, a).r(2 + d, 13, 6, 1, c).r(1 + d, 3, 5, 2, b); return x(q).o().c(); };
  I.windboots = boots('#6b93a8', '#ddf4f2', '#3f5a6c', q => q.r(0, 6, 2, 1, '#ffffff').r(0, 8, 2, 1, '#ffffff').r(7, 6, 2, 1, '#ffffff').r(7, 8, 2, 1, '#ffffff'));
  I.cometboots = boots('#5a3a9c', '#c9a8ff', '#ffcf6b', q => q.r(4, 7, 1, 1, '#fff6c8').r(11, 7, 1, 1, '#fff6c8').r(0, 6, 2, 1, '#ffcf6b').r(7, 8, 2, 1, '#ffcf6b'));
  const ring = (a, b, g, h) => P(16, 16).b(8, 10, 5, 5, [a, b]).b(8, 10, 3, 3, ['#00000000', '#00000000']).r(5, 0, 6, 6, g).r(4, 1, 8, 4, g).r(5, 1, 3, 2, h).r(5, 6, 6, 1, b);
  const hollow = c => { const g = c.getContext('2d'); g.clearRect(6, 8, 6, 5); g.clearRect(7, 7, 4, 7); return c; };
  I.lodering = hollow(ring('#5d6178', '#c3c8d2', '#6bab45', '#f4ffc4').o().c()); I.emberring = hollow(ring('#a8752f', '#f5d58a', '#e0482f', '#ffd98a').o().c());
  I.tidecork = P(16, 16).r(5, 7, 6, 7, '#8c5a3c').r(5, 7, 2, 7, '#c08a58').r(4, 5, 8, 3, '#c08a58').r(4, 5, 8, 1, '#e6b884').b(8, 3, 2.4, 2.4, ['#2f9fd0', '#7fd8ee', '#e6fbff']).o().c();
  I.farlens = P(16, 16).l(10, 10, 14, 14, '#8c5a3c', 2).b(7, 7, 5.6, 5.6, ['#c98a1c', '#ffc93c']).b(7, 7, 4, 4, ['#a9d3dc', '#ddf4f2', '#ffffff']).r(9, 8, 1, 2, '#ff9ad5').r(5, 5, 2, 2, '#ffffff').o().c();
  I.nightstrap = P(16, 16).l(2, 3, 13, 12, '#3a2260', 4).l(2, 3, 13, 12, '#7a48b8', 1).r(6, 5, 5, 6, '#d9a24a').r(7, 6, 3, 4, '#3a2260').r(8, 7, 2, 1, '#d8b8ff').o().c();
  S.moonchest = COLORS.map(([, c, h]) => { const b = S.trimmed('crate', 'moonsilver'), o = document.createElement('canvas'); o.width = b.width; o.height = b.height; const g = o.getContext('2d'), x = b.width >> 1, y = (b.height >> 1) + 1; g.drawImage(b, 0, 0); g.fillStyle = '#20182e'; g.fillRect(x - 3, y - 4, 6, 8); g.fillRect(x - 4, y - 3, 8, 6); g.fillStyle = c; g.fillRect(x - 2, y - 3, 4, 6); g.fillRect(x - 3, y - 2, 6, 4); g.fillStyle = h; g.fillRect(x - 2, y - 2, 2, 2); return o; });
  I.moonchest = S.moonchest[0]; S.moonchest.forEach((c, n) => { I['moonchest' + n] = c; });
}
