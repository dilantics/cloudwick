// The questbook: what is in it, what shows, and what is ticked. No screen in here; that is questui.js.
// Nothing is saved for it. Every tick is read from the world as it stands, so older worlds open with their finished steps ticked.
// A tab is { name, icon, parts, open(s, p) }, a part is { name, rows, nodes }. rows place the nodes on a grid five wide, '.' is an empty spot.
// A node: icon, name, text, done(s, p), after = [ids], open(s, p) = more it needs before it shows, cost, ways = [[name, cost]] when one of several will do, path = [[icon, words on the arrow after it]] for a little picture of where things go, big, tag = a word on its corner, note = something to read, never ticked.
// It shows once it is done, or once everything before it is done and open() agrees. A tab or a part with nothing to show stays away.
import { task as gulpTask } from './gulp.js';
import { taskOf, thanked, prize } from './skyhelp.js';
import * as R from './rules.js'; import * as S from './sim.js'; import * as M from './magic.js'; import { AUTOS } from './autos.js';
const had = (...l) => s => l.some(i => s.had?.[i] || s.inv[i] > 0), found = k => s => !!s.found[k], beat = k => s => !!s.beaten[k], tool = n => s => s.tool >= n, blade = n => s => s.sword >= n, stage = n => s => s.stage >= n;
const low = t => t[0].toLowerCase() + t.slice(1), the = t => t.replace('The ', 'the '), item = i => R.ITEMS[i].name, clear = (lock, after) => s => !S.sealed(s, lock) || had(after)(s);
// The eight who want a hand: sky creatures once skyfolk.js is in, people before that.
const KIND = R.wishOf ? ['Every creature', 'Sky creatures', P => (/^[aeiou]/.test(P.job) ? 'an ' : 'a ') + P.job, 'wants three things', 'Go and greet it.'] : ['Every person', 'People', P => P.job, 'has three things to ask', 'Go and say hello.'];
// ---------- metals: how to get each bar, and everything Wick can hold or wear made of it. All read from rules.js, so a new metal joins by itself.
const POT = n => low(R.UPGRADES.pot[n - 1].name), PLAIN = ['stick', 'plank', 'stone', 'coal', 'glass', 'wood', 'fibre'];
// What a recipe takes besides bars and plain things, and where that comes from.
const from = cost => Object.keys(cost || {}).filter(i => !PLAIN.includes(i) && !R.CRATES.includes(i)).map(i => `${item(i)}: ${low(S.source(i).split('. ').slice(0, 2).join('. ').replace(/\.$/, ''))}.`).join(' ');
// A bar: where the ore is and what breaks it, what has to be beaten first, and what melts it.
const how = m => s => { const M = R.METALS[m], C = R.RECIPES[m], lock = C.lock || M?.ore, L = R.LOCKS[lock], first = L && S.sealed(s, lock) ? `Beat ${L.n} ${L.what.replace('the ', '')} at ${the(R.ISLANDS[L.isle].name)} first: ${Math.min(s.locks[lock] || 0, L.n)} so far.` : '';
  const melt = !M ? (C.pot ? `It has to be a ${POT(C.pot)}${R.UPGRADES.pot[C.pot] ? ' or better' : ''}, with power reaching it the whole time.` : 'Any foundry will do, no power needed.') : C.hot ? `Then smelt ${C.in[M.ore]} in an electric furnace with power. A plain one is not hot enough.` : `Then smelt ${C.in[M.ore]} with ${C.in.coal} coal in any furnace.`;
  return [S.source(M ? M.ore : m), first, melt].filter(Boolean).join(' '); };
const bar = (m, more) => ({ icon: m, name: R.METALS[m]?.name || item(m).replace(' bar', ''), text: s => how(m)(s) + (more ? ' ' + more : ''), done: had(m), cost: R.RECIPES[m].in });
const armor = (k, Z) => ({ icon: k + 'coat', name: `${Z.name} set`, text: `A cap and a coat. Together, ${Z.power}: ${Z.does}`, open: s => S.unlocked(s, R.CRAFT[k + 'cap']), done: s => had(k + 'cap')(s) && had(k + 'coat')(s), cost: Object.fromEntries([k + 'cap', k + 'coat'].flatMap(i => Object.entries(R.CRAFT[i].in)).reduce((m, [i, n]) => m.set(i, (m.get(i) || 0) + n), new Map())) });
// What counts as gear of a metal: things you hold, wear, carry with you, lay as wire or store things in. The best metal in a recipe is the one it belongs to.
const GEAR = /^(sling\d+|buckler|coat|can\d+|rod[1-9]|pack\d+|glass\d+|bucket|bare|cable|\w+wire|\w+crate)$/, best = d => R.CRATES.filter(m => d.in[m]).at(-1);
const inHand = k => /^pack/.test(k) ? s => s.pack >= +k.slice(4) : /^glass/.test(k) ? s => s.magic?.glass >= +k.slice(5) : had(k);
const gearOf = m => [...R.TOOLS.map((T, n) => T.fix === m && ['tool' + n, { ...pick(n), open: s => s.found[T.needs] }]), ...R.SWORDS.map((T, n) => T.fix === m && ['sword' + n, { ...sword(n), open: s => s.found[T.needs] }]),
  R.SETS[m] && ['set_' + m, (Z => ({ ...Z, text: `${Z.text} Made at a workbench. ${from(Z.cost)}` }))(armor(m, R.SETS[m]))],
  ...Object.entries(R.CRAFT).filter(([k, d]) => GEAR.test(k) && best(d) === m).map(([k, d]) => [k, { icon: k, name: item(k), text: () => [S.source(k), /at a workbench/i.test(S.source(k)) ? '' : 'Made at a workbench.', from(d.in)].filter(Boolean).join(' '), open: s => S.unlocked(s, d), done: inHand(k), cost: d.in }])].filter(Boolean);
const lamps = k => ({ icon: 'lamp', name: `${R.LAMPS[k]} lamps lit`, text: s => `${R.FOES[k].name} only wakes for ${R.LAMPS[k]} lamps, and you have lit ${S.lamps(s)}. ${KIND[0]} helped, shrine finished and mine cleared lights one. Any mix counts. See the Lamps tab.`, done: s => S.lamps(s) >= R.LAMPS[k] || !!s.beaten[k] });
// What a boss takes, and which bosses a blade is for. A blade only names a boss once it is the next one or the one after, so nothing far off is given away.
const takes = k => s => s.beaten[k] ? `It took ${R.bladeFor(k)}. ` : s.sword < R.FOES[k].blade ? `Make ${R.bladeFor(k)} first. ` : s.sword === R.FOES[k].blade && R.SWORDS[s.sword].side ? `Your ${low(R.SWORDS[s.sword].name)} is good enough. ` : `Bring ${R.bladeFor(k)} or better. `;
const soon = (s, k) => !!s.beaten[k] || (R.nextFor(k) ? R.REPAIRS.indexOf(R.nextFor(k)) <= s.stage + 1 : s.stage >= R.REPAIRS.length);
const bladeFor = n => s => { const l = Object.keys(R.BOSSES).filter(k => R.askBlade(R.FOES[k].blade) === n && soon(s, k)).map(k => the(R.FOES[k].name)); return l.length ? ` You need it for ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]}.` : ''; };
const boss = (k, text) => ({ icon: k, name: R.FOES[k].name, text: s => takes(k)(s) + (t => t + (R.nextFor(k) && !s.beaten[k] && !t.includes(low(item(R.BOSSES[k].piece))) ? ` It holds the ${low(item(R.BOSSES[k].piece))}, for the beacon.` : ''))(typeof text === 'function' ? text(s) : text) + (!s.beaten[k] && known('glass1')(s) && (R.WEAK[k] || R.BOSSES[k]?.parts) ? R.WEAK[k] ? ` Weak to ${R.ELEMENTS[R.WEAK[k]].name}.` : ' Its weakness changes with its shape.' : '') + (R.BOSSES[k] ? (s.beaten[k] ? (R.FREED[k] ? ` ${R.FREED[k].says[0].toUpperCase()}${R.FREED[k].says.slice(1)} now.` : '') : ` First win: a heart${R.FREED[k] ? ` and faster ${R.FREED[k].what}` : ''}.`) : ''), done: beat(k), big: true });
const pick = (n, text) => ({ icon: 'tool' + n, name: R.TOOLS[n].name, text: () => `${R.TOOLS[n].blurb} Made at a workbench. ${text || from(R.TOOLS[n].cost)}`.trim(), done: tool(n), cost: R.TOOLS[n].cost }), sword = (n, text) => ({ icon: 'sword' + n, name: R.SWORDS[n].name, text: s => `${R.SWORDS[n].blurb} Made at a workbench. ${text || from(R.SWORDS[n].cost)}`.trim() + bladeFor(n)(s), done: R.SWORDS[n].side ? had('sword' + n) : blade(n), side: !!R.SWORDS[n].side, cost: R.SWORDS[n].cost });
const repair = (n, text) => ({ icon: R.REPAIRS[n].el ? 'el_' + R.REPAIRS[n].el : 'farlight', name: R.REPAIRS[n].name, text: R.REPAIRS[n].el ? `${R.REPAIRS[n].blurb} ${text} Light ${n + 1} of the beacon\u2019s ${R.GLOWS.length}.` : `${R.REPAIRS[n].blurb} ${text} An upgrade, not one of the seven lights.`, done: stage(n + 1), cost: R.REPAIRS[n].cost, big: true }), isle = (k, text) => ({ icon: 'isle_' + k, name: R.ISLANDS[k].name, text, done: found(k), big: true });

