// The questbook: what is in it, what shows, and what is ticked. No screen in here; that is questui.js.
// Nothing is saved for it. Every tick is read from the world as it stands, so older worlds open with their finished steps ticked.
// A tab is { name, icon, parts, open(s, p) }, a part is { name, rows, nodes }. rows place the nodes on a grid five wide, '.' is an empty spot.
// A node: icon, name, text, done(s, p), after = [ids], open(s, p) = more it needs before it shows, cost, ways = [[name, cost]] when one of several will do, path = [[icon, words on the arrow after it]] for a little picture of where things go, big, tag = a word on its corner, note = something to read, never ticked.
// It shows once it is done, or once everything before it is done and open() agrees. A tab or a part with nothing to show stays away.
import { task as gulpTask } from './gulp.js';
import { taskOf, thanked, prize } from './skyhelp.js';
import * as R from './rules.js'; import * as S from './sim.js'; import * as M from './magic.js'; import { AUTOS } from './autos.js';
import { CAPS } from './vaultart.js';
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
  const melt = !M ? (C.pot ? `Needs a ${POT(C.pot)}${R.UPGRADES.pot[C.pot] ? ' or better' : ''} with power.` : 'Any foundry will do.') : C.hot ? `Then smelt ${C.in[M.ore]} in an electric furnace with power.` : `Then smelt ${C.in[M.ore]} with ${C.in.coal} coal in any furnace.`;
  return [S.source(M ? M.ore : m), first, melt].filter(Boolean).join(' '); };
const bar = (m, more) => ({ icon: m, name: R.METALS[m]?.name || item(m).replace(' bar', ''), text: s => how(m)(s) + (more ? ' ' + more : ''), done: had(m), cost: R.RECIPES[m].in });
const armor = (k, Z) => ({ icon: k + 'coat', name: `${Z.name} set`, text: `A cap and a coat. Together, ${Z.power}: ${Z.does}`, open: s => S.unlocked(s, R.CRAFT[k + 'cap']), done: s => had(k + 'cap')(s) && had(k + 'coat')(s), cost: Object.fromEntries([k + 'cap', k + 'coat'].flatMap(i => Object.entries(R.CRAFT[i].in)).reduce((m, [i, n]) => m.set(i, (m.get(i) || 0) + n), new Map())) });
// What counts as gear of a metal: things you hold, wear, carry with you, lay as wire or store things in. The best metal in a recipe is the one it belongs to.
const GEAR = /^(sling\d+|buckler|coat|can\d+|rod[1-9]|pack\d+|glass\d+|bucket|bare|cable|\w+wire|\w+crate)$/, best = d => R.CRATES.filter(m => d.in[m]).at(-1);
const inHand = k => /^pack/.test(k) ? s => s.pack >= +k.slice(4) : /^glass/.test(k) ? s => s.magic?.glass >= +k.slice(5) : had(k);
const gearOf = m => [...R.TOOLS.map((T, n) => T.fix === m && ['tool' + n, { ...pick(n), open: s => s.found[T.needs] }]), ...R.SWORDS.map((T, n) => T.fix === m && ['sword' + n, { ...sword(n), open: s => s.found[T.needs] }]),
  R.SETS[m] && ['set_' + m, (Z => ({ ...Z, text: `${Z.text} Made at a workbench. ${from(Z.cost)}` }))(armor(m, R.SETS[m]))],
  ...Object.entries(R.CRAFT).filter(([k, d]) => GEAR.test(k) && best(d) === m).map(([k, d]) => [k, { icon: k, name: item(k), text: () => [S.source(k), /at a workbench/i.test(S.source(k)) ? '' : 'Made at a workbench.', from(d.in)].filter(Boolean).join(' '), open: s => S.unlocked(s, d), done: inHand(k), cost: d.in }])].filter(Boolean);
const lamps = k => ({ icon: 'lamp', name: `${R.LAMPS[k]} lamps lit`, text: s => `${R.FOES[k].name} wakes for ${R.LAMPS[k]} lamps, and you have lit ${S.lamps(s)}. See the Lamps tab.`, done: s => S.lamps(s) >= R.LAMPS[k] || !!s.beaten[k] });
// What a boss takes, and which bosses a blade is for. A blade only names a boss once it is the next one or the one after, so nothing far off is given away.
const takes = k => s => s.beaten[k] ? `It took ${R.bladeFor(k)}. ` : s.sword < R.FOES[k].blade ? `Make ${R.bladeFor(k)} first. ` : R.SWORDS[R.FOES[k].blade].side ? `Your ${low(R.SWORDS[s.sword].name)} is good enough. ` : `Bring ${R.bladeFor(k)} or better. `;
const soon = (s, k) => !!s.beaten[k] || (R.nextFor(k) ? R.REPAIRS.indexOf(R.nextFor(k)) <= s.stage + 1 : s.stage >= R.REPAIRS.length);
const bladeFor = n => s => { const l = Object.keys(R.BOSSES).filter(k => R.askBlade(R.FOES[k].blade) === n && soon(s, k)).map(k => the(R.FOES[k].name)); return l.length ? ` You need it for ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0]}.` : ''; };
const boss = (k, text) => ({ icon: k, name: R.FOES[k].name, text: s => takes(k)(s) + (t => t + (R.nextFor(k) && !s.beaten[k] && !t.includes(low(item(R.BOSSES[k].piece))) ? ` It holds the ${low(item(R.BOSSES[k].piece))}, for the beacon.` : ''))(typeof text === 'function' ? text(s) : text) + (!s.beaten[k] && known('glass1')(s) && (R.WEAK[k] || R.BOSSES[k]?.parts) ? R.WEAK[k] ? ` Weak to ${R.ELEMENTS[R.WEAK[k]].name}.` : ' Its weakness changes with its shape.' : '') + (R.BOSSES[k] ? (s.beaten[k] ? (R.FREED[k] ? ` ${R.FREED[k].says[0].toUpperCase()}${R.FREED[k].says.slice(1)} now.` : '') : ` First win: a heart${R.FREED[k] ? ` and faster ${R.FREED[k].what}` : ''}.`) : ''), done: beat(k), big: true });
const pick = (n, text) => ({ icon: 'tool' + n, name: R.TOOLS[n].name, text: () => `${R.TOOLS[n].blurb} Made at a workbench. ${text || from(R.TOOLS[n].cost)}`.trim(), done: tool(n), cost: R.TOOLS[n].cost }), sword = (n, text) => ({ icon: 'sword' + n, name: R.SWORDS[n].name, text: s => `${R.SWORDS[n].blurb} Made at a workbench. ${text || from(R.SWORDS[n].cost)}`.trim() + bladeFor(n)(s), done: R.SWORDS[n].side ? had('sword' + n) : blade(n), side: !!R.SWORDS[n].side, cost: R.SWORDS[n].cost });
const repair = (n, text) => ({ icon: R.REPAIRS[n].el ? 'el_' + R.REPAIRS[n].el : 'farlight', name: R.REPAIRS[n].name, text: R.REPAIRS[n].el ? `${R.REPAIRS[n].blurb} ${text} Light ${n + 1} of the beacon\u2019s ${R.GLOWS.length}.` : `${R.REPAIRS[n].blurb} ${text} An upgrade.`, done: stage(n + 1), cost: R.REPAIRS[n].cost, big: true }), isle = (k, text) => ({ icon: 'isle_' + k, name: R.ISLANDS[k].name, text, done: found(k), big: true });

// A world on its way to the Snuffer with a moonsilver blade, from when that came first, sees the storm beside its way and not ahead of it.
const late = s => s.sword === 5 && !s.beaten.snuffer && !(s.inv.nheart > 0);

