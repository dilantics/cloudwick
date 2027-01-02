import * as Jv from './vaultart.js'; export { CELLS } from './vaultart.js';
import * as Rn from './runeart.js';
import * as Tr from './trashart.js';
import * as We from './wellspring.js'; import * as Wo from './wonders.js'; export { WONDERS, COLORS } from './wonders.js';
// All game data and balance numbers live here. No logic, no drawing.
import * as Ke from './kettle.js';
import * as Ml from './meals.js'; import { FILLS } from './hunger.js';
import * as E from './watts.js'; import { ECHOES } from './echoes.js'; export * from './echoes.js'; export { POWER, POWER_ON } from './watts.js';
import * as A from './autos.js';
import * as Re from './reach.js'; export { REACHES, VINES, ANY, span, vineOf } from './reach.js';
import { settle as settleLife } from './farlife.js';
import { slow } from './growth.js'; import * as T from './feasts.js'; export { FEASTS, TUCKS, HARDER, HEARTY, SIPS, feastHint } from './feasts.js';
import * as Po from './potions.js'; export { POTIONS } from './potions.js'; import * as Fu from './fuels.js'; export { FUELS } from './fuels.js'; import * as L from './larder.js'; export { BAIT, RICH } from './larder.js';
import * as F from './wilds.js'; export { FINDS, WILD, WILD_REGIONS, EARTH, STRIDE, SIGHT, THIRD, STROLL } from './wilds.js';
import * as X from './far.js'; import { NEAR as WATERS } from './waters.js'; export { WON, GREEN, CREEP, STEPS, FAR, FOUND_SAY, RAISED, X_SAY, X_TASKS, BORROWS } from './far.js';
import { SKILLS as ALL_SKILLS } from './skills.js'; ALL_SKILLS.exploring = F.EXPLORING;
import * as C from './cans.js'; export { CANS, CAN_IDS, CAN_GIFT } from './cans.js';
import { GULP_SCARF } from './requests.js';
import { FISHES, CRABS, LAKES, RODS, REGIONS, GOODS } from './waters.js';
import { STARTERS } from './starters.js';
export * from './waters.js'; import { POOL, POND_FISH } from './ponds.js'; export * from './ponds.js';
import { GLASSES } from './spells.js';
export * from './spells.js';
import { KIN, KIN_ON } from './kin.js';
// The sky was 140 tiles wide until saves of rev 8 (see widen in save.js). Everything keeps its place; the new sky is all to the east.
export const W = 480, OLD_W = 140, H = 354, VERSION = 2;

export const ITEMS = { ...Po.O_ITEMS, ...A.A_ITEMS,
  wood:   { name: 'Log' },
  plank:  { name: 'Planks' },
  bridge: { name: 'Wooden bridge' },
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
  thread: { name: 'Thread' },
  seed:   { name: 'Wheat seeds' },
  wheat:  { name: 'Wheat' },
  bread:  { name: 'Bread' },
  path: { name: 'Pebble path' }, table: { name: 'Table' }, chair: { name: 'Chair' }, bookcase: { name: 'Bookcase' }, potplant: { name: 'Potted sapling' }, clock: { name: 'Wall clock' }, tank: { name: 'Fish tank' }, hedge: { name: 'Hedge' }, campfire: { name: 'Campfire' }, pinwheel: { name: 'Pinwheel' }, scarecrow: { name: 'Scarecrow' }, birdbath: { name: 'Birdbath' }, bustforeman: { name: 'Foreman trophy' }, bustswallower: { name: 'Swallower trophy' }, busttidecap: { name: 'Tidecap trophy' }, bustsnuffer: { name: 'Snuffer trophy' }, bustlongdark: { name: 'Long Dark trophy' },
  fallen: { name: 'Fallen star' }, starlamp: { name: 'Star lantern' }, cot: { name: 'Bed' }, nest: { name: 'Nest' }, nappip: { name: 'Sleeping chick' }, napflutter: { name: 'Sleeping moth' }, napbutton: { name: 'Sleeping kid' }, trough: { name: 'Feeding trough' }, kettle: { name: 'Kettle' }, lunch: { name: 'Packed meal' }, egg: { name: 'Egg' }, wool: { name: 'Wool' }, milk: { name: 'Milk' }, cake: { name: 'Cloudberry cake' }, rug: { name: 'Wool rug' }, board: { name: 'Wood floor' }, brick: { name: 'Stone brick floor' }, claytile: { name: 'Clay tile floor' }, woodwall: { name: 'Wood wall' }, wall: { name: 'Stone wall' }, window: { name: 'Window' }, door: { name: 'Door' },
  melonseed: { name: 'Melon seeds' },
  melon:  { name: 'Melon slice' },
  ember:  { name: 'Ember fruit' },
  fish:   { name: 'Fish' }, prize: { name: 'Prize fish' }, crab: { name: 'Crab' }, net: { name: 'Crab net' }, mount: { name: 'Prize fish on a board' },
  cooked: { name: 'Grilled fish' },
  pearl:  { name: 'Moon pearl' },
  spark:  { name: 'Spark' },
  dust:   { name: 'Shade dust' },
  core:   { name: 'Shade core' },
  amber:  { name: 'Amber' },
  coat:   { name: 'Thick coat' },
  pin:    { name: 'Beacon pin' },
  eye:    { name: 'Clear eye' },
  bell:   { name: 'Tide bell' },
  clay:   { name: 'Clay' },
  reed:   { name: 'Reeds' },
  bronze: { name: 'Bronze bar' },
  steel:  { name: 'Steel bar' },
  oil:    { name: 'Fish oil' },
  shell:  { name: 'Shell plate' },
  cloth:  { name: 'Sailcloth' },
  coil:   { name: 'Storm coil' }, brazier: { name: 'Brazier' },
  sail:   { name: 'Sail' },
  pot:    { name: 'Foundry' },
  crate:  { name: 'Storage chest' },
  ...F.F_ITEMS,
  sunroot: { name: 'Sunroot' }, saltleaf: { name: 'Saltleaf' }, windbean: { name: 'Windbean' }, frostberry: { name: 'Frostberry' },
  soup: { name: 'Sunroot soup' }, salad: { name: 'Saltleaf salad' }, bake: { name: 'Windbean bake' }, pie: { name: 'Frostberry pie' },
  feather: { name: 'Gale feather' },
  petal:  { name: 'Night petal' },
  nheart: { name: 'Night heart' }, singstone: { name: 'Singing stone' }, huntclaw: { name: 'Frozen claw' },
  skysteel: { name: 'Skysteel bar' },
  moonsilver: { name: 'Moonsilver bar' },
  mirror: { name: 'Night mirror' },
  frostcore: { name: 'Frost core' },
  embercore: { name: 'Ember core' },
  dawnmetal: { name: 'Dawnmetal bar' },
  firstlight: { name: 'First light' },
  dawnkey: { name: 'Dawn key' },
  shard: { name: 'Geode shard' },
  mstone: { name: 'Stone mark' },
  msand: { name: 'Glass mark' },
  mtide: { name: 'Tide mark' },
  mstorm: { name: 'Storm mark' },
  mfrost: { name: 'Frost mark' },
  mfire: { name: 'Fire mark' },
  homespark: { name: 'Magic mirror' },
  petallamp: { name: 'Petal lamp' },
  stormjar: { name: 'Storm jar' },
  dynamo: { name: 'Copper dynamo' }, pipe: { name: 'Pipe' }, toolkit: { name: 'Toolkit' }, dolly: { name: 'Dolly' },
  rail: { name: 'Rail' }, erail: { name: 'Electric rail' }, motor: { name: 'Copper rail motor' },
  hoe:    { name: 'Hoe' },
  rod:    { name: 'Fishing rod' },
  // Parts: only ever made by hand, never by a machine.
  gear:    { name: 'Gear' },
  bracket: { name: 'Bracket' },
  pane:    { name: 'Lens pane' },
  cord:    { name: 'Cord' },
  fence: { name: 'Fence' },
  flowers: { name: 'Flower pot' },
  seat: { name: 'Garden seat' },
  banner: { name: 'Banner' },
  stonelamp: { name: 'Stone lantern' },
  lighttower: { name: 'Light tower' },
  // Things you set down whole.
  lava:    { name: 'Bucket of lava' }, bucket: { name: 'Iron bucket' }, waterbucket: { name: 'Bucket of water' },
  ice:     { name: 'Block of ice' },
  bench:   { name: 'Workbench' },
  furnace: { name: 'Furnace' },
  picker:  { name: 'Clockwork picker' },
  jar:     { name: 'Rain jar' },
  kite:    { name: 'Kite post' },
  lamp:    { name: 'Standing lamp' },
  post:    { name: 'Rope line post' },
  dock:    { name: 'Ferry dock' },
  gate:    { name: 'Lantern gate' },
};

// Every metal that comes from an ore. Adding a line here makes its ore block, ore item, bar,
// furnace recipe and icons. tool = the pickaxe tier that breaks it, tone = dark to light.
export const METALS = {
  copper: { name: 'Copper', ore: 'ore', tool: 2, tone: ['#8c4035', '#c4633f', '#e68e55', '#f8bd84'], old: true },
  iron:   { name: 'Iron', ore: 'ironore', tool: 3, hp: 14, secs: 5, xp: 8, tone: ['#5a4448', '#8f6a60', '#c4957c', '#eccbb0'], needs: 'pit' },
  tin:    { name: 'Tin', ore: 'tinore', tool: 4, back: 28, hp: 18, secs: 5, xp: 10, tone: ['#4c7c86', '#74a9ad', '#a9d6d0', '#e2f7ee'], needs: 'dunes' },
  silver: { name: 'Silver', ore: 'silverore', tool: 5, hp: 24, secs: 6, xp: 12, tone: ['#6f7690', '#a3adc2', '#d5dde8', '#ffffff'], needs: 'bar' },
  stormite: { name: 'Stormite', ore: 'stormore', tool: 6, hp: 32, secs: 5, xp: 14, tone: ['#3a3f78', '#5b66b8', '#8fa0ee', '#e2ecff'], needs: 'ppit' },
  rime: { name: 'Rime', ore: 'rimeore', tool: 7, hp: 42, secs: 5, xp: 16, tone: ['#3f86a0', '#74bcd0', '#b4e8ee', '#f4ffff'], needs: 'fpit' },
  emberite: { name: 'Emberite', ore: 'emberore', tool: 8, hp: 56, secs: 5, xp: 18, tone: ['#7a2430', '#c4423a', '#f47c4c', '#ffd08a'], needs: 'ember' },
};
for (const k in METALS) if (!METALS[k].old) { ITEMS[METALS[k].ore] = { name: METALS[k].name + ' ore' }; ITEMS[k] = { name: METALS[k].name + ' bar' }; }

// Beating a boss frees the ore of its part of the sky: from then on it comes back FREE times as fast.
// With the Seed pouch and a rain jar on top, nothing goes past QUICKEST times its usual speed.
export const FREE = 2, QUICKEST = 10, FREED = {
  foreman: { ores: ['ironore'], what: 'iron veins', says: 'iron veins grow back twice as fast' }, swallower: { ores: ['tinore'], what: 'tin veins', says: 'tin veins grow back twice as fast' },
  tidecap: { ores: ['silverore'], what: 'silver veins', says: 'silver veins grow back twice as fast' }, topplestone: { ores: ['stormore'], what: 'stormite veins', says: 'stormite veins grow back twice as fast' }, snuffer: { ores: ['nightbud'], what: 'nightbuds', says: 'nightbuds grow back twice as fast' },
  hushfang: { ores: ['rimeore'], what: 'rime veins', says: 'rime veins grow back twice as fast' }, longdark: { ores: ['emberore'], what: 'emberite veins', says: 'emberite veins grow back twice as fast' }, greenkeeper: { ores: ['leafore'], what: 'gold roots', says: 'gold roots come up twice as fast' },
  keelback: { ores: ['pearlore'], what: 'wrecks', says: 'wrecks rise twice as fast' }, stormcrown: { ores: ['thunderore'], what: 'thunder stones', says: 'thunder stones grow back twice as fast' },
  twinswan: { ores: ['twinore'], what: 'crystals', says: 'broken pairs of twin crystals grow back twice as fast' }, darksun: { ores: ['sunore'], what: 'sun cinders', says: 'sun cinders grow back twice as fast' } };
const FREER = {}; for (const b in FREED) for (const o of FREED[b].ores) FREER[o] = b;
// Worlds that beat the Snuffer before Topplestone was here keep their quick stormite.
export const freed = (s, kind) => (s.beaten[FREER[kind]] || kind === 'stormore' && s.stage > 3 || kind === 'rimeore' && s.beaten.longdark ? FREE : 1);

// Things you gather. tool = lowest tool level that can harvest it.
// xp = [skill, points, the level this stops teaching at]
export const NODES = {
  geode:  { name: 'Geode',       hp: 24, drop: 'shard',  n: 1, regrow: 40, tool: 5, fx: 'stone', xp: ['mining', 14, 5], vein: true },
  tree:   { name: 'Tree',        hp: 5,  drop: 'wood',   n: 4, regrow: 24, tool: 0, fx: 'wood',  xp: ['mining', 1, 1] },
  cobble: { name: 'Fresh stone', hp: 3,  drop: 'stone',  n: 1, regrow: 1,  tool: 1, fx: 'stone', xp: ['mining', 1, 2] },
  tuft:   { name: 'Tall grass',  hp: 1,  drop: 'seed',   n: 1, regrow: 20, tool: 0, fx: 'leaf',  xp: ['farming', 1, 1], extra: 'fibre' },
  bush:   { name: 'Bush',        hp: 2,  drop: 'fibre',  n: 2, regrow: 16, tool: 0, fx: 'leaf',  xp: ['farming', 1, 1] },
  rock:   { name: 'Rock',        hp: 6,  drop: 'stone',  n: 3, regrow: 26, tool: 1, fx: 'stone', xp: ['mining', 2, 2] },
  coal:   { name: 'Coal seam',   hp: 8,  drop: 'coal',   n: 2, regrow: 28, tool: 2, fx: 'stone', xp: ['mining', 4, 3], vein: true },
  ore:    { name: 'Copper vein', hp: 10, drop: 'ore',    n: 2, regrow: 40, tool: 2, fx: 'stone', xp: ['mining', 6, 3], vein: true },
  dune:   { name: 'Sand mound',  hp: 5,  drop: 'sand',   n: 3, regrow: 24, tool: 0, fx: 'sand',  xp: ['mining', 1, 2] },
  cactus: { name: 'Cactus',      hp: 8,  drop: 'thread', n: 2, regrow: 32, tool: 2, fx: 'leaf',  xp: ['farming', 2, 2] },
  clay:   { name: 'Clay bank',   hp: 8,  drop: 'clay',   n: 3, regrow: 26, tool: 1, fx: 'sand',  xp: ['mining', 3, 3] },
  reed:   { name: 'Reeds',       hp: 2,  drop: 'reed',   n: 2, regrow: 22, tool: 0, fx: 'leaf',  xp: ['farming', 2, 2] },
  nightbud: { name: 'Nightbud', hp: 4, drop: 'petal',  n: 2, regrow: 26, tool: 0, fx: 'leaf',  xp: ['farming', 6, 5] },
  wreck:  { name: 'Sunken wreck', hp: 12, drop: 'cloth', n: 1, regrow: 40, tool: 1, fx: 'wood',  xp: ['mining', 6, 3] },
  coral:  { name: 'Coral',       hp: 6,  drop: 'sand',   n: 2, regrow: 30, tool: 1, fx: 'stone', xp: ['mining', 2, 2] },
};

for (const k in METALS) if (!METALS[k].old) NODES[METALS[k].ore] = { name: METALS[k].name + ' vein', hp: METALS[k].hp, drop: METALS[k].ore, n: 2, regrow: METALS[k].back || 34, tool: METALS[k].tool, fx: 'stone', xp: ['mining', METALS[k].xp, METALS[k].tool > 4 ? 5 : 3], vein: true, metal: k };

