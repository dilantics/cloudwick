// What crops and fish are good for beyond a meal: rope, cloth and fuel from the garden, scales, oil and light from the water,
// and fertilizer and bait that pass between the two. Data only; sim.js does the work.
// Nothing here is ever needed to finish the game: every part also has its older way.
export const SEEN_FLAX = 6;   // every sixth tall grass cut by hand hides flax, once the Dunes are reached
export const OIL_BURNS = 4;   // one fish oil lasts a dynamo as long as this many coal
export const BAIT = { wait: .7, prize: .04 };  // sooner bites, and better odds of a prize. One is used for each fish that bites
export const RICH = { speed: 2, more: 1 };     // a fertilized crop grows this many times as fast, and gives this many more

export const L_ITEMS = { flax: { name: 'Flax' }, scale: { name: 'Fish scales' }, glow: { name: 'Glow drops' }, compost: { name: 'Fertilizer' }, bait: { name: 'Bait' }, glowlamp: { name: 'Glow lamp' } };
export const L_PLACE = { flax: ['sow', 'flax'], compost: ['rich', 'compost'], glowlamp: ['machine', 'glowlamp'] };
export const L_USES = { compost: { cost: { compost: 1 }, blurb: 'Tap a growing crop. It grows twice as fast and gives one more.' }, flax: { cost: { flax: 1 }, blurb: 'Tap a garden bed to plant it. One gives two or more.' } };
export const L_CROPS = { flax: { name: 'Flax', secs: 90, seed: 'flax', out: { flax: 2 }, xp: [6, 5] } };
export const L_MACHINES = { glowlamp: { cost: { glowlamp: 1 }, safe: 4, blurb: 'Nothing from the dark comes within 4 tiles of it.' } };
// seen = shown once that thing has ever been held. or = a list of other ways to pay. also = what comes along with it. alt = the world gives this too, so nothing plans on making it.
export const L_CRAFT = {
  compost:  { in: { fish: 1, fibre: 2 }, n: 3, hand: true, seen: ['fish', 'shroom'] },
  bait:     { in: { wheat: 1, fibre: 1 }, n: 4, hand: true, seen: 'rod' },
  scale:    { in: { fish: 1 }, n: 2, also: { compost: 1 }, needsTool: 1, seen: 'fish' },
  cloth:    { in: { flax: 4 }, n: 1, needs: 'flats', lock: 'wreck', seen: 'flax', alt: true },
  glowlamp: { in: { glow: 3, glass: 2, cord: 1 }, n: 1, needs: 'dunes', seen: 'glow' },
};
export const CORD_OR = [{ flax: 2 }];
export const L_RECIPES = { straw: { name: 'Coal from straw', in: { wheat: 3 }, out: 'coal', n: 2, secs: 4, seen: 'wheat' } };
export const L_WHERE = { flax: 'Hides in tall grass now and then, once you have reached the Dunes. Plant one to grow more. It makes cord and sailcloth.', glow: 'Fish that bite after dark leave some, and so does a rare find pressed at a workbench.' };
// The set goes before the metal ones, so better metal still takes its place by itself.
export const L_SETS = { scale: { name: 'Fishscale', needs: 'dunes', drop: 'cord', power: 'Slow burn', does: 'You get hungry a third slower.', hunger: 2 / 3 } };
export const SCALES = { cap: 6, coat: 12 }, SCALE_TONE = ['#2f6f7f', '#4fa3ac', '#8fd6d0', '#e0fff4'];

// ---------- the small questions sim.js asks
export const known = (s, d) => !d.seen || [].concat(d.seen).some(i => s.had?.[i] || s.inv[i] > 0);
export const inGrass = s => !!s.found.dunes && (s.tufts = (s.tufts | 0) + 1) % SEEN_FLAX === 0;
export const clean = (s, o, num) => { if (o.tufts > 0) s.tufts = num(o.tufts, 0, 1e6) | 0; };