// A world on its way to the Snuffer with a moonsilver blade, from when that came first, sees the storm beside its way and not ahead of it.
const late = s => s.sword === 5 && !s.beaten.snuffer && !(s.inv.nheart > 0);

// ---------- the main line. Only what finishing the game asks for: test/quests.mjs keeps machines that work for you out of it.
const SOURCES = ['dynamo', ...Object.keys(R.MACHINES).filter(k => R.MACHINES[k].source), 'stormjar'];
// The item a boss holds for repair n + 1. It shows as soon as the repair before is done, beside the steps that lead there.
const prized = (i, n) => { const k = R.holderOf(i), B = R.FOES[k]; return { icon: i, name: item(i), text: () => `${n ? 'The next repair' : 'The first repair'} needs it, and only ${the(B.name)} holds one. Before that fight you want ${/^[AEIOU]/.test(R.SWORDS[R.askBlade(B.blade)].name) ? 'an' : 'a'} ${low(R.SWORDS[R.askBlade(B.blade)].name)}${R.LAMPS[k] ? ` and ${R.LAMPS[k]} lamps lit` : ''}${R.BOSSES[k].key ? `, and ${the('The ' + item(R.BOSSES[k].key))} to wake it` : ''}.`, side: true, big: true, open: stage(n), done: s => had(i)(s) || s.stage > n }; };
// Each place past the Greenwild: the part for the light, the light, the crossing, the metal, the gear and the boss.
function farPart(Q, n) { const B = Q.book, up = 'repair' + Q.stage, L = 'lamps' + R.LAMPS[Q.boss], prev = n ? R.STEPS[n - 1].boss : 'greenkeeper', K = R.LOCKS[Q.lock];
  return { name: Q.name, order: [Q.part, up, Q.node || Q.isle, Q.metal, 'tool' + Q.tool, 'sword' + Q.sword, L, Q.boss, ...(Q.final ? ['seventh'] : [])].join(' '), rows: [`${Q.part} . ${up} . .`, `${L} . ${Q.node || Q.isle} . sword${Q.sword}`, `. ${Q.boss} . ${Q.metal} .`, `${Q.final ? '. seventh . .' : '. . . .'} tool${Q.tool}`], nodes: {
    ...(Q.final ? { seventh: { icon: 'el_dark', name: 'The seventh light', text: 'Nothing to make for this one. It comes on by itself, for Dark, when the Dark Sun is beaten.', after: [Q.boss], done: beat(Q.boss), big: true } } : {}),
    [Q.part]: { icon: Q.part, name: R.ITEMS[Q.part].name, text: B.part, after: [prev], done: s => had(Q.part)(s) || s.stage >= Q.stage, cost: R.CRAFT[Q.part].in }, [up]: { ...repair(Q.stage - 1, B.raise), after: [Q.part] }, [Q.node || Q.isle]: { ...isle(Q.isle, B.isle), after: [up] },
    [Q.metal]: { icon: Q.metal, name: R.METALS[Q.metal].name, text: s => `Beat ${K.n} ${K.what} ${B.metal} ${Math.min(s.locks[Q.lock] || 0, K.n)} of ${K.n} so far.`, after: [Q.node || Q.isle], done: had(Q.metal) },
    ['tool' + Q.tool]: { ...pick(Q.tool, B.drop), after: [Q.metal] }, ['sword' + Q.sword]: { ...sword(Q.sword), after: [Q.metal] }, [L]: { ...lamps(Q.boss), after: [Q.node || Q.isle] }, [Q.boss]: { ...boss(Q.boss, B.boss), after: [Q.node || Q.isle, L] } } }; }
