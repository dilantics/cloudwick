// The Far Sky: what lies past the first light, one place for each beacon upgrade after the fifth repair. Data only; rules.js folds it in.
// The Greenwild is the first. Its rules are in green.js, its pictures in greenart.js.
export const X_ITEMS = {
  mast: { name: 'Mast ring' }, vine: { name: 'Vine' }, thorn: { name: 'Briar thorn' }, vineseed: { name: 'Vine seed' }, greenheart: { name: 'Green heart' },
};
export const X_METALS = { leafgold: { name: 'Leafgold', ore: 'leafore', tool: 8, hp: 90, secs: 5, xp: 20, tone: ['#4f6a1e', '#9a9a2c', '#dcc64a', '#fff6b0'], needs: 'gpit' } };
export const X_NODES = { thicket: { name: 'Thicket', hp: 14, drop: 'vine', n: 1, regrow: 40, tool: 0, fx: 'leaf', xp: ['farming', 3, 5] } };
export const X_TILES = {
  moss: { name: 'Overgrown ground', cost: {}, solid: true, wild: true },
  // hang: it holds itself up, so planks and stone can come and go beside it. back: cut it and it is gone.
  vine: { name: 'Vine seed', cost: { vineseed: 1 }, solid: false, hang: true, back: {}, grow: 8, blurb: 'Set it at an edge and it grows straight out over the clouds, 8 tiles at once. Nothing heavy stands on it.' },
};
export const X_CRAFT = {
  mast: { in: { stormite: 4, rime: 2, emberite: 4 }, n: 1, stage: 5 },
  vineseed: { in: { vine: 6 }, n: 1, needs: 'greenwild' },
};
export const X_TOOLS = [{ name: 'Leafgold pickaxe', uses: 1200, fix: 'leafgold', dmg: 25, reach: 2, cost: { leafgold: 4, stick: 2, thorn: 3 }, sweep: { near: 2, part: 1 }, quick: .5, needs: 'gpit', blurb: 'What it breaks grows back in half the time.' }];
export const X_SWORDS = [{ name: 'Leafgold blade', uses: 750, fix: 'leafgold', dmg: 18, reach: .6, spread: 2.4, snare: 1.2, cost: { leafgold: 3, stick: 1 }, needs: 'gpit', blurb: 'Small creatures it cuts are tangled up for a moment, and move at half speed.' }];
export const X_SETS = { leafgold: { name: 'Leafgold', needs: 'gpit', drop: 'thorn', power: 'Take root', does: 'Stand still, and lost hearts come back even in a fight. Away from one, three times as fast.', times: 3 } };
export const X_LOCKS = { leafore: { isle: 'gpit', foe: 'briarling', n: 6, name: 'The gold roots', what: 'briarlings' } };
export const X_LAMPS = { greenkeeper: 16 };
export const X_BOSSES = {
  // Nothing gets through while its four roots feed it. roots: where they are, from the middle. n: how many lines of thorns, by how angry it is.
  greenkeeper: { isle: 'grove', piece: 'greenheart', tag: 'Cut the four roots that feed it', roots: [[-3, -4], [3, -4], [-3, 4], [3, 4]], armour: .08, open: 5.5, warn: 1, ring: 2.5, full: ['open'],
    line: { from: 1.3, gap: 1.05, n: 7, secs: .85, step: .09, r: .74, n2: 2, fan: .62 }, seeds: 2, calm: .75, mad: .4 },
};
const still = { speed: 0, dmg: 0, still: true, big: true, drop: ['thorn', 1], xp: 0 };
export const X_FOES = {
  greenkeeper: { name: 'The Greenkeeper', blade: 5, hp: 3300, speed: 0, dmg: 2, big: true, boss: true, size: 1, drop: ['greenheart', 1], xp: 240 },
  kroot: { name: 'Feeding root', blade: 5, hp: 78, ...still },
  // Stamps, and a row of thorns runs along the ground towards you.
  briarling: { name: 'Briarling', trick: 'briar', blade: 5, hp: 65, speed: 1.6, dmg: 1, wind: 1.2, rest: 2, row: { n: 6, gap: .95, step: .1, r: .56 }, far: 5.6, drop: ['thorn', 1], xp: 24, tip: 'Its thorns run in a straight line. Step to the side.' },
  // Never fights. It plants pods, and pods open.
  sower: { name: 'Sower', trick: 'sow', blade: 5, hp: 52, speed: 2, dmg: 0, wind: .9, rest: 1.2, every: 6, most: 2, drop: ['thorn', 2], xp: 22, tip: 'It plants pods. Cut them before they open.' },
  pod: { name: 'Briar pod', blade: 5, hp: 26, ...still, hatch: 7, into: 'sprout' },
  sprout: { name: 'Sproutling', base: 'briarling', blade: 5, hp: 26, speed: 2.5, dmg: 1, wind: .75, rest: 1.2, drop: ['thorn', 1], xp: 6 },
};
// How many repairs relight the beacon. Upgrades after that push its light farther out.
export const WON = 5;
export const X_LIGHT = [225];
export const X_REPAIRS = [{ name: 'The storm mast', cost: { stone: 300, steel: 8, mast: 4, dawnmetal: 4 }, blurb: 'Lifts the light above the weather, so it reaches the Greenwild.' }];
// Drawn on the small sheet like every other island (see DRAWN in rules.js).
export const X_ISLANDS = {
  greenwild: { name: 'The Greenwild', cx: 12, cy: 210, rx: 8.2, ry: 6.4, kind: 'moss', nodes: { tree: 3, rock: 3, coal: 3 }, late: 2 },
  gpit: { name: 'The Gold Roots', cx: 31, cy: 209, rx: 5.6, ry: 5, kind: 'gloom', nodes: { leafore: 13 }, late: 2, foes: { briarling: 2, sower: 1 } },
  grove: { name: 'The Keeper\u2019s Grove', cx: 14, cy: 230, rx: 5.5, ry: 6.5, rects: [[11, 224, 7, 13], [9, 226, 11, 9], [10, 225, 9, 11]], kind: 'moss', nodes: {}, late: 2, foes: { greenkeeper: 1 }, boss: 'greenkeeper' },
};
export const X_FROM_BEACON = { greenwild: [118, 150], gpit: [135, 147], grove: [122, 171] };
export const X_NEAR = { greenwild: 'marsh', gpit: 'marsh', grove: 'marsh' };
// Thickets: one more every `every` seconds while someone is about, up to `most`, on bare ground of the Greenwild or within `spill` tiles of it.
// Floors, rails and machines keep them away. first: how many are there when you arrive.
export const GREEN = { every: 5, most: 26, first: 14, near: 20, spill: 5, far: 3.4 };
// Gold roots: this many stand up at once. Break one and another wakes after `soon` seconds, somewhere else. The Seed pouch halves that, like everything that grows.
export const CREEP = { awake: 5, soon: 18 };
export const X_SHRINES = { greenwild: { name: 'The Shrine of Growth', kind: 'plant', gem: '#dcc64a', off: [4, 2], calms: 'gpit', gift: 'A switch to calm the Gold Roots, where the leafgold is. While it is on, only one small creature comes at a time.' } };
export const X_LEVELS = { plant: [] };
export const X_PEOPLE = { clover: { name: 'Clover', job: 'moss fawn', isle: 'greenwild', off: [-3, -1], gift: 'Thickets no longer slow you, and vine seeds grow 12 tiles instead of 8.', asks: [
  { say: 'Its antlers are caught in the vines. It tugs, looks at you, and waits.', do: ['broke:thicket', 12] },
  { say: 'It stamps, and then jumps back from its own hoof. Something here stamps harder. Briarlings.', do: ['beat:briarling', 6] },
  { say: 'It noses at a root that glints, then at the one bare tip of its antlers.', bring: { leafgold: 4 } }], thanks: 'It bows until its antlers touch the ground. The vines lean out of your way.' } };
export const LONG_VINE = 12;
export const X_REMATCH = { greenkeeper: { hits: 90, cost: { leafgold: 3, thorn: 6 }, keep: 'acorn' } };
export const X_KEEPSAKES = { acorn: { name: 'Keeper\u2019s acorn', does: 'Everything you break by hand that grows, trees and bushes and thickets, gives twice as much.', times: 2 } };
export const X_WHERE = { leafore: 'Mine it in the Gold Roots, beside the Greenwild, with a rime pickaxe. Break one root and another comes up somewhere else.', vine: 'Cut thickets in the Greenwild.', thorn: 'Beat briarlings in the Gold Roots.', greenheart: 'Beat the Greenkeeper, in the grove south of the Greenwild.' };
