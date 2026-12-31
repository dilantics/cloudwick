// The Stormfront: where the beacon's signals stopped arriving. Numbers and words. Its rules are in storm.js, its pictures in stormart.js.
const at = (dx, dy) => ({ cx: 64 + dx, cy: 66 + dy, late: 4 }), TRIO = [[-8, -2], [-4, 1], [3, -4], [5, 1]];
export const X_ITEMS = { brightcoil: { name: 'Bright coil' }, zapwool: { name: 'Crackling wool' }, stormcrest: { name: 'Crown spike' } };
export const X_PARTS = ['brightcoil'], X_MATS = ['zapwool'];
export const X_METALS = { stormglass: { name: 'Stormglass', ore: 'thunderore', tool: 10, hp: 150, secs: 5, xp: 28, tone: ['#3b3a78', '#6f78c8', '#b4c6ff', '#fff6b8'], needs: 'sden', node: 'Thunder stone' } };
export const X_TILES = { slate: { name: 'Storm slate', cost: {}, solid: true, wild: true } };
export const X_CRAFT = { brightcoil: { in: { pearlsteel: 5, copper: 4 }, n: 1, stage: 7 } };
export const X_TOOLS = [{ name: 'Stormglass pickaxe', uses: 1800, fix: 'stormglass', dmg: 43, reach: 2, cost: { stormglass: 4, stick: 2, zapwool: 3 }, sweep: { near: 2, part: 1 }, quick: .5, pull: 12, arcs: { every: 5, to: 5, n: 3 }, needs: 'sden', blurb: 'Every fifth ore you break, lightning jumps on to three more of its kind close by.' }];
export const X_SWORDS = [{ name: 'Stormglass blade', uses: 1000, fix: 'stormglass', dmg: 29, reach: .6, spread: 2.4, snare: 1.2, arc: { every: 4, n: 3, far: 5, part: .7 }, cost: { stormglass: 3, stick: 1 }, needs: 'sden', blurb: 'Every fourth swing, lightning jumps to three more creatures.' }];
export const X_SETS = { stormglass: { name: 'Stormglass', needs: 'sden', drop: 'zapwool', power: 'Static', does: 'Stay out of a fight for 4 seconds and your next hit lands three times as hard.', wait: 4, times: 2 } };
export const X_LOCKS = { thunderore: { isle: 'sden', foe: 'voltray', n: 7, name: 'The thunder stones', what: 'voltrays', done: 'The thunder stones can be mined now.' } };
export const X_LAMPS = { stormcrown: 18 };
export const X_BOSSES = { stormcrown: { isle: 'seye', piece: 'stormcrest', tag: 'When its crown glows, stand close. Then step away from its own lightning', armour: .06, open: 6.5, warn: 1, ring: 2.6, full: ['open'],
  own: { aim: .9, secs: 1.45, r: 1.35, near: 2.4 }, gust: { n: 5, r: .8, secs: 1.1 }, arms: { at: [1.4, 2.7, 4, 5.3], r: .72, secs: 1.1, gap: .7 }, calm: 1, madcalm: .55,
  sheet: { gap: 1.3, r: .74, secs: 1.1, every: .42, n: 11, hole: 1.45, drift: 1.2 }, // a wall of sparks crosses the island, with one way through that wanders
  eye: { near: 2.5, gap: 1.35, r: .9, secs: 1.5, pace: 3 } } }; // lightning everywhere but close to it, then a stomp
