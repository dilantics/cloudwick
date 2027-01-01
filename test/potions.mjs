// Potions mend hearts and food does not, one at a time for each player, and older worlds start with a few.
import assert from 'node:assert/strict'; import * as S from '../js/sim.js'; import * as R from '../js/rules.js'; import * as Po from '../js/potions.js'; import { pack, unpack } from '../js/save.js';
const keys = Object.keys(R.POTIONS), fresh = () => { const s = S.newWorld(3), p = S.join(s, 'a'); s.driftIn = 1e9; p.hp = 1; p.food = 4; return [s, p]; }, act = (s, a, id = 'a') => S.act(s, id, a, []), run = (s, secs) => { for (let t = 0; t < secs; t += .05) S.tick(s, .05); };
const big = s => { for (const k in R.BOSSES) s.beaten[k] = true; };
{ // no food mends anything, and all of it still fills
  for (const k of [...Object.keys(R.FOOD).filter(k => k !== 'lunch'), ...R.MEAL_KEYS]) { const [s, p] = fresh(); s.inv[k] = 1; act(s, { t: 'eat', kind: k }); assert.equal(p.hp, 1, k); assert(p.food > 4, k); assert.equal(s.inv[k], 0, k); }
  for (const i in R.ITEMS) if (!R.POTIONS[i] && R.FOOD[i]) assert(!/\b(heals|mends) (?!two more)/i.test(S.source(i)), i + ': ' + S.source(i));
  const [s, p] = fresh(), q = S.join(s, 'b'); q.x = p.x; q.y = p.y; q.hp = 1; p.skills.cooking = 1e6; s.inv.bread = 1; act(s, { t: 'eat', kind: 'bread' }); assert.equal(q.hp, 1); assert(q.food > 9); }
{ // each strength, the wait, and the strongest first
  keys.forEach((k, n) => { const [s, p] = fresh(); big(s); s.inv[k] = 2; act(s, { t: 'drink', kind: k }); assert.equal(p.hp, 1 + R.POTIONS[k].hearts); assert.equal(s.inv[k], 1); act(s, { t: 'drink' }); assert.equal(s.inv[k], 1, 'not twice'); assert(!n || R.POTIONS[k].hearts > R.POTIONS[keys[n - 1]].hearts); });
  const [s, p] = fresh(); big(s); for (const k of keys) s.inv[k] = 1; act(s, { t: 'drink' }); assert.equal(s.inv.potion4, 0); assert.equal(Po.count(s), 3); s.foes = []; p.hp = 2; s.time += Po.SIP - 1; act(s, { t: 'drink' }); assert.equal(p.hp, 2); assert(Po.ready(s, p) > .9 && Po.ready(s, p) < 1); s.time += 1; act(s, { t: 'drink' }); assert.equal(p.hp, 9);
  p.hp = S.heartsOf(s, p); s.time += 99; const n = Po.count(s); act(s, { t: 'drink' }); assert.equal(Po.count(s), n, 'full hearts waste none'); p.hp--; act(s, { t: 'drink' }); assert.equal(p.hp, S.heartsOf(s, p)); act(s, { t: 'drink', kind: 'constructor' }); act(s, { t: 'drink', kind: 'bread' }); }
{ // what cooking adds
  const [s, p] = fresh(); big(s); p.skills.cooking = R.LEVELS[0]; s.inv.potion1 = 9; act(s, { t: 'drink' }); assert.equal(p.hp, 5); const meal = R.mealKey('ember', 'melon'); s.inv[meal] = 1; act(s, { t: 'eat', kind: meal }); s.time += Po.SIP; p.hp = 1; p.until = s.time + 99; act(s, { t: 'drink' }); assert.equal(p.hp, 7); assert.equal(Math.round(p.sip - s.time), Po.SIP - Po.SOONER); }
{ // everyone waits on their own, out of their own bag
  const [s, p] = fresh(), q = S.join(s, 'g_friend1'); q.own ||= S.newPack(s); q.hp = 1; q.own.inv.potion1 = 2; s.inv.potion1 = 2; act(s, { t: 'drink' }); act(s, { t: 'drink' }, 'g_friend1'); assert.deepEqual([p.hp, q.hp, s.inv.potion1, q.own.inv.potion1], [4, 4, 1, 1]); }
{ // making them: by hand from what grows at home, and the rest as places open
  const [s] = fresh(); s.inv.berries = 3; (s.had ||= {}).berries = 1; act(s, { t: 'craft', kind: 'potion1', n: 1 }); assert.deepEqual([s.inv.potion1, s.inv.berries], [2, 0]); s.inv.herb = 2; act(s, { t: 'craft', kind: 'potion1', n: 1 }); assert.deepEqual([s.inv.potion1, s.inv.herb], [4, 0]);
  for (const [k, at] of [['potion2', 'dunes'], ['potion3', 'garden'], ['potion4', 'epit']]) { assert(!S.unlocked(s, R.CRAFT[k])); s.found[at] = true; assert(S.unlocked(s, R.CRAFT[k])); }
  for (const k of keys) { assert(R.SHELVES.food.items.includes(k)); assert(!R.PLACE[k]); } S.tidy(s); assert(s.bag.indexOf('potion1') >= R.HOT, 'not in the hotbar by itself'); }
{ // saves: the wait is kept, a new world gets nothing extra, an older one gets some once
  const [s] = fresh(); s.inv.potion1 = 2; act(s, { t: 'drink' }); const v = unpack(pack(s)).s, w = Po.wait(v, v.players.a); assert(w > 44 && w <= 45); assert.equal(v.inv.potion1, 1);
  const old = found => { const [s] = fresh(), q = S.join(s, 'g_friend1'); q.own ||= S.newPack(s); for (const k of found) s.found[k] = true; const d = JSON.parse(pack(s)); d.rev = 49; return unpack(JSON.stringify(d)).s; };
  const a = old([]), b = old(['dunes', 'garden', 'ember', 'epit']); assert.equal(a.inv.potion1, Po.OLD_GIFT); assert.equal(b.inv.potion4, Po.OLD_GIFT); assert.equal(b.guests.g_friend1.own.inv.potion4, Po.OLD_GIFT); assert.equal(unpack(pack(b)).s.inv.potion4, Po.OLD_GIFT); }
{ // the wait runs out in play
  const [s, p] = fresh(); s.inv.potion1 = 2; act(s, { t: 'drink' }); run(s, 46); p.hp = 1; act(s, { t: 'drink' }); assert.equal(p.hp, 4); }
console.log('potions ok');