// Land you can place. Planks must stay within PLANK_REACH of solid ground.
export const PLANK_REACH = 4;
export const TILES = {
  plank: { name: 'Planks',       cost: { plank: 1 }, solid: false, blurb: 'Reaches 4 tiles from solid ground.' },
  bridge: { name: 'Wooden bridge', cost: { bridge: 1 }, solid: false, blurb: 'Goes over lakes and pools. You can still fish there.' },
  turf:  { name: 'Grass block',  cost: { turf: 1 },  solid: true, grows: [['tuft', .6], ['bush', .4]], blurb: 'Bushes and saplings grow on it.' },
  rock:  { name: 'Stone',        cost: { stone: 1 }, solid: true, blurb: 'One stone, one tile.' },
  sand:  { name: 'Sand',         cost: { sand: 1 },  solid: true, grows: [['dune', .6], ['cactus', .4]], blurb: 'Sand mounds and cacti grow on it.' },
  reef:  { name: 'Reef',         cost: {}, solid: true, wild: true },
  marsh: { name: 'Marsh',        cost: {}, solid: true, wild: true },
  frost: { name: 'Frost',        cost: {}, solid: true, wild: true },
  ash:   { name: 'Ash',          cost: {}, solid: true, wild: true },
  peak:  { name: 'Peak',         cost: {}, solid: true, wild: true },
  gloom: { name: 'Gloom',        cost: {}, solid: true, wild: true },
};
// Floors lie on top of land you already have (s.floors), and things can stand on them. Placing the same one again picks it up.
export const COVERS = { path: { name: 'Pebble path' }, board: { name: 'Wood floor' }, brick: { name: 'Stone brick floor' }, claytile: { name: 'Clay tile floor' }, rug: { name: 'Wool rug' }, rail: { name: 'Rail' }, erail: { name: 'Electric rail' } };
for (const k in COVERS) Object.assign(COVERS[k], { cost: { [k]: 1 }, blurb: 'Lay it on land. Tap it again to take it back.' });
COVERS.rail.blurb = 'Tap to lay one, then walk on to carry the line along.'; COVERS.erail.blurb = 'Lay it like a rail. A rail motor beside it makes carts fast.';
// Rails (js/rails.js). Speeds are tiles a second; walking is 3.9. drive is by volts, like HASTE: a line without power runs like plain rails.
export const RAILS = { kinds: { rail: 1, erail: 2 }, plain: 9, drive: [9, 13, 16, 19, 22, 25, 28], climb: .12, leave: .25, pull: 16, brake: 45, fast: 7.5 };
// A room is up to ROOM tiles of land shut in by walls, with a door.
export const ROOM = 49;
// What each item in the hotbar becomes when you place it.
Object.assign(ITEMS, L.L_ITEMS); Object.assign(ITEMS, T.T_ITEMS); Object.assign(ITEMS, Re.V_ITEMS); Object.assign(ITEMS, E.P_ITEMS);
Object.assign(ITEMS, C.CAN_ITEMS);
export const PLACE = { ...Jv.J_PLACE, ...Wo.W_PLACE, ...Rn.N_PLACE, ...Tr.B_PLACE, ...We.N_PLACE, ...Fu.U_PLACE, ...T.T_PLACE, ...Re.V_PLACE, ...C.CAN_PLACE, ...L.L_PLACE, ...F.F_PLACE, ...A.A_PLACE, ...E.P_PLACE, stone: ['tile', 'rock'], dolly: ['dolly', 'dolly'], plank: ['tile', 'plank'], bridge: ['tile', 'bridge'], turf: ['tile', 'turf'], sand: ['tile', 'sand'], sapling: ['plant', 'sapling'], hoe: ['till', 'bed'], seed: ['sow', 'wheat'], melonseed: ['sow', 'melon'], rod: ['cast', 'rod'], bucket: ['scoop', 'bucket'], waterbucket: ['pour', 'water'], bread: ['eat', 'bread'], lunch: ['eat', 'lunch'], kettle: ['machine', 'kettle'], nest: ['machine', 'nest'], path: ['floor', 'path'], table: ['machine', 'table'], chair: ['machine', 'chair'], bookcase: ['machine', 'bookcase'], potplant: ['machine', 'potplant'], clock: ['machine', 'clock'], tank: ['machine', 'tank'], hedge: ['machine', 'hedge'], campfire: ['machine', 'campfire'], pinwheel: ['machine', 'pinwheel'], scarecrow: ['machine', 'scarecrow'], birdbath: ['machine', 'birdbath'], bustforeman: ['machine', 'bustforeman'], bustswallower: ['machine', 'bustswallower'], busttidecap: ['machine', 'busttidecap'], bustsnuffer: ['machine', 'bustsnuffer'], bustlongdark: ['machine', 'bustlongdark'], mount: ['machine', 'mount'], cot: ['machine', 'cot'], starlamp: ['machine', 'starlamp'], cooked: ['eat', 'cooked'], melon: ['eat', 'melon'], ember: ['eat', 'ember'], soup: ['eat', 'soup'], salad: ['eat', 'salad'], bake: ['eat', 'bake'], pie: ['eat', 'pie'], sunroot: ['sow', 'sunroot'], saltleaf: ['sow', 'saltleaf'], windbean: ['sow', 'windbean'], frostberry: ['sow', 'frostberry'], lava: ['machine', 'lava'], ice: ['machine', 'ice'], bench: ['machine', 'bench'], crate: ['machine', 'crate'], furnace: ['machine', 'furnace'], pot: ['machine', 'pot'], picker: ['machine', 'picker'], jar: ['machine', 'jar'], kite: ['machine', 'kite'], lamp: ['machine', 'lamp'], petallamp: ['machine', 'petallamp'], stormjar: ['machine', 'stormjar'], dynamo: ['machine', 'dynamo'], pipe: ['pipe', 'pipe'], toolkit: ['lines', 'toolkit'], rail: ['floor', 'rail'], erail: ['floor', 'erail'], motor: ['machine', 'motor'], homespark: ['home', 'homespark'], trough: ['machine', 'trough'], rug: ['floor', 'rug'], board: ['floor', 'board'], brick: ['floor', 'brick'], claytile: ['floor', 'claytile'], woodwall: ['machine', 'woodwall'], wall: ['machine', 'wall'], window: ['machine', 'window'], door: ['machine', 'door'], cake: ['eat', 'cake'], fence: ['machine', 'fence'], flowers: ['machine', 'flowers'], seat: ['machine', 'seat'], banner: ['machine', 'banner'], stonelamp: ['machine', 'stonelamp'], lighttower: ['machine', 'lighttower'], post: ['machine', 'post'], dock: ['machine', 'dock'], gate: ['machine', 'gate'] };
// Uses that are not simply setting something down.
export const USES = { ...T.T_USES, ...Re.V_USES, ...C.CAN_USES, ...L.L_USES, ...F.F_USES,
  pipe: { cost: { pipe: 1 }, blurb: 'Carries things between chests and machines. Tap it again to take it up.' }, bare: { cost: { bare: 1 }, blurb: 'Holds 64 volts. Shocks you while it has power. Tap it again to take it up.' }, cable: { cost: { cable: 1 }, blurb: 'Holds 64 volts. Runs under anything. Tap it again to take it up.' }, ...Object.fromEntries(['bronzewire', 'steelwire', 'skywire', 'dawnwire', 'voltwire'].map(k => [k, { cost: { [k]: 1 }, blurb: `Holds ${E.POWER.wires[k].max.toLocaleString('en-US')} volts. Shocks you while it has power. Tap a weaker line to upgrade all of it.` }])), ...Object.fromEntries(Object.keys(E.POWER.wires).filter(k => E.POWER.wires[k].as).map(k => [k, { cost: { [k]: 1 }, blurb: `Holds ${E.POWER.wires[k].max.toLocaleString('en-US')} volts. Tap a weaker line to swap all of it.` }])),
  dolly: { cost: {}, blurb: 'Tap a storage chest to load it. Then tap a free tile to set it down.' },
  toolkit: { cost: {}, blurb: 'Tap a side to change it, or a machine to plug it in.' },
  bed:   { cost: {}, blurb: 'Tap grass to turn it into a garden bed. Hold an empty bed to undo it.' },
  wheat: { cost: { seed: 1 }, blurb: 'Tap a garden bed to sow it.' },
  melon: { cost: { melonseed: 1 }, blurb: 'Tap a garden bed to sow it.' },
  ...Object.fromEntries(['sunroot', 'saltleaf', 'windbean', 'frostberry'].map(k => [k, { cost: { [k]: 1 }, blurb: 'Tap a garden bed to plant it. One gives two or more.' }])),
  ...Jv.J_USES, homespark: { cost: {}, blurb: 'Tap it, hold still for a second, and Wick is Home.' },
  bucket: { cost: {}, blurb: 'Tap water to fill it. Your spring never runs dry.' }, water: { cost: { waterbucket: 1 }, blurb: `Tap open ground to pour it. ${POOL.size} tiles together make a pool with fish.` },
  rod:   { cost: {}, blurb: 'Tap the clouds near the edge, or a lake. When the float dips, tap again!' },
};
// Crops grow in garden beds. Water within WET tiles, or they grow at DRY speed. They never die.
export const CROPS = { ...T.T_CROPS, ...Re.V_CROPS, ...L.L_CROPS, ...F.F_CROPS,
  wheat: { name: 'Wheat',  secs: 240, seed: 'seed',      out: { wheat: 3 }, xp: [4, 5] },
  melon: { name: 'Melon',  secs: 360, seed: 'melonseed', out: { melon: 4 }, xp: [8, 5] },
  // Found on the first floor of a mine. Each is its own seed.
  sunroot: { name: 'Sunroot', secs: 90, seed: 'sunroot', out: { sunroot: 2 }, xp: [14, 5], mine: 'dunes' },
  saltleaf: { name: 'Saltleaf', secs: 90, seed: 'saltleaf', out: { saltleaf: 2 }, xp: [14, 5], mine: 'reef' },
  windbean: { name: 'Windbean', secs: 90, seed: 'windbean', out: { windbean: 2 }, xp: [14, 5], mine: 'peaks' },
  frostberry: { name: 'Frostberry', secs: 90, seed: 'frostberry', out: { frostberry: 2 }, xp: [14, 5], mine: 'frost' },
  ember: { name: 'Emberbloom', secs: 90, seed: null,     out: { ember: 1 }, xp: [12, 5] },
};
slow(CROPS, USES); // how long each takes is in growth.js
// Animals. A trough with wheat in it draws HERD of one kind, one every ARRIVE seconds, if there is GRASS close by. Each thing they give
// costs one wheat. Without wheat they wait and nothing is lost. Where each one stands is only a picture (world.js), so fences pen them in.
export const HERD = 3, ARRIVE = 40, GRASS = 5, HAY = 24, ANIMALS = {
  hen:  { name: 'Cloud hens', one: 'cloud hen', out: 'egg', secs: 75 },
  sheep: { name: 'Woollies', one: 'woolly', out: 'wool', secs: 90, needs: 'quarry' },
  goat: { name: 'Bell goats', one: 'bell goat', out: 'milk', secs: 90, needs: 'marsh' },
};
export const WET = 4, DRY = .35, WATERED = 25, CROSS = .4;
// Food fills hunger (hunger.js), and being well fed makes Wick swing faster for a while. It never mends hearts: potions do (potions.js).
export const FOOD = { ...F.F_FOOD, melon: { fed: 40 }, bread: { fed: 120 }, cooked: { fed: 120 }, ember: { fed: 300 }, cake: { fed: 400 } };
// Dishes cooked in a furnace. Each takes the sting out of one place for a while, one at a time. Never needed.
export const MEAL = 240, DISHES = { soup: { does: 'Cold ground does not slow you.' }, salad: { does: 'You have one extra heart.' }, bake: { does: 'Gusts and wingbeats do not move you.' }, pie: { does: 'Vents and bursts do not hurt.' } };
for (const k in T.FEASTS) DISHES[k] = { does: T.FEASTS[k].does };
export const mealSecs = k => Object.hasOwn(T.FEASTS, k) ? T.FEAST_SECS : MEAL; // a feast lasts longer
for (const k in DISHES) FOOD[k] = { fed: 120 };
FOOD.lunch = { fed: 0 };
// The kettle: any two ingredients make one meal with both effects. Each pair is an item of its own (meals.js).
// Order decides the name: the first of the two found here is the describing word, the other the dish. as: which dish or effect it counts as.
export const KETTLE = { each: 2, makes: 3, same: 1.5 };
export const TASTES = {
  sunroot:    { word: 'Sunny',   dish: 'soup',      as: 'soup',  does: 'Cold ground does not slow you.' },
  saltleaf:   { word: 'Salted',  dish: 'salad',     as: 'salad', does: 'You have one extra heart.' },
  windbean:   { word: 'Windy',   dish: 'bake',      as: 'bake',  does: 'Gusts and wingbeats do not move you.' },
  frostberry: { word: 'Frosted', dish: 'pie',       as: 'pie',   does: 'Vents and bursts do not hurt.' },
  ember:      { word: 'Glowing', dish: 'stew',      as: 'full',  does: 'Potions mend two more hearts.' },
  milk:       { word: 'Creamy',  dish: 'chowder',   as: 'mend',  does: 'Hearts come back twice as fast.' },
  fish:       { word: 'Smoky',   dish: 'fish cake', as: 'quick', does: 'You swing your blade faster.' },
  crab:       { word: 'Briny',   dish: 'bisque',    as: 'lure',  does: 'Fish bite twice as soon.' },
  egg:        { word: 'Golden',  dish: 'omelette',  as: 'dig',   does: 'Your pickaxe swings a quarter faster.' },
  melon:      { word: 'Sweet',   dish: 'pudding',   as: 'heal',  does: 'The wait between potions is 10 seconds shorter.' },
  wheat:      { word: 'Hearty',  dish: 'loaf',      as: 'long',  does: 'The other effect lasts twice as long.' },
  ...F.F_TASTES,
};
export const sameMeal = (a, b) => { const o = Object.keys(TASTES); return [a, b].sort((p, q) => o.indexOf(p) - o.indexOf(q)); };
export const mealName = (a, b) => { const [x, y] = sameMeal(a, b); return x === y ? `Plain ${TASTES[x].dish}` : `${TASTES[x].word} ${TASTES[y].dish}`; };
// Seconds a meal's effects last, and whether anything about it lasts at all.
export const mealLasts = (a, b) => ([a, b].every(i => F.LONG[i]) ? 0 : MEAL * (a === b ? KETTLE.same : F.LONG[a] || F.LONG[b] || 1));
export const mealDoes = (a, b) => { const l = [...new Set([a, b])].filter(i => !F.LONG[i]); return l.length ? l.map(i => TASTES[i].does) : ['It only fills you up.']; };
export const LONGER = F.LONG; // these only stretch the other half of a meal
export const MEALS = Object.keys(TASTES).length * (Object.keys(TASTES).length + 1) / 2;
// Pets. Never hurt, never hungry, never needed. One comes along with each player; the others wait at the nest.
// The tenth gift of one kind you gather has a sleeping bundle with it: counted, never luck. In a nest by warmth it wakes after secs of play.
export const NEST = { near: 3, secs: 300, gifts: 10 };
export const PET_LEVELS = [20, 80, 200, 400]; // jobs done to reach levels 2, 3, 4 and 5. 2 and 4 bring a choice, 3 and 5 make it quicker
export const PETS = {
  pip:     { name: 'Pip',     what: 'a cloud chick', from: 'egg',  job: 'Fetches things that lie within 6 tiles of you.', range: 6, every: 1.2,
    picks: { 2: [['Long nose', 'Fetches from 10 tiles away.'], ['Quick feet', 'Fetches twice as often.']], 4: [['Lucky beak', 'Every tenth thing brings one extra.'], ['Tidy', 'Puts what it fetches in a chest that has some, within 8 tiles.']] } },
  flutter: { name: 'Flutter', what: 'a lamp moth',   from: 'wool', job: 'Pecks what you are fighting, for a quarter of your blade.', part: .25, range: 5, every: 1.5,
    picks: { 2: [['Dazzle', 'Every fourth peck stuns a small creature.'], ['Sharp', 'Pecks for a third of your blade.']], 4: [['Bright', 'Your sling hurts what it pecks half again as much.'], ['Dusty', 'Small creatures it pecks move a third slower.']] } },
  button:  { name: 'Button',  what: 'a bell kid',    from: 'milk', job: 'Picks ripe crops within 5 tiles and brings them to you.', range: 5, every: 2,
    picks: { 2: [['Green hooves', 'Waters the beds it picks from.'], ['Grazer', 'Cuts tall grass and bushes too.']], 4: [['Snack', 'Every tenth crop heals you one heart.'], ['Bell', 'Animals close by give their gifts a quarter faster.']] } },
};
// The day, in seconds, and where dusk, night and dawn begin as parts of it. Night never blocks anything: it looks different, and fish bite sooner.
export const DAY = { secs: 720, dusk: .62, night: .7, dawn: .92, bite: .6 };
// Things that happen in the sky. Always kind, always short, never needed. when: only by day or only by night.
export const SKY_EVERY = [300, 480]; // seconds of play from one to the next
export const SKIES = { ...E.P_SKIES,
  stars: { name: 'Falling stars', secs: 45,  when: 'night', n: 3, say: 'Three are coming down close by.', does: 'Three stars land near you. They make lanterns.' },
  shoal: { name: 'Glowing shoal', secs: 120, when: 'night', say: 'Every catch brings twice as much for a while.', does: 'Every catch brings twice as much.' },
  rain:  { name: 'Warm rain',     secs: 90,  when: 'day',   say: 'Every bed is watered while it lasts.', does: 'Waters every bed while it lasts.' },
  wind:  { name: 'Tailwind',      secs: 120, when: 'day',   speed: 1.2, say: 'You walk a fifth faster while it blows.', does: 'You walk a fifth faster while it blows.' },
  hum:   { name: 'Humming ground', secs: 90, say: 'Every ore seam gives one more for a while.', does: 'Every ore seam gives one more.' },
};
export const SPROUT = 45; // seconds before new ground starts growing