const MAIN = [
  { name: 'Home', rows: ['wood plank bench tool1 chest', 'sapling . beacon tool2 gen'], nodes: {
    wood: { icon: 'wood', name: 'Chop the tree', text: 'Tap the tree until it falls. Logs become planks, and saplings become new trees.', done: s => had('wood')(s) || s.tool > 0 },
    sapling: { icon: 'sapling', name: 'Plant a sapling', side: true, text: `Set a sapling down on grass. After ${R.AUTO_REPLANT}, chopped trees replant themselves. To take one back, tap it with a pickaxe or an empty hand while it grows.`, after: ['wood'], done: s => s.planted > 0 },
    plank: { icon: 'plank', name: 'Planks', text: 'Open your bag and turn logs into planks, then planks into sticks.', after: ['wood'], done: s => had('plank')(s) || s.tool > 0 },
    bench: { icon: 'bench', name: 'Workbench', text: 'Make it in your bag and set it down. Everything bigger is made here.', after: ['plank'], done: s => had('bench')(s) || s.tool > 0, cost: R.CRAFT.bench.in },
    tool1: { ...pick(1), after: ['bench'] },
    gen: { icon: 'lava', name: 'Stone generator', text: 'It stands at the edge of Home. Lava and water with exactly one tile between them make stone there, forever. Tap the stone to mine it.', after: ['tool1'], done: s => had('stone')(s) || s.tool > 1, big: true },
    tool2: { ...pick(2), after: ['gen'] },
    beacon: { icon: 'isle_beacon', name: 'Build to the beacon', text: 'Place stone out over the clouds, north from Home. You can only build where the beacon\u2019s light reaches.', after: ['tool2'], done: found('beacon'), big: true } } },
  { name: 'Close to Home', rows: ['. crops . . .', 'meadow pond . dusk .'], nodes: { // extras: nothing later waits for them
    meadow: { ...isle('meadow', 'About ten stones east of Home. Grass full of seeds, ripe wheat, and a pond that waters the beds beside it.'), side: true, big: false, after: ['tool2'] },
    crops: { icon: 'wheat', name: 'First harvest', side: true, text: 'Tap ripe wheat to take it. To grow more, make a hoe, turn grass into a bed, and sow seeds from tall grass.', after: ['meadow'], done: had('wheat') },
    pond: { icon: 'rod', name: 'Fish the pond', side: true, text: 'Make a rod, stand at the edge and tap the water. When the float dips, tap again. The clouds hold other fish than the pond.', after: ['meadow'], done: s => Object.keys(s.fish || {}).some(k => /^homel/.test(k)), cost: R.CRAFT.rod.in },
    dusk: { ...isle('dusk', 'About ten stones south-west of Home. Two shades live here and leave coal. It takes a copper blade to hurt them. Build something on it and they stay away.'), side: true, big: false, after: ['tool2'] } } },
  { name: 'The Quarry', order: 'quarry furnace copper sword1 pit tool3 seam iron sword2 brute tool4 foreman parts repair1', rows: ['quarry furnace copper sword1 pit', 'brute sword2 iron seam tool3', 'tool4 . parts . .', '. foreman . repair1 .'], nodes: {
    quarry: { ...isle('quarry', 'Build on across the clouds, north of the beacon. This is where copper and coal come from.'), after: ['beacon'] },
    furnace: { icon: 'furnace', name: 'Furnace', text: 'Turns ore into bars and logs into coal. Choose what to smelt, load it, and come back to collect.', after: ['quarry'], done: had('furnace', 'copper'), cost: R.CRAFT.furnace.in },
    copper: { ...bar('copper', 'Almost everything from here on uses some.'), after: ['furnace'] },
    sword1: { ...sword(1, 'The first thing shades can feel.'), after: ['copper'] },
    pit: { icon: 'isle_pit', name: 'The Dark End', text: 'Shades live at the dark end of the Quarry. When one shakes, step aside, then hit back. They leave dust.', after: ['sword1'], done: found('pit') },
    tool3: { ...pick(3), after: ['pit'] },
    seam: { icon: 'ironore', name: 'Open the iron seam', text: s => `Beat ${R.LOCKS.ironore.n} shades in the Dark End and the gloom lets go of the iron. ${Math.min(s.locks.ironore || 0, R.LOCKS.ironore.n)} so far.`, after: ['tool3'], done: clear('ironore', 'iron') },
    iron: { ...bar('iron'), after: ['seam'] },
    parts: { icon: 'gear', name: 'Gears and brackets', text: 'Parts for the beacon, made at a workbench. Gears are copper, brackets are iron and planks.', after: ['tool4'], done: s => had('gear')(s) && had('bracket')(s) || s.stage > 0 },
    sword2: { ...sword(2, 'You need it before the iron pickaxe, for the brute.'), after: ['iron'] },
    foreman: { ...boss('foreman', `North of the Quarry. It turns to follow you until it charges, so stand behind a boulder and let it run in. It holds the ${low(item('pin'))}.`), after: ['tool4'] },
    brute: { icon: 'brute', name: 'Beat the brute', text: 'It lives in the Dark End behind a shield. Three hits with an iron blade break it. It leaves the cores the iron pickaxe needs.', after: ['sword2'], done: had('core') },
    tool4: { ...pick(4), after: ['brute'], big: true },
    repair1: { ...repair(0, 'Bring everything to the beacon.'), after: ['foreman', 'parts'] } } },
  { name: 'The Dunes', order: 'eye dunes ready2 lamps2 swallower glass panes dpit tin water repair2', rows: ['panes glass dunes . ready2', '. . dpit eye lamps2', 'water . tin . swallower', '. . repair2 . .'], nodes: {
    eye: { ...prized('eye', 1) },
    dunes: { ...isle('dunes', 'North-west of the Quarry, now that the light reaches it. Sand and cacti.'), after: ['repair1'] },
    dpit: { icon: 'isle_dpit', name: 'The Dune Hollow', text: s => `West of the Dunes. Spitters aim at where you stand, so keep moving. They leave amber. Beat ${R.LOCKS.tinore.n} and the tin is yours to mine: ${Math.min(s.locks.tinore || 0, R.LOCKS.tinore.n)} so far.`, after: ['dunes'], done: clear('tinore', 'tin') },
    tin: { ...bar('tin'), after: ['dpit'] },
    water: { icon: 'waterbucket', name: 'A bucket of water', text: 'The lens has water inside. Make an iron bucket at a workbench, hold it, and tap your spring or a lake.', after: ['dunes'], done: s => had('waterbucket')(s) || s.stage > 1, cost: R.CRAFT.bucket.in },
    glass: { icon: 'glass', name: 'Glass', text: 'Dig sand and smelt it. Cacti give thread while you are there.', after: ['dunes'], done: had('glass'), cost: R.RECIPES.glass.in },
    panes: { icon: 'pane', name: 'Panes and cords', text: 'Parts for the lens, made at a workbench. Panes are glass, cords are thread.', after: ['glass'], done: s => had('pane')(s) && had('cord')(s) || s.stage > 1 },
    ready2: { ...sword(2), after: ['dunes'] },
    lamps2: { ...lamps('swallower'), after: ['ready2'] },
    swallower: { ...boss('swallower', `North of the Dunes. Lead it under a stone slab and hit it while it is stuck. It holds the ${low(item('eye'))}.`), after: ['lamps2'] },
    repair2: { ...repair(1, 'Fit it at the beacon.'), after: ['swallower', 'panes', 'tin', 'water'] } } },
  { name: 'The Marsh', order: 'bell marsh pot bronze tool5 sword3 power hotfurnace silver sword4 shells tool6 lamps5 tidecap rod oil hotpot steel coil wreck sail repair3', rows: ['. . sword3 . bell', 'marsh pot bronze tool5 .', 'power hotfurnace . silver sword4', 'rod . hotpot tool6 shells', 'oil . steel . wreck', 'lamps5 . coil . sail', 'tidecap . repair3 . .'], nodes: {
    bell: { ...prized('bell', 2) },
    marsh: { ...isle('marsh', 'South-east of Home, far to the east of the Reef. Clay and reeds, and nothing to fight.'), after: ['repair2'] },
    pot: { icon: 'pot', name: 'Foundry', text: 'Melts two metals into a new one. The clay is from the Marsh.', after: ['marsh'], done: had('pot'), cost: R.CRAFT.pot.in },
    bronze: { ...bar('bronze'), after: ['pot'] },
    tool5: { ...pick(5), after: ['bronze'] },
    silver: { ...bar('silver'), after: ['tool5', 'hotfurnace'] },
    sword3: { ...sword(3), after: ['bronze'] }, sword4: { ...sword(4), after: ['silver'] }, tool6: { ...pick(6), after: ['shells'] },
    shells: { icon: 'isle_flats', name: 'The Shell Flats', text: 'East of the Reef. Shellbacks stay shut until they have lunged. Hit them right after. They leave shells.', after: ['sword4'], done: had('shell') },
    wreck: { icon: 'cloth', name: 'The wreck', text: s => `Beat ${R.LOCKS.wreck.n} shellbacks and the old wreck is safe to pick apart for sailcloth. ${Math.min(s.locks.wreck || 0, R.LOCKS.wreck.n)} so far.`, after: ['shells'], done: had('cloth') },
    sail: { icon: 'sail', name: 'Sails', text: 'Made at a workbench from sailcloth and reeds.', after: ['wreck'], done: s => had('sail')(s) || s.stage > 2, cost: R.CRAFT.sail.in },
    rod: { icon: 'rod', name: 'Go fishing', text: 'Make a rod, tap the clouds or a lake to cast, and tap again when the float dips.', after: ['repair2'], done: had('fish', 'cooked', 'oil', 'steel'), cost: R.CRAFT.rod.in },
    oil: { icon: 'oil', name: 'Oil for steel', text: 'Make a compressor at a workbench and press two fish in it. Each steel bar takes one fish oil or two seed oil. The compressor makes both.', after: ['rod'], open: found('marsh'), done: had('oil', 'seedoil', 'steel'), cost: R.RECIPES.oil.in },
    power: { icon: 'dynamo', name: 'Power: coal or wind', text: `Silver needs electricity. Coal: a dynamo within ${Math.floor(R.MACHINES.dynamo.v[0].range)} tiles of the furnace, with coal in it. Wind: a windmill joined to the furnace by wire, plugged in at both ends. No fuel, but slower: full speed takes ${(n => n > 1 ? n + ' dynamos' : 'one dynamo')(Math.round(1 / R.POWER.coal))}, or ${Math.round(1 / R.POWER.wind[0].n)} windmills (${Math.round(1 / R.POWER.wind.at(-1).n)} far out).`, after: ['repair2'], done: had(...SOURCES, 'silver', 'steel'), ways: [['Coal', R.CRAFT.dynamo.in], ['Wind', R.CRAFT.mill.in]] },
    hotfurnace: { icon: 'kitfurnace1', name: 'An electric furnace', text: 'Turn a furnace into a copper electric furnace. With power it needs no coal, and it is hot enough for silver.', after: ['power'], done: s => had('kitfurnace1', 'silver')(s) || Object.values(s.machines).some(m => m.kind === 'furnace' && m.v > 0), cost: R.UPGRADES.furnace[0].cost },
    hotpot: { icon: 'kitpot1', name: 'A hotter foundry', text: `Make a ${low(item('kitpot1'))} at a workbench and use it on your foundry, or upgrade the foundry in its own window. That makes it hot enough for steel, while power reaches it.`, after: ['bronze', 'silver'], done: had('kitpot1', 'steel'), cost: R.UPGRADES.pot[0].cost },
    steel: { ...bar('steel'), after: ['hotpot', 'oil'] },
    coil: { icon: 'coil', name: 'Coils', text: 'Made at a workbench from steel and silver.', after: ['steel'], done: s => had('coil')(s) || s.stage > 2, cost: R.CRAFT.coil.in },
    lamps5: { ...lamps('tidecap'), after: ['repair2'] },
    tidecap: { ...boss('tidecap', `On the Shoal, south of the Reef. Dodge the claw, then strike. It holds the ${low(item('bell'))}.`), after: ['lamps5'], open: blade(4) },
    repair3: { ...repair(2, 'Fit it at the beacon.'), after: ['tidecap', 'coil', 'sail'] } } },
  { name: 'The storm and the Night Garden', order: 'singstone nheart skyroad ledge storm tool7 sword6 hotpot2 skysteel topplestone garden court lamps8 snuffer moonsilver sword5 mirrors repair4', rows: ['skyroad ledge sword5 garden nheart', 'tool7 storm sword6 moonsilver court', 'hotpot2 skysteel . singstone lamps8', '. topplestone mirrors . snuffer', '. . repair4 . .'], nodes: {
    skyroad: { icon: 'isle_peaks', name: 'Skysteel for the mirrors', text: s => `The next repair takes ${R.REPAIRS[3].cost.mirror} mirrors of skysteel, and skysteel is made from stormite. Stormite lies on the Storm Ledge, past the Windy Peaks, far to the south-west. Go there first, with a silver pickaxe, which breaks it. You can make a stronger pickaxe and blade of it too.`, after: ['repair3'], done: found('peaks'), big: true, side: late },
    nheart: { ...prized('nheart', 3) }, singstone: { ...prized('singstone', 3) },
    topplestone: { ...boss('topplestone', `On the Bald Crag, north of the Storm Ledge. It falls on you, then lies in pieces. Hit the one that glows. It holds the ${low(item('singstone'))}.`), after: ['sword6'], side: late },

    ledge: { icon: 'isle_ppit', name: 'The Storm Ledge', text: s => `West of the Windy Peaks. Beat ${R.LOCKS.stormore.n} gale moths to reach the stormite: ${Math.min(s.locks.stormore || 0, R.LOCKS.stormore.n)} so far. They leave feathers.`, after: ['skyroad'], done: clear('stormore', 'stormite'), big: true, side: late },
    tool7: { ...pick(7), after: ['storm'], side: late }, sword6: { ...sword(6), after: ['storm'], side: late },
    storm: { ...bar('stormite'), after: ['ledge'], side: late },
    hotpot2: { icon: 'kitpot2', name: 'Hotter still', text: `Skysteel and moonsilver both want a steel foundry. Make a ${low(item('kitpot2'))} and use it on yours. It runs on the same power.`, after: ['repair3'], side: late, done: had('kitpot2', 'skysteel'), cost: R.UPGRADES.pot[1].cost },
    skysteel: { ...bar('skysteel'), after: ['storm', 'hotpot2'], side: late },
    garden: { ...isle('garden', 'South of the Hollow. Night shades lunge twice. Pick the nightbuds, and stand by a lamp to keep the shades off.'), after: ['repair3'] },
    moonsilver: { ...bar('moonsilver'), after: ['garden'] },
    sword5: { ...sword(5), after: ['moonsilver'] },
    court: { icon: 'nshade', name: 'Quiet the garden', text: s => `Beat ${R.LOCKS.court.n} night shades and the Lamp Court wakes up. ${Math.min(s.locks.court || 0, R.LOCKS.court.n)} so far.`, after: ['garden'], done: s => !S.sealed(s, 'court') || !!s.beaten.snuffer },
    lamps8: { ...lamps('snuffer'), after: ['court'] },
    snuffer: { ...boss('snuffer', `In the Lamp Court. Keep its lamps lit: the more that burn, the more your hits count. It holds the ${low(item('nheart'))}.`), after: ['lamps8'] },
    mirrors: { icon: 'mirror', name: 'Night mirrors and petal lamps', text: 'Made at a workbench. Night mirrors take skysteel and moonsilver, petal lamps take petals and moonsilver.', after: ['skysteel', 'moonsilver'], done: s => had('mirror')(s) && had('petallamp')(s) || s.stage > 3 },
    repair4: { ...repair(3, 'Set it in the beacon.'), after: ['snuffer', 'topplestone', 'mirrors'] } } },
  { name: 'The last dark', order: 'frost rime tool8 sword7 ember emberite sword8 tool9 harvest brazier repair5 crucible dawnmetal firstlight dawnkey lamps14 longdark repair6', rows: ['. rime tool8 . ember', 'frost . sword7 emberite tool9', '. . harvest brazier sword8', '. . . repair5 .', 'lamps14 . dawnmetal . crucible', '. longdark dawnkey . firstlight', '. . repair6 . .'], nodes: {
    brazier: { icon: 'brazier', name: 'Braziers', text: 'Made at a workbench from emberite, steel and ember cores. The cores come from cinders, beside the Crucible.', after: ['emberite'], done: s => had('brazier')(s) || s.stage > 4, cost: R.CRAFT.brazier.in },
    repair5: { ...repair(4, 'Set it around the beacon.'), after: ['brazier', 'harvest'] },
    frost: { ...isle('frost', 'South of the Peaks. The cold slows you down after a while. A lamp or a furnace keeps it off.'), after: ['repair4'] },
    rime: { ...bar('rime'), after: ['frost'] },
    tool8: { ...pick(8), after: ['rime'] },
    ember: { ...isle('ember', 'South-east of the Lamp Court. When the ground glows, step away. A lamp keeps the vents shut.'), after: ['repair4'] },
    emberite: { ...bar('emberite'), after: ['tool8', 'ember'] },
    sword7: { ...sword(7), after: ['rime'] }, sword8: { ...sword(8), after: ['emberite'] }, tool9: { ...pick(9), after: ['emberite'] },
    firstlight: { ...prized('firstlight', 5) },
    crucible: { icon: 'isle_epit', name: 'Open the Crucible', text: s => `Beat ${R.LOCKS.crucible.n} cinders beside it: ${Math.min(s.locks.crucible || 0, R.LOCKS.crucible.n)} so far. They burst a moment after they fall, so hit and step back.`, after: ['sword8'], done: clear('crucible', 'dawnmetal') },
    dawnmetal: { ...bar('dawnmetal'), after: ['crucible', 'rime'] },
    dawnkey: { icon: 'dawnkey', name: 'The Dawn key', text: 'The only thing that wakes the Long Dark. Light the fire ring first, and a workbench can make it.', after: ['dawnmetal', 'repair5'], done: s => had('dawnkey')(s) || !!s.beaten.longdark, cost: R.CRAFT.dawnkey.in },
    lamps14: { ...lamps('longdark'), after: ['repair4'] },
    longdark: { ...boss('longdark', 'At the far south, past the last light. Everything you have fought so far, one after another. If you fall, you go on from the part you reached.'), after: ['dawnkey', 'lamps14'] },
    harvest: { icon: 'copper', name: 'Stone and bars', text: `The next repair takes ${R.REPAIRS[4].cost.stone} stone, ${R.REPAIRS[4].cost.copper} copper bars and ${R.REPAIRS[4].cost.iron} iron bars, and the one after it takes even more. Machines can gather them while you explore.`, after: ['repair4'], done: s => s.stage > 4 || ['stone', 'copper', 'iron'].every(i => S.total(s, i) >= R.REPAIRS[4].cost[i]) },
    repair6: { ...repair(5, 'The whole sky you have crossed is bright again.'), after: ['longdark'] } } },
  { name: 'The Greenwild', order: 'mast repair7 greenwild leafgold tool10 sword9 lamps16 greenkeeper', rows: ['mast . repair7 . .', 'lamps16 . greenwild . sword9', '. greenkeeper . leafgold .', '. . . . tool10'], nodes: {
    mast: { icon: 'mast', name: 'Mast rings', text: 'Made at a workbench from the three metals of the far islands.', after: ['repair6'], done: s => had('mast')(s) || s.stage > 6, cost: R.CRAFT.mast.in },
    repair7: { ...repair(6, 'The beacon was only ever half awake.'), after: ['mast'] },
    greenwild: { ...isle('greenwild', 'Far to the east of the Crucible. Thickets come up on bare ground there, and on stone close by. Floors keep them away. Vines make good bridges.'), after: ['repair7'] },
    leafgold: { ...bar('leafgold'), after: ['greenwild'] },
    tool10: { ...pick(10), after: ['leafgold'] }, sword9: { ...sword(9), after: ['leafgold'] },
    lamps16: { ...lamps('greenkeeper'), after: ['greenwild'] },
    greenkeeper: { ...boss('greenkeeper', 'In the grove south of the Greenwild. Cut its four roots, then strike while it is open.'), after: ['greenwild', 'lamps16'] } } },
  ...R.STEPS.map(farPart)];

