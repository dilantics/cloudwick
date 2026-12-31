// Watering cans: data and numbers only. What they do is in watering.js.
// wet = seconds a watered bed stays wet (it grows three times as fast meanwhile). reach = beds around the one you tap. holds = pours before it is empty.
const RANKS = [
  { name: 'Wooden', tone: null, in: { plank: 4, stick: 1 }, at: { needsTool: 1 }, wet: 40, reach: 0, holds: 8, covers: 'one bed' },
  { name: 'Copper', tone: 'copper', in: { copper: 5 }, at: { needs: 'quarry' }, wet: 55, reach: 1, holds: 12, covers: 'a bed and the four beside it' },
  { name: 'Iron', tone: 'iron', in: { iron: 6 }, at: { needs: 'pit' }, wet: 80, reach: 1.5, holds: 16, covers: '3 by 3 beds' },
  { name: 'Bronze', tone: 'bronze', in: { bronze: 6 }, at: { needs: 'marsh' }, wet: 110, reach: 2.3, holds: 22, covers: '21 beds' },
  { name: 'Steel', tone: 'steel', in: { steel: 6 }, at: { needs: 'flats' }, wet: 160, reach: 2.9, holds: 30, covers: '5 by 5 beds' },
  { name: 'Skysteel', tone: 'skysteel', in: { skysteel: 6 }, at: { needs: 'ppit' }, wet: 240, reach: 3.7, holds: 45, covers: '45 beds' },
];
const map = f => Object.fromEntries(RANKS.map((C, n) => ['can' + (n + 1), f(C, n)]));
export const CANS = map(C => C), CAN_IDS = Object.keys(CANS);
export const CAN_GIFT = 'can3';   // what a farmer who had the old free watering gets, once: the same 3 by 3 beds
export const CAN_ITEMS = map(C => ({ name: C.name + ' watering can' }));
export const CAN_PLACE = map((_, n) => ['water', 'can' + (n + 1)]);
export const CAN_USES = map(C => ({ cost: {}, blurb: `Tap a growing crop to water ${C.covers}. Tap a lake or your spring to fill it.` }));
export const CAN_CRAFT = map(C => ({ in: C.in, n: 1, once: true, ...C.at }));
export const CAN_GEAR = map(C => ({ name: C.name + ' watering can', uses: C.holds, water: true })); // its bar is the water left
export const CAN_WHERE = map(C => `Waters ${C.covers} for ${C.wet} seconds, ${C.holds} times. Crops grow three times as fast while wet. Fill it at a lake or your spring.`);