// ---------- the main line. Only what finishing the game asks for: test/quests.mjs keeps machines that work for you out of it.
const SOURCES = ['dynamo', ...Object.keys(R.MACHINES).filter(k => R.MACHINES[k].source), 'stormjar'];
// The item a boss holds for repair n + 1. It shows as soon as the repair before is done, beside the steps that lead there.
const prized = (i, n) => { const k = R.holderOf(i), B = R.FOES[k]; return { icon: i, name: item(i), text: () => `${n ? 'The next repair' : 'The first repair'} needs it, and ${the(B.name)} holds it. Bring ${R.bladeFor(k)}${R.LAMPS[k] ? ` and ${R.LAMPS[k]} lamps lit` : ''}${R.BOSSES[k].key ? `, and ${the('The ' + item(R.BOSSES[k].key))} to wake it` : ''}.`, side: true, big: true, open: stage(n), done: s => had(i)(s) || s.stage > n }; };
// Each place past the Greenwild: the part for the light, the light, the crossing, the metal, the gear and the boss.
function farPart(Q, n) { const B = Q.book, up = 'repair' + Q.stage, L = 'lamps' + R.LAMPS[Q.boss], prev = R.STEPS[n - 1]?.early ? 'repair6' : R.STEPS[n - 1]?.boss, K = R.LOCKS[Q.lock];
  return { name: Q.name, order: [Q.part, up, Q.node || Q.isle, Q.metal, 'tool' + Q.tool, 'sword' + Q.sword, L, Q.boss, ...(Q.final ? ['seventh'] : [])].join(' '), rows: [`${Q.part} . ${up} . .`, `${L} . ${Q.node || Q.isle} . sword${Q.sword}`, `. ${Q.boss} . ${Q.metal} .`, `${Q.final ? '. seventh . .' : '. . . .'} tool${Q.tool}`], nodes: {
    ...(Q.final ? { seventh: { icon: 'el_dark', name: 'The seventh light', text: 'It comes on when the Dark Sun is beaten.', after: [Q.boss], done: beat(Q.boss), big: true } } : {}),
    [Q.part]: { icon: Q.part, name: R.ITEMS[Q.part].name, text: B.part, after: [prev], done: s => had(Q.part)(s) || s.stage >= Q.stage, cost: R.CRAFT[Q.part].in }, [up]: { ...repair(Q.stage - 1, B.raise), after: [Q.part] }, [Q.node || Q.isle]: { ...isle(Q.isle, B.isle), after: [up] },
    [Q.metal]: { icon: Q.metal, name: R.METALS[Q.metal].name, text: s => `Beat ${K.n} ${K.what} ${B.metal} ${Math.min(s.locks[Q.lock] || 0, K.n)} of ${K.n} so far.`, after: [Q.node || Q.isle], done: had(Q.metal) },
    ['tool' + Q.tool]: { ...pick(Q.tool, B.drop), after: [Q.metal] }, ['sword' + Q.sword]: { ...sword(Q.sword), after: [Q.metal] }, [L]: { ...lamps(Q.boss), after: [Q.node || Q.isle] }, [Q.boss]: { ...boss(Q.boss, B.boss), after: [Q.node || Q.isle, L] } } }; }
