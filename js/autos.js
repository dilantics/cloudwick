// Machines that work for you, one ladder for each skill, and the recycler. All data and numbers; the rules are in makers.js.
// AUTO_ON says how many pieces are in the game: 1 recycler, junk and drift net. 2 stone hammer and vein drill. 3 sprinkler and farmhand. 4 forester. 5 the gardener, which is both in one.
export const AUTO_ON = 6; // 6 the lure lamp and spark coil (lures.js)
const V12 = { needs: 'pit', plans: 'foreman' }, V48 = { needs: 'marsh', plans: 'foreman' }, V120 = { needs: 'flats', plans: 'swallower' }, DAWN = { needs: 'epit', lock: 'crucible', plans: 'tidecap' }, VOLT = { needs: 'sden', plans: 'tidecap' };
// secs = seconds for one job at walking pace. Electricity divides it by up to 1.5, 2, 3, 4, 5 or 6. Without power every tier still works, at 1.
// cap = how much it holds before it rests. does = the line on its card.
const LADDER = {
  recycler: { on: 1, name: 'Recycler', blurb: 'Takes things apart for materials.',
    in: { stone: 40, copper: 10, gear: 5 }, v: [
    { volts: 0, secs: 30, part: 3, does: 'Gives back a quarter, slowly.' },
    { volts: 1, secs: 24, part: 4, does: 'Gives back a third. Needs 16 volts.' },
    { volts: 2, secs: 18, part: 6, does: 'Gives back half. Needs 64 volts.' },
    { volts: 3, secs: 12, part: 9, does: 'Gives back three quarters. Needs 256 volts.' },
    { volts: 4, secs: 8, part: 12, does: 'Gives back everything. Needs 1,024 volts.' },
    { volts: 5, secs: 5, part: 12, does: 'Gives back everything, and faster. Needs 4,096 volts.' },
    { volts: 6, secs: 3, part: 12, does: 'Gives back everything, at top speed. Needs 16,384 volts.' }],
    up: [['Copper recycler', { copper: 14, gear: 6, bracket: 4, core: 2 }, V12], ['Bronze recycler', { bronze: 14, gear: 6, amber: 6 }, V48], ['Steel recycler', { steel: 16, coil: 3, shell: 6 }, V120], ['Skysteel recycler', { skysteel: 20, coil: 6, feather: 10 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal recycler', { dawnmetal: 16, coil: 8, embercore: 10 }, DAWN], ['Voltsteel recycler', { voltsteel: 18, brightcoil: 3, zapwool: 12 }, VOLT]] },
  // junk = share of catches that are junk. good = share that is something better. each = whether goods come in their usual number.
  driftnet: { on: 1, name: 'Drift net', blurb: 'Catches what drifts in at an edge. From steel on, it needs no water.',
    in: { stick: 16, fibre: 40, gear: 4 }, v: [
    { volts: 0, secs: 75, cap: 12, junk: .65, does: 'One catch in 75 seconds, mostly junk.' },
    { volts: 1, secs: 45, cap: 24, junk: .45, does: 'Less junk. Needs 16 volts.' },
    { volts: 2, secs: 36, cap: 48, junk: .3, pearl: .08, does: 'Catches pearls at the Reef. Needs 64 volts.' },
    { volts: 3, secs: 30, dig: 1, cap: 96, junk: .15, pearl: .12, crab: .12, does: 'Needs no water beside it. Crabs too, on islands with a lake. Needs 256 volts.' },
    { volts: 4, secs: 24, dig: 1, cap: 192, junk: .05, pearl: .15, crab: .15, bar: .04, does: 'Hardly any junk, and now and then a metal bar. Needs 1,024 volts.' },
    { volts: 5, secs: 20, dig: 1, cap: 384, junk: 0, pearl: .18, crab: .18, bar: .08, does: 'No junk, and twice as many bars. Needs 4,096 volts.' },
    { volts: 6, secs: 16, dig: 1, cap: 768, junk: 0, pearl: .2, crab: .2, bar: .14, does: 'One catch in seven is a metal bar. Needs 16,384 volts.' }],
    up: [['Copper drift net', { copper: 12, gear: 6, bracket: 3, core: 1 }, V12], ['Bronze drift net', { bronze: 12, cord: 6, amber: 6 }, V48], ['Steel drift net', { steel: 12, coil: 2, shell: 6, pearl: 4 }, V120], ['Skysteel drift net', { skysteel: 14, coil: 4, feather: 8 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal drift net', { dawnmetal: 12, coil: 6, frostcore: 8 }, DAWN], ['Voltsteel drift net', { voltsteel: 14, brightcoil: 2, tarrope: 10 }, VOLT]] },
  // blocks = how many generator blocks touching it are struck at a time. It takes whatever the block gives, and more on top.
  hammer: { on: 2, name: 'Stone hammer', blurb: 'Mines a stone generator. From steel on, it needs none.',
    in: { stone: 50, plank: 16, gear: 3 }, v: [
    { volts: 0, secs: 10, cap: 20, blocks: 1, does: 'One block beside it, every 10 seconds.' },
    { volts: 1, secs: 3, cap: 60, more: 1, blocks: 1, does: 'Much quicker, and twice the stone. Needs 16 volts.' },
    { volts: 2, secs: 3.4, cap: 120, more: 1, blocks: 2, does: 'Works two blocks beside it. Needs 64 volts.' },
    // From steel on it needs no generator, and brings what it did with every block it could reach: blocks times (1 + more), at once.
    { volts: 3, secs: 3.75, cap: 480, dig: 1, more: 1, blocks: 2, does: 'Makes stone out of plain ground. Needs 256 volts.' },
    { volts: 4, secs: 4, cap: 960, dig: 1, more: 1, blocks: 3, does: 'Makes nearly twice as much. Needs 1,024 volts.' },
    { volts: 5, secs: 5, cap: 1920, dig: 1, more: 1, blocks: 4, does: 'Makes more still. Needs 4,096 volts.' },
    { volts: 6, secs: 6, cap: 3840, dig: 1, more: 2, blocks: 4, does: 'Makes the most. Needs 16,384 volts.' }],
    up: [['Copper hammer', { copper: 10, gear: 4, bracket: 3 }, V12], ['Bronze hammer', { bronze: 10, gear: 6, amber: 4 }, V48], ['Steel hammer', { steel: 10, coil: 2, shell: 4 }, V120], ['Skysteel hammer', { skysteel: 12, coil: 3, feather: 6 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal hammer', { dawnmetal: 10, coil: 5, embercore: 6 }, DAWN], ['Voltsteel hammer', { voltsteel: 12, brightcoil: 1, zapwool: 8 }, VOLT]] },
  // tier = the hardest ore it can bite, like a pickaxe. more = ore on top of the 3 in a vein. The owner: the first two bring in less than the steel one, and the bronze one may bring in more.
  // From steel on it needs no vein: it digs the ore of the place it stands in (LOCAL), with stone and coal. dig = how many at a time. Of every hundred, SHARE are ore
  // for a steel one, fewer the rarer the ore, and rich more for each better one. What is left is always 80% stone and 20% coal. All the owner's rules.
  drill: { on: 2, name: 'Vein drill', blurb: 'Mines ore veins. From steel on, it digs ore out of plain ground.',
    in: { stone: 40, copper: 12, plank: 20, gear: 6 }, v: [
    { volts: 0, secs: 51, cap: 18, tier: 2, range: 1.6, more: 0, does: 'Coal and copper right beside it.' },
    { volts: 1, secs: 83, cap: 60, tier: 3, range: 3.6, more: 1, does: 'Iron too, within 3 tiles, and 1 more ore a vein. Needs 16 volts.' },
    { volts: 2, secs: 15, cap: 120, tier: 5, range: 4.6, more: 1, does: 'Tin and silver too, within 4 tiles. Needs 64 volts.' },
    { volts: 3, secs: 18, cap: 240, dig: 1, tier: 6, rich: 0, does: 'Needs no vein, but is slower than bronze. Digs the ore of the place it stands in. Needs 256 volts.' },
    { volts: 4, secs: 12, cap: 480, dig: 1, tier: 8, rich: 10, does: 'Digs rime, emberite and leafgold too. Needs 1,024 volts.' },
    { volts: 5, secs: 10, cap: 960, dig: 1, tier: 8, rich: 20, does: 'Digs faster. Needs 4,096 volts.' },
    { volts: 6, secs: 9, cap: 1920, dig: 1, tier: 8, rich: 30, does: 'Digs fastest of all. Needs 16,384 volts.' }],
    up: [['Copper drill', { copper: 16, gear: 8, bracket: 6, core: 4 }, V12], ['Bronze drill', { bronze: 18, gear: 8, amber: 8 }, V48], ['Steel drill', { steel: 18, coil: 3, shell: 8 }, V120], ['Skysteel drill', { skysteel: 20, coil: 5, feather: 12 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal drill', { dawnmetal: 16, coil: 8, frostcore: 12 }, DAWN], ['Voltsteel drill', { voltsteel: 18, brightcoil: 3, zapwool: 12 }, VOLT]] },
  // Sprinklers take no power. Each round waters every growing bed in reach. A gardener reaches as far as the sprinkler that went into it.
  sprinkler: { on: 3, name: 'Sprinkler', blurb: 'Waters beds around it. Watered crops grow twice as fast.',
    in: { copper: 8, plank: 12, gear: 3 }, v: [
    { volts: 0, secs: 12, range: 2.3, does: 'Waters everything within 2 tiles.' },
    { volts: 0, secs: 7, range: 4.3, does: 'Waters everything within 4 tiles.' },
    { volts: 0, secs: 5, range: 6.3, does: 'Waters everything within 6 tiles.' },
    { volts: 0, secs: 3, range: 8.3, does: 'Waters everything within 8 tiles.' },
    { volts: 0, secs: 2.5, range: 10.3, does: 'Waters everything within 10 tiles.' },
    { volts: 0, secs: 2, range: 12.3, does: 'Waters everything within 12 tiles.' },
    { volts: 0, secs: 1.5, range: 14.3, does: 'Waters everything within 14 tiles.' }],
    up: [['Copper sprinkler', { copper: 12, gear: 3, bracket: 3 }, V12], ['Bronze sprinkler', { bronze: 12, pane: 4, cord: 2 }, V48], ['Steel sprinkler', { steel: 12, coil: 2, pearl: 4 }, V120], ['Skysteel sprinkler', { skysteel: 14, coil: 4, petal: 8 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal sprinkler', { dawnmetal: 12, coil: 5, petal: 12 }, DAWN], ['Voltsteel sprinkler', { voltsteel: 14, brightcoil: 1, thorn: 8 }, VOLT]] },
  farmhand: { on: 3, name: 'Farmhand', blurb: 'Picks ripe crops and plants them again. From steel on, it needs only a seed.',
    in: { plank: 20, stick: 20, gear: 4 }, v: [
    { volts: 0, secs: 25, cap: 16, range: 1.6, does: 'One bed in 25 seconds, right beside it.' },
    { volts: 1, secs: 16, cap: 32, range: 2.3, does: 'Tends beds within 2 tiles. Needs 16 volts.' },
    { volts: 2, secs: 14, cap: 64, range: 3.3, does: 'Tends beds within 3 tiles. Needs 64 volts.' },
    // From steel on it tends no beds. One seed stays in and says what it grows, as if it had this many plants. The owner: a fixed rate, from the crop's own time and the water there.
    { volts: 3, plants: 30, cap: 240, dig: 1, does: 'Grows the seed you put in, with no beds. Needs 256 volts.' },
    { volts: 4, plants: 60, cap: 480, dig: 1, does: 'Grows twice as much. Needs 1,024 volts.' },
    { volts: 5, plants: 90, cap: 960, dig: 1, does: 'Grows three times as much. Needs 4,096 volts.' },
    { volts: 6, plants: 120, cap: 1920, dig: 1, does: 'Grows four times as much. Needs 16,384 volts.' }],
    up: [['Copper farmhand', { copper: 12, gear: 6, bracket: 4 }, V12], ['Bronze farmhand', { bronze: 12, gear: 6, amber: 4 }, V48], ['Steel farmhand', { steel: 12, coil: 2, shell: 6 }, V120], ['Skysteel farmhand', { skysteel: 14, coil: 4, petal: 8 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal farmhand', { dawnmetal: 12, coil: 5, petal: 12 }, DAWN], ['Voltsteel farmhand', { voltsteel: 14, brightcoil: 1, thorn: 8 }, VOLT]] },
  // trees = how many it cuts at a time. more = logs on top of the 5 a picker gets from a tree.
  // Its pouch holds saplings. It plants them on grass on every other tile, so there is always room to walk between.
  forester: { on: 4, name: 'Forester', blurb: 'Chops grown trees and plants them again. From steel on, it needs no trees.',
    in: { plank: 30, stone: 10, sapling: 4, gear: 4 }, v: [
    { volts: 0, secs: 30, cap: 20, range: 2.3, trees: 1, does: 'One tree every half minute, within 2 tiles.' },
    { volts: 1, secs: 3.6, cap: 120, range: 3.6, trees: 2, more: 1, does: 'Two trees at a time within 3 tiles, 1 more log each. Needs 16 volts.' },
    { volts: 2, secs: 4, cap: 240, range: 4.6, trees: 2, more: 1, does: 'Quicker, and reaches 4 tiles. Needs 64 volts.' },
    // From steel on it needs no trees: as much wood as this many trees give any machine, 5 logs each.
    { volts: 3, secs: 15, cap: 960, dig: 1, trees: 6, does: 'Makes wood out of plain ground. Needs 256 volts.' },
    { volts: 4, secs: 20, cap: 1600, dig: 1, trees: 10, does: 'Makes more wood. Needs 1,024 volts.' },
    { volts: 5, secs: 25, cap: 2240, dig: 1, trees: 14, does: 'Makes more wood. Needs 4,096 volts.' },
    { volts: 6, secs: 30, cap: 2880, dig: 1, trees: 18, does: 'Makes more wood. Needs 16,384 volts.' }],
    up: [['Copper forester', { copper: 12, gear: 6, bracket: 4 }, V12], ['Bronze forester', { bronze: 12, gear: 6, amber: 4 }, V48], ['Steel forester', { steel: 12, coil: 2, shell: 6 }, V120], ['Skysteel forester', { skysteel: 14, coil: 4, petal: 8 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal forester', { dawnmetal: 12, coil: 5, petal: 12 }, DAWN], ['Voltsteel forester', { voltsteel: 14, brightcoil: 1, thorn: 8 }, VOLT]] },
  // Both do nothing without power. tier = the toughest creature it works on, by the blade that creature takes. waits = how many stand in the light at once. dmg = one strike.
  lurelamp: { on: 6, at: { needs: 'hollow', plans: 'tidecap' }, name: 'Lure lamp', blurb: 'Draws in and dazes creatures you have beaten here.',
    in: { bronze: 16, pane: 6, amber: 10, spark: 10, gear: 6 }, v: [
    { volts: 2, secs: 50, tier: 4, waits: 1, does: 'Calls one creature at a time. Needs power, up to 64 volts.' },
    { volts: 3, secs: 45, tier: 5, waits: 2, does: 'Calls two at once, tougher ones too. Needs 256 volts.' },
    { volts: 4, secs: 40, tier: 99, waits: 3, does: 'Calls three at once, anything you have beaten. Needs 1,024 volts.' },
    { volts: 5, secs: 35, tier: 99, waits: 4, does: 'Quicker, four at once. Needs 4,096 volts.' },
    { volts: 6, secs: 30, tier: 99, waits: 5, does: 'Quicker still, five at once. Needs 16,384 volts.' }],
    up: [['Steel lure lamp', { steel: 18, coil: 4, petal: 12 }, { needs: 'garden', plans: 'snuffer' }], ['Skysteel lure lamp', { skysteel: 22, coil: 8, embercore: 10 }, { needs: 'epit', plans: 'longdark' }], ['Dawnmetal lure lamp', { dawnmetal: 18, coil: 10, embercore: 14 }, { needs: 'epit', lock: 'crucible', plans: 'longdark' }], ['Voltsteel lure lamp', { voltsteel: 20, brightcoil: 3, zapwool: 12 }, { needs: 'sden', plans: 'longdark' }]] },
  sparkcoil: { on: 6, at: { needs: 'hollow', plans: 'tidecap' }, name: 'Spark coil', blurb: 'Beats creatures at a lure lamp and keeps their drops.',
    in: { bronze: 16, coil: 4, shell: 8, spark: 8, gear: 8 }, v: [
    { volts: 2, secs: 4, dmg: 4, tier: 4, range: 2.6, cap: 40, does: 'Reaches a lamp within 2 tiles. Needs power, up to 64 volts.' },
    { volts: 3, secs: 4, dmg: 12, tier: 5, range: 3.6, cap: 120, does: 'Hits three times as hard, within 3 tiles. Needs 256 volts.' },
    { volts: 4, secs: 4, dmg: 32, tier: 99, range: 4.6, cap: 300, does: 'Beats anything a lamp can call, within 4 tiles. Needs 1,024 volts.' },
    { volts: 5, secs: 4, dmg: 60, tier: 99, range: 5.6, cap: 600, does: 'Hits nearly twice as hard, within 5 tiles. Needs 4,096 volts.' },
    { volts: 6, secs: 4, dmg: 110, tier: 99, range: 6.6, cap: 1200, does: 'Hits nearly twice as hard again, within 6 tiles. Needs 16,384 volts.' }],
    up: [['Steel coil', { steel: 18, coil: 6, feather: 12 }, { needs: 'ppit', plans: 'snuffer' }], ['Skysteel coil', { skysteel: 22, coil: 8, frostcore: 10 }, { needs: 'epit', plans: 'longdark' }], ['Dawnmetal coil', { dawnmetal: 18, coil: 10, frostcore: 14 }, { needs: 'epit', lock: 'crucible', plans: 'longdark' }], ['Voltsteel coil', { voltsteel: 20, brightcoil: 3, zapwool: 12 }, { needs: 'sden', plans: 'longdark' }]] },
  // The owner: a grinder that simulates, a separate thing, from skysteel on (grinder.js). Big creatures take twice the seconds. The pace matches a lamp and coil of the same metal.
  grinder: { on: 6, at: { needs: 'epit', plans: 'longdark' }, name: 'Mob grinder', blurb: 'Makes the drops of a creature you have beaten here.',
    in: { skysteel: 30, coil: 14, embercore: 10, frostcore: 10, gear: 12 }, v: [
    { volts: 4, secs: 40, cap: 300, does: 'One creature\'s drops every 10 seconds. Big ones take twice as long. Needs 1,024 volts.' },
    { volts: 5, secs: 35, cap: 600, does: 'One every 7 seconds. Needs 4,096 volts.' },
    { volts: 6, secs: 30, cap: 1200, does: 'One every 5 seconds. Needs 16,384 volts.' }],
    up: [['Dawnmetal grinder', { dawnmetal: 26, coil: 16, embercore: 14, frostcore: 14 }, { needs: 'epit', lock: 'crucible', plans: 'longdark' }], ['Voltsteel grinder', { voltsteel: 28, brightcoil: 5, zapwool: 18 }, { needs: 'sden', plans: 'longdark' }]] },
  // Not crafted: a steel (or skysteel) sprinkler and farmhand that stand side by side become one of these.
  gardener: { on: 5, name: 'Gardener', blurb: 'Grows a seed and waters itself and the beds around it.', v: [
    // Half as many plants again as a farmhand, and always watered. It still waters every bed in reach.
    { volts: 3, plants: 45, cap: 480, dig: 1, range: 8.3, spray: 8, does: 'Grows the seed you put in, and waters beds within 8 tiles. Needs 256 volts.' },
    { volts: 4, plants: 90, cap: 960, dig: 1, range: 10.3, spray: 8, does: 'Grows the seed you put in, and waters beds within 10 tiles. Needs 1,024 volts.' },
    { volts: 5, plants: 135, cap: 1920, dig: 1, range: 12.3, spray: 8, does: 'Grows the seed you put in, and waters beds within 12 tiles. Needs 4,096 volts.' },
    { volts: 6, plants: 180, cap: 3840, dig: 1, range: 14.3, spray: 8, does: 'Grows the seed you put in, and waters beds within 14 tiles. Needs 16,384 volts.' }],
    up: [['Skysteel gardener', { skysteel: 20, coil: 6, petal: 12 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal gardener', { dawnmetal: 18, coil: 8, petal: 18 }, DAWN], ['Voltsteel gardener', { voltsteel: 20, brightcoil: 2, thorn: 12 }, VOLT]] },
};
export const JOIN = { steel: 10, coil: 4, gear: 6 }, JOIN_FROM = 3; // what combining costs, and the lowest tier it takes
// The ore under each place. Where nothing is named there is none, so a drill digs stone. test/deep.mjs checks it against the veins on the map.
const under = { ore: 'quarry yard', ironore: 'pit', tinore: 'dunes dpit basin', silverore: 'reef bar flats shoal', stormore: 'peaks ppit crag', rimeore: 'frost fpit still', emberore: 'ember epit', leafore: 'greenwild gpit grove' };
export const LOCAL = Object.fromEntries(Object.entries(under).flatMap(([ore, l]) => l.split(' ').map(i => [i, ore]))), SHARE = { ore: 65, ironore: 60, tinore: 60, silverore: 50, stormore: 40, rimeore: 30, emberore: 25, leafore: 20 }, COALS = .2, EDGE = 6; // COALS = coal in whatever is not ore. EDGE = how far ground built onto an island still counts as that island
// What a picker from steel on finds, in every hundred finds. A find is as much as any picker gets for breaking one: 4 stone, 2 cloth, 1 wild berry. First what stands on that island to break, then its wild finds. Ore and coal are for drills.
// Ground you built far from any island counts as Home, and so does an island nobody has been to.
const wild = (berries, shroom, herb) => ({ berries, shroom, herb });
export const GROWN = [
  ['home meadow dusk beacon', { wood: 30, fibre: 25, seed: 15, ...wild(10, 10, 10) }],
  ['quarry pit yard', { stone: 70, ...wild(10, 10, 10) }],
  ['dunes dpit basin', { sand: 50, thread: 20, ...wild(10, 10, 10) }],
  ['reef bar shoal', { sand: 70, ...wild(10, 10, 10) }],
  ['flats', { sand: 40, cloth: 30, ...wild(10, 10, 10) }],
  ['marsh', { clay: 40, reed: 30, ...wild(10, 10, 10) }],
  ['hollow last', { stone: 40, ...wild(10, 40, 10) }],
  ['peaks ppit crag', { stone: 40, ...wild(10, 10, 40) }],
  ['garden court', { petal: 70, ...wild(10, 10, 10) }],
  ['frost fpit still', { stone: 40, ...wild(40, 10, 10) }],
  ['ember epit', { stone: 40, ...wild(10, 40, 10) }],
  ['greenwild gpit grove', { wood: 30, vine: 20, fibre: 20, ...wild(10, 10, 10) }],
  ['fleet wrecks fhold flagship', { cloth: 30, wood: 20, thread: 20, ...wild(10, 10, 10) }],
  ['storm sden seye', { stone: 40, ...wild(40, 10, 10) }],
  ['mirror twins mden mlake', { sand: 40, ...wild(10, 10, 40) }],
  ['dark ddeep dsun', { stone: 40, ...wild(10, 40, 10) }],
];
export const DEEP = 3; // the first drill that needs no vein
export const POUCH = 24, HOLDS = 50;        // seeds a farmhand or saplings a forester carries, things a recycler takes at once
// Share of casts by hand that bring junk, from a fishing level up. Set by the owner. rules.js wins if it has junkAt(level) of its own.
export const HOOKED = [[0, 1 / 6], [1, 1 / 10], [5, 1 / 15], [10, 1 / 20], [15, 0]];
export const hooked = level => HOOKED.findLast(([from]) => level >= from)[1];
// Junk. It has no recipe, so the recycler has a list for it: [item, fewest, most, share]. The shares follow Stardew Valley's.
// after = the island that has to be reached before it (or that outcome) turns up, so junk never gives something ahead of its time.
export const JUNK = {
  clump:   { name: 'Tangled clump',     out: [['stone', 1, 3, .49], ['coal', 1, 3, .3], ['ore', 1, 3, .21]] },
  snag:    { name: 'Sodden branch',     out: [['wood', 1, 3, .75], ['coal', 1, 3, .25]] },
  letter:  { name: 'Washed-out letter', out: [['fibre', 3, 3, .9], ['thread', 1, 1, .1, 'dunes']] },
  shade:   { name: 'Cracked lamp glass', after: 'dunes', out: [['glass', 1, 1, 1]] },
  bottle:  { name: 'Chipped bottle',    after: 'dunes', out: [['sand', 1, 3, 1]] },
};
// ---- the same, in the shapes rules.js spreads into its own tables
export const AUTOS = Object.fromEntries(Object.entries(LADDER).filter(([, L]) => L.on <= AUTO_ON));
const map = f => Object.fromEntries(Object.entries(AUTOS).map(f).filter(Boolean));
export const A_ITEMS = { ...map(([k, L]) => [k, { name: L.name }]), ...Object.fromEntries(Object.entries(JUNK).map(([k, J]) => [k, { name: J.name, junk: true }])) };
export const A_PLACE = map(([k]) => [k, ['machine', k]]);
export const A_MACHINES = map(([k, L]) => [k, { cost: { [k]: 1 }, draws: L.v.some(V => V.volts), blurb: L.blurb, v: L.v }]);
export const A_UPGRADES = map(([k, L]) => [k, L.up.map(([name, cost, at]) => ({ name, cost, ...at }))]);
export const A_CRAFT = map(([k, L]) => L.in && [k, { in: L.in, n: 1, needs: 'quarry', ...L.at }]);
export const A_WHERE = { ...Object.fromEntries(Object.keys(JUNK).map(k => [k, 'A recycler makes something of it.'])), ...(AUTOS.gardener ? { gardener: 'Combine a steel sprinkler and a steel farmhand, side by side.' } : {}) };
