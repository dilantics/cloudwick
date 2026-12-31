import * as R from './rules.js'; import * as S from './sim.js'; import { View } from './world.js'; import * as Chart from './map.js'; import * as Net from './online.js'; import { local, pack, unpack, retired } from './save.js'; import * as Snd from './sound.js'; import * as Z from './puzzles.js'; import * as Board from './shrine.js'; import { picture } from './pictures.js';
const $ = id => document.getElementById(id); let ME = 'p1'; // a guest in a friend's world has another id
const el = (tag, cls, ...kids) => { const e = document.createElement(tag); if (cls) e.className = cls; e.append(...kids.filter(k => k != null).map(k => cls === 'line' && typeof k === 'string' ? Object.assign(document.createElement('span'), { textContent: k }) : k)); return e; };
const btn = (cls, text, fn, off) => { const b = el('button', cls, text); b.disabled = !!off; b.onclick = () => { Snd.play('tap'); fn(b); }; return b; };

const ui = { me: ME, hold: 'tool', chase: null, build: null, stick: null, hover: null, path: null, goal: null, focus: 0, pad: { top: 150, bottom: 100 } };
let host, view, started = false, open = null, savedAt = 0, urls = {}, dead = false;
const st = () => host.state, me = () => st().players[ME], send = a => host.send(ME, a);

function begin(state, other) { host = other || Net.hostFor(state); ME = ui.me = other ? other.me : 'p1'; host.join(ME); if (view) { view.repaint(state); view.snap(me()); view.radius = S.lightOf(state); view.dawn = state.stage >= R.REPAIRS.length ? 1 : 0; view.parts = []; view.floats = []; view.sig = ''; } Snd.vol.stage = state.stage; ui.path = ui.chase = null; news = []; goalSig = barSig = useSig = ''; }
const img = (name, cls = 'i') => { const e = new Image(); e.src = pic(name); e.className = cls; e.alt = ''; e.draggable = false; return e; };
function pic(n) { if (urls[n]) return urls[n]; let c = view.art.icons[n] || view.art[n]; if (Array.isArray(c)) c = c.find(Boolean); return urls[n] = c.toDataURL(); }
function cost(c, short) { const w = el('span', 'cost'); for (const i in c) { const have = S.have(st(), i, me()), e = el('span', have >= c[i] ? 'ok' : 'lack', img(i), short ? String(c[i]) : `${Math.min(have, c[i])}/${c[i]}`); e.dataset.tip = i; w.append(e); } return w; }

// ---------- messages
const lampNote = s => { const k = Object.keys(R.LAMPS).find(k => !s.beaten[k]); return k ? ` Lamps lit: ${S.lamps(s)}${S.dim(s, k) ? ` of ${R.LAMPS[k]}` : ''}.` : ''; };
let toastT; function toast(text, big, secs = 1.8) { const t = $('toast'); t.replaceChildren(...(big ? [el('b', '', big)] : []), text); t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), secs * 1000); }
// New sound names from the audio set, with today's sound until that set is in.
const NEWSET = true, fx = (n, old) => Snd.play(NEWSET ? n : old);
function react(evs) {
  const s = st(); view.events(evs);
  for (const e of evs) {
    if (e.who && e.who !== ME && !Net.SHARED.has(e.e)) { if (e.e === 'tile' || e.e === 'untile') view.repaint(s, e.x, e.y); continue; } // the other player did it
    if (e.e === 'strike' && e.pid === ui.me && ui.hold !== 'sling') hold('sword', ui.kept); else if (e.e === 'hit' && !e.m && me().mine != null && Math.hypot(e.x + .5 - me().x, e.y + .5 - me().y) < 4) hold('tool');
    if (e.e === 'hit') { const p = me(); if (!e.m || Math.hypot(e.x - p.x, e.y - p.y) < 4) fx(/coal|ore/.test(e.kind) ? 'ore' : R.NODES[e.kind].fx, R.NODES[e.kind].fx); }
    else if (e.e === 'gain') { Snd.play('gain'); bump = e.item; }
    else if (e.e === 'tile' || e.e === 'untile') { view.repaint(s, e.x, e.y); Snd.play('tile'); }
    else if (e.e === 'machine') { Snd.play('machine'); const nx = { lava: 'ice', ice: 'lava' }[e.kind]; setBuild(nx && s.inv[nx] ? piece(nx) : e.kind === 'pipe' && s.inv.pipe ? piece('pipe') : null); }
    else if (e.e === 'plant') { fx('plant', 'leaf'); if (e.count === R.AUTO_REPLANT) toast('From now on, chopped trees replant themselves.'); }
    else if (e.e === 'melt') Snd.play('sand'); else if (e.e === 'wear') { fx('craft', 'tap'); if (e.set && e.on) toast(R.SETS[e.set].does, R.SETS[e.set].power, 4); if (e.on) view.cheer(ME, 1.2); } else if (e.e === 'stow' || e.e === 'toss') Snd.play('tile'); else if (e.e === 'full') { if (e.pid === ME) toast('Nothing new fits. A storage chest holds 28 more kinds of things.', 'Your bag is full', 3.2); }
    else if (e.e === 'gen') { if (ui.build) setBuild(null); Snd.play('gift'); toast('Endless stone, one block at a time.', 'Stone generator', 4); view.cheer(ME, 2.4); save(); }
    else if (e.e === 'no') { Snd.play('no'); toast(e.why);  }
    else if (e.e === 'smelt') Snd.play('smelt'); else if (e.e === 'load' || e.e === 'unmachine') Snd.play('tile'); else if (e.e === 'calm') { Snd.play('tap'); if (e.pid === ME) toast(e.on ? `${R.ISLANDS[R.SHRINES[e.id].calms].name} is calm.` : `${R.ISLANDS[R.SHRINES[e.id].calms].name} is lively again.`); } else if (e.e === 'cancel') { Snd.play('tile'); if (e.pid === ME) toast('Cancelled. What was not made yet is back in your bag.'); }
    else if (e.e === 'catch') { Snd.play('catch'); toast('You caught a drifting crate'); view.cheer(ME, 1); }
    else if (e.e === 'craft') { fx('craft', 'machine'); if (/gear|bracket|pane|cord/.test(e.kind)) { view.cheer(ME, 1); } if (R.MACHINES[e.kind]) setBuild(piece(e.kind)); }
    else if (e.e === 'tool') { Snd.play('tool'); toast(R.TOOLS[e.level].blurb, R.TOOLS[e.level].name, 3.2); close(); view.cheer(ME); }
    else if (e.e === 'gift' && R.CHESTS.some(c => c.id === e.id)) { const c = R.CHESTS.find(c => c.id === e.id); fx('chest', 'gift'); toast(c.blurb, c.name, 4); view.cheer(ME, 1.6); save(); }
    else if (e.e === 'level') { const K = R.SKILLS[e.skill], [n, d] = K.gets[e.level - 1]; news.push([d, `${K.name} ${e.level}: ${n}`]); skillSig = ''; }
    else if (e.e === 'worn') { fx('clunk', 'no'); if (e.gone) toast('Worn out, so it works at a third of its speed. Mend it in your bag.', '', 3); } else if (e.e === 'fix') fx('craft', 'machine');
    else if (e.e === 'sword') { Snd.play('tool'); toast(R.SWORDS[e.level].blurb, R.SWORDS[e.level].name, 3.2); close(); view.cheer(ME); }
    else if (e.e === 'till' || e.e === 'untill') { fx('till', 'sand'); } else if (e.e === 'sow' || e.e === 'harvest') fx(e.e === 'sow' ? 'plant' : 'harvest', 'leaf'); else if (e.e === 'water') fx('water', 'sand'); 
    else if (e.e === 'mealdone') { if (e.pid === ME) toast('The meal has worn off.'); } else if (e.e === 'eat') { fx('eat', 'gain'); const D = R.DISHES[e.kind]; toast(D ? `${D.does} It lasts ${Math.round((me().until - s.time) / 60)} minutes.` : `Well fed. Wick swings faster for ${R.FOOD[e.kind].fed} seconds.`); view.cheer(ME, 1); }
    else if (e.e === 'cast') { fx('cast', 'leaf'); setTimeout(() => fx('plop'), 260); } else if (e.e === 'bite') fx('bite', 'catch'); else if (e.e === 'reel') fx('reel'); else if (e.e === 'wind') fx('warn'); else if (e.e === 'lost') { fx('miss', 'no'); toast('It got away. Tap as soon as the float dips'); }
    else if (e.e === 'caught') { fx('catch', 'gift'); toast('', `${e.n > 1 ? e.n + ' × ' : ''}${R.ITEMS[e.item].name}`, 1.4); }
    else if (e.e === 'room') { fx('craft'); toast(`A room of ${e.n} tiles, shut in and cozy.`); } else if (e.e === 'rage') { fx('warn', 'no'); fx('clunk', 'stone'); } else if (e.e === 'fixed') fx('clunk'); else if (e.e === 'crack') { fx('ore', 'broke'); fx('hit'); } else if (e.e === 'thud' || e.e === 'slam') fx('clunk', 'stone'); else if (e.e === 'shut') toast(e.lamps ? `It sleeps on. It wakes for ${e.lamps} lamps, and you have lit ${e.have}. Help people, finish shrines and clear mines to light more.` : e.key ? 'It sleeps behind the last dark. Only a Dawn key, made from dawnmetal, will wake it.' : `It will not wake yet. Beat ${e.left} more ${e.what} in the Night Garden.`); else if (e.e === 'helped') { const P = R.PEOPLE[e.id]; fx(e.done ? 'chest' : 'gift', 'gain'); view.cheer(ME, 2); save(); if (e.done) { close(); toast(P.gift + (e.heart ? ' Wick has one more heart.' : '') + lampNote(s), `${P.name} is helped`, 5); } } else if (e.e === 'met') save(); else if (e.e === 'stairs') { ui.path = ui.chase = null; view.snap(me()); fx('dock', 'tile'); save(); } else if (e.e === 'delve') { fx(e.wall ? 'broke' : 'lamp', 'gain'); if (e.n < e.of) toast(`${e.n} of ${e.of}`, e.wall ? 'The cracked wall' : R.MINES[e.m].name, 1.4); } else if (e.e === 'floor') { view.cheer(ME, 2); save(); if (e.n < R.FLOORS) { fx('chest', 'gift'); toast(e.n === 1 ? 'The stairs down are open.' : 'The wall comes down. There are stairs behind it.', `Floor ${e.n} is clear`, 3); } else { fx('defeat', 'gift'); const K = R.TEMPERS[R.MINES[e.m].mark]; toast(`You found the ${R.ITEMS[R.MINES[e.m].mark].name.toLowerCase()}. At a workbench it gives your pickaxe ${K.tool.name}, or your blade ${K.sword.name}.`, `${R.MINES[e.m].elite} is beaten`, 6); } } else if (e.e === 'temper') fx('forge', 'tool'); else if (e.e === 'quake') fx('clunk', 'broke'); else if (e.e === 'zap') fx('spark', 'hit'); else if (e.e === 'thaw') toast('The ice melts. Wick hops back to solid ground.'); else if (e.e === 'room') { fx(e.done ? 'found' : 'spark', 'gift'); view.cheer(ME, 2); save(); if (e.done) toast(lampNote(s).trim() || 'Its light is awake.', 'A lamp is lit', 3); } else if (e.e === 'charge') fx('spark', 'gift'); else if (e.e === 'shot') fx('dash', 'leaf'); else if (e.e === 'guard') fx('clunk', 'tile'); else if (e.e === 'parry') { fx('block', e.perfect ? 'gift' : 'stone'); if (e.perfect) view.shake = Math.max(view.shake || 0, .12); } else if (e.e === 'secondwind') { fx('spark', 'gift'); toast('Wick flares back up.', 'Second wind', 2); } else if (e.e === 'sunken') { fx('chest', 'gift'); toast(`${e.n} ${R.ITEMS[e.item].name.toLowerCase()}s`, 'A sunken chest', 2.4); } else if (e.e === 'blast') fx('clunk', 'smelt'); else if (e.e === 'freeze') fx('fizz', 'stone'); else if (e.e === 'cold') toast('Wick slows down in the cold. A lamp or a furnace nearby warms it up.'); else if (e.e === 'gust') fx('dash', 'leaf'); else if (e.e === 'relit') fx('lamp', 'gain'); else if (e.e === 'snuffed') fx('fizz', 'no'); else if (e.e === 'breath') fx('swing', 'leaf'); else if (e.e === 'tide') fx('water', 'sand'); else if (e.e === 'dive') fx('till', 'sand'); else if (e.e === 'boss') { fx('warn', 'no'); setBuild(null); close(); } else if (e.e === 'won') { ui.chase = null; Snd.play('repair'); toast(e.kind === 'longdark' ? 'You have the first light. Carry it home to the beacon.' : `You have the ${R.ITEMS[e.item].name.toLowerCase()}. The beacon needs it.`, `${R.FOES[e.kind].name} is beaten`, 5); view.cheer(ME, 3); save(); }
    else if (e.e === 'secret') { fx('chest', 'gift'); view.cheer(ME, 2); save(); }
    else if (e.e === 'seal') { const L = R.LOCKS[e.kind]; fx('lamp', 'gain'); toast(`${e.n} of ${L.n}`, L.name, 1.6); } else if (e.e === 'unseal') { fx('spark', 'gift'); toast(R.LOCKS[e.kind].done || 'The gloom lets go, for good.', `${R.LOCKS[e.kind].name} is open`, 4); view.cheer(ME, 2); save(); }
    else if (e.e === 'block' && e.asleep) toast(`It sleeps on. The ${R.SWORDS[e.need].name.toLowerCase()} might get its attention.`); else if (e.e === 'block') fx('block', 'stone'); else if (e.e === 'spit') fx('spit', 'sand'); else if (e.e === 'strike') fx('hit', 'wood'); else if (e.e === 'poof') fx('defeat', 'broke'); else if (e.e === 'flare') fx('spark', 'smelt'); else if (e.e === 'dash') fx('dash', 'leaf');
    else if (e.e === 'hurt') { fx('hurt', 'no'); if (!hurtTip) { hurtTip = true; toast('When one shakes, step aside', '', 2.6); } } else if (e.e === 'out') { fx('faint', 'no'); ui.chase = ui.path = null; ui.stick = null; view.snap(me()); toast('Wick wakes somewhere safe. Nothing is lost.', 'The flame went out', 4); save(); }
    else if (e.e === 'ride') { close(); ui.path = ui.chase = null; fx({ post: 'rope', dock: 'ferry', gate: 'gate' }[e.kind], 'machine'); } else if (e.e === 'arrive') { if (e.kind === 'gate') view.snap(me()); fx('dock', 'catch'); save(); }
    else if (e.e === 'gift') { const g = R.ISLETS.find(i => i.id === e.id); Snd.play('gift'); toast(g.blurb, g.gift, 4); view.cheer(ME, 2.4); save(); }
    else if (e.e === 'found' && R.ISLANDS[e.isle]) { Snd.play('found'); toast({ beacon: 'It needs copper and iron parts. The Quarry lies across the clouds.', quarry: 'Copper and coal. Something moves at the dark end.', pit: 'Shades live in here. Stand close to fight, and step aside when one shakes.', frost: 'The cold slows Wick down after a while. A lamp or a furnace keeps it off.', fpit: 'The icebound leave ice where they land. Step off it.', ember: 'When the ground glows, step away. A lamp keeps the vents shut.', epit: 'Cinders burst a moment after they fall. Hit, then step back.', quarry1: 'Dark, deep and full of old shapes. The ladder always leads out.', quarry2: 'That wall is cracked. Wick can\u2019t break it, but something heavy could.', quarry3: 'It wears a plate no blade can cut. Try the pickaxe.', last: 'This is what put the beacon out. You can walk out at any time, and it keeps the wounds you gave it.', peaks: 'When the air streaks, a gust is coming. It never blows you off an edge.', garden: 'Night shades lunge twice. A lamp keeps them off while you pick.', ppit: 'Gale moths throw you back. Come at them from the middle.', court: 'Its keeper only wakes once the garden is quiet. You can walk out at any time.', marsh: 'Clay and reeds, and nothing to fight.', bar: 'Silver, once your pickaxe can take the salt.', flats: 'Shellbacks stay shut until they have lunged. Hit them right after.', shoal: 'Something very old is asleep in here. You can walk out at any time.', basin: 'The sand here moves on its own. You can walk out at any time.', yard: 'Something heavy is asleep in here. You can walk out at any time.', dpit: 'Spitters aim at where you stand. Keep moving.', dunes: 'Sand melts into glass. New things to build.', reef: 'Pearls hide in the clouds here. Bring a rod.', hollow: 'Shades crowd in here, and one is much bigger.' }[e.isle] || { 1: 'New creatures, old habits. The ladder always leads out.', 2: 'Another cracked wall. Get something heavy to hit it.', 3: 'Another plate. Pickaxe first, then the blade.' }[R.ISLANDS[e.isle].floor] || '', R.ISLANDS[e.isle].name, 4); view.cheer(ME, 2.4); save(); }
    else if (e.e === 'repair') { Snd.play('repair'); Snd.vol.stage = e.stage; close(); setBuild(null); const won = e.stage >= R.REPAIRS.length; ui.focus = won ? 6 : 3.4; if (won) document.body.classList.add('ending'); else toast(e.stage === 4 ? 'Its light now reaches the Frost and the Ember, and the dark past them.' : e.stage === 3 ? 'Its light now reaches the Windy Peaks and the Night Garden, far to the south.' : e.stage === 1 ? 'Its light now reaches the Dunes in the north and the Reef in the south.' : 'Its light now reaches the Marsh and the Shoal, and the Hollow far to the south.', e.stage === 4 ? 'The night mirror turns' : e.stage === 3 ? 'The storm coil turns' : e.stage === 1 ? 'The beacon stands' : 'The lens is in', 4.5); view.cheer(ME, 4); save(); }
  }
}
let hurtTip = false, bump = '', news = [], newsT = 0, skillSig = '';