// A world from before some of this was in the game can be past a repair without having done it. What a finished repair leaves behind counts as done.
// Pickaxes, blades, metals and locks do not: those are still needed, so they stay honest.
const BEHIND = [['gen', 1], ['beacon', 1], ['quarry', 1], ['pit', 1], ['foreman', 1], ['dunes', 2], ['lamps2', 2], ['swallower', 2], ['marsh', 3], ['lamps5', 3], ['tidecap', 3], ['garden', 4], ['court', 4], ['lamps8', 4], ['snuffer', 4], ['topplestone', 4], ['frost', 5], ['ember', 5], ['lamps14', 6], ['longdark', 6]];
for (const [id, n] of BEHIND) { const N = MAIN.map(P => P.nodes[id]).find(Boolean), was = N.done; N.done = s => s.stage >= n || was(s); }

// ---------- the guides. Each thing shows when its recipe does (S.unlocked), so new recipes need no second set of rules.
const known = i => s => !!R.CRAFT[i] && S.unlocked(s, R.CRAFT[i]), exists = i => Object.hasOwn(R.ITEMS, i), note = (icon, name, text, open, after) => ({ icon, name, text, open, after, note: true, done: () => false });
const thing = (i, text, o) => exists(i) && { icon: i, name: item(i), text: text || R.MACHINES[i]?.blurb || (() => S.source(i)), open: known(i), done: had(i), cost: R.CRAFT[i]?.in, ...o };
// A grid from a plain list, five to a row. flow: what shows closes up, so nothing leaves a hole. A line is only drawn to the one right before.
const flow = l => { l = l.filter(([, n]) => n); const ids = l.map(([k]) => k), rows = []; for (let n = 0; n < ids.length; n += 5) rows.push(ids.slice(n, n + 5).join(' ')); return { flow: true, rows, nodes: Object.fromEntries(l) }; };
const grid = (rows, nodes) => ({ rows, nodes: Object.fromEntries(Object.entries(nodes).filter(([, n]) => n)) });
// A machine and everything it can become, one column for each voltage. Past the fifth the row turns the corner and runs back.
const V = R.VOLTS.map(v => v.toLocaleString('en-US')), holds = k => R.POWER.wires[k].max.toLocaleString('en-US'), kitText = (k, v) => `${R.MACHINES[k].v[v].does} Upgrade the machine in its own window, or use an upgrade made at a workbench.`;
function ladder(k, text) {
  if (!exists(k)) return null; const row = Array(10).fill('.'), spot = n => n < 5 ? n : 14 - n, nodes = {}, plugs = R.MACHINES[k].v?.some(q => q.volts), first = R.MACHINES[k].v?.[0], at = v => plugs ? R.MACHINES[k].v[v].volts || 0 : v;
  const mine = (s, v) => !!s.had?.[R.kitOf(k, v - 1)] || Object.values(s.machines).some(m => m.kind === k && (m.v | 0) >= v);
  row[spot(at(0))] = k; nodes[k] = thing(k, [R.MACHINES[k].blurb, first?.does].filter(Boolean).join(' '), { ...(first?.volts ? { tag: V[first.volts] + 'V' } : {}), ...text });
  (R.UPGRADES[k] || []).forEach((U, n) => { const v = n + 1, id = k + v; row[spot(at(v))] = id; nodes[id] = { icon: R.kitOf(k, n), name: U.name, text: kitText(k, v), after: [n ? k + n : k], open: s => S.unlocked(s, U), done: s => mine(s, v), cost: U.cost, ...(plugs ? { tag: V[at(v)] + 'V' } : {}) }; });
  return { rows: [row.slice(0, 5), row.slice(5)].filter((r, n) => !n || r.some(i => i !== '.')).map(r => r.join(' ')), nodes };
}
const stack = (name, l) => { l = l.filter(Boolean); return { name, rows: l.flatMap(q => q.rows), nodes: Object.assign({}, ...l.map(q => q.nodes)) }; };
const elec = s => known('dynamo')(s), anyKit = (...v) => s => Object.keys(R.UPGRADES).some(k => R.UPGRADES[k].some((U, n) => v.includes(R.MACHINES[k].v[n + 1].volts) && S.unlocked(s, U)));
const POWER = [
  { name: 'First power', ...grid(['current dynamo mill toolkit .', 'tap rubber bare plug .', '. cable bronzewire steelwire skywire', '. . . voltwire dawnwire'], {
    current: note('bolt', 'What power does', `Machines that take electricity work faster with it: ${R.HASTE.slice(1).join(', ')} times as fast, by voltage. Without it nearly all of them still work at their old speed. Only silver and the metals for machines, steel and up, cannot be made without it.`, elec),
    dynamo: thing('dynamo', `Burns coal or other fuel and powers what stands within ${Math.floor(R.MACHINES.dynamo.v[0].range)} tiles, no wires needed. One keeps one machine at full speed, so build more as your base grows. It only burns while something works or a battery on its line is filling.`, { after: ['current'], big: true }),
    mill: thing('mill', `${R.MACHINES.mill.blurb} It needs no fuel. Join it to your machines with wire, and plug it in at both ends.`, { big: true }),
    toolkit: thing('toolkit', 'Hold it to see the pipes and wires that run under everything, and to change where they connect.'),
    bare: thing('bare', `Carries power from a windmill, or farther than a dynamo reaches. It has no cover, so it shocks you if you step on it while power runs through it. Cheap, but it only holds ${holds('bare')} volts, and more than that burns it out.`, { after: ['current'] }),
    plug: note('plug', 'Plug things in', 'Lay a wire up to a machine, then plug the machine in. The game offers it when you are close, and the machine\u2019s own window has the switch. A source on the line has to be plugged in too.', known('bare'), ['bare']),
    tap: thing('tap', null), rubber: exists('rubber') && { icon: 'rubber', name: 'Rubber', text: 'Smelt sap in a furnace. It keeps covered cables from leaking.', after: ['tap'], done: had('rubber'), cost: R.RECIPES.rubber?.in },
    cable: thing('cable', `Holds ${holds('cable')} volts, enough for four copper machines. Everything that gives power on the line adds up, and too much burns out the piece a source is plugged into. So upgrade the line first, or make cable 4x or 16x as thick.`, { after: ['rubber', 'bare'] }), ...Object.fromEntries(['bronzewire', 'steelwire', 'skywire', 'dawnwire', 'voltwire'].map((k, i, l) => [k, thing(k, `Hold it and tap a cable: the whole line is upgraded to ${holds(k)} volts, keeps its rubber and stays safe. Laid by itself it is open wire, and shocks you if you step on it while power runs through it. For a new line that is safe, craft ${item(R.POWER.wires[k].whole).toLowerCase()}.`, { after: [l[i - 1] || 'cable'], done: had(k, R.POWER.wires[k].whole) })])) }) },
  { name: 'Fuel for dynamos', ...grid(['compressor seedoil sapbrick burns .'], {
    compressor: thing('compressor', null), seedoil: { icon: 'seedoil', name: 'Seed oil', text: 'Press wheat seeds in a compressor. Flax works too, and a farmhand can keep that coming.', after: ['compressor'], open: known('compressor'), done: had('seedoil'), cost: R.RECIPES.seedoil.in }, sapbrick: { icon: 'sapbrick', name: 'Sap bricks', text: 'Press sap with wood. Each one burns as long as two coal, and your taps do the work.', open: known('compressor'), done: had('sapbrick'), cost: R.RECIPES.sapbrick.in },
    burns: note('coal', 'How long fuels last', Object.entries(R.FUELS).map(([i, n]) => `${item(i)} ${n} seconds`).join(', ') + '. Pipes bring sap bricks, seed oil and coal to a dynamo. If they also feed a foundry that makes steel, they leave ' + R.STEEL_OIL + ' seed oil in the chests for it. Fish oil and ember cores only go in by hand.', elec) }) },
  { name: 'Sun and batteries', ...flow([['sun', thing('sun')], ['battery', thing('battery', 'Fills from anything on its line: coal, wind or sun. It is used last, so machines keep going for a while when the coal runs out or the sun goes down.')], ['bulb', thing('bulb')], ['lightswitch', thing('lightswitch')]]) },
  { name: 'Strong power', ...flow(['tide', 'moon', 'rod480', 'stormjar', 'dawnheart'].map(i => [i, thing(i, i === 'stormjar' ? R.MACHINES.stormjar.v[0].does : null)])) }];
