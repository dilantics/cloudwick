// Electricity beyond the dynamo: every number. rules.js spreads these into its own tables. POWER_ON is how many pieces are switched on, 1 to 7.
// 1 sap, rubber and cables  2 windmill  3 battery and sun panel  4 electric lamps  5 tide wheel and moon mirror  6 lightning rod and the storm  7 dawn heart
export const POWER_ON = 7;
const upTo = l => Object.assign({}, ...l.slice(0, POWER_ON)), lists = l => l.slice(0, POWER_ON).flat();
// n = the part of its metal's volts a source gives: 16 for copper, then 64, 256 and 1024 (VOLTS in rules.js). A machine wants exactly the volts of its own metal, so n is also how many machines one source runs. Stored work is volts for a second.
const METALS = ['cable', 'bronzecable', 'steelcable', 'skycable'], THICK = METALS.flatMap(k => [4, 16].map(x => [k + x, k, x])); // cable four and sixteen times as thick
export const POWER = {
  // max: the volts each holds, everything on the line together. A line is as strong as its weakest piece. core = a metal wire that goes into a copper cable and reuses its rubber, and the piece is then the same as a covered cable of that metal. whole = that cable, which is what comes back. as = what a covered cable is once it lies there.
  wires: { bare: { max: 64 }, cable: { max: 64 }, bronzewire: { max: 256, core: true, whole: 'bronzecable' }, steelwire: { max: 1024, core: true, whole: 'steelcable' }, skywire: { max: 4096, core: true, whole: 'skycable' }, bronzecable: { max: 256, as: 'bronzewire' }, steelcable: { max: 1024, as: 'steelwire' }, skycable: { max: 4096, as: 'skywire' },
    ...Object.fromEntries(THICK.map(([k, base, x]) => [k, { max: 16 * 4 ** (METALS.indexOf(base) + 1) * x, as: k, x }])) },
  // shock: hearts lost by stepping on bare wire while power runs through it.
  shock: 1,
  sap: { every: 120, cap: 1 },                        // seconds for one sap from the tree the tap hangs on
  wind: [ // by tiles from the beacon: how many machines a windmill runs there
    { from: 0, n: 3 / 16, name: 'Still air' }, { from: 15, n: 1 / 4, name: 'A breeze' }, { from: 40, n: 3 / 8, name: 'Good wind' }, { from: 90, n: 1 / 2, name: 'A gale' }],
  lamp: { draw: .02, near: 6 },                       // a lamp uses a fiftieth of a machine. near = how far a switch reaches when it is not in a room
  coal: 1, jar: 1,                                // a dynamo, whatever it burns, and a storm jar for what stands near it
  tailwind: 2, sun: 1 / 4, tide: 1 / 2, moon: 1,
  push: 4, store: [6400, 48000, 340000, 2560000],                    // how many machines of its own metal a battery runs at once, and the work it holds, by tier
  strike: { work: 76800, storm: 10, peaks: 60 },        // one strike, and the seconds between strikes in a storm and on the Windy Peaks
};
export const P_ITEMS = upTo([{ sap: { name: 'Sap' }, rubber: { name: 'Rubber' }, bare: { name: 'Bare wire' }, cable: { name: 'Copper cable' }, bronzewire: { name: 'Bronze wire' }, steelwire: { name: 'Steel wire' }, skywire: { name: 'Skysteel wire' }, bronzecable: { name: 'Bronze cable' }, steelcable: { name: 'Steel cable' }, skycable: { name: 'Skysteel cable' }, cable4: { name: 'Copper cable 4x' }, cable16: { name: 'Copper cable 16x' }, bronzecable4: { name: 'Bronze cable 4x' }, bronzecable16: { name: 'Bronze cable 16x' }, steelcable4: { name: 'Steel cable 4x' }, steelcable16: { name: 'Steel cable 16x' }, skycable4: { name: 'Skysteel cable 4x' }, skycable16: { name: 'Skysteel cable 16x' }, tap: { name: 'Sap tap' } }, { mill: { name: 'Copper windmill' } }, { battery: { name: 'Copper battery' }, sun: { name: 'Copper sun panel' } }, { bulb: { name: 'Electric lamp' }, lightswitch: { name: 'Light switch' } }, { tide: { name: 'Tide wheel' }, moon: { name: 'Moon mirror' } }, { rod480: { name: 'Lightning rod' } }, { dawnheart: { name: 'Dawn heart' } }]);
const volts = n => `${n.toLocaleString('en-US')} volts`;
const tiers = f => [1, 2, 3, 4].map(volts => ({ volts, does: f([16, 64, 256, 1024][volts - 1], volts - 1) }));
export const P_MACHINES = upTo([
  { tap: { cost: { tap: 1 }, blurb: 'Hang it on a tree and it gathers one sap, then waits until you or a pipe takes it. One tap to a tree. If the tree breaks, the tap drops.' } },
  { mill: { cost: { mill: 1 }, source: true, blurb: 'Turns wind into power. The farther from the beacon, the harder it blows. Put many on one line and they add up.', v: tiers(v => `Gives ${volts(v * POWER.wind[0].n)} near the beacon and up to ${volts(v * POWER.wind.at(-1).n)} far out, day and night. A machine of the same metal takes ${v}.`) } },
  { battery: { cost: { battery: 1 }, blurb: 'Fills from anything on its line, coal too, and steps in when everything else runs out.', v: tiers((v, i) => `Gives up to ${volts(v * POWER.push)}. Full, it runs one machine that takes ${v} for about ${Math.round(POWER.store[i] / v / 60)} minutes.`) },
    sun: { cost: { sun: 1 }, source: true, blurb: 'Turns daylight into power. Put many on one line and they add up.', v: tiers(v => `Gives ${volts(v * POWER.sun)} by day and nothing after dark. A machine of the same metal takes ${v}.`) } },
  { bulb: { cost: { bulb: 1 }, draws: true, flat: true, volts: 1, blurb: 'Hangs overhead, so you can walk under it. Lights up at dusk by itself. Any power will do, and it needs very little. It won\u2019t keep shades away.' },
    lightswitch: { cost: { lightswitch: 1 }, blurb: 'Turns every electric lamp in its room on, off, or on at dusk. Outdoors it reaches 6 tiles.' } },
  { tide: { cost: { tide: 1 }, source: true, volts: 3, blurb: `Stands at the edge of a lake and never stops. Gives ${volts(256 * POWER.tide)}.` },
    moon: { cost: { moon: 1 }, source: true, volts: 4, blurb: `Turns moonlight into power. Gives ${volts(1024 * POWER.moon)} by night and nothing by day.` } },
  { rod480: { cost: { rod480: 1 }, source: true, volts: 4, blurb: 'Catches lightning at 1,024 volts, all at once, so it needs steel cable or better. Only a battery on its line can hold it. Struck often in a storm, and once a minute on the Windy Peaks.' } },
  { dawnheart: { cost: { dawnheart: 1 }, source: true, volts: 4, blurb: 'Gives as many volts as its cable can hold, for good.' } }]);