// The one the fire ring has opened already: the same without the part and the light.
function nearPart(Q) { const P = farPart(Q, 9), n = P.nodes, L = 'lamps' + R.LAMPS[Q.boss]; delete n[Q.part]; delete n['repair' + Q.stage]; n[Q.isle].after = ['greenkeeper']; return { ...P, order: [Q.isle, Q.metal, 'tool' + Q.tool, 'sword' + Q.sword, L, Q.boss].join(' '), rows: P.rows.slice(1) }; }
const MAIN = [
  { name: 'Home', rows: ['wood plank bench tool1 chest', 'sapling . beacon tool2 gen'], nodes: {
    wood: { icon: 'wood', name: 'Chop the tree', text: 'Tap the tree until it falls.', done: s => had('wood')(s) || s.tool > 0 },
    sapling: { icon: 'sapling', name: 'Plant a sapling', side: true, text: `Set a sapling on grass. After ${R.AUTO_REPLANT}, chopped trees replant themselves.`, after: ['wood'], done: s => s.planted > 0 },
    plank: { icon: 'plank', name: 'Planks', text: 'Open your bag and turn logs into planks, then planks into sticks.', after: ['wood'], done: s => had('plank')(s) || s.tool > 0 },
    bench: { icon: 'bench', name: 'Workbench', text: 'Make it in your bag and set it down.', after: ['plank'], done: s => had('bench')(s) || s.tool > 0, cost: R.CRAFT.bench.in },
    tool1: { ...pick(1), after: ['bench'] },
    gen: { icon: 'lava', name: 'Stone generator', text: 'At the edge of Home. Lava and water with one tile between them make endless stone.', after: ['tool1'], done: s => had('stone')(s) || s.tool > 1, big: true },
    tool2: { ...pick(2), after: ['gen'] },
    beacon: { icon: 'isle_beacon', name: 'Build to the beacon', text: 'Place stone out over the clouds, north from Home.', after: ['tool2'], done: found('beacon'), big: true } } },
  { name: 'Close to Home', rows: ['. crops . . potion', 'meadow pond . dusk .'], nodes: { // extras: nothing later waits for them
    meadow: { ...isle('meadow', 'About ten stones east of Home. Seeds, ripe wheat and a pond.'), side: true, big: false, after: ['tool2'] },
    potion: { icon: 'potion1', name: 'A weak potion', side: true, text: 'Made by hand from wild berries or herbs. It mends hearts.', after: ['tool2'], done: had('potion1'), cost: R.CRAFT.potion1.in },
    crops: { icon: 'wheat', name: 'First harvest', side: true, text: 'Tap ripe wheat to take it. To grow more, make a bed with a hoe and sow seeds.', after: ['meadow'], done: had('wheat') },
    pond: { icon: 'rod', name: 'Fish the pond', side: true, text: 'Make a rod and tap the water. When the float dips, tap again.', after: ['meadow'], done: s => Object.keys(s.fish || {}).some(k => /^homel/.test(k)), cost: R.CRAFT.rod.in },
    dusk: { ...isle('dusk', 'About ten stones south-west of Home. Two shades leave coal here. You need a copper blade.'), side: true, big: false, after: ['tool2'] } } },
  { name: 'The Quarry', order: 'quarry furnace copper sword1 pit tool3 pack1 seam iron sword2 brute tool4 foreman parts repair1', rows: ['quarry furnace copper sword1 pit', 'brute sword2 iron seam tool3', 'tool4 . parts . pack1', '. foreman . repair1 .'], nodes: {
    quarry: { ...isle('quarry', 'Across the clouds, north of the beacon. Copper and coal are here.'), after: ['beacon'] },
    furnace: { icon: 'furnace', name: 'Furnace', text: 'Turns ore into bars and logs into coal.', after: ['quarry'], done: had('furnace', 'copper'), cost: R.CRAFT.furnace.in },
    copper: { ...bar('copper', 'You will need a lot of it.'), after: ['furnace'] },
    sword1: { ...sword(1, 'The first thing shades can feel.'), after: ['copper'] },
    pit: { icon: 'isle_pit', name: 'The Dark End', text: 'At the dark end of the Quarry. Shades live here.', after: ['sword1'], done: found('pit') },
    tool3: { ...pick(3), after: ['pit'] },
    seam: { icon: 'ironore', name: 'Open the iron seam', text: s => `Beat ${R.LOCKS.ironore.n} shades in the Dark End to reach the iron. ${Math.min(s.locks.ironore || 0, R.LOCKS.ironore.n)} so far.`, after: ['tool3'], done: clear('ironore', 'iron') },
    iron: { ...bar('iron'), after: ['seam'] },
    parts: { icon: 'gear', name: 'Gears and brackets', text: 'Parts for the beacon, made at a workbench.', after: ['tool4'], done: s => had('gear')(s) && had('bracket')(s) || s.stage > 0 },
    pack1: { icon: 'pack1', name: item('pack1'), side: true, text: `Seven more squares for your bag.`, after: ['tool3'], done: inHand('pack1'), cost: R.CRAFT.pack1.in },
    sword2: { ...sword(2, 'You need it before the iron pickaxe, for the brute.'), after: ['iron'] },
    foreman: { ...boss('foreman', `North of the Quarry. Stand behind a boulder and let it charge. It holds the ${low(item('pin'))}.`), after: ['tool4'] },
    brute: { icon: 'brute', name: 'Beat the brute', text: 'In the Dark End. An iron blade breaks its shield. It leaves cores for the iron pickaxe.', after: ['sword2'], done: had('core') },
    tool4: { ...pick(4), after: ['brute'], big: true },
    repair1: { ...repair(0, 'Bring everything to the beacon.'), after: ['foreman', 'parts'] } } },
  { name: 'The Dunes', order: 'eye dunes ready2 lamps2 swallower glass panes dpit tin water repair2', rows: ['panes glass dunes . ready2', '. . dpit eye lamps2', 'water . tin . swallower', '. . repair2 . .'], nodes: {
    eye: { ...prized('eye', 1) },
    dunes: { ...isle('dunes', 'North-west of the Quarry. Sand and cacti.'), after: ['repair1'] },
    dpit: { icon: 'isle_dpit', name: 'The Dune Hollow', text: s => `West of the Dunes. Beat ${R.LOCKS.tinore.n} spitters to reach the tin: ${Math.min(s.locks.tinore || 0, R.LOCKS.tinore.n)} so far.`, after: ['dunes'], done: clear('tinore', 'tin') },
    tin: { ...bar('tin'), after: ['dpit'] },
    water: { icon: 'waterbucket', name: 'A bucket of water', text: 'Make an iron bucket, hold it, and tap your spring or a lake.', after: ['dunes'], done: s => had('waterbucket')(s) || s.stage > 1, cost: R.CRAFT.bucket.in },
    glass: { icon: 'glass', name: 'Glass', text: 'Dig sand and smelt it.', after: ['dunes'], done: had('glass'), cost: R.RECIPES.glass.in },
    panes: { icon: 'pane', name: 'Panes and cords', text: 'Parts for the lens, made at a workbench.', after: ['glass'], done: s => had('pane')(s) && had('cord')(s) || s.stage > 1 },
    ready2: { ...sword(2), after: ['dunes'] },
    lamps2: { ...lamps('swallower'), after: ['ready2'] },
    swallower: { ...boss('swallower', `North of the Dunes. Lead it under a stone slab and hit it while it is stuck. It holds the ${low(item('eye'))}.`), after: ['lamps2'] },
    repair2: { ...repair(1, 'Fit it at the beacon.'), after: ['swallower', 'panes', 'tin', 'water'] } } },
  { name: 'The Marsh', order: 'bell marsh pot bronze tool5 sword3 power hotfurnace silver sword4 shells tool6 lamps5 tidecap rod oil hotpot steel coil wreck sail repair3', rows: ['. . sword3 . bell', 'marsh pot bronze tool5 .', 'power hotfurnace . silver sword4', 'rod . hotpot tool6 shells', 'oil . steel . wreck', 'lamps5 . coil . sail', 'tidecap . repair3 . .'], nodes: {
    bell: { ...prized('bell', 2) },
    marsh: { ...isle('marsh', 'South-east of Home, far to the east of the Reef. Clay and reeds.'), after: ['repair2'] },
    pot: { icon: 'pot', name: 'Foundry', text: 'Melts two metals into a new one.', after: ['marsh'], done: had('pot'), cost: R.CRAFT.pot.in },
    bronze: { ...bar('bronze'), after: ['pot'] },
    tool5: { ...pick(5), after: ['bronze'] },
    silver: { ...bar('silver'), after: ['tool5', 'hotfurnace'] },
    sword3: { ...sword(3), after: ['bronze'] }, sword4: { ...sword(4), after: ['silver'] }, tool6: { ...pick(6), after: ['shells'] },
    shells: { icon: 'isle_flats', name: 'The Shell Flats', text: 'East of the Reef. Hit shellbacks right after they lunge.', after: ['sword4'], done: had('shell') },
    wreck: { icon: 'cloth', name: 'The wreck', text: s => `Beat ${R.LOCKS.wreck.n} shellbacks to reach the wreck\u2019s sailcloth. ${Math.min(s.locks.wreck || 0, R.LOCKS.wreck.n)} so far.`, after: ['shells'], done: had('cloth') },
    sail: { icon: 'sail', name: 'Sails', text: 'Made at a workbench from sailcloth and reeds.', after: ['wreck'], done: s => had('sail')(s) || s.stage > 2, cost: R.CRAFT.sail.in },
    rod: { icon: 'rod', name: 'Go fishing', text: 'Tap the clouds or a lake to cast, and tap again when the float dips.', after: ['repair2'], done: had('fish', 'cooked', 'oil', 'steel'), cost: R.CRAFT.rod.in },
    oil: { icon: 'oil', name: 'Oil for steel', text: 'Press fish or seeds in a compressor. Each steel bar takes one fish oil or two seed oil.', after: ['rod'], open: found('marsh'), done: had('oil', 'seedoil', 'steel'), cost: R.RECIPES.oil.in },
    power: { icon: 'dynamo', name: 'Power: coal or wind', text: `Silver needs electricity. Coal: a dynamo within ${Math.floor(R.MACHINES.dynamo.v[0].range)} tiles of the furnace. Wind: a windmill joined to it by wire. It takes ${(n => n > 1 ? n + ' dynamos' : 'one dynamo')(Math.round(1 / R.POWER.coal))} or ${Math.round(1 / R.POWER.wind[0].n)} windmills (${Math.round(1 / R.POWER.wind.at(-1).n)} far out).`, after: ['repair2'], done: had(...SOURCES, 'silver', 'steel'), ways: [['Coal', R.CRAFT.dynamo.in], ['Wind', R.CRAFT.mill.in]] },
    hotfurnace: { icon: 'kitfurnace1', name: 'An electric furnace', text: 'Turn a furnace into a copper electric furnace, hot enough for silver.', after: ['power'], done: s => had('kitfurnace1', 'silver')(s) || Object.values(s.machines).some(m => m.kind === 'furnace' && m.v > 0), cost: R.UPGRADES.furnace[0].cost },
    hotpot: { icon: 'kitpot1', name: 'A hotter foundry', text: `Upgrade your foundry in its own window. With power it is hot enough for steel.`, after: ['bronze', 'silver'], done: had('kitpot1', 'steel'), cost: R.UPGRADES.pot[0].cost },
    steel: { ...bar('steel'), after: ['hotpot', 'oil'] },
    coil: { icon: 'coil', name: 'Coils', text: 'Made at a workbench from steel and silver.', after: ['steel'], done: s => had('coil')(s) || s.stage > 2, cost: R.CRAFT.coil.in },
    lamps5: { ...lamps('tidecap'), after: ['repair2'] },
    tidecap: { ...boss('tidecap', `On the Shoal, south of the Reef. Dodge the claw, then strike. It holds the ${low(item('bell'))}.`), after: ['lamps5'], open: blade(4) },
    repair3: { ...repair(2, 'Fit it at the beacon.'), after: ['tidecap', 'coil', 'sail'] } } },
  { name: 'The storm and the Night Garden', order: 'singstone nheart skyroad ledge storm tool7 sword6 hotpot2 skysteel topplestone garden court lamps8 snuffer moonsilver sword5 mirrors repair4', rows: ['skyroad ledge sword5 garden nheart', 'tool7 storm sword6 moonsilver court', 'hotpot2 skysteel . singstone lamps8', '. topplestone mirrors . snuffer', '. . repair4 . .'], nodes: {
    skyroad: { icon: 'isle_peaks', name: 'Skysteel for the mirrors', text: s => `The next repair takes ${R.REPAIRS[3].cost.mirror} mirrors of skysteel, made from stormite. Mine it on the Storm Ledge, past the Windy Peaks, far to the south-west, with a silver pickaxe.`, after: ['repair3'], done: found('peaks'), big: true, side: late },
    nheart: { ...prized('nheart', 3) }, singstone: { ...prized('singstone', 3) },
    topplestone: { ...boss('topplestone', `On the Bald Crag, north of the Storm Ledge. It falls on you, then lies in pieces. Hit the one that glows. It holds the ${low(item('singstone'))}.`), after: ['sword6'], early: s => s.sword === 5 && !!s.found.ppit, side: late },

    ledge: { icon: 'isle_ppit', name: 'The Storm Ledge', text: s => `West of the Windy Peaks. Beat ${R.LOCKS.stormore.n} gale moths to reach the stormite: ${Math.min(s.locks.stormore || 0, R.LOCKS.stormore.n)} so far.`, after: ['skyroad'], done: clear('stormore', 'stormite'), big: true, side: late },
    tool7: { ...pick(7), after: ['storm'], side: late }, sword6: { ...sword(6), after: ['storm'], side: s => late(s) || s.sword === 5 && s.stage === 3 },
    storm: { ...bar('stormite'), after: ['ledge'], side: late },
    hotpot2: { icon: 'kitpot2', name: 'Hotter still', text: `Skysteel and moonsilver need a steel foundry. Upgrade yours in its own window.`, after: ['repair3'], side: late, done: had('kitpot2', 'skysteel'), cost: R.UPGRADES.pot[1].cost },
    skysteel: { ...bar('skysteel'), after: ['storm', 'hotpot2'], side: late },
    garden: { ...isle('garden', 'South of the Hollow. Pick nightbuds here. A lamp keeps the shades off.'), after: ['repair3'] },
    moonsilver: { ...bar('moonsilver'), after: ['garden'] },
    sword5: { ...sword(5), after: ['moonsilver'] },
    court: { icon: 'nshade', name: 'Quiet the garden', text: s => `Beat ${R.LOCKS.court.n} night shades and the Lamp Court wakes up. ${Math.min(s.locks.court || 0, R.LOCKS.court.n)} so far.`, after: ['garden'], done: s => !S.sealed(s, 'court') || !!s.beaten.snuffer },
    lamps8: { ...lamps('snuffer'), after: ['court'] },
    snuffer: { ...boss('snuffer', `In the Lamp Court. The more lamps burn, the more your hits count. It holds the ${low(item('nheart'))}.`), after: ['lamps8'] },
    mirrors: { icon: 'mirror', name: 'Night mirrors and petal lamps', text: 'Made at a workbench.', after: ['skysteel', 'moonsilver'], done: s => had('mirror')(s) && had('petallamp')(s) || s.stage > 3 },
    repair4: { ...repair(3, 'Set it in the beacon.'), after: ['snuffer', 'topplestone', 'mirrors'] } } },
  { name: 'The Frost and the Ember', order: 'huntclaw frost rime tool8 sword7 hushfang ember emberite sword8 tool9 harvest mast brazier repair5', rows: ['. rime tool8 . ember', 'frost . sword7 emberite tool9', 'harvest hushfang mast brazier sword8', 'huntclaw . repair5 . .'], nodes: {
    mast: { icon: 'mast', name: 'Mast rings', text: 'Made at a workbench from stormite, rime and emberite.', after: ['emberite', 'rime'], done: s => had('mast')(s) || s.stage > 4, cost: R.CRAFT.mast.in },
    brazier: { icon: 'brazier', name: 'Braziers', text: 'Made at a workbench. Ember cores come from cinders, beside the Crucible.', after: ['emberite'], done: s => had('brazier')(s) || s.stage > 4, cost: R.CRAFT.brazier.in },
    repair5: { ...repair(4, 'Set it around the beacon.'), after: ['hushfang', 'brazier', 'harvest', 'mast'] },
    frost: { ...isle('frost', 'South of the Peaks. A lamp or a furnace keeps the cold off.'), after: ['repair4'] },
    huntclaw: { ...prized('huntclaw', 4) }, hushfang: { ...boss('hushfang', 'On the Still Water, south of the Frost.'), after: ['sword7'] },
    rime: { ...bar('rime'), after: ['frost'] },
    tool8: { ...pick(8), after: ['rime'] },
    ember: { ...isle('ember', 'South-east of the Lamp Court. When the ground glows, step away. A lamp keeps the vents shut.'), after: ['repair4'] },
    emberite: { ...bar('emberite'), after: ['tool8', 'ember'] },
    sword7: { ...sword(7), after: ['rime'] }, sword8: { ...sword(8), after: ['emberite'] }, tool9: { ...pick(9), after: ['emberite'] },
    harvest: { icon: 'copper', name: 'Stone and bars', text: `The next repair takes ${R.REPAIRS[4].cost.stone} stone, ${R.REPAIRS[4].cost.copper} copper bars and ${R.REPAIRS[4].cost.iron} iron bars. Machines can gather them for you.`, after: ['repair4'], done: s => s.stage > 4 || ['stone', 'copper', 'iron'].every(i => S.total(s, i) >= R.REPAIRS[4].cost[i]) } } },
  { name: 'The Greenwild', order: 'greenwild leafgold tool10 sword9 lamps14 greenkeeper', rows: ['lamps14 . greenwild . sword9', '. greenkeeper . leafgold .', '. . . . tool10'], nodes: {
    greenwild: { ...isle('greenwild', 'Far to the east of the Crucible. Floors keep the thickets away.'), after: ['repair5'] },
    leafgold: { ...bar('leafgold'), after: ['greenwild'] },
    tool10: { ...pick(10), after: ['leafgold'] }, sword9: { ...sword(9), after: ['leafgold'] },
    lamps14: { ...lamps('greenkeeper'), after: ['greenwild'] },
    greenkeeper: { ...boss('greenkeeper', 'In the grove south of the Greenwild. Cut its four roots, then strike while it is open.'), after: ['greenwild', 'lamps14'] } } },
  ...R.STEPS.map((Q, n) => Q.early && nearPart(Q)).filter(Boolean),
  { name: 'The last dark', order: 'crucible dawnmetal firstlight dawnkey lamps17 longdark lens repair6', rows: ['crucible . dawnmetal . .', 'lamps17 . dawnkey . lens', '. . longdark . firstlight', '. . repair6 . .'], nodes: {
    firstlight: { ...prized('firstlight', 5) },
    crucible: { icon: 'isle_epit', name: 'Open the Crucible', text: s => `Beat ${R.LOCKS.crucible.n} cinders beside it: ${Math.min(s.locks.crucible || 0, R.LOCKS.crucible.n)} so far. They burst after they fall, so step back.`, after: ['keelback'], done: clear('crucible', 'dawnmetal') },
    dawnmetal: { ...bar('dawnmetal'), after: ['crucible'] },
    dawnkey: { icon: 'dawnkey', name: 'The Dawn key', text: 'Wakes the Long Dark. Made at a workbench.', after: ['dawnmetal', 'keelback'], done: s => had('dawnkey')(s) || !!s.beaten.longdark, cost: R.CRAFT.dawnkey.in },
    lamps17: { ...lamps('longdark'), after: ['keelback'] },
    longdark: { ...boss('longdark', 'At the far south. If you fall, you go on from the part you reached.'), after: ['dawnkey', 'lamps17'] },
    lens: { icon: 'lens', name: 'Living lenses', text: 'Made at a workbench from leafgold and emberite. The dawn light takes four.', after: ['keelback'], done: s => had('lens')(s) || s.stage > 5, cost: R.CRAFT.lens.in },
    repair6: { ...repair(5, 'The whole sky you have crossed is bright again.'), after: ['longdark', 'lens'] } } },
  ...R.STEPS.map((Q, n) => !Q.early && farPart(Q, n)).filter(Boolean)];