const voltNote = v => note('bolt', `${V[v]} volts`, `What a ${['', 'copper', 'bronze', 'steel', 'skysteel', 'dawnmetal', 'voltsteel'][v]} machine takes to work ${R.HASTE[v]} times as fast.${v === 1 ? '' : ' With less it still works, only slower.'} Four of them fill a plain cable of the same metal.`, v === 1 ? elec : anyKit(v));
const VOLTS = [
  { name: 'How it adds up', ...grid(['rule v1 v2 v3 v4', '. v5 v6 . .'], { rule: note('plug', 'Volts add up', 'Every source on a line adds its volts, and every machine takes some. When there are too few, they share, and all of them slow down. When the sources give more than the cable holds, a piece burns out.', elec), ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(v => ['v' + v, { ...voltNote(v), tag: V[v] + 'V' }])) }) },
  stack('What gives power', [ladder('dynamo'), ladder('mill'), ladder('sun'), ladder('battery')]), stack('What takes it', [ladder('furnace', { open: elec }), ladder('pot'), ladder('kettle', { open: elec }), ladder('compressor'), ladder('motor')])];
const MACHINES = [
  { name: 'Pipes', ...grid(['pipe pipeway pipeset pipejoin pipehammer'], {
    pipe: thing('pipe', 'Lay pipes from a chest to the machines beside it. Goods flow into the chest, and furnaces, foundries and dynamos take what they need.'),
    pipeway: note('pipe', 'In and out', 'Always think from the pipe\u2019s side. \u201cInto the pipe\u201d: the machine or chest at that end puts its goods in the pipe. \u201cOut of the pipe\u201d: the pipe puts goods in the machine or chest at that end. So where goods start is Into, and where they should arrive is Out of.', known('pipe'), ['pipe']),
    pipeset: note('toolkit', 'Set a pipe end', 'Hold the toolkit and tap the piece of pipe that touches the machine or chest. The window shows that piece with its neighbors around it. Tap a neighbor to change its end: Joined, Into the pipe, Out of the pipe, Closed.', known('toolkit'), ['pipeway']),
    pipehammer: { ...note('hammer', 'Stone hammer to chest', 'Lay pipe from the hammer to a storage chest. At the hammer, set its end to Into the pipe. At the chest, set its end to Out of the pipe. The stone goes in at the hammer and comes out in the chest.', s => known('hammer')(s) && known('toolkit')(s), ['pipejoin']), path: [['hammer', 'Into the pipe'], ['pipe', 'Out of the pipe'], ['crate']] },
    pipejoin: note('crate', 'Joined and Closed', `New pipes are Joined: goods go where they are needed, so a hammer fills a chest by itself. Set the ends to be sure of the way, or to send one chest on to another. Closed stops everything. Every line needs a storage chest, and furnaces rest at ${R.PIPE_KEEP} of what they make.`, known('toolkit'), ['pipeset']) }) },
  { name: 'Moving things', ...grid(['dolly trashcan . . .'], { trashcan: thing('trashcan', 'Open it and tap what you want to be rid of. Lay a pipe to it from a chest or a machine, pick things in its window, and those are thrown away by themselves.'), dolly: thing('dolly', 'Hold it and tap a storage chest, and the chest rides along with everything in it. Tap a free tile to set it down.') }) },
  { name: 'Chests that reach', ...flow(R.REACHES.slice(1).map((T, n) => { const v = R.vineOf(T); return ['reach' + (n + 1), { icon: v, name: T.reach >= R.ANY ? 'Reach anywhere' : `Reach ${T.reach} tiles`, open: s => !!s.found[T.at || 'quarry'], done: s => Object.values(s.machines).some(m => m.reach > n), cost: T.cost,
    text: n ? `${S.source(v)}` : 'Tall grass hides clingvine now and then. Grow it, then open a storage chest and feed it. Workbenches and furnaces near it can use what is inside when you make or load something. Pipes are still what keeps a furnace fed while you are away.' }]; })) },
  stack('Gathering for you', [ladder('kite'), ladder('picker'), ladder('jar')]),
  stack('Working for you', Object.keys(AUTOS).map(k => R.CRAFT[k] ? ladder(k) : ladder(k, { text: () => S.source(k), open: s => S.unlocked(s, R.UPGRADES.farmhand?.[2] || { needs: '-' }) })))];
