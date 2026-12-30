// All game data and balance numbers live here. No logic, no drawing.
export const W = 44, H = 116, VERSION = 2;

export const ITEMS = {
  wood:   { name: 'Log' },
  plank:  { name: 'Planks' },
  stick:  { name: 'Sticks' },
  sapling:{ name: 'Sapling' },
  stone:  { name: 'Stone' },
  fibre:  { name: 'Fibre' },
  turf:   { name: 'Grass block' },
  coal:   { name: 'Coal' },
  ore:    { name: 'Copper ore' },
  copper: { name: 'Copper bar' },
  sand:   { name: 'Sand' },
  glass:  { name: 'Glass' },
  thread: { name: 'Cactus thread' },
  seed:   { name: 'Wheat seeds' },
  wheat:  { name: 'Wheat' },
  bread:  { name: 'Bread' },
  melonseed: { name: 'Melon seeds' },
  melon:  { name: 'Melon slice' },
  ember:  { name: 'Ember fruit' },
  fish:   { name: 'Cloudfish' },
  cooked: { name: 'Grilled cloudfish' },
  pearl:  { name: 'Moon pearl' },
  spark:  { name: 'Spark' },
  hoe:    { name: 'Hoe' },
  rod:    { name: 'Fishing rod' },
  // Parts: only ever made by hand, never by a machine.
  gear:    { name: 'Gear' },
  bracket: { name: 'Bracket' },
  pane:    { name: 'Lens pane' },
  cord:    { name: 'Cord' },
  // Things you set down whole.
  lava:    { name: 'Bucket of lava' },
  ice:     { name: 'Block of ice' },
  bench:   { name: 'Workbench' },
  furnace: { name: 'Furnace' },
  picker:  { name: 'Clockwork picker' },
  jar:     { name: 'Rain jar' },
  kite:    { name: 'Kite post' },
  post:    { name: 'Rope line post' },
  dock:    { name: 'Ferry dock' },
  gate:    { name: 'Lantern gate' },
};

// Things you gather. tool = lowest tool level that can harvest it.
// xp = [skill, points, the level this stops teaching at]
export const NODES = {
  tree:   { name: 'Tree',        hp: 5,  drop: 'wood',   n: 4, regrow: 24, tool: 0, fx: 'wood',  xp: ['mining', 1, 1] },
  cobble: { name: 'Fresh stone', hp: 3,  drop: 'stone',  n: 1, regrow: 1,  tool: 1, fx: 'stone', xp: ['mining', 1, 2] },
  tuft:   { name: 'Tall grass',  hp: 1,  drop: 'seed',   n: 1, regrow: 20, tool: 0, fx: 'leaf',  xp: ['farming', 1, 1], extra: 'fibre' },
  bush:   { name: 'Bush',        hp: 2,  drop: 'fibre',  n: 2, regrow: 16, tool: 0, fx: 'leaf',  xp: ['farming', 1, 1] },
  rock:   { name: 'Rock',        hp: 6,  drop: 'stone',  n: 3, regrow: 26, tool: 1, fx: 'stone', xp: ['mining', 2, 2] },
  coal:   { name: 'Coal seam',   hp: 8,  drop: 'coal',   n: 2, regrow: 28, tool: 2, fx: 'stone', xp: ['mining', 4, 3], vein: true },
  ore:    { name: 'Copper vein', hp: 10, drop: 'ore',    n: 2, regrow: 30, tool: 2, fx: 'stone', xp: ['mining', 6, 3], vein: true },
  dune:   { name: 'Sand mound',  hp: 5,  drop: 'sand',   n: 3, regrow: 24, tool: 0, fx: 'sand',  xp: ['mining', 1, 2] },
  cactus: { name: 'Cactus',      hp: 8,  drop: 'thread', n: 2, regrow: 32, tool: 2, fx: 'leaf',  xp: ['farming', 2, 2] },
  coral:  { name: 'Coral',       hp: 6,  drop: 'sand',   n: 2, regrow: 30, tool: 1, fx: 'stone', xp: ['mining', 2, 2] },
};