// A world from before some of this was in the game can be past a repair without having done it. What a finished repair leaves behind counts as done.
// Pickaxes, blades, metals and locks do not: those are still needed, so they stay honest.
const BEHIND = [['gen', 1], ['beacon', 1], ['quarry', 1], ['pit', 1], ['foreman', 1], ['dunes', 2], ['lamps2', 2], ['swallower', 2], ['marsh', 3], ['lamps5', 3], ['tidecap', 3], ['garden', 4], ['court', 4], ['lamps8', 4], ['snuffer', 4], ['topplestone', 4], ['frost', 5], ['hushfang', 5], ['ember', 5], ['lamps17', 6], ['longdark', 6], ['dawnkey', 6]];
for (const [id, n] of BEHIND) { const N = MAIN.map(P => P.nodes[id]).find(Boolean), was = N.done; N.done = s => s.stage >= n || was(s); }

// ---------- the guides. Each thing shows when its recipe does (S.unlocked), so new recipes need no second set of rules.
const known = i => s => !!R.CRAFT[i] && S.unlocked(s, R.CRAFT[i]), exists = i => Object.hasOwn(R.ITEMS, i), note = (icon, name, text, open, after) => ({ icon, name, text, open, after, note: true, done: () => false });
const thing = (i, text, o) => exists(i) && { icon: i, name: item(i), text: text || R.MACHINES[i]?.blurb || (() => S.source(i)), open: known(i), done: had(i), cost: R.CRAFT[i]?.in, ...o };
// A grid from a plain list, five to a row. flow: what shows closes up, so nothing leaves a hole. A line is only drawn to the one right before.
const flow = l => { l = l.filter(([, n]) => n); const ids = l.map(([k]) => k), rows = []; for (let n = 0; n < ids.length; n += 5) rows.push(ids.slice(n, n + 5).join(' ')); return { flow: true, rows, nodes: Object.fromEntries(l) }; };
const grid = (rows, nodes) => ({ rows, nodes: Object.fromEntries(Object.entries(nodes).filter(([, n]) => n)) });
// A machine and everything it can become, one column for each voltage. Past the fifth the row turns the corner and runs back.
const V = R.VOLTS.map(v => v.toLocaleString('en-US')), holds = k => R.POWER.wires[k].max.toLocaleString('en-US'), kitText = (k, v) => `${R.MACHINES[k].v[v].does} Upgrade it in its own window.`;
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
    current: note('bolt', 'What power does', `Power makes machines ${R.HASTE.slice(1).join(', ')} times as fast, by voltage. Without its full volts a machine stops. Silver, steel and the metals after it can\u2019t be made without it.`, elec),
    dynamo: thing('dynamo', `Burns coal or other fuel to power one machine within ${Math.floor(R.MACHINES.dynamo.v[0].range)} tiles, no wires needed.`, { after: ['current'], big: true }),
    mill: thing('mill', `${R.MACHINES.mill.blurb} Join it to your machines with wire, and plug it in at both ends.`, { big: true }),
    toolkit: thing('toolkit', 'Hold it to see pipes and wires, and to change where they connect.'),
    bare: thing('bare', `Carries power. It has no cover, so it shocks you while it has power. More than ${holds('bare')} volts burns it out.`, { after: ['current'] }),
    plug: note('plug', 'Plug things in', 'Lay a wire up to a machine, then plug it in from its window. Plug the source in too.', known('bare'), ['bare']),
    tap: thing('tap', null), rubber: exists('rubber') && { icon: 'rubber', name: 'Rubber', text: 'Smelt sap in a furnace. It covers cables.', after: ['tap'], done: had('rubber'), cost: R.RECIPES.rubber?.in },
    cable: thing('cable', `Holds ${holds('cable')} volts, enough for four copper machines. Safe to step on. More than that burns it out.`, { after: ['rubber', 'bare'] }), ...Object.fromEntries(['bronzewire', 'steelwire', 'skywire', 'dawnwire', 'voltwire'].map((k, i, l) => [k, thing(k, `Tap a cable with it and the whole line holds ${holds(k)} volts. Laid on its own, it shocks you while it has power. For a new safe line, make ${item(R.POWER.wires[k].whole).toLowerCase()}.`, { after: [l[i - 1] || 'cable'], done: had(k, R.POWER.wires[k].whole) })])) }) },
  { name: 'Fuel for dynamos', ...grid(['compressor seedoil sapbrick burns .'], {
    compressor: thing('compressor', null), seedoil: { icon: 'seedoil', name: 'Seed oil', text: 'Press wheat seeds or flax in a compressor.', after: ['compressor'], open: known('compressor'), done: had('seedoil'), cost: R.RECIPES.seedoil.in }, sapbrick: { icon: 'sapbrick', name: 'Sap bricks', text: 'Press sap with wood. Burns as long as two coal.', open: known('compressor'), done: had('sapbrick'), cost: R.RECIPES.sapbrick.in },
    burns: note('coal', 'How long fuels last', Object.entries(R.FUELS).map(([i, n]) => `${item(i)} ${n} seconds`).join(', ') + '. Pipes bring sap bricks, seed oil and coal to a dynamo, and leave ' + R.STEEL_OIL + ' seed oil for steel.', elec) }) },
  { name: 'Sun and batteries', ...flow([['sun', thing('sun')], ['battery', thing('battery', 'Fills from its line, and keeps machines going when the rest runs out.')], ['bulb', thing('bulb')], ['lightswitch', thing('lightswitch')]]) },
  { name: 'Strong power', ...flow(['tide', 'moon', 'rod480', 'stormjar', 'dawnheart'].map(i => [i, thing(i, i === 'stormjar' ? R.MACHINES.stormjar.v[0].does : null)])) }];
