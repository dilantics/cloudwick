// Magic, as plain data: the five elements, their trees, what earns points in them, and the lantern glasses. js/magic.js is how it works.
// Adding a spell is one more line in a tree here and one more entry in CAST in magic.js.
// Each element: isle = where its wild flame lives, quest = [what to do, how many], goals = what earns mastery points, tree = what they buy.
// A goal is [text, kind, id, steps]. 'n' goals count up and give a point at every step; the rest give one point and are read from the world itself.
// Levels: an element starts at 1, each goal point is a level, and casting fills a bar for up to MAGIC.casts more. Every level is one point to spend.
// A spell or upgrade: tier = how deep in the tree, pts = its price, after = what must be learned first, mana = what a cast costs. plus = it improves another one.
export const ELEMENTS = {
  fire: { name: 'Fire', isle: 'dunes', tone: ['#d9482f', '#f47b34', '#ffb347', '#fff0a8'], quest: { n: 8, name: 'The dancing flame', how: 'A wild flame hops about on the Dunes. Run it down and touch it.', step: 'It hopped away!' },
    goals: [['Bars smelted', 'n', 'smelt', [25, 100, 300]], ['Spitters beaten', 'n', 'spitter', [5, 15, 40]], ['Finish the Shrine of Light', 'shrine', 'dunes'], ['Beat the Dune Swallower', 'boss', 'swallower'], ['Finish the Shrine of Fire', 'shrine', 'ember']],
    cols: 4, tree: {
      trail: { name: 'Flame trail', pts: 0, col: 1.5, mana: 2, tier: 0, does: 'For 4 seconds, fire burns where you walk.' },
      trail2: { name: 'Long trail', pts: 2, col: 0, tier: 1, after: 'trail', plus: 'trail', does: 'Flame trail lasts 7 seconds, and its fires burn longer.' },
      smelt: { name: 'Field smelt', pts: 1, col: 2, mana: 3, tier: 1, after: 'trail', does: 'Turns up to 5 bars\u2019 worth of ore in your bag into bars. Uses coal, like a furnace.' },
      smelt2: { name: 'Great smelt', pts: 2, col: 2, tier: 2, after: 'smelt', plus: 'smelt', does: 'Field smelt makes up to 12 bars at once.' },
      hop: { name: 'Spark hop', pts: 1, col: 3, mana: 1, tier: 1, after: 'trail', does: 'Jumps 4 tiles the way you face, over gaps too.' },
      hop2: { name: 'Far spark', pts: 3, col: 3, tier: 2, after: 'hop', plus: 'hop', does: 'Spark hop reaches 6 tiles.' },
      ball: { name: 'Fireball', pts: 1, col: 1, mana: 2, tier: 1, after: 'trail', does: 'Flies at the nearest creature and bursts, hurting everything beside it.' },
      ball2: { name: 'Big blast', pts: 2, col: 0, tier: 2, after: 'ball', plus: 'ball', does: 'Fireball bursts wider and leaves the ground burning.' },
      ring: { name: 'Fire ring', pts: 2, col: 1, mana: 3, tier: 2, after: 'ball', does: 'Flames circle you for 6 seconds and burn whatever comes close.' },
      ring2: { name: 'Wide ring', pts: 2, col: 0, tier: 3, after: 'ring', plus: 'ring', does: 'Fire ring reaches further and lasts 9 seconds.' },
      rain: { name: 'Fire rain', pts: 3, col: 1, mana: 5, tier: 3, after: 'ring', does: 'Fire falls on up to 5 creatures around you, a moment later.' },
      rain2: { name: 'Heavy rain', pts: 1, col: 1, tier: 4, after: 'rain', plus: 'rain', does: 'Fire rain falls on up to 8 creatures.' },
      camp: { name: 'Campfire', pts: 1, col: 2, mana: 4, tier: 3, after: 'smelt2', does: 'Burns for 20 seconds. Sit close and a heart comes back every 5. Not in a boss fight.' },
      camp2: { name: 'Bonfire', pts: 1, col: 2, tier: 4, after: 'camp', plus: 'camp', does: 'Campfire lasts 30 seconds and heals every 3.' },
      mark: { name: 'Way back', pts: 1, col: 3, mana: 2, tier: 3, after: 'hop2', does: 'Leaves a small flame where you stand. Cast again, up to 60 tiles away, to jump back to it.' },
      mark2: { name: 'Steady flame', pts: 1, col: 3, tier: 4, after: 'mark', plus: 'mark', does: 'The flame stays after you jump, and calls you from 120 tiles. Cast beside it to pick it up.' } } },
  water: { name: 'Water', isle: 'reef', tone: ['#1f6fa8', '#2f9fd0', '#7fd8ee', '#e6fbff'], quest: { n: 5, name: 'The curious flame', how: 'A wild flame watches the water at the Reef. Catch fish there and it comes closer.', step: 'It drifts closer.' },
    goals: [['Fish caught', 'n', 'fish', [10, 30, 80]], ['Shellbacks beaten', 'n', 'shellback', [5, 15, 40]], ['Finish the Shrine of Tides', 'shrine', 'reef'], ['Help Bobbin', 'help', 'tully'], ['Beat Old Tidecap', 'boss', 'tidecap']],
    tree: {
      bubble: { name: 'Bubble', pts: 0, mana: 2, tier: 0, does: 'Lifts a small creature for 4 seconds. Your first hit on it counts double.' },
      bubble2: { name: 'Three bubbles', pts: 2, tier: 1, after: 'bubble', plus: 'bubble', does: 'Bubble catches up to 3 creatures.' },
      stream: { name: 'Stream home', pts: 1, mana: 3, tier: 1, after: 'bubble', does: 'Sends your things to whichever chest already holds the same, however far. Your hotbar stays.' },
      stream2: { name: 'Quick stream', pts: 2, tier: 2, after: 'stream', plus: 'stream', cost: 1, does: 'Stream home costs 1 mana.' },
      raft: { name: 'Cloud raft', pts: 1, mana: 4, tier: 1, after: 'bubble', does: 'For 12 seconds you can walk on open sky, as far as the beacon\u2019s light. When it ends you are put back on land.' },
      raft2: { name: 'Swift raft', pts: 3, tier: 2, after: 'raft', plus: 'raft', does: 'Cloud raft lasts 20 seconds and moves faster.' } } },
  earth: { name: 'Earth', isle: 'marsh', tone: ['#3f7a34', '#6bab45', '#b5dc6a', '#f4ffc4'], quest: { n: 6, name: 'The buried flame', how: 'A wild flame sleeps under the Marsh. Dig up clay banks there to wake it.', step: 'Something glows down there.' },
    goals: [['Crops harvested', 'n', 'harvest', [20, 60, 150]], ['Ore seams broken', 'n', 'vein', [30, 100, 300]], ['Finish the Shrine of Weight', 'shrine', 'quarry'], ['Finish the Shrine of Roots', 'shrine', 'marsh'], ['Help Burble', 'help', 'fen']],
    tree: {
      boulder: { name: 'Boulder', pts: 0, mana: 2, tier: 0, does: 'Rolls a boulder the way you face. It hits hard, and stuns small creatures.' },
      boulder2: { name: 'Rockslide', pts: 2, tier: 1, after: 'boulder', plus: 'boulder', does: 'Rolls 3 boulders, side by side.' },
      regrow: { name: 'Regrow', pts: 1, mana: 4, tier: 1, after: 'boulder', does: 'Finishes 5 growing crops, trees or plants around you.' },
      regrow2: { name: 'Wild growth', pts: 2, tier: 2, after: 'regrow', plus: 'regrow', does: 'Regrow finishes 8, and waters the beds around you.' },
      bridge: { name: 'Rootbridge', pts: 1, mana: 2, tier: 1, after: 'boulder', does: 'Lays up to 10 tiles in a line the way you face, from blocks in your bag.' },
      bridge2: { name: 'Long roots', pts: 3, tier: 2, after: 'bridge', plus: 'bridge', does: 'Rootbridge lays up to 20 tiles.' } } },
  wind: { name: 'Wind', isle: 'peaks', tone: ['#6b93a8', '#a9d3dc', '#ddf4f2', '#ffffff'], quest: { n: 10, name: 'The restless flame', how: 'A wild flame races around the Peaks and never stays put for long. Catch it.', step: 'Gone with the wind!' },
    goals: [['Trips by rope, ferry or gate', 'n', 'trip', [5, 20, 50]], ['Gale moths beaten', 'n', 'moth', [5, 15, 40]], ['Finish the Shrine of Wind', 'shrine', 'peaks'], ['Help Whisk', 'help', 'wren'], ['Clear the Thunder Mine', 'mine', 'peaks']],
    tree: {
      gust: { name: 'Gust', pts: 0, mana: 2, tier: 0, does: 'Blows small creatures back and clears anything thrown at you.' },
      gust2: { name: 'Gale', pts: 2, tier: 1, after: 'gust', plus: 'gust', does: 'Gust reaches further, and hurts what it hits.' },
      reap: { name: 'Harvest wind', pts: 1, mana: 3, tier: 1, after: 'gust', does: 'Picks 5 ripe crops nearby and carries them to you.' },
      reap2: { name: 'Long harvest', pts: 2, tier: 2, after: 'reap', plus: 'reap', does: 'Harvest wind picks 8, from further away.' },
      glide: { name: 'Glide', pts: 1, mana: 5, tier: 1, after: 'gust', does: 'Flies you to a nearby island you have walked on.' },
      glide2: { name: 'High wind', pts: 3, tier: 2, after: 'glide', plus: 'glide', does: 'Glide reaches any island you have walked on.' } } },
  moon: { name: 'Moon', isle: 'garden', tone: ['#5a3a9c', '#8d62d8', '#c9a8ff', '#f8ecff'], quest: { n: 5, name: 'The shy flame', how: 'A wild flame hides in the Night Garden, and only shows after dark. Beat night shades there at night to free it.', step: 'It shines a little brighter.' },
    goals: [['Night shades beaten', 'n', 'nshade', [5, 15, 40]], ['Nightbuds picked', 'n', 'nightbud', [10, 30, 80]], ['Finish the Shrine of Lamps', 'shrine', 'garden'], ['Help Hush', 'help', 'taper'], ['Beat the Snuffer', 'boss', 'snuffer']],
    tree: {
      moonfall: { name: 'Moonfall', pts: 0, mana: 3, tier: 0, does: 'A moonbeam lands on the nearest creature a second later, for three times your spell strength.' },
      moonfall2: { name: 'Full moon', pts: 2, tier: 1, after: 'moonfall', plus: 'moonfall', does: 'Moonfall is wider, and stuns small creatures.' },
      pocket: { name: 'Moon pocket', pts: 1, mana: 2, tier: 1, after: 'moonfall', does: 'Opens any of your chests from anywhere.' },
      pocket2: { name: 'Open pocket', pts: 1, tier: 2, after: 'pocket', plus: 'pocket', cost: 0, does: 'Moon pocket is free.' },
      step: { name: 'Moonstep', pts: 3, mana: 8, tier: 2, after: 'pocket', does: 'Takes you to any island you have walked on, at once.' },
      step2: { name: 'Moon path', pts: 2, tier: 3, after: 'step', plus: 'step', cost: 6, does: 'Moonstep costs 6 mana, and brings a friend who stands close.' } } },
};
// Every node by id, with the element it belongs to.
export const NODES_OF = {}; for (const el in ELEMENTS) for (const id in ELEMENTS[el].tree) NODES_OF[id] = { ...ELEMENTS[el].tree[id], id, el };
export const SPELLS = Object.fromEntries(Object.entries(NODES_OF).filter(([, n]) => !n.plus)); // the ones you cast
export const ROOT = Object.fromEntries(Object.entries(ELEMENTS).map(([el, E]) => [el, Object.keys(E.tree)[0]]));
export const COUNTED = [...new Set(Object.values(ELEMENTS).flatMap(E => E.goals.filter(g => g[1] === 'n').map(g => g[2])))];
// Lantern glasses. mana = how much Wick can hold, tier = what a spell can hurt (like a blade), dmg = how hard.
export const GLASSES = [null,
  { name: 'Tin lantern glass', in: { tin: 4, glass: 4 }, needs: 'dunes', plans: 'foreman', mana: 4, tier: 2, dmg: 4 },
  { name: 'Silver lantern glass', in: { silver: 6, glass: 4, shell: 2 }, needs: 'bar', mana: 5, tier: 3, dmg: 6 },
  { name: 'Stormite lantern glass', in: { stormite: 6, glass: 4, feather: 3 }, needs: 'ppit', mana: 6, tier: 3, dmg: 7 },
  { name: 'Moonsilver lantern glass', in: { moonsilver: 6, glass: 4, petal: 4 }, needs: 'garden', mana: 7, tier: 4, dmg: 9 },
  { name: 'Rime lantern glass', in: { rime: 6, glass: 4, frostcore: 2 }, needs: 'fpit', mana: 8, tier: 4, dmg: 11 },
  { name: 'Emberite lantern glass', in: { emberite: 6, glass: 4, embercore: 2 }, needs: 'ember', mana: 9, tier: 5, dmg: 13 }];
export const MAGIC = { casts: 15, need: n => 20 + 20 * n, learnOwn: 4, learnAll: 1, perLevel: .01, ball: { speed: 11, secs: .68, seek: 7, times: 2, r: [1.3, 2.1] }, ring: { r: [1.7, 2.4], secs: [6, 9] }, rain: { n: [5, 8], reach: 7, wait: .8, r: 1.1, times: 2 }, camp: { r: 3, secs: [20, 30], every: [5, 3] }, mark: { reach: [60, 120], near: 2.5 }, every: 5, carry: 4, again: .5, glide: 90, catch: .95, hops: 3, boss: .5, trail: [4, 7], burn: [3, 5], burnEvery: .6, burnHit: .5, smelt: [5, 12], hop: [4, 6], bubble: 4, bubbles: [1, 3], raft: [12, 20], raftSpeed: [1, 1.35], roll: { speed: 9, secs: .9, r: .85, stun: 2 }, grow: [5, 8], growNear: 4, bridge: [10, 20], gust: [3.5, 5], reap: [5, 8], reapNear: [6, 9], fall: { wait: 1, r: [1.3, 2.2], times: 3, stun: 2, reach: 7 }, pocket: 45, friend: 4 };