Object.assign(ITEMS, Fu.U_ITEMS); Object.assign(ITEMS, We.N_ITEMS); Object.assign(ITEMS, Wo.W_ITEMS); Object.assign(ITEMS, Rn.N_ITEMS); Object.assign(ITEMS, Tr.B_ITEMS); Object.assign(ITEMS, Jv.J_ITEMS);
export const MACHINES = { ...Wo.W_MACHINES, ...Jv.J_MACHINES, ...Rn.N_MACHINES, ...Tr.B_MACHINES, ...We.N_MACHINES, ...Fu.U_MACHINES, ...F.F_MACHINES, ...A.A_MACHINES, ...E.P_MACHINES,
  lava:    { cost: { lava: 1 }, blurb: 'Water in line with it, with one tile between, makes stone.' },
  ice:     { cost: { ice: 1 }, blurb: 'Melts into a spring. Leave one tile between it and the lava.' },
  bench:   { cost: { bench: 1 }, blurb: 'Opens the bigger recipes.' },
  crate:   { cost: { crate: 1 }, blurb: 'Holds 28 more kinds of things.' },
  furnace: { cost: { furnace: 1 }, blurb: 'Burns logs into coal, and smelts copper and glass.', v: [0, 1, 2, 3, 4, 5, 6].map(volts => ({ volts })) },
  pot:     { cost: { pot: 1 }, blurb: 'Mixes metals into new ones.', v: [0, 2, 3, 4, 5, 6].map(volts => ({ volts })) },
  pipe:    { cost: { pipe: 1 }, flat: true, blurb: 'Joins a chest to machines, both ways.' },
  dynamo:  { cost: { dynamo: 1 }, blurb: 'Burns fuel to power machines nearby.', v: [{ volts: 1, range: 4.2 }, { volts: 2, range: 5.2 }, { volts: 3, range: 6.2 }, { volts: 4, range: 7.2 }, { volts: 5, range: 8.2 }, { volts: 6, range: 9.2 }] },
  motor:   { cost: { motor: 1 }, draws: true, blurb: 'Drives electric rails.', v: [1, 2, 3, 4, 5, 6].map(volts => ({ volts })) },
  // Up to bronze it gathers what stands around it. From steel on it makes the things of its island (GROWN in autos.js), one find at the pace a drill digs one ore. hits = how many blows at a time.
  picker:  { cost: { picker: 1 }, draws: true, every: 1.1, blurb: 'Gathers all but ore. From steel on, it needs nothing around it.', v: [
    { range: 3.6, dmg: 6, cap: 90, tier: 2, does: 'Gathers all but ore within 3 tiles.' },
    { volts: 1, range: 4.6, dmg: 9, cap: 120, tier: 3, does: 'Gathers within 4 tiles, and faster. Needs 16 volts.' },
    { volts: 2, range: 5.6, dmg: 16, hits: 2, cap: 180, tier: 5, does: 'Gathers within 5 tiles, two at a time. Needs 64 volts.' },
    { volts: 3, secs: 18, dig: 1, cap: 360, does: 'Makes what its island has, out of plain ground. Needs 256 volts.' },
    { volts: 4, secs: 12, dig: 1, cap: 720, does: 'Makes twice as much. Needs 1,024 volts.' },
    { volts: 5, secs: 10, dig: 1, cap: 1440, does: 'Makes three times as much. Needs 4,096 volts.' },
    { volts: 6, secs: 9, dig: 1, cap: 2880, does: 'Makes four times as much. Needs 16,384 volts.' }] },
  jar:     { cost: { jar: 1 }, blurb: 'Rains on what grows around it.', v: [
    { range: 4.2, speed: 3, does: 'Everything within 4 tiles regrows three times faster.' }, { range: 6.2, speed: 5, does: 'Everything within 6 tiles regrows five times faster.' }] },
  kite:    { cost: { kite: 1 }, blurb: 'Carries things to your bag.', v: [
    { range: 8.5, every: 1.5, does: 'Empties machines within 8 tiles and keeps furnaces loaded.' }, { range: 14.5, every: .8, does: 'Empties machines within 14 tiles at once, and keeps furnaces loaded.' }] },
  lamp:    { cost: { lamp: 1 }, safe: 3, blurb: 'Keeps dark creatures 3 tiles away.' },
  ...L.L_MACHINES,
  petallamp: { cost: { petallamp: 1 }, safe: 5, blurb: 'Keeps dark creatures 5 tiles away.' },
  stormjar: { cost: { stormjar: 1 }, blurb: 'A storm that hurries other machines.', v: [{ range: 5.2, speed: 3, volts: 4, does: 'Kites, and pickers below steel, work three times as fast within 5 tiles. Gives 1,024 volts there.' }] },
  cot:     { cost: { cot: 1 }, blurb: 'Sleep here once it gets dark, and wake up in the morning.' },
  nest:    { cost: { nest: 1 }, blurb: 'A sleeping bundle wakes here, if a furnace or a lamp is close.' },
  kettle:  { cost: { kettle: 1 }, blurb: `Cooks any two ingredients into a meal that does both things.`, ...Ke.K_STATS },
  trough:  { cost: { trough: 1 }, cap: 12, blurb: 'Fill it with wheat, and animals come to live beside it.' },
  // Only for looks.
  woodwall: { cost: { woodwall: 1 }, deco: true, wall: true, blurb: 'Nobody walks through it.' },
  wall:    { cost: { wall: 1 }, deco: true, wall: true, blurb: 'Nobody walks through it.' },
  window:  { cost: { window: 1 }, deco: true, wall: true, blurb: 'A wall you can see through.' },
  door:    { cost: { door: 1 }, deco: true, flat: true, blurb: 'Opens by itself for Wick, and keeps animals out.' },
  fence:   { cost: { fence: 1 }, deco: true, blurb: 'Just for looks.' },
  flowers: { cost: { flowers: 1 }, deco: true, blurb: 'Just for looks.' },
  seat:    { cost: { seat: 1 }, deco: true, blurb: 'Just for looks.' },
  banner:  { cost: { banner: 1 }, deco: true, blurb: 'Just for looks.' },
  starlamp: { cost: { starlamp: 1 }, deco: true, blurb: 'Just for looks. It won\u2019t keep shades away.' },
  table: { cost: { table: 1 }, deco: true, blurb: 'Just for looks.' },
  chair: { cost: { chair: 1 }, deco: true, blurb: 'Just for looks.' },
  bookcase: { cost: { bookcase: 1 }, deco: true, blurb: 'Nobody knows who wrote them.' },
  potplant: { cost: { potplant: 1 }, deco: true, blurb: 'It has decided to stay small.' },
  clock: { cost: { clock: 1 }, deco: true, blurb: 'Shows how far along the day is.' },
  tank: { cost: { tank: 1 }, deco: true, blurb: 'The fish seems happy enough.' },
  hedge: { cost: { hedge: 1 }, deco: true, blurb: 'Just for looks.' },
  campfire: { cost: { campfire: 1 }, deco: true, blurb: 'Glows all night. It won\u2019t keep shades away.' },
  pinwheel: { cost: { pinwheel: 1 }, deco: true, blurb: 'Spins with the wind, faster in a tailwind.' },
  scarecrow: { cost: { scarecrow: 1 }, deco: true, blurb: 'There are no crows. It does not mind.' },
  birdbath: { cost: { birdbath: 1 }, deco: true, blurb: 'Small birds stop by in the daytime.' },
  bustforeman: { cost: { bustforeman: 1 }, deco: true, blurb: 'To remember the fight by.' },
  bustswallower: { cost: { bustswallower: 1 }, deco: true, blurb: 'To remember the fight by.' },
  busttidecap: { cost: { busttidecap: 1 }, deco: true, blurb: 'To remember the fight by.' },
  bustsnuffer: { cost: { bustsnuffer: 1 }, deco: true, blurb: 'To remember the fight by.' },
  bustlongdark: { cost: { bustlongdark: 1 }, deco: true, blurb: 'To remember the fight by.' },
  mount: { cost: { mount: 1 }, deco: true, blurb: 'It was at least this big.' },
  lighttower: { cost: { lighttower: 1 }, blurb: 'Carries the beacon\u2019s light 15 tiles farther. Each repair from the third on feeds one.' },
  stonelamp: { cost: { stonelamp: 1 }, deco: true, blurb: 'Just for looks. It won\u2019t keep shades away.' },
  // Fast travel. Each kind reaches others of its kind; you still bridge to an island once yourself.
  post:    { cost: { post: 1 }, travel: { range: 45, speed: 11 }, blurb: 'Ride the rope to another post within 45 tiles.' },
  dock:    { cost: { dock: 1 }, travel: { range: 999, speed: 22 }, blurb: 'A little ferry flies to any other dock.' },
  gate:    { cost: { gate: 1 }, travel: { range: 999, speed: 0 }, blurb: 'Step through to any other gate, at once.' },
};
for (const k in MACHINES) MACHINES[k].name = ITEMS[k].name;
// Better versions, made from a machine that already stands: it stays where it is and keeps what it holds.
// Electricity. A machine runs at the lower of what it can take and what reaches it. With no power it still works, at its old speed.
// Pipes move this many of one thing a second out of each machine. Furnaces rest once the chests on the line hold PIPE_KEEP of what they make.
export const PIPE_MOVES = 4, PIPE_KEEP = 64;
export const VOLTS = [0, 16, 64, 256, 1024, 4096, 16384], HASTE = [1, 1.5, 2, 3, 4, 5, 6], COAL_LASTS = 20, FUEL = 50;
for (const k of ['furnace', 'pot']) for (const V of MACHINES[k].v) if (V.volts) V.does = `${HASTE[V.volts]} times as fast${k === 'pot' ? '' : ', with no coal'}. Needs ${VOLTS[V.volts].toLocaleString('en-US')} volts.`;
for (const V of MACHINES.motor.v) V.does = `Carts go ${(RAILS.drive[V.volts] / 3.9).toFixed(1)} times walking speed. Needs ${VOLTS[V.volts].toLocaleString('en-US')} volts.`;
MACHINES.furnace.v[1].does += ' Hot enough for silver.'; MACHINES.pot.v[1].does += ' Hot enough for steel.'; MACHINES.pot.v[2].does += ' Hot enough for skysteel and moonsilver.'; MACHINES.pot.v[4].does += ' Hot enough for voltsteel.';
for (const V of MACHINES.dynamo.v) V.does = `Gives ${VOLTS[V.volts].toLocaleString('en-US')} volts to what stands within ${Math.floor(V.range)} tiles. Burns up to ${Fu.aMinute({ v: MACHINES.dynamo.v.indexOf(V) }, 'coal')} coal a minute.`;
export const UPGRADES = { ...Jv.J_UPGRADES, ...Ke.K_UPGRADES, ...Fu.U_UPGRADES, ...A.A_UPGRADES, ...E.P_UPGRADES,
  furnace: [{ name: 'Copper electric furnace', cost: { copper: 12, gear: 4, bracket: 2 }, needs: 'pit', plans: 'foreman' }, { name: 'Bronze electric furnace', cost: { bronze: 12, gear: 4, pane: 4 }, needs: 'marsh', plans: 'foreman' }, { name: 'Steel electric furnace', cost: { steel: 12, coil: 2, shell: 4 }, needs: 'flats', plans: 'foreman' }, { name: 'Skysteel electric furnace', cost: { skysteel: 12, coil: 4, moonsilver: 4 }, needs: 'garden', plans: 'foreman' }, { name: 'Dawnmetal electric furnace', cost: { dawnmetal: 10, coil: 5, embercore: 6 }, needs: 'epit', lock: 'crucible', plans: 'foreman' }, { name: 'Voltsteel electric furnace', cost: { voltsteel: 12, brightcoil: 1, zapwool: 6 }, needs: 'sden', plans: 'foreman' }],
  pot:    [{ name: 'Bronze electric foundry', cost: { bronze: 12, gear: 4, pane: 4, silver: 2 }, needs: 'marsh', plans: 'foreman' }, { name: 'Steel electric foundry', cost: { steel: 12, coil: 2, shell: 4 }, needs: 'flats', plans: 'foreman' }, { name: 'Skysteel electric foundry', cost: { skysteel: 12, coil: 4, moonsilver: 4 }, needs: 'garden', plans: 'foreman' }, { name: 'Dawnmetal electric foundry', cost: { dawnmetal: 10, coil: 5, frostcore: 6 }, needs: 'epit', lock: 'crucible', plans: 'foreman' }, { name: 'Voltsteel electric foundry', cost: { voltsteel: 12, brightcoil: 1, tarrope: 6 }, needs: 'sden', plans: 'foreman' }],
  dynamo: [{ name: 'Bronze dynamo', cost: { bronze: 11, gear: 5, amber: 5 }, needs: 'marsh', plans: 'foreman' }, { name: 'Steel dynamo', cost: { steel: 11, coil: 1, amber: 6 }, needs: 'bar', plans: 'foreman' }, { name: 'Skysteel dynamo', cost: { skysteel: 11, coil: 3, feather: 6 }, needs: 'ppit', plans: 'foreman' }, { name: 'Dawnmetal dynamo', cost: { dawnmetal: 11, coil: 5, embercore: 8 }, needs: 'epit', lock: 'crucible', plans: 'foreman' }, { name: 'Voltsteel dynamo', cost: { voltsteel: 11, brightcoil: 2, zapwool: 8 }, needs: 'sden', plans: 'foreman' }],
  motor:  [{ name: 'Bronze motor', cost: { bronze: 12, gear: 4, amber: 4 }, needs: 'marsh', plans: 'foreman' }, { name: 'Steel motor', cost: { steel: 12, coil: 2, shell: 4 }, needs: 'bar', plans: 'foreman' }, { name: 'Skysteel motor', cost: { skysteel: 12, coil: 3, feather: 6 }, needs: 'ppit', plans: 'foreman' }, { name: 'Dawnmetal motor', cost: { dawnmetal: 10, coil: 4, frostcore: 6 }, needs: 'epit', lock: 'crucible', plans: 'foreman' }, { name: 'Voltsteel motor', cost: { voltsteel: 12, brightcoil: 1, tarrope: 6 }, needs: 'sden', plans: 'foreman' }],
  picker: [{ name: 'Copper picker', cost: { copper: 16, gear: 8, bracket: 6, core: 4 }, needs: 'pit', plans: 'foreman' }, { name: 'Bronze picker', cost: { bronze: 18, gear: 8, amber: 8 }, needs: 'marsh', plans: 'foreman' }, { name: 'Steel picker', cost: { steel: 18, coil: 3, shell: 8 }, needs: 'flats', plans: 'swallower' }, { name: 'Skysteel picker', cost: { skysteel: 20, coil: 5, feather: 12 }, needs: 'ppit', plans: 'tidecap' },
    { name: 'Dawnmetal picker', cost: { dawnmetal: 16, coil: 8, embercore: 12 }, needs: 'epit', lock: 'crucible', plans: 'tidecap' }, { name: 'Voltsteel picker', cost: { voltsteel: 18, brightcoil: 3, thorn: 12 }, needs: 'sden', plans: 'tidecap' }],
  jar:    [{ name: 'Silver rain jar', cost: { silver: 10, pane: 6, pearl: 4, shell: 6 }, needs: 'flats', plans: 'tidecap' }],
  kite:   [{ name: 'Moonsilver kite', cost: { moonsilver: 5, sail: 4, feather: 8 }, needs: 'garden', plans: 'snuffer' }],
};
// Every step up is a kit made at the workbench, then used on the machine. kitOf('pot', 1) is what makes a bronze foundry a steel one.
export const kitOf = (kind, v) => UPGRADES[kind]?.[v | 0] ? `kit${kind}${(v | 0) + 1}` : null;
export const KITS = {}; for (const kind in UPGRADES) UPGRADES[kind].forEach((U, v) => { const k = kitOf(kind, v); KITS[k] = { kind, v }; ITEMS[k] = { name: U.name.replace(' electric', '') + ' upgrade' }; });
// Metal trim: one bar gives these the colours of any metal you can make. Looks only. Fences that touch change together.
export const TRIMS = ['crate', 'fence', 'seat', 'table', 'chair', 'bookcase', 'banner', 'stonelamp', 'lamp'], LOOKS = Object.fromEntries(Object.keys(METALS).map(k => [k, METALS[k].tone]));
Object.assign(LOOKS, { bronze: ['#7a4f22', '#a8752f', '#d9a24a', '#f5d58a'], steel: ['#343f58', '#54668a', '#8098bc', '#c3d6ee'], skysteel: ['#2f5a86', '#4c8cc0', '#86c4e8', '#d8f3ff'], moonsilver: ['#5a5590', '#8d88c8', '#c3bff0', '#f4f1ff'], dawnmetal: ['#b0604a', '#f0925c', '#ffc878', '#fff3c4'] });
Object.defineProperty(LOOKS, 'scale', { value: L.SCALE_TONE }); // for the armor, and no trim for furniture, so it stays out of the list
MACHINES.lava.name = 'Lava'; MACHINES.ice.name = 'Ice';

