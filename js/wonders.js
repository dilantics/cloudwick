// Things made from what spells make: one spell of each element turns something plain into something magical (js/spells.js, the nodes with turn),
// and a workbench makes useful things out of that. WONDERS go straight on and stay on, for everyone in the world: s.wonders[id] = 1.
// The Moon chest is a storage chest with m.link, and is in js/moonchest.js. Nothing here is ever needed to go on.
import { TURNS, NODES_OF, ELEMENTS } from './spells.js';
export const WONDERS = {
  windcharm:   { name: 'Wind charm', pace: .3, does: 'You walk 30% faster, but not in boss fights.' },
  watercharm:  { name: 'Water charm', pace: .2, wet: .5, does: 'You walk 20% faster, and 50% beside water, but not in boss fights.' },
  lodering:    { name: 'Lodestone ring', pull: 7, does: 'Things on the ground come to you from much farther away.' },
  shadowcloak: { name: 'Shadow cloak', every: 60, does: 'Takes a hit for you, once a minute.' },
  tidevial:    { name: 'Tideglass vial', holds: 6, does: 'Holds 6 more mana.' },
  moonpendant: { name: 'Moonstone pendant', flow: .5, does: 'Mana comes back half again as fast.' },
  shadowband:  { name: 'Shadow bracelet', blows: 6, does: 'Every sixth hit with your blade gives back 1 mana.' },
  suncharm:    { name: 'Sun charm', might: 1.2, does: 'Everything you do hits 20% harder.' },
};
export const SUNNY = { r: 8, grow: 1.25 }; // the Prism lamp: how many tiles to every side, and how much faster crops grow there. By day and by night, crops here grow alike without one
export const has = (s, k) => !!s.wonders?.[k];
// How fast Wick walks. The charms and Cloud boots add up. In a boss fight only the boots count, so fights stay as they were made.
export const pace = (s, calm, wet) => { const cloud = s.gifts.boots ? 1.34 : 1, a = has(s, 'windcharm'), b = has(s, 'watercharm'); return !a && !b || !calm() ? cloud : cloud + (a ? WONDERS.windcharm.pace : 0) + (b ? wet() ? WONDERS.watercharm.wet : WONDERS.watercharm.pace : 0); };
export const might = s => has(s, 'suncharm') ? WONDERS.suncharm.might : 1; // blades, slings and spells alike
// Mana: how much more there is room for, how fast it comes back, and after how many blows with a blade some comes back.
export const holds = s => has(s, 'tidevial') ? WONDERS.tidevial.holds : 0, flow = s => 1 + (has(s, 'moonpendant') ? WONDERS.moonpendant.flow : 0), sips = s => has(s, 'shadowband') ? WONDERS.shadowband.blows : 0;
export const pullOf = s => has(s, 'lodering') ? WONDERS.lodering.pull : 0;
// The first hit does nothing, and then the cloak needs a minute. Each player has their own.
export function cloaked(s, p, pid, ev) { if (!has(s, 'shadowcloak') || s.time < p.cloakAt) return false; p.cloakAt = s.time + WONDERS.shadowcloak.every; ev.push({ e: 'cloakhit', x: p.x, y: p.y, pid }); return true; }
// Whether a Prism lamp makes it day here: a square around each lamp. The lamps are looked up once a tick.
const seen = new WeakMap(); export function shone(s, x, y) { let q = seen.get(s); if (!q || q.t !== s.time || q.n !== s.nextId) seen.set(s, q = { t: s.time, n: s.nextId, l: Object.values(s.machines).filter(m => m.kind === 'prismlamp') }); return q.l.some(m => Math.abs(m.x - x) <= SUNNY.r && Math.abs(m.y - y) <= SUNNY.r); }
// What the first things became (January 1, 2027): the closest new one, or what they were made of.
const BACK = { emberring: { evercore: 1, amber: 4 }, cometboots: { windsilk: 12, moonstone: 4, moonsilver: 6 }, farlens: { prismlamp: 1, prism: 3, twinsilver: 1 } }, NOW = { windboots: 'windcharm', tidecork: 'watercharm', nightstrap: 'shadowcloak' };
export const restore = (s, o) => { const w = o.wonders; if (!w || typeof w !== 'object') return; for (const k in WONDERS) if (w[k]) (s.wonders ||= {})[k] = 1; for (const k in NOW) if (w[k]) { (s.wonders ||= {})[NOW[k]] = 1; (s.had ||= {})[NOW[k]] = 1; } for (const k in BACK) if (w[k]) for (const i in BACK[k]) { s.inv[i] = (s.inv[i] || 0) + BACK[k][i]; (s.had ||= {})[i] = 1; } };