const plans = 'foreman';
export const P_UPGRADES = upTo([{}, {
  mill: [{ name: 'Bronze windmill', cost: { bronze: 9, gear: 3, cord: 3, amber: 1 }, needs: 'marsh', plans }, { name: 'Steel windmill', cost: { steel: 9, coil: 1, sail: 1 }, needs: 'flats', plans }, { name: 'Skysteel windmill', cost: { skysteel: 9, coil: 1, feather: 5 }, needs: 'ppit', plans }] }, {
  battery: [{ name: 'Bronze battery', cost: { bronze: 12, rubber: 8, amber: 6 }, needs: 'marsh', plans }, { name: 'Steel battery', cost: { steel: 12, coil: 2, rubber: 10 }, needs: 'bar', plans }, { name: 'Skysteel battery', cost: { skysteel: 12, coil: 4, rubber: 12 }, needs: 'ppit', plans }],
  sun: [{ name: 'Bronze sun panel', cost: { bronze: 8, pane: 3, amber: 3 }, needs: 'marsh', plans: 'swallower' }, { name: 'Steel sun panel', cost: { steel: 8, pane: 5, coil: 1 }, needs: 'bar', plans: 'swallower' }, { name: 'Skysteel sun panel', cost: { skysteel: 8, pane: 6, coil: 1 }, needs: 'ppit', plans: 'swallower' }] }]);