// Everything you craft. hand = no workbench needed.
// Machines that work for you cost a lot, because they are worth it. plans = the boss whose defeat teaches you to build one.
// Materials become a part, a part goes into a machine or repair: never deeper than that.
// Recipes appear as you get further: needs = an island reached, plans = a boss beaten, needsTool = a pickaxe made. What is in the bag never hides one.
export const CRAFT = { ...Po.O_CRAFT, ...Jv.J_CRAFT, ...Wo.W_CRAFT, ...Rn.N_CRAFT, ...Tr.B_CRAFT, ...We.N_CRAFT, ...Fu.U_CRAFT, ...Re.V_CRAFT, ...C.CAN_CRAFT, ...L.L_CRAFT, ...F.F_CRAFT, ...A.A_CRAFT, ...E.P_CRAFT,
  dolly:   { in: { iron: 4, cling: 4 }, n: 1, needs: 'pit', once: true },
  toolkit: { in: { copper: 4, stick: 2, bracket: 1 }, n: 1, needs: 'pit', plans: 'foreman', once: true },
  plank:   { in: { wood: 1 }, n: 4, hand: true },
  stick:   { in: { plank: 2 }, n: 4, hand: true },
  bridge:  { in: { plank: 2, stick: 1 }, n: 2, hand: true },
  bench:   { in: { plank: 4 }, n: 1, hand: true },
  crate:   { in: { plank: 8 }, n: 1, needsTool: 1 },
  turf:    { in: { fibre: 2, stone: 1 }, n: 1, hand: true, needsTool: 1 },
  furnace: { in: { stone: 8 }, n: 1, needsTool: 1 },
  hoe:     { in: { plank: 2, stick: 2 }, n: 1, needsTool: 1, once: true },
  rod:     { in: { stick: 3, fibre: 2 }, n: 1, needsTool: 1, once: true },
  bucket:  { in: { iron: POOL.iron }, n: 1, needs: 'pit' },
  bread:   { in: { wheat: 3 }, n: 1, needsTool: 1 },
  gear:    { in: { copper: 2 }, n: 1, needs: 'quarry' },
  bracket: { in: { iron: 1, plank: 4 }, n: 1, needs: 'pit' },
  lamp:    { in: { tin: 1, coal: 1 }, n: 1, needs: 'dunes' },
  coat:    { in: { tin: 4, amber: 2 }, n: 1, needs: 'dunes', once: true },
  pot:     { in: { clay: 12, tin: 4, glass: 4, amber: 2 }, n: 1, needs: 'marsh' },
  coil:    { in: { steel: 1, silver: 1 }, n: 1, needs: 'bar' },
  sail:    { in: { cloth: 2, reed: 2 }, n: 1, needs: 'marsh' },
  brazier: { in: { emberite: 3, embercore: 1, steel: 1 }, n: 1, needs: 'ember' },
  dawnkey: { in: { dawnmetal: 4, pearlsteel: 2 }, n: 1, needs: 'epit', lock: 'crucible', once: true, stage: 5 },
  homespark: { in: { silver: 8, pane: 4, pearl: 4, shellvine: 4 }, n: 1, needs: 'flats', once: true, alt: true },
  petallamp: { in: { petal: 3, moonsilver: 1 }, n: 1, needs: 'garden' },
  mirror:  { in: { skysteel: 2, moonsilver: 1 }, n: 1, needs: 'garden' },
  stormjar: { in: { stormite: 20, coil: 6, pane: 4, feather: 12 }, n: 1, needs: 'ppit', plans: 'snuffer' },
  pipe:    { in: { copper: 4, gear: 1 }, n: 4, needs: 'pit', plans: 'foreman' },
  dynamo:  { in: { copper: 10, gear: 4, bracket: 2, core: 1 }, n: 1, needs: 'pit', plans: 'foreman' },
  picker:  { in: { gear: 8, bracket: 6, core: 6, stone: 20 }, n: 1, needs: 'pit', plans: 'foreman' },
  pane:    { in: { glass: 3, coal: 1 }, n: 1, needs: 'dunes' },
  cord:    { in: { thread: 3 }, or: L.CORD_OR, n: 1, needs: 'dunes' },
  jar:     { in: { pane: 5, cord: 5, tin: 8, amber: 10 }, n: 1, needs: 'dpit', plans: 'swallower' },
  kite:    { in: { cord: 8, bracket: 8, bronze: 8, amber: 8 }, n: 1, needs: 'marsh', plans: 'swallower' },
  rail:    { in: { iron: 1, stick: 2 }, n: 8, needs: 'pit' },
  erail:   { in: { iron: 1, copper: 3 }, n: 8, needs: 'pit', plans: 'foreman' },
  motor:   { in: { copper: 12, gear: 6, bracket: 3, core: 2 }, n: 1, needs: 'pit', plans: 'foreman' },
  post:    { in: { cord: 2, bracket: 1 }, n: 1, needs: 'dunes' },
  dock:    { in: { pearl: 1, cord: 1, plank: 8 }, n: 1, needs: 'reef' },
  gate:    { in: { spark: 6, pane: 2, silver: 2 }, n: 1, needs: 'hollow' },
  trough:  { in: { plank: 6, wheat: 2 }, n: 1, needsTool: 1 },
  cot:     { in: { plank: 4, wool: 3 }, n: 1, needs: 'quarry' },
  nest:    { in: { stick: 6, fibre: 6 }, n: 1, needs: 'quarry' },
  kettle:  { in: { stone: 10, copper: 4 }, n: 1, needs: 'quarry' },
  cake:    { in: { egg: 2, milk: 1, wheat: 3 }, n: 1, needs: 'marsh' },
  rug:     { in: { wool: 2 }, n: 2, needs: 'quarry' },
  board:   { in: { plank: 1 }, n: 2, needsTool: 1 },
  brick:   { in: { stone: 1 }, n: 2, needsTool: 1 },
  net: { in: { stick: 3, fibre: 6 }, n: 1, needs: 'quarry', once: true },
  mount: { in: { plank: 3, prize: 1 }, n: 1, needs: 'quarry' },
  path: { in: { stone: 1, sand: 1 }, n: 4, needs: 'quarry' },
  table: { in: { plank: 4 }, n: 1 },
  chair: { in: { plank: 2, stick: 1 }, n: 1 },
  bookcase: { in: { plank: 6, fibre: 4 }, n: 1, needs: 'quarry' },
  potplant: { in: { clay: 2, sapling: 1 }, n: 1, needs: 'marsh' },
  clock: { in: { plank: 3, gear: 1, glass: 1 }, n: 1, needs: 'dunes' },
  tank: { in: { glass: 4, fish: 1 }, n: 1, needs: 'dunes' },
  hedge: { in: { stick: 3, fibre: 6 }, n: 1 },
  campfire: { in: { wood: 3, stone: 4 }, n: 1 },
  pinwheel: { in: { stick: 2, cloth: 1 }, n: 1, needs: 'reef' },
  scarecrow: { in: { stick: 4, fibre: 4, wheat: 2 }, n: 1 },
  birdbath: { in: { stone: 8 }, n: 1, needs: 'quarry' },
  bustforeman: { in: { stone: 10, iron: 3 }, n: 1, needs: 'quarry', plans: 'foreman' },
  bustswallower: { in: { stone: 10, tin: 3 }, n: 1, needs: 'dunes', plans: 'swallower' },
  busttidecap: { in: { stone: 10, silver: 3 }, n: 1, needs: 'reef', plans: 'tidecap' },
  bustsnuffer: { in: { stone: 10, moonsilver: 3 }, n: 1, needs: 'garden', plans: 'snuffer' },
  bustlongdark: { in: { stone: 10, emberite: 3 }, n: 1, needs: 'frost', plans: 'longdark' },
  claytile: { in: { clay: 1 }, n: 2, needs: 'marsh' },
  woodwall: { in: { plank: 2 }, n: 2, needsTool: 1 },
  wall:    { in: { stone: 3 }, n: 2, needsTool: 1 },
  window:  { in: { plank: 1, glass: 1 }, n: 1, needs: 'dunes' },
  door:    { in: { plank: 4 }, n: 1, needsTool: 1 },
  fence:   { in: { stick: 3 }, n: 2 },
  flowers: { in: { stone: 2, fibre: 3 }, n: 1, needsTool: 1 },
  seat:    { in: { plank: 3, stick: 2 }, n: 1 },
  banner:  { in: { stick: 2, fibre: 4 }, n: 1, needsTool: 1 },
  starlamp: { in: { fallen: 1, stone: 4 }, n: 1, needs: 'quarry' },
  lighttower: { in: { stone: 40, steel: 4, pane: 4 }, n: 1, stage: 3 },
  stonelamp: { in: { stone: 6, coal: 1 }, n: 1, needs: 'quarry' },
};
// Kits at the workbench are off for now, as the owner asked (2027-01-01): machines are upgraded in their own windows. Kits players still hold keep working. True brings the shelf back.
export const KIT_SHELF = false;
for (const k in KITS) { const U = UPGRADES[KITS[k].kind][KITS[k].v]; CRAFT[k] = { ...(KIT_SHELF ? {} : { off: true }), in: U.cost, n: 1, needs: U.needs, plans: U.plans }; }
// How the bag and chests are sorted: by kind, and the best of each kind first.
const down = (k, n) => Array.from({ length: n }, (_, i) => k + (n - i));
export const KINDS = { tools: [...down('tool', 9), 'toolkit', 'dolly', ...C.CAN_IDS.toReversed(), 'hoe', 'rod', 'rod3', 'rod2', 'rod1', 'net', 'glass7', 'glass6', 'glass5', 'glass4', 'glass3', 'glass2', 'glass1', 'waterbucket', 'bucket'], weapons: [...down('sword', 8), ...down('sling', 4)], ores: ['emberore', 'rimeore', 'stormore', 'silverore', 'tinore', 'ironore', 'ore', 'coal'], bars: ['dawnmetal', 'emberite', 'moonsilver', 'rime', 'skysteel', 'stormite', 'steel', 'silver', 'bronze', 'tin', 'iron', 'copper'],
  materials: ['fallen', 'embercore', 'frostcore', 'shard', 'petal', 'feather', 'spark', 'pearl', 'shell', 'cloth', 'wool', 'amber', 'core', 'dust', 'oil', 'reed', 'clay', 'glass', 'thread', ...E.P_MATERIALS, 'sand', 'stone', 'wood', 'fibre'], parts: ['brazier', 'mirror', 'coil', 'sail', 'pane', 'cord', 'bracket', 'gear', 'stick'], keepsakes: ['lastember', 'snuffwick', 'levelstone', 'softpaw', 'barnacle', 'tooth', 'whistle', 'firstlight', 'nheart', 'singstone', 'huntclaw', 'bell', 'eye', 'pin', 'dawnkey', 'homespark', ...['emberite', 'moonsilver', 'stormite', 'silver', 'bronze', 'iron'].flatMap(k => [k + 'coat', k + 'cap']), 'coat', 'buckler', 'pack6', 'pack5', 'pack4', 'pack3', 'pack2', 'pack1', 'mfire', 'mfrost', 'mstorm', 'mtide', 'msand', 'mstone'],
  machines: ['stormjar', 'kite', 'jar', 'picker', 'dynamo', ...E.P_KINDS, 'pipe', ...Jv.J_PARTS.toReversed(), 'trashcan', 'runetable', 'wellspring', 'lighttower', 'petallamp', 'lamp', 'gate', 'dock', 'post', 'motor', 'erail', 'rail', 'pot', 'furnace', 'bench', ...['dawnmetal', 'emberite', 'rime', 'moonsilver', 'skysteel', 'stormite', 'steel', 'silver', 'bronze', 'tin', 'iron', 'copper', ''].map(k => k + 'crate'), 'cot', 'trough', 'nest', 'nappip', 'napflutter', 'napbutton', 'kettle', 'lava', 'ice'], kits: Object.keys(KITS).reverse(), food: ['lunch', 'cake', 'pie', 'bake', 'salad', 'soup', 'ember', 'cooked', 'bread', 'melon', 'egg', 'milk', 'prize', 'crab', 'fish', 'wheat'], seeds: ['frostberry', 'windbean', 'saltleaf', 'sunroot', 'melonseed', 'seed', 'sapling'], blocks: ['turf', 'plank', 'bridge', 'mount', 'bustlongdark', 'bustsnuffer', 'busttidecap', 'bustswallower', 'bustforeman', 'birdbath', 'scarecrow', 'pinwheel', 'campfire', 'hedge', 'tank', 'clock', 'potplant', 'bookcase', 'chair', 'table', 'starlamp', 'stonelamp', 'banner', 'seat', 'flowers', 'rug', 'fence', 'door', 'window', 'wall', 'woodwall', 'claytile', 'path', 'brick', 'board'] };
KINDS.materials.splice(KINDS.materials.indexOf('oil'), 0, 'seedoil', 'sapbrick'); KINDS.machines.splice(KINDS.machines.indexOf('dynamo'), 0, 'compressor'); KINDS.materials.push(...Object.keys(A.JUNK)); KINDS.machines.unshift(...Object.keys(A.AUTOS));
KINDS.materials.unshift(...Wo.W_KINDS, 'evercore'); KINDS.tools.push(...Object.keys(Wo.WONDERS)); KINDS.machines.splice(KINDS.machines.indexOf('crate'), 0, 'moonchest'); KINDS.machines.splice(KINDS.machines.indexOf('petallamp'), 0, 'prismlamp');
KINDS.food.push('rarefind', 'berries', 'shroom', 'herb'); KINDS.food.unshift(...Object.keys(Po.POTIONS).reverse()); KINDS.seeds.unshift('wildseed'); KINDS.seeds.unshift(...Object.keys(Re.VINES).reverse()); KINDS.blocks.push('specimen');
KINDS.materials.unshift('glow', 'scale', 'flax'); KINDS.materials.push('compost', 'bait'); KINDS.machines.splice(KINDS.machines.indexOf('lamp'), 0, 'glowlamp'); KINDS.keepsakes.splice(KINDS.keepsakes.indexOf('coat'), 0, 'scalecoat', 'scalecap');
KINDS.food.unshift(...Object.keys(T.FEASTS)); KINDS.seeds.unshift(...Object.values(T.TUCKS));
const RANK = Object.fromEntries(Object.values(KINDS).flat().map((i, n) => [i, n]));
// Each kettle meal is an item of its own (meals.js).
export const MEAL_KEYS = Ml.hang({ TASTES, ITEMS, PLACE, FOOD, RANK, FILLS, same: sameMeal, name: mealName, does: mealDoes }), mealOf = i => ITEMS[i]?.meal, mealKey = (a, b) => Ml.keyOf(...sameMeal(a, b));
export const byKind = (a, b) => (RANK[a] ?? 999) - (RANK[b] ?? 999);
// The workbench is sorted into these. Every recipe sits in exactly one.
export const SHELVES = {
  tools:   { name: 'Tools',       icon: 'hammer',  items: ['pack1', 'pack2', 'pack3', 'pack4', 'pack5', 'pack6', 'glass1', 'glass2', 'glass3', 'glass4', 'glass5', 'glass6', 'glass7', 'toolkit', 'dolly', 'hoe', 'can1', 'rod', 'rod1', 'rod2', 'rod3', 'net', 'bucket'], gear: ['tool', 'hoe', 'rod'], next: 'tool' },
  weapons: { name: 'Weapons',     icon: 'sword',   items: ['sling1'], gear: ['sword', 'sling'], next: 'sword', empty: 'New blades come from bars and what creatures drop.' },
  armor:   { name: 'Armor',       icon: 'coat',    items: ['coat', 'buckler', ...['iron', 'bronze', 'silver', 'stormite', 'moonsilver', 'emberite'].flatMap(k => [k + 'cap', k + 'coat'])], empty: 'The Dunes have what armor is made of.' },
  blocks:  { name: 'Blocks',      icon: 'plank',   items: ['plank', 'bridge', 'turf'] },
  decor:   { name: 'Decor', icon: 'flowers', items: ['fence', 'seat', 'flowers', 'banner', 'stonelamp', 'starlamp', 'hedge', 'campfire', 'pinwheel', 'scarecrow', 'birdbath', 'path', 'bustforeman', 'bustswallower', 'busttidecap', 'bustsnuffer', 'bustlongdark'] },
  house:   { name: 'House', icon: 'door', items: ['woodwall', 'wall', 'door', 'window', 'cot', 'mount', 'table', 'chair', 'bookcase', 'potplant', 'clock', 'tank', 'board', 'brick', 'claytile', 'rug'] },
  benches: { name: 'Stations', icon: 'bench',   items: ['bench', 'crate', 'trashcan', 'furnace', 'pot', 'kettle', 'runetable', 'trough', 'nest'] },
  machines: { name: 'Machines',   icon: 'recycler',    items: ['wellspring', 'pipe', 'dynamo', ...E.P_KINDS, 'picker', 'jar', 'kite', 'stormjar', 'lamp', 'petallamp'], empty: 'Beat bosses to learn machines.' },
  energy:  { name: 'Energy',      icon: 'bolt',    items: ['dynamo', 'mill', 'sun', 'tide', 'moon', 'stormjar', 'rod480', 'dawnheart', 'battery'], empty: 'Beat the Foreman to learn how to make power.' },
  cables:  { name: 'Cables',      icon: 'cable',   items: ['pipe', 'cable', 'cable4', 'cable16', 'bronzecable', 'bronzecable4', 'bronzecable16', 'steelcable', 'steelcable4', 'steelcable16', 'skycable', 'skycable4', 'skycable16', 'dawncable', 'dawncable4', 'dawncable16', 'voltcable', 'voltcable4', 'voltcable16', 'bronzewire', 'steelwire', 'skywire', 'dawnwire', 'voltwire', 'bare'], empty: 'Beat bosses to learn how to join machines up.' },
  vault:   { name: 'Vault',       icon: 'vault',   items: [...Jv.J_PARTS], secret: true }, // not there at all until something on it can be learned
  upgrades: { name: 'Upgrades',   icon: 'kitpot2', items: ['pot', 'furnace', 'dynamo', ...Object.keys(E.P_UPGRADES), 'picker', 'jar', 'kite'].flatMap(k => UPGRADES[k].map((_, v) => kitOf(k, v))), empty: 'Beat the Foreman to learn how to make machines better.' },
  travel:  { name: 'Travel',      icon: 'post',    items: ['rail', 'erail', 'motor', 'post', 'dock', 'homespark', 'gate', 'lighttower'], empty: 'Reach more islands to learn faster ways around.' },
  parts:   { name: 'Materials',   icon: 'stick',   items: ['plank', 'stick', 'gear', 'bracket', 'pane', 'cord', 'coil', 'sail', 'mirror', 'brazier', 'dawnkey'] },
  food:    { name: 'Food',        icon: 'bread',   items: [...Object.keys(Po.POTIONS), 'bread', 'cake'], empty: 'Grow some wheat first.' },
};
SHELVES.benches.items.splice(SHELVES.benches.items.indexOf('crate') + 1, 0, 'moonchest'); SHELVES.benches.items.splice(SHELVES.benches.items.indexOf('pot') + 1, 0, 'compressor'); SHELVES.upgrades.items.push(...UPGRADES.compressor.map((_, v) => kitOf('compressor', v))); SHELVES.upgrades.items.push(...UPGRADES.motor.map((_, v) => kitOf('motor', v))); SHELVES.food.items.push('wildseed'); SHELVES.decor.items.push('specimen');
SHELVES.upgrades.items.push(...UPGRADES.kettle.map((_, v) => kitOf('kettle', v))); SHELVES.machines.items.unshift(...Object.keys(A.A_CRAFT)); for (const k in A.A_UPGRADES) SHELVES.upgrades.items.push(...UPGRADES[k].map((_, v) => kitOf(k, v)));
SHELVES.upgrades.items.push(...UPGRADES.vault.map((_, v) => kitOf('vault', v))); SHELVES.parts.items.push('cloth', 'scale', 'compost', 'bait'); SHELVES.machines.items.push('glowlamp', 'prismlamp'); SHELVES.energy.items.push('evercore'); SHELVES.armor.items.splice(1, 0, 'scalecap', 'scalecoat');
for (const k in F.F_WAYS) CRAFT[k].or = [...(CRAFT[k].or || []), ...F.F_WAYS[k]]; SHELVES.parts.items.push('thread', 'glow'); Re.ways(CRAFT); SHELVES.parts.items.push(...Object.keys(Re.V_CRAFT)); SHELVES.armor.items.unshift(...Object.keys(Wo.WONDERS));
SHELVES.machines.items = SHELVES.machines.items.filter(i => !SHELVES.cables.items.includes(i) && !SHELVES.energy.items.includes(i));
if (!KIT_SHELF) delete SHELVES.upgrades;
export const MELT = 3; // seconds for ice to become a spring
export const REACH = 2.7; // how far you can mine
export const PLANT = { name: 'Sapling', cost: { sapling: 1 }, blurb: 'Grows into a tree on grass.' };
export const AUTO_REPLANT = 3; // after planting this many by hand, Wick replants without being told

