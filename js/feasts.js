// The rare crop of each region, and the feast it makes with a prize fish. A feast takes the edge off the next place on the road for a while.
// Nothing here is ever needed: every place can be finished without one. Data first, then the few questions sim.js asks.
// A new place joins with one line in TUCKS and one in FEASTS, and its two pictures in feastart.js. It needs wild finds (wilds.js) and prize fish (waters.js).
import { FAR_TUCKS, FAR_NAMES, FAR_AT, FAR_FEASTS } from './farlife.js';
export const TUCKED = 4;       // every fourth wild find of a region has its rare crop beside it, and the first one comes at the third
export const FEAST_SECS = 600; // other dishes last 240
export const TUCKS = { home: 'cloudberry', quarry: 'oreradish', dunes: 'goldfig', reef: 'seagrape', marsh: 'mirerice', hollow: 'gloomgourd', peaks: 'thunderonion', garden: 'moonpea', frost: 'snowroot', ember: 'firepepper' };
const NAMES = { cloudberry: 'Cloudberries', oreradish: 'Ore radishes', goldfig: 'Golden figs', seagrape: 'Sea grapes', mirerice: 'Mire rice', gloomgourd: 'Gloomgourds', thunderonion: 'Thunder onions', moonpea: 'Moonpeas', snowroot: 'Snowroots', firepepper: 'Fire peppers' };
const AT = { home: 'around Home', quarry: 'at the Quarry', dunes: 'at the Dunes', reef: 'at the Reef', marsh: 'at the Marsh', hollow: 'in the Hollow', peaks: 'on the Windy Peaks', garden: 'in the Night Garden', frost: 'on the Frost', ember: 'on the Ember' };
// as: what it counts as. soup, salad, bake, pie and mend are the same as in other dishes; the rest are these:
// ore one more from every second ore. whole no wear. fed no hunger. hard the blade hits harder. loot one more from creatures. spare one saved faint. sip mana sooner. hearts two more. slip thickets don't slow.
export const HARDER = 1.15, HEARTY = 2, SIPS = 2;
export const FEASTS = {
  fhome:   { region: 'home',   name: 'Miner\u2019s tart', as: ['ore'],            next: 'the Quarry',             does: 'Every second ore you break gives one more.' },
  fquarry: { region: 'quarry', name: 'Caravan roast',          as: ['whole', 'fed'],   next: 'the Dunes',              does: 'Your tools and blades do not wear, and you do not get hungry.' },
  fdunes:  { region: 'dunes',  name: 'Dune curry',     as: ['hard'],           next: 'the Shell Flats',        does: 'Your blade hits 15% harder.' },
  freef:   { region: 'reef',   name: 'Harbor platter',         as: ['mend'],           next: 'the Marsh and the Shoal', does: 'Hearts come back twice as fast.' },
  fmarsh:  { region: 'marsh',  name: 'Mire gumbo',             as: ['loot'],           next: 'the Hollow',             does: 'Creatures leave one more of what they carry.' },
  fhollow: { region: 'hollow', name: 'Lantern stew',           as: ['bake', 'salad'],  next: 'the Windy Peaks',        does: 'Gusts and wingbeats do not move you, and you have one extra heart.' },
  fpeaks:  { region: 'peaks',  name: 'Storm skewers',          as: ['spare'],          next: 'the Night Garden',       does: 'The next blow that would put you out leaves you one heart instead, and uses the feast up.' },
  fgarden: { region: 'garden', name: 'Moonlight risotto',      as: ['soup', 'mend', 'sip'], next: 'the Frost',         does: 'Cold ground does not slow you, and hearts and mana come back twice as fast.' },
  ffrost:  { region: 'frost',  name: 'Midwinter pie',          as: ['pie', 'ore'],     next: 'the Ember',              does: 'Vents and bursts do not hurt, and every second ore you break gives one more.' },
  fember:  { region: 'ember',  name: 'Phoenix roast',          as: ['hearts', 'slip'], next: 'the Last Dark and the Greenwild', does: 'You have two extra hearts, and thickets do not slow you.' },
};
Object.assign(TUCKS, FAR_TUCKS); Object.assign(NAMES, FAR_NAMES); Object.assign(AT, FAR_AT); Object.assign(FEASTS, FAR_FEASTS);
for (const k in FEASTS) FEASTS[k].crop = TUCKS[FEASTS[k].region];
export const feastHint = k => `Good to have before ${FEASTS[k].next}. Catch a prize fish ${AT[FEASTS[k].region]}, and find the rare crop that hides beside wild finds there. Together they cook into a feast.`;

const rare = Object.values(TUCKS), feasts = Object.keys(FEASTS), each = (l, f) => Object.fromEntries(l.map(k => [k, f(k)]));
export const T_ITEMS = { ...each(rare, k => ({ name: NAMES[k] })), ...each(feasts, k => ({ name: FEASTS[k].name })) };
export const T_PLACE = { ...each(rare, k => ['sow', k]), ...each(feasts, k => ['eat', k]) };
export const T_USES = each(rare, k => ({ cost: { [k]: 1 }, blurb: 'Tap a garden bed to plant it. One gives two.' }));
export const T_CROPS = each(rare, k => ({ name: NAMES[k], secs: 120, seed: k, out: { [k]: 2 }, xp: [14, 5] }));
export const T_RECIPES = each(feasts, k => ({ name: FEASTS[k].name, in: { prize: 1, [FEASTS[k].crop]: 2 }, out: k, secs: 6, feast: k }));
export const T_WHERE = Object.fromEntries(Object.keys(TUCKS).map(r => [TUCKS[r], `Hides beside every few wild finds ${AT[r]}. Plant one to grow more. Two of them and a prize fish cook into a feast.`]));
export const T_FILLS = each(feasts, () => [4, 4]);

// ---------- the small questions sim.js asks
// A feast is learned by catching a prize fish of its region and finding its crop.
export const learned = (s, k) => { const F = FEASTS[k]; return ['cd', 'ld'].some(w => s.fish?.[F.region + w] > 0) && (!!s.had?.[F.crop] || s.inv[F.crop] > 0); };
export const known = (s, d) => !d.feast || learned(s, d.feast);
export const counts = (meal, k) => !!meal && Object.hasOwn(FEASTS, meal) && FEASTS[meal].as.includes(k);
// Counted, never luck. Returns the crop when this wild find has one beside it.
export function tucked(s, region) { if (!Object.hasOwn(TUCKS, region)) return null; const n = (s.tucks ||= {})[region] = (s.tucks[region] | 0) + 1; return n % TUCKED === TUCKED - 1 ? TUCKS[region] : null; }
export function clean(s, o, num) { for (const r in TUCKS) if (o.tucks?.[r] > 0) (s.tucks ||= {})[r] = num(o.tucks[r], 0, 1e6) | 0; }