const TRAVEL = [
  { name: 'By rail', ...grid(['rail erail motor motor1 motor2', '. . motor5 motor4 motor3'], { ...ladder('motor').nodes, rail: thing('rail', 'Lay a line and walk onto it to ride. Walking off the end with rails in hand carries it on.'), erail: thing('erail', 'Faster than plain rail while a motor drives it.', { after: ['rail'] }), motor: { ...ladder('motor').nodes.motor, after: ['erail'] } }) },
  { name: 'Island to island', ...grid(['post dock homespark gate .'], { post: thing('post'), dock: thing('dock'), gate: thing('gate'), homespark: thing('homespark', 'Tap it and hold still for a second, and you are Home. It works from anywhere but the middle of a boss fight, and never runs out.') }) }];
const LAMPS = [
  { name: 'Lamps', ...grid(['how . . . .'], { how: note('lamp', 'Why light lamps', s => { const k = Object.keys(R.LAMPS).find(k => !s.beaten[k]); return `${KIND[0]} helped, shrine finished and mine cleared lights a lamp by the beacon. You have ${S.lamps(s)}.${k && s.stage >= S.dueAt(k) ? ` The next boss wakes for ${R.LAMPS[k]}.` : ''}`; }, found('quarry')) }) },
  { name: KIND[1], ...flow(Object.entries(R.PEOPLE).map(([k, P]) => [k, { icon: k, name: P.name, text: s => S.helped(s, k) ? thanked(s, k) : `${P.name}, ${KIND[2](P)}, is on ${the(R.ISLANDS[P.isle].name)} and ${KIND[3]}. ${s.people[k] ? `${Math.min(s.people[k].step, P.asks.length)} of ${P.asks.length} done. Now: ${taskOf(s, k).text}. ${taskOf(s, k).where}` : KIND[4]} Reward: ${prize(k)}.`, open: found(P.isle), done: s => S.helped(s, k) }])) },
  { name: 'Shrines', ...flow(Object.entries(R.SHRINES).map(([k, H]) => ['shrine_' + k, { icon: 'shrine_' + k, name: H.name, text: s => S.blessed(s, k) ? H.gift : `A puzzle in ${R.ROOMS} rooms on ${the(R.ISLANDS[k].name)}. ${s.shrines[k] | 0} of ${R.ROOMS} done.`, open: found(k), done: s => S.blessed(s, k) }])) },
  { name: 'Mines', ...flow(Object.entries(R.MINES).map(([k, D]) => ['mine_' + k, { icon: D.mark, name: D.name, text: s => `Three floors down from ${the(R.ISLANDS[D.isle].name)}. ${S.mineOf(s, k).done} of ${R.FLOORS} cleared. The bottom one holds a mark, which opens a new power for your pickaxe and one for your blade.`, open: s => s.found[D.isle] && (D.opens.tool ? s.tool >= D.opens.tool : D.opens.blade ? s.sword >= D.opens.blade : !S.sealed(s, D.opens.lock)), done: s => S.mineOf(s, k).done >= R.FLOORS }])) }];
const FIGHT = [
  { name: 'The basics', ...grid(['dodge worn . . .'], { dodge: note('sword1', 'Step aside', 'Creatures shake before they lunge. Step aside, then hit back. Stand still beside one and Wick swings by himself.', s => !!(s.found.pit || s.found.dusk)), worn: note('hammer', 'Worn tools', `A worn-out pickaxe or blade still works, at a third of its speed. Mend it in your bag with one of what it is made of.`, found('pit')) }) },
  { name: 'From afar, and up close', ...flow([1, 2, 3, 4].map(n => ['sling' + n, thing('sling' + n, R.SLINGS[n]?.blurb + ' Each throw takes a stone.')]).concat([['buckler', thing('buckler', R.OUTFIT.shield.does)]])) },
  { name: 'Armor', ...flow([['coat', thing('coat', R.OUTFIT.coat.does)], ...Object.entries(R.SETS).map(([k, Z]) => ['set_' + k, armor(k, Z)])]) },
  { name: 'Fights again', ...flow(Object.entries(R.REMATCH).map(([k, Q]) => ['again_' + k, { icon: k, name: `${R.FOES[k].name}, again`, text: s => (s.again?.[k] ? `Its keepsake is yours. ${R.KEEPSAKES[Q.keep].does}` : 'A stone stands where it fell. Leave an offering there and it comes back. Beat it again and it leaves a keepsake.'), open: s => s.beaten[k] && (!Q.won || s.stage >= R.WON), done: s => s.again?.[k] > 0, cost: Q.cost }])) }];