export const RECIPES = { ...Fu.U_RECIPES, ...L.L_RECIPES, ...E.P_RECIPES,
  coal:   { name: 'Coal', in: { wood: 2 }, out: 'coal', secs: 4 },
  cooked: { name: 'Fish', in: { fish: 1, wood: 1 }, out: 'cooked', secs: 5 },
  copper: { name: 'Copper bar', in: { ore: 2, coal: 1 }, out: 'copper', secs: 4 },
  soup:   { name: 'Soup', in: { sunroot: 2, fish: 1 }, out: 'soup', secs: 5, mine: 'dunes' },
  salad:  { name: 'Salad', in: { saltleaf: 2, melon: 1 }, out: 'salad', secs: 5, mine: 'reef' },
  bake:   { name: 'Bake', in: { windbean: 2, bread: 1 }, out: 'bake', secs: 5, mine: 'peaks' },
  pie:    { name: 'Pie', in: { frostberry: 2, bread: 1 }, out: 'pie', secs: 5, mine: 'frost' },
  // at = the machine that makes it, n = how many come out. hot = only electricity gets a foundry that hot. Iron melts far above copper and tin.
  // pot = how good the foundry must be: 1 bronze electric, 2 steel electric. Each one opens the next metal.
  bronze: { name: 'Bronze', in: { copper: 1, tin: 1, coal: 1 }, out: 'bronze', n: 2, secs: 6, at: 'pot', needs: 'marsh' },
  skysteel: { name: 'Skysteel', in: { steel: 2, stormite: 1 }, out: 'skysteel', n: 2, secs: 6, at: 'pot', needs: 'ppit', hot: true, pot: 2 },
  // Only the crucible's own fire is hot enough. Once its keepers are beaten, any foundry can borrow it.
  dawnmetal: { name: 'Dawnmetal', in: { moonsilver: 1, rime: 1, emberite: 1 }, out: 'dawnmetal', secs: 6, at: 'pot', needs: 'epit', lock: 'crucible' },
  // For machines only, like steel and skysteel. Each tier of pot opens the metal of the next.
  voltsteel: { name: 'Voltsteel', in: { dawnmetal: 1, pearlsteel: 1, stormglass: 1 }, out: 'voltsteel', n: 2, secs: 8, at: 'pot', needs: 'sden', hot: true, pot: 4 },
  moonsilver: { name: 'Moonsilver', in: { silver: 1, petal: 2 }, out: 'moonsilver', secs: 6, at: 'pot', needs: 'garden', hot: true, pot: 2 },
  steel:  { name: 'Steel', or: 'seedsteel', in: { iron: 1, coal: 1, oil: 1 }, carbon: true, out: 'steel', secs: 6, at: 'pot', needs: 'bar', hot: true, pot: 1 },
  seedsteel: { name: 'Steel', of: 'steel', in: { iron: 1, coal: 1, seedoil: 2 }, carbon: true, out: 'steel', secs: 6, at: 'pot', needs: 'bar', hot: true, pot: 1 }, // the other way to make steel, behind the same button
  glass:  { name: 'Glass',      in: { sand: 2, coal: 1 }, out: 'glass', secs: 4, needs: 'dunes' },
};
for (const k in METALS) if (!METALS[k].old) RECIPES[k] = { name: METALS[k].name + ' bar', in: { [METALS[k].ore]: 2, coal: 1 }, out: k, secs: METALS[k].secs, needs: METALS[k].needs };
// Silver wants more heat than a coal fire. Only an electric furnace with power reaching it melts silver, so power comes before silver, and silver before steel.
RECIPES.silver = { ...RECIPES.silver, in: { [METALS.silver.ore]: 2 }, hot: true, pot: 1 };

export const baseOf = k => RECIPES[k]?.of || k; // the recipe as the player knows it
export const waysOf = k => [baseOf(k), RECIPES[baseOf(k)]?.or].filter(Boolean); // in the order they are used up
export const EITHER = new Map(Object.values(RECIPES).filter(r => r.or).map(r => [r.in, RECIPES[r.or].in])); // what may be paid instead, for anything that shows a cost
export const STEEL_OIL = 20; // seed oil that pipes and kites leave for steel, enough for ten bars

export const TOOLS = [
  { name: 'Bare hands',   dmg: 1, cost: {}, blurb: '' },
  { name: 'Wooden pickaxe', uses: 60, fix: 'plank', dmg: 1, cost: { plank: 3, stick: 2 }, blurb: 'Now you can break stone.' },
  { name: 'Stone pickaxe', uses: 130, fix: 'stone', dmg: 2, cost: { stone: 3, stick: 2 }, blurb: 'Twice as strong. Breaks coal, copper and cacti.' },
  { name: 'Copper pickaxe', uses: 200, fix: 'copper', dmg: 3, cost: { copper: 3, stick: 2, dust: 2 }, needs: 'quarry', blurb: 'Breaks iron, and stone faster.' },
  { name: 'Iron pickaxe', uses: 300, fix: 'iron', dmg: 5, cost: { iron: 3, stick: 2, core: 2 }, needs: 'pit', blurb: 'Breaks tin.' },
  { name: 'Bronze pickaxe', uses: 400, fix: 'bronze', dmg: 7, cost: { bronze: 3, stick: 2, amber: 2 }, needs: 'marsh', blurb: 'Breaks silver.' },
  { name: 'Silver pickaxe', uses: 600, fix: 'silver', dmg: 10, cost: { silver: 3, stick: 2, shell: 2 }, sweep: { near: 1, part: .5 }, needs: 'flats', blurb: 'Breaks stormite. Also chips the four blocks beside.' },
  { name: 'Stormite pickaxe', uses: 800, fix: 'stormite', dmg: 13, reach: 2, cost: { stormite: 3, stick: 2, feather: 2 }, sweep: { near: 1, part: 1 }, needs: 'ppit', blurb: 'Breaks rime. Hits the four blocks beside too, and reaches 2 tiles farther.' },
  { name: 'Rime pickaxe', uses: 1000, fix: 'rime', dmg: 18, reach: 2, cost: { rime: 3, stick: 2, frostcore: 2 }, sweep: { near: 2, part: 1 }, needs: 'fpit', blurb: 'Breaks emberite. Hits all eight blocks around.' },
  { name: 'Emberite pickaxe', uses: 1100, fix: 'emberite', dmg: 21, reach: 2, cost: { emberite: 3, stick: 2, embercore: 2 }, sweep: { near: 2, part: 1 }, needs: 'ember', blurb: 'Hits all eight blocks around, and harder than rime.' },
];

// A metal that makes a pickaxe or armor makes a blade too. Steel and skysteel are for machines only.
// side: a blade you can skip. nextBlade is the next one that counts, askBlade the one to name when something takes blade n.
// Blades have tiers of their own. A creature shrugs off anything below its own tier.
export const SWORDS = [
  { name: 'Bare hands', dmg: 1, cost: {} },
  { name: 'Copper blade', uses: 100, fix: 'copper', dmg: 2, cost: { copper: 2, stick: 1 }, needs: 'quarry', blurb: 'Shades feel this one.' },
  { name: 'Iron blade', uses: 150, fix: 'iron', dmg: 4, cost: { iron: 2, stick: 1 }, needs: 'pit', blurb: 'Breaks a brute\u2019s shield.' },
  { name: 'Bronze blade', uses: 190, fix: 'bronze', dmg: 5, cost: { bronze: 2, stick: 1 }, needs: 'marsh', blurb: 'Hits harder than iron, and lasts longer.' },
  { name: 'Silver blade', uses: 225, fix: 'silver', dmg: 6, reach: .6, cost: { silver: 2, stick: 1 }, needs: 'bar', blurb: 'Reaches further, and slips under a shell.' },
  { name: 'Moonsilver blade', uses: 450, fix: 'moonsilver', dmg: 9, reach: .6, side: true, tier: 5, share: .75, mana: 1, cost: { moonsilver: 3, stick: 1 }, needs: 'garden', blurb: 'Each creature it beats gives back 1 mana. Hits at least 75% as hard as your best blade.' },
  { name: 'Stormite blade', uses: 500, fix: 'stormite', dmg: 10, reach: .6, arc: { every: 4, n: 1, far: 4, part: .5 }, cost: { stormite: 2, stick: 1 }, needs: 'ppit', blurb: 'Every fourth swing, a spark jumps on to one more creature.' },
  { name: 'Rime blade', uses: 550, fix: 'rime', dmg: 11, reach: .6, snare: 1.2, cost: { rime: 2, stick: 1 }, needs: 'fpit', blurb: 'Small creatures it cuts move at half speed for a moment.' },
  { name: 'Emberite blade', uses: 600, fix: 'emberite', dmg: 13, reach: .6, spread: 2.4, cost: { emberite: 2, stick: 1 }, needs: 'ember', blurb: 'Its fire jumps to everything nearby.' },
];
// uses = blocks broken or hits landed before a tool is worn out. Better material, longer life.
// Worn out never means gone: it works at a third of the speed without its special ability until you mend it with one 'fix'.
// Every pickaxe and blade is an item of its own: tool3 is the third pickaxe, sword1 the first blade.
for (const [k, L] of [['tool', TOOLS], ['sword', SWORDS]]) L.forEach((T, n) => { if (n) ITEMS[k + n] = { name: T.name, gear: k, n }; });
// The bag: 7 slots in the hotbar and 3 rows of 7 behind it. Each kind of thing takes one slot, however many you have.
// Backpacks grow it, one row at a time. SLOTS is what a storage chest holds.
export const HOT = 7, SLOTS = HOT * 4, CRATE_NEAR = 8;
export const PACKS = [
  { slots: HOT * 3 },
  { name: 'Satchel', slots: HOT * 4, in: { fibre: 20, copper: 4 }, needs: 'quarry' },
  { name: 'Corded backpack', slots: HOT * 5, in: { cord: 4, tin: 6 }, needs: 'dunes' },
  { name: 'Sailcloth backpack', slots: HOT * 6, in: { cloth: 4, silver: 6 }, needs: 'bar' },
  { name: 'Moonpetal backpack', slots: HOT * 7, in: { cloth: 6, moonsilver: 6, petal: 6 }, needs: 'garden' },
  { name: 'Cinder backpack', slots: HOT * 8, in: { cord: 6, emberite: 8, embercore: 4 }, needs: 'ember' },
  { name: 'Captain’s duffel', slots: HOT * 9, in: { cloth: 8, pearlsteel: 8, tarrope: 6 }, needs: 'fhold' }];
PACKS.forEach((P, n) => { if (n) { ITEMS['pack' + n] = { name: P.name, pack: n }; CRAFT['pack' + n] = { in: P.in, n: 1, needs: P.needs, once: true }; } });
GLASSES.forEach((P, n) => { if (n) { ITEMS['glass' + n] = { name: P.name, glass: n }; CRAFT['glass' + n] = { in: P.in, n: 1, needs: P.needs, plans: P.plans, once: true }; } }); // js/spells.js
RODS.forEach((P, n) => { if (n) { ITEMS['rod' + n] = { name: P.name, rod: n }; CRAFT['rod' + n] = { in: P.in, n: 1, needs: P.needs, once: true }; } });
export const GEAR = { ...C.CAN_GEAR, hoe: { name: 'Hoe', uses: 60, fix: 'plank' }, rod: { name: 'Fishing rod', uses: 60, fix: 'plank' } };

// Skills and classes are in skills.js.
export * from './skills.js';
// A sunken chest holds two bars of a metal you already know.
export const CHEST = { odds: .12, n: 2, metals: ['iron', 'tin', 'silver', 'stormite'] };
export const FISH = { xp: 5, wait: [2.5, 6], bite: 1.3, pity: 4 };
// What Wick wears has its own row above the bag and takes up none of its slots. gift: found for good on a small islet, always on.
export const OUTFIT = {
  cap:   { name: 'Cap', does: 'One extra heart.', none: 'Beat the Foreman and reach the Dunes to learn to make one. It adds a heart.' },
  coat:  { name: 'Armor', does: 'Two extra hearts.', none: 'Reach the Dunes to learn to make a Thick coat. It adds two hearts.' },
  shield: { name: 'Shield', does: 'Hold Guard to take a heart off a blow. Just in time, the blow does nothing.', none: 'Beat the Foreman and reach the Dunes to learn to make a buckler.' },
  scarf: { name: 'Scarf', does: 'Just for looks. Hidden places hold more colours.' },
  boots: { name: 'Boots',  gift: 'boots', none: 'Something for your feet waits on a small islet north-west of Home.' },
  reach: { name: 'Gloves', gift: 'reach', none: 'Something for your hands waits on a small islet.' },
  charm: { name: 'Charm',  gift: 'charm', none: 'A small islet up north holds a lucky one.' },
  keep: { name: 'Keepsake', does: '', none: 'Beat a boss a second time and it leaves something behind.' },
  pack: { name: 'Pack', none: 'Reach the Quarry, then make a Satchel at a workbench for one more row in your bag.' },
  seeds: { name: 'Pouch',  gift: 'seeds', none: 'A small islet up north holds something for growing things.' },
};
export const HEARTS = 5, COAT = 2, CAP = 1; // a coat and a cap add this many, whatever they are made of
// Armor sets. Better metal never means more hearts, it means another power, and the power works only while cap and coat match.
export const SETS = { ...L.L_SETS,
  iron:    { name: 'Iron', needs: 'dunes', plans: 'foreman', drop: 'core', power: 'Hold on', does: 'With two hearts or fewer, no hit takes more than one.' },
  bronze:  { name: 'Bronze', needs: 'marsh', drop: 'amber', power: 'Vein fury', does: 'Break an ore, and your next blade hit within 10 seconds lands twice as hard.', secs: 10, times: 2 },
  silver:  { name: 'Silver', needs: 'flats', drop: 'shell', power: 'Cutting dash', does: 'Dashing through a creature strikes it. Needs Dash.', boss: .5 },
  stormite: { name: 'Stormite', needs: 'ppit', drop: 'feather', power: 'Skipping stones', does: 'Every sling shot jumps to one more creature close by, at half strength.', near: 3 },
  moonsilver: { name: 'Moonsilver', needs: 'garden', drop: 'petal', power: 'Moon guard', does: 'A perfectly timed guard gives back one heart.', every: 8 },
  emberite: { name: 'Emberite', needs: 'epit', drop: 'embercore', power: 'Untouched', does: 'Go 10 seconds without being hit, and your blade lands half again as hard.', secs: 10, times: 1.5 },
};
// Everything that goes in a worn slot. In a set's name order, so the last one owned is the newest.
export const ARMOR = { coat: { slot: 'coat' }, buckler: { slot: 'shield' } }, WORN_IN = ['cap', 'coat', 'shield', 'keep'];
// A sling hits from afar, slowly and safely: hold it and stand still. tier = the hardest creature it can hurt. Each throw takes a stone.
export const SLING = { range: 5, every: .7, still: .25, ammo: 'stone' };
export const SLINGS = [null,
  { name: 'Sling', dmg: 2, tier: 2, uses: 150, fix: 'tin', needs: 'dunes', cost: { tin: 2, cord: 1, stick: 2 }, blurb: 'Hold it and stand still to throw stones.' },
  { name: 'Silver sling', dmg: 3, tier: 4, uses: 225, fix: 'silver', needs: 'bar', cost: { silver: 2, cord: 1, stick: 2 }, blurb: 'Hard enough for shellbacks, once they open.' },
  { name: 'Moonsilver sling', dmg: 5, tier: 5, uses: 450, fix: 'moonsilver', needs: 'garden', cost: { moonsilver: 2, cord: 1, stick: 2 }, blurb: 'Old shadows feel these stones.' },
  { name: 'Emberite sling', dmg: 7, tier: 8, share: .5, uses: 600, fix: 'emberite', needs: 'epit', cost: { emberite: 2, cord: 1, stick: 2 }, blurb: 'Its stones burn. Hits at least 50% as hard as your best blade.' }];
SLINGS.forEach((T, n) => { if (n) { ITEMS['sling' + n] = { name: T.name, gear: 'sling', n }; CRAFT['sling' + n] = { in: T.cost, n: 1, needs: T.needs, once: true }; } });
// A glass or a sling with a share grows with the best blade made so far, and hurts whatever that blade can.
export const grown = (G, n) => G?.share ? { ...G, tier: Math.max(G.tier, n), dmg: Math.max(G.dmg, Math.round(G.share * (SWORDS[n]?.dmg || 0))) } : G || null;
// A buckler never wears out. up = seconds it stays raised, perfect = how early a blow must land to do nothing at all, late = the same for a guest, whose blows arrive late.
export const MIRROR_SECS = 1; // how long Wick holds still before the Magic mirror takes him Home
export const SHIELD = { up: .6, perfect: .25, late: .35, again: 3.5, less: 1, stun: 2, near: 7 };
ITEMS.buckler = { name: 'Buckler' }; CRAFT.buckler = { in: { iron: 4, plank: 4, core: 1 }, n: 1, needs: 'dunes', plans: 'foreman', once: true };
for (const k in SETS) for (const slot of ['cap', 'coat']) { const S = SETS[k], n = slot === 'cap' ? 1 : 2; ARMOR[k + slot] = { slot, set: k }; ITEMS[k + slot] = { name: `${S.name} ${slot}` }; CRAFT[k + slot] = { in: { [k]: n * 2, [S.drop]: n }, n: 1, needs: S.needs, ...(S.plans ? { plans: S.plans } : {}), once: true }; }
for (const slot in L.SCALES) CRAFT['scale' + slot].in.scale = L.SCALES[slot];
// blade = the lowest blade tier that hurts it. drop = [item, how many].
export const WORN = 3; // a worn-out tool or blade takes this many times longer
// Combat locks: an ore stays sealed until enough of one creature is beaten in its patch. The count never resets.
export const LOCKS = {
  ironore: { isle: 'pit', foe: 'snuff', n: 4, name: 'The iron seam', what: 'shades' },
  tinore:  { isle: 'dpit', foe: 'spitter', n: 5, name: 'The tin pit', what: 'spitters' },
  wreck:   { isle: 'flats', foe: 'shellback', n: 5, name: 'The wreck', what: 'shellbacks' },
  stormore: { isle: 'ppit', foe: 'moth', n: 6, name: 'The storm ledge', what: 'gale moths' },
  // This one holds a boss shut instead of an ore.
  court:   { isle: 'garden', foe: 'nshade', n: 8, name: 'The Lamp Court', what: 'night shades', boss: 'snuffer', done: 'Something south of the garden can hear you now.' },
  rimeore: { isle: 'fpit', foe: 'icebound', n: 6, name: 'The ice wall', what: 'the icebound' },
  crucible: { isle: 'epit', foe: 'cinder', n: 6, name: 'The crucible', what: 'cinders', done: 'Foundries can now make dawnmetal.' },
};
// Bosses. Each sleeps in its own arena until you come near with the right blade, and holds one piece
// that a beacon repair needs. set: how long before a charge its line is fixed; until then it keeps turning to face you, turn radians a second. crack = the only moments when hits count in full.
// Every creature helped, shrine finished and mine cleared lights a lamp by the beacon, 22 in all. A boss only wakes for so many. Any mix counts.
export const LAMPS = { swallower: 2, tidecap: 5, snuffer: 8, greenkeeper: 14, keelback: 16, longdark: 17 };
// Bosses. Their big blows take FOES[..].dmg hearts, everything else one. Below half they rage: warnings are RAGE times as long, and each has a
// new trick. Every blow still shows on the ground first.
export const RAGE = .8, RUBBLE = { r: .95, secs: 1.15 };
// Each boss's later moves. at: shares of health left when it happens. See moves.js.
export const MOVES = {
  ring: { r: .72, gap: .75, stray: 1, at: [[2.7, 1.25, 12], [1.35, 1.8, 7], [0, 2.35, 1]] }, // [tiles from you, seconds, how many]
  rows: { r: .85, gap: 1.7, at: [[4, 1.15], [2.4, 1.75], [.8, 2.35]] },                    // [tiles from the middle, seconds]
  toss: { below: .65, every: 3, lift: .7, r: 1.25, secs: 1.1, dmg: 2, keep: 2, after: .15 },            // the Foreman throws a boulder; where it lands, it stays. after: he charges while it falls
  bite: .9, // its warning in a rematch, as a share of the full one
  eggs: { kind: 'egg', at: [.66, .33], n: 2 }, sink: { r: 1.4, secs: 7 }, slabBack: 7,      // the Dune Swallower
  // False mounds. below: share of health left, n: how many. off: how far from you each one aims, so they surround you and never stack. again: in a rematch, where they bite too.
  mounds: { at: [{ below: .85, n: 1 }, { below: .5, n: 3 }], again: 3, from: 3.4, off: 2.3, pace: .85 },
  pearls: { kind: 'tpearl', at: [.66, .33], n: 2 }, bubbles: .75,                           // Old Tidecap; bubbles below this share
  dusk: { at: [.6, .3], again: [.8, .5, .2], r: [2.4, 1.3], secs: 6, near: 1.3, hold: 2.6, grace: 1, stun: 3 }, // the Snuffer
  last: { every: 1.1, rest: 1.3 }, thud: { from: 11, every: 1.5 },
};
// Hearts taken by a boss's main blows and its small ones, and how much faster its warnings run. Bosses before Topplestone are not in here and stay as they are.
export const FIERCE = {
  topplestone: { big: 3, small: 2, pace: 1 }, snuffer: { big: 3, small: 2, pace: 1.15 }, hushfang: { big: 4, small: 2, pace: 1 }, greenkeeper: { big: 4, small: 2, pace: 1.08 }, keelback: { big: 4, small: 2, pace: 1.04 },
  longdark: { big: 4, small: 2, pace: 1.05 }, stormcrown: { big: 4, small: 2, pace: 1.06 }, twinswan: { big: 5, small: 2, pace: 1.08 }, darksun: { big: 5, small: 3, pace: 1.08 } };
