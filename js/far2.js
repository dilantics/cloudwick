// The Sunken Fleet: boats that did leave, and did not get far. Numbers and words. Its rules are in fleet.js, its pictures in fleetart.js.
const at = (dx, dy) => ({ cx: 64 + dx, cy: 66 + dy, late: 4 }), WRECK = [[-12, -8], [-5, -9], [5, -9], [12, -8], [12, 8], [5, 9], [-5, 9], [-12, 8]];
export const X_ITEMS = { lens: { name: 'Living lens' }, tarrope: { name: 'Tarred rope' }, shiplamp: { name: 'Bow lantern' } };
export const X_PARTS = ['lens'], X_MATS = ['tarrope'];
export const X_METALS = { pearlsteel: { name: 'Pearlsteel', ore: 'pearlore', tool: 10, hp: 130, secs: 5, xp: 24, tone: ['#4a5f74', '#8aa6b8', '#cfe0e6', '#fff4fb'], needs: 'fhold', node: 'Hull plate', own: true } };
export const X_TILES = { deck: { name: 'Old deck', cost: {}, solid: true, wild: true } };
export const X_CRAFT = { lens: { in: { leafgold: 5, emberite: 2 }, n: 1, stage: 7 } };
export const X_TOOLS = [{ name: 'Pearlsteel pickaxe', uses: 1500, fix: 'pearlsteel', dmg: 33, reach: 2, cost: { pearlsteel: 4, stick: 2, tarrope: 3 }, sweep: { near: 2, part: 1 }, quick: .5, pull: 12, needs: 'fhold', blurb: 'Everything you break flies to you, from 12 tiles away.' }];
export const X_SWORDS = [{ name: 'Pearlsteel blade', uses: 900, fix: 'pearlsteel', dmg: 23, reach: .6, spread: 2.4, snare: 1.2, wave: { every: 3, long: 5.5, wide: 1, part: .6 }, cost: { pearlsteel: 3, stick: 1 }, needs: 'fhold', blurb: 'Every third swing sends a wave ahead that hits everything in its way.' }];
export const X_SETS = { pearlsteel: { name: 'Pearlsteel', needs: 'fhold', drop: 'tarrope', power: 'Pearl shell', does: 'Takes a blow for you, once every 30 seconds.', every: 30 } };
export const X_LOCKS = { pearlore: { isle: 'fhold', foe: 'moorling', n: 6, name: 'The wrecks', what: 'moorlings', done: 'The wrecks can be mined now.' } };
export const X_LAMPS = { keelback: 17 };
export const X_BOSSES = { keelback: { isle: 'flagship', piece: 'shiplamp', tag: 'Strike the shot that does not go off, and it flies back', armour: .06, open: 7.5, warn: 1, ring: 2.6, full: ['open'], need: 2,
  shot: { n: 3, mad: 5, gap: .5, secs: 1, r: .95 }, dud: { r: 2.1, from: 1.6, to: 2.6 }, calm: 1, madcalm: .6,
  haul: { at: [1.5, 2.9, 4.3, 5.7], r: .8, secs: 1.05, turn: .5, every: .32, n: 13 }, // the anchor, swung round on its chain
  side: { r: .95, gap: 1.4, secs: 2.5, then: 2 } } }; // every gun at half the deck, then the other half
