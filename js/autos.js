// Machines that work for you, one ladder for each skill, and the recycler. All data and numbers; the rules are in makers.js.
// AUTO_ON says how many pieces are in the game: 1 recycler, junk and drift net. 2 stone hammer and vein drill. 3 sprinkler and farmhand. 4 forester. 5 the gardener, which is both in one.
export const AUTO_ON = 6; // 6 the lure lamp and spark coil (lures.js)
const V12 = { needs: 'pit', plans: 'foreman' }, V48 = { needs: 'marsh', plans: 'foreman' }, V120 = { needs: 'flats', plans: 'swallower' }, DAWN = { needs: 'epit', lock: 'crucible', plans: 'tidecap' }, VOLT = { needs: 'sden', plans: 'tidecap' };
// secs = seconds for one job at walking pace. Electricity divides it by up to 1.5, 2, 3, 4, 5 or 6. Without power every tier still works, at 1.
// cap = how much it holds before it rests. does = the line on its card.
const LADDER = {
  recycler: { on: 1, name: 'Recycler', blurb: 'Takes things apart and gives back some of what they were made of.',
    in: { stone: 40, copper: 10, gear: 5 }, v: [
    { volts: 0, secs: 30, part: 3, does: 'Gives back a quarter of what something was made of. Slowly.' },
    { volts: 1, secs: 24, part: 4, does: 'Gives back a third. Takes up to 16 volts.' },
    { volts: 2, secs: 18, part: 6, does: 'Gives back half. Takes up to 64 volts.' },
    { volts: 3, secs: 12, part: 9, does: 'Gives back three quarters. Takes up to 256 volts.' },
    { volts: 4, secs: 8, part: 12, does: 'Gives back everything. Takes up to 1,024 volts.' },
    { volts: 5, secs: 5, part: 12, does: 'Gives back everything, and faster. Takes up to 4,096 volts.' },
    { volts: 6, secs: 3, part: 12, does: 'Gives back everything, as fast as you can feed it. Takes up to 16,384 volts.' }],
    up: [['Copper recycler', { copper: 14, gear: 6, bracket: 4, core: 2 }, V12], ['Bronze recycler', { bronze: 14, gear: 6, amber: 6 }, V48], ['Steel recycler', { steel: 16, coil: 3, shell: 6 }, V120], ['Skysteel recycler', { skysteel: 20, coil: 6, feather: 10 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal recycler', { dawnmetal: 16, coil: 8, embercore: 10 }, DAWN], ['Voltsteel recycler', { voltsteel: 18, brightcoil: 3, zapwool: 12 }, VOLT]] },
  // junk = share of catches that are junk. good = share that is something better. each = whether goods come in their usual number.
  driftnet: { on: 1, name: 'Drift net', blurb: 'Hangs over an edge, into clouds or a lake, and catches whatever drifts in.',
    in: { stick: 16, fibre: 40, gear: 4 }, v: [
    { volts: 0, secs: 75, cap: 12, junk: .65, does: 'One catch in 75 seconds, mostly junk.' },
    { volts: 1, secs: 45, cap: 24, junk: .45, does: 'A motor winds it in, so less junk gets tangled. Takes up to 16 volts.' },
    { volts: 2, secs: 36, cap: 48, junk: .3, pearl: .08, does: 'Finer mesh, which holds pearls at the Reef. Takes up to 64 volts.' },
    { volts: 3, secs: 30, cap: 96, junk: .15, pearl: .12, crab: .12, does: 'Heavy enough to drag a lake bed for crabs. Takes up to 256 volts.' },
    { volts: 4, secs: 24, cap: 192, junk: .05, pearl: .15, crab: .15, bar: .04, does: 'Hardly any junk, and now and then a sunken metal bar. Takes up to 1,024 volts.' },
    { volts: 5, secs: 20, cap: 384, junk: 0, pearl: .18, crab: .18, bar: .08, does: 'No junk at all, and twice as many sunken bars. Takes up to 4,096 volts.' },
    { volts: 6, secs: 16, cap: 768, junk: 0, pearl: .2, crab: .2, bar: .14, does: 'One catch in seven is a sunken metal bar. Takes up to 16,384 volts.' }],
    up: [['Copper drift net', { copper: 12, gear: 6, bracket: 3, core: 1 }, V12], ['Bronze drift net', { bronze: 12, cord: 6, amber: 6 }, V48], ['Steel drift net', { steel: 12, coil: 2, shell: 6, pearl: 4 }, V120], ['Skysteel drift net', { skysteel: 14, coil: 4, feather: 8 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal drift net', { dawnmetal: 12, coil: 6, frostcore: 8 }, DAWN], ['Voltsteel drift net', { voltsteel: 14, brightcoil: 2, tarrope: 10 }, VOLT]] },
  // blocks = how many generator blocks touching it are struck at a time. It takes whatever the block gives, and more on top.
  hammer: { on: 2, name: 'Stone hammer', blurb: 'Breaks the fresh stone of a generator, over and over.',
    in: { stone: 50, plank: 16, gear: 3 }, v: [
    { volts: 0, secs: 10, cap: 20, blocks: 1, does: 'Breaks a generator block right beside it every 10 seconds.' },
    { volts: 1, secs: 3, cap: 60, more: 1, blocks: 1, does: 'Much quicker, and gets twice as much from the block. Takes up to 16 volts.' },
    { volts: 2, secs: 3.4, cap: 120, more: 1, blocks: 2, does: 'Works two generator blocks that touch it. Takes up to 64 volts.' },
    { volts: 3, secs: 3.6, cap: 240, more: 1, blocks: 2, does: 'Quicker still, on two generator blocks that touch it. Takes up to 256 volts.' },
    { volts: 4, secs: 4, cap: 480, more: 1, blocks: 3, does: 'Works three generator blocks that touch it. Takes up to 1,024 volts.' },
    { volts: 5, secs: 4, cap: 960, more: 1, blocks: 4, does: 'Works four generator blocks that touch it. Takes up to 4,096 volts.' },
    { volts: 6, secs: 4, cap: 1920, more: 2, blocks: 4, does: 'Works four generator blocks, and gets three times as much from each. Takes up to 16,384 volts.' }],
    up: [['Copper hammer', { copper: 10, gear: 4, bracket: 3 }, V12], ['Bronze hammer', { bronze: 10, gear: 6, amber: 4 }, V48], ['Steel hammer', { steel: 10, coil: 2, shell: 4 }, V120], ['Skysteel hammer', { skysteel: 12, coil: 3, feather: 6 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal hammer', { dawnmetal: 10, coil: 5, embercore: 6 }, DAWN], ['Voltsteel hammer', { voltsteel: 12, brightcoil: 1, zapwool: 8 }, VOLT]] },
  // tier = the hardest ore it can bite, like a pickaxe. more = ore on top of the 3 a picker gets, which is why a picker may leave it a vein (claimed in makers.js).
  // From steel on it needs no vein: it digs the ground it stands on. dig = ores a time, one kind each time, and finds = the loot table (bigger comes up more often). No coal: a row of drills would dig up its own fuel, and power has to be built.
  drill: { on: 2, name: 'Vein drill', blurb: 'Digs out ore veins around it, and waits for them to grow back. From steel on it digs ore straight out of the ground.',
    in: { stone: 40, copper: 12, plank: 20, gear: 6 }, v: [
    { volts: 0, secs: 30, cap: 18, tier: 2, range: 1.6, more: 0, does: 'Coal and copper right beside it. Half a minute for each vein.' },
    { volts: 1, secs: 8, cap: 60, tier: 3, range: 3.6, more: 1, does: 'Iron too, within 3 tiles, and 1 more ore from each vein. Takes up to 16 volts.' },
    { volts: 2, secs: 8, cap: 120, tier: 5, range: 4.6, more: 1, does: 'Tin and silver too, within 4 tiles. Takes up to 64 volts.' },
    { volts: 3, secs: 9, cap: 240, dig: 3, finds: { ore: 34, ironore: 30, tinore: 19, silverore: 12, stormore: 5 }, does: 'Needs no vein. Digs a mix of ores out of the ground, up to stormite. Takes up to 256 volts.' },
    { volts: 4, secs: 9, cap: 480, dig: 3, finds: { ore: 26, ironore: 25, tinore: 20, silverore: 15, stormore: 8, rimeore: 4, emberore: 2 }, does: 'Digs faster and deeper, and now and then finds rime or emberite. Takes up to 1,024 volts.' },
    { volts: 5, secs: 9, cap: 960, dig: 4, finds: { ore: 20, ironore: 21, tinore: 20, silverore: 17, stormore: 11, rimeore: 6, emberore: 4, leafore: 1 }, does: 'Digs up 4 ores at a time, rare ones more often, and a little leafgold. Takes up to 4,096 volts.' },
    { volts: 6, secs: 9, cap: 1920, dig: 5, finds: { ore: 13, ironore: 18, tinore: 19, silverore: 19, stormore: 13, rimeore: 9, emberore: 6, leafore: 3 }, does: 'Digs up 5 ores at a time, and rare ones most often of all. Takes up to 16,384 volts.' }],
    up: [['Copper drill', { copper: 16, gear: 8, bracket: 6, core: 4 }, V12], ['Bronze drill', { bronze: 18, gear: 8, amber: 8 }, V48], ['Steel drill', { steel: 18, coil: 3, shell: 8 }, V120], ['Skysteel drill', { skysteel: 20, coil: 5, feather: 12 }, { needs: 'ppit', plans: 'tidecap' }], ['Dawnmetal drill', { dawnmetal: 16, coil: 8, frostcore: 12 }, DAWN], ['Voltsteel drill', { voltsteel: 18, brightcoil: 3, zapwool: 12 }, VOLT]] },
  // wets = beds it waters at a time.
  sprinkler: { on: 3, name: 'Sprinkler', blurb: 'Waters growing beds around it. A watered bed grows twice as fast for 25 seconds.',
    in: { copper: 8, plank: 12, gear: 3 }, v: [
    { volts: 0, secs: 12, wets: 1, range: 1.6, does: 'One bed in 12 seconds, right beside it.' },
    { volts: 1, secs: 10, wets: 2, range: 2.3, does: 'Two beds at a time, within 2 tiles. Takes up to 16 volts.' },
    { volts: 2, secs: 9, wets: 3, range: 3.3, does: 'Three beds at a time, within 3 tiles. Takes up to 64 volts.' },
    { volts: 3, secs: 8, wets: 5, range: 4.3, does: 'Five beds at a time, within 4 tiles. Takes up to 256 volts.' },
    { volts: 4, secs: 8, wets: 9, range: 5.3, does: 'Nine beds at a time, within 5 tiles. Takes up to 1,024 volts.' },
    { volts: 5, secs: 8, wets: 14, range: 6.3, does: 'Fourteen beds at a time, within 6 tiles. Takes up to 4,096 volts.' },
    { volts: 6, secs: 8, wets: 20, range: 7.3, does: 'Twenty beds at a time, within 7 tiles. Takes up to 16,384 volts.' }],
    up: [['Copper sprinkler', { copper: 12, gear: 3, bracket: 3 }, V12], ['Bronze sprinkler', { bronze: 12, pane: 4, cord: 2 }, V48], ['Steel sprinkler', { steel: 12, coil: 2, pearl: 4 }, V120], ['Skysteel sprinkler', { skysteel: 14, coil: 4, petal: 8 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal sprinkler', { dawnmetal: 12, coil: 5, petal: 12 }, DAWN], ['Voltsteel sprinkler', { voltsteel: 14, brightcoil: 1, thorn: 8 }, VOLT]] },
  farmhand: { on: 3, name: 'Farmhand', blurb: 'Picks ripe beds, plants them again, and sows empty ones from its seed pouch.',
    in: { plank: 20, stick: 20, gear: 4 }, v: [
    { volts: 0, secs: 25, cap: 16, range: 1.6, does: 'One bed in 25 seconds, right beside it.' },
    { volts: 1, secs: 16, cap: 32, range: 2.3, does: 'Tends beds within 2 tiles. Takes up to 16 volts.' },
    { volts: 2, secs: 14, cap: 64, range: 3.3, does: 'Tends beds within 3 tiles. Takes up to 64 volts.' },
    { volts: 3, secs: 12, cap: 128, range: 4.3, does: 'Tends beds within 4 tiles. Takes up to 256 volts.' },
    { volts: 4, secs: 8, cap: 256, range: 5.3, does: 'Tends beds within 5 tiles. Takes up to 1,024 volts.' },
    { volts: 5, secs: 7, cap: 512, range: 6.3, does: 'Tends beds within 6 tiles, and quicker. Takes up to 4,096 volts.' },
    { volts: 6, secs: 6, cap: 1024, range: 7.3, does: 'Tends beds within 7 tiles, and quicker still. Takes up to 16,384 volts.' }],
    up: [['Copper farmhand', { copper: 12, gear: 6, bracket: 4 }, V12], ['Bronze farmhand', { bronze: 12, gear: 6, amber: 4 }, V48], ['Steel farmhand', { steel: 12, coil: 2, shell: 6 }, V120], ['Skysteel farmhand', { skysteel: 14, coil: 4, petal: 8 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal farmhand', { dawnmetal: 12, coil: 5, petal: 12 }, DAWN], ['Voltsteel farmhand', { voltsteel: 14, brightcoil: 1, thorn: 8 }, VOLT]] },
  // trees = how many it cuts at a time. more = logs on top of the 5 a picker gets from a tree.
  // Its pouch holds saplings. It plants them on grass on every other tile, so there is always room to walk between.
  forester: { on: 4, name: 'Forester', blurb: 'Chops grown trees, plants each again, and sets out saplings from its pouch.',
    in: { plank: 30, stone: 10, sapling: 4, gear: 4 }, v: [
    { volts: 0, secs: 30, cap: 20, range: 2.3, trees: 1, does: 'One tree every half minute, within 2 tiles.' },
    { volts: 1, secs: 3.6, cap: 120, range: 3.6, trees: 2, more: 1, does: 'Two trees at a time within 3 tiles, and 1 more log from each. Takes up to 16 volts.' },
    { volts: 2, secs: 4, cap: 240, range: 4.6, trees: 2, more: 1, does: 'Quicker, and reaches 4 tiles. Takes up to 64 volts.' },
    { volts: 3, secs: 7, cap: 400, range: 5.6, trees: 3, more: 2, does: 'Three trees at a time within 5 tiles, and 2 more logs from each. Takes up to 256 volts.' },
    { volts: 4, secs: 11, cap: 600, range: 6.6, trees: 4, more: 2, does: 'Four trees at a time within 6 tiles. Takes up to 1,024 volts.' },
    { volts: 5, secs: 11, cap: 900, range: 7.6, trees: 5, more: 3, does: 'Five trees at a time within 7 tiles, and 3 more logs from each. Takes up to 4,096 volts.' },
    { volts: 6, secs: 11, cap: 1200, range: 8.6, trees: 6, more: 4, does: 'Six trees at a time within 8 tiles, and 4 more logs from each. Takes up to 16,384 volts.' }],
    up: [['Copper forester', { copper: 12, gear: 6, bracket: 4 }, V12], ['Bronze forester', { bronze: 12, gear: 6, amber: 4 }, V48], ['Steel forester', { steel: 12, coil: 2, shell: 6 }, V120], ['Skysteel forester', { skysteel: 14, coil: 4, petal: 8 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal forester', { dawnmetal: 12, coil: 5, petal: 12 }, DAWN], ['Voltsteel forester', { voltsteel: 14, brightcoil: 1, thorn: 8 }, VOLT]] },
  // Both do nothing without power. tier = the toughest creature it works on, by the blade that creature takes. waits = how many stand in the light at once. dmg = one strike.
  lurelamp: { on: 6, at: { needs: 'hollow', plans: 'tidecap' }, name: 'Lure lamp', blurb: 'Its light draws in creatures you have already beaten around here. They stand dazed and harm no one.',
    in: { bronze: 16, pane: 6, amber: 10, spark: 10, gear: 6 }, v: [
    { volts: 2, secs: 50, tier: 4, waits: 1, does: 'Calls one creature at a time. Needs power, up to 64 volts.' },
    { volts: 3, secs: 45, tier: 5, waits: 2, does: 'Quicker, calls tougher creatures, and holds two at once. Takes up to 256 volts.' },
    { volts: 4, secs: 40, tier: 99, waits: 3, does: 'Calls anything you have beaten, and holds three at once. Takes up to 1,024 volts.' },
    { volts: 5, secs: 35, tier: 99, waits: 4, does: 'Quicker, and holds four at once. Takes up to 4,096 volts.' },
    { volts: 6, secs: 30, tier: 99, waits: 5, does: 'Quicker still, and holds five at once. Takes up to 16,384 volts.' }],
    up: [['Steel lure lamp', { steel: 18, coil: 4, petal: 12 }, { needs: 'garden', plans: 'snuffer' }], ['Skysteel lure lamp', { skysteel: 22, coil: 8, embercore: 10 }, { needs: 'epit', plans: 'longdark' }], ['Dawnmetal lure lamp', { dawnmetal: 18, coil: 10, embercore: 14 }, { needs: 'epit', lock: 'crucible', plans: 'longdark' }], ['Voltsteel lure lamp', { voltsteel: 20, brightcoil: 3, zapwool: 12 }, { needs: 'sden', plans: 'longdark' }]] },
  sparkcoil: { on: 6, at: { needs: 'hollow', plans: 'tidecap' }, name: 'Spark coil', blurb: 'Strikes creatures dazed by a lure lamp, and keeps what they leave.',
    in: { bronze: 16, coil: 4, shell: 8, spark: 8, gear: 8 }, v: [
    { volts: 2, secs: 4, dmg: 4, tier: 4, range: 2.6, cap: 40, does: 'Reaches a lamp within 2 tiles. Needs power, up to 64 volts.' },
    { volts: 3, secs: 4, dmg: 12, tier: 5, range: 3.6, cap: 120, does: 'Hits three times as hard and reaches a lamp within 3 tiles. Takes up to 256 volts.' },
    { volts: 4, secs: 4, dmg: 32, tier: 99, range: 4.6, cap: 300, does: 'Strong enough for anything a lamp can call, within 4 tiles. Takes up to 1,024 volts.' },
    { volts: 5, secs: 4, dmg: 60, tier: 99, range: 5.6, cap: 600, does: 'Hits nearly twice as hard, within 5 tiles. Takes up to 4,096 volts.' },
    { volts: 6, secs: 4, dmg: 110, tier: 99, range: 6.6, cap: 1200, does: 'Hits nearly twice as hard again, within 6 tiles. Takes up to 16,384 volts.' }],
    up: [['Steel coil', { steel: 18, coil: 6, feather: 12 }, { needs: 'ppit', plans: 'snuffer' }], ['Skysteel coil', { skysteel: 22, coil: 8, frostcore: 10 }, { needs: 'epit', plans: 'longdark' }], ['Dawnmetal coil', { dawnmetal: 18, coil: 10, frostcore: 14 }, { needs: 'epit', lock: 'crucible', plans: 'longdark' }], ['Voltsteel coil', { voltsteel: 20, brightcoil: 3, zapwool: 12 }, { needs: 'sden', plans: 'longdark' }]] },
  // Not crafted: a steel (or skysteel) sprinkler and farmhand that stand side by side become one of these.
  gardener: { on: 5, name: 'Gardener', blurb: 'Waters, picks and plants, all in one.', v: [
    { volts: 3, secs: 9, cap: 256, range: 5.3, wets: 6, spray: 8, does: 'Waters, picks and plants within 5 tiles. Takes up to 256 volts.' },
    { volts: 4, secs: 6, cap: 512, range: 6.3, wets: 12, spray: 8, does: 'Waters, picks and plants within 6 tiles, faster. Takes up to 1,024 volts.' },
    { volts: 5, secs: 5, cap: 1024, range: 7.3, wets: 18, spray: 8, does: 'Waters, picks and plants within 7 tiles, faster still. Takes up to 4,096 volts.' },
    { volts: 6, secs: 4, cap: 2048, range: 8.3, wets: 26, spray: 8, does: 'Waters, picks and plants within 8 tiles, faster than any other. Takes up to 16,384 volts.' }],
    up: [['Skysteel gardener', { skysteel: 20, coil: 6, petal: 12 }, { needs: 'garden', plans: 'tidecap' }], ['Dawnmetal gardener', { dawnmetal: 18, coil: 8, petal: 18 }, DAWN], ['Voltsteel gardener', { voltsteel: 20, brightcoil: 2, thorn: 12 }, VOLT]] },
};
export const JOIN = { steel: 10, coil: 4, gear: 6 }, JOIN_FROM = 3; // what combining costs, and the lowest tier it takes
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
export const A_MACHINES = map(([k, L]) => [k, { cost: { [k]: 1 }, draws: true, blurb: L.blurb, v: L.v }]);
export const A_UPGRADES = map(([k, L]) => [k, L.up.map(([name, cost, at]) => ({ name, cost, ...at }))]);
export const A_CRAFT = map(([k, L]) => L.in && [k, { in: L.in, n: 1, needs: 'quarry', ...L.at }]);
export const A_WHERE = { ...Object.fromEntries(Object.keys(JUNK).map(k => [k, 'Comes up on a fishing line now and then, or in a drift net. A recycler makes something of it.'])), ...(AUTOS.gardener ? { gardener: 'Stand a steel sprinkler right beside a steel farmhand, then combine them.' } : {}) };