export const P_CRAFT = upTo([{
  tap: { in: { copper: 4, plank: 4 }, n: 1, needs: 'pit', plans }, bare: { in: { copper: 1 }, n: 3, needs: 'pit', plans }, cable: { in: { copper: 2, rubber: 2 }, n: 4, needs: 'pit', plans }, bronzewire: { in: { bronze: 1 }, n: 3, needs: 'marsh', plans }, steelwire: { in: { steel: 1 }, n: 3, needs: 'bar', plans }, skywire: { in: { skysteel: 1 }, n: 3, needs: 'ppit', plans },
  bronzecable: { in: { bronze: 2, rubber: 2 }, n: 4, needs: 'marsh', plans }, steelcable: { in: { steel: 2, rubber: 2 }, n: 4, needs: 'bar', plans }, skycable: { in: { skysteel: 2, rubber: 2 }, n: 4, needs: 'ppit', plans },
  // The same length, four and sixteen times the metal, and thicker rubber around it.
  cable4: { in: { copper: 8, rubber: 4 }, n: 4, needs: 'pit', plans }, cable16: { in: { copper: 32, rubber: 8 }, n: 4, needs: 'pit', plans }, bronzecable4: { in: { bronze: 8, rubber: 4 }, n: 4, needs: 'marsh', plans }, bronzecable16: { in: { bronze: 32, rubber: 8 }, n: 4, needs: 'marsh', plans }, steelcable4: { in: { steel: 8, rubber: 4 }, n: 4, needs: 'bar', plans }, steelcable16: { in: { steel: 32, rubber: 8 }, n: 4, needs: 'bar', plans }, skycable4: { in: { skysteel: 8, rubber: 4 }, n: 4, needs: 'ppit', plans }, skycable16: { in: { skysteel: 32, rubber: 8 }, n: 4, needs: 'ppit', plans } }, {
  mill: { in: { copper: 8, gear: 3, bracket: 2, cord: 3 }, n: 1, needs: 'dunes', plans } }, {
  battery: { in: { clay: 8, tin: 8, copper: 8, rubber: 6 }, n: 1, needs: 'marsh', plans }, sun: { in: { copper: 5, tin: 4, pane: 4, amber: 1 }, n: 1, needs: 'marsh', plans: 'swallower' } }, {
  bulb: { in: { pane: 1, copper: 2 }, n: 2, needs: 'dunes', plans }, lightswitch: { in: { copper: 2, plank: 2 }, n: 1, needs: 'dunes', plans } }, {
  tide: { in: { steel: 6, coil: 1, shell: 4, pearl: 1, plank: 10 }, n: 1, needs: 'flats', plans: 'tidecap' }, moon: { in: { moonsilver: 4, mirror: 1, coil: 1, petal: 5 }, n: 1, needs: 'ppit', plans: 'snuffer' } }, {
  rod480: { in: { stormite: 12, copper: 20, coil: 3, rubber: 12 }, n: 1, needs: 'ppit', plans: 'tidecap' } }, {
  dawnheart: { in: { dawnmetal: 12, embercore: 8, coil: 6, rubber: 20 }, n: 1, needs: 'last', plans: 'longdark', once: true } }]);
export const P_RECIPES = { rubber: { name: 'Rubber', in: { sap: 1 }, out: 'rubber', secs: 3, needs: 'pit', plans } };
export const P_PLACE = { bare: ['wire', 'bare'], cable: ['wire', 'cable'], bronzewire: ['wire', 'bronzewire'], steelwire: ['wire', 'steelwire'], skywire: ['wire', 'skywire'], bronzecable: ['wire', 'bronzecable'], steelcable: ['wire', 'steelcable'], skycable: ['wire', 'skycable'], cable4: ['wire', 'cable4'], cable16: ['wire', 'cable16'], bronzecable4: ['wire', 'bronzecable4'], bronzecable16: ['wire', 'bronzecable16'], steelcable4: ['wire', 'steelcable4'], steelcable16: ['wire', 'steelcable16'], skycable4: ['wire', 'skycable4'], skycable16: ['wire', 'skycable16'], ...Object.fromEntries(Object.keys(P_MACHINES).map(k => [k, ['machine', k]])) };
export const P_MATERIALS = ['rubber', 'sap'], P_KINDS = lists([['cable', 'cable4', 'cable16', 'bronzecable', 'bronzecable4', 'bronzecable16', 'steelcable', 'steelcable4', 'steelcable16', 'skycable', 'skycable4', 'skycable16', 'bronzewire', 'steelwire', 'skywire', 'bare', 'tap'], ['mill'], ['battery', 'sun'], ['bulb', 'lightswitch'], ['tide', 'moon'], ['rod480'], ['dawnheart']]);
export const P_SKIES = POWER_ON < 6 ? {} : { storm: { name: 'Passing storm', secs: 90, say: 'Lightning is looking for something tall. It will not hurt you.', does: 'Lightning strikes every rod, again and again.' } };