export const X_FOES = {
  keelback: { name: 'Old Keelback', blade: 10, hp: 5400, speed: 1.1, dmg: 2, big: true, boss: true, size: 1.1, drop: ['shiplamp', 1], xp: 300 },
  // A shot whose fuse is still burning. Hit it and it goes back where it came from.
  dud: { name: 'Burning shot', blade: 1, hp: 4, speed: 0, dmg: 0, still: true, big: true, drop: ['tarrope', 1], xp: 0, hatch: 6 },
  // Throws its anchor, then drags itself after it.
  moorling: { name: 'Moorling', trick: 'anchor', blade: 9, hp: 88, speed: 1.7, dmg: 2, wind: 1.1, rest: 1.7, far: 6, r: .8, yank: 11, snag: 2.5, drop: ['tarrope', 1], xp: 28, tip: 'It drags itself to wherever its anchor lands. Step off that spot.' },
  // Rings go out from it. Close to it is the safest place.
  bellfish: { name: 'Bellfish', trick: 'bell', blade: 9, hp: 66, speed: 1.3, dmg: 1, wind: 1.3, rest: 2.2, far: 5, rings: [[2.5, 9], [3.9, 14]], r: .66, drop: ['tarrope', 1], xp: 26, tip: 'Its rings go outward. Stay close to it.' },
};
export const X_LIGHT = [270];
export const X_REPAIRS = [{ name: 'The living lens', cost: { stone: 300, steel: 10, lens: 4, greenheart: 1 }, blurb: 'Gathers the light and throws it farther, so it reaches the Sunken Fleet.' }];
export const X_ISLANDS = {
  fleet: { name: 'The Sunken Fleet', ...at(191, 150), rx: 8.5, ry: 3.5, cut: [[-6, -3, 13, 7], [-8, -2, 17, 5], [-9, -1, 19, 3]], kind: 'deck', nodes: { wreck: 2, coal: 3, rock: 2 } },
  // One wreck comes up as another goes down. spots are what is left of their plates.
  wrecks: { name: 'The Wrecks', ...at(191, 150), rx: 17, ry: 11, cut: WRECK.map(([x, y]) => [x - 2, y - 2, 5, 4]), kind: 'deck', nodes: {}, spots: WRECK.flatMap(([x, y]) => [['pearlore', x - 1, y - 1], ['pearlore', x + 1, y - 1], ['pearlore', x, y + 1]]), quiet: true },
  fhold: { name: 'The Flooded Hold', ...at(216, 141), rx: 5.4, ry: 5, kind: 'gloom', nodes: { coal: 2 }, foes: { moorling: 2, bellfish: 1 } },
  flagship: { name: 'The Flagship', ...at(189, 172), rx: 6, ry: 6.5, cut: [[-3, -6, 7, 13], [-6, -4, 13, 9], [-5, -5, 11, 11]], kind: 'deck', nodes: {}, foes: { keelback: 1 }, boss: 'keelback' },
};
export const X_NEAR = { fleet: 'reef', wrecks: 'reef', fhold: 'reef', flagship: 'reef' };
// up: how many wrecks float at once. down: seconds an empty one waits before it sinks. rise: seconds until the next one is up.
export const X_NUM = { wrecks: { at: WRECK, up: 3, down: 4, rise: 9, clear: 3.4 }, snag: .55 };
export const X_SHRINES = { fleet: { name: 'The Shrine of Moorings', kind: 'moor', gem: '#cfe0e6', off: [5, 0], calms: 'fhold', gift: 'A switch to calm the Flooded Hold. While it is on, only one small creature comes at a time.' } };
export const X_BORROWS = { moor: ['stroke', 'Run one rope over every plank, without crossing it. Tap the next plank.'] };
export const X_PEOPLE = { ripple: { name: 'Ripple', job: 'tide otter', isle: 'fleet', off: [-5, 0], gift: { pearlsteel: 4, tarrope: 4, vineseed: 6 }, asks: [
  { say: 'It holds up a bent bit of hull and knocks on it. It would like more of these.', do: ['broke:pearlore', 6] },
  { say: 'It claps both paws over its ears and stares toward the hold. Something in there will not stop ringing.', do: ['beat:bellfish', 3] },
  { say: 'It lies on its back and pats its belly, where a bright plate ought to go.', bring: { pearlsteel: 4 } }], thanks: 'It rolls over twice, then empties everything it has been floating around with into your arms.' } };
export const X_REMATCH = { keelback: { hits: 90, cost: { pearlsteel: 3, tarrope: 6 }, keep: 'compass' } };
export const X_KEEPSAKES = { compass: { name: 'Bent compass', does: 'You walk a fifth faster on ground you built yourself.', times: 1.2 } };
export const X_WHERE = { pearlore: 'Break hull plates on the wrecks around the Sunken Fleet, with a leafgold pickaxe. An empty wreck sinks and another comes up.', tarrope: 'Beat moorlings and bellfish in the Flooded Hold.', shiplamp: 'Beat Old Keelback, south of the Sunken Fleet.', lens: 'Made at a workbench from leafgold and emberite.' };
export const X_SAY = { lens: 'Four of these go into the beacon\u2019s next upgrade. Its light passes through like water.' };
export const X_TASKS = { ripple: [['Break hull plates', 'On the wrecks that float around this ship. You need a leafgold pickaxe.'], ['Beat bellfish', 'They live in the Flooded Hold, north-east of this ship. Stay close to one while it rings.'], ['Bring pearlsteel', 'Smelt hull plates with coal in a furnace.']] };
export const X_FOUND = { fleet: 'Three wrecks float at a time. Empty one and it sinks, and another comes up.', wrecks: 'Break its plates. It only sinks once you have walked off.', fhold: 'It lands where its anchor lands. Do not be there.', flagship: 'Something moved into the biggest one. You can walk out at any time.' };
export const X_RAISED = { 8: 'Its light now reaches the Sunken Fleet, past the Greenwild.' };
export const X_STEPS = [{ stage: 8, part: 'lens', main: 'fleet', isle: 'fleet', den: 'fhold', lock: 'pearlore', metal: 'pearlsteel', drop: 'tarrope', tool: 11, sword: 10, boss: 'keelback', lair: 'flagship', who: 'ripple', name: 'The Sunken Fleet',
  raise: 'Fit the living lenses to the beacon', cross: 'Cross to the Sunken Fleet, east of the Greenwild', hold: 'Cross to the Flooded Hold, north-east of the big ship', face: 'Face Old Keelback, on the ship south of the fleet', mine: 'Break hull plates on the wrecks, then smelt them', beat: 'Beat creatures in the Flooded Hold', after: 'The fleet lies still.',
  book: { part: 'Made at a workbench from leafgold and emberite.', raise: 'It looks back at you a little.', isle: 'East of the Greenwild. Ships lie scattered over the clouds, and only three of the small ones stay up at a time.', metal: 'in the Flooded Hold, then break the plates on the wrecks. Build a way to each one. An empty wreck sinks, and another comes up.', drop: 'The rope comes from creatures in the Flooded Hold.', boss: 'On the ship south of the fleet. Every volley leaves one shot that does not go off at once. Strike it and it flies back. Two of those crack the hull open, three when furious. Step through behind its anchor.' } }];
