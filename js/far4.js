// The Mirror Sky: glass that shows how it was meant to be. Numbers and words. Its rules are in mirror.js, its pictures in mirrorart.js.
const at = (dx, dy) => ({ cx: 64 + dx, cy: 66 + dy, late: 4 }), HALF = [[9, -2], [6, -4], [5, 0], [8, 2]];
export const X_ITEMS = { silverglass: { name: 'Silvered glass' }, glassfeather: { name: 'Glass feather' }, swanplume: { name: 'Bright plume' } };
export const X_PARTS = ['silverglass'], X_MATS = ['glassfeather'];
export const X_METALS = { twinsilver: { name: 'Twinsilver', ore: 'twinore', tool: 11, hp: 170, secs: 5, xp: 32, tone: ['#8d84c0', '#c9c2ee', '#f3efff', '#ffffff'], needs: 'mden', node: 'Twin crystal' } };
export const X_TILES = { mirrorglass: { name: 'Mirror ground', cost: {}, solid: true, wild: true } };
export const X_CRAFT = { silverglass: { in: { stormglass: 5, silver: 3 }, n: 1, stage: 9 } };
export const X_TOOLS = [{ name: 'Twinsilver pickaxe', uses: 2100, fix: 'twinsilver', dmg: 56, reach: 2, cost: { twinsilver: 4, stick: 2, glassfeather: 3 }, sweep: { near: 2, part: 1 }, quick: .5, pull: 12, arcs: { every: 5, to: 5, n: 3 }, twice: 4, needs: 'mden', blurb: 'Every fourth ore you break gives twice as much.' }];
export const X_SWORDS = [{ name: 'Twinsilver blade', uses: 1150, fix: 'twinsilver', dmg: 36, reach: .6, spread: 2.4, snare: 1.2, echo: .35, cost: { twinsilver: 3, stick: 1 }, needs: 'mden', blurb: 'Its reflection strikes with you, a third as hard.' }];
export const X_SETS = { twinsilver: { name: 'Twinsilver', needs: 'mden', drop: 'glassfeather', power: 'Left behind', does: 'When you are hurt, a reflection of you stays there for 4 seconds and creatures go for it. Once every 15 seconds.', every: 15, secs: 4 } };
export const X_LOCKS = { twinore: { isle: 'mden', foe: 'glimmer', n: 7, name: 'The twin crystals', what: 'glimmers', done: 'The twin crystals can be mined now.' } };
export const X_LAMPS = { twinswan: 19 };
export const X_BOSSES = { twinswan: { isle: 'mlake', piece: 'swanplume', tag: 'Stand on the crack when they look at you, then step off', armour: .06, open: 6.5, warn: 1, ring: 2.6, full: ['open'],
  dive: { look: .85, secs: 1.15, r: 1.15, crack: 1.2 }, comb: { gap: 1.9, r: .72, secs: 1.1, next: .8 }, plume: { n: 5, r: .8, secs: 1.1, gap: .45 }, apart: 2.9, calm: 1, madcalm: .5,
  row: { r: .8, gap: 1.15, secs: 1, every: .62, n: 3, mad: 5 }, // both of them look along your row
  wings: { at: [6.9, 5.7, 4.5, 3.3, 2.1], r: .82, secs: 1.05, every: .36, last: 1.1 } } }; // light closes in from both sides, then the middle goes