const METAL = R.CRATES.map(m => ({ name: bar(m).name, ...flow([['bar_' + m, { ...bar(m), big: true, open: found((R.METALS[m] || R.RECIPES[m]).needs || 'quarry') }], ...gearOf(m)]) }));
const cropOpen = C => s => !C.mine || S.mineOf(s, C.mine).done >= 1;
const FOOD = [
  { name: 'Growing', ...flow([['hoe', thing('hoe', 'Tap grass with it to make a garden bed, then tap the bed to sow. Tall grass gives wheat seeds.')], ['can', { ...thing('can1', 'Hold it and tap a growing crop. Watered crops grow twice as fast. Fill it at a lake or your spring. Cans of better metal water more beds, for longer, and hold more.'), name: 'Watering can', done: had(...R.CAN_IDS) }], ['wheat', { icon: 'wheat', name: 'Wheat', text: 'Sow it, wait, tap it when it is ripe. Bread and animals both use it.', after: ['hoe'], done: had('wheat') }],
    ...Object.entries(R.CROPS).filter(([k, C]) => k !== 'wheat' && exists(k)).map(([k, C]) => [k, { icon: k, name: item(k), text: () => S.source(k), open: C.mine ? cropOpen(C) : had(k, C.seed || k), done: had(k) }]), ['trough', thing('trough')]]) },
  { name: 'Fishing', ...flow([['rod', thing('rod', 'Tap the clouds or a lake to cast. When the float dips, tap again. Every place has fish of its own.')], ...[1, 2, 3].map(n => ['rod' + n, thing('rod' + n, R.RODS[n]?.does)]), ['net', thing('net', 'Crabs walk the shores of lakes. Tap one to scoop it up.')], ['gulp', { icon: 'gulp', name: 'Gulp, the pelican', text: s => `It asks for one kind of fish a day and pays with useful things. ${gulpTask(s)}`, open: s => s.found.meadow && had('rod')(s), done: s => (s.gulp?.done | 0) > 0 }], ['bridge', thing('bridge', 'Lay it over a lake or a pool to walk across. The water stays under it, and you can still fish there.')], ['bucket', thing('bucket', 'Hold it and tap water. A lake or a pool loses the tile you took, and pouring it back returns it. Your spring never runs dry and fills every bucket you carry. It also picks up lava, so you can move your generator.')], ['waterbucket', { icon: 'waterbucket', name: 'Your own pool', text: `Pour water on open ground. ${R.POOL.size} tiles that touch make a pool with fish in it, and which fish depends on the island. Beds close by count as watered.`, after: ['bucket'], done: s => Object.keys(s.pools || {}).length >= R.POOL.size }], ['wellspring', thing('wellspring', 'Water magic shows you how. Put it anywhere and fill as many buckets and cans as you like. It takes two buckets of water to start, and you get the empty buckets back.')], ['prize', { icon: 'prize', name: 'Prize fish', text: 'The rarest ones fight. Hold to reel while it rests, and let go while it pulls.', after: ['rod'], done: had('prize') }]]) },
  { name: 'Cooking', ...flow([['bread', thing('bread', `Heals ${R.FOOD.bread.heal} hearts, and Wick swings faster for a while.`)], ['cooked', { icon: 'cooked', name: 'Cooked fish', text: `Cook a fish in a furnace. It heals ${R.FOOD.cooked.heal} hearts.`, open: had('fish', 'cooked'), done: had('cooked'), cost: R.RECIPES.cooked.in }], ['kettle', thing('kettle', 'Any two ingredients make a meal that does both things. You see what it does before you cook. A batch takes a little while.')], ['cake', thing('cake')], ['nest', thing('nest', `Gather ${R.NEST.gifts} gifts of one kind from your animals and a sleeping bundle comes along. It wakes in a nest beside a furnace or a lamp.`)],
    ...Object.keys(R.DISHES).filter(k => !R.FEASTS[k]).map(k => [k, { icon: k, name: R.RECIPES[k].name, text: () => S.source(k), open: s => S.unlocked(s, R.RECIPES[k]), done: had(k), cost: R.RECIPES[k].in }])]) },
  { name: 'Feasts', ...flow(Object.entries(R.FEASTS).map(([k, F]) => [k, { icon: k, name: F.name, text: s => S.unlocked(s, R.RECIPES[k]) ? `${S.source(k)} Good to have before ${F.next}.` : R.feastHint(k), open: s => !!s.had?.rod && !!s.found[F.region], done: had(k), cost: R.RECIPES[k].in }])) },
  { name: 'Give and take', ...flow([['compost', thing('compost', 'Fish scraps feed the garden. Tap a growing crop with it: it grows twice as fast and gives one more.')], ['bait', thing('bait', 'Crops feed the fish. With bait in your bag, fish bite sooner and prizes come more often. One is used for each bite.')], ['scale', thing('scale', 'Clean fish for their scales. The scraps make fertilizer.')], ['glow', { icon: 'glow', name: 'Glow drops', text: 'Fish that only bite after dark leave some behind.', open: had('fish', 'rod'), done: had('glow') }], ['glowlamp', thing('glowlamp', 'Keeps the dark 4 tiles away, and needs no metal.')], ['cloth', thing('cloth', 'Four flax make a sailcloth, beside what the wreck gives.')]]) }];
const magical = s => known('glass1')(s) || !!s.magic?.glass || Object.keys(R.ELEMENTS).some(el => s.magic?.awake?.[el]);
const wildFlame = ([k, E]) => ['el_' + k, { icon: 'el_' + k, name: `${E.name} magic`, text: s => { if (s.magic?.awake?.[k]) return `${R.SPELLS[R.ROOT[k]].name}: ${R.SPELLS[R.ROOT[k]].does} The Magic tree has more.`; const n = M.questAt(s, k); if (E.last && M.lacks(s)) return 'It waits by the beacon for the other seven flames.';
  return `${s.magic?.glass ? '' : 'Make a lantern glass first, or it slips away. '}${E.quest.how}${E.late ? '' : k === 'fire' ? ` It hops away each time, and the ${E.quest.n}th touch wins it: ${n} so far.` : ` ${n} of ${E.quest.n} so far.`}`; }, open: s => magical(s) && !M.hidden(s, k) && (E.last || s.found[E.isle]), done: s => !!s.magic?.awake?.[k], big: true }];
const lanternGlass = (G, n) => G && ['glass' + n, thing('glass' + n, `${n > 1 ? '' : 'Made at a workbench. Wild flames slip through your fingers without it. '}Holds ${G.mana} mana, and spells hit harder with a better glass. ${G.share ? 'From here on they also grow with your best blade. ' : ''}It goes straight into the lantern.`, { after: n > 1 ? ['glass' + (n - 1)] : ['tin', 'pane'], done: s => s.magic?.glass >= n })];
const FLAMES = Object.entries(R.ELEMENTS).filter(([, E]) => R.ISLANDS[E.isle]).map(wildFlame), GLASS = R.GLASSES.map(lanternGlass).filter(Boolean), needsGlass = N => ({ ...N, open: magical, done: s => N.done(s) || s.magic?.glass > 0 });
const MAGIC = [
  { name: 'Your first spell', ...grid(['tin . glass1 . el_fire', 'pane . . . .'], { tin: needsGlass(bar('tin', `The lantern glass takes ${R.CRAFT.glass1.in.tin}.`)), pane: needsGlass({ icon: 'glass', name: 'Glass', text: () => `${S.source('glass')} The lantern glass takes ${R.CRAFT.glass1.in.glass}.`, done: had('glass'), cost: R.RECIPES.glass?.in }), glass1: GLASS[0][1], el_fire: { ...FLAMES.find(([k]) => k === 'el_fire')[1], after: ['glass1'] } }) },
  { name: 'More wild flames', ...flow(FLAMES.filter(([k]) => k !== 'el_fire')) },
  { name: 'Better glass', ...flow(GLASS.slice(1)) },
  { name: 'Using it', ...grid(['cast points . . .'], { cast: note('mana', 'Casting', `Tap Cast to use a spell, and hold it to change which one. One mana comes back every ${R.MAGIC.every} seconds.`, s => Object.values(s.magic?.awake || {}).some(Boolean)), points: note('star', 'Mastery points', 'Each element has its own list of things that earn points. Spend them in its tree, and take them back for free whenever you like.', s => Object.values(s.magic?.awake || {}).some(Boolean)) }) }];