export const bites = (kind, n) => { const Z = FIERCE[kind]; return Z ? n > 1 ? Z.big : Z.small : n; };
export const BOSSES = {
  foreman: { isle: 'yard', piece: 'pin', tag: 'Make it run into a boulder', rocks: [[25, 21], [29, 21], [25, 26], [29, 26]], rockBack: 8, armour: .25, open: 3.5, lane: .9, run: 10.5, ring: 2.4, warn: 1.05, set: .55, turn: 5, full: ['open'] },
  swallower: { isle: 'basin', piece: 'eye', tag: 'Lead it under a stone slab', slabs: [[12, 24], [17, 23], [15, 29]], armour: 1, open: 3.5, up: 1.5, ring: 1.7, warn: 1.05, spit: 1.05, blot: .95, full: ['open', 'up', 'spit'] },
  tidecap: { isle: 'shoal', piece: 'bell', tag: 'Dodge the claw, then strike', armour: 0, open: 2.8, warn: 1.05, tide: 7, slow: .55, full: ['open'] },
  topplestone: { isle: 'crag', piece: 'singstone', tag: 'Hit the stone that glows', armour: .05, warn: 1.15, full: ['open'] }, // topple.js
  // Hits count for more the more lamps are lit. Its breath puts lamps out; stand by one to light it again.
  snuffer: { isle: 'court', piece: 'nheart', tag: 'Keep the lamps lit', lock: 'court', lamps: [[29, 150], [35, 150], [29, 156], [35, 156]], relight: 1, by: [.25, .5, .75, 1, 1], armour: 1, warn: .8, blow: [1.05, .95], hold: .5, aim: [.9, .8], cone: 4.6, wide: .5, lane: .9, run: 11.5, rest: .9, calm: [.6, .4], helpers: 2, full: [],
    gulp: .9, puts: [2, 3], first: 3.6, every: 3.2, cold: 1.6 }, // hold: how much longer it keeps some breaths in. gulp: how long it draws the light in, puts: how many lamps go out at once (more in a rage). first, every: when a dark lamp's corner is struck, cold: how long that shows
  hushfang: { isle: 'still', piece: 'huntclaw', tag: 'Don\u2019t move when it stares', armour: .05, warn: 1.1, full: ['open'] }, // hush.js
  // Everything so far, one after another. Each part borrows an earlier fight; losing keeps the part you reached.
  // It only wakes for the Dawn key. The key is shown, not spent.
  longdark: { isle: 'last', key: 'dawnkey', piece: 'firstlight', tag: '', parts: [
    { as: 'foreman', tag: 'It hates stone. Don\u2019t step back where it ran', rocks: [[19, 187], [25, 187], [19, 193], [25, 193]], rockBack: 8, armour: .25, open: 3.5, lane: .9, run: 10.5, ring: 2.4, warn: 1.05, set: .55, turn: 5, full: ['open'] },
    { as: 'tidecap', tag: 'It strikes from every side. Then its heart shows', armour: 0, open: 2.8, warn: 1.05, tide: 7, full: ['open'] },
    { as: 'halo', tag: 'Draw your light around it', armour: .2, ring: 2.1, warn: .9, full: ['open'] }, // halo.js
    { as: 'last', tag: 'It is almost out. So are you', armour: .35, ring: 2.4, warn: 1.05, full: ['slam', 'rest'] }] },
};
export const FOES = {
  snuff:   { name: 'Shade', blade: 1, hp: 6, speed: 1.9, dmg: 1, wind: .75, rest: 1.1, drop: ['dust', 1], xp: 6 },
  brute:   { name: 'Brute', blade: 2, hp: 20, speed: 1.2, dmg: 2, wind: 1, rest: 2, drop: ['core', 2], xp: 20, big: true, shield: 3, spares: 2 }, // spares: it leaves anyone with a weaker blade than this alone
  spitter: { name: 'Spitter', blade: 2, hp: 10, speed: 1.3, dmg: 1, wind: 1.1, rest: 1.4, drop: ['amber', 1], xp: 12, lob: 6 },
  foreman: { name: 'The Foreman', blade: 2, hp: 140, speed: 1.6, dmg: 2, big: true, boss: true, size: .7, drop: ['pin', 1], xp: 80 },
  swallower: { name: 'The Dune Swallower', blade: 2, hp: 200, speed: 3.1, dmg: 2, big: true, boss: true, size: .6, drop: ['eye', 1], xp: 100 },
  tidecap: { name: 'Old Tidecap', blade: 4, hp: 360, speed: 1.1, dmg: 2, big: true, boss: true, size: .8, drop: ['bell', 1], xp: 120 },
  // Shut tight until it has lunged.
  shellback: { name: 'Shellback', blade: 4, hp: 24, speed: 1.3, dmg: 1, wind: .9, rest: 2.2, drop: ['shell', 1], xp: 14, shell: true },
  // Leaves a patch of ice where it lands.
  icebound: { name: 'Icebound', blade: 5, hp: 45, speed: 1.2, dmg: 1, wind: 1, rest: 1.6, drop: ['frostcore', 1], xp: 20, big: true, ice: { r: 1.7, secs: 4 } },
  // Bursts a second after it falls.
  cinder:  { name: 'Cinder', blade: 8, hp: 52, speed: 1.8, dmg: 1, wind: .9, rest: 1.3, drop: ['embercore', 1], xp: 22, burst: 1.6 },
  longdark: { name: 'The Long Dark', blade: 10, hp: 6000, speed: 1.8, dmg: 4, big: true, boss: true, size: .9, drop: ['firstlight', 1], xp: 200 },
  topplestone: { name: 'Topplestone', blade: 5, hp: 900, speed: 1.5, dmg: 3, big: true, boss: true, size: .8, drop: ['singstone', 1], xp: 140 },
  hushfang: { name: 'Hushfang', blade: 7, hp: 1000, speed: 2.2, dmg: 4, big: true, boss: true, size: .8, drop: ['huntclaw', 1], xp: 170 },
  snuffer: { name: 'The Snuffer', blade: 5, hp: 1100, speed: 1.7, dmg: 3, big: true, boss: true, size: .7, drop: ['nheart', 1], xp: 150 },
  // Things a boss leaves lying about. They never move.
  egg:    { name: 'Sand egg', blade: 1, hp: 8, speed: 0, dmg: 0, still: true, big: true, hatch: 8, into: 'spitter', drop: ['dust', 1], xp: 0 },
  tpearl: { name: 'Tide pearl', blade: 1, hp: 1, speed: 0, dmg: 0, still: true, big: true, plate: 3, feeds: .008, drop: ['dust', 1], xp: 0 },
  // Its wingbeat throws you back. It can't throw you off an edge.
  moth:    { name: 'Gale moth', blade: 4, hp: 18, speed: 2.1, dmg: 1, wind: .9, rest: 1.3, drop: ['feather', 1], xp: 16, push: 3 },
  nshade:  { name: 'Night shade', blade: 4, hp: 24, speed: 2, dmg: 1, wind: .8, rest: 1.2, drop: ['petal', 2], xp: 16, twice: .6 },
  elder:   { name: 'Elder shade', blade: 1, hp: 24, speed: 1.35, dmg: 2, wind: .95, rest: 1.5, drop: ['spark', 3], xp: 18, big: true },
};

for (const id of KIN_ON) for (const k in KIN[id]) FOES[k] = KIN[id][k];

// The beacon. Its light is the edge of the buildable world.
export const LIGHT = [36, 66, 84, 112, 165, 270, 275];
// Light towers: how far each one lights, the repair that brings the first, and how far their light stays from places the beacon has not reached.
// BONUS: how many more towers than one a repair, from that repair on.
export const TOWER = { r: 15, from: 3, gap: 10, BONUS: [5, 6] };
export const REPAIRS = [
  { el: 'earth', name: 'The earth frame', cost: { gear: 4, bracket: 4, stone: 15, pin: 1 }, blurb: 'For Earth. Its light will reach the Dunes.' },
  { el: 'water', name: 'The water lens', cost: { pane: 4, cord: 3, gear: 2, tin: 2, waterbucket: 1, eye: 1 }, blurb: 'For Water. Its light will reach the Hollow.' },
  { el: 'wind', name: 'The wind coil', cost: { stone: 200, copper: 60, coil: 4, sail: 2, shell: 3, bell: 1 }, blurb: 'For Wind. Its light will reach the Windy Peaks and the Night Garden.' },
  { el: 'moon', name: 'The moon mirror', cost: { stone: 300, copper: 80, iron: 60, mirror: 4, petallamp: 2, singstone: 1, nheart: 1 }, blurb: 'For Moon. Its light will reach the Frost and the Ember.' },
  { el: 'fire', name: 'The fire ring', cost: { huntclaw: 1, stone: 300, copper: 100, iron: 80, steel: 8, mast: 4, brazier: 4 }, blurb: 'For Fire. Its light will reach the Greenwild and the Sunken Fleet.' },
  { el: 'light', name: 'The dawn light', cost: { greenheart: 1, shiplamp: 1, firstlight: 1, stone: 400, copper: 120, iron: 120, steel: 10, lens: 4 }, blurb: 'For Light. Relights the beacon for good.' },
];
// The beacon's seven lights, in the order they come on. The last has no repair: it comes on when the Dark Sun is beaten.
export const GLOWS = [...REPAIRS.map(r => r.el), 'dark'];

// The opening follows classic skyblock: an L of grass, one tree, one chest.
export const SPAWN = { x: 20.5, y: 59.6 };
export const HOME = { tree: [20, 56], chest: [24, 59], lava: [21, 59], spring: [23, 59], big: 6, saplings: 2, wild: [[19, 60], [22, 58], [19, 55], [24, 58]] };
export const BEACON = { x: 22, y: 50 };
export const ISLANDS = {
  home:   { name: 'Home',       cx: 21, cy: 58, rects: [[19, 55, 3, 6], [22, 58, 3, 3]], kind: 'turf', nodes: {} },
  beacon: { name: 'The beacon', cx: 22, cy: 50, rects: [[21, 49, 3, 3]], kind: 'rock', nodes: {} },
  quarry: { name: 'The Quarry', cx: 28, cy: 35, rx: 5.6, ry: 4.4, kind: 'rock', nodes: { ore: 6, coal: 5, rock: 4 } },
  dunes:  { name: 'The Dunes',  cx: 15, cy: 14, rx: 6.4, ry: 5.0, kind: 'sand', nodes: { dune: 8, cactus: 6 } },
  // Later islands are grown separately, so adding one never moves the older ones.
  reef:   { name: 'The Reef',   cx: 15, cy: 79, rx: 5.6, ry: 3.9, kind: 'reef', nodes: { coral: 4 }, late: true },
  hollow: { name: 'The Hollow', cx: 25, cy: 105, rx: 8.2, ry: 6.0, kind: 'gloom', nodes: {}, late: true, foes: { snuff: 4, elder: 1 }, drop: { snuff: ['spark', 1] } },
  // Dark patches at the edge of an island. Creatures never leave them.
  pit:    { name: 'The Dark End', cx: 39, cy: 34, rx: 4.2, ry: 4.4, kind: 'gloom', nodes: { ironore: 5, coal: 1 }, late: 2, foes: { snuff: 3, brute: 1 }, after: 'brute' },
  dpit:   { name: 'The Dune Hollow', cx: 25, cy: 13, rx: 4.6, ry: 4.2, kind: 'gloom', nodes: { tinore: 5 }, late: 2, foes: { spitter: 3, snuff: 1 } },
  yard:   { name: 'The Foreman\u2019s Yard', cx: 27, cy: 24, rx: 4.5, ry: 5.5, rects: [[24, 19, 7, 11], [23, 20, 9, 9]], kind: 'rock', nodes: {}, late: 2, foes: { foreman: 1 }, boss: 'foreman' },
  basin:  { name: 'The Sand Basin', cx: 15, cy: 26, rx: 4.5, ry: 5.5, rects: [[12, 21, 7, 11], [11, 22, 9, 9]], kind: 'sand', nodes: {}, late: 2, foes: { swallower: 1 }, boss: 'swallower' },
  marsh:  { name: 'The Marsh', cx: 36, cy: 91, rx: 5.4, ry: 4.6, kind: 'marsh', nodes: { clay: 6, reed: 7 }, late: 2 },
  bar:    { name: 'The Silver Isle', cx: 9, cy: 71, rx: 4.4, ry: 2.7, kind: 'reef', nodes: { silverore: 6 }, late: 2 },
  flats:  { name: 'The Shell Flats', cx: 27, cy: 79, rx: 4.6, ry: 4.2, kind: 'gloom', nodes: { wreck: 4 }, late: 2, foes: { shellback: 3 } },
  shoal:  { name: 'The Shoal', cx: 8, cy: 92, rx: 4.5, ry: 5.5, rects: [[5, 87, 7, 11], [4, 88, 9, 9]], kind: 'reef', nodes: {}, late: 2, foes: { tidecap: 1 }, boss: 'tidecap' },
  peaks:  { name: 'The Windy Peaks', cx: 11, cy: 135, rx: 5.6, ry: 4.6, kind: 'peak', nodes: { rock: 5, coal: 4 }, late: 2, gust: { every: 10, warn: 1, push: 2 } },
  garden: { name: 'The Night Garden', cx: 32, cy: 141, rx: 7, ry: 5.2, kind: 'gloom', nodes: { nightbud: 8 }, late: 2, foes: { nshade: 4 } },
  ppit:   { name: 'The Storm Ledge', cx: 9, cy: 143, rx: 4.6, ry: 4, kind: 'gloom', nodes: { stormore: 5 }, late: 2, foes: { moth: 3 } },
  court:  { name: 'The Lamp Court', cx: 32, cy: 153, rx: 4.5, ry: 5.5, rects: [[29, 148, 7, 11], [28, 149, 9, 9]], kind: 'gloom', nodes: {}, late: 2, foes: { snuffer: 1 }, boss: 'snuffer' },
  frost:  { name: 'The Frost', cx: 11, cy: 166, rx: 5.6, ry: 4.6, kind: 'frost', nodes: { rock: 4, coal: 5 }, late: 2, cold: { after: 20, slow: .7 } },
  fpit:   { name: 'The Ice Hollow', cx: 9, cy: 174, rx: 4.6, ry: 4, kind: 'gloom', nodes: { rimeore: 5 }, late: 2, foes: { icebound: 3 } },
  ember:  { name: 'The Ember', cx: 31, cy: 172, rx: 6, ry: 4.8, kind: 'ash', nodes: { emberore: 6, coal: 3 }, late: 2, vents: { every: 3, warn: 1.1, r: .75 } },
  epit:   { name: 'The Crucible', cx: 38, cy: 180, rx: 4.4, ry: 4, kind: 'gloom', nodes: {}, late: 2, foes: { cinder: 3 } },
  last:   { name: 'The Last Dark', cx: 22, cy: 190, rx: 4.5, ry: 5.5, rects: [[19, 185, 7, 11], [18, 186, 9, 9]], kind: 'gloom', nodes: {}, late: 2, foes: { longdark: 1 }, boss: 'longdark' },
};
for (const id of KIN_ON) for (const k in KIN[id]) if (KIN[id][k].n) ISLANDS[id].foes[k] = KIN[id][k].n;
// Chests that hold supplies rather than a lasting gift.
export const CHESTS = [{ id: 'oasis', cx: 16, cy: 13, give: { melonseed: 3 }, name: 'The sand chest', blurb: 'Melon seeds, for your garden.' }];
// Off-route islets. Each chest holds one lasting gift.
export const ISLETS = [
  { id: 'boots', cx: 10, cy: 45, kind: 'turf', gift: 'Cloud boots',   blurb: 'You walk a third faster.' },
  { id: 'reach', cx: 37, cy: 44, kind: 'turf', gift: 'Long gloves',   blurb: 'You gather from farther away.' },
  { id: 'charm', cx: 35, cy: 23, kind: 'rock', gift: 'Lucky charm',   blurb: 'Everything you gather gives one extra.' },
  { id: 'seeds', cx: 8,  cy: 28, kind: 'turf', gift: 'Seed pouch',    blurb: 'Everything regrows twice as fast.' },
];

// Wick never speaks.
export const HERO = 'Wick';