// Land you can place. Planks must stay within PLANK_REACH of solid ground.
export const PLANK_REACH = 4;
export const TILES = {
  plank: { name: 'Planks',       cost: { plank: 1 }, solid: false, blurb: 'Sags more than 4 tiles from solid ground.' },
  turf:  { name: 'Grass block',  cost: { turf: 1 },  solid: true, grows: [['tuft', .6], ['bush', .4]], blurb: 'Bushes grow on it, and so do saplings.' },
  rock:  { name: 'Stone',        cost: { stone: 1 }, solid: true, blurb: 'One stone, one tile.' },
  sand:  { name: 'Sand',         cost: { sand: 1 },  solid: true, grows: [['dune', .6], ['cactus', .4]], blurb: 'Sand mounds and cacti grow on it.' },
  reef:  { name: 'Reef',         cost: {}, solid: true, wild: true },
  gloom: { name: 'Gloom',        cost: {}, solid: true, wild: true },
};
// What each item in the hotbar becomes when you place it.
export const PLACE = { stone: ['tile', 'rock'], plank: ['tile', 'plank'], turf: ['tile', 'turf'], sand: ['tile', 'sand'], sapling: ['plant', 'sapling'], hoe: ['till', 'bed'], seed: ['sow', 'wheat'], melonseed: ['sow', 'melon'], rod: ['cast', 'rod'], bread: ['eat', 'bread'], cooked: ['eat', 'cooked'], melon: ['eat', 'melon'], ember: ['eat', 'ember'], lava: ['machine', 'lava'], ice: ['machine', 'ice'], bench: ['machine', 'bench'], furnace: ['machine', 'furnace'], picker: ['machine', 'picker'], jar: ['machine', 'jar'], kite: ['machine', 'kite'], post: ['machine', 'post'], dock: ['machine', 'dock'], gate: ['machine', 'gate'] };
// Uses that are not simply setting something down.
export const USES = {
  bed:   { cost: {}, blurb: 'Tap grass to turn it into a garden bed. Hold an empty bed to undo it.' },
  wheat: { cost: { seed: 1 }, blurb: 'Tap a garden bed to sow it.' },
  melon: { cost: { melonseed: 1 }, blurb: 'Tap a garden bed to sow it.' },
  rod:   { cost: {}, blurb: 'Tap the clouds near the edge. When the float dips, tap again!' },
};
// Crops grow in garden beds. Water within WET tiles, or they grow at DRY speed. They never die.
export const CROPS = {
  wheat: { name: 'Wheat',  secs: 90,  seed: 'seed',      out: { wheat: 2 }, xp: [4, 3] },
  melon: { name: 'Melon',  secs: 150, seed: 'melonseed', out: { melon: 3 }, xp: [8, 3] },
  ember: { name: 'Emberbloom', secs: 90, seed: null,     out: { ember: 1 }, xp: [12, 3] },
};
export const WET = 4, DRY = .35, WATERED = 25, CROSS = .4;
// Eating heals, and being well fed makes Wick swing faster for a while.
export const FOOD = { melon: { heal: 1, fed: 40 }, bread: { heal: 2, fed: 120 }, cooked: { heal: 3, fed: 120 }, ember: { heal: 5, fed: 300 } };
export const SPROUT = 45; // seconds before new ground starts growing