const voltNote = v => note('bolt', `${V[v]} volts`, `What a ${['', 'copper', 'bronze', 'steel', 'skysteel', 'dawnmetal', 'voltsteel'][v]} machine takes to work ${R.HASTE[v]} times as fast.${v === 1 ? '' : ' With less it stops.'} A plain cable of the same metal feeds four.`, v === 1 ? elec : anyKit(v));
const VOLTS = [
  { name: 'How it adds up', ...grid(['rule v1 v2 v3 v4', '. v5 v6 . .'], { rule: note('plug', 'Volts add up', 'Sources add up. Too few volts, and only the machines built first run. More than the cable holds, and a piece burns out.', elec), ...Object.fromEntries([1, 2, 3, 4, 5, 6].map(v => ['v' + v, { ...voltNote(v), tag: V[v] + 'V' }])) }) },
  stack('What gives power', [ladder('dynamo'), ladder('mill'), ladder('sun'), ladder('tide'), ladder('moon'), ladder('rod480'), ladder('battery')]), stack('What takes it', [ladder('furnace', { open: elec }), ladder('pot'), ladder('kettle', { open: elec }), ladder('compressor'), ladder('motor')])];
const MACHINES = [
  { name: 'Pipes', ...grid(['pipe pipeset pipejoin pipehammer pipeoven'], {
    pipe: thing('pipe', 'Lay pipes from a chest to machines. Furnaces, foundries, compressors and electric kettles make whatever it holds the parts for. Dynamos take fuel.'),
    pipeset: note('toolkit', 'Set each side', 'Hold the toolkit and tap a machine or chest with pipes. Tap a side to change it: Joined, Out of, Into, Closed.', known('toolkit'), ['pipe']),
    pipejoin: note('crate', 'Joined and Closed', `Joined lets goods go where they are needed. Closed stops everything. Under Options in a chest you pick what pipes take out of it. Every line needs a storage chest, and furnaces stop once it holds ${R.PIPE_KEEP} of what they make.`, known('toolkit'), ['pipeset']),
    pipehammer: { ...note('hammer', 'Stone hammer to chest', 'Lay pipe from the hammer to a storage chest. Set the pipe to Out of hammer at one end, and Into chest at the other.', s => known('hammer')(s) && known('toolkit')(s), ['pipejoin']), path: [['hammer', 'Out of hammer'], ['pipe', 'Into chest'], ['crate']] },
    pipeoven: { ...note('furnace', 'In one side, out the other', 'Set the ore side to Into furnace, and the bar side to Out of furnace. Foundries work the same way.', known('toolkit'), ['pipehammer']), path: [['crate', 'Into furnace'], ['furnace', 'Out of furnace'], ['crate']] } }) },
  { name: 'Moving things', ...grid(['dolly trashcan . . .'], { trashcan: thing('trashcan', 'Open it and tap what you want to be rid of. Piped to a chest or a machine, it throws away what you pick by itself.'), dolly: thing('dolly', 'Hold it and tap a storage chest to carry it, full. Tap a free tile to set it down.') }) },
  { name: 'Chests that reach', ...flow(R.REACHES.slice(1).map((T, n) => { const v = R.vineOf(T); return ['reach' + (n + 1), { icon: v, name: T.reach >= R.ANY ? 'Reach anywhere' : `Reach ${T.reach} tiles`, open: s => !!s.found[T.at || 'quarry'], done: s => Object.values(s.machines).some(m => m.reach > n), cost: T.cost,
    text: n ? `${S.source(v)}` : 'Tall grass hides clingvine now and then. Feed it to a storage chest, and workbenches near it can use what is inside. Machines still need pipes.' }]; })) },
  stack('Gathering for you', [ladder('kite'), ladder('picker'), ladder('jar')]),
  stack('Working for you', Object.keys(AUTOS).map(k => R.CRAFT[k] ? ladder(k) : ladder(k, { text: () => S.source(k), open: s => S.unlocked(s, R.UPGRADES.farmhand?.[2] || { needs: '-' }) })))];