// ---------- the always-visible interface
let goalSig, barSig, useSig;
function hud() {
  const s = st(), g = ui.goal = S.goal(s);
  let sig = g.text + s.stage + JSON.stringify(g.cost ? Object.keys(g.cost).map(i => [i, Math.min(S.have(s, i, me()), g.cost[i])]) : '');
  if (sig !== goalSig) { goalSig = sig; $('pips').replaceChildren(...R.REPAIRS.map((_, i) => img(i < s.stage ? 'flame' : 'unflame'))); $('goaltext').textContent = g.text; $('goalcost').replaceChildren(...(g.cost ? cost(g.cost).childNodes : [])); measure(); }
  const boss = S.bossAt(s, me()); sig = boss ? boss.kind + Math.ceil(boss.hp / boss.max * 100) + S.bossShare(boss) + !!boss.mad : ''; if ($('boss').dataset.s !== sig) { const was = !$('boss').hidden; $('boss').dataset.s = sig; $('boss').hidden = !boss; $('goal').hidden = !!boss; if (boss) { if (!was) $('boss').replaceChildren(el('b', '', R.FOES[boss.kind].name), el('small', '', R.BOSSES[boss.kind].tag), el('i', '', el('u', ''))); $('boss').querySelector('b').textContent = R.FOES[boss.kind].name; $('boss').querySelector('small').textContent = S.bossOf(boss).tag; $('boss').querySelector('u').style.width = Math.max(0, boss.hp / boss.max * 100) + '%'; $('boss').classList.toggle('mad', !!boss.mad); $('boss').classList.toggle('open', S.bossShare(boss) === 1); } if (was !== !!boss) measure(); }
  const p = me(), hearts = boss || p.hp < S.heartsOf(s, p) || S.tileAt(s, Math.floor(p.x), Math.floor(p.y)) === 'gloom'; const food = R.DISHES[p.meal] && Math.ceil((p.until - s.time) / 60); sig = (hearts ? p.hp + '/' + S.heartsOf(s, p) : '') + (food > 0 ? p.meal + food : ''); if ($('hearts').dataset.s !== sig) { $('hearts').dataset.s = sig; $('hearts').replaceChildren(...(hearts ? Array.from({ length: S.heartsOf(s, p) }, (_, i) => img(i < p.hp ? 'heart' : 'unflame')) : []), ...(food > 0 ? [el('span', 'meal', img(p.meal), `${food} min`)] : [])); }
  $('skills').hidden = !Object.values(p.skills).some(Boolean); sig = Object.keys(R.SKILLS).map(k => S.levelOf(p, k)).join(); if (sig !== skillSig) { skillSig = sig; measure(); }
  if (news.length && !open && !ui.focus && performance.now() > newsT && !$('toast').classList.contains('on')) { const [d, n] = news.shift(); newsT = performance.now() + 4300; fx('level', 'tool'); toast(d, n, 4); view.cheer(ME, 2); }
  if (ui.build && !(s.inv[ui.build.item] > 0)) setBuild(null); hotbar();
  const near = Object.values(s.machines).filter(m => 'bench furnace pot crate'.includes(m.kind)).map(m => [Math.hypot(m.x + .5 - me().x, m.y + .5 - me().y), m]).filter(a => a[0] < 2.3).sort((a, b) => a[0] - b[0])[0]?.[1];
  const bea = Math.hypot(R.BEACON.x + .5 - me().x, R.BEACON.y + .5 - me().y) < 2.4 && s.stage < R.REPAIRS.length, who = Object.keys(S.SPOTS).find(id => Math.hypot(S.SPOTS[id][0] + .5 - me().x, S.SPOTS[id][1] + .5 - me().y) < 1.9 && !S.helped(s, id)), pit = Object.keys(S.HATCH).find(m => Math.hypot(S.HATCH[m][0] + .5 - me().x, S.HATCH[m][1] + .5 - me().y) < 1.8), way = ways(), hid = S.secretBy(s, me()), old = Object.keys(S.SHRINE_AT).find(id => Math.hypot(S.SHRINE_AT[id][0] + .5 - me().x, S.SHRINE_AT[id][1] + .5 - me().y) < 2 && !S.blessed(s, id)); sig = ui.build || open || !(near || bea || who || old || pit || way || hid) ? '' : (near?.id || '') + '|' + bea + who + old + pit + hid + !!s.secrets[hid] + (way?.to ?? '');
  if (sig !== useSig) { useSig = sig; $('use').replaceChildren(...(sig ? [who && btn('act alt', 'Talk to ' + R.PEOPLE[who].name, () => person(who)), way && btn('act alt', way.to ? 'Go down' : 'Climb out', () => send({ t: 'stairs', ...way })), pit && btn('act alt', 'Enter the mine', () => hatch(pit)), old && btn('act alt', 'Enter the shrine', () => shrine(old)), hid && btn('act alt', s.secrets[hid] ? 'Look at the picture' : 'Look closer', () => secret(hid)), near && btn('act alt', 'Use ' + R.MACHINES[near.kind].name.toLowerCase(), () => machine(near.id)), bea && btn('act alt', 'Look at the beacon', beacon)].filter(Boolean) : [])); measure(); }
}
function measure() { ui.pad.top = $('top').getBoundingClientRect().bottom || 150; ui.pad.bottom = innerHeight - $('bottom').getBoundingClientRect().top || 100; }

// ---------- the hotbar: hands and tools first, then everything you could set down
const piece = item => { const [cat, kind] = R.PLACE[item]; return { item, cat, kind, def: cat === 'tile' ? R.TILES[kind] : cat === 'plant' ? R.PLANT : cat === 'machine' ? R.MACHINES[kind] : cat === 'floor' ? R.COVERS[kind] : R.USES[kind] }; };
const gear = i => R.ITEMS[i]?.gear, holding = () => ui.build ? ui.build.item : (k => k + S.held(st(), me(), k))(ui.hold !== 'tool' && S.held(st(), me(), ui.hold) ? ui.hold : 'tool');
// Everything a panel could show about what is carried, as one string: it only draws again when this changes.
const carried = () => { const s = st(), p = me(); return JSON.stringify([s.inv, s.coatOff, p.wcap, p.wcoat, s.gifts, p.scarf, s.bag, p.pick, p.blade, p.aim, s.wear, S.cratesBy(s, p).map(m => m.box)]); };
function hotbar() {
  const s = st(), want = ui.goal?.build, full = S.kinds(s), on = holding(), bag = (s.bag || []).slice(0, R.HOT), sig = on + want + (ui.goal?.craft || '') + full + !!open + JSON.stringify([s.wear, bag.map(i => i && [i, s.inv[i]])]); if (sig === barSig) return; barSig = sig;
  $('slots').replaceChildren(...Array.from({ length: R.HOT }, (_, n) => { const i = bag[n], b = btn('slot' + (!i ? ' none' : on === i ? ' on' : i === want ? ' want' : '') + (i && bump === i ? ' up' : ''), '', () => press(i)); if (i) { fill(b, i); b.dataset.item = i; } b.ariaLabel = i ? `${R.PLACE[i]?.[0] === 'eat' ? 'Eat' : gear(i) ? 'Hold' : 'Use'} ${R.ITEMS[i].name}${gear(i) ? '' : `, ${s.inv[i]} left`}` : 'Empty slot'; return b; })); bump = '';
  const b = $('bagb'); b.className = 'slot' + (ui.build && !bag.includes(on) ? ' on' : ui.goal?.craft && !open ? ' want' : ''); b.querySelector('span').textContent = full >= R.SLOTS - 4 ? `${full}/${R.SLOTS}` : ''; b.classList.toggle('full', full >= R.SLOTS);
}
// What a slot shows: the picture, how many, and how worn it is.
const fill = (b, i, n = st().inv[i]) => b.append(img(i, ''), el('span', '', gear(i) || R.CRAFT[i]?.once ? '' : n < 1000 ? String(n) : Math.floor(n / 1000) + 'k'), life(i) || '');
function press(i) {
  if (!i) return setBuild(null); if (gear(i)) { setBuild(null); send({ t: 'hold', item: i }); hold(gear(i), gear(i) !== 'tool'); if (gear(i) !== 'tool' && me().mine != null) send({ t: 'mine' }); return; }
  if (R.PLACE[i]) return pickItem(i); setBuild(null); toast(S.source(i), R.ITEMS[i].name, 2.6);
}
const pickItem = i => { if (R.PLACE[i][0] === 'eat') return send({ t: 'eat', kind: i }); if (i === 'homespark') { close(); return send({ t: 'home' }); } setBuild(ui.build?.item === i ? null : piece(i)); };
// Something picked from the rows below comes up into the hotbar, if there is a slot nobody needs.
function toFront(i) { const b = st().bag || [], n = b.indexOf(i); if (n < R.HOT) return; let to = b.indexOf(null); if (to < 0 || to >= R.HOT) to = b.findLastIndex((x, k) => k < R.HOT && !gear(x) && !R.PLACE[x]); if (to >= 0) send({ t: 'swap', a: n, b: to }); }
// A thin bar for how much life a tool has left. Hidden while it is new.
const life = k => { const s = st(), g = S.gearOf(s, k, me()), n = S.left(s, k, me()); if (!g || n >= g.uses) return null; const b = el('i', 'life' + (n <= g.uses / 10 ? ' low' : ''), el('i')); b.firstChild.style.width = Math.max(4, n / g.uses * 100) + '%'; return b; };
function setBuild(b) {
  if (me()?.line) send({ t: 'reel' }); ui.build = b; ui.path = ui.chase = null; barSig = ''; useSig = null; ui.hover = null; if (view) view.sig = ''; const h = $('hint'); h.hidden = !b;
  if (b) { if (open) close(); if (me()?.mine != null) send({ t: 'mine' }); h.replaceChildren(el('b', '', R.ITEMS[b.item].name), ' ' + b.def.blurb); toFront(b.item); hotbar(); } measure();
}
const hold = (k, chosen) => { if (ui.hold !== k) barSig = ''; ui.hold = k; ui.kept = !!chosen; }; // Wick changes hands by himself when you tap a block or a creature
$('bagb').onclick = () => { Snd.play('tap'); open === bagSheet ? close() : show(bagSheet); };