export const MACHINES = {
  lava:    { cost: { lava: 1 }, blurb: 'Water beside it, with one empty tile between, makes stone.' },
  ice:     { cost: { ice: 1 }, blurb: 'Melts into a spring. Leave one empty tile between it and the lava.' },
  bench:   { cost: { bench: 1 }, blurb: 'Opens the bigger recipes.' },
  furnace: { cost: { furnace: 1 }, blurb: 'Burns logs into coal, and smelts copper and glass.' },
  picker:  { cost: { picker: 1 }, range: 2.6, cap: 30, dmg: 3, every: 1.1, blurb: 'Gathers everything within 2 tiles. Walk by to empty it.' },
  jar:     { cost: { jar: 1 }, range: 3.2, blurb: 'Everything within 3 tiles regrows three times faster.' },
  kite:    { cost: { kite: 1 }, range: 5.5, every: 2.5, blurb: 'Empties machines within 5 tiles and keeps furnaces loaded.' },
  // Fast travel. Each kind reaches others of its kind; you still bridge to an island once yourself.
  post:    { cost: { post: 1 }, travel: { range: 26, speed: 11 }, blurb: 'Ride the rope to another post within 26 tiles.' },
  dock:    { cost: { dock: 1 }, travel: { range: 999, speed: 22 }, blurb: 'A little ferry flies to any other dock.' },
  gate:    { cost: { gate: 1 }, travel: { range: 999, speed: 0 }, blurb: 'Step through to any other gate, at once.' },
};
for (const k in MACHINES) MACHINES[k].name = ITEMS[k].name;
MACHINES.lava.name = 'Lava'; MACHINES.ice.name = 'Ice';

// Everything you craft. hand = no workbench needed.
// Materials become a part, a part goes into a machine or repair: never deeper than that.
export const CRAFT = {
  plank:   { in: { wood: 1 }, n: 4, hand: true },
  stick:   { in: { plank: 2 }, n: 4, hand: true },
  bench:   { in: { plank: 4 }, n: 1, hand: true },
  turf:    { in: { fibre: 2, stone: 1 }, n: 1, hand: true, needsTool: 1, show: 'fibre' },
  furnace: { in: { stone: 8 }, n: 1, needsTool: 1 },
  hoe:     { in: { plank: 2, stick: 2 }, n: 1, needsTool: 1, once: true },
  rod:     { in: { stick: 3, fibre: 2 }, n: 1, needsTool: 1, once: true },
  bread:   { in: { wheat: 3 }, n: 1, show: 'wheat' },
  gear:    { in: { copper: 2 }, n: 1, needs: 'quarry' },
  bracket: { in: { copper: 1, plank: 4 }, n: 1, needs: 'quarry' },
  picker:  { in: { gear: 1, plank: 4, stone: 4 }, n: 1, needs: 'quarry' },
  pane:    { in: { glass: 3, coal: 1 }, n: 1, needs: 'dunes' },
  cord:    { in: { thread: 3 }, n: 1, needs: 'dunes' },
  jar:     { in: { pane: 1, cord: 1, copper: 1 }, n: 1, needs: 'dunes' },
  kite:    { in: { cord: 1, bracket: 1, stick: 4 }, n: 1, needs: 'dunes' },
  post:    { in: { cord: 2, bracket: 1 }, n: 1, needs: 'dunes' },
  dock:    { in: { pearl: 1, cord: 1, plank: 8 }, n: 1, needs: 'reef' },
  gate:    { in: { spark: 3, pane: 1, copper: 2 }, n: 1, needs: 'hollow' },
};
// Everything machines can gather while the game is closed, for the whole world.
export const AWAY_TOTAL = 30;

export const MELT = 3; // seconds for ice to become a spring
export const REACH = 2.7; // how far you can mine
export const PLANT = { name: 'Sapling', cost: { sapling: 1 }, blurb: 'Grows into a tree on grass.' };
export const AUTO_REPLANT = 3; // after planting this many by hand, Wick replants without being told

export const RECIPES = {
  coal:   { name: 'Coal', in: { wood: 2 }, out: 'coal', secs: 4 },
  cooked: { name: 'Fish', in: { fish: 1, wood: 1 }, out: 'cooked', secs: 5, show: 'fish' },
  copper: { name: 'Copper bar', in: { ore: 2, coal: 1 }, out: 'copper', secs: 4 },
  glass:  { name: 'Glass',      in: { sand: 2, coal: 1 }, out: 'glass', secs: 4, needs: 'dunes' },
};

