// What a dynamo burns, and the compressor that makes most of it. All data and numbers, and the few rules for burning.
// Seconds one piece keeps a dynamo going. Everything stays close to coal: a better fuel means fewer trips and less mining, never a stronger dynamo.
export const FUELS = { coal: 20, sapbrick: 20, seedoil: 25, oil: 30, embercore: 40 };
export const LONGEST = Math.max(...Object.values(FUELS));
// The order they are burned in. Coal goes last, so what pipes keep adding never crowds out the rest.
const ORDER = ['sapbrick', 'seedoil', 'oil', 'embercore', 'coal'];
// What pipes and kites may bring. Fish oil is left for steel and ember cores for crafting, so those two only go in by hand.
export const PIPED = ['sapbrick', 'seedoil', 'coal'];
export const isFuel = i => Object.hasOwn(FUELS, i ?? '');
// Coal is counted in d.fuel, as it always was. Everything else is in d.fuels.
export const held = (d, i) => (i === 'coal' ? d.fuel : d.fuels?.[i]) || 0;
export const count = d => ORDER.reduce((n, i) => n + held(d, i), 0);
export const live = d => d.burn > 0 || count(d) > 0;
export function add(d, i, n) { if (i === 'coal') d.fuel = (d.fuel || 0) + n; else { (d.fuels ||= {})[i] = held(d, i) + n; if (!(d.fuels[i] > 0)) delete d.fuels[i]; } }
// Lights the next piece once the last one is spent.
export function light(d) { if (d.burn > 0) return; const i = ORDER.find(i => held(d, i) > 0); if (!i) return; add(d, i, -1); d.burn = (d.burn || 0) + FUELS[i]; }
export const next = d => ORDER.find(i => held(d, i) > 0) || 'coal';
export function clean(m, num, most) { let left = most - (num(m.fuel, 0, most) | 0); const o = {}; for (const i of ORDER) { if (i === 'coal') continue; const n = Math.min(left, num(m.fuels?.[i], 0, most) | 0); if (n > 0) { o[i] = n; left -= n; } } return Object.keys(o).length ? { fuels: o } : {}; }

// ---- the compressor, in the shapes rules.js spreads into its own tables. It works like a furnace: load it, or let pipes do it.
const plans = 'foreman', at = { needs: 'pit', plans };
export const U_ITEMS = { compressor: { name: 'Compressor' }, seedoil: { name: 'Seed oil' }, sapbrick: { name: 'Sap brick' } };
export const U_PLACE = { compressor: ['machine', 'compressor'] };
export const U_MACHINES = { compressor: { cost: { compressor: 1 }, blurb: 'Presses seeds, fish and sap into fuel for dynamos.', v: [
  { does: 'Works by hand crank, with no power.' },
  { volts: 1, does: 'Takes up to 12 volts, which makes it 1.5 times as fast.' },
  { volts: 2, does: 'Takes up to 48 volts, which makes it 2 times as fast.' },
  { volts: 3, does: 'Takes up to 120 volts, which makes it 3 times as fast.' },
  { volts: 4, does: 'Takes up to 480 volts, which makes it 4 times as fast.' }] } };
export const U_CRAFT = { compressor: { in: { stone: 30, copper: 12, gear: 4, bracket: 4 }, n: 1, ...at } };
export const U_UPGRADES = { compressor: [
  { name: 'Copper compressor', cost: { copper: 12, gear: 4, bracket: 2 }, ...at },
  { name: 'Bronze compressor', cost: { bronze: 12, gear: 4, amber: 4 }, needs: 'marsh', plans },
  { name: 'Steel compressor', cost: { steel: 12, coil: 2, shell: 4 }, needs: 'flats', plans },
  { name: 'Skysteel compressor', cost: { skysteel: 12, coil: 4, feather: 6 }, needs: 'ppit', plans }] };
export const U_RECIPES = {
  seedoil:  { name: 'Seed oil', in: { seed: 3 }, out: 'seedoil', secs: 5, at: 'compressor', ...at },
  flaxoil:  { name: 'Flax oil', in: { flax: 2 }, out: 'seedoil', secs: 5, at: 'compressor', ...at, seen: 'flax', alt: true },
  sapbrick: { name: 'Sap bricks', in: { sap: 1, wood: 2 }, out: 'sapbrick', n: 3, secs: 6, at: 'compressor', ...at },
  pressoil: { name: 'Fish oil', in: { fish: 2 }, out: 'oil', secs: 3, at: 'compressor', needs: 'marsh' },
};