export const X_FOES = {
  twinswan: { name: 'Twinswan', blade: 9, hp: 11500, speed: 2.4, dmg: 2, big: true, boss: true, size: 1, drop: ['swanplume', 1], xp: 420 },
  // Always where your reflection would be. Points a line of light along the row you both stand on.
  glimmer: { name: 'Glimmer', trick: 'reflect', blade: 8, hp: 135, speed: 3.6, dmg: 2, wind: .95, rest: 2, far: 9, r: .6, drop: ['glassfeather', 1], xp: 38, tip: 'It moves when you move, on the other side. Step up or down when it points, then walk to the middle to meet it.' },
  // Splits light into a fan, then fills the gaps.
  prismoth: { name: 'Prismoth', trick: 'fan', blade: 8, hp: 120, speed: 1.6, dmg: 2, wind: 1.05, rest: 2, far: 6, r: .6, drop: ['glassfeather', 1], xp: 36, tip: 'Three beams first, then two more in the gaps. Step into a beam that has just gone out.' },
};
export const X_LIGHT = [360];
export const X_REPAIRS = [{ name: 'The silvered glass', cost: { stone: 400, iron: 100, silver: 40, skysteel: 10, silverglass: 4, stormcrest: 1 }, blurb: 'Catches the light that went the wrong way and turns it round, so it reaches the Mirror Sky.' }];
export const X_ISLANDS = {
  // The middle stays clear: a beam of sun wanders over it.
  mirror: { name: 'The Mirror Sky', ...at(300, 140), rx: 10.5, ry: 7.5, kind: 'mirrorglass', nodes: { coal: 3, rock: 3 }, bare: [6, 5] },
  // Two halves that copy each other. What is built on one side is there on the other.
  twins: { name: 'The Twin Halves', ...at(300, 163), rx: 12, ry: 5, cut: [[-11, -5, 8, 9], [-12, -3, 10, 5], [4, -5, 8, 9], [3, -3, 10, 5]], kind: 'mirrorglass', nodes: {}, spots: HALF.flatMap(([x, y]) => [['twinore', x, y], ['twinore', -x, y]]), quiet: true },
  mden: { name: 'The Gallery', ...at(323, 137), rx: 6, ry: 5, kind: 'gloom', nodes: { coal: 2 }, foes: { glimmer: 2, prismoth: 1 } },
  mlake: { name: 'The Still Lake', ...at(319, 115), rx: 7.5, ry: 6.5, kind: 'mirrorglass', nodes: {}, foes: { twinswan: 1 }, boss: 'twinswan' },
};
export const X_NEAR = { mirror: 'frost', twins: 'frost', mden: 'frost', mlake: 'frost' };
// secs: how long you have to reach the twin of a crystal you broke. zone: how far from the middle things built are copied.
export const X_NUM = { twins: { secs: 12, zone: [14, 8] } };
export const X_SHRINES = { mirror: { name: 'The Shrine of Prisms', kind: 'prisms', gem: '#f3efff', off: [8, 0], calms: 'mden', gift: 'A switch to calm the Gallery. While it is on, only one small creature comes at a time.' } };
export const X_BORROWS = { prisms: ['mirrors', 'Turn the mirrors until light touches every crystal.'] };
export const X_PEOPLE = { gleam: { name: 'Gleam', job: 'glass fox', isle: 'mirror', off: [-8, 0], gift: { twinsilver: 4, glassfeather: 4, glass: 12 }, asks: [
  { say: 'It breathes on a crystal, then on the empty air beside it. It looks from one to the other.', do: ['broke:twinore', 8] },
  { say: 'It bows. Far off in the Gallery, something bows at the same moment. Its fur bristles.', do: ['beat:glimmer', 4] },
  { say: 'It holds out one paw, and its reflection holds out the other. Both are empty.', bring: { twinsilver: 4 } }], thanks: 'It touches noses with the ground, and pushes two of everything toward you.' } };
export const X_REMATCH = { twinswan: { hits: 90, cost: { twinsilver: 3, glassfeather: 6 }, keep: 'halfmoon' } };
export const X_KEEPSAKES = { halfmoon: { name: 'Half moon', does: 'You walk a fifth faster from dusk to dawn.', times: 1.2 } };
export const X_WHERE = { twinore: 'On the Twin Halves, south of the Mirror Sky, with a stormglass pickaxe. Break one, then its twin on the other half within 12 seconds.', glassfeather: 'Beat glimmers and prismoths in the Gallery.', swanplume: 'Beat Twinswan, on the Still Lake.', silverglass: 'Made at a workbench from stormglass and silver.' };
export const X_SAY = { silverglass: 'Four of these go into the beacon\u2019s next upgrade. You can see yourself in it, a little brighter.' };
export const X_TASKS = { gleam: [['Break twin crystals', 'On the Twin Halves, south of this island. Break one, then the same one on the other half within 12 seconds.'], ['Beat glimmers', 'They live in the Gallery, east of here. Step up or down when one points at you, then meet it in the middle.'], ['Bring twinsilver', 'Smelt twin crystals with coal in a furnace.']] };
export const X_FOUND = { mirror: 'The ground shows you, and it shows the sky with more lights in it than there are.', twins: 'Break one crystal and nothing falls. Its twin on the other side has to break too, soon after. Paths you build on one side are copied to the other.', mden: 'It is standing exactly where you are not.', mlake: 'There is one of them. Or there are two. You can walk out at any time.' };
export const X_RAISED = { 10: 'Its light now reaches the Mirror Sky, past the Stormfront.' };
export const X_STEPS = [{ stage: 10, part: 'silverglass', main: 'mirror', isle: 'mirror', veins: 'twins', den: 'mden', lock: 'twinore', metal: 'twinsilver', drop: 'glassfeather', tool: 12, sword: 9, boss: 'twinswan', lair: 'mlake', who: 'gleam', name: 'The Mirror Sky',
  raise: 'Fit the silvered glass to the beacon', cross: 'Cross to the Mirror Sky, east of the Stormfront', hold: 'Cross to the Gallery, the dark island east of the Mirror Sky', face: 'Face Twinswan, on the Still Lake north-east of the Mirror Sky', mine: 'Break twin crystals on the Twin Halves, south of the Mirror Sky, then smelt them', beat: 'Beat creatures in the Gallery', after: 'The lake is still, and there is one swan on it.',
  book: { part: 'Made at a workbench from stormglass and silver.', raise: 'For a moment there are two beacons.', isle: 'East of the Stormfront. The ground is a mirror, and what it shows is not quite what is there.', metal: 'in the Gallery, then cross to the Twin Halves, south of the Mirror Sky. Break a crystal, then its twin on the other half within 12 seconds. What you build on one half is copied to the other.', drop: 'The feathers come from creatures in the Gallery.', boss: 'On the Still Lake, north-east of the Mirror Sky. It dives at you from both sides at once. Stand on the crack in the middle, then step off, and it crashes into itself. If light closes in from both sides, wait in the middle, then step out.' } }];
