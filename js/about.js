// What a craftable thing does, and why anyone would want one: the card on a line at the workbench, and the picture lists for things in tiers.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Hu from './hunger.js'; import * as Ti from './tiers.js';
// Said here only where the rules have no words of their own. Anything else speaks for itself through its blurb.
const WHY = {
  tool1: 'Breaks rocks and fresh stone, which bare hands can’t.',
  plank: 'Walk on them, or build with them.', stick: 'The handle of every pickaxe and blade.',
  turf: 'Grass for your island. A hoe turns it into garden beds.', hoe: 'Turns grass into garden beds.',
  rod: 'Catches fish in the clouds and in lakes.', bucket: 'Carries water for a fishing pool, or moves your stone generator.', toolkit: 'Shows pipes and wires, and sets where each side goes.', dolly: 'Moves a storage chest without emptying it.', cell1: 'Room for 40 more kinds of things in a Vault.', cell2: 'Room for 80 more kinds of things in a Vault.', cell3: 'Room for 160 more kinds of things in a Vault.', vpocket: 'Opens your Vault from anywhere.', trashcan: 'Throws things away, by hand or by pipe.', runetable: 'Puzzles that train your elements.',
  bait: 'Fish bite sooner. Used up as you fish.', compost: 'A crop grows twice as fast and gives one more.', wildseed: 'Grows a wild berry, a mushroom and a herb.',
  // Out of a furnace or a foundry.
  coal: 'Fuel for furnaces and dynamos.', copper: 'For gears, wires and your first machines.', iron: 'For brackets, buckets and better tools.', tin: 'For lamps and mixing.', silver: 'For a better blade, pickaxe and parts.', stormite: 'For a pickaxe, a blade, armor and skysteel.', rime: 'For a pickaxe that breaks emberite and a blade that slows.', emberite: 'For a burning blade, pickaxe, sling and armor.',
  bronze: 'For tools, armor and machines.', steel: 'For strong machines and parts.', skysteel: 'For machines stronger than steel ones.', moonsilver: 'For a blade that even old shadows feel.', dawnmetal: 'For machines that take 4,096 volts.', voltsteel: 'For machines that take 16,384 volts.',
  leafgold: 'For a pickaxe, a blade and armor that heals you.', pearlsteel: 'For tools and armor that pull, wave and shield.', stormglass: 'For tools and armor full of lightning.', twinsilver: 'For tools and armor with a reflection.', sunmetal: 'For the strongest tools and armor.',
  glass: 'For windows, lamps and lens panes.', seedoil: 'Burns for 25 seconds in a dynamo. Steel takes two, or one fish oil.', sapbrick: 'Burns for 40 seconds in a dynamo, as long as two coal.', oil: 'Burns for 30 seconds in a dynamo. Steel takes one, or two seed oil.', rubber: 'Covers wire, so it doesn’t shock you.', cooked: 'Fills you up twice as long as bread.',
  ...R.X_SAY,
  gear: 'The moving part in almost every machine.', bracket: 'Holds machines together.', pane: 'For lamps and panels.', cord: 'Strong enough to sail, sling and swing from.', coil: 'A part for the strongest machines.', sail: 'Catches the wind.', mirror: 'Bends light around the dark.', brazier: 'The beacon needs four.', mast: 'Holds a bigger light.',
  scale: 'Light, tough and good for armor.', cloth: 'Tough cloth that holds the wind.', thread: 'Twist it into cord.', glow: 'Shines on its own, with no fuel.', dawnkey: 'Wakes the Long Dark.', homespark: 'Takes Wick Home from anywhere.',
  coat: 'Two extra hearts.', bread: 'A simple meal to take along.', cake: 'A big cake for a long trip.',
  dawncable: 'Holds 16,384 volts, enough for four dawnmetal machines. Safe to step on.', dawncable4: 'Holds 65,536 volts, 4 times as much as plain cable.', dawncable16: 'Holds 262,144 volts, 16 times as much as plain cable.', voltcable: 'Holds 65,536 volts, enough for four voltsteel machines. Safe to step on.', voltcable4: 'Holds 262,144 volts, 4 times as much as plain cable.', voltcable16: 'Holds 1,048,576 volts, 16 times as much as plain cable.',
  bare: 'Holds 64 volts. No cover, so it shocks you while it has power.', cable: 'Holds 64 volts, enough for four copper machines. Safe to step on.', bronzecable: 'Holds 256 volts, enough for four bronze machines. Safe to step on.', steelcable: 'Holds 1,024 volts, enough for four steel machines. Safe to step on.', skycable: 'Holds 4,096 volts, enough for four skysteel machines. Safe to step on.', cable4: 'Holds 256 volts, 4 times as much as plain cable.', cable16: 'Holds 1,024 volts, 16 times as much as plain cable.', bronzecable4: 'Holds 1,024 volts, 4 times as much as plain cable.', bronzecable16: 'Holds 4,096 volts, 16 times as much as plain cable.', steelcable4: 'Holds 4,096 volts, 4 times as much as plain cable.', steelcable16: 'Holds 16,384 volts, 16 times as much as plain cable.', skycable4: 'Holds 16,384 volts, 4 times as much as plain cable.', skycable16: 'Holds 65,536 volts, 16 times as much as plain cable.', bronzewire: 'Tap a cable and the whole line holds 256 volts. On its own it shocks you while it has power.', steelwire: 'Tap a cable and the whole line holds 1,024 volts. On its own it shocks you while it has power.', skywire: 'Tap a cable and the whole line holds 4,096 volts. On its own it shocks you while it has power.', pipe: 'Moves things between chests and machines.',
  rail: 'Ride a cart along it, faster than walking.', erail: 'Faster than a plain rail, with a motor.',
  board: 'A floor, just for looks.', brick: 'A floor, just for looks.', claytile: 'A floor, just for looks.', rug: 'A floor, just for looks.', path: 'A path, just for looks.', bench: 'Makes tools, stations, armor and machines.', furnace: 'Smelts ore into bars, and logs into coal.',
};
const plain = i => R.ITEMS[i].name.toLowerCase(), times = (i, T) => T.uses ? ` Good for ${T.uses} ${{ tool: 'blocks', sword: 'hits', sling: 'throws' }[R.ITEMS[i].gear] || 'uses'}.` : '';
export const gearOf = i => ({ tool: R.TOOLS, sword: R.SWORDS, sling: R.SLINGS })[R.ITEMS[i]?.gear]?.[R.ITEMS[i].n];
export const nameOf = i => { const t = Ti.asTier(i); return t ? R.UPGRADES[t.kind][t.v - 1].name : R.ITEMS[i].name; };
// One or two sentences. Empty when nothing is known about it, which test/about.mjs does not allow for anything craftable.
export function does(i) {
  const tier = Ti.asTier(i); if (tier) return [WHY[tier.kind] || R.MACHINES[tier.kind].blurb, R.MACHINES[tier.kind].v[tier.v].does].join(' ');
  const T = gearOf(i), P = R.PLACE[i], M = R.MACHINES[i], K = R.KITS[i], F = R.FOOD[i], fed = F ? Hu.says(i) : '', first = WHY[i];
  if (T) return (first || (i.startsWith('sling') ? S.source(i) : T.blurb)) + times(i, T);
  if (K) return S.source(i).replace(/ Made at a workbench from .*$/, '');
  if (R.DISHES[i]) return `Mends ${F.heal} hearts. ` + S.source(i).replace(/^Cook .*? in a furnace\. /, '');
  if (F) return [first, F.does || (F.heal ? `Mends ${F.heal > 1 ? F.heal + ' hearts' : 'a heart'}.` : ''), fed].filter(Boolean).join(' ');
  if (first) return first; if (/crate$/.test(i)) return S.source(i);
  if (M) return [M.blurb, M.v?.[0]?.does].filter(Boolean).join(' ');
  const said = S.source(i); if (said && !/^Make (at|by) /.test(said)) return said;
  return (P?.[0] === 'tile' ? R.TILES[P[1]]?.blurb : R.USES[P?.[1]]?.blurb || R.USES[i]?.blurb) || '';
}
// What it goes into, out of what the player can already make. Never names a recipe that is still ahead.
export function goesInto(s, i) {
  if (Ti.asTier(i)) return '';
  const out = [], put = n => out.includes(n) || out.push(n), B = R.REPAIRS[s.stage]?.cost[i]; let kits = 0;
  for (const g of ['tool', 'sword']) { const T = g === 'tool' ? R.TOOLS[s.tool + 1] : R.SWORDS[R.nextBlade(s.sword)]; if (T?.cost[i] && !S.heldBack(s, T)) put(T.name.toLowerCase()); }
  R.SWORDS.forEach((T, n) => { if (T.side && T.cost[i] && !S.heldBack(s, T) && !s.had?.['sword' + n]) put(T.name.toLowerCase()); });
  const chests = R.CHOICES.crate; for (const k in R.CRAFT) { const C = R.CRAFT[k]; if (![C.in, ...(C.or || [])].some(c => c[i]) || !S.unlocked(s, R.KITS[k] ? R.UPGRADES[R.KITS[k].kind][R.KITS[k].v] : C) || (R.ITEMS[k].pack && R.ITEMS[k].pack <= s.pack) || s.wonders?.[k]) continue; if (R.KITS[k]) kits++; else put(chests.includes(k) ? 'storage chests' : plain(k)); }
  for (const k in R.RECIPES) { const q = R.RECIPES[k]; if (q.in[i] && S.unlocked(s, q)) put(plain(q.out)); }
  if (kits) put('machine upgrades'); const some = out.slice(0, 4), more = out.length - some.length;
  return [B ? `The beacon needs ${B}.` : '', some.length ? `Goes into: ${some.join(', ')}${more ? `, and ${more} more` : ''}.` : ''].filter(Boolean).join(' ');
}
// ---------- materials
// What one round of a thing takes: at the workbench or by hand if that is known yet, else in a furnace or pot. Null when it is only found, or still ahead.
const fits = (s, p, c) => Math.min(...Object.keys(c).map(i => Math.floor(S.have(s, i, p) / c[i])));
export function madeOf(s, i, p) {
  const t = Ti.asTier(i); if (t) return Ti.recipe(s, t.kind, t.v, p)?.cost || null;
  const T = gearOf(i), C = R.CRAFT[i]; if (T) return T.cost; if (C && S.unlocked(s, C)) { const l = [C.in, ...(C.or || [])]; return l.find(c => fits(s, p, c) > 0) || C.in; }
  return Object.values(R.RECIPES).find(q => q.out === i && S.unlocked(s, q))?.in || null;
}
// A click on a material that a recipe is short of. how: 'craft' (n rounds), 'none' (nothing to make it from), 'bench' (only at a workbench) or 'from' (not made this way, so say where it comes from).
export function part(s, p, i, short, at) { // at = the machine whose window is open
  const C = R.CRAFT[i]; if (!C || !S.unlocked(s, C) || (R.ONLY(i) && S.total(s, i))) return { how: 'from' }; if (!C.hand && !S.atBench(s, p) && !(at != null && S.shortAt(s, p, at, i))) return { how: 'bench' };
  const can = [C.in, ...(C.or || [])].reduce((a, c) => a + fits(s, p, c), 0); return can < 1 ? { how: 'none' } : { how: 'craft', n: C.once ? 1 : Math.min(99, can, Math.ceil(short / (C.n || 1))) };
}
// ---------- things in tiers
// More things that share a line, worst first: the first one holds the place on its shelf. Wires, and cables by size.
const W = R.POWER.wires, wires = f => Object.keys(W).filter(k => R.CRAFT[k] && f(W[k])).sort((a, b) => W[a].max - W[b].max), bareOne = w => w.open || w.core;
export const LINES = [wires(bareOne), ...[1, 4, 16].map(x => wires(w => !bareOne(w) && (w.x || 1) === x))].filter(l => l.length > 1);
export const lineOf = i => LINES.find(l => l.includes(i));
// What a line offers: known, and its metal has been in hand once. If that leaves nothing, the next one to aim for.
const smelted = new Set(Object.values(R.RECIPES).map(q => q.out));
function onLine(s, l) {
  const known = l.filter(i => S.unlocked(s, R.CRAFT[i])), had = known.filter(i => Object.keys(R.CRAFT[i].in).every(k => !smelted.has(k) || s.had?.[k])); return had.length ? had.reverse() : known.slice(0, 1);
}
// The tiers of one thing that can be made now, best first. Pickaxes and blades join once one has been made.
export function tiers(s, k) {
  if (k === 'tool' || k === 'sword') return (k === 'tool' ? R.TOOLS : R.SWORDS).map((_, n) => k + n).slice(1, s[k] + 1).filter(i => k === 'tool' || !R.SWORDS[R.ITEMS[i].n].side || s.had?.[i] || S.total(s, i) > 0).reverse();
  if (R.UPGRADES[k]) return Ti.offered(s, k); if (R.KITS[k]) return R.UPGRADES[R.KITS[k].kind].map((_, v) => R.kitOf(R.KITS[k].kind, v)).filter(i => S.unlocked(s, R.CRAFT[i])).reverse();
  const l = lineOf(k); if (l) return onLine(s, l);
  if (k === 'sling') k = 'sling1'; return (R.CHOICES[k] || []).filter(i => S.unlocked(s, R.CRAFT[i])).reverse();
}
// A pick holds until a better tier turns up, then the best one is on top again.
export const pickOf = (chosen, id, list) => list.includes(chosen[id]?.i) && chosen[id].top === list[0] ? chosen[id].i : list[0];
// The few words beside each tier in the list.
export function note(i) { const t = Ti.asTier(i) || (R.KITS[i] ? { kind: R.KITS[i].kind, v: R.KITS[i].v + 1 } : R.UPGRADES[i] ? { kind: i, v: 0 } : null), V = t && R.MACHINES[t.kind].v[t.v];
  if (V) return V.volts ? `${R.VOLTS[V.volts].toLocaleString('en')} volts` : V.range ? `${Math.floor(V.range)} tiles` : 'No power'; const T = gearOf(i); if (W[i]) return `${W[i].max.toLocaleString('en')} volts`; return T ? `Strength ${T.dmg}` : R.CANS[i] ? `${R.CANS[i].holds} pours` : /crate$/.test(i) ? `${R.chestRoom({ tier: i.slice(0, -5) }) / R.HOT} rows` : ''; }
