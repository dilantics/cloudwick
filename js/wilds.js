// Foraging: what grows wild, where, and the Exploring skill. Data only. Rules are in forage.js, pictures in wildart.js.
// Everything goes in the bag as four things, like fish do, so forty finds never fill it. Which ones you have met is in the book (s.finds).
import { FAR_GROWS, FAR_EARTH } from './farlife.js';
const SPOTS4 = ['a', 'b', 'c', 'd']; // two by day, one after dark, one rare
// A line: name, what it counts as in the bag, picture (0 berries, 1 mushroom, 2 herb, 3 flower), colours from dark to light.
const B = 'berries', M = 'shroom', H = 'herb', Z = 'rarefind';
const GROWS = {
  home:   [['Hushberry', B, 0, '#7a2f52 #c4527e #ffb3c8'], ['Doorstep mint', H, 2, '#2f6b4f #5cab74 #c4f0c0'], ['Lantern cap', M, 1, '#8a5a2e #e8a23a #fff0a8'], ['Four-wind clover', Z, 3, '#2f7a4a #6fcf6a #f4ffd0']],
  quarry: [['Gritberry', B, 0, '#3d4058 #6f7694 #c9d0e4'], ['Pebblecap', M, 1, '#5d6178 #9ba1b3 #eef1f6'], ['Miner\u2019s moss', H, 2, '#26604a #3f9a6a #a8f0b8'], ['Copper rose', Z, 3, '#8c4035 #e07a4a #ffd2a0']],
  dunes:  [['Thornplum', B, 0, '#5a2a4a #a04a6a #f0a0a8'], ['Dune sage', H, 2, '#7a7a4a #b0b070 #eef0c0'], ['Coolnight cap', M, 1, '#3f5f8a #7aa4cc #e4f4ff'], ['Glass tulip', Z, 3, '#4a9aa0 #a4e4dc #ffffff']],
  reef:   [['Tidegrape', B, 0, '#1f5a7a #3f9ab8 #b8f0f0'], ['Foamwort', H, 2, '#3f8f7c #84ccb4 #f4fff8'], ['Pearl button', M, 1, '#9a8fc4 #cdc3ea #ffffff'], ['Coral lily', Z, 3, '#b8445e #ff8a80 #ffe4d0']],
  marsh:  [['Mirebell berry', B, 0, '#4a3a6a #7f66a8 #d4c0f0'], ['Puddle cap', M, 1, '#4b3628 #8a6a48 #dcc090'], ['Wisp fern', H, 2, '#2f8f7c #6fe0bc #f0ffe8'], ['Heron orchid', Z, 3, '#6a7f9a #c4d4e4 #ffffff']],
  hollow: [['Duskcurrant', B, 0, '#2a2744 #5f5590 #b8aef0'], ['Gloomgill', M, 1, '#1c1830 #4a4078 #a890ff'], ['Candlewort', H, 2, '#7a5a2e #d8a840 #fff4b0'], ['Last-light poppy', Z, 3, '#a03a2a #ff7a3a #ffe08c']],
  peaks:  [['Ledgeberry', B, 0, '#2f4f8a #5a86d0 #cfe4ff'], ['Gale thyme', H, 2, '#4a7a6a #86bca0 #e4fff0'], ['Thunder puff', M, 1, '#454a78 #7f88c4 #fff1a8'], ['Cloud star', Z, 3, '#8fa9bc #e4f0f6 #ffffff']],
  garden: [['Moonsloe', B, 0, '#33307a #6a68c8 #dcd6ff'], ['Velvet parasol', M, 1, '#5a1f5a #a04aa8 #f4b8f4'], ['Sleepwort', H, 2, '#4a4488 #8480d0 #e8e4ff'], ['Mirror iris', Z, 3, '#5a6ab0 #b4c4ee #ffffff']],
  frost:  [['Rimehip', B, 0, '#8a2f4a #d8607a #ffe4ec'], ['Snow sorrel', H, 2, '#4f8a8f #9cd0d0 #ffffff'], ['Icicle bonnet', M, 1, '#3f8fb0 #7cc8e0 #f0feff'], ['Blue hearthbell', Z, 3, '#2f4fa0 #5a8af0 #d4f0ff']],
  ember:  [['Cinderberry', B, 0, '#5a2020 #c43a2a #ffb06a'], ['Ashcap', M, 1, '#4a4048 #8a7f86 #e4d8d8'], ['Smoulder basil', H, 2, '#6a3a2a #b06a3a #ffd08a'], ['Phoenix lily', Z, 3, '#b02f1f #ff7a2a #fff0a8']],
};
Object.assign(GROWS, FAR_GROWS); export const FINDS = {}; for (const r in GROWS) GROWS[r].forEach(([name, item, shape, tone], n) => { FINDS[r + SPOTS4[n]] = { name, item, shape, tone: tone.split(' '), region: r, kind: n }; });
export const WILD_REGIONS = Object.keys(GROWS);
// New finds come up twice a day, in the morning and the afternoon, and the old ones go. day: how many by day in each region.
// rare: a rare one grows in each region every fifth time, by turns, so patience finds it and luck is not needed. earth: loose earth, every third.
export const WILD = { sets: 2, day: { home: 2 }, usual: 3, rare: 5, earth: 3, near: 2.2, dark: .5,
  xp: 5, night: 8, rarexp: 20, digxp: 10, isle: 10, islet: 10, secret: 25 };
