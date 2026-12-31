// What a craftable thing does, and why anyone would want one: the card on a line at the workbench, and the picture lists for things in tiers.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Hu from './hunger.js';
// Said here only where the rules have no words of their own. Anything else speaks for itself through its blurb.
const WHY = {
  tool1: 'Breaks rocks and fresh stone, which bare hands can’t.',
  plank: 'Lay them down to walk on, and use them in almost everything made of wood.', stick: 'The handle of every pickaxe and blade.',
  turf: 'New ground for your island. Tall grass, bushes and saplings grow on it, and a hoe turns it into garden beds.', hoe: 'Turns grass into garden beds, so you can grow your own food.',
  rod: 'Catches fish in the clouds and in lakes. Fish are food, and some leave useful things.', bucket: 'Carries water. Pour out your own fishing pool, or move your stone generator.', toolkit: 'Shows the pipes and wires under everything, and lets you change where each side goes.',
  bait: 'Used up as you fish. Bites come sooner, and prizes a little more often.', compost: 'Use it on a growing crop. It grows twice as fast and gives one more.', wildseed: 'Sow them in a garden bed to grow a wild berry, a mushroom and a herb at home.',
  ...R.X_SAY,
  gear: 'The moving part in almost every machine.', bracket: 'Holds machines together.', pane: 'Clear glass for lamps, panels and machines that need light.', cord: 'Strong enough to sail, sling and swing from.', coil: 'Holds a charge. The strongest machines run on it.', sail: 'Catches the wind.', mirror: 'Bends light around the dark.', mast: 'Holds a bigger light.',
  scale: 'Light, tough and good for armor.', cloth: 'Tough cloth that holds the wind.', thread: 'Twist it into cord.', glow: 'Shines on its own, with no fuel.', dawnkey: 'Wakes what sleeps behind the last dark. Nothing else will.', homespark: 'Takes Wick Home at once, as often as you like.',
  coat: 'Two extra hearts, so you can take more hits.', bread: 'A simple meal to take along.', cake: 'A big cake for a long trip.',
  bare: 'Carries 12 volts from a power source to your machines. The cheap kind, for open ground.', cable: 'Carries any power, and runs under anything.', pipe: 'Moves things between chests and machines, so you don’t have to carry them.',
  rail: 'Lay a track and ride a cart along it, faster than walking.', erail: 'A track with a motor’s push behind it, faster than a plain rail.',
  board: 'A floor, just for looks.', brick: 'A floor, just for looks.', claytile: 'A floor, just for looks.', rug: 'A floor, just for looks.', path: 'A path, just for looks.', bench: 'Opens the bigger recipes: tools, stations, armor and machines.', furnace: 'Smelts ore into metal bars, and burns logs into coal.',
};
const plain = i => R.ITEMS[i].name.toLowerCase(), times = (i, T) => T.uses ? ` Good for ${T.uses} ${{ tool: 'blocks', sword: 'hits', sling: 'throws' }[R.ITEMS[i].gear] || 'uses'} before it needs mending.` : '';
export const gearOf = i => ({ tool: R.TOOLS, sword: R.SWORDS, sling: R.SLINGS })[R.ITEMS[i]?.gear]?.[R.ITEMS[i].n];
// One or two sentences. Empty when nothing is known about it, which test/about.mjs does not allow for anything craftable.
export function does(i) {
  const T = gearOf(i), P = R.PLACE[i], M = R.MACHINES[i], K = R.KITS[i], F = R.FOOD[i], fed = F ? Hu.says(i) : '', first = WHY[i];
  if (T) return (first || (i.startsWith('sling') ? S.source(i) : T.blurb)) + times(i, T);
  if (K) return S.source(i).replace(/ Made at a workbench from .*$/, '');
  if (F) return [first, F.does || (F.heal ? `Mends ${F.heal > 1 ? F.heal + ' hearts' : 'a heart'}.` : ''), fed].filter(Boolean).join(' ');
  if (first) return first; if (/crate$/.test(i)) return S.source(i);
  if (M) return [M.blurb, M.v?.[0]?.does].filter(Boolean).join(' ');
  const said = S.source(i); if (said && !/^Make (at|by) /.test(said)) return said;
  return (P?.[0] === 'tile' ? R.TILES[P[1]]?.blurb : R.USES[P?.[1]]?.blurb || R.USES[i]?.blurb) || '';
}
// What it goes into, out of what the player can already make. Never names a recipe that is still ahead.
export function goesInto(s, i) {
  const out = [], put = n => out.includes(n) || out.push(n), B = R.REPAIRS[s.stage]?.cost[i]; let kits = 0;
  for (const g of ['tool', 'sword']) { const T = (g === 'tool' ? R.TOOLS : R.SWORDS)[s[g] + 1]; if (T?.cost[i] && !S.heldBack(s, T)) put(T.name.toLowerCase()); }
  const chests = R.CHOICES.crate; for (const k in R.CRAFT) { const C = R.CRAFT[k]; if (![C.in, ...(C.or || [])].some(c => c[i]) || !S.unlocked(s, C) || (R.ITEMS[k].pack && R.ITEMS[k].pack <= s.pack)) continue; if (R.KITS[k]) kits++; else put(chests.includes(k) ? 'storage chests' : plain(k)); }
  if (kits) put('machine upgrades'); const some = out.slice(0, 4), more = out.length - some.length;
  return [B ? `The beacon needs ${B} for its next repair.` : '', some.length ? `Goes into: ${some.join(', ')}${more ? `, and ${more} more` : ''}.` : ''].filter(Boolean).join(' ');
}
// ---------- things in tiers
// The tiers of one thing that can be made now, best first. Pickaxes and blades join once one has been made.
export function tiers(s, k) {
  if (k === 'tool' || k === 'sword') return (k === 'tool' ? R.TOOLS : R.SWORDS).map((_, n) => k + n).slice(1, s[k] + 1).reverse();
  if (k === 'sling') k = 'sling1'; return (R.CHOICES[k] || []).filter(i => S.unlocked(s, R.CRAFT[i])).reverse();
}
// A pick holds until a better tier turns up, then the best one is on top again.
export const pickOf = (chosen, id, list) => list.includes(chosen[id]?.i) && chosen[id].top === list[0] ? chosen[id].i : list[0];
// The few words beside each tier in the list.
export function note(i) { const T = gearOf(i); return T ? `Strength ${T.dmg}` : R.CANS[i] ? `${R.CANS[i].holds} pours` : /crate$/.test(i) ? `${R.chestRoom({ tier: i.slice(0, -5) }) / R.HOT} rows` : ''; }