// The Vault and every part of it, one entry each. Parts that come later (js/vaultart.js) get a row of their own here when they are in the game.
const plan = v => R.UPGRADES.vault[v - 1], cellText = (i, more) => `Goes in a drive. Holds ${R.CELLS[i]} kinds and ${CAPS[i].toLocaleString('en-US')} items. ${more}`;
const betterVault = (v, text, after) => ({ icon: R.kitOf('vault', v - 1), name: plan(v).name, text: `${text} Upgrade it in its own window.`, after: after ? [after] : [], tag: V[R.MACHINES.vault.v[v].volts] + 'V', open: s => S.unlocked(s, plan(v)), done: s => !!s.had?.[R.kitOf('vault', v - 1)] || Object.values(s.machines).some(m => m.kind === 'vault' && (m.v | 0) >= v), cost: plan(v).cost });
const VAULT = !exists('vdrive') ? [] : [
  { name: 'One place for everything', ...grid(['vault vdrive cell1 cell2 cell3'], {
    vault: thing('vault', 'One list of everything in its drives. Take, store and search from one window. It holds nothing by itself.', { tag: V[R.MACHINES.vault.v[0].volts] + 'V' }),
    vdrive: thing('vdrive', 'Holds eight cells. Stand it beside the Vault, or join them with Vault cable.', { after: ['vault'] }),
    cell1: thing('cell1', cellText('cell1', 'Take it out, and its items come along.'), { after: ['vdrive'] }),
    cell2: thing('cell2', cellText('cell2', 'Upgrade a cell in its drive, and it keeps its items.'), { after: ['cell1'] }),
    cell3: thing('cell3', cellText('cell3', 'The biggest there is.'), { after: ['cell2'] }) }) },
  { name: 'Joining things', ...grid(['vcable vface . . .'], {
    vcable: thing('vcable', 'Joins the Vault to drives, terminals and interfaces. It runs on the same tiles as pipes and wires.'),
    vface: thing('vface', 'Sits on Vault cable beside a chest or a machine. Pick what goes in from the Vault, and switch on whether what comes out goes back.', { after: ['vcable'] }) }) },
  { name: 'Making things to order', ...grid(['vault1 vault2 . . .', 'vterm . vpocket . .'], {
    vault1: betterVault(1, 'Makes things to order, one at a time.', ''),
    vterm: thing('vterm', 'Stand it beside the Vault, or on its cable. Pick something, and the Vault makes it, parts and all. It uses furnaces, foundries and compressors with an interface.', { after: ['vault1'] }),
    vault2: betterVault(2, 'Three orders at once, and much faster.', 'vault1'),
    vpocket: thing('vpocket', 'Opens your Vault from anywhere.') }) }];
const TRAVEL = [
  { name: 'By rail', ...grid(['rail erail motor motor1 motor2', '. . motor5 motor4 motor3'], { ...ladder('motor').nodes, rail: thing('rail', 'Lay a line and walk onto it to ride.'), erail: thing('erail', 'Faster than plain rail while a motor drives it.', { after: ['rail'] }), motor: { ...ladder('motor').nodes.motor, after: ['erail'] } }) },
  { name: 'Island to island', ...grid(['post dock homespark gate .'], { post: thing('post'), dock: thing('dock'), gate: thing('gate'), homespark: thing('homespark', 'Tap it and hold still for a second, and you are Home. Not in a boss fight.') }) }];
const LAMPS = [
  { name: 'Lamps', ...grid(['how . . . .'], { how: note('lamp', 'Why light lamps', s => { const k = Object.keys(R.LAMPS).find(k => !s.beaten[k]); return `${KIND[0]} helped, shrine finished and mine cleared lights a lamp by the beacon. You have ${S.lamps(s)}.${k && s.stage >= S.dueAt(k) ? ` The next boss wakes for ${R.LAMPS[k]}.` : ''}`; }, found('quarry')) }) },
  { name: KIND[1], ...flow(Object.entries(R.PEOPLE).map(([k, P]) => [k, { icon: k, name: P.name, text: s => S.helped(s, k) ? thanked(s, k) : `${P.name}, ${KIND[2](P)}, is on ${the(R.ISLANDS[P.isle].name)} and ${KIND[3]}. ${s.people[k] ? `${Math.min(s.people[k].step, P.asks.length)} of ${P.asks.length} done. Now: ${taskOf(s, k).text}. ${taskOf(s, k).where}` : KIND[4]} Reward: ${prize(k)}.`, open: found(P.isle), done: s => S.helped(s, k) }])) },
  { name: 'Shrines', ...flow(Object.entries(R.SHRINES).map(([k, H]) => ['shrine_' + k, { icon: 'shrine_' + k, name: H.name, text: s => S.blessed(s, k) ? H.gift : `A puzzle in ${R.ROOMS} rooms on ${the(R.ISLANDS[k].name)}. ${s.shrines[k] | 0} of ${R.ROOMS} done.`, open: found(k), done: s => S.blessed(s, k) }])) },
  { name: 'Mines', ...flow(Object.entries(R.MINES).map(([k, D]) => ['mine_' + k, { icon: D.mark, name: D.name, text: s => `Three floors down from ${the(R.ISLANDS[D.isle].name)}. ${S.mineOf(s, k).done} of ${R.FLOORS} cleared. The bottom one holds a mark, for a new pickaxe or blade power.`, open: s => s.found[D.isle] && (D.opens.tool ? s.tool >= D.opens.tool : D.opens.blade ? s.sword >= D.opens.blade : !S.sealed(s, D.opens.lock)), done: s => S.mineOf(s, k).done >= R.FLOORS }])) }];