// What loose earth can hold: things that lie about on that island anyway. Nothing is given that the world has never had, so it opens nothing early.
export const EARTH = { ...FAR_EARTH, n: 3, treasure: 4, home: ['fibre', 'wood', 'seed'], quarry: ['stone', 'coal', 'ore'], dunes: ['sand', 'thread', 'stone'], reef: ['sand', 'pearl', 'stone'], marsh: ['clay', 'reed'], hollow: ['coal', 'stone'], peaks: ['coal', 'stone'], garden: ['petal', 'coal'], frost: ['coal', 'stone'], ember: ['coal', 'stone'] };
// The Exploring skill. Walking faster is kept tiny on purpose: rails, ferries and magic are how you travel. It never makes a rail or a ride faster.
export const STRIDE = .002, SIGHT = 14, THIRD = 3, STROLL = 1.5;
export const EXPLORING = { name: 'Exploring', pace: 2, how: 'Pick wild berries, mushrooms and herbs. New ones come up every morning and afternoon.', each: 'You walk a tiny bit faster, 5% by level 25.', big: [
  ['Long light', 'Your lantern uncovers the map from farther away, and finds close by are marked on it.'],
  ['Full hands', 'Every third find gives two.'],
  ['Wild seeds', 'You can make wild seeds, and grow berries, mushrooms and herbs in a garden bed.'],
  ['Easy picking', 'Walk past a find and it comes along by itself.'],
  ['Rare nose', 'The map marks every rare find on islands you have reached.'],
  ['Wild harvest', 'Every find gives one more, even the rare ones.']] };

export const F_ITEMS = { berries: { name: 'Wild berries' }, shroom: { name: 'Wild mushroom' }, herb: { name: 'Wild herb' }, rarefind: { name: 'Rare find' }, wildseed: { name: 'Wild seeds' }, specimen: { name: 'Specimen jar' } };
export const F_PLACE = { berries: ['eat', 'berries'], shroom: ['eat', 'shroom'], herb: ['eat', 'herb'], rarefind: ['eat', 'rarefind'], wildseed: ['sow', 'wild'], specimen: ['machine', 'specimen'] };
export const F_USES = { wild: { cost: { wildseed: 1 }, blurb: 'Tap a garden bed to sow it. You get one of each.' } };
export const F_CROPS = { wild: { name: 'Wild patch', secs: 120, seed: 'wildseed', out: { berries: 1, shroom: 1, herb: 1 }, xp: [4, 5] } };
// Eaten as they are, each does one plain thing. How filling they are is in hunger.js.
export const F_FOOD = { berries: { heal: 1, fed: 40, does: 'Mends a heart.' }, shroom: { heal: 0, fed: 60, does: 'A filling bite.' }, herb: { heal: 2, fed: 0, does: 'Mends two hearts.' }, rarefind: { heal: 99, fed: 120, mana: true, does: 'Mends every heart and fills your mana.' } };
// Second ways to make what the garden and the fish give, for whoever would rather go walking.
export const F_WAYS = { bait: [{ berries: 3 }], compost: [{ shroom: 3 }] };
export const F_MACHINES = { specimen: { cost: { specimen: 1 }, deco: true, blurb: 'Under glass, it never fades.' } };
export const F_CRAFT = { thread: { in: { herb: 1 }, n: 2, needs: 'dunes', seen: 'herb', alt: true, wild: true }, glow: { in: { rarefind: 1 }, n: 3, needs: 'dunes', seen: 'rarefind', alt: true, wild: true }, wildseed: { in: { berries: 1, shroom: 1, herb: 1 }, n: 3, skill: ['exploring', 10] }, specimen: { in: { glass: 2, rarefind: 1 }, n: 1, needs: 'dunes' } };
export const F_WHERE = { berries: 'They grow wild on most islands. New ones come up every morning and afternoon. Good for bait.', shroom: 'They grow wild on most islands. Some only show after dark. Good for fertilizer.', herb: 'It grows wild on most islands. Some only show after dark. The stems twist into thread.', rarefind: 'One grows on each island every few days. Loose earth holds one now and then. Pressed at a workbench, it gives glow drops.' };
export const F_TASTES = {
  berries:  { word: 'Tangy',    dish: 'crumble', as: 'sturdy', does: 'Your tools wear out half as fast.' },
  shroom:   { word: 'Earthy',   dish: 'risotto', as: 'crops',  does: 'Every harvest gives one more.' },
  herb:     { word: 'Herbal',   dish: 'broth',   as: 'wild',   does: 'Every wild find gives one more.' },
  rarefind: { word: 'Wondrous', dish: 'feast',   as: 'longer', does: 'The other effect lasts three times as long.' },
};
export const LONG = { wheat: 2, rarefind: 3 }; // these only stretch the other half of a meal
export const F_PAGE = { name: 'Wild', title: 'Wild finds', icon: 'berries', list: Object.keys(FINDS), scarf: 'Fern', tone: ['#26604a', '#4fa070', '#c4f0b0'] };