// ---------- what rules.js takes in
const STUFF = { heartcoal: 'Heartcoal', tideglass: 'Tideglass', lodestone: 'Lodestone', windsilk: 'Windsilk', moonstone: 'Moonstone', prism: 'Prism', shadowthread: 'Shadow thread', sunstone: 'Sunstone' };
export const W_KINDS = Object.keys(STUFF);
export const W_ITEMS = { ...Object.fromEntries(W_KINDS.map(k => [k, { name: STUFF[k] }])), ...Object.fromEntries(Object.entries(WONDERS).map(([k, W]) => [k, { name: W.name, wonder: true }])), moonchest: { name: 'Moon chest' }, prismlamp: { name: 'Prism lamp' }, evercore: { name: 'Everburning core' } };
export const W_PLACE = { moonchest: ['machine', 'crate', 'moon'], prismlamp: ['machine', 'prismlamp'] };
export const W_MACHINES = { prismlamp: { cost: { prismlamp: 1 }, blurb: `Makes it day for ${SUNNY.r} tiles to every side. Crops grow faster, and sun panels work all night.` } };
export const W_CRAFT = {
  windcharm:   { in: { windsilk: 6, cord: 2 }, n: 1, once: true, needs: 'peaks', magic: 'wind' },
  watercharm:  { in: { tideglass: 6, pearl: 2 }, n: 1, once: true, needs: 'reef', magic: 'water' },
  lodering:    { in: { lodestone: 6, bronze: 4 }, n: 1, once: true, needs: 'marsh', magic: 'earth' },
  shadowcloak: { in: { shadowthread: 9, dawnmetal: 2 }, n: 1, once: true, needs: 'last', magic: 'dark' },
  tidevial:    { in: { tideglass: 6, pearl: 3 }, n: 1, once: true, needs: 'reef', magic: 'water' },
  moonpendant: { in: { moonstone: 6, moonsilver: 4, cord: 2 }, n: 1, once: true, needs: 'frost', magic: 'moon' },
  shadowband:  { in: { shadowthread: 6, dawnmetal: 2 }, n: 1, once: true, needs: 'last', magic: 'dark' },
  suncharm:    { in: { sunstone: 6, sunmetal: 4 }, n: 1, once: true, needs: 'ddeep', magic: 'sun' },
  evercore:    { in: { heartcoal: 12, bronze: 4 }, n: 1, needs: 'marsh', magic: 'fire' },
  prismlamp:   { in: { prism: 6, glass: 4, twinsilver: 2 }, n: 1, needs: 'mden', magic: 'light' },
  moonchest:  { in: { moonstone: 6, moonsilver: 6, plank: 8 }, n: 2, needs: 'frost', magic: 'moon' },
};
const PLAIN = { silver: 'silver bars', thread: 'thread' };
export const W_WHERE = { ...Object.fromEntries(Object.values(TURNS).map(id => { const n = NODES_OF[id]; return [n.turn[2], `Made from ${PLAIN[n.turn[0]] || n.turn[0]} with ${n.name}, a ${ELEMENTS[n.el].name} spell.`]; })), ...Object.fromEntries(Object.entries(WONDERS).map(([k, W]) => [k, W.does])), moonchest: 'Moon chests of one color share what is inside, however far apart.', prismlamp: W_MACHINES.prismlamp.blurb, evercore: 'A dynamo with enough of these never needs fuel, but gives half its volts.' };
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
  const charm = (a, b, c) => P(16, 16).l(5, 1, 8, 5, '#8c5a3c', 1).l(11, 1, 8, 5, '#c08a58', 1).b(8, 10, 4.8, 4.8, [a, b, c]);
  I.windcharm = charm('#6b93a8', '#a9d3dc', '#ddf4f2').r(5, 8, 5, 1, '#ffffff').r(10, 9, 1, 1, '#ffffff').r(6, 10, 5, 1, '#3f5a6c').r(5, 12, 4, 1, '#ffffff').o().c();
  I.watercharm = charm('#1f6fa8', '#2f9fd0', '#7fd8ee').r(7, 7, 2, 2, '#e6fbff').r(6, 9, 4, 3, '#e6fbff').r(7, 12, 2, 1, '#e6fbff').r(8, 10, 1, 1, '#2f9fd0').o().c();
  I.shadowcloak = P(16, 16).r(5, 2, 6, 3, '#7a48b8').r(4, 4, 8, 4, '#3a2260').r(3, 7, 10, 5, '#3a2260').r(2, 11, 12, 3, '#3a2260').r(4, 6, 1, 7, '#5c348f').r(8, 7, 1, 7, '#1d1433').r(11, 8, 1, 5, '#5c348f').r(7, 4, 2, 2, '#ffcf6b').o().c();
  const ring = (a, b, g, h) => P(16, 16).b(8, 10, 5, 5, [a, b]).b(8, 10, 3, 3, ['#00000000', '#00000000']).r(5, 0, 6, 6, g).r(4, 1, 8, 4, g).r(5, 1, 3, 2, h).r(5, 6, 6, 1, b);
  const hollow = c => { const g = c.getContext('2d'); g.clearRect(6, 8, 6, 5); g.clearRect(7, 7, 4, 7); return c; };
  I.lodering = hollow(ring('#5d6178', '#c3c8d2', '#6bab45', '#f4ffc4').o().c());
  I.tidevial = P(16, 16).r(6, 1, 4, 2, '#a8752f').r(6, 1, 4, 1, '#d9a24a').r(6, 3, 4, 3, '#7fd8ee').r(4, 6, 8, 8, '#7fd8ee').r(3, 8, 10, 5, '#7fd8ee').r(4, 9, 8, 4, '#7a55d8').r(5, 13, 6, 1, '#4a2f9a').r(4, 9, 8, 1, '#a98bff').r(9, 10, 2, 2, '#a98bff').r(5, 7, 1, 4, '#e6fbff').o().c();
  I.moonpendant = P(16, 16).l(3, 1, 7, 7, '#c9a86a', 1).l(12, 1, 8, 7, '#c9a86a', 1).b(8, 10, 4.6, 4.6, ['#6f6aa8', '#b9b4ec', '#eef0ff']).b(10, 8.6, 3, 3, ['#4a2f9a', '#7a55d8']).r(5, 10, 1, 2, '#ffffff').o().c();
  I.shadowband = P(16, 16).b(8, 9, 6.2, 5.2, ['#3a2260', '#5c348f', '#7a48b8']).b(8, 9, 3.6, 2.7, ['#1d1433', '#1d1433']).r(7, 2, 3, 4, '#d8b4ff').r(7, 2, 1, 2, '#ffffff').r(3, 7, 1, 3, '#a06ae0').o().c();
  I.suncharm = charm('#b8336a', '#ff6f91', '#ffb27a').b(8, 10, 2.4, 2.4, ['#ffb27a', '#fffbe0']).r(8, 6, 1, 1, '#fffbe0').r(4, 10, 1, 1, '#fffbe0').r(12, 10, 1, 1, '#fffbe0').r(8, 14, 1, 1, '#fffbe0').o().c();
  I.sunstone = P(16, 16).b(8, 9, 5.4, 5, ['#b8336a', '#ff6f91', '#ffb27a']).r(7, 7, 3, 4, '#ffe0a8').r(7, 7, 1, 2, '#fffbe0').r(4, 11, 2, 1, '#b8336a').o().c();
  I.evercore = P(16, 16).r(3, 3, 10, 10, '#a8752f').r(3, 3, 10, 1, '#f5d58a').r(3, 3, 1, 10, '#d9a24a').r(5, 5, 6, 6, '#34293a').b(8, 8, 3.2, 3.2, ['#e0482f', '#f47b34', '#ffcf6b']).r(7, 7, 2, 2, '#fff0a8').r(2, 6, 1, 4, '#d9a24a').r(13, 6, 1, 4, '#8c5a3c').o().c();
  S.prismlamp = P(22, 34).r(10, 15, 2, 15, '#c98a1c').r(10, 15, 1, 15, '#ffe98a').r(6, 30, 10, 2, '#c98a1c').r(6, 30, 10, 1, '#ffe98a').l(11, 2, 4, 14, '#ffc93c', 2).l(11, 2, 17, 14, '#ffc93c', 2).r(9, 7, 4, 7, '#fffdf0').r(7, 10, 8, 4, '#ffe98a').r(5, 14, 13, 1, '#ffc93c').r(13, 10, 1, 4, '#f47b34').r(14, 11, 1, 3, '#6bab45').r(15, 12, 1, 2, '#2f9fd0').o().c(); I.prismlamp = S.prismlamp;
  S.moonchest = COLORS.map(([, c, h]) => { const b = S.trimmed('crate', 'moonsilver'), o = document.createElement('canvas'); o.width = b.width; o.height = b.height; const g = o.getContext('2d'), x = b.width >> 1, y = (b.height >> 1) + 1; g.drawImage(b, 0, 0); g.fillStyle = '#20182e'; g.fillRect(x - 3, y - 4, 6, 8); g.fillRect(x - 4, y - 3, 8, 6); g.fillStyle = c; g.fillRect(x - 2, y - 3, 4, 6); g.fillRect(x - 3, y - 2, 6, 4); g.fillStyle = h; g.fillRect(x - 2, y - 2, 2, 2); return o; });
  I.moonchest = S.moonchest[0]; S.moonchest.forEach((c, n) => { I['moonchest' + n] = c; });
}
