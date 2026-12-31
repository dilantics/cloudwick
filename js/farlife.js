// What lives in the Far Sky: fish, wild finds, a rare crop and a feast for each place past the first light. Data only.
// Like REGIONS in waters.js, GROWS in wilds.js and FEASTS in feasts.js. The clouds there hold four fish, and there are no lakes.
export const HERE = ['greenwild', 'fleet', 'storm', 'mirror', 'dark']; // the places that are in this copy of the game, written by the install script
const ALL = {
  greenwild: { at: 'in the Greenwild', by: ['gpit', 'grove'],
    fish: [['Vine minnow', 13, 1, '#3f6a1e #86a83c #e4f0a0'], ['Moss carp', 31, 2, '#2f5a2a #5f9a4a #cfe8a0'], ['Foxfire gudgeon', 22, 4, '#1f5a4a #4fd89a #f0ffd0'], ['Antlered koi', 124, 5, '#7a6a14 #dcc64a #fff6b0']],
    pool: [['Rootling', 11, 1, '#4b3a20 #86703c #d8c890'], ['Leafback tench', 28, 2, '#3a5a1e #7a9a3c #dcec9a'], ['Glowseed fry', 9, 0, '#2a4a2a #6fb04a #fff6b0']], tint: { tint: ['#2a5f3a', '#3f7f4a', '#6fae5c', '#e4f6b8'], bank: '#4f6a2e' },
    goods: [['fibre', 3, .16], ['stick', 2, .14]], earth: ['fibre', 'wood', 'vine'],
    finds: [['Tangleberry', 'berries', 0, '#3a1f4a #7a3f9a #dca0f0'], ['Fawn\u2019s ear', 'herb', 2, '#3f6a2a #83b04a #e8f4a8'], ['Foxfire cap', 'shroom', 1, '#1f6a5a #3fd0a0 #e8ffd8'], ['Gold trumpet', 'rarefind', 3, '#8a6a14 #f0c83a #fffbd0']],
    crop: ['honeypod', 'Honeypods'], feast: ['fgreen', 'Beekeeper\u2019s bake'] },
  fleet: { at: 'at the Sunken Fleet', by: ['wrecks', 'fhold', 'flagship'],
    fish: [['Rigging sprat', 14, 0, '#4a5a6a #8fa3b0 #eef4f6'], ['Plank flounder', 36, 3, '#5a3f2a #94704a #e0c49a'], ['Porthole eye', 27, 2, '#1f2f5a #4a78c0 #fff0a8'], ['The Old Bosun', 150, 1, '#2f3f4a #6a8494 #f4d88a']],
    pool: [['Bilge guppy', 8, 0, '#3f4a4a #7f9490 #dce8dc'], ['Anchor bream', 33, 2, '#33404f #6a7c90 #c8d4e0'], ['Lampwick eel', 58, 4, '#22304a #4a6aa0 #ffe08c']], tint: { tint: ['#24506a', '#366f8a', '#5f9ab0', '#e0f0ea'], bank: '#6a5440' },
    goods: [['stick', 3, .18], ['thread', 2, .12]], earth: ['sand', 'thread', 'wood'],
    finds: [['Deckberry', 'berries', 0, '#1f3f6a #4a7ab8 #d0e8ff'], ['Barnacle cap', 'shroom', 1, '#6a7078 #a8b0b4 #f4f4ec'], ['Rope moss', 'herb', 2, '#5a5a2a #9a9a4a #f0e8a8'], ['Figurehead rose', 'rarefind', 3, '#8a2f4a #e0607a #ffe4d0']],
    crop: ['saltgourd', 'Salt gourds'], feast: ['ffleet', 'Captain\u2019s table'] },
  storm: { at: 'at the Stormfront', by: ['sden', 'seye'],
    fish: [['Static smelt', 12, 0, '#3f4478 #8088d0 #f4f0ff'], ['Squall perch', 34, 5, '#2f4a5a #5f8aa0 #d4f0f4'], ['Bolt eel', 88, 4, '#22245a #5058d0 #fff6a0'], ['Thunderhead sturgeon', 190, 1, '#33304f #6a68a0 #fff1a8']],
    pool: [['Drizzle dace', 13, 0, '#4a5a6a #8aa0b4 #e8f4fa'], ['Copper bream', 29, 2, '#6a3a24 #b8704a #ffd8b0'], ['Flicker loach', 21, 1, '#2a2f5a #5f6ac0 #fff6b0']], tint: { tint: ['#33406f', '#4a5a92', '#7888c0', '#f0f0ff'], bank: '#5a5a78' },
    goods: [['stone', 3, .16], ['coal', 2, .14]], earth: ['stone', 'coal', 'ore'],
    finds: [['Sparkcurrant', 'berries', 0, '#5a4a14 #d0a82a #fff6a8'], ['Rain fern', 'herb', 2, '#2f5a6a #5a9ab0 #d8f8ff'], ['Hum cap', 'shroom', 1, '#33306a #6a60c8 #f0e8ff'], ['Eye-of-storm', 'rarefind', 3, '#2f4a8a #7ab0f0 #ffffff']],
    crop: ['rubberfruit', 'Rubberfruit'], feast: ['fstorm', 'Linesman\u2019s supper'] },
  mirror: { at: 'in the Mirror Sky', by: ['twins', 'mden', 'mlake'],
    fish: [['Silver twin', 15, 0, '#7a8aa0 #c4d0e0 #ffffff'], ['Backwards bass', 30, 5, '#5a5a8a #9a9ad0 #f0ecff'], ['Noonlight ray', 48, 3, '#8a7a3a #e0cc7a #fffdf0'], ['The Other Koi', 132, 5, '#8a8fb0 #dfe4f4 #ffe9a6']],
    pool: [['Glint fry', 7, 0, '#6a7f94 #b4c8d8 #ffffff'], ['Halo carp', 32, 2, '#7a7048 #c8bc84 #fffbe0'], ['Afterimage', 24, 4, '#5f6a9a #a4b0e0 #ffffff']], tint: { tint: ['#7f9ab8', '#a4bcd4', '#cfe0ee', '#ffffff'], bank: '#c8c4a8' },
    goods: [['sand', 3, .18], ['stone', 2, .12]], earth: ['sand', 'stone', 'glass'],
    finds: [['Twinberry', 'berries', 0, '#6a4a7a #b48ad0 #ffffff'], ['Glassleaf', 'herb', 2, '#6a9a9a #b4e0dc #ffffff'], ['Pale halo', 'shroom', 1, '#a09a70 #e4deb0 #ffffff'], ['Noon lily', 'rarefind', 3, '#b89a2a #ffe45e #ffffff']],
    crop: ['sunmelon', 'Sun melons'], feast: ['fmirror', 'Second breakfast'] },
  dark: { at: 'at the Dark Sun', by: ['ddeep', 'dsun'],
    fish: [['Cinder fry', 9, 0, '#2a2024 #6a4a44 #ff9a5a'], ['Ash bream', 38, 2, '#3a3438 #7a7074 #d8ccc8'], ['Lampless angler', 71, 3, '#14121c #3a3450 #ffd86a'], ['The Last Ember', 210, 1, '#3a1410 #a83a1e #ffd86a']],
    pool: [['Soot minnow', 8, 0, '#201c22 #4a4248 #b0a4a8'], ['Snuffed carp', 35, 2, '#2a2630 #5a5262 #c8bcd0'], ['Afterglow eel', 66, 4, '#30141a #8a2f2a #ffb45a']], tint: { tint: ['#1c1a28', '#2e2a3e', '#544a64', '#ffcf9a'], bank: '#3a3034' },
    goods: [['coal', 3, .2], ['stone', 2, .12]], earth: ['coal', 'stone', 'glass'],
    finds: [['Duskberry', 'berries', 0, '#1a1428 #4a3a78 #c0a8f0'], ['Ash fern', 'herb', 2, '#3a383c #7a767c #e0d8d8'], ['Eclipse cap', 'shroom', 1, '#14121a #3a3444 #ff9a4a'], ['Sunstart', 'rarefind', 3, '#a83a1e #ff9a3a #fff6b0']],
    crop: ['emberbean', 'Ember beans'], feast: ['fdark', 'Morning feast'] },
};
export const LIFE = Object.fromEntries(HERE.filter(k => ALL[k]).map(k => [k, ALL[k]]));
const by = f => Object.fromEntries(Object.entries(LIFE).map(([k, L]) => [k, f(L)]));
export const FAR_WATERS = by(L => ({ sky: L.fish[0], sky2: L.fish[1], sky3: L.fish[2], sky4: L.fish[3] })), FAR_GOODS = by(L => L.goods), FAR_POOLS = by(L => L.pool), FAR_TINTS = by(L => L.tint), FAR_GROWS = by(L => L.finds), FAR_EARTH = by(L => L.earth), FAR_AT = by(L => L.at);
export const FAR_TUCKS = by(L => L.crop[0]), FAR_NAMES = Object.fromEntries(Object.values(LIFE).map(L => L.crop));
// Each feast helps with the next place, or with the boss of its own while the next is not here yet.
export const GRIP = 1 / 3; // how much of an anchor's drag the word `grip` takes away, and how much longer lightning warns with the word `calm`, a crystal waits with `echo`, or a lamp burns with `glow`
const has = k => HERE.includes(k), feast = (region, next, as, does) => LIFE[region] && [LIFE[region].feast[0], { region, name: LIFE[region].feast[1], as, next, does }];
export const FAR_FEASTS = Object.fromEntries([
  has('fleet') ? feast('greenwild', 'the Sunken Fleet', ['dig', 'hard', 'grip'], 'Your pickaxe swings a quarter faster, your blade hits 15% harder, and an anchor slows you less.') : feast('greenwild', 'the Keeper\u2019s Grove', ['dig', 'hard'], 'Your pickaxe swings a quarter faster, and your blade hits 15% harder.'),
  has('storm') ? feast('fleet', 'the Stormfront', ['quick', 'mend', 'calm'], 'You swing your blade faster, lost hearts come back twice as fast, and lightning warns you a third longer.') : feast('fleet', 'Old Keelback', ['quick', 'mend'], 'You swing your blade faster, and lost hearts come back twice as fast.'),
  has('mirror') ? feast('storm', 'the Mirror Sky', ['ore', 'hard', 'echo'], 'Every second ore you break gives one more, your blade hits 15% harder, and a broken crystal waits a third longer for its twin.') : feast('storm', 'Stormcrown', ['ore', 'hard'], 'Every ore you break gives one more, and your blade hits 15% harder.'),
  has('dark') ? feast('mirror', 'the Dark Sun', ['hearts', 'quick', 'glow'], 'You have two extra hearts, you swing your blade faster, and lamps at the Dark Sun burn a third longer.') : feast('mirror', 'Twinswan', ['hearts', 'quick'], 'You have two extra hearts, and you swing your blade faster.'),
  feast('dark', 'the last fight', ['hearts', 'mend', 'hard'], 'You have two extra hearts, lost hearts come back twice as fast, and your blade hits 15% harder.'),
].filter(Boolean));
// Which region the clouds around each place belong to: its own now, not an older one.
export function settle(NEAR) { for (const r in LIFE) { delete NEAR[r]; for (const k of LIFE[r].by) NEAR[k] = r; } }