export const TOOLS = [
  { name: 'Bare hands',   dmg: 1, cost: {}, blurb: '' },
  { name: 'Wooden pickaxe', uses: 60, fix: 'plank', dmg: 1, cost: { plank: 3, stick: 2 }, blurb: 'Now you can break stone.' },
  { name: 'Stone tools', uses: 130, fix: 'stone', dmg: 2, cost: { stone: 3, stick: 2 }, blurb: 'Twice as strong. Breaks coal, copper veins and cacti.' },
  { name: 'Copper tools', uses: 200, fix: 'copper', dmg: 3, cost: { copper: 3, stick: 2 }, sweep: true, blurb: 'Every swing also hits the blocks next to it.' },
  { name: 'Glass-edge tools', uses: 250, fix: 'glass', dmg: 6, cost: { pane: 2, cord: 1, copper: 4 }, sweep: true, needs: 'dunes', blurb: 'Most things break in one or two sweeps.' },
];

export const SWORDS = [
  { name: 'Bare hands', dmg: 1, cost: {} },
  { name: 'Wooden sword', uses: 30, fix: 'plank', dmg: 2, cost: { plank: 2, stick: 1 }, blurb: 'Better than mittens.' },
  { name: 'Stone sword', uses: 65, fix: 'stone', dmg: 3, cost: { stone: 2, stick: 1 }, blurb: 'Bites harder.' },
  { name: 'Copper sword', uses: 100, fix: 'copper', dmg: 5, cost: { copper: 2, stick: 1 }, blurb: 'The snuffs hate a shiny edge.' },
];
// uses = blocks broken or hits landed before a tool is worn out. Better material, longer life.
// Worn out never means gone: it works at half speed without its special ability until you mend it with one 'fix'.
export const GEAR = { hoe: { name: 'Hoe', uses: 60, fix: 'plank' }, rod: { name: 'Fishing rod', uses: 60, fix: 'plank' } };
export const SWORD_STAGE = 1; // swords appear after this many repairs

// Skills grow by doing the thing by hand. Every level is a new ability, never a percentage.
export const LEVELS = [25, 100, 300];
export const FIRST = 10; // bonus the first time you gather something new
export const SKILLS = {
  mining:  { name: 'Mining',  how: 'Break stone, coal and copper.', gets: [['Keep going', 'When a block breaks, Wick starts on the next one like it.'], ['Whole vein', 'Breaking coal or copper takes its neighbours too.'], ['Rich stone', 'Your generator sometimes makes coal or copper.']] },
  farming: { name: 'Farming', how: 'Cut tall grass for seeds, make a hoe, then sow and harvest.', gets: [['Green mitten', 'Harvesting replants the bed by itself.'], ['Watering can', 'Tap a growing crop to water it and the beds around it.'], ['Cross-breeding', 'Two different crops side by side can become an emberbloom.']] },
  fishing: { name: 'Fishing', how: 'Make a rod and cast into the clouds from any edge.', gets: [['Second nibble', 'Miss a bite and the fish comes back.'], ['Crate hook', 'Cast at a drifting balloon to reel it in.'], ['Twin hooks', 'Every catch brings two.']] },
  combat:  { name: 'Combat',  how: 'Fight the snuffs in the Hollow.', gets: [['Wide swing', 'Each swing hits every snuff around you.'], ['Dash', 'Flick the screen to dash. Nothing can touch you mid-dash.'], ['Flare', 'Every fifth hit bursts into light and stuns them.']] },
};
export const FISH = { xp: 5, wait: [2.5, 6], bite: 1.3, pity: 4,
  sky: [['fish', 1, .6], ['stick', 2, .14], ['fibre', 2, .13], ['seed', 2, .13]], reef: [['fish', 1, .55], ['pearl', 1, .3], ['sand', 3, .15]] };