// ---------- what is this? A small card for any material: hover with a mouse, tap with a finger.
let tipOf = null; const hideTip = () => { tipOf = null; $('tip').hidden = true; };
function showTip(e) {
  const i = e.dataset.tip, box = $('tip'); if (tipOf === e && !box.hidden) return; tipOf = e;
  box.replaceChildren(img(i, ''), el('div', '', el('b', '', R.ITEMS[i].name), el('small', '', `You have ${S.have(st(), i, me())}`), el('p', '', S.source(i)))); box.hidden = false;
  const a = e.getBoundingClientRect(), w = box.offsetWidth, h = box.offsetHeight, top = a.top - h - 8; box.style.left = Math.max(8, Math.min(innerWidth - w - 8, a.left + a.width / 2 - w / 2)) + 'px'; box.style.top = Math.max(8, top < 8 ? Math.min(innerHeight - h - 8, a.bottom + 8) : top) + 'px';
}
addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const q = e.target.closest?.('[data-tip]'); if (q) showTip(q); else hideTip(); });
addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; const q = e.target.closest?.('.cost [data-tip]'); if (!q || q.closest('button')) return hideTip(); q.dataset.pressed = 1; }, true);
addEventListener('click', e => { const q = e.target.closest?.('.cost [data-tip]'); if (q && !q.closest('button')) { if (tipOf === q && q.dataset.pressed !== '1') return; delete q.dataset.pressed; showTip(q); } });
document.addEventListener('scroll', hideTip, true);

// ---------- the bag, which is also the workbench
let benchId = null, shelf = 'tools'; const bossName = k => R.FOES[k].name.replace('The ', 'the ');
const shelfOf = k => Object.keys(R.SHELVES).find(c => R.SHELVES[c].next === k || R.SHELVES[c].items.includes(k));
// The bag itself: three rows of seven, and the hotbar under them. Tap to look, then move, use or throw away. Or drag.
let sel = null, moving = false, sure = false, drag = null;
const sortBag = () => btn('pick', 'Sort', () => { sel = null; send({ t: 'sort' }); openSig = ''; open(); });
function pack28() {
  const s = st(), b = s.bag || [], cell = n => { const i = b[n], c = btn('cell' + (!i ? ' none' : '') + (sel === n && i ? ' on' : '') + (moving && sel !== n ? ' to' : ''), '', () => { if (drag?.did) return; if (sel != null && !R.OUTFIT[sel] && b[sel] && sel !== n && (moving || !i)) { send({ t: 'swap', a: sel, b: n }); sel = n; } else sel = i && sel !== n ? n : null; moving = sure = false; redo(); }); if (i) { fill(c, i); c.dataset.tip = i; } c.dataset.slot = n; c.ariaLabel = i ? R.ITEMS[i].name : 'Empty slot'; return c; };
  const rows = (a, z) => Array.from({ length: z - a }, (_, k) => cell(a + k)); return el('div', 'pack', wornRow(), el('div', 'grid', ...rows(R.HOT, R.SLOTS)), el('div', 'grid hot', ...rows(0, R.HOT)), el('div', 'line', 'Sort the bag. The bottom row stays put.', sortBag()));
}
// What Wick has on: a small likeness, then one place for each thing that can be worn.
const wornIcon = (k, s) => R.WORN_IN.includes(k) ? S.wears(s, me(), k) && img(S.wears(s, me(), k), '') : k === 'scarf' ? drawn('hammer', view.art.scarf(me().scarf || '')) : s.gifts[k] && img(k, '');
function wornRow() {
  const s = st(), w = el('div', 'grid worn', drawn('hammer', view.art.hero('front', 0, 'happy', Math.min(2, s.stage), me().scarf || '', ...view.dress(s, me()))));
  for (const k in R.OUTFIT) { const W = R.OUTFIT[k], im = wornIcon(k, s), b = btn('cell' + (im ? '' : ' none') + (sel === k ? ' on' : ''), '', () => { sel = sel === k ? null : k; moving = sure = false; redo(); }); if (im) b.append(im); else b.append(el('small', '', W.name)); b.dataset.worn = k; b.ariaLabel = W.name + (im ? ', worn' : ', empty'); w.append(b); } return w;
}
function aboutWorn(k) {
  const s = st(), W = R.OUTFIT[k], G = R.ISLETS.find(i => i.id === W.gift), box = (n, d, ...b) => el('div', 'about', el('b', '', n), el('p', '', d), b.length ? el('div', 'row', ...b) : null);
  if (G) return s.gifts[k] ? box(G.gift, G.blurb + ' Always on.') : box(W.name, W.none); if (k === 'scarf') return box((R.SECRETS[me().scarf]?.scarf || 'Coral') + ' scarf', W.does, btn('act alt', 'Change it', gallery));
  const on = S.wears(s, me(), k), Z = R.SETS[R.ARMOR[on]?.set], live = Z && S.setOf(s, me()), has = Object.keys(R.ARMOR).filter(i => R.ARMOR[i].slot === k && s.inv[i] > 0 && i !== on), put = has.map(i => btn('act', 'Wear ' + R.ITEMS[i].name.toLowerCase(), () => { send({ t: 'wear', item: i }); redo(); }));
  return on ? box(R.ITEMS[on].name, `You are wearing it. ${W.does}` + (Z ? ` ${live ? 'Set power' : `Needs the ${Z.name.toLowerCase()} ${k === 'cap' ? 'coat' : 'cap'} for its power`}, ${Z.power}: ${Z.does[0].toLowerCase() + Z.does.slice(1)}` : ''), ...put, btn('act alt', 'Take it off', () => { send({ t: 'wear', slot: k }); sel = null; redo(); })) : has.length ? box(W.name, 'You have one in the bag.', ...put) : box(W.name, W.none);
}
const redo = () => { openSig = ''; open?.(); };
// The line under the bag: what the chosen thing is, and what can be done with it.
function about() {
  if (R.OUTFIT[sel]) return aboutWorn(sel);
  const s = st(), i = sel != null && s.bag?.[sel]; if (!i) return el('p', 'about', S.kinds(s) ? 'Tap to look, drag to move.' : 'Nothing in here yet. Tap the tree to chop it.');
  const P = R.PLACE[i], n = sel, does = gear(i) ? 'Hold' : P ? (P[0] === 'eat' ? 'Eat' : 'Use') : null;
  return el('div', 'about', el('b', '', R.ITEMS[i].name), el('p', '', moving ? 'Tap the slot it should go to.' : sure ? `Throw away ${s.inv[i] > 1 ? 'all ' + s.inv[i] : 'it'}? It will be gone for good.` : S.source(i)), el('div', 'row', ...(sure ? [btn('act', 'Throw away', () => { send({ t: 'toss', item: i }); sel = null; sure = false; redo(); }), btn('act alt', 'Keep', () => { sure = false; redo(); })]
    : [R.ARMOR[i] && btn('act', 'Wear', () => { send({ t: 'wear', item: i }); sel = R.ARMOR[i].slot; redo(); }), does && btn('act', does, () => { if (P?.[0] !== 'eat') { close(); if (gear(i)) toFront(i); } press(i); }), btn('act alt', moving ? 'Cancel' : 'Move', () => { moving = !moving; redo(); }), R.KEEP(i) ? null : btn('act alt', 'Throw away', () => { sure = true; moving = false; redo(); })].filter(Boolean))));
}
// Dragging a thing from slot to slot, with a finger or a mouse.
addEventListener('pointerdown', e => { const c = e.target.closest?.('.pack .cell[data-slot]:not(.none)'); drag = c && e.isPrimary && e.button === 0 ? { n: +c.dataset.slot, x: e.clientX, y: e.clientY, id: e.pointerId, src: c } : null; });
addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.id) return; if (!drag.im) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.im = img(st().bag[drag.n], ''); drag.im.id = 'drag'; document.body.append(drag.im); drag.src.classList.add('gone'); hideTip(); } drag.im.style.translate = `${e.clientX - 20}px ${e.clientY - 26}px`; });
const dropIt = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.im) return; d.im.remove(); const c = e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY)?.closest?.('[data-slot], [data-worn]'); drag = { did: true }; setTimeout(() => drag = drag?.did ? null : drag); if (c?.dataset.worn) { if (R.ARMOR[st().bag[d.n]]?.slot === c.dataset.worn) { send({ t: 'wear', item: st().bag[d.n] }); fx('craft', 'tap'); } } else if (c && +c.dataset.slot !== d.n) { send({ t: 'swap', a: d.n, b: +c.dataset.slot }); Snd.play('tap'); } sel = null; moving = sure = false; setTimeout(redo); };
addEventListener('pointerup', dropIt); addEventListener('pointercancel', dropIt);
const drawn = (name, c) => { const im = img(name, ''); im.src = c.toDataURL(); return im; };
// Away from a workbench the bag lists what hands alone can make. Beside one, recipes are sorted onto shelves.
function bagSheet() {
  const s = st(), by = S.atBench(s, me()), want = ui.goal?.craft, m = s.machines[benchId], fresh = $('sheet').hidden; if (fresh && want && shelfOf(want)) shelf = shelfOf(want);
  if (fresh) { sel = null; moving = sure = false; } if (drag || again('bag' + shelf + s.sword + s.tool + by + want + benchId + sel + moving + sure + JSON.stringify(s.tempers) + carried())) return;
  const sc = $('sheet').scrollTop, bag = [pack28(), about()];
  const held = i => gear(i) && S.held(s, me(), gear(i)) === R.ITEMS[i].n;
  // Tools worth a look: the ones in hand, and any other that needs mending.
  const mend = k => (k === 'tool' || k === 'sword' || k === 'sling' ? (s.bag || []).filter(i => i && gear(i) === k).sort((a, b) => R.ITEMS[b].n - R.ITEMS[a].n) : [k]).map(i => { const g = S.gearOf(s, i, me()), n = S.left(s, i, me()), fine = !g || n > g.uses * .75; if (!g || (fine && !held(i))) return null; const free = S.helped(s, 'tongs');
    return el('div', 'part', img(i, ''), el('div', '', el('b', '', n ? g.name : g.name + ', worn out'), life(i), fine ? null : free ? el('small', '', 'Free, thanks to Tongs') : cost({ [g.fix]: 1 })), fine ? el('small', 'have', 'In use') : btn('act alt', 'Mend', () => send({ t: 'fix', kind: i }), !free && !S.have(s, g.fix, me()))); });
  const next = k => { const T = (k === 'tool' ? R.TOOLS : R.SWORDS)[s[k] + 1]; if (!T) return null; const shut = S.heldBack(s, T); if (shut) return el('div', 'part', drawn('hammer', view.art[k === 'tool' ? 'pick' : 'sword'][s[k] + 1]), el('div', '', el('b', '', T.name), el('small', '', shut), cost(T.cost))); return el('div', 'part' + (want === k ? ' want' : ''), drawn('hammer', view.art[k === 'tool' ? 'pick' : 'sword'][s[k] + 1]), el('div', '', el('b', '', T.name), cost(T.cost)), btn('act', 'Make', () => send({ t: k }), !S.canPay(s, T.cost, me()))); };
  const powers = on => !s[on] ? [] : Object.keys(R.TEMPERS).filter(k => s.inv[k]).map(k => { const K = R.TEMPERS[k][on], own = s.tempers.own[k + '.' + on], used = s.tempers[on] === k, c = R.TEMPER_COST(k); return el('div', 'part', img(k, ''), el('div', '', el('b', '', `${K.name}, ${on === 'tool' ? 'pickaxe' : 'blade'} power`), el('small', '', K.does), own ? null : cost(c)), btn(used ? 'act alt' : 'act', !own ? 'Make' : used ? 'In use' : 'Use', () => send({ t: 'temper', mark: k, on }), !own && !S.canPay(s, c, me()))); });
  const recipe = k => { const C = R.CRAFT[k];
    if (by && C.plans && !S.taught(s, C.plans)) return s.found[C.needs] ? el('div', 'part', img(k, ''), el('div', '', el('b', '', R.ITEMS[k].name), el('small', '', `Beat ${bossName(C.plans)} to learn this.`), cost(C.in))) : null;
    if ((!C.hand && !by) || !S.unlocked(s, C)) return null;
    if (C.once && S.total(s, k)) return by ? el('div', 'part', img(k, ''), el('b', '', R.ITEMS[k].name), el('small', 'have', s.inv[k] ? 'You have it' : 'In a chest')) : null;
    const n = Math.min(99, ...Object.keys(C.in).map(i => Math.floor(S.have(s, i, me()) / C.in[i])));
    return el('div', 'part' + (want === k ? ' want' : ''), img(k, ''), el('div', '', el('b', '', (C.n > 1 ? C.n + ' ' : '') + R.ITEMS[k].name), R.ARMOR[k]?.set ? el('small', '', `Set power: ${R.SETS[R.ARMOR[k].set].power}`) : null, cost(C.in)), btn('act', 'Make', () => send({ t: 'craft', kind: k, n: 1 }), n < 1), (R.MACHINES[k] && !R.MACHINES[k].deco) || C.once ? null : btn('act alt', 'All', () => send({ t: 'craft', kind: k, n }), n < 2)); };
  let kids;
  if (by) {
    const fill = c => { const H = R.SHELVES[c]; return [...(H.gear || []).flatMap(mend), H.next && next(H.next), ...(H.next ? powers(H.next) : []), ...[...H.items].sort((a, b) => (b === want) - (a === want)).map(recipe)].filter(Boolean); };
    const tabs = el('div', 'shelves', ...Object.keys(R.SHELVES).map(c => { const H = R.SHELVES[c], full = c === shelf || fill(c).length, b = btn('shelf' + (full ? '' : ' bare') + (want && shelfOf(want) === c && c !== shelf ? ' want' : ''), '', () => { shelf = c; openSig = ''; bagSheet(); $('sheet').scrollTop = 0; }); b.append(H.next === 'tool' ? drawn('hammer', view.art.pick[Math.max(1, s.tool)]) : H.next ? drawn('hammer', view.art.sword[Math.max(1, s.sword)]) : img(H.icon, ''), el('span', '', H.name)); b.dataset.shelf = c; b.ariaPressed = c === shelf; return b; }));
    const got = fill(shelf); kids = [tabs, ...(got.length ? got : [el('p', 'bareline', R.SHELVES[shelf].empty || 'Nothing to make here yet.')])]; kids = m ? [...kids, el('h3', 'inbag', 'Bag'), ...bag] : [...bag, ...kids];
  } else { kids = [...bag, ...['tool', 'sword', 'sling', 'hoe', 'rod'].flatMap(mend), ...Object.keys(R.CRAFT).map(recipe)].filter(Boolean); if (Object.values(s.machines).some(m => m.kind === 'bench')) kids.push(el('p', 'more', 'Stand by a workbench for tools and bigger recipes.')); }
  if (m) kids.push(el('div', 'row', btn('act alt', 'Pick up the workbench', () => { send({ t: 'unmachine', id: m.id }); close(); })));
  sheet(m ? 'Workbench' : 'Bag', '', ...kids); if (fresh) $('sheet').querySelector('.part.want')?.scrollIntoView({ block: 'nearest' }); else $('sheet').scrollTop = sc;
}

