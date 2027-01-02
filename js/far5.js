// The Dark Sun: the last place. Numbers and words. Its rules are in dark.js, its pictures in darkart.js.
const at = (dx, dy) => ({ cx: 64 + dx, cy: 66 + dy, late: 4 }), ORE = [[-6, -6], [-4, -7], [2, -7], [4, -7], [9, -3], [10, -1], [4, 7], [6, 6], [-2, 7], [-5, 6], [-9, 4], [-8, -4]];
export const X_ITEMS = { sunbowl: { name: 'Sun bowl' }, coldash: { name: 'Cold ash' }, sunember: { name: 'Last ember' } };
export const X_PARTS = ['sunbowl'], X_MATS = ['coldash'];
export const X_METALS = { sunmetal: { name: 'Sunmetal', ore: 'sunore', tool: 13, hp: 200, secs: 6, xp: 38, tone: ['#a8542a', '#f0a03c', '#ffe08c', '#ffffff'], needs: 'ddeep', node: 'Sun cinder' } };
export const X_TILES = { sunash: { name: 'Ash', cost: {}, solid: true, wild: true } };
export const X_CRAFT = { sunbowl: { in: { twinsilver: 3, stormglass: 3, pearlsteel: 3, leafgold: 3 }, n: 1, stage: 8 } };
export const X_TOOLS = [{ name: 'Sunmetal pickaxe', uses: 2600, fix: 'sunmetal', dmg: 100, reach: 3, cost: { sunmetal: 4, stick: 2, coldash: 3 }, sweep: { near: 2, part: 1 }, quick: .5, pull: 12, arcs: { every: 5, to: 5, n: 3 }, twice: 4, needs: 'ddeep', blurb: 'Breaks nearly everything in one or two blows, a tile farther away.' }];
export const X_SWORDS = [{ name: 'Sunmetal blade', uses: 1300, fix: 'sunmetal', dmg: 45, reach: .8, spread: 2.6, snare: 1.2, brave: .06, cost: { sunmetal: 3, stick: 1 }, needs: 'ddeep', blurb: 'Hits 6% harder for every missing heart.' }];
export const X_SETS = { sunmetal: { name: 'Sunmetal', needs: 'ddeep', drop: 'coldash', power: 'Own light', does: 'Burns creatures close to you. The Dark Sun\u2019s ground holds wherever you walk.', near: 2.6, part: .3, hold: 1.7 } };
export const X_LOCKS = { sunore: { isle: 'ddeep', foe: 'ashling', n: 8, name: 'The sun cinders', what: 'ashlings', done: 'The sun cinders can be mined now.' } };
export const X_LAMPS = { darksun: 20 };
export const X_BOSSES = { darksun: { isle: 'dsun', piece: 'sunember', tag: 'Stand by each bowl to light it. All four together warm the sun, and it opens', armour: .05, open: 8, warn: 1, ring: 2.6, full: ['open'],
  bowls: [[-4.1, -3.3], [4.1, -3.3], [-4.1, 3.8], [4.1, 3.8]], light: { near: 1.5, secs: .7 }, burn: [999, 26, 17],
  flare: { at: [2.3, 3.5, 4.7, 5.9, 7], arms: [3, 3, 4], laps: 3, turn: .42, r: .74, secs: 1.15, next: [.45, 1.05] }, dim: { secs: [3.2, 2.9, 2.6], r: 1.7, n: 3 }, calm: 1.1, madcalm: .7 } };