export const X_FOES = {
  stormcrown: { name: 'Stormcrown', blade: 8, hp: 7600, speed: 1.35, dmg: 2, big: true, boss: true, size: 1.1, drop: ['stormcrest', 1], xp: 360 },
  // Swoops past, and the air it went through catches fire a moment later.
  voltray: { name: 'Voltray', trick: 'swoop', blade: 7, hp: 108, speed: 1.9, dmg: 2, wind: .9, rest: 1.6, far: 5.5, swoop: 12, secs: .5, r: .6, burn: .8, drop: ['zapwool', 1], xp: 32, tip: 'The line it flew along lights up right after. Do not follow it.' },
  // Stamps, and lightning runs out from it in a cross. Then it turns and stamps again.
  thunderram: { name: 'Thunderram', trick: 'stamp', blade: 7, hp: 150, speed: 1.4, dmg: 2, wind: 1.05, rest: 2, far: 5, at: [1.2, 2.3, 3.4, 4.5], r: .62, drop: ['zapwool', 2], xp: 36, tip: 'Lightning runs out from it in a cross. Stand between the arms. The second cross is turned.' },
};
export const X_LIGHT = [315];
export const X_REPAIRS = [{ name: 'The bright coil', cost: { stone: 350, copper: 120, iron: 100, skysteel: 8, brightcoil: 4, shiplamp: 1 }, blurb: 'Winds the light up tight before it lets go, so it reaches the Stormfront.' }];
export const X_ISLANDS = {
  storm: { name: 'The Stormfront', ...at(250, 148), rx: 11, ry: 5.8, kind: 'slate', nodes: { coal: 3, rock: 3 }, spots: TRIO.flatMap(([x, y]) => [['thunderore', x, y], ['thunderore', x + 2, y], ['thunderore', x + 1, y + 2]]) },
  sden: { name: 'The Thunderhead', ...at(271, 139), rx: 5.4, ry: 5, kind: 'gloom', nodes: { coal: 2 }, foes: { voltray: 2, thunderram: 1 } },
  seye: { name: 'The Eye', ...at(252, 170), rx: 6.8, ry: 6.8, kind: 'slate', nodes: {}, foes: { stormcrown: 1 }, boss: 'stormcrown' },
};
export const X_NEAR = { storm: 'peaks', sden: 'peaks', seye: 'peaks' };
// every: seconds between bolts. warn: how long the ring shows. reach: how far from where it lands stones light up, and for how long. rod: how far away a lightning rod draws it.
export const X_NUM = { storm: { every: 7, warn: 1.6, r: 1, reach: 1.9, hot: 16, rod: 6 } };
export const X_SHRINES = { storm: { name: 'The Shrine of Sparks', kind: 'sparks', gem: '#ffe08c', off: [0, -2], calms: 'sden', gift: 'A switch to calm the Thunderhead. While it is on, only one small creature comes at a time.' } };
export const X_BORROWS = { sparks: ['vanes', 'Send the spark to every lamp. Tap a vane to turn it.'] };
export const X_PEOPLE = { crackle: { name: 'Crackle', job: 'spark hare', isle: 'storm', off: [-7, 2], gift: { stormglass: 4, zapwool: 4, rubber: 12 }, asks: [
  { say: 'Every time lightning lands, it runs to the stones that light up and thumps the ground beside them.', do: ['broke:thunderore', 6] },
  { say: 'All its fur stands on end. It glares at the dark cloud to the north-east.', do: ['beat:voltray', 4] },
  { say: 'It draws four small bright shapes in the dust with one paw.', bring: { stormglass: 4 } }], thanks: 'It leaps straight up, comes down in a shower of sparks, and shoves its whole hoard over to you.' } };
export const X_REMATCH = { stormcrown: { hits: 90, cost: { stormglass: 3, zapwool: 6 }, keep: 'stormeye' } };
export const X_KEEPSAKES = { stormeye: { name: 'Eye of the storm', does: 'Every tenth hit calls lightning down on what you are fighting.', every: 10, times: 2 } };
export const X_WHERE = { thunderore: 'On the Stormfront, with a pearlsteel pickaxe. A stone can only be mined while it glows, and lightning is what makes it glow. A lightning rod beside the stones draws every bolt.', zapwool: 'Beat voltrays and thunderrams in the Thunderhead.', stormcrest: 'Beat Stormcrown, south of the Stormfront.', brightcoil: 'Made at a workbench from pearlsteel and copper.' };
export const X_SAY = { brightcoil: 'Four of these go into the beacon\u2019s next upgrade. It hums if you hold it still.' };
export const X_TASKS = { crackle: [['Break thunder stones', 'Stand among the stones on this island. Lightning lands where you stood, so step away. Mine the ones that glow.'], ['Beat voltrays', 'They live in the Thunderhead, north-east of here. Stay off the line one just flew along.'], ['Bring stormglass', 'Smelt thunder stones with coal in a furnace.']] };
export const X_FOUND = { storm: 'Lightning lands where you stand. Stones close to it glow for a while, and only then can they be mined.', sden: 'Watch where they have been, not only where they are.', seye: 'It is quiet in the middle. You can walk out at any time.' };
export const X_RAISED = { 8: 'Its light now reaches the Stormfront, past the Sunken Fleet.' };
export const X_STEPS = [{ stage: 8, part: 'brightcoil', main: 'storm', isle: 'storm', node: 'stormfront', den: 'sden', lock: 'thunderore', metal: 'stormglass', drop: 'zapwool', tool: 11, sword: 8, boss: 'stormcrown', lair: 'seye', who: 'crackle', name: 'The Stormfront',
  raise: 'Fit the bright coils to the beacon', cross: 'Cross to the Stormfront, east of the Sunken Fleet', hold: 'Cross to the Thunderhead, the dark cloud north-east of the Stormfront', face: 'Face Stormcrown, in the Eye south of the Stormfront', mine: 'Let lightning strike beside the thunder stones, mine the ones that glow, then smelt them', beat: 'Beat creatures in the Thunderhead', after: 'The storm has blown itself out.',
  book: { part: 'Made at a workbench from pearlsteel and copper.', raise: 'All the lamps on the island flicker when it goes in.', isle: 'East of the Sunken Fleet. Lightning lands where you stand, with a warning first.', metal: 'in the Thunderhead, then mine the thunder stones. Stand among them, step away when the ring shows, and mine the ones that glow. A lightning rod beside them draws every bolt.', drop: 'The wool comes from creatures in the Thunderhead.', boss: 'In the Eye, south of the Stormfront. When its crown glows it is about to call lightning down on you. Stand close to it, then step away. Its own lightning knocks it down. If the whole island crackles, stay close until it stamps.' } }];