// Skills as they are in rules.js: five levels with a gift each, or 25 with a big one at BIG. A new skill joins by itself.
const perks = K => K.big ? K.big.map((g, n) => [R.BIG[n], g]) : K.gets.map((g, n) => [n + 1, g]);
const SKILLS = Object.entries(R.SKILLS).map(([k, K]) => ({ name: (s, p) => `${K.name}${S.levelOf(p, k) ? ' ' + S.levelOf(p, k) : ''}`, ...flow(perks(K).map(([l, [name, does]], n) => [k + l, { icon: k, name, tag: String(l), text: (s, p) => `${does}${S.levelOf(p, k) >= l ? '' : ` Comes at ${K.name} ${l}.${n ? '' : ' ' + K.how}`}`, after: n ? [k + perks(K)[n - 1][0]] : [], open: (s, p) => Object.values(p.skills || {}).some(Boolean), done: (s, p) => S.levelOf(p, k) >= l }])) }));
const WILD = R.FINDS ? [{ name: 'Growing wild', ...grid(['finds night earth rare jar', 'eat craft wildseed . .'], {
  eat: note('herb', 'Eating them', 'Berries mend a heart, herbs mend two, and mushrooms fill you up. A rare find mends every heart and fills your mana.', found('beacon')), craft: note('bait', 'Making things', 'Berries make bait, and mushrooms make fertilizer. Once you know the Dunes, herbs twist into thread and a rare find gives glow drops.', found('beacon')),
  finds: note('berries', 'Wild finds', 'Berries, mushrooms and herbs grow on most islands. New ones come up every morning and afternoon, and the old ones go. Tap one to pick it.', found('beacon')), night: note('shroom', 'After dark', 'One kind on every island only shows once it is dark.', s => s.nights > 0), earth: note('hoe', 'Loose earth', 'Dig it with a hoe. It holds a few things you have met before, and now and then a rare find.', had('hoe')),
  rare: { icon: 'rarefind', name: 'A rare find', text: 'One grows on each island every few days.', open: found('beacon'), done: had('rarefind') }, jar: thing('specimen'), wildseed: thing('wildseed', 'Sow it in a garden bed. You get one of each.') }) }] : [];

export const TABS = {
  main:     { name: 'The beacon',  icon: 'flame',     main: true, parts: MAIN, about: 'The way to the end, step by step.' },
  metals:   { name: 'Metals',      icon: 'copper',    parts: METAL, about: 'How to get every metal, and what to make of it.' },
  lamps:    { name: 'Lamps',       icon: 'lamp',      parts: LAMPS, about: 'Who and what lights the lamps that bosses wake for.' },
  fight:    { name: 'Fighting',    icon: 'sword1',    parts: FIGHT, about: 'Weapons, armor and staying lit.' },
  food:     { name: 'Food',        icon: 'wheat',     parts: FOOD, open: s => s.tool > 0, about: 'Growing, fishing and cooking.' },
  skills:   { name: 'Skills',      icon: 'star',      parts: SKILLS, about: 'What you get better at by doing.' },
  wild:     { name: 'Foraging',    icon: 'berries',   parts: WILD, about: 'What grows by itself.' },
  travel:   { name: 'Travel',      icon: 'rail',      parts: TRAVEL, about: 'Faster ways around.' },
  power:    { name: 'Electricity', icon: 'dynamo',    parts: POWER, about: 'Where power comes from and how it gets around.' },
  volts:    { name: 'Voltage',     icon: 'bolt',      parts: VOLTS, open: elec, about: 'Sources add volts, machines take them, and cables hold only so many.' },
  machines: { name: 'Machines',    icon: 'gear',      parts: MACHINES, about: 'They work for you. The beacon never asks for one.' },
  magic:    { name: 'Magic',       icon: 'el_fire',   parts: MAGIC, open: magical, locked: 'Beat the Foreman and reach the Dunes.', about: 'Wild flames to win. The beacon never asks for them.' },
};
for (const t of Object.values(TABS)) for (const P of t.parts) { P.at = {}; P.rows.forEach((r, y) => r.split(' ').forEach((id, x) => { if (id !== '.' && P.nodes[id]) P.at[id] = [x, y]; })); }

const say = (t, s, p) => typeof t === 'function' ? t(s, p) : t;
// Is this a tab that shows but is still locked? Then it holds one step, which says what opens it.
export const shut = (s, p, k) => !!TABS[k].locked && !TABS[k].open(s, p);
// What a tab shows right now: parts with their nodes and the lines between them, with empty rows closed up.
// state is 'done', 'open' or 'note'. A step that something later has already passed shows too, so there are never holes in the way back.
export function look(s, p, tab) {
  if (shut(s, p, tab)) { const T = TABS[tab], n = { id: 'locked', icon: T.icon, name: T.name, text: T.locked, big: true, side: false, state: 'locked', x: 2, y: 0 }; return { parts: [{ name: 'Locked', rows: 1, nodes: [n], lines: [] }], nodes: [n], done: 0, open: 0 }; }
  const T = TABS[tab], all = Object.assign({}, ...T.parts.map(P => P.nodes)), done = {}, seen = {}, later = {}; for (const id in all) done[id] = !!all[id].done(s, p);
  for (const id in all) for (const a of all[id].after || []) (later[a] ||= []).push(id); const gone = {}, passed = id => gone[id] ??= (later[id] || []).some(k => done[k] || passed(k));
  for (const id in all) { const N = all[id]; seen[id] = done[id] || (T.main && passed(id)) || ((N.after || []).every(a => !all[a] || done[a] || (all[a].note && all[a].open(s, p))) && (!N.open || !!N.open(s, p))); }
  const parts = []; for (const P of T.parts) { const ids = Object.keys(P.at).filter(id => seen[id]); if (!ids.length) continue; const at = P.flow ? Object.fromEntries(ids.map((id, n) => [id, [n % 5, n / 5 | 0]])) : P.at, ys = [...new Set(ids.map(id => at[id][1]))].sort((a, b) => a - b);
    parts.push({ name: say(P.name, s, p), rows: ys.length, nodes: ids.map(id => { const N = all[id]; return { id, icon: N.icon, name: N.name, text: say(N.text, s, p), cost: N.cost, ways: N.ways, path: N.path, tag: N.tag, big: !!N.big, side: typeof N.side === 'function' ? N.side(s) : !!N.side, state: N.note ? 'note' : done[id] ? 'done' : 'open', x: at[id][0], y: ys.indexOf(at[id][1]) }; }), lines: ids.flatMap(id => (all[id].after || []).filter(a => at[a] && seen[a] && (!P.flow || (at[a][1] === at[id][1] && at[a][0] === at[id][0] - 1))).map(a => ({ from: a, to: id, done: done[id] && (done[a] || !!all[a].note) }))) }); }
  const nodes = parts.flatMap(q => q.nodes), real = nodes.filter(n => n.state !== 'note'); return { parts, nodes, done: real.filter(n => n.state === 'done').length, open: real.length - real.filter(n => n.state === 'done').length };
}
// Which tabs there are. The main one always, one with a `locked` line too; any other guide once it has something to say.
export const tabsOf = (s, p) => Object.keys(TABS).filter(k => k === 'main' || TABS[k].locked || ((!TABS[k].open || TABS[k].open(s, p)) && look(s, p, k).parts.length));
// Where the player is on the main line: the first unfinished step, in the same order as S.goal asks for them. A part whose rows don't read in that order says it in `order`.
const RANK = Object.fromEntries(MAIN.flatMap(P => P.order ? P.order.split(' ') : Object.keys(P.at)).map((id, n) => [id, n]));
export const nowAt = v => (v.nodes.filter(n => n.state === 'open' && !n.side).sort((a, b) => RANK[a.id] - RANK[b.id])[0] || v.nodes.at(-1))?.id;