const FIGHT = [
  { name: 'The basics', ...grid(['dodge worn . . .'], { dodge: note('sword1', 'Dodging', 'A creature trembles just before it jumps at you. Walk out of its way, then hit it.', s => !!(s.found.pit || s.found.dusk)), worn: note('hammer', 'Worn tools', `A worn-out pickaxe or blade works at a third of its speed. Mend it in your bag.`, found('pit')) }) },
  { name: 'From afar, and up close', ...flow([1, 2, 3, 4].map(n => ['sling' + n, thing('sling' + n, R.SLINGS[n]?.blurb + ' Each throw takes a stone.')]).concat([['buckler', thing('buckler', R.OUTFIT.shield.does)]])) },
  { name: 'Armor', ...flow([['coat', thing('coat', R.OUTFIT.coat.does)], ...Object.entries(R.SETS).map(([k, Z]) => ['set_' + k, armor(k, Z)])]) },
  { name: 'Fights again', ...flow(Object.entries(R.REMATCH).map(([k, Q]) => ['again_' + k, { icon: k, name: `${R.FOES[k].name}, again`, text: s => (s.again?.[k] ? `Its keepsake is yours. ${R.KEEPSAKES[Q.keep].does}` : 'Leave an offering at the stone where it fell. Beat it again for a keepsake.'), open: s => s.beaten[k] && (!Q.won || s.stage >= R.WON), done: s => s.again?.[k] > 0, cost: Q.cost }])) }];
const METAL = R.CRATES.map(m => ({ name: bar(m).name, ...flow([['bar_' + m, { ...bar(m), big: true, open: found((R.METALS[m] || R.RECIPES[m]).needs || 'quarry') }], ...gearOf(m)]) }));
const cropOpen = C => s => !C.mine || S.mineOf(s, C.mine).done >= 1;
const FOOD = [
  { name: 'Growing', ...flow([['hoe', thing('hoe', 'Tap grass to make a garden bed, then tap the bed to sow. Tall grass gives wheat seeds.')], ['can', { ...thing('can1', 'Tap a growing crop to water it. Watered crops grow twice as fast. Fill it at a lake or your spring.'), name: 'Watering can', done: had(...R.CAN_IDS) }], ['wheat', { icon: 'wheat', name: 'Wheat', text: 'Sow it, and tap it when it is ripe.', after: ['hoe'], done: had('wheat') }],
    ...Object.entries(R.CROPS).filter(([k, C]) => k !== 'wheat' && exists(k)).map(([k, C]) => [k, { icon: k, name: item(k), text: () => S.source(k), open: C.mine ? cropOpen(C) : had(k, C.seed || k), done: had(k) }]), ['trough', thing('trough')]]) },
  { name: 'Fishing', ...flow([['rod', thing('rod', 'Tap the clouds or a lake to cast. When the float dips, tap again.')], ...[1, 2, 3].map(n => ['rod' + n, thing('rod' + n, R.RODS[n]?.does)]), ['net', thing('net', 'Tap a crab on a lake shore to scoop it up.')], ['gulp', { icon: 'gulp', name: 'Gulp, the pelican', text: s => `It wants one fish a day. ${gulpTask(s)}`, open: s => s.found.meadow && had('rod')(s), done: s => (s.gulp?.done | 0) > 0 }], ['bridge', thing('bridge', 'Lay it over a lake or a pool to walk across.')], ['bucket', thing('bucket', 'Hold it and tap water. Your spring never runs dry. It picks up lava too, to move your generator.')], ['waterbucket', { icon: 'waterbucket', name: 'Your own pool', text: `Pour water on open ground. ${R.POOL.size} tiles that touch make a pool with fish. It waters beds close by.`, after: ['bucket'], done: s => Object.keys(s.pools || {}).length >= R.POOL.size }], ['wellspring', thing('wellspring', 'Endless water, anywhere. Water magic unlocks it, and it takes two buckets of water.')], ['prize', { icon: 'prize', name: 'Prize fish', text: 'Hold to reel while it rests, and let go while it pulls.', after: ['rod'], done: had('prize') }]]) },
  { name: 'Potions', ...flow(Object.keys(R.POTIONS).map(k => [k, thing(k, `Mends ${R.POTIONS[k].hearts} hearts, even in a fight.`)])) },
  { name: 'Cooking', ...flow([['bread', thing('bread', 'Keeps you fed, and Wick swings faster for a while.')], ['cooked', { icon: 'cooked', name: 'Cooked fish', text: 'Cook a fish in a furnace. It keeps you fed longer than bread.', open: had('fish', 'cooked'), done: had('cooked'), cost: R.RECIPES.cooked.in }], ['kettle', thing('kettle', 'Any two ingredients make a meal that does both things.')], ['cake', thing('cake')], ['nest', thing('nest', `Gather ${R.NEST.gifts} gifts of one kind from your animals for a sleeping bundle. It wakes in a nest beside a furnace or a lamp.`)],
    ...Object.keys(R.DISHES).filter(k => !R.FEASTS[k]).map(k => [k, { icon: k, name: R.RECIPES[k].name, text: () => S.source(k), open: s => S.unlocked(s, R.RECIPES[k]), done: had(k), cost: R.RECIPES[k].in }])]) },
  { name: 'Feasts', ...flow(Object.entries(R.FEASTS).map(([k, F]) => [k, { icon: k, name: F.name, text: s => S.unlocked(s, R.RECIPES[k]) ? `${S.source(k)} Good to have before ${F.next}.` : R.feastHint(k), open: s => !!s.had?.rod && !!s.found[F.region], done: had(k), cost: R.RECIPES[k].in }])) },
  { name: 'Give and take', ...flow([['compost', thing('compost', 'Tap a growing crop with it. It grows twice as fast and gives one more.')], ['bait', thing('bait', 'With bait in your bag, fish bite sooner and prizes come more often. Each bite uses one.')], ['scale', thing('scale', 'Clean fish for their scales. The scraps make fertilizer.')], ['glow', { icon: 'glow', name: 'Glow drops', text: 'Fish that only bite after dark leave some behind.', open: had('fish', 'rod'), done: had('glow') }], ['glowlamp', thing('glowlamp', 'Keeps dark creatures 4 tiles away.')], ['cloth', thing('cloth', 'Four flax make a sailcloth.')]]) }];
const magical = s => known('glass1')(s) || !!s.magic?.glass || Object.keys(R.ELEMENTS).some(el => s.magic?.awake?.[el]);
const wildFlame = ([k, E]) => ['el_' + k, { icon: 'el_' + k, name: `${E.name} magic`, text: s => { if (s.magic?.awake?.[k]) return `${R.SPELLS[R.ROOT[k]].name}: ${R.SPELLS[R.ROOT[k]].does} The Magic tree has more.`; if (E.last && M.lacks(s)) return 'It waits by the beacon for the other seven flames.';
  return `${s.magic?.glass ? '' : 'Make a lantern glass first, or it slips away. '}${E.quest.how}`; }, open: s => magical(s) && !M.hidden(s, k) && M.reached(s, k), done: s => !!s.magic?.awake?.[k], big: true }];
