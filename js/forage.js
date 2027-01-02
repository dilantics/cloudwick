// Wild finds: where they are and what happens when you pick one. Worked out from the clock, like the crabs, so nothing is
// stored but which ones were picked (s.wild), which kinds were ever found (s.finds) and how much earth was dug (s.digs).
import * as R from './rules.js'; import * as S from './sim.js'; import { ring } from './dark.js'; import { tucked } from './feasts.js'; import { NEAR } from './waters.js';
const { W, FINDS, WILD, WILD_REGIONS } = R, key = (x, y) => y * W + x;
const hash = (a, b, c) => { let h = Math.imul(a + 11, 374761393) + Math.imul(b + 7, 668265263) + Math.imul(c + 3, 1274126177); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
// The islands around each region's own, and whose finds grow there. Starter islands and later ones join by themselves.
export const SIDES = Object.keys(R.ISLANDS).filter(k => { const I = R.ISLANDS[k]; return k !== 'beacon' && !I.floor && !I.boss && !I.quiet && !WILD_REGIONS.includes(k) && WILD_REGIONS.includes(NEAR[k]); });
// Open natural ground of each region, worked out once.
const bare = (I, k) => I.bare && Math.abs(k % W - I.cx) <= I.bare[0] && Math.abs((k / W | 0) - I.cy) <= I.bare[1]; // a middle that has to stay clear
let solid = null; // at the Dark Sun, only the ground that holds without a lamp
let ground = null; const lands = () => ground ||= Object.fromEntries([...WILD_REGIONS, ...SIDES].map(r => {
  const no = new Set([...Object.values(S.SPOTS), ...Object.values(S.SHRINE_AT), ...Object.values(S.HATCH), ...Object.values(S.SECRET_AT), ...R.CHESTS.map(c => [c.cx, c.cy]), R.HOME.chest, R.HOME.tree].map(([x, y]) => key(x, y))), all = [];
  for (const [x, y] of Object.values(S.SHRINE_AT)) for (let b = -2; b < 1; b++) for (let a = -1; a < 2; a++) no.add(key(x + a, y + b)); for (const [x, y] of Object.values(S.SPOTS)) no.add(key(x, y - 1)); // nothing hides behind a shrine or a person
  for (const k in S.MAP.land) if (S.MAP.land[k]?.isle === r && !S.MAP.nodes[k] && !no.has(+k) && !bare(R.ISLANDS[r], +k) && (r !== 'dark' || (solid ||= ring()).has(+k))) all.push(+k); return [r, all]; }));
export const turn = s => Math.floor((s.time + (s.shift || 0)) / (R.DAY.secs / WILD.sets)); // which morning or afternoon this is
const raws = new WeakMap();
// Bare ground only: nothing built, planted or standing on it.
const free = (s, used, k) => !(used.has(k) || s.dug?.[k] || s.pools?.[k] || s.floors[k] || s.beds[k] || s.tubes?.[k] || s.vlines?.[k] || s.nodes[k]?.k || s.nodes[k + W]?.k === 'tree');
// Everything growing this half-day, picked or not. Taking one never moves the others; building on one moves only that one.
function growing(s) {
  const e = turn(s), at = Math.floor(s.time * 4), was = raws.get(s); if (was && was.e === e && was.at === at) return was.l;
  const l = [], used = new Set(Object.values(s.machines).map(m => key(m.x, m.y)));
  WILD_REGIONS.forEach((r, n) => {
    const g = lands()[r], day = WILD.day[r] || WILD.usual, slots = []; for (let i = 0; i < day; i++) slots.push(['' + i, r + (hash(e, n, i + 40) < .5 ? 'a' : 'b')]);
    slots.push(['n', r + 'c']); if ((e + n * 2) % WILD.rare === 0) slots.push(['r', r + 'd']); if ((e + n * 2) % WILD.earth === 1) slots.push(['e', null]);
    slots.forEach(([slot, find], i) => { const from = Math.floor(hash(e, n, i) * g.length); for (let j = 0; j < g.length; j++) { const k = g[(from + j) % g.length]; if (!free(s, used, k)) continue; used.add(k); l.push({ id: r + slot, region: r, find, dig: !find, night: slot === 'n', rare: slot === 'r', k, x: k % W + .5, y: (k / W | 0) + .5 }); break; } });
  });
  SIDES.forEach((o, n) => { const g = lands()[o], from = Math.floor(hash(e, n, 77) * g.length); for (let j = 0; j < g.length; j++) { const k = g[(from + j) % g.length]; if (!free(s, used, k)) continue; used.add(k); l.push({ id: o + 'x', region: NEAR[o], isle: o, find: NEAR[o] + (hash(e, n, 78) < .5 ? 'a' : 'b'), dig: false, night: false, rare: false, k, x: k % W + .5, y: (k / W | 0) + .5 }); break; } });
  raws.set(s, { e, at, l }); return l;
}
export const wilds = s => { const e = turn(s), dark = S.night(s) > WILD.dark; return growing(s).filter(f => s.wild?.[f.id] !== e && (!f.night || dark)); };
// Which of them the map marks for this player. With Rare nose, rare ones show on every island reached.
export const marked = (s, p) => { const l = S.levelOf(p, 'exploring'); return l < 1 ? [] : wilds(s).filter(f => (Math.hypot(f.x - p.x, f.y - p.y) <= R.SIGHT) || (l >= 20 && f.rare && (f.region === 'home' || s.found[f.region]))); };
export const stride = p => 1 + R.STRIDE * S.levelOf(p, 'exploring');
export const sight = (p, usual) => S.levelOf(p, 'exploring') >= 1 ? R.SIGHT : usual;
export const known = (s, c) => !c.skill || Object.values(s.players).some(p => S.levelOf(p, c.skill[0]) >= c.skill[1]);

// K is what sim.js lends: give, learn, rand, no.
export function pick(s, p, pid, id, ev, K, sure) {
  const f = wilds(s).find(f => f.id === id); if (!f) return; if (!sure && Math.hypot(f.x - p.x, f.y - p.y) > WILD.near) return K.no('Walk closer first');
  if (f.dig && !(S.total(s, 'hoe') > 0)) return K.no('You need a hoe to dig here. A workbench can make one');
  const l = S.levelOf(p, 'exploring'), out = []; (s.wild ||= {})[f.id] = turn(s); for (const k in s.wild) if (s.wild[k] !== turn(s)) delete s.wild[k];
  if (Math.abs(f.x - p.x) > .1) p.face = Math.sign(f.x - p.x); p.swing = .25;
  if (f.dig) {
    s.digs = (s.digs || 0) + 1; const had = R.EARTH[f.region].filter(i => s.had?.[i]), item = had.length ? had[Math.floor(K.rand(s) * had.length)] : 'fibre'; out.push([item, R.EARTH.n]); if (s.digs % R.EARTH.treasure === 0) out.push(['rarefind', 1]);
    K.learn(s, pid, 'exploring', WILD.digxp, 5, ev); ev.push({ e: 'dug', x: f.x, y: f.y, item, treasure: out.length > 1, pid });
  } else {
    const F = FINDS[f.find], first = !s.finds?.[f.find]; (s.finds ||= {})[f.find] = 1; p.picks = (p.picks || 0) + 1;
    let n = l >= 5 && p.picks % R.THIRD === 0 ? 2 : 1; if (l >= 25) n++; if (!f.rare && S.dining(s, p, 'wild')) n++;
    out.push([F.item, n]); const crop = tucked(s, f.region); if (crop) { out.push([crop, 1]); if (!s.had?.[crop]) ev.push({ e: 'newcrop', item: crop, pid }); } K.learn(s, pid, 'exploring', f.rare ? WILD.rarexp : f.night ? WILD.night : WILD.xp, 5, ev, 'w_' + f.find); ev.push({ e: 'foraged', find: f.find, n, first, x: f.x, y: f.y, pid });
  }
  for (const [item, n] of out) if (K.give(s, item, n, p.x, p.y, ev, pid)) ev.push({ e: 'gain', item, n, x: p.x, y: p.y - .6, pid });
}
// Setting foot on an island for the first time. The floors of a mine don't count.
export const reached = (s, pid, isle, ev, K) => { const I = R.ISLANDS[isle]; if (I && !I.floor) K.learn(s, pid, 'exploring', WILD.isle, 5, ev); };
// Easy picking: finds you walk past come along, while there is room for them.
export function stroll(s, p, pid, ev, K) {
  if (p.ride || S.levelOf(p, 'exploring') < 15 || !(Math.abs(p.dx) + Math.abs(p.dy) > .1)) return;
  const f = wilds(s).find(f => !f.dig && Math.hypot(f.x - p.x, f.y - p.y) <= R.STROLL && S.canCarry(s, FINDS[f.find].item)); if (f) pick(s, p, pid, f.id, ev, K);
}
// Keeps only what makes sense from a saved world. Someone who explored before there was a skill for it starts with what that was worth.
export function clean(s, o, num) {
  for (const k in o.finds || {}) if (Object.hasOwn(FINDS, k) && o.finds[k]) (s.finds ||= {})[k] = 1; if (o.digs > 0) s.digs = num(o.digs, 0, 1e6) | 0;
  for (const k in o.wild || {}) if (/^[a-z]+[0-9nre]$/.test(k) && WILD_REGIONS.includes(k.slice(0, -1)) || (k.endsWith('x') && SIDES.includes(k.slice(0, -1)))) (s.wild ||= {})[k] = num(o.wild[k], 0, 1e9) | 0;
  const old = Object.keys(R.ISLANDS).filter(k => k !== 'home' && !R.ISLANDS[k].floor && o.found?.[k]).length * WILD.isle + R.ISLETS.filter(i => o.gifts?.[i.id]).length * WILD.islet + Object.keys(R.SECRETS).filter(k => o.secrets?.[k]).length * WILD.secret;
  if (old) for (const q of [...Object.values(o.players || {}), ...Object.values(o.guests || {})]) if (q?.skills && q.skills.exploring == null) q.skills.exploring = old;
}
export function findText(s, k, got) {
  const F = FINDS[k], here = F.region === 'home' || s.found[F.region], at = F.region === 'home' ? 'around home' : here ? `on ${R.ISLANDS[F.region].name.replace('The ', 'the ')}` : 'on an island you have not reached';
  return got ? `Grows ${at}${F.kind === 2 ? ', after dark' : F.kind === 3 ? ', every few days' : ''}.` : `${F.kind === 3 ? 'Something rare' : 'Something'} grows ${at}${F.kind === 2 ? '. It only shows after dark' : ''}.`;
}