// Ten hidden places on ground you have already crossed. Each opens with something you only have later, and holds one wordless picture and a scarf colour.
// pic: which picture. under: it sits in the cliff below that island. need: a pickaxe, a blade, a way of travelling set up close by, a boss beaten, or the ending.
export const SECRETS = {
  quarry: { name: 'The flooded shaft', off: [2, -3],  pic: 0, need: { tool: 5 },        scarf: 'Deep blue',  tone: ['#23447a', '#3d6fb5', '#8ab4ee'] },
  reef:   { name: 'The sunken bell',   off: [-3, -1], pic: 1, need: { near: 'dock' },   scarf: 'Sea green',  tone: ['#1f6b52', '#36a07a', '#8fe0b8'] },
  marsh:  { name: 'The hidden nest',   off: [-3, -2], pic: 2, need: { near: 'gate' },   scarf: 'Moss',       tone: ['#4f6a24', '#7f9c3a', '#c3d873'] },
  dunes:  { name: 'The high ledge',    off: [-4, 1],  pic: 3, need: { tool: 7 },        scarf: 'Sand',       tone: ['#a5793a', '#dcb163', '#ffe3a4'] },
  peaks:  { name: 'The dark cave',     off: [3, -2],  pic: 4, need: { sword: 5 },       scarf: 'Storm',      tone: ['#454a78', '#7279b0', '#b4bbea'] },
  home:   { name: 'The sealed door',   off: [-1, 3],  pic: 5, need: { tool: 8 },        scarf: 'Leaf',       tone: ['#2f6b4f', '#5cab54', '#a9e07a'], under: true },
  garden: { name: 'The thorn wall',    off: [-4, 1],  pic: 6, need: { sword: 8 },       scarf: 'Violet',     tone: ['#5a3a86', '#8d62c0', '#cda8f2'] },
  frost:  { name: 'The frozen chest',  off: [3, -2],  pic: 7, need: { sword: 8 },       scarf: 'Ice',        tone: ['#6aa0b4', '#a9d8e2', '#eefcff'] },
  beacon: { name: 'The cellar',        off: [1, 2],   pic: 8, need: { beat: 'longdark' }, scarf: 'Ash',      tone: ['#3a3648', '#5f5a70', '#a09bb0'], under: true },
  ember:  { name: 'The gilded door',   off: [-3, -2], pic: 9, need: { won: true },      scarf: 'Gold',       tone: ['#b5762a', '#f0b43f', '#fff0a8'] },
};
export const NEAR_WAY = 10; // how close a dock or gate has to stand

// Shrines, one island each: three rooms of one small puzzle. Leave and come back whenever you like. Finishing one changes something for good.
// kind: which puzzle in puzzles.js. gem: the colour of its light. off: where it likes to stand.
export const SHRINES = {
  quarry: { name: 'The Shrine of Weight',  kind: 'push',    gem: '#ffb347', off: [3, 2],  calms: 'pit', gift: 'A switch to calm the Dark End.' },
  dunes:  { name: 'The Shrine of Light',   kind: 'mirrors', gem: '#fff0a0', off: [-3, 2], calms: 'dpit', gift: 'A switch to calm the Dune Hollow.' },
  marsh:  { name: 'The Shrine of Roots',   kind: 'stroke',  gem: '#8bcf62', off: [-3, 2], calms: 'hollow', gift: 'A switch to calm the Hollow.' },
  reef:   { name: 'The Shrine of Tides',   kind: 'pour',    gem: '#8fdce6', off: [2, -2], calms: 'flats', gift: 'A switch to calm the Shell Flats.' },
  peaks:  { name: 'The Shrine of Wind',    kind: 'vanes',   gem: '#cfe9f5', off: [-3, -2], calms: 'ppit', gift: 'A switch to calm the Storm Ledge.' },
  garden: { name: 'The Shrine of Lamps',   kind: 'lights',  gem: '#c9b0ff', off: [3, 2],  calms: 'garden', gift: 'A switch to calm the Night Garden.' },
  frost:  { name: 'The Shrine of Ice',     kind: 'slide',   gem: '#b4e8ee', off: [3, -2], calms: 'fpit', gift: 'A switch to calm the Ice Hollow.' },
  ember:  { name: 'The Shrine of Fire',    kind: 'pipes',   gem: '#ff7f66', off: [-3, -2], calms: 'epit', gift: 'A switch to calm the Crucible.' },
};
export const ROOMS = 3;

// Sky creatures who want a hand, one island each: js/skyfolk.js.
import { PEOPLE } from './skyfolk.js'; export { PEOPLE, wishOf } from './skyfolk.js';

// ---------- mines. Three floors far below an island, past where any light can reach, so nobody can build down there.
// opens: what the hatch asks for, always from an island after this one. blade: the one its creatures are measured against.
// quiet: this mine never says how a floor is won, on screen or at the hatch. Floor 1 keeps one faint nudge, by the owner's choice.
// foes: two old enemies, grown tough. The second one can break the wall on floor 2.
export const MINES = {
  quarry: { name: 'Deep quarry', isle: 'quarry', off: [-4, 2], opens: { tool: 5 }, blade: 2, mark: 'mstone', foes: ['snuff', 'brute'], elite: 'Old Plate', tone: '#b48cff', twist: { twice: .7 }, quiet: true },
  dunes:  { name: 'The Glass Mine',   isle: 'dunes',  off: [2, -2], opens: { tool: 6 },  blade: 4, mark: 'msand',  foes: ['snuff', 'spitter'],     elite: 'The Kiln',         tone: '#efca82', twist: { lob: 5, wind: 1.2, rest: 2 } },
  reef:   { name: 'The Salt Mine',    isle: 'bar',    off: [2, 0],  opens: { tool: 7 },  blade: 5, mark: 'mtide',  foes: ['spitter', 'shellback'], elite: 'Barnacle Jack',    tone: '#6fd6c8', twist: { dmg: 2, wind: 1.2, rest: 2.2 } },
  peaks:  { name: 'The Thunder Mine', isle: 'peaks',  off: [2, -2], opens: { tool: 8 },  blade: 5, mark: 'mstorm', foes: ['brute', 'moth'],        elite: 'The Bellows',      tone: '#8fa0ee', twist: { push: 3, speed: 1.9 } },
  frost:  { name: 'The Blue Mine',    isle: 'frost',  off: [-3, 2], opens: { blade: 8 }, blade: 8, mark: 'mfrost', foes: ['nshade', 'icebound'],   elite: 'The Long Winter',  tone: '#b4e8ee', twist: { ice: { r: 1.7, secs: 4 } } },
  ember:  { name: 'The Furnace Mine', isle: 'ember',  off: [3, 2],  opens: { lock: 'crucible' }, blade: 8, mark: 'mfire', foes: ['icebound', 'cinder'], elite: 'The Stoker', tone: '#ff7f66', twist: { twice: .55, speed: 1.9 } },
};
// Hints in the other five mines are off for now, as the owner asked (2027-01-01). Set this to true to bring them all back; the Quarry stays quiet.
export const MINE_HINTS = false, hushed = m => !!MINES[m].quiet || !MINE_HINTS;
// The same three jobs everywhere. 1: beat enough creatures. 2: get one to break the wall for you. 3: pickaxe to open the plate, then the blade.
export const FLOORS = 3, FLOOR = { rects: [[2, 0, 7, 11], [0, 2, 11, 7]],
  1: { pack: [2, 1], beat: 6, nodes: { geode: 3, rock: 3 } },
  2: { pack: [1, 2], wall: 3, near: 3, nodes: { geode: 3, rock: 3 } },
  3: { pack: [1, 1], hits: 25, plate: 3, open: 6, nodes: { geode: 6 } } };
export const DEEP_HITS = 4;
export const floorId = (m, n) => m + n, ORDER = ['quarry', 'dunes', 'reef', 'peaks', 'frost', 'ember'];
for (const m in MINES) { const M = MINES[m], dmg = SWORDS[M.blade].dmg;
  for (const k of M.foes) FOES[m + '_' + k] = { ...FOES[k], name: 'Deep ' + FOES[k].name.toLowerCase(), base: k, deep: m, hp: dmg * DEEP_HITS, drop: ['shard', 1], too: FOES[k].drop, blade: 1, xp: FOES[k].xp + 6 };
  FOES[m + '_elite'] = { name: M.elite, deep: m, blade: 1, hp: dmg * FLOOR[3].hits, speed: 1.5, dmg: 1, wind: 1, rest: 1.6, size: .45, ...M.twist, drop: ['shard', 4], xp: 60, big: true, elite: true };
  for (let n = 1; n <= FLOORS; n++) { const x = 2 + (n - 1) * 14, y = 276 + ORDER.indexOf(m) * 13; ISLANDS[floorId(m, n)] = { name: M.name, floor: n, mine: m, cx: x + 5, cy: y + 5, rx: 5.5, ry: 5.5, rects: FLOOR.rects.map(([a, b, w, h]) => [x + a, y + b, w, h]), kind: 'gloom', nodes: FLOOR[n].nodes, late: 2, foes: { [m + '_' + M.foes[0]]: FLOOR[n].pack[0], [m + '_' + M.foes[1]]: FLOOR[n].pack[1] } }; } }
Object.assign(ISLANDS, STARTERS); // last, so nothing older changes place
// A mine's mark opens two tempers: a power for the pickaxe and one for the blade. Each holds one at a time. Swapping is free.
export const TEMPERS = {
  mstone: { bar: 'copper', tool: { name: 'Tremor', does: 'Every fourth block you break also breaks stone and ore within 2 tiles.' }, sword: { name: 'Breaker', does: 'Shields, shells and armour let twice as much through.' } },
  msand:  { bar: 'tin',      tool: { name: 'Sifter', does: 'Sand, clay and stone sometimes hide a bar of a metal you can already smelt.' }, sword: { name: 'Mirage', does: 'After a dash, a false Wick draws creatures away for 2 seconds.' } },
  mtide:  { bar: 'silver',   tool: { name: 'Undertow', does: 'Everything on the ground flies to you from 8 tiles away.' },                sword: { name: 'Riptide', does: 'Hits drag small creatures closer.' } },
  mstorm: { bar: 'stormite', tool: { name: 'Chain', does: 'Breaking an ore also breaks three more of its kind within 5 tiles.' },            sword: { name: 'Thunder', does: 'Every sixth hit also strikes three others nearby.' } },
  mfrost: { bar: 'rime',     tool: { name: 'Ice step', does: 'Walk off an edge and the clouds freeze under you: 6 tiles, for 10 seconds.' }, sword: { name: 'Chill', does: 'Hits slow creatures to half speed for 2 seconds.' } },
  mfire:  { bar: 'emberite', tool: { name: 'Smelter', does: 'Ore breaks straight into bars. No furnace, no coal.' },                       sword: { name: 'Blaze', does: 'A beaten creature bursts and burns the ones around it.' } },
};
export const SLICK = { tiles: 6, secs: 10 }; // Ice step
export const TEMPER_COST = m => ({ shard: 4, [TEMPERS[m].bar]: 2 });

