// What a sky creature wants and gives, in plain words. skyfolk.js keeps the wordless side and the numbers.
import * as R from './rules.js'; import * as S from './sim.js';
// One line per ask, in the order of asks in skyfolk.js: [the task, where or how]. A creature that is not listed still gets a line, worked out below.
export const TASKS = { ...R.X_TASKS,
  cobb: [['Break coal seams', 'The rocks with black lumps, on this island. You need a stone pickaxe.'], ['Put a furnace close to Mumble', 'Within 5 tiles. A furnace takes 8 stone at a workbench.'], ['Beat shades', 'They live in the Dark End, just east of here. You need a copper blade.']],
  sill: [['Bring lens panes', 'Make them from glass and coal at a workbench. Sand melts into glass in a furnace.'], ['Put standing lamps close to Glint', 'Within 5 tiles. A lamp takes tin and coal at a workbench.'], ['Bring amber', 'Spitters in the Dune Hollow drop it, west of here.']],
  tully: [['Catch fish', 'With a rod, from any edge or lake.'], ['Lay planks close to Bobbin', 'Within 8 tiles, out over the clouds from the edge.'], ['Beat shellbacks', 'They live on the Shell Flats, east of here. Hit them right after they lunge.']],
  fen: [['Bring reeds', 'Cut them on this island.'], ['Harvest wheat', 'From your garden beds. Only wheat you pick from now on counts.'], ['Bring melon slices', 'Grow melon seeds in a garden bed. The chest on the Dunes holds some.']],
  wren: [['Bring cord and sticks', 'Make both at a workbench: cord from thread, sticks from planks.'], ['Put a rope line post close to Whisk', 'Within 6 tiles. It takes cord and a bracket at a workbench.'], ['Bring gale feathers', 'Gale moths on the Storm Ledge drop them, west of here.']],
  taper: [['Put standing lamps close to Hush', 'Within 7 tiles. A lamp takes tin and coal at a workbench.'], ['Beat night shades', 'They live in this garden. They lunge twice.'], ['Bring night petals', 'Pick nightbuds on this island.']],
  ladle: [['Bring grilled fish', 'Cook fish in a furnace.'], ['Put a furnace close to Puddle', 'Within 5 tiles.'], ['Beat icebound', 'They live in the Ice Hollow, west of here.']],
  tongs: [['Bring one bar of each metal', 'It gives nothing back, so bring spares.'], ['Break emberite veins', 'The glowing rocks on this island. You need a rime pickaxe.'], ['Beat cinders', 'They live in the Crucible, south-east of here. Step back when one falls, because it bursts.']],
  clover: [['Cut thickets', 'The tangles of vine on this island.'], ['Beat briarlings', 'They live in the Gold Roots, beside this island.'], ['Bring leafgold', 'Mine gold roots in the Gold Roots with a rime pickaxe, then smelt them.']],
};
// What a helped creature did for good before rewards became things to use. Worlds where it was already helped keep this (s.boons, js/save.js).
export const KEPT = { cobb: 'Your picker machines hold twice as much.', sill: 'Your furnaces make 2 glass from each load.', tully: 'Rope lines and ferries carry you twice as fast.', fen: 'Your crops grow 50% faster.', wren: 'Wind and gale moths can\u2019t push you, and you walk 12% faster.', taper: 'Your lamps keep dark creatures 1.5 tiles farther away.', ladle: 'Food heals 1 more heart and lasts twice as long.', tongs: 'Mending your tools and blades costs nothing.' };
export const things = c => Object.entries(c).map(([k, n]) => `${n} ${R.ITEMS[k].name.toLowerCase()}${n > 1 && / (bar|petal|core|feather|pearl|lamp|seed|thorn)$/i.test(R.ITEMS[k].name) ? 's' : ''}`).join(', ').replace(/, (?=[^,]*$)/, ' and ');
export const prize = id => things(R.PEOPLE[id].gift);
export const thanked = (s, id) => S.boon(s, id) ? KEPT[id] : `It gave you ${prize(id)}.`;
// The task a creature has now: { text, where, n, of }. n and of are missing when it wants several different things. null once it is helped.
export function taskOf(s, id) {
  const q = S.askOf(s, id); if (!q) return null; const [label, where] = TASKS[id]?.[q.step] || [q.A.bring ? 'Bring ' + Object.keys(q.A.bring).map(i => R.ITEMS[i].name.toLowerCase()).join(' and ') : q.A.near ? `Put ${(R.MACHINES[q.A.near[0]] || R.TILES[q.A.near[0]]) && (R.ITEMS[q.A.near[0]]?.name || q.A.near[0]).toLowerCase()} close by` : 'Do what it shows you', ''];
  if (q.parts.length > 1) return { text: label, where }; const of = q.parts[0][1], n = Math.min(q.parts[0][0] || 0, of); return { text: `${label}: ${n} of ${of}`, where, n, of };
}