// ---------- panels
function sheet(title, text, ...kids) { const s = $('sheet'); hideTip(); s.replaceChildren(...[btn('x', '×', close), el('h2', '', title), text ? el('p', '', text) : null, ...kids].filter(Boolean)); s.querySelector('.x').ariaLabel = 'Close'; if (s.hidden) s.hidden = false; }
function close() { open = benchId = null; barSig = ''; $('sheet').hidden = true; $('sheet').replaceChildren(); useSig = null; }
function show(fn) { if (ui.build) setBuild(null); ui.path = null; barSig = ''; open = fn; openSig = ''; $('toast').classList.remove('on'); fn(); useSig = null; }
let openSig = '';
const again = sig => { if (sig === openSig) return true; openSig = sig; };
function beacon() { show(() => {
  const s = st(), r = R.REPAIRS[s.stage], atB = Math.hypot(R.BEACON.x + .5 - me().x, R.BEACON.y + .5 - me().y) <= 4; if (again(s.stage + '' + atB + carried())) return;
  if (!r) return sheet('The beacon is lit', 'Its light reaches every edge of the sky. You can build anywhere.');
  sheet(s.stage ? 'The beacon stands' : 'The beacon is almost out', 'You can only build where its light reaches. Every repair makes it reach farther.', el('h3', '', r.name), el('p', '', r.blurb + ' Make its parts at a workbench.'), cost(r.cost), el('div', 'row', btn('act', !atB ? 'Walk to the beacon to repair it' : s.stage ? 'Light the beacon' : 'Repair the beacon', () => send({ t: 'repair' }), !atB || !S.canPay(s, r.cost, me()))));
}); }
let look = null; // the recipe being looked at while the machine is busy with another
function machine(id) { look = null; if (st().machines[id]?.kind === 'bench') { show(bagSheet); benchId = id; openSig = ''; return bagSheet(); } show(() => {
  const s = st(), m = s.machines[id]; if (!m) return close(); const M = R.MACHINES[m.kind], away = btn('act alt', 'Pick up', () => { send({ t: 'unmachine', id }); close(); });
  const metals = R.TRIMS.includes(m.kind) ? Object.keys(R.LOOKS).filter(k => S.unlocked(s, R.RECIPES[k])) : [], trim = () => metals.length ? el('div', 'trim', el('b', '', 'Metal trim'), el('small', '', `One bar, just for looks.${m.kind === 'fence' ? ' Fences that touch change together.' : ''}`), el('div', 'swatches', ...['', ...metals].map(k => { const b = btn('pick', k ? '' : 'Plain', () => send({ t: 'trim', id, look: k }), !!k && m.look !== k && S.have(s, k, me()) < 1); if (k) b.append(img(k, '')); b.ariaLabel = k ? R.ITEMS[k].name.replace(' bar', '') + ' trim' : 'No trim'; if (k) b.dataset.tip = k; b.ariaPressed = (m.look || '') === k; return b; }))) : null;
  if (m.box) {
    if (again('box' + m.look + !!m.sorted + JSON.stringify(m.box) + (s.bag || []).join() + carried())) return; const b = s.bag || [], move = (i, out) => () => send({ t: 'stow', id, item: i, ...(out ? { out: true } : {}) }), list = Object.keys(m.box), sc = $('sheet').scrollTop, inside = m.sorted ? list.sort(R.byKind) : list;
    const cell = (i, n, out) => { const c = btn('cell' + (i ? '' : ' none'), '', i ? move(i, out) : () => {}); if (i) { fill(c, i, n); c.dataset.tip = i; } c.ariaLabel = i ? `${out ? 'Take' : 'Store'} ${R.ITEMS[i].name}` : 'Empty slot'; return c; }, grid = (l, len, out) => el('div', 'grid', ...Array.from({ length: len }, (_, k) => cell(l[k], out ? m.box[l[k]] : s.inv[l[k]], out)));
    sheet(M.name, 'Tap something to move it. Crafting close by can use what is in here.', el('div', 'pack box', grid(inside, R.SLOTS, true)), el('div', 'line', 'Keep this chest sorted', btn('pick', m.sorted ? 'On' : 'Off', () => send({ t: 'sort', id, on: !m.sorted }))), el('div', 'line', 'Your bag', sortBag()), el('div', 'pack', grid(b.slice(R.HOT), R.SLOTS - R.HOT), Object.assign(grid(b, R.HOT), { className: 'grid hot' })), el('div', 'row', btn('act alt', inside.length ? 'Empty it to pick it up' : 'Pick up', () => { send({ t: 'unmachine', id }); close(); }, inside.length)), trim()); $('sheet').scrollTop = sc; return;
  }
  // The next, better version of a machine, or what it takes to learn it.
  const U = S.upgradeOf(m), V = S.statOf(m), better = () => U && S.unlocked(s, U) ? el('div', 'part', img(m.kind + ((m.v | 0) + 2), ''), el('div', '', el('b', '', U.name), el('small', '', M.v[(m.v | 0) + 1].does), cost(U.cost)), btn('act', 'Improve', () => send({ t: 'upgrade', id }), !S.canPay(s, U.cost, me()))) : U ? el('p', 'more', S.taught(s, U.plans) ? `It can become a ${U.name[0].toLowerCase() + U.name.slice(1)}, with something found farther out.` : `Beat ${bossName(U.plans)} to learn how to make it better.`) : null;
  if (m.kind === 'trough') {
    const A = R.ANIMALS[m.animal], n = Math.min(R.HAY - m.hay, S.have(s, 'wheat', me())), grass = S.grassBy(s, m), out = R.ITEMS[A.out].name.toLowerCase(), left = S.stored(m); if (again('h' + [m.animal, m.n, m.hay, left, grass >= R.GRASS].join() + carried())) return;
    const say = grass < R.GRASS ? 'They need more grass beside the trough.' : !m.hay ? (m.n ? 'Out of wheat. They wait, and nothing is lost.' : 'Put wheat in and they will come.') : m.n < R.HERD ? (m.n ? `${m.n} of ${R.HERD} here. More are on the way.` : 'The first one is on its way.') : left >= M.cap ? `It is full of ${out}. Walk by to collect.` : `All ${R.HERD} are here. Each ${out === 'egg' ? 'egg' : 'bit of ' + out} takes one wheat.`;
    return sheet(M.name, 'Pick who comes to live here. Fences keep them in.', el('div', 'picks', ...Object.keys(R.ANIMALS).filter(k => S.unlocked(s, R.ANIMALS[k])).map(k => { const b = btn('pick', '', () => send({ t: 'animal', id, kind: k })); b.append(img(k, ''), el('span', '', R.ANIMALS[k].name)); b.ariaPressed = m.animal === k; return b; })), el('div', 'item', img('wheat', ''), el('p', '', el('b', '', `${m.hay} of ${R.HAY} wheat. `), say)), el('div', 'row', btn('act', 'Add 1 wheat', () => send({ t: 'feed', id, n: 1 }), n < 1), btn('act', n > 1 ? `Add ${n} wheat` : 'Add all', () => send({ t: 'feed', id, n }), n < 2)), el('div', 'row', away));
  }
  if (m.kind === 'dynamo') {
    const fed = Object.values(s.machines).filter(o => S.cooks(o) && S.statOf(o).volts && Math.hypot(o.x - m.x, o.y - m.y) <= V.range).length, n = Math.min(R.FUEL - (m.fuel || 0), S.have(s, 'coal', me())); if (again('d' + m.v + m.fuel + fed + carried())) return;
    return sheet(S.nameOf(m), V.does, el('div', 'item', img('coal', ''), el('p', '', el('b', '', `${m.fuel || 0} of ${R.FUEL} coal. `), fed ? `Wired to ${fed} electric machine${fed > 1 ? 's' : ''}. It only burns coal while they work.` : 'Nothing electric is close enough yet. Improve a furnace to make it electric.')), el('div', 'row', btn('act', 'Add 1 coal', () => send({ t: 'fuel', id, n: 1 }), n < 1), btn('act', n > 1 ? `Add ${n} coal` : 'Add all', () => send({ t: 'fuel', id, n }), n < 2)), better(), el('div', 'row', away));
  }
  if (m.kind === 'pipe') {
    const L = S.lineOf(s, m), n = {}; for (const o of L.ends) n[S.nameOf(o)] = (n[S.nameOf(o)] || 0) + 1; const l = Object.keys(n).map(k => n[k] > 1 ? `${n[k]} \u00d7 ${k}` : k).join(', '), box = L.ends.some(o => o.box); if (again('p' + L.pipes.length + l)) return;
    return sheet('Pipe', M.blurb, el('p', '', el('b', '', l ? 'On this line: ' : 'Nothing joined yet. '), l ? l + '.' : 'Put it right beside a chest or a machine.'), l && !box ? el('p', '', 'It needs a storage chest before anything can move.') : null, box ? el('small', '', `Furnaces and pots on it make the recipe you picked, and rest once the chests hold ${R.PIPE_KEEP} of it. Turn loading on or off in each one.`) : null, el('div', 'row', away));
  }
  if (S.cooks(m)) {
    const P = S.powerOf(s, m), rate = R.HASTE[P.volts], cool = h => h && !P.can ? el('p', '', el('b', '', 'Not hot enough. '), 'Iron melts far above copper and tin, so this needs an electric pot. Improve it below.') : h && !P.volts ? el('p', '', el('b', '', 'Waiting for power. '), 'Steel needs current the whole time it melts.') : null, volts = !P.can ? null : el('div', 'item', drawn('hammer', view.art.dynamo[P.volts ? 1 : 0]), el('p', '', el('b', '', P.volts ? `Running at ${R.VOLTS[P.volts]} volts, ${rate} times as fast. ` : m.kind === 'pot' ? 'No power. Bronze still mixes at its old speed, steel waits. ' : 'No power, so it works at its old speed. '), P.volts ? (P.volts < P.can ? `It could take ${R.VOLTS[P.can]} with a better dynamo.` : P.gives > P.can ? `The dynamo gives ${R.VOLTS[P.gives]}. A better one of these could use it.` : '') : 'Put a dynamo close by and feed it coal.'));
    const at = m.queue && R.RECIPES[look] ? look : m.recipe, r = R.RECIPES[at]; if (!again('f' + m.v + P.volts + P.gives + at + m.recipe + m.queue + JSON.stringify(m.next || 0) + (m.batch || 0) + m.auto + carried())) {
      const n = Math.min(50 - S.loaded(m), ...Object.keys(r.in).map(i => Math.floor(S.have(s, i, me()) / r.in[i]))), kite = m.kind === 'furnace' && Object.values(s.machines).some(k => k.kind === 'kite'), line = S.lineOf(s, m)?.ends.some(o => o.box);
      sheet(S.nameOf(m), m.queue ? '' : `Choose what to ${m.kind === 'pot' ? 'mix' : 'smelt'}, then load it. Come back to collect.`, el('div', 'picks', ...Object.keys(R.RECIPES).filter(k => (R.RECIPES[k].at || 'furnace') === m.kind && S.unlocked(s, R.RECIPES[k])).map(k => { const b = btn('pick', '', () => { look = k; send({ t: 'recipe', id, recipe: k }); openSig = ''; open(); }); b.append(img(R.RECIPES[k].out), el('span', '', R.RECIPES[k].name)); b.ariaPressed = at === k; if (m.queue && m.recipe === k) b.append(el('i', 'busy')); return b; })),
        el('p', '', r.n || (r.out === 'glass' && S.helped(s, 'sill')) ? `Makes ${r.n || 2}. Each load takes` : 'Each one takes'), cost(r.in), cool(r.hot), m.queue ? el('div', '', el('div', 'bar', el('i')), el('small', '', `Making ${R.RECIPES[m.recipe].name.toLowerCase()}: ${m.queue} left, about ${Math.ceil(((m.queue - 1) * R.RECIPES[m.recipe].secs + m.left || R.RECIPES[m.recipe].secs) / rate)} seconds.${m.next?.length ? ' Then ' + m.next.map(o => `${o.n} ${R.RECIPES[o.r].name.toLowerCase()}`).join(', ') + '.' : ''}`)) : null,
        el('div', 'row', btn('act', m.queue ? 'Load 1 more' : 'Load 1', () => send({ t: 'load', id, n: 1, recipe: at }), n < 1 || (r.hot && !P.can)), m.queue && m.batch > 1 ? btn('act alt', 'Cancel', () => { send({ t: 'cancel', id }); look = null; }) : btn('act', n > 1 ? `Load ${n}` : 'Load all', () => send({ t: 'load', id, n, recipe: at }), n < 2 || (r.hot && !P.can))), kite || line ? el('div', 'line', `${line ? (kite ? 'Pipes and kites' : 'Pipes') : 'Kite posts'} load this ${m.kind === 'pot' ? 'pot' : 'furnace'}`, btn('pick', m.auto ? 'On' : 'Off', () => send({ t: 'auto', id, on: !m.auto }))) : null, volts, better(), el('div', 'row', away));
    } const bar = $('sheet').querySelector('.bar i'); if (bar) bar.style.width = (m.queue && m.left > 0 ? (1 - m.left / R.RECIPES[m.recipe].secs) * 100 : 0) + '%'; return;
  }
  if (m.kind === 'lava' || m.kind === 'ice') { if (again('w' + s.made)) return; const nm = m.kind === 'lava' ? 'Lava' : 'Spring'; return sheet(nm, s.made ? 'Part of your stone generator. Scoop it up to move it.' : M.blurb, el('div', 'row', btn('act alt', 'Scoop it up', () => { send({ t: 'unmachine', id }); close(); }))); }
  if (M.travel) {
    const by = Math.hypot(m.x + .5 - me().x, m.y + .5 - me().y) <= 3, l = S.stops(s, id); if (again('t' + by + l.length)) return; const names = {}; return sheet(M.name, l.length ? (by ? 'Where to?' : 'Walk up to it to travel.') : `Build another ${M.name.toLowerCase()} somewhere else, and you can travel between them. ${M.blurb}`, ...l.sort((a, b) => a.y - b.y).map(o => { let n = S.placeName(o.x, o.y); names[n] = (names[n] || 0) + 1; if (names[n] > 1) n += ' ' + names[n]; const b = btn('go', '', () => send({ t: 'travel', id, to: o.id }), !by); b.append(img(m.kind, ''), n); return b; }), el('div', 'row', away));
  }
  if (again('m' + m.v + m.look + S.stored(m) + (U || metals.length ? carried() : ''))) return;
  sheet(S.nameOf(m), (V.does || M.blurb) + (m.kind === 'picker' ? ` It holds ${S.stored(m)} of ${S.capOf(s, m)}.` : ''), better(), trim(), el('div', 'row', away));
}); }
// Someone on an island. They talk, Wick listens.
function person(id) { if (!st().people[id]) send({ t: 'help', id }); show(() => {
  const s = st(), P = R.PEOPLE[id], q = S.askOf(s, id), im = img('hand', ''); if (again('p' + JSON.stringify([s.people[id], q?.parts]))) return; im.src = view.art.people[id][0].toDataURL();
  const n = Object.keys(R.PEOPLE).filter(i => S.helped(s, i)).length; if (!q) return sheet(P.name, '', el('div', 'item', im, el('p', '', P.thanks)), el('p', '', el('b', '', 'Helped. '), P.gift));
  const got = q.A.bring ? cost(q.A.bring) : el('span', 'cost', el('span', q.ready ? 'ok' : 'no', `${Math.min(q.parts[0][0], q.parts[0][1])}/${q.parts[0][1]}`));
  sheet(`${P.name}, ${P.job}`, '', el('div', 'item', im, el('p', '', q.A.say)), got, el('p', '', `Favour ${q.step + 1} of ${q.of}. When all are done: ${P.gift}` + (n % 2 ? ' Wick gains a heart too.' : '')), el('div', 'row', btn('act', q.A.bring ? 'Give' : 'Done', () => send({ t: 'help', id, give: true }), !q.ready)));
}); }
// The stairs Wick is standing by, if they lead anywhere.
function ways() { const p = me(), F = S.floorOf(p); if (!F) return null; const q = S.STAIRS[F.mine + F.floor], by = ([a, b]) => Math.hypot(a + .5 - p.x, b + .5 - p.y) < 1.8; return by(q.up) ? { m: F.mine, to: 0 } : F.floor < R.FLOORS && S.mineOf(st(), F.mine).done >= F.floor && by(q.down) ? { m: F.mine, to: F.floor + 1 } : null; }
const opens = o => o.tool ? 'a ' + R.TOOLS[o.tool].name.toLowerCase() : o.sword || o.blade ? 'the ' + R.SWORDS[o.blade].name.toLowerCase() : 'the crucible to be open';
// A hidden place: what it needs, or the picture inside.
const shown = n => { const c = el('canvas', 'board'), q = picture(n); c.width = q.width; c.height = q.height; c.getContext('2d').drawImage(q, 0, 0); c.style.width = '336px'; c.style.cursor = 'default'; c.setAttribute('role', 'img'); c.ariaLabel = `Picture ${n + 1} of 10`; return c; };
const wants = N => N.tool ? 'It would take a ' + R.TOOLS[N.tool].name.toLowerCase() + ' to get in.' : N.sword ? `Only ${/^[aeiou]/i.test(R.SWORDS[N.sword].name) ? 'an' : 'a'} ${R.SWORDS[N.sword].name.toLowerCase()} would cut through.` : N.beat ? 'It is shut from the inside. Whatever put the beacon out has to go first.' : N.won ? 'It has no keyhole. It is waiting for the beacon to shine.' : N.near === 'dock' ? 'Too heavy to lift by hand. A ferry dock close by could haul it up.' : 'Something shy lives here. It would only come out to the light of a lantern gate close by.';
function secret(id) { if (!st().secrets[id] && S.secretOpen(st(), id)) send({ t: 'secret', id }); show(() => {
  const s = st(), C = R.SECRETS[id], got = s.secrets[id], n = Object.keys(s.secrets).length; if (again('sec' + got + n + me().scarf)) return; if (!got) return sheet(C.name, wants(C.need));
  sheet(C.name, '', shown(C.pic), el('p', '', el('b', '', C.scarf + ' scarf. '), `Picture ${n} of 10 found.`), el('div', 'row', btn('act', me().scarf === id ? 'Wearing it' : 'Wear the scarf', () => { send({ t: 'scarf', id }); view.cheer(ME, 1.4); }, me().scarf === id), btn('act alt', 'All pictures', gallery)));
}); }
// Every picture found so far, in the order it happened, and the scarves that came with them.
function gallery() { show(() => {
  const s = st(), ids = Object.keys(R.SECRETS).sort((a, b) => R.SECRETS[a].pic - R.SECRETS[b].pic), n = Object.keys(s.secrets).length, on = me().scarf || ''; if (again('gal' + n + on)) return;
  const dot = (id, name, tone) => { const b = btn('dye', '', () => send({ t: 'scarf', id: id || null })); b.style.background = `linear-gradient(${tone[2]} 0 30%, ${tone[1]} 30% 72%, ${tone[0]} 72%)`; b.ariaPressed = on === id; b.ariaLabel = name + ' scarf'; return b; };
  sheet('Pictures', n < 10 ? `${n} of 10 found. The rest are hidden on islands you have already walked.` : 'All ten found.', el('div', 'photos', ...ids.map(id => s.secrets[id] ? shown(R.SECRETS[id].pic) : el('div', 'blank', '?'))), el('h3', '', 'Scarf'), el('div', 'dyes', dot('', 'Coral', ['#b83a3a', '#e85b45', '#ff8d63']), ...ids.filter(id => s.secrets[id]).map(id => dot(id, R.SECRETS[id].scarf, R.SECRETS[id].tone))));
}); }
function hatch(m) { show(() => {
  const s = st(), M = R.MINES[m], q = S.mineOf(s, m), ok = S.hatchOpen(s, m); if (again('mine' + ok + q.done)) return;
  if (!ok) return sheet(M.name, `The hatch is stuck fast. It needs ${opens(M.opens)}.`); const go = n => () => { send({ t: 'stairs', m, to: n }); close(); }, jobs = [`Beat ${R.FLOOR[1].beat} creatures`, `Make a ${R.FOES[M.foes[1]].name.toLowerCase()} break the cracked wall`, `Beat ${M.elite}`];
  sheet(M.name, q.done >= R.FLOORS ? 'It is quiet now. The geodes still grow back, and creatures still wander in.' : 'Three floors down. You can climb out at any time, and finished floors stay finished.', ...jobs.map((j, i) => { const n = i + 1, b = btn('go', '', go(n), n > q.done + 1); b.append(el('b', '', 'Floor ' + n), q.done >= n ? 'Done' : j); return b; }));
}); }
// A shrine: three rooms, one after another. An unfinished room waits exactly as you left it.
const rooms = {}; let board = null;
// A finished shrine's switch: calm or lively.
const calmSwitch = id => { const H = R.SHRINES[id], on = !!st().calm[id], n = R.ISLANDS[H.calms].name; return el('div', 'line', `Calm ${n.replace(/^The /, 'the ')}`, btn('pick', on ? 'On' : 'Off', () => send({ t: 'calm', id, on: !on }))); };
function shrine(id) {
  const H = R.SHRINES[id], K = Z.KINDS[H.kind]; let q = null, cv = null, cap = null, last = 0;
  const fresh = n => rooms[id] = { n, moves: [], hist: [Z.begin(H.kind, n)], v: {}, done: false };
  const play = m => { if (!q || q.done || m == null) return; const s = q.hist.at(-1), n = K.move(s, m); if (!n) { fx('clunk', 'no'); return; } q.moves.push(m); q.hist.push(n); fx({ push: 'tile', slide: 'dash', stroke: 'plant', pour: 'water' }[H.kind] || 'tap', 'tap'); if (K.done(n)) { q.done = true; send({ t: 'shrine', id, moves: q.moves }); openSig = ''; } };
  const back = () => { if (q.done || !q.moves.length) return; q.moves.pop(); q.hist.pop(); q.v.pick = null; };
  show(() => {
    const s = st(), n = s.shrines[id] || 0; q = rooms[id]; if (!q || (!q.done && q.n !== n)) { if (n >= R.ROOMS) q = null; else q = fresh(n); }
    if (again('shrine' + id + n + !!s.calm[id] + (q ? q.n + '' + q.done : ''))) return;
    if (!q) { board = null; const im = img('hand', ''); im.src = view.art.shrine(id)[3].toDataURL(); return sheet(H.name, '', el('div', 'item', im, el('p', '', el('b', '', 'Its light is awake. '), H.gift)), calmSwitch(id), el('small', '', 'Leave it off when you need what creatures drop. Every finished shrine\u2019s switch is on the Skills page too.')); }
    const [w, h] = Board.sizeOf(H.kind, q.hist[0]), k = Math.min(3.2, 336 / w, 330 / h); cv = el('canvas', 'board'); cv.width = w; cv.height = h; cv.style.width = w * k + 'px'; cv.style.height = 'auto'; cv.ariaLabel = K.say; let from = null;
    cv.onpointerdown = e => { from = [e.clientX, e.clientY]; e.preventDefault(); }; cv.onpointerup = e => { if (!from) return; const dx = e.clientX - from[0], dy = e.clientY - from[1], b = cv.getBoundingClientRect(), walks = H.kind === 'push' || H.kind === 'slide', far = Math.hypot(dx, dy) > 22; from = null; if (far && walks) return play(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : dy > 0 ? 2 : 0); play(Board.tapped(H.kind, q.hist.at(-1), (e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height, q.v)); };
    cap = H.kind === 'pour' ? el('p', 'pools', ...q.hist[0].cap.map(() => el('b', ''))) : null; if (cap) cap.style.width = w * k + 'px';
    const end = q.n + 1 >= R.ROOMS; sheet(H.name, q.done ? (end ? '' : 'The stones hum. That room is done.') : `Room ${q.n + 1} of ${R.ROOMS}. ${K.say}`, cv, cap, q.done && end ? el('p', '', el('b', '', 'Its light is awake. '), H.gift) : null, q.done && end && S.blessed(s, id) ? calmSwitch(id) : null, el('div', 'row', ...(q.done ? [btn('act', end ? 'Done' : 'Next room', () => { delete rooms[id]; openSig = ''; end ? close() : open(); })] : [btn('act alt', 'Undo', () => back()), btn('act alt', 'Start over', () => { fresh(q.n); q = rooms[id]; })])), q.done ? null : el('small', '', `Finish all three rooms: ${H.gift}`));
    const mine = board = { play, walks: H.kind === 'push' || H.kind === 'slide' }; last = performance.now(); const frame = now => { if (board !== mine || !cv.isConnected) { if (board === mine) board = null; return; } const s = q.hist.at(-1); Board.draw(cv.getContext('2d'), H.kind, s, now / 1000, Math.min(.05, (now - last) / 1000), q.v, q.done); last = now; if (cap) [...cap.children].forEach((e, i) => { const x = `${s.a[i]}/${s.cap[i]}`; if (e.textContent !== x) e.textContent = x; }); requestAnimationFrame(frame); }; requestAnimationFrame(frame);
  });
}
// The map: tap an island for its name. Wick is the gold dot, the goal the red one.
let mapPick = null;
function mapSheet() {
  mapPick = null; let box, cv, note, base, at = 0; const tags = [];
  show(() => {
    const s = st(), p = me(), F = S.floorOf(p), wick = F ? S.HATCH[F.mine].map(v => v + .5) : [p.x, p.y], fresh = !again('map');
    if (fresh || performance.now() - at > 700) { base = Chart.chart(s); at = performance.now(); }
    if (fresh) { cv = el('canvas', ''); box = el('div', 'chart', cv); note = el('small', '', ''); sheet('Map', '', box, note, el('div', 'key', el('i', 'me'), 'Wick', el('i', 'aim'), 'Goal', el('i', 'fire'), 'Beacon')); }
    const wide = box.clientWidth, tall = Math.min(innerHeight * .56, innerHeight - 280), k = Math.max(3, Math.min(7, Math.min(wide / base.w, tall / base.h))), w = Math.round(base.w * k), h = Math.round(base.h * k), q = Math.min(2, devicePixelRatio || 1), sig = [base.x, base.y, w, h].join();
    const X = x => (x - base.x) * k, Y = y => (y - base.y) * k; box.style.maxHeight = Math.max(120, tall) + 'px';
    if (cv.dataset.s !== sig || cv.width !== Math.round(w * q)) { cv.width = Math.round(w * q); cv.height = Math.round(h * q); cv.style.width = w + 'px'; cv.style.height = h + 'px'; cv.dataset.s = sig; if (fresh) { box.scrollLeft = X(wick[0]) - wide / 2; box.scrollTop = Y(wick[1]) - box.clientHeight / 2; } }
    const g = cv.getContext('2d'); g.setTransform(q, 0, 0, q, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(base.cv, base.x, base.y, base.w, base.h, 0, 0, w, h);
    const dot = (x, y, r, c) => { x = Math.round(X(x)); y = Math.round(Y(y)); g.fillStyle = '#221c32'; g.fillRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); }, pulse = Math.sin(performance.now() / 260) > 0;
    const spots = [], list = Chart.places(s); dot(R.BEACON.x + .5, R.BEACON.y + .5, 3, '#fff1c4');
    const aim = ui.goal?.at; if (aim) { const x = Math.max(base.x + 2, Math.min(base.x + base.w - 2, aim.x + .5)), y = Math.max(base.y + 2, Math.min(base.y + base.h - 2, aim.y + .5)); dot(x, y, pulse ? 5 : 4, '#f0694a'); }
    for (const I of list) for (const [n, o] of I.ores.entries()) { const z = 16, x = Math.round(X(I.x) + (n - (I.ores.length - 1) / 2) * (z + 1) - z / 2), y = Math.round(Y(I.y) - z / 2); g.drawImage(view.art.icons[o] || [view.art[o]].flat()[0], x, y, z, z); }
    for (const id in s.players) if (id !== ME && !S.floorOf(s.players[id])) dot(s.players[id].x, s.players[id].y, 3, '#35b3a6'); dot(...wick, pulse ? 5 : 4, '#ffcf6b');
    // Names, unless one would sit on another. Those answer to a tap.
    g.font = '400 18px "Jersey 15", sans-serif'; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#221c32';
    for (const I of list) { const m = g.measureText(I.name).width / 2 + 3, x = Math.max(m, Math.min(w - m, X(I.x))), y = Math.max(16, Y(I.y - (R.ISLANDS[I.id].ry || 4)) - 3), r = [x - m, y - 14, x + m, y + 3]; if (spots.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) continue; spots.push(r); g.strokeText(I.name, x, y); g.fillStyle = I.known ? '#fff6da' : '#ffcf6b'; g.fillText(I.name, x, y); }
    g.font = '400 16px "Jersey 15", sans-serif'; for (const I of list) if (I.ores.length) { const n = (I.ores.length > 1 ? I.ores.filter(o => o !== 'coal') : I.ores).map(o => R.ITEMS[o].name.replace(/ ore$/, '')).join(', '), m = g.measureText(n).width / 2 + 3, x = Math.max(m, Math.min(w - m, X(I.x))), y = Math.min(h - 4, Y(I.y + 1) + 20), r = [x - m, y - 12, x + m, y + 3]; if (spots.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) continue; spots.push(r); g.strokeText(n, x, y); g.fillStyle = '#b5ecf2'; g.fillText(n, x, y); }
    cv.onclick = e => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left) / k + base.x, y = (e.clientY - b.top) / k + base.y, near = list.map(I => [Math.hypot(I.x - x, I.y - y) - (R.ISLANDS[I.id].rx || 4), I]).filter(o => o[0] < 3).sort((a, z) => a[0] - z[0])[0]; mapPick = near ? near[1].id : null; Snd.play('tap'); };
    const P = mapPick && R.ISLANDS[mapPick]; note.textContent = !P ? 'Shows what the beacon\u2019s light reaches and where you have been. Little rocks mark ore on islands you have reached. Tap one for its name.' + (h > box.clientHeight + 4 || w > wide + 4 ? ' Drag or scroll for the rest.' : '') : s.found[mapPick] ? P.name + (Chart.ores(mapPick).length ? '. Here: ' + Chart.ores(mapPick).map(o => R.ITEMS[o].name.toLowerCase()).join(', ') + '.' : '. No ore here.') : 'An island you have not reached yet.';
  });
}
// The Guard button: only with a buckler on, and only when something is near.
const canGuard = () => started && !open && S.wears(st(), me(), 'shield') && !me().ride && st().foes.some(f => f.st !== 'sleep' && Math.hypot(f.x - me().x, f.y - me().y) < R.SHIELD.near + (R.FOES[f.kind].size || 0));
function guardButton() { const b = $('guardb'), on = canGuard(), wait = S.wears(st(), me(), 'shield') ? Math.min(1, (st().time - (me().guardAt ?? -99)) / R.SHIELD.again) : 1; if (b.hidden === !!on) b.hidden = !on; if (on) { b.classList.toggle('wait', wait < 1); b.style.setProperty('--w', Math.round(wait * 20) * 5 + '%'); } }
$('guardb').addEventListener('pointerdown', e => { e.preventDefault(); send({ t: 'guard' }); });
$('mapb').onclick = () => { Snd.play('tap'); open ? close() : mapSheet(); };
function skills() { show(() => {
  const p = me(); if (again('sk' + JSON.stringify(p.skills) + S.lamps(st()) + Object.keys(st().calm))) return; const L = S.lampsOf(st()), nb = Object.keys(R.LAMPS).find(k => S.dim(st(), k)); sheet('Skills', 'Do a thing by hand to get better at it. Every level is a new ability.', ...Object.entries(R.SKILLS).map(([k, K]) => {
    const l = S.levelOf(p, k), a = R.LEVELS[l - 1] || 0, b = R.LEVELS[l], bar = el('div', 'bar', el('i')); bar.firstChild.style.width = (b ? (p.skills[k] - a) / (b - a) * 100 : 100) + '%';
    return el('div', 'skill', img(k, ''), el('div', '', el('h3', '', l ? `${K.name} ${l}` : K.name), bar, l < K.gets.length ? el('p', '', el('b', '', 'Next: ' + K.gets[l][0] + '. '), K.gets[l][1] + (p.skills[k] ? '' : ' ' + K.how)) : null, ...K.gets.slice(0, l).reverse().map(([n, d]) => el('p', 'has', el('b', '', n + '. '), d)))); }), el('div', 'skill', img('lamp', ''), el('div', '', el('h3', '', `Lamps ${S.lamps(st())} of ${S.LAMPS_ALL}`), el('p', '', `People helped ${L.people} of ${Object.keys(R.PEOPLE).length}, shrines finished ${L.shrines} of ${Object.keys(R.SHRINES).length}, mines cleared ${L.mines} of ${Object.keys(R.MINES).length}.`), el('p', '', nb ? `${R.FOES[nb].name} wakes for ${R.LAMPS[nb]}.` : 'Every boss will wake for you now.'))), ...(L.shrines ? [el('h3', '', 'Shrine switches'), ...Object.keys(R.SHRINES).filter(id => S.blessed(st(), id)).map(calmSwitch)] : []), el('div', 'row', btn('act alt', `Pictures found: ${Object.keys(st().secrets).length} of 10`, gallery)));
}); }
$('skills').onclick = () => { Snd.play('tap'); open ? close() : skills(); };
// The name of the song, kept up to date while the menu is open.
function playing() { const b = el('span', 'song'), show = () => { const n = Snd.nowPlaying?.(); b.textContent = !Snd.vol.music ? 'Music is off' : n?.name || (typeof n === 'string' && n) || 'Up next: ' + Snd.upNext().name; if (b.isConnected) setTimeout(show, 500); }; show(); setTimeout(show, 60); return el('div', 'line', 'Now playing', b); }
function settings() { show(() => {
  if (again('set' + Snd.vol.sound + Snd.vol.music)) return; const tog = k => btn('pick', Snd.vol[k] ? 'On' : 'Off', () => { Snd.vol[k] = !Snd.vol[k]; try { localStorage.setItem('cloudwick.' + k, Snd.vol[k] ? 1 : 0); } catch {} });
  const box = document.createElement('textarea'); box.id = 'code'; box.placeholder = 'Paste a save code here'; box.ariaLabel = 'Save code'; box.spellcheck = false; const note = el('small', '', 'A save code moves your world to another device.');
  let sure = 0; sheet('Settings', '', document.createElement('claude-share'), Net.row(), el('div', 'line', 'Sound', tog('sound')), el('div', 'line', 'Music', tog('music')), playing(), el('p', '', 'On a computer: WASD or arrows to walk, click to mine and place, 1 to 7 for the hotbar, E for the bag, Space to mine what is closest, K for skills, Esc for this menu.'), ...(host.remote ? [] : [box,
    el('div', 'row', btn('act alt', 'Copy my code', async () => { const c = btoa(unescape(encodeURIComponent(pack(st())))); box.value = c; try { await navigator.clipboard.writeText(c); note.textContent = 'Copied.'; } catch { box.select(); note.textContent = 'Select the code above and copy it.'; } }),
      btn('act alt', 'Load this code', () => { let w; try { w = unpack(decodeURIComponent(escape(atob(box.value.trim())))); } catch {} if (!w) { let old; try { old = JSON.parse(decodeURIComponent(escape(atob(box.value.trim())))).s.v === 1; } catch {} note.textContent = old ? 'That code is from before the skyblock start, so it cannot load here. Your world is unchanged.' : 'That code does not look right. Your world is unchanged.'; return; } begin(w.s); save(); close(); toast('World loaded'); })), note,
    el('div', 'row', btn('act', 'Start a new world', b => { if (!sure++) { b.textContent = 'Erase this world?'; return; } local.clear(); begin(S.newWorld()); save(); close(); }))]));
}); }
$('gear').onclick = () => { Snd.play('tap'); open ? close() : settings(); }; $('goal').onclick = () => { Snd.play('tap'); ui.goal?.craft ? show(bagSheet) : beacon(); };
function ending() { const s = st(), n = R.ISLETS.filter(i => s.gifts[i.id]).length, m = Math.round(s.stats.wonAt / 60); show(() => { if (again('end')) return; sheet('The beacon is lit', '', el('div', 'item', img('wick', ''), el('p', '', 'Wick\u2019s flame burns tall again. Far off, two more lights answer.')), el('div', 'line', 'Time', `${m} ${m === 1 ? 'minute' : 'minutes'}`), el('div', 'line', 'Land placed', String(s.stats.placed)), el('div', 'line', 'Gifts found', `${n} of ${R.ISLETS.length}`), el('div', 'row', btn('act', 'Keep building', close))); }); }
function welcomeBack(gain, secs) { const l = Object.entries(gain); if (!l.length || secs < 60) return; show(() => { if (again('back')) return; const c = el('span', 'cost'); for (const [i, n] of l) c.append(el('span', 'ok', img(i), '+' + n)); sheet('While you were away', 'Wick dozed, and the machines tidied up a little.', c, el('div', 'row', btn('act', 'Carry on', close))); }); }

