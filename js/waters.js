// Fishing: which waters there are, and what lives in each. Every region has its own fish in its clouds, and most have a lake
// with others in it. Four to each: two you meet any time, one that only bites after dark, and a prize.
// A line: name, length in cm, body (0 plain, 1 long, 2 round, 3 flat, 4 ribbon, 5 finned), colours from dark to light.
import { FAR_WATERS, FAR_GOODS } from './farlife.js';
export const ODDS = [.62, .38, .3], KEYS = ['a', 'b', 'c', 'd'];
export const REGIONS = {
  home:   { lake: { name: 'The Meadow pond', isle: 'meadow', at: [7, 0], r: [3.3, 2.7], tint: ['#2a7a9a', '#3f9fb8', '#74cbd2', '#e6faf0'], bank: '#6f8a4a' },
    water: ['Puddle dace', 10, 0, '#4a7f8a #86bcc0 #eaf8ee'], water2: ['Button carp', 24, 2, '#8a5a34 #cf9450 #ffe6b0'], water3: ['Candle loach', 19, 1, '#7a3f2a #d8793c #ffe59a'], water4: ['Old Buttercup', 62, 5, '#b5862a #f4c84a #fff6c8'], crab: ['Meadow crab', '#6a7a35 #a3b554 #e8f0a8'],
    sky: ['Cloudfish', 18, 0, '#5a8fbf #8fc1df #d3f0f7'], sky2: ['Puff minnow', 9, 2, '#b98a9c #e6b9c4 #fff0ee'], sky3: ['Lantern fry', 11, 0, '#8a5a2e #e8a23a #ffe9a0'], sky4: ['Morning koi', 46, 5, '#c9502f #ff9a5c #fff3df'] },
  quarry: { lake: { name: 'The Quarry pool', at: [-7, 1], r: [3.2, 2.6], tint: ['#2c6d86', '#3a86a0', '#58a8bd', '#c3e8ec'], bank: '#7b8096' },
    sky: ['Gravel dace', 16, 0, '#5d6178 #9ba1b3 #dfe3ea'], sky2: ['Coal darter', 13, 1, '#1f2030 #43465c #8d93ad'], sky3: ['Ore glimmer', 20, 0, '#7a3a26 #c4633f #ffcf9a'], sky4: ['Copperback', 58, 5, '#7a2f22 #d2693c #ffc48f'],
    water: ['Pebble carp', 27, 0, '#4d5a5e #86989a #d2dcd8'], water2: ['Rust perch', 22, 5, '#7a4030 #b86a4a #efb48e'], water3: ['Blind cavefish', 15, 1, '#a58f9a #dcc8cf #fff6f6'], water4: ['Old Grindstone', 74, 2, '#454a5e #7b8096 #c3c8d2'], crab: ['Pebble crab', '#5d6178 #8d93a8 #cfd4de'] },
  dunes:  { lake: { name: 'The oasis', at: [8, 2], r: [3.4, 2.7], tint: ['#1f8a8f', '#35aaa6', '#62cbbd', '#d8f7e6'], bank: '#d9a963' },
    sky: ['Sand skimmer', 21, 1, '#a87b46 #dcb171 #fdeab9'], sky2: ['Heat ray', 30, 3, '#b5523d #ef8a55 #ffd9a0'], sky3: ['Mirage fin', 24, 4, '#5f8fae #a9d3df #f4ffff'], sky4: ['Sunscale', 66, 5, '#b9862a #f2c14e #fff6c4'],
    water: ['Oasis tetra', 8, 0, '#1b7f84 #45bfb3 #c9f7e4'], water2: ['Date bream', 25, 2, '#6b3b2a #a8643c #e3a970'], water3: ['Moon mudskipper', 17, 1, '#4c4a63 #8380a5 #cdcbe6'], water4: ['Glass pike', 82, 1, '#7ab8b4 #bfe8df #ffffff'], crab: ['Sand crab', '#b07a45 #e2b06a #ffe3ac'] },
  reef:   { lake: { name: 'The lagoon', at: [-3, 6], r: [3.8, 2.7], tint: ['#1c87a6', '#30abc2', '#66d3d8', '#e0fbf4'], bank: '#e8b7a0' },
    sky: ['Coral cloudlet', 14, 5, '#b8445e #f0798a #ffd3d0'], sky2: ['Foam herring', 19, 0, '#6fa3b0 #b7dde0 #ffffff'], sky3: ['Tide lantern', 23, 2, '#2b3f8c #5a7be0 #c4e6ff'], sky4: ['Pearl manta', 120, 3, '#8f86b8 #cdc3ea #fffaff'],
    water: ['Clown wisp', 10, 0, '#d2572f #ff9142 #fff6ea'], water2: ['Blue tang', 20, 2, '#1d4fa0 #3a86e0 #ffe066'], water3: ['Glow anemone eel', 60, 4, '#1c7a6a #3fd0a4 #d4ffe6'], water4: ['Lagoon emperor', 90, 5, '#5a2a86 #a85ad0 #ffd76e'], crab: ['Reef crab', '#b83a3a #ef6a52 #ffc0a0'] },
  marsh:  { lake: { name: 'The Marsh mere', at: [8, 1], r: [3.4, 2.8], tint: ['#2f5f56', '#41786a', '#649a80', '#cfe6b6'], bank: '#5b5a4c' },
    sky: ['Mist guppy', 9, 0, '#4f7f6a #8fbf9c #e4f6dc'], sky2: ['Reed drifter', 32, 1, '#5b6b2e #94a84c #dbe59a'], sky3: ['Will-o\u2019-fin', 18, 4, '#2f8f7c #6fe0bc #f0ffe8'], sky4: ['Fog sturgeon', 110, 1, '#56646b #93a5a8 #e0ebe6'],
    water: ['Mud loach', 16, 1, '#4b3628 #7d5b40 #c19b72'], water2: ['Frogmouth', 29, 2, '#3a6b32 #6fa548 #d2e58a'], water3: ['Bog lantern', 26, 5, '#26352f #56745a #f6e27a'], water4: ['Grandmother catfish', 128, 1, '#33303f #5f5b70 #aaa6ba'], crab: ['Mud crab', '#4b4030 #7f6f4c #c7b682'] },
  hollow: { sky: ['Dusk minnow', 12, 0, '#2a2744 #554f86 #a9a2dc'], sky2: ['Hollow eel', 55, 4, '#1c1830 #3f3768 #8b80c8'], sky3: ['Shade ray', 40, 3, '#141226 #332c52 #b48cff'], sky4: ['Lost lampfish', 70, 2, '#3a2a4a #7a5590 #ffd76e'] },
  peaks:  { lake: { name: 'The high tarn', at: [8, 1], r: [3.4, 2.6], tint: ['#2a6aa6', '#3f8bc6', '#74b8e2', '#ecfaff'], bank: '#9ba1b3' },
    sky: ['Gale sprat', 15, 0, '#5c7f9c #a4c6da #f3fbff'], sky2: ['Kite fish', 33, 3, '#b8423c #f07a5a #ffe08c'], sky3: ['Storm needle', 38, 1, '#2f3570 #5b66b8 #e2ecff'], sky4: ['Thunder marlin', 160, 5, '#1f3f7a #3f7fd0 #fff1a8'],
    water: ['Tarn char', 24, 0, '#3f5f4e #789f7c #ffb59a'], water2: ['Snowmelt trout', 31, 5, '#6f7f8e #b3c3cf #ffd6d8'], water3: ['Cloudmirror', 28, 2, '#7a94b8 #bcd4ee #ffffff'], water4: ['Summit salmon', 96, 0, '#8f2f44 #e0607a #ffe0dc'], crab: ['Cliff crab', '#3f5f80 #6f9cc4 #d3ebfa'] },
  garden: { lake: { name: 'The moon pond', at: [-10, 2], r: [3.5, 2.7], tint: ['#332f72', '#4a47a0', '#7a78d0', '#e4dcff'], bank: '#6f83a6' },
    sky: ['Petalfin', 12, 5, '#8a3f78 #d47ab8 #ffe0f2'], sky2: ['Velvet betta', 17, 4, '#4a1f5a #8f3fa0 #e8a8f0'], sky3: ['Star tetra', 8, 0, '#22265a #5058b0 #fff6b0'], sky4: ['Moon oarfish', 210, 4, '#6c78b0 #b4c4ee #ffffff'],
    water: ['Night goldfish', 14, 5, '#7a4a1e #d8953c #ffeeb0'], water2: ['Lily sleeper', 19, 2, '#2f6b4f #5fae7c #f6c4dc'], water3: ['Moth koi', 44, 5, '#5a5078 #a89cc8 #fff3d0'], water4: ['The Pale Queen', 105, 5, '#a89cc0 #e6dcf4 #ffffff'], crab: ['Moon crab', '#4a4488 #8480d0 #dcd6ff'] },
  frost:  { lake: { name: 'The ice lake', at: [8, 1], r: [3.4, 2.7], tint: ['#4d9ab8', '#74bcd0', '#a9dfe8', '#ffffff'], bank: '#cfe6ee' },
    sky: ['Snow smelt', 11, 0, '#8fa9bc #c9dde8 #ffffff'], sky2: ['Icicle gar', 42, 1, '#3f8fb0 #7cc8e0 #e8fcff'], sky3: ['Aurora fish', 26, 4, '#2f8f7a #6fe0a8 #e0b8ff'], sky4: ['Blizzard ray', 140, 3, '#5f8fb8 #aad4ee #ffffff'],
    water: ['Frost cod', 34, 0, '#4f6f80 #8fb0be #e4f4f6'], water2: ['Hailstone puffer', 16, 2, '#7a9ab0 #c4dcea #ffffff'], water3: ['Deepfreeze eel', 78, 4, '#1f4f80 #3f86c0 #b8f0ff'], water4: ['Winter whitefish', 100, 5, '#9ab4c4 #dcecf4 #ffffff'], crab: ['Snow crab', '#6f9ab4 #b8dcea #ffffff'] },
  ember:  { lake: { name: 'The hot spring', at: [-9, 0], r: [3.4, 2.7], tint: ['#1f7f78', '#38a596', '#7cd0b4', '#fff3d6'], bank: '#6a4a4e' },
    sky: ['Ash sardine', 13, 0, '#4a4048 #7f727c #cfc2c4'], sky2: ['Cinder bass', 28, 2, '#5a2020 #a83a2a #ff9a5c'], sky3: ['Spark tail', 21, 5, '#7a2f33 #f47b34 #fff0a8'], sky4: ['Phoenix fish', 88, 5, '#b02f1f #ff7a2a #fff0a8'],
    water: ['Spring dace', 15, 0, '#2f7f70 #5fbfa0 #f6ffe0'], water2: ['Boiled lobsterfish', 30, 1, '#8f2320 #dc4a34 #ffb08a'], water3: ['Obsidian tetra', 10, 3, '#15121c #3a3448 #ff8d63'], water4: ['Magma grouper', 115, 2, '#3a1a1e #7f2f28 #ffb347'], crab: ['Cinder crab', '#6a2420 #c8472c #ffb05c'] },
};
Object.assign(REGIONS, FAR_WATERS);
// Which region every other place counts as.
export const NEAR = { meadow: 'home', dusk: 'home', beacon: 'home', boots: 'home', reach: 'home', pit: 'quarry', yard: 'quarry', charm: 'quarry', dpit: 'dunes', basin: 'dunes', seeds: 'dunes', bar: 'reef', flats: 'reef', shoal: 'reef', ppit: 'peaks', crag: 'peaks', court: 'garden', fpit: 'frost', epit: 'ember', last: 'hollow' };
// What comes up instead of a fish: item, how many, how often. The reef keeps its pearls.
export const GOODS = {
  home: [['stick', 2, .14], ['fibre', 2, .13], ['seed', 2, .13]], quarry: [['stone', 3, .16], ['coal', 1, .12], ['stick', 2, .08]], dunes: [['sand', 3, .16], ['thread', 1, .1], ['seed', 2, .1]], reef: [['pearl', 1, .3], ['sand', 3, .15]],
  marsh: [['reed', 2, .16], ['clay', 2, .16]], hollow: [['coal', 2, .14], ['stick', 2, .14]], peaks: [['stone', 3, .16], ['coal', 2, .14]], garden: [['fibre', 3, .16], ['petal', 1, .1]], frost: [['coal', 2, .18], ['stone', 3, .12]], ember: [['coal', 2, .18], ['sand', 3, .12]],
};
Object.assign(GOODS, FAR_GOODS);
// All of it as one flat list. An id is the region, then c for clouds or l for lake, then a letter; crabs end in k.
export const FISHES = {}; export const CRABS = {}; export const LAKES = {};
for (const [r, late] of [...Object.keys(REGIONS).map(r => [r, false]), ['home', true]]) { const Q = REGIONS[r], wet = late || r !== 'home'; if (Q.lake && wet) LAKES[r] = Q.lake;
  for (const [w, c] of [...(late ? [] : [['sky', 'c']]), ...(wet ? [['water', 'l']] : [])]) KEYS.forEach((k, n) => { const f = Q[w + (n ? n + 1 : '')]; if (f) FISHES[r + c + k] = { name: f[0], size: f[1], body: f[2], tone: f[3].split(' '), region: r, lake: c === 'l', kind: n }; });
  if (Q.crab && wet) CRABS[r + 'k'] = { name: Q.crab[0], tone: Q.crab[1].split(' '), region: r }; }