const lanternGlass = (G, n) => G && ['glass' + n, thing('glass' + n, `${n > 1 ? '' : 'Made at a workbench. It catches wild flames. '}Holds ${G.mana} mana, and makes spells hit harder.${G.share ? ' Making a better blade makes them stronger too.' : ''}`, { after: n > 1 ? ['glass' + (n - 1)] : ['tin', 'pane'], done: s => s.magic?.glass >= n })];
const FLAMES = Object.values(R.ROWS).flat().map(k => [k, R.ELEMENTS[k]]).filter(([, E]) => R.ISLANDS[E.isle]).map(wildFlame), GLASS = R.GLASSES.map(lanternGlass).filter(Boolean), needsGlass = N => ({ ...N, open: magical, done: s => N.done(s) || s.magic?.glass > 0 });
const MAGIC = [
  { name: 'Your first spell', ...grid(['tin . glass1 . el_fire', 'pane . . . .'], { tin: needsGlass(bar('tin', `The lantern glass takes ${R.CRAFT.glass1.in.tin}.`)), pane: needsGlass({ icon: 'glass', name: 'Glass', text: () => `${S.source('glass')} The lantern glass takes ${R.CRAFT.glass1.in.glass}.`, done: had('glass'), cost: R.RECIPES.glass?.in }), glass1: GLASS[0][1], el_fire: { ...FLAMES.find(([k]) => k === 'el_fire')[1], after: ['glass1'] } }) },
  { name: 'More wild flames', ...flow(FLAMES.filter(([k]) => k !== 'el_fire')) },
  { name: 'Better glass', ...flow(GLASS.slice(1)) },
  { name: 'Using it', ...grid(['cast points runetable . .'], { runetable: thing('runetable', 'A puzzle for each element you have won. Each round teaches more than the last.'), cast: note('mana', 'Casting', `Tap Cast to use a spell, hold to change it. Mana comes back by itself.`, s => Object.values(s.magic?.awake || {}).some(Boolean)), points: note('star', 'Mastery points', 'Each level of an element gives one. Spend them in its tree, and take them back for free.', s => Object.values(s.magic?.awake || {}).some(Boolean)) }) }];
// Skills as they are in rules.js: five levels with a gift each, or 25 with a big one at BIG. A new skill joins by itself.
const perks = K => K.big ? K.big.map((g, n) => [R.BIG[n], g]) : K.gets.map((g, n) => [n + 1, g]);
const SKILLS = Object.entries(R.SKILLS).map(([k, K]) => ({ name: (s, p) => `${K.name}${S.levelOf(p, k) ? ' ' + S.levelOf(p, k) : ''}`, ...flow(perks(K).map(([l, [name, does]], n) => [k + l, { icon: k, name, tag: String(l), text: (s, p) => `${does}${S.levelOf(p, k) >= l ? '' : ` Comes at ${K.name} ${l}.${n ? '' : ' ' + K.how}`}`, after: n ? [k + perks(K)[n - 1][0]] : [], open: (s, p) => Object.values(p.skills || {}).some(Boolean), done: (s, p) => S.levelOf(p, k) >= l }])) }));
const WILD = R.FINDS ? [{ name: 'Growing wild', ...grid(['finds night earth rare jar', 'eat craft wildseed . .'], {
  eat: note('herb', 'Eating them', 'Berries and herbs make your blade faster for a while, and mushrooms fill you up. A rare find fills your mana.', found('beacon')), craft: note('bait', 'Making things', 'Herbs and berries make potions. Berries also make bait, mushrooms make fertilizer, herbs make thread, and a rare find gives glow drops.', found('beacon')),
  finds: note('berries', 'Wild finds', 'Berries, mushrooms and herbs grow on most islands. New ones come up every morning and afternoon.', found('beacon')), night: note('shroom', 'After dark', 'One kind on every island only shows after dark.', s => s.nights > 0), earth: note('hoe', 'Loose earth', 'Dig it with a hoe. Now and then it holds a rare find.', had('hoe')),
  rare: { icon: 'rarefind', name: 'A rare find', text: 'One grows on each island every few days.', open: found('beacon'), done: had('rarefind') }, jar: thing('specimen'), wildseed: thing('wildseed', 'Sow it in a garden bed. You get one of each.') }) }] : [];

export const TABS = {
  main:     { name: 'The beacon',  icon: 'flame',     main: true, parts: MAIN, about: 'The way to the end, step by step.' },
  metals:   { name: 'Metals',      icon: 'copper',    parts: METAL, about: 'How to get every metal.' },
  lamps:    { name: 'Lamps',       icon: 'lamp',      parts: LAMPS, about: 'What lights the lamps that bosses wake for.' },
  fight:    { name: 'Fighting',    icon: 'sword1',    parts: FIGHT, about: 'Weapons, armor and staying lit.' },
  food:     { name: 'Food',        icon: 'wheat',     parts: FOOD, open: s => s.tool > 0, about: 'Growing, fishing and cooking.' },
  skills:   { name: 'Skills',      icon: 'star',      parts: SKILLS, about: 'What you get better at by doing.' },
  wild:     { name: 'Foraging',    icon: 'berries',   parts: WILD, about: 'What grows by itself.' },
  travel:   { name: 'Travel',      icon: 'rail',      parts: TRAVEL, about: 'Faster ways around.' },
  power:    { name: 'Electricity', icon: 'dynamo',    parts: POWER, about: 'Where power comes from and how it gets around.' },
  volts:    { name: 'Voltage',     icon: 'bolt',      parts: VOLTS, open: elec, about: 'What gives volts, what takes them, and what cables hold.' },
  machines: { name: 'Machines',    icon: 'gear',      parts: MACHINES, about: 'They work for you. The beacon never asks for one.' },
  vault:    { name: 'Vault',       icon: 'vault',     parts: VAULT, open: known('vault'), about: 'One place for everything you own.' },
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
  for (const id in all) { const N = all[id]; seen[id] = done[id] || (T.main && passed(id)) || !!N.early?.(s, p) || ((N.after || []).every(a => !all[a] || done[a] || (all[a].note && all[a].open(s, p))) && (!N.open || !!N.open(s, p))); }
  const parts = []; for (const P of T.parts) { const ids = Object.keys(P.at).filter(id => seen[id]); if (!ids.length) continue; const at = P.flow ? Object.fromEntries(ids.map((id, n) => [id, [n % 5, n / 5 | 0]])) : P.at, ys = [...new Set(ids.map(id => at[id][1]))].sort((a, b) => a - b);
    parts.push({ name: say(P.name, s, p), rows: ys.length, nodes: ids.map(id => { const N = all[id]; return { id, icon: N.icon, name: N.name, text: say(N.text, s, p), cost: N.cost, ways: N.ways, path: N.path, tag: N.tag, big: !!N.big, side: typeof N.side === 'function' ? N.side(s) : !!N.side, state: N.note ? 'note' : done[id] ? 'done' : 'open', x: at[id][0], y: ys.indexOf(at[id][1]) }; }), lines: ids.flatMap(id => (all[id].after || []).filter(a => at[a] && seen[a] && (!P.flow || (at[a][1] === at[id][1] && at[a][0] === at[id][0] - 1))).map(a => ({ from: a, to: id, done: done[id] && (done[a] || !!all[a].note) }))) }); }
  const nodes = parts.flatMap(q => q.nodes), real = nodes.filter(n => n.state !== 'note'); return { parts, nodes, done: real.filter(n => n.state === 'done').length, open: real.length - real.filter(n => n.state === 'done').length };
}
// Which tabs there are. The main one always, one with a `locked` line too; any other guide once it has something to say.
export const tabsOf = (s, p) => Object.keys(TABS).filter(k => k === 'main' || TABS[k].locked || ((!TABS[k].open || TABS[k].open(s, p)) && look(s, p, k).parts.length));
// Where the player is on the main line: the first unfinished step, in the same order as S.goal asks for them. A part whose rows don't read in that order says it in `order`.
const RANK = Object.fromEntries(MAIN.flatMap(P => P.order ? P.order.split(' ') : Object.keys(P.at)).map((id, n) => [id, n]));
export const nowAt = v => (v.nodes.filter(n => n.state === 'open' && !n.side).sort((a, b) => RANK[a.id] - RANK[b.id])[0] || v.nodes.at(-1))?.id;