// ---------- input
const hi = $('high'), keys = {}; let ptr = null, dir = [0, 0];
const solid = (s, x, y) => { const n = s.nodes[S.key(x, y)]; return S.isBeacon(x, y) || (n?.k && n.t <= 0 && n.k !== 'bush') || Object.values(s.machines).some(m => m.x === x && m.y === y && !R.MACHINES[m.kind].flat); };
// The shortest walk to the first tile where done(x, y) is true, going around blocks when it can.
function route(done) {
  const s = st(), p = me(), a = [Math.floor(p.x), Math.floor(p.y)];
  for (const round of [1, 0]) { const from = new Map([[S.key(...a), null]]), q = [a]; while (q.length) { const c = q.shift(); if (done(c[0] + .5, c[1] + .5)) { const o = []; for (let k = c; k; k = from.get(S.key(...k))) o.unshift([k[0] + .5, k[1] + .5]); return o; } for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = c[0] + i, y = c[1] + j, k = S.key(x, y); if (from.has(k) || !S.tileAt(s, x, y) || S.isBeacon(x, y) || (round && solid(s, x, y))) continue; from.set(k, c); q.push([x, y]); } } }
}
function walkTo(done, then, aim) { const p = me(); if (done(p.x, p.y)) { ui.path = null; return then?.(); } const pts = route(done); if (!pts) return toast('Build a way there first'); ui.path = { pts, done, then, aim, far: 1e9, slow: 0 }; }
const clear = (s, x, y, [u, v]) => { const n = Math.ceil(Math.hypot(u - x, v - y) * 5); for (let i = 1; i <= n; i++) { const a = x + (u - x) * i / n, b = y + (v - y) * i / n; for (const [c, d] of [[-.24, -.24], [.24, -.24], [-.24, .24], [.24, .24]]) if (!S.tileAt(s, Math.floor(a + c), Math.floor(b + d)) || solid(s, Math.floor(a + c), Math.floor(b + d))) return false; } return true; };
function follow(dt) {
  const P = ui.path, p = me(), end = () => { ui.path = null; P.then?.(); return [0, 0]; }; if (P.done(p.x, p.y) && P.then) return end();
  while (P.pts.length > 1 && clear(st(), p.x, p.y, P.pts[1])) P.pts.shift(); const [x, y] = P.pts[0], dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy); if (l < .14) { P.pts.shift(); P.far = 1e9; return P.pts.length ? [dx, dy] : end(); }
  if (l < P.far - .02) { P.far = l; P.slow = 0; } else if ((P.slow += dt) > .7) { ui.path = null; if (P.done(p.x, p.y)) P.then?.(); return [0, 0]; } const q = Math.min(1, l * 4) / l; return [dx * q, dy * q];
}
// What is under the finger? The exact tile wins, then anything whose picture covers the spot.
function under(x, y) {
  const s = st(), tx = Math.floor(x), ty = Math.floor(y), ok = n => n?.k && (n.t <= 0 || n.gen), ms = Object.values(s.machines); if (ok(s.nodes[S.key(tx, ty)])) return { node: [tx, ty] };
  const f = s.foes.map(f => [Math.hypot(f.x - x, f.y - .4 - y), f]).sort((a, b) => a[0] - b[0])[0]; if (f && f[0] < 1.1 && !S.hidden(f[1])) return { foe: f[1] };
  const cave = S.floorOf(me()); if (cave) { const q = S.STAIRS[cave.mine + cave.floor], hit = ([a, b]) => Math.abs(a + .5 - x) < .9 && y > b - 1.4 && y < b + 1.2; if (hit(q.up)) return { way: q.up }; if (cave.floor < R.FLOORS && S.mineOf(s, cave.mine).done >= cave.floor && hit(q.down)) return { way: q.down }; }
  const pit = Object.keys(S.HATCH).find(m => Math.hypot(S.HATCH[m][0] + .5 - x, S.HATCH[m][1] + .5 - y) < .9); if (pit) return { pit };
  const old = Object.keys(S.SHRINE_AT).find(id => Math.abs(S.SHRINE_AT[id][0] + .5 - x) < 1 && y > S.SHRINE_AT[id][1] - 1.5 && y < S.SHRINE_AT[id][1] + 1.1); if (old) return { shrine: old };
  const who = Object.keys(S.SPOTS).find(id => Math.abs(S.SPOTS[id][0] + .5 - x) < .7 && y > S.SPOTS[id][1] - 1.1 && y < S.SPOTS[id][1] + 1); if (who) return { person: who };
  if (s.beds[S.key(tx, ty)]) return { bed: [tx, ty] }; const m = ms.find(m => m.x === tx && m.y === ty); if (m) return { m }; let best = null, bd = 9;
  for (let b = ty; b <= ty + 2; b++) for (let a = tx - 1; a <= tx + 1; a++) { const n = s.nodes[S.key(a, b)]; if (!ok(n) || n.gen) continue; const up = n.k === 'tree' ? 1.25 : .35, d = Math.abs(x - a - .5); if (d < .72 && y > b - up && y < b + 1.1 && d + b - y < bd) { bd = d + b - y; best = [a, b]; } }
  const hid = Object.keys(S.SECRET_AT).find(id => s.found[id] && Math.abs(S.SECRET_AT[id][0] + .5 - x) < .7 && y > S.SECRET_AT[id][1] - .3 && y < S.SECRET_AT[id][1] + 1.1); if (hid && !best) return { secret: hid };
  if (best) return { node: best }; if (Math.abs(x - R.BEACON.x - .5) < 1.2 && y > R.BEACON.y - 3.4 && y < R.BEACON.y + 1.1) return { beacon: 1 };
  for (const id in view.herds) for (const o of view.herds[id]) if (Math.abs(o.x + .5 - x) < .6 && y > o.y - .4 && y < o.y + 1.1) return { pet: o };
  const o = ms.find(m => !/lava|ice/.test(m.kind) && Math.abs(x - m.x - .5) < .7 && y > m.y - .8 && y < m.y + 1.1); return o ? { m: o } : null;
}
function mineAt([x, y]) { hold('tool'); const s = st(), n = s.nodes[S.key(x, y)], N = R.NODES[n.k]; if (!S.sealed(s, n.k) && N.tool > s.tool) return react([{ e: 'no', why: 'Needs ' + (N.tool === 1 ? 'a ' : '') + R.TOOLS[N.tool].name.toLowerCase() }]); walkTo((a, b) => S.inReach(s, { x: a, y: b }, x, y), () => send({ t: 'mine', x, y }), [x, y]); }
function garden([x, y]) {
  const s = st(), b = s.beds[S.key(x, y)], C = b.crop && R.CROPS[b.crop], go = a => walkTo((c, d) => S.inReach(s, { x: c, y: d }, x, y), () => send({ x, y, ...a }), [x, y]);
  if (!C) { const k = s.inv.seed ? 'wheat' : s.inv.melonseed ? 'melon' : null; return k ? go({ t: 'sow', kind: k }) : toast('Cut tall grass to find seeds'); } if (b.t <= 0) return go({ t: 'harvest' });
  if (S.levelOf(me(), 'farming') >= 2 && b.wet <= 0) return go({ t: 'water' }); const w = b.wet > 0 ? 3 : S.wet(s, x, y) ? 1 : R.DRY; toast(`${C.name}, ready in about ${Math.ceil(b.t / w / (s.gifts.seeds ? 2 : 1) / 5) * 5} seconds` + (w < 1 ? '. Water nearby would speed it up' : ''));
}
function use(u) { if (u.foe) { if (st().sword && !(ui.hold === 'sling' && R.SLINGS[S.held(st(), me(), 'sling')]?.tier >= R.FOES[u.foe.kind].blade)) { hold('sword'); if (me().aim) send({ t: 'hold', item: 'sword' + S.held(st(), me(), 'sword') }); } ui.path = null; ui.chase = u.foe.id; return send({ t: 'fight', id: u.foe.id }); } if (u.bed) return garden(u.bed); if (u.node) return mineAt(u.node); Snd.play('tap'); if (u.pet) { u.pet.love = 1.4; u.pet.wait = 2; return; } if (u.person) { const [a, b] = S.SPOTS[u.person]; return walkTo((c, d) => Math.hypot(c - a - .5, d - b - .5) < 2, () => person(u.person), [a, b]); } if (u.secret) { const [a, b] = S.SECRET_AT[u.secret]; return walkTo((c, d) => Math.hypot(c - a - .5, d - b - .5) < 1.8, () => secret(u.secret), [a, b]); } if (u.pit) return walkTo((c, d) => Math.hypot(c - S.HATCH[u.pit][0] - .5, d - S.HATCH[u.pit][1] - .5) < 1.6, () => hatch(u.pit), S.HATCH[u.pit]); if (u.way) return walkTo((c, d) => Math.hypot(c - u.way[0] - .5, d - u.way[1] - .5) < 1.7, () => { const w = ways(); if (w) send({ t: 'stairs', ...w }); }, u.way); if (u.shrine) { const [a, b] = S.SHRINE_AT[u.shrine]; return walkTo((c, d) => Math.hypot(c - a - .5, d - b - .5) < 2, () => shrine(u.shrine), [a, b]); } if (u.beacon) return beacon(); const { m } = u; if (m.kind === 'bench' || m.box || R.MACHINES[m.kind].travel) walkTo((a, b) => Math.hypot(a - m.x - .5, b - m.y - .5) < 2.4, () => machine(m.id), [m.x, m.y]); else machine(m.id); }
const spotAt = (wx, wy, near) => { const sp = view.spots(st(), me(), ui.build), x = Math.floor(wx), y = Math.floor(wy); return sp.find(q => q[0] === x && q[1] === y) || (near ? sp.map(q => [Math.hypot(q[0] + .5 - wx, q[1] + .5 - wy), q]).sort((a, b) => a[0] - b[0]).find(c => c[0] < .95)?.[1] : null); };
const place = q => send({ t: ui.build.cat, kind: ui.build.kind, x: q[0], y: q[1] });
// Too far from the edge? Walk to where the cast would reach, then throw.
function castAt(x, y) { const far = (a, b) => Math.hypot(a - x, b - y) < 4.6; if (far(me().x, me().y) || (st().drift && Math.hypot(st().drift.x - x, st().drift.y - y) < 2.2)) return send({ t: 'cast', x, y }); walkTo(far, () => send({ t: 'cast', x, y }), null); }
function tapAt(sx, sy) {
  if (open) return close(); const [x, y] = view.toWorld(sx, sy), tx = Math.floor(x), ty = Math.floor(y), s = st(), land = S.tileAt(s, tx, ty);
  if (ui.build?.cat === 'cast') { if (me().line) return send({ t: 'reel' }); const u = under(x, y); if (u) return use(u); if (!land || (s.drift && Math.hypot(s.drift.x - x, s.drift.y - y) < 2.2)) return castAt(x, y); }
  else if (ui.build) { const q = spotAt(x, y); if (q) return place(q); if (ui.build.cat === 'floor' && s.floors[S.key(tx, ty)] === ui.build.kind) return place([tx, ty]); const u = under(x, y); if (u) return use(u); const near = spotAt(x, y, true); if (near) return place(near); if (!land && ui.build.cat === 'tile') return place([tx, ty]); }
  else { const u = under(x, y); if (ui.hold === 'sword' && s.sword && !u?.foe && strike(x, y, 1.6)) return; if (u) return use(u); }
  if (land) { ui.chase = null; if (me().mine != null) send({ t: 'mine' }); walkTo((a, b) => Math.floor(a) === tx && Math.floor(b) === ty, null, [tx, ty]); }
}
// Holding still: on a block, mine it. On land you laid, break it. With something to place, lay a line.
function held() {
  if (!ptr || ptr.mode || open || !started) return; const [x, y] = view.toWorld(ptr.x, ptr.y), tx = Math.floor(x), ty = Math.floor(y), s = st();
  if (ui.build?.cat === 'cast') return; if (ui.build && spotAt(x, y)) { ptr.mode = 'paint'; return place([tx, ty]); } const u = under(x, y); if (u?.node) { ptr.did = 1; return mineAt(u.node); }
  if (u?.bed && !s.beds[S.key(tx, ty)].crop) { ptr.did = 1; return send({ t: 'untill', x: tx, y: ty }); }
  if (!u && s.tiles[S.key(tx, ty)]) { ptr.did = 1; walkTo((a, b) => S.inReach(s, { x: a, y: b }, tx, ty) && !(Math.floor(a) === tx && Math.floor(b) === ty), () => send({ t: 'mine', x: tx, y: ty, floor: true }), [tx, ty]); }
}
hi.addEventListener('pointerdown', e => {
  if (!started || ptr) return; e.preventDefault(); hi.focus({ preventScroll: true }); Snd.wake(); try { hi.setPointerCapture(e.pointerId); } catch {} ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, mode: null, x0: e.clientX, y0: e.clientY, at: performance.now() }; const mine = ptr;
  if (e.pointerType === 'mouse' && ui.build && !open) { const q = spotAt(...view.toWorld(e.clientX, e.clientY)); if (q) { ptr.mode = 'paint'; return place(q); } } setTimeout(() => ptr === mine && held(), 320);
});
hi.addEventListener('pointermove', e => {
  if (e.pointerType === 'mouse') ui.hover = view.toWorld(e.clientX, e.clientY); if (!ptr || e.pointerId !== ptr.id) return; const dx = e.clientX - ptr.x, dy = e.clientY - ptr.y, l = Math.hypot(dx, dy);
  if (ptr.mode === 'paint') { if (ui.build && ui.build.cat !== 'machine') { const q = spotAt(...view.toWorld(e.clientX, e.clientY)); if (q) place(q); } return; }
  if (!ptr.mode && l > 9) { ptr.mode = 'stick'; ui.path = ui.chase = null; } if (ptr.mode !== 'stick') return; const q = Math.min(1, l / 40); ui.stick = { x: ptr.x, y: ptr.y, dx: l ? dx / l * q : 0, dy: l ? dy / l * q : 0 };
  if (l > 70) { ptr.x += dx / l * (l - 70); ptr.y += dy / l * (l - 70); }
});
hi.addEventListener('pointerleave', () => { ui.hover = null; });
const up = e => { if (!ptr || e.pointerId !== ptr.id) return; const tap = !ptr.mode && !ptr.did && e.type === 'pointerup', { x, y } = ptr, fx = e.clientX - ptr.x0, fy = e.clientY - ptr.y0; if (ptr.mode === 'stick' && performance.now() - ptr.at < 230 && Math.hypot(fx, fy) > 34 && S.levelOf(me(), 'combat') >= 2) send({ t: 'dash', dx: fx, dy: fy }); ui.stick = null; ptr = null; if (tap) tapAt(x, y); }; hi.addEventListener('pointerup', up); hi.addEventListener('pointercancel', up);
hi.addEventListener('contextmenu', e => e.preventDefault());
// With the blade in hand, go for the closest creature.
function strike(x = me().x, y = me().y, r = 6) { const f = st().foes.filter(f => Math.hypot(f.x - x, f.y - y) < r).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]; if (f) use({ foe: f }); return !!f; }
function mineNearest() { const s = st(), p = me(); let b = null, bd = 9; for (const k in s.nodes) { const n = s.nodes[k], x = k % R.W, y = k / R.W | 0, d = Math.hypot(x + .5 - p.x, y + .5 - p.y); if (n.k && (n.t <= 0 || n.gen) && R.NODES[n.k].tool <= s.tool && !S.sealed(s, n.k) && d < bd && S.inReach(s, p, x, y)) { bd = d; b = [x, y]; } } if (b) mineAt(b); }
addEventListener('keydown', e => {
  if (/TEXTAREA|INPUT/.test(e.target.tagName)) return; const k = e.key.toLowerCase(); if (!started) return; const onB = e.target.tagName === 'BUTTON'; if (/^arrow|^ $/.test(k) && !onB) e.preventDefault(); if (e.repeat || e.metaKey || e.ctrlKey) return; const way = board?.walks && open ? { arrowup: 0, w: 0, arrowright: 1, d: 1, arrowdown: 2, s: 2, arrowleft: 3, a: 3 }[k] : null; if (way != null) return board.play(way); keys[k] = 1;
  if (k === 'escape') open ? close() : ui.build ? setBuild(null) : started && settings(); else if (k === 'e' || k === 'b') $('bagb').click(); else if (k === 'k') $('skills').click(); else if (k === 'm') $('mapb').click(); else if (k === 'f') { if (canGuard()) send({ t: 'guard' }); } else if (k === 'shift') { if (dir[0] || dir[1]) send({ t: 'dash', dx: dir[0], dy: dir[1] }); } else if (k === ' ' && !onB) me().line ? send({ t: 'reel' }) : ui.hold === 'sling' && S.held(st(), me(), 'sling') ? 0 : ui.hold === 'sword' && !ui.build && (strike() || ui.kept) ? 0 : mineNearest(); else if (/^[1-7]$/.test(k)) $('slots').children[k - 1]?.click();
});
addEventListener('keyup', e => { delete keys[e.key.toLowerCase()]; }); const letGo = () => { for (const k in keys) delete keys[k]; ptr = null; ui.stick = null; }; addEventListener('blur', letGo);
function steer(dt) { let x = 0, y = 0; if (ui.stick) { x = ui.stick.dx; y = ui.stick.dy; } else { x = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0); y = (keys.s || keys.arrowdown ? 1 : 0) - (keys.w || keys.arrowup ? 1 : 0); } if (x || y) ui.path = ui.chase = null; else if (ui.path) [x, y] = follow(dt); else if (ui.chase) { const f = st().foes.find(f => f.id === ui.chase), p = me(), l = f && Math.hypot(f.x - p.x, f.y - p.y); if (!f) ui.chase = null; else if (l > (ui.hold === 'sling' && S.held(st(), p, 'sling') ? R.SLING.range - .6 : 1.25) + (R.FOES[f.kind].size || 0) * .8) { x = (f.x - p.x) / l; y = (f.y - p.y) / l; } } if (ui.focus || !started) x = y = 0; if (x !== dir[0] || y !== dir[1]) { dir = [x, y]; send({ t: 'move', dx: x, dy: y }); } }