export const PRIZE = { odds: .05, rod: .03, level: .01, pity: 14 }; // a prize is never more than this many catches away
// The fight with a prize fish. It rests and pulls by turns, shaking first (tell). Holding brings it in while it rests and strains the
// line while it pulls. The rhythm goes by the shape of the fish, so a shadow says what to expect; each entry is [rest, pull] in seconds.
export const FIGHT = { from: .25, reel: .2, held: .05, drift: .06, run: .03, tell: .35, strain: 1.3, rest: .06, ease: [.9, .5], slack: [1, .85, .7, .55], worn: 1.25, back: 4 };
export const RHYTHMS = [[[.95, .5]], [[2.1, 1.6]], [[1.4, .5], [.6, .5]], [[1.7, .95]], [[2.3, 1.1], [1.1, .6]], [[1.6, .7], [1.2, 1.35]]];
Object.values(FISHES).forEach((f, i) => { if (f.kind === 3) f.pace = 1 + (i * 7 % 9 - 4) * .04; }); // no two of a region quite alike
export const CRAB = { each: 2, back: 180, near: 1.9, pace: 1.7, rest: .35 }; // two to a lake, back after three minutes
// Better rods. Each takes the place of the last one, and costs prize fish.
export const RODS = [
  { name: 'Fishing rod' },
  { name: 'Tin rod', in: { tin: 4, thread: 4, prize: 1 }, needs: 'dunes', does: 'Fish bite a fifth sooner, prizes come more often, and the line holds a little longer.' },
  { name: 'Silver rod', in: { silver: 4, cord: 2, prize: 2 }, needs: 'bar', does: 'Fish bite two fifths sooner, you can cast farther, and the line holds longer.' },
  { name: 'Rime rod', in: { rime: 4, coil: 1, prize: 4 }, needs: 'fpit', does: 'Fish bite in half the time, prizes come often, and the line is hard to snap.' }];
export const BITES = [1, .8, .6, .5], CASTS = [5, 5, 7, 7];