// Things that can't be thrown away, because there is only one or the story needs it.
// Beaten bosses can be called back. hits = how many full blows the first fight takes, kept for whatever blade you own now. The offering is paid once and lasts until you win.
export const REMATCH = {
  foreman:   { hits: 35, cost: { copper: 6, coal: 6 }, keep: 'whistle' },
  swallower: { hits: 50, cost: { glass: 6, amber: 3 }, keep: 'tooth' },
  tidecap:   { hits: 60, cost: { silver: 3, shell: 4 }, keep: 'barnacle' },
  topplestone: { hits: 80, cost: { stormite: 3, feather: 4 }, keep: 'levelstone' },
  snuffer:   { hits: 70, cost: { petal: 8, coal: 10 }, keep: 'snuffwick' },
  hushfang: { hits: 85, cost: { rime: 3, frostcore: 3 }, keep: 'softpaw' },
  longdark:  { hits: 80, cost: { dawnmetal: 1 }, keep: 'lastember', won: true },
};
export const REWARD = { bars: 5, shards: 3 };
// Keepsakes: the first rematch win of each boss leaves one. One is worn at a time.
export const KEEPSAKES = {
  whistle:   { name: 'Foreman\u2019s whistle', does: 'Your dash smashes stone and rocks. Needs Dash.' },
  tooth:     { name: 'Swallower\u2019s tooth', does: 'Stand still for two seconds to hide from small creatures. Your next blow is twice as hard.', secs: 2, times: 2 },
  barnacle:  { name: 'Tidecap\u2019s barnacle', does: 'Your buckler stays up twice as long.', times: 2 },
  softpaw: { name: 'Soft paw', does: 'Ice, cold and water don\u2019t slow you.' },
  levelstone: { name: 'Level stone', does: 'Wind and wingbeats push you half as far.', times: .5 },
  snuffwick: { name: 'Snuffer\u2019s wick', does: 'Your flare reaches twice as far. Needs Flare.', times: 2 },
  lastember: { name: 'Last ember', does: 'A cap and a coat from two different sets each give their own power.' },
};
for (const k in KEEPSAKES) { ITEMS[k] = { name: KEEPSAKES[k].name }; ARMOR[k] = { slot: 'keep' }; }
// Storage chests in metal: every metal, in the order you meet them, is one row bigger than the one before.
export const CRATES = ['copper', 'iron', 'tin', 'bronze', 'silver', 'steel', 'stormite', 'skysteel', 'moonsilver', 'rime', 'emberite', 'dawnmetal'], CHEST_BARS = 4;
export const chestRoom = m => SLOTS + HOT * (CRATES.indexOf(m?.link != null ? 'moonsilver' : m?.tier) + 1), chestItem = m => m?.link != null ? 'moonchest' : (m?.tier || '') + 'crate';
CRATES.forEach(k => { ITEMS[k + 'crate'] = { name: `${ITEMS[k].name.replace(/ bar$/, '')} chest` }; PLACE[k + 'crate'] = ['machine', 'crate', k]; CRAFT[k + 'crate'] = { in: { plank: 8, [k]: CHEST_BARS }, n: 1, needs: RECIPES[k].needs || 'quarry', needsTool: 1 }; });
// Recipes that share one line at the workbench; tap the picture to choose.
export const CHOICES = { crate: ['crate', ...CRATES.map(k => k + 'crate')], can1: C.CAN_IDS, sling1: SLINGS.map((_, n) => 'sling' + n).slice(1) }; // worst first; the screen turns them round
// Gear people swap and spare: a chest takes and gives these one at a time. ONLY is what one of is enough for a whole world, so it can't be made again.
export const SINGLE = i => !!ITEMS[i]?.gear || !!ARMOR[i] || Object.hasOwn(GEAR, i) || i === 'net' || i === 'toolkit' || i === 'dolly' || /^cell\d#/.test(i);
export const ONLY = i => !!CRAFT[i]?.once && !!(ITEMS[i].pack || ITEMS[i].glass || ITEMS[i].rod || i === 'dawnkey' || i === 'dawnheart' || i === 'homespark');
// Dropped by hand: seconds before the one who dropped it can take it back, and how close they have to walk. Nobody else waits.
export const DROP = { wait: 3, near: .9 };
export const KEEP = i => !!ITEMS[i]?.gear || /^(coat|nap\w+|dawnkey|homespark|moonchest|lava|ice|bucket|waterbucket|hoe|rod|\w*crate|cell\d#\d+)$/.test(i) || !!TEMPERS[i] || !!ARMOR[i] || Object.values(BOSSES).some(B => B.piece === i);

// Where each thing comes from, for the pop-up on a material. Things made from others describe themselves.
Object.assign(RECIPES, T.T_RECIPES); // last in the furnace
export const WHERE = { ...Wo.W_WHERE, ...We.N_WHERE, ...T.T_WHERE, ...Re.V_WHERE, ...C.CAN_WHERE, waterbucket: 'Hold an empty bucket and tap a lake or your spring.', ...L.L_WHERE, ...F.F_WHERE, ...A.A_WHERE, sap: 'Hang a sap tap on a tree and wait a little.',
  sunroot: 'From floor 1 of the Glass Mine. Plant one to grow more.', saltleaf: 'From floor 1 of the Salt Mine. Plant one to grow more.', windbean: 'From floor 1 of the Thunder Mine. Plant one to grow more.', frostberry: 'From floor 1 of the Blue Mine. Plant one to grow more.',
  wood: 'Chop trees.', sapling: 'Falls from trees now and then.', stone: 'Mine rocks, or your stone generator.', fibre: 'Cut tall grass and bushes.', coal: 'Mine it at the Quarry with a stone pickaxe, or burn logs in a furnace.',
  ore: 'Mine it at the Quarry with a stone pickaxe.', ironore: 'Mine it in the Dark End, east of the Quarry, with a copper pickaxe.', tinore: 'Mine it in the Dune Hollow, west of the Dunes, with an iron pickaxe.', silverore: 'Mine it on the Silver Isle, west of the Reef, with a bronze pickaxe.', stormore: 'Mine it on the Storm Ledge, west of the Windy Peaks, with a silver pickaxe.', rimeore: 'Mine it in the Ice Hollow, west of the Frost, with a stormite pickaxe.', emberore: 'Mine it on the Ember, south-east of the Lamp Court, with a rime pickaxe.',
  sand: 'Dig sand mounds at the Dunes.', thread: 'Cut cacti at the Dunes with a stone pickaxe, or twist it from wild herbs.', clay: 'Dig clay banks at the Marsh.', reed: 'Cut reeds at the Marsh.', petal: 'Pick nightbuds in the Night Garden, south of the Hollow.', cloth: 'Salvage it from the wreck on the Shell Flats, east of the Reef.',
  fallen: 'Falls on some nights, close to where you stand.', egg: 'Keep cloud hens beside a feeding trough.', wool: 'Keep woollies beside a feeding trough.', milk: 'Keep bell goats beside a feeding trough.',
  seed: 'Cut tall grass.', wheat: 'Grow wheat seeds in a garden bed.', melon: 'Grow melon seeds in a garden bed.', ember: 'Grow wheat and melon side by side.', fish: 'Fish from any edge with a rod, or in a lake or a pool.', prize: 'The rarest fish of any water.', crab: 'Scoop one up beside a lake with a crab net.', pearl: 'Fish at the Reef.',
  dust: 'Beat shades in the Dark End, east of the Quarry. You need a copper blade.', core: 'Beat the brute in the Dark End, east of the Quarry. An iron blade breaks its shield.', spark: 'Beat shades in the Hollow.', amber: 'Beat spitters in the Dune Hollow, west of the Dunes.', shell: 'Beat shellbacks on the Shell Flats, east of the Reef.', feather: 'Beat gale moths on the Storm Ledge, west of the Windy Peaks.', frostcore: 'Beat the icebound in the Ice Hollow, west of the Frost.', embercore: 'Beat cinders by the crucible, south-east of the Ember. Burns for 40 seconds in a dynamo.', shard: 'Break geodes and beat creatures in the mines.',
  huntclaw: 'Beat Hushfang, on the Still Water, south of the Frost.', pin: 'Beat the Foreman, north of the Quarry.', eye: 'Beat the Dune Swallower, north of the Dunes.', bell: 'Beat Old Tidecap, on the Shoal, south of the Reef.', singstone: 'Beat Topplestone, on the Bald Crag, north of the Storm Ledge.', nheart: 'Beat the Snuffer, in the Lamp Court, south of the Night Garden.', firstlight: 'Beat the Long Dark, far to the south.',
};

// ---------- where everything sits in the sky.
// The tables above draw each island on a small sheet, 44 tiles wide, and that fixes its shape for good. FROM_BEACON then sets
// it out for real: how far the middle of each one is from the beacon. Unrelated islands lie 20 tiles or more apart; an
// island and its own dark patch or arena stay close. Move an island here and nothing about its shape or rocks changes.
export const FROM_BEACON = {
  beacon: [0, 0], home: [-1, 8], quarry: [8, -21], pit: [24, -23], yard: [6, -38], dunes: [-26, -34], dpit: [-42, -36], basin: [-28, -53],
  reef: [-12, 40], bar: [-27, 36], flats: [4, 42], shoal: [-18, 57], marsh: [38, 36], hollow: [30, 68], peaks: [-34, 88], ppit: [-50, 90], crag: [-50, 72],
  garden: [14, 96], court: [16, 113], frost: [-30, 122], fpit: [-46, 124], still: [-31, 143], ember: [46, 128], epit: [60, 137], last: [8, 150],
  boots: [-24, -4], reach: [28, -2], charm: [38, -42], seeds: [-50, -16],
};
// ---------- past the first light: one place for each beacon upgrade after the fifth repair (far.js).
{ Object.assign(ITEMS, X.X_ITEMS); Object.assign(METALS, X.X_METALS); Object.assign(NODES, X.X_NODES); Object.assign(TILES, X.X_TILES); Object.assign(CRAFT, X.X_CRAFT); Object.assign(SETS, X.X_SETS); Object.assign(LOCKS, X.X_LOCKS); Object.assign(LAMPS, X.X_LAMPS); Object.assign(BOSSES, X.X_BOSSES); Object.assign(FOES, X.X_FOES);
  LIGHT.push(...X.X_LIGHT); REPAIRS.push(...X.X_REPAIRS); Object.assign(ISLANDS, X.X_ISLANDS); Object.assign(FROM_BEACON, X.X_FROM_BEACON); Object.assign(WATERS, X.X_NEAR); settleLife(WATERS); Object.assign(SHRINES, X.X_SHRINES); Object.assign(PEOPLE, X.X_PEOPLE); Object.assign(REMATCH, X.X_REMATCH); Object.assign(WHERE, X.X_WHERE);
  const first = (l, ...i) => l.unshift(...i.reverse()), beside = (l, a, b) => l.splice(l.indexOf(a), 0, b);
  for (const k in X.X_METALS) { const M = METALS[k]; ITEMS[M.ore] = { name: M.name + ' ore' }; ITEMS[k] = { name: M.name + ' bar' }; NODES[M.ore] = { name: M.node || M.name + ' root', own: M.own || M.ore === 'leafore', hp: M.hp, drop: M.ore, n: 2, regrow: 34, tool: M.tool, fx: 'stone', xp: ['mining', M.xp, 5], vein: true, metal: k }; RECIPES[k] = { name: M.name + ' bar', in: { [M.ore]: 2, coal: 1 }, out: k, secs: M.secs, needs: M.needs };
    LOOKS[k] = M.tone; CRATES.push(k); const c = k + 'crate'; ITEMS[c] = { name: M.name + ' chest' }; PLACE[c] = ['machine', 'crate', k]; CRAFT[c] = { in: { plank: 8, [k]: CHEST_BARS }, n: 1, needs: M.needs, needsTool: 1 }; CHOICES.crate.push(c); beside(KINDS.machines, CRATES.at(-2) + 'crate', c); first(KINDS.ores, M.ore); first(KINDS.bars, k); }
  for (const [k, L, l, shelf] of [['tool', TOOLS, X.X_TOOLS, KINDS.tools], ['sword', SWORDS, X.X_SWORDS, KINDS.weapons]]) for (const T of l) { const n = L.push(T) - 1; ITEMS[k + n] = { name: T.name, gear: k, n }; first(shelf, k + n); }
  for (const k in X.X_SETS) for (const slot of ['cap', 'coat']) { const S = SETS[k], n = slot === 'cap' ? 1 : 2; ARMOR[k + slot] = { slot, set: k }; ITEMS[k + slot] = { name: `${S.name} ${slot}` }; CRAFT[k + slot] = { in: { [k]: n * 2, [S.drop]: n }, n: 1, needs: S.needs, once: true }; SHELVES.armor.items.push(k + slot); first(KINDS.keepsakes, k + slot); }
  for (const k in X.X_KEEPSAKES) { KEEPSAKES[k] = X.X_KEEPSAKES[k]; ITEMS[k] = { name: KEEPSAKES[k].name }; ARMOR[k] = { slot: 'keep' }; first(KINDS.keepsakes, k); } for (const B of Object.values(X.X_BOSSES)) first(KINDS.keepsakes, B.piece);
  for (const k in X.X_TILES) { const c = Object.keys(X.X_TILES[k].cost)[0]; if (c) { PLACE[c] = ['tile', k]; first(KINDS.seeds, c); SHELVES.travel.items.push(c); } } first(KINDS.parts, 'mast'); SHELVES.parts.items.push('mast'); first(KINDS.materials, 'thorn', 'vine'); for (const k of X.X_PARTS) { first(KINDS.parts, k); SHELVES.parts.items.push(k); } first(KINDS.materials, ...X.X_MATS);
  // Voltsteel has no ore of its own, so it joins by hand, right behind stormglass.
  { const k = 'voltsteel', c = k + 'crate'; ITEMS[k] = { name: 'Voltsteel' }; LOOKS[k] = ['#14524f', '#1fa08c', '#5fe6c0', '#e0fff2']; CRATES.splice(CRATES.indexOf('stormglass') + 1, 0, k); ITEMS[c] = { name: 'Voltsteel chest' }; PLACE[c] = ['machine', 'crate', k]; CRAFT[c] = { in: { plank: 8, [k]: CHEST_BARS }, n: 1, needs: RECIPES[k].needs, needsTool: 1 }; CHOICES.crate.splice(CHOICES.crate.indexOf('stormglasscrate') + 1, 0, c); beside(KINDS.machines, 'stormglasscrate', c); beside(KINDS.bars, 'stormglass', k); }
  Object.values(KINDS).flat().forEach((i, n) => { RANK[i] = n; }); }
// Last in the list, so no other island changes shape.
ISLANDS.crag = { name: 'The Bald Crag', cx: 11, cy: 121, rx: 4.5, ry: 5.5, rects: [[8, 116, 7, 11], [7, 117, 9, 9]], kind: 'crag', nodes: {}, late: 2, foes: { topplestone: 1 }, boss: 'topplestone' };
ISLANDS.still = { name: 'The Still Water', cx: 9, cy: 194, rx: 6.5, ry: 7.5, rects: [[5, 187, 9, 15], [4, 188, 11, 13], [3, 190, 13, 9]], kind: 'rink', nodes: {}, late: 2, foes: { hushfang: 1 }, boss: 'hushfang' };
// Your own mine, which Earth's last spell opens (js/lode.js). One floor for each ore, from the first to the last, with no creatures. rich = how much more a vein gives.
export const LODE = { veins: 14, coal: 4, rich: 3 }, LODES = ['copper', 'iron', 'tin', 'silver', 'stormite', 'rime', 'emberite', 'leafgold', 'pearlsteel', 'stormglass', 'twinsilver', 'sunmetal'].map(metal => ({ metal, ore: METALS[metal].ore }));
LODES.forEach((o, i) => { const x = 52 + i % 6 * 14, y = 276 + (i / 6 | 0) * 13; ISLANDS['lode' + (i + 1)] = { name: 'Your mine', floor: i + 1, mine: 'lode', lode: true, cx: x + 5, cy: y + 5, rx: 5.5, ry: 5.5, rects: FLOOR.rects.map(([a, b, w, h]) => [x + a, y + b, w, h]), kind: 'gloom', nodes: {}, late: 5 }; });
export const DRAWN = { W: 44, isles: Object.fromEntries(Object.entries(ISLANDS).map(([id, I]) => [id, { ...I, rects: I.rects?.map(q => [...q]) }])), islets: ISLETS.map(I => ({ ...I })) };
export const MOVE = {};
{ const B = { x: 64, y: 66 }, by = (id, l) => { for (const q of l || []) { q[0] += MOVE[id][0]; q[1] += MOVE[id][1]; } };
  for (const [id, I] of [...Object.entries(ISLANDS), ...ISLETS.map(I => [I.id, I])]) { const f = FROM_BEACON[id], m = MOVE[id] = f ? [B.x + f[0] - I.cx, B.y + f[1] - I.cy] : [0, 0]; I.cx += m[0]; I.cy += m[1]; by(id, I.rects); }
  for (const c of CHESTS) { const m = MOVE.dunes; c.cx += m[0]; c.cy += m[1]; }
  SPAWN.x += MOVE.home[0]; SPAWN.y += MOVE.home[1]; by('home', [HOME.tree, HOME.chest, HOME.lava, HOME.spring, ...HOME.wild]); Object.assign(BEACON, B);
  for (const b of Object.values(BOSSES)) for (const q of [b, ...(b.parts || [])]) for (const l of [q.rocks, q.slabs, q.lamps]) by(b.isle, l); }

// Everything a line or a drift net brings up besides fish and crabs.
export const LOOT = { goods: [...new Set(Object.values(GOODS).flat().map(g => g[0])), 'glow'], sunken: CHEST.metals, junk: Object.keys(A.JUNK) };
// The collection book. Every page lists things to find; a finished page brings a scarf colour, and nothing you need.
const plainFoes = Object.keys(FOES).filter(k => !FOES[k].base && !FOES[k].boss && !FOES[k].elite && !FOES[k].deep && !FOES[k].still), elites = Object.keys(FOES).filter(k => FOES[k].elite), bosses = Object.keys(FOES).filter(k => FOES[k].boss && !FOES[k].elite);
const T10 = Object.keys(TASTES);
export const PAGES = {
  ores:      { name: 'Ores', title: 'Ores and bars', icon: 'ironore', list: [...KINDS.ores.slice().reverse(), ...KINDS.bars.slice().reverse()], scarf: 'Copper', tone: ['#8f4a2c', '#cf7a45', '#ffbd84'] },
  goods:     { name: 'Goods', title: 'Materials and parts', icon: 'clay', list: [...KINDS.materials.slice().reverse(), ...KINDS.parts.slice().reverse()], scarf: 'Slate', tone: ['#36434f', '#5b6e7d', '#9fb4c0'] },
  food:      { name: 'Food', title: 'Food and seeds', icon: 'bread', list: [...KINDS.food.filter(i => i !== 'lunch').reverse(), ...KINDS.seeds.slice().reverse()], scarf: 'Wheat', tone: ['#a87b2e', '#e2b85a', '#fff0b0'] },
  meals:     { name: 'Meals', title: 'Meals', icon: 'lunch', list: T10.flatMap((a, i) => T10.slice(i).map(b => a + '+' + b)), scarf: 'Berry', tone: ['#6e2347', '#b04276', '#f093b8'] },
  creatures: { name: 'Beasts', title: 'Creatures and bosses', icon: 'dust', list: [...plainFoes, ...elites, ...bosses], scarf: 'Night', tone: ['#1c1830', '#332c52', '#7a6fb0'] },
  gear:      { name: 'Gear', title: 'Tools, gear and keepsakes', icon: 'sword2', list: [...KINDS.tools.slice(0, TOOLS.length - 1).reverse(), 'toolkit', 'dolly', 'hoe', ...C.CAN_IDS, 'rod', 'rod1', 'rod2', 'rod3', 'net', 'bucket', 'waterbucket', ...['glass1', 'glass2', 'glass3', 'glass4', 'glass5', 'glass6', 'glass7'], ...Object.keys(Wo.WONDERS), ...KINDS.weapons.slice(0, SWORDS.length - 1).reverse(), ...KINDS.weapons.slice(SWORDS.length - 1).reverse(), ...KINDS.keepsakes.slice().reverse()], scarf: 'Steel', tone: ['#5a6472', '#93a0ae', '#e2eaf0'] },
  built:     { name: 'Built', title: 'Things you make', icon: 'bench', list: [...KINDS.machines.filter(i => !/^nap/.test(i) && (i === 'crate' || !/crate$/.test(i))).reverse(), ...KINDS.blocks.slice().reverse()], scarf: 'Brick', tone: ['#7a3226', '#b5523d', '#f0957a'] },
  fishing:   { name: 'Fishing', title: 'Fish and other catches', icon: 'fish', list: [...Object.keys(REGIONS).flatMap(r => [...Object.keys(FISHES).filter(k => FISHES[k].region === r && !FISHES[k].lake), ...Object.keys(FISHES).filter(k => FISHES[k].region === r && FISHES[k].lake), ...(CRABS[r + 'k'] ? [r + 'k'] : [])]), ...Object.values(LOOT).flat().map(i => 'i_' + i)], scarf: 'Angler', tone: ['#123f4a', '#1f7a80', '#ffc768'] },
  // These two are shown as parts of Fishing. Finishing either still brings its scarf.
  clouds:    { part: 'fishing', name: 'Clouds', title: 'Fish of the clouds', icon: 'fish', list: Object.keys(FISHES).filter(k => !FISHES[k].lake), scarf: 'Mist', tone: ['#6f8fa8', '#b4d0de', '#ffffff'] },
  lakes:     { part: 'fishing', name: 'Lakes', title: 'Fish and crabs of lakes and pools', icon: 'crab', list: Object.keys(LAKES).flatMap(r => [...Object.keys(FISHES).filter(k => FISHES[k].lake && FISHES[k].region === r), r + 'k']).concat(POND_FISH), scarf: 'Lagoon', tone: ['#1c7a86', '#3fc0b4', '#d8f7e6'] },
  wild: F.F_PAGE,
  sky:       { name: 'Sky', title: 'Things in the sky', icon: 'fallen', list: Object.keys(SKIES), scarf: 'Comet', tone: ['#2b3f8c', '#5a7be0', '#fff1a8'] },
  places:    { name: 'Places', title: 'Places', icon: 'map', list: Object.keys(ISLANDS).filter(k => !ISLANDS[k].floor), scarf: 'Sky', tone: ['#2f7fa0', '#62b8d6', '#c8f0fb'] },
  echoes:    { name: 'Echoes', title: 'Echoes', icon: 'echo', list: Object.keys(ECHOES), scarf: 'Echo', tone: ['#4a6fb0', '#8fc0ee', '#eefaff'] },
  friends:   { name: 'Friends', title: 'Friends and pets', icon: 'heart', list: [...Object.keys(PEOPLE), ...Object.keys(PETS)], scarf: 'Rose', tone: ['#a84a5e', '#e88a98', '#ffd6d8'] },
};
export const scarfOf = id => SECRETS[id] || (id === 'gulp' ? GULP_SCARF : null) || (Object.hasOwn(PAGES, id || '') ? PAGES[id] : undefined);
// What counts as an ore seam while the ground hums.
export const ORES = new Set(['coal', ...Object.values(METALS).map(M => M.ore)].filter(k => NODES[k]));
// The boss that holds an item, the repair a boss's item is for, and the boss item a repair needs. A repair names that one before anything else.
// 'an iron blade': the least a creature feels.
// Which way the smaller islands lie, from the place a player already knows. test/where.mjs checks them against the map.
const NEAR = { pit: ['east', 'quarry'], dpit: ['west', 'dunes'], bar: ['west', 'reef'], flats: ['east', 'reef'], ppit: ['west', 'peaks'], crag: ['north', 'ppit'], garden: ['south', 'hollow'], court: ['south', 'garden'], fpit: ['west', 'frost'], still: ['south', 'frost'], ember: ['south-east', 'court'], epit: ['south-east', 'ember'], gpit: ['east', 'greenwild'], fhold: ['east', 'fleet'], sden: ['north-east', 'storm'], mden: ['east', 'mirror'], ddeep: ['north-east', 'dark'] };
export const nearTo = k => NEAR[k] ? `, ${NEAR[k][0]} of ${ISLANDS[NEAR[k][1]].name.replace('The', 'the')}` : '', NEARS = NEAR;
// Third repair done, and not already on the way to the Snuffer with a moonsilver blade: the storm comes first.
export const stormFirst = s => s.sword !== 5 && !s.beaten.snuffer;
export const nextBlade = n => { do n++; while (SWORDS[n]?.side); return n; }, askBlade = n => SWORDS[n]?.side ? nextBlade(n) : n;
export const bladeName = n => (SWORDS[n]?.side ? SWORDS[n].name.split(' ')[0].toLowerCase() + ' or ' : '') + SWORDS[askBlade(n)].name.toLowerCase();
export const bladeFor = k => { const n = bladeName(FOES[k].blade); return (/^[aeiou]/.test(n) ? 'an ' : 'a ') + n; };
export const holderOf = i => Object.keys(BOSSES).find(k => BOSSES[k].piece === i), nextFor = k => REPAIRS.find(r => r.cost[BOSSES[k].piece]), pieceOf = r => r && Object.keys(r.cost).find(holderOf);
for (const r of REPAIRS) { const l = Object.keys(r.cost).filter(holderOf); r.cost = { ...Object.fromEntries(l.map(i => [i, r.cost[i]])), ...r.cost }; }
// The boss item to go for now, where a repair takes two. Someone already on the way to the Snuffer goes on there.
export const wanted = (s, cost, have) => { const l = Object.keys(cost).filter(i => holderOf(i) && have(i) < cost[i]); return l.includes('nheart') && !stormFirst(s) ? 'nheart' : l[0]; };
// Last of all: each tier of a machine as an item. UNLISTED = every item that Object.keys(ITEMS) leaves out.
import * as Tu from './tieritems.js'; export const tierItem = Tu.tierItem, TIER_KEYS = Tu.hang({ UPGRADES, ITEMS, PLACE, RANK }), FULL_KEYS = Jv.full({ ITEMS, RANK }), UNLISTED = [...MEAL_KEYS, ...TIER_KEYS, ...FULL_KEYS];
