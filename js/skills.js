// Skills: 25 levels each. A level adds a little, and levels 1, 5, 10, 15, 20 and 25 each bring a big perk.
// No perk opens a place, a recipe, a pickaxe or blade tier, a lock or a boss. Skills make work quicker, never shorter routes.
export const MOST = 25, BIG = [1, 5, 10, 15, 20, 25];
// Points needed for each level. A step costs 22% more than the one before. SLOW makes them all take longer.
// Players carry curve: SLOW. js/save.js multiplies the points of players saved without it, so everyone keeps their levels.
export const SLOW = 4;
export const LEVELS = []; for (let n = 0, sum = 0, step = 25; n < MOST; n++) { LEVELS.push(Math.round(sum += step) * SLOW); step *= 1.22; }
export const FIRST = 10; // bonus the first time you gather something new
// Where a source stops teaching, by its stage 1 to 5. Stone alone never makes a master.
export const TEACH = [0, 2, 6, 12, 18, MOST, 5];
export const LOOSE = 6; // the place in TEACH for all Mining that isn't an ore vein, so nobody levels by standing at the generator
export const QUICK = .75; // Mining 10: how much of its usual time a vein broken by hand takes to grow back
// What one level adds, as a share. A boss feels half of the extra damage.
export const EACH = { mining: .01, farming: .01, fishing: .01, combat: .02, boss: .01, cooking: .02 };
// pace: how many points one unit of teaching is worth, because a crop or a fish takes longer than a stone. Mining is under 1 because it is what everyone does most.
export const SKILLS = {
  mining: { name: 'Mining', pace: .7, how: 'Break stone, coal and ore.', each: 'Your pickaxe swings 1% faster.', big: [
    ['Third strike', 'Every third hit counts double.'],
    ['Light hands', 'Your pickaxe wears out half as fast.'],
    ['Quick veins', 'Ore you mine grows back a quarter sooner.'],
    ['Whole vein', 'Breaking an ore takes its neighbours too.'],
    ['Shatter', 'Breaking a rock or ore breaks the stone around it.'],
    ['Fortune', 'Every second ore drops one more.']] },
  farming: { name: 'Farming', pace: 1, how: 'Cut tall grass for seeds, make a hoe, then sow and harvest. The Meadow near Home has ripe wheat.', each: 'Your crops grow 1% faster.', big: [
    ['Green mitten', 'Harvesting replants the bed.'],
    ['Wet roots', 'Seeds are watered as you plant them.'],
    ['Cross-breeding', 'Two different crops side by side can grow an emberbloom.'],
    ['Giant harvest', 'Four ripe beds of one crop in a square give double.'],
    ['Rainmaker', 'Garden beds water themselves.'],
    ['Bumper crop', 'Every harvest gives one more.']] },
  fishing: { name: 'Fishing', pace: 1.5, how: 'Make a rod and cast into the clouds or a lake. Prize fish fight back.', each: 'Fish bite 1% sooner and strain your line 1% less.', big: [
    ['Patient hands', 'Twice as long to answer a bite.'],
    ['Crate hook', 'Cast at a drifting balloon to reel it in.'],
    ['Twin hooks', 'Every catch brings two.'],
    ['Deep line', 'Sometimes you pull up a chest of metal.'],
    ['Quick bite', 'Fish bite twice as fast.'],
    ['Trophy water', 'Prize fish come up twice as often.']] },
  combat: { name: 'Combat', pace: .46, how: 'Take a blade to the Dusk Patch near Home, or to the dark end of the Quarry.', each: 'You hit 2% harder.', big: [
    ['Wide swing', 'Swings hit every creature around you.'],
    ['Dash', 'Flick to dash. Nothing can hit you mid-dash.'],
    ['Flare', 'Every fifth hit stuns.'],
    ['Second wind', 'Once a minute, a deadly blow leaves you two hearts.'],
    ['Dawn', 'Every third hit stuns, and each win mends a heart.'],
    ['Last light', 'One hit finishes creatures under a quarter health. Not bosses.']] },
  cooking: { name: 'Cooking', pace: 1, how: 'Bake bread, cook in a furnace, or mix a meal in a kettle.', each: 'Food works 2% longer.', big: [
    ['Good nose', 'Potions mend one more heart.'],
    ['Bigger pot', 'Kettles make four meals, not three.'],
    ['Big portions', 'What a kettle meal gives you lasts half again as long.'],
    ['Second helping', 'Every third furnace dish gives one more.'],
    ['Shared table', 'Your food also works for friends close by.'],
    ['Master cook', 'Kettles need one of each ingredient, not two.']] },
};
// Junk on a hand rod, by Fishing level: [from this level, share of casts]. Nets have their own.
export const JUNK_ODDS = [[0, 1 / 6], [1, 1 / 10], [5, 1 / 15], [10, 1 / 20], [15, 0]];
export const junkAt = level => JUNK_ODDS.findLast(([from]) => level >= from)[1];
export const SOAK = 24; // seconds of water a seed starts with from Farming 5. A sprinkler or a can gives 25 or more, so they stay worth having
export const PORTIONS = 1.5; // how much longer the buffs of a kettle meal last, with Big portions
// A class is the skill a player leads with, kept on the player as main. It never holds anyone back: every skill stays open to everybody.
// learn: how much faster it teaches. The rest is one perk only that class has, from the first minute.
export const MAIN = { learn: 1.25, every: 3, bars: 5, near: 5 };
// Extra ore. [from this Mining level, a Miner gets one more from every so many ores]. FORTUNE is the same for Mining 25, and TART for a feast that gives ore.
export const LUCK = [[0, 8], [5, 6], [10, 5], [15, 4], [20, 3]], FORTUNE = 2, TART = 2;
export const luckAt = level => LUCK.findLast(([from]) => level >= from)[1];
export const CLASSES = {
  mining:  { name: 'Miner',   line: 'Every eighth ore drops one more, and it comes more often as Mining grows.', start: 'A wooden pickaxe' },
  farming: { name: 'Farmer',  line: 'Every third harvest gives one more.', start: 'A hoe and three seeds' },
  fishing: { name: 'Angler',  line: 'Every third catch brings one more.', start: 'A fishing rod' },
  combat:  { name: 'Fighter', line: 'Every third creature drops one more.', start: 'A copper blade' },
};
// Worlds from the five-level days. Old levels 1 to 5 become 1, 5, 10, 15 and 20, and the way to the next one carries over.
const WAS = [0, 25, 100, 300, 800, 1600];
export function fromFive(xp) { const at = [0, ...BIG.slice(0, 5).map(n => LEVELS[n - 1])]; let i = WAS.findLastIndex(x => xp >= x); if (i < 0) i = 0; return i >= 5 ? at[5] : at[i] + (xp - WAS[i]) / (WAS[i + 1] - WAS[i]) * (at[i + 1] - at[i]); }