export const HEARTS = 5;
export const FOES = {
  snuff: { name: 'Snuff', hp: 6, speed: 1.9, dmg: 1, wind: .7, rest: 1.1, spark: 1, xp: 6 },
  elder: { name: 'Elder snuff', hp: 24, speed: 1.35, dmg: 2, wind: .95, rest: 1.5, spark: 3, xp: 18 },
};
export const PACK = 5; // snuffs in the Hollow at once

// The beacon. Its light is the edge of the buildable world.
export const LIGHT = [21, 47, 78, 200];
export const REPAIRS = [
  { name: 'The copper frame', cost: { gear: 4, bracket: 4, stone: 15 }, blurb: 'Sets the beacon upright, so its light reaches the Dunes.' },
  { name: 'The glass lens',   cost: { pane: 4, cord: 3, gear: 2 }, blurb: 'Lets the light through, all the way to the Hollow.' },
  { name: 'The heart flame',  cost: { spark: 8, pearl: 2, gear: 2 }, blurb: 'Relights the beacon for good.' },
];

// The opening follows classic skyblock: an L of grass, one tree, one chest.
export const SPAWN = { x: 20.5, y: 59.6 };
export const HOME = { tree: [20, 56], chest: [24, 59], big: 6, saplings: 2, wild: [[19, 60], [22, 58], [19, 55], [24, 58]] };
export const BEACON = { x: 22, y: 50 };
export const ISLANDS = {
  home:   { name: 'Home',       cx: 21, cy: 58, rects: [[19, 55, 3, 6], [22, 58, 3, 3]], kind: 'turf', nodes: {} },
  beacon: { name: 'The beacon', cx: 22, cy: 50, rects: [[21, 49, 3, 3]], kind: 'rock', nodes: {} },
  quarry: { name: 'The Quarry', cx: 28, cy: 35, rx: 5.6, ry: 4.4, kind: 'rock', nodes: { ore: 6, coal: 5, rock: 4 } },
  dunes:  { name: 'The Dunes',  cx: 15, cy: 14, rx: 6.4, ry: 5.0, kind: 'sand', nodes: { dune: 8, cactus: 6 } },
  // Later islands are grown separately, so adding one never moves the older ones.
  reef:   { name: 'The Reef',   cx: 15, cy: 79, rx: 5.6, ry: 3.9, kind: 'reef', nodes: { coral: 4 }, late: true },
  hollow: { name: 'The Hollow', cx: 25, cy: 105, rx: 8.2, ry: 6.0, kind: 'gloom', nodes: {}, late: true },
};
// Chests that hold supplies rather than a lasting gift.
export const CHESTS = [{ id: 'start', cx: 24, cy: 59, give: { lava: 1, ice: 1 }, name: 'The old chest', blurb: 'A bucket of lava and a block of ice.' }, { id: 'oasis', cx: 16, cy: 13, give: { melonseed: 3 }, name: 'The sand chest', blurb: 'Melon seeds, for your garden.' }];
// Off-route islets. Each chest holds one lasting gift.
export const ISLETS = [
  { id: 'boots', cx: 10, cy: 45, kind: 'turf', gift: 'Cloud boots',   blurb: 'You walk a third faster.' },
  { id: 'reach', cx: 37, cy: 44, kind: 'turf', gift: 'Long gloves',   blurb: 'You gather from farther away.' },
  { id: 'charm', cx: 35, cy: 23, kind: 'rock', gift: 'Lucky charm',   blurb: 'Everything you gather gives one extra.' },
  { id: 'seeds', cx: 8,  cy: 28, kind: 'turf', gift: 'Seed pouch',    blurb: 'Everything regrows twice as fast.' },
];

// Wick never speaks.
export const HERO = 'Wick';