// ---------- running
function save() { savedAt = performance.now(); if (host && !dead && !host.remote) { local.save(st()); Net.saved(); } }
let away = null, hidAt = 0; const hide = e => { if (!host) return; const first = !hidAt; if (first) hidAt = Date.now(); letGo(); if (first) { save(); Net.pause(true, 0, e?.type === 'pagehide'); } if (e?.type === 'pagehide') Net.closing(); Snd.hush(true); };
const back = () => { if (!hidAt) return; const secs = (Date.now() - hidAt) / 1000; hidAt = 0; prev = performance.now(); if (started) { Snd.hush(false); if (secs > 5 && !host.remote) welcomeBack(S.catchUp(st(), secs), secs); } Net.pause(false, secs); };
document.addEventListener('visibilitychange', () => document.hidden ? hide() : back()); addEventListener('pagehide', hide);
const rouse = w => { const secs = w?.at ? Math.max(0, (Date.now() - w.at) / 1000) : 0; return secs > 5 ? [S.catchUp(w.s, secs), secs] : null; };
Net.setup({ el, btn, sheet, show, close, toast, again, pack, begin, save, sheetEl: () => $('sheet'), state: st, started: () => started, remote: () => !!host?.remote, swap: h => { host = h; }, repaint: () => view.repaint(st()), redraw: () => { openSig = ''; if (open) open(); },
  adopt: t => { const w = unpack(t); if (!w) return false; const gain = rouse(w); begin(w.s); local.save(w.s); if (started) { if (gain) welcomeBack(...gain); } else { away = gain; $('play').textContent = 'Continue'; $('how').textContent = 'Your online world is ready.'; } return true; },
  home: () => { const w = local.load(); const gain = rouse(w); begin(w ? w.s : S.newWorld()); if (gain) welcomeBack(...gain); } }); addEventListener('pageshow', back);