export const X_FOES = {
  darksun: { name: 'The Dark Sun', blade: 13, hp: 21500, speed: 0, dmg: 5, big: true, boss: true, size: 1.7, drop: ['sunember', 1], xp: 600 },
  // Creeps from the sun to a bowl that burns, and puts it out.
  gloam: { name: 'Thief of light', blade: 1, hp: 1, speed: 0, dmg: 0, still: true, big: true, drop: ['coldash', 1], xp: 0 },
  // Shuts a ring of embers around you, with one way out.
  ashling: { name: 'Ashling', trick: 'embers', blade: 12, hp: 205, speed: 2.1, dmg: 3, wind: 1.1, rest: 1.6, far: 5.5, n: 8, at: 1.9, r: .66, drop: ['coldash', 1], xp: 44, tip: 'Leave the ring through the gap.' },
  // Breathes in, and you with it.
  wane: { name: 'Wane', trick: 'drink', blade: 12, hp: 240, speed: 1.7, dmg: 4, wind: 1.7, rest: 1.9, far: 5, r: 2.2, pull: .55, drop: ['coldash', 2], xp: 48, tip: 'When it breathes in, keep walking away.' },
};
export const X_LIGHT = [405];
export const X_REPAIRS = [{ name: 'The sun bowls', cost: { stone: 500, skysteel: 12, sunbowl: 4, swanplume: 1 }, blurb: 'Its light will reach the last island.' }];
export const X_ISLANDS = {
  dark: { name: 'The Dark Sun', ...at(362, 128), rx: 13, ry: 10, kind: 'sunash', nodes: {}, spots: ORE.map(([x, y]) => ['sunore', x, y]), bare: [3, 3], quiet: true },
  ddeep: { name: 'The Umbra', ...at(382, 110), rx: 5.4, ry: 5, kind: 'gloom', nodes: { coal: 2 }, foes: { ashling: 2, wane: 1 } },
  dsun: { name: 'The Last Hearth', ...at(352, 155), rx: 8, ry: 7.5, kind: 'sunash', nodes: {}, foes: { darksun: 1 }, boss: 'darksun' },
};
export const X_NEAR = { dark: 'ember', ddeep: 'ember', dsun: 'ember' };
// reach, calm: stand still this many seconds and every burnt-out lamp this close lights again.
// solid: ground that holds without a lamp, [x, y, radius] from the middle; patch: the square around the middle that always does.
// lamps: how far each kind of lamp holds the ground. secs: how long one burns before you have to come by again. out: how far it still holds when it is out.
export const X_NUM = { dark: { patch: 3, solid: [[-11, 0, 3.6], [9, 2, 1.9]], lamps: { lamp: 4.6, stonelamp: 4.6, starlamp: 4.6, campfire: 4.6, bulb: 4.6, glowlamp: 5.2, petallamp: 5.8 }, secs: 120, near: 1.8, calm: 1.2, reach: 6.6, out: 1.5, still: 5, by: 2.7, safe: 35 } };
export const X_SHRINES = { dark: { name: 'The Shrine of Embers', kind: 'embers', gem: '#ff9a4a', off: [9, 2], calms: 'ddeep', gift: 'A switch to calm the Umbra.' } };
export const X_BORROWS = { embers: ['lights', 'Light every ember. Tapping one turns its neighbors too.'] };
export const X_PEOPLE = { dusk: { name: 'Hush', job: 'night moth', isle: 'dark', off: [-10, -1], gift: { sunmetal: 4, coldash: 4, emberite: 6 }, asks: [
  { say: 'It flutters to your lamp, then out over the dark. Something there still has a spark in it.', do: ['broke:sunore', 6] },
  { say: 'It folds its wings flat. To the north-east, something is breathing in, and in, and in.', do: ['beat:wane', 3] },
  { say: 'It lands on your sleeve, looking for something bright to sit beside.', bring: { sunmetal: 4 } }], thanks: 'It settles by the light and closes its wings. Everything it was carrying lies in a neat row at your feet.' } };
export const X_REMATCH = { darksun: { hits: 95, cost: { sunmetal: 3, coldash: 6 }, keep: 'coldcoal' } };
export const X_KEEPSAKES = { coldcoal: { name: 'Coal that stayed warm', does: 'A blow that would send you home leaves you one heart instead. Once every 2 minutes.', every: 120 } };
export const X_WHERE = { sunore: 'On the island of the Dark Sun, with a twinsilver pickaxe. Lamps make the ground hold.', coldash: 'Beat ashlings and wanes in the Umbra.', sunember: 'It was in the Dark Sun all along.', sunbowl: 'Made at a workbench from one part of every metal of the Far Sky.' };
export const X_SAY = { sunbowl: 'The beacon\u2019s last upgrade takes four.' };
export const X_TASKS = { dusk: [['Break sun cinders', 'On this island. Lamps make the ground hold.'], ['Beat wanes', 'They live in the Umbra, north-east of here.'], ['Bring sunmetal', 'Smelt sun cinders with coal in a furnace.']] };
export const X_FOUND = { dark: 'Only lit ground holds. Lamps burn for two minutes. Stand still to light them again.', ddeep: 'It is warmer in here than it looks. That is not a good sign.', dsun: 'It is only very tired.' };
export const X_RAISED = { 9: 'Its light reaches the last island.' };
export const X_STEPS = [{ stage: 9, part: 'sunbowl', main: 'dark', isle: 'dark', den: 'ddeep', lock: 'sunore', metal: 'sunmetal', drop: 'coldash', tool: 14, sword: 13, boss: 'darksun', lair: 'dsun', who: 'dusk', name: 'The Dark Sun', final: true,
  raise: 'Fit the sun bowls to the beacon', cross: 'Cross to the last island, east of the Mirror Sky', hold: 'Cross to the Umbra, the dark island in the north-east', face: 'Go to the Last Hearth, south of the last island', mine: 'Set lamps on the last island, break sun cinders where the ground holds, then smelt them', beat: 'Beat creatures in the Umbra', stay: 'Stand still beside the sun for a while', after: 'Every light is home.',
  book: { part: 'Made at a workbench from leafgold, pearlsteel, stormglass and twinsilver.', raise: 'There is nowhere left for it to reach after this.', isle: 'East of the Mirror Sky. Ground only holds in the light, so bring lamps.', metal: 'in the Umbra, then break sun cinders. Lamps make the ground hold. Stand still to light them again.', drop: 'The ash comes from creatures in the Umbra.', boss: 'At the Last Hearth, south of the last island. Light all four bowls, and the sun opens.' } }];