addEventListener('resize', () => { view?.resize(); measure(); });
let prev = performance.now(), hudT = 0;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, Math.max(0, (now - prev) / 1000)); prev = now; steer(dt); const evs = started ? host.step(dt) : []; if (evs.length) react(evs); guardButton();
  if (ui.focus) { ui.focus = Math.max(0, ui.focus - dt); if (!ui.focus && document.body.classList.contains('ending')) { document.body.classList.remove('ending'); ending(); } }
  view.draw(st(), ME, dt, ui); if ((hudT -= dt) <= 0) { hudT = .1; hud(); if (open) open(); } if (now - savedAt > 5000 && started) save();
}
function start(hot) {
  for (const k of ['sound', 'music']) try { if (localStorage.getItem('cloudwick.' + k) === '0') Snd.vol[k] = false; } catch {}
  const w = (hot?.save && unpack(hot.save)) || local.load(); begin(w ? w.s : S.newWorld()); if (w && w.at) { const secs = Math.max(0, (Date.now() - w.at) / 1000); if (secs > 5) away = [S.catchUp(w.s, secs), secs]; }
  view = new View($('low'), hi); $('bagb').append(img('bag', ''), el('span', '')); $('skills').append(img('star', '')); $('mapb').append(img('map', '')); $('guardb').append(img('buckler', ''), el('span', '', 'Guard')); begin(st()); document.body.classList.add('titled'); ui.title = true; view.cam.x = (R.BEACON.x - .3) * 16; view.cam.y = (R.BEACON.y + 3.4) * 16; hud(); if (w) { $('play').textContent = 'Continue'; $('how').textContent = 'Your world is saved on this device.'; } else if (retired) $('how').textContent = 'A brand-new beginning! Your old world does not fit it, so this one starts fresh.';
  $('play').onclick = () => { if (started) return; started = true; ui.title = false; Snd.wake(); Snd.play('found'); $('title').classList.add('gone'); setTimeout(() => $('title').hidden = true, 350); document.body.classList.remove('titled'); hi.focus({ preventScroll: true }); measure(); prev = performance.now(); if (away) welcomeBack(...away); save(); Net.played(); }; Net.start();
  requestAnimationFrame(frame); if (hot?.started) $('play').click();
  window.game = { get state() { return st(); }, view, ui, send, open: machine, shrine, rooms, S, R };
}
const hot = window.claude?.hot; hot?.snapshot?.(() => host ? { save: pack(st()), started } : {}); let begun = false; const once = d => { if (!begun) { begun = true; start(d); } };
if (hot?.ready) { hot.ready(once); setTimeout(once, 2500); } else once(hot?.data);
