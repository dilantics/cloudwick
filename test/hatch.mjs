// Things a boss lays, left alone: each one hatches exactly once, and is gone in the same step.
import { S, R, I, ok, world, go, at, lampAll } from './far/tools.mjs';
const lairs = Object.fromEntries(Object.entries(R.BOSSES).map(([k, B]) => [k, B.isle]));
{ // the Dune Swallower's own eggs, in its own arena, with nobody striking a blow
  const { s, p } = world(1); lampAll(s); s.beaten.swallower = false; delete s.beaten.swallower; const L = I[lairs.swallower] || I.basin; s.found.basin = true; at(p, L.cx + .5, L.cy + 3); go(s, 4);
  const f = s.foes.find(o => o.kind === 'swallower'); ok(f, 'the Swallower is there'); const ids = new Set(), born = new Set(); let most = 0;
  f.hp = f.max * .5; for (let t = 0; t < 25; t += .05) { p.cd = 9; /* never strikes */ S.tick(s, .05); p.hp = 9; p.food = 20; for (const o of s.foes) { if (o.kind === 'egg') { ids.add(o.id); ok(o.hp > 0, 'no hatched egg is left lying'); } if (o.kind === 'spitter') born.add(o.id); } most = Math.max(most, s.foes.length); }
  ok(ids.size > 0 && ids.size <= 4, `it lays eggs (${ids.size})`); ok(!s.foes.some(o => o.kind === 'egg'), 'all of them hatched'); ok(born.size === ids.size, `one spitter from each egg: ${ids.size} eggs, ${born.size} spitters`); }
for (const k in R.FOES) if (R.FOES[k].hatch) { // and every other thing that hatches, by itself
  const { s, p } = world(1), L = I.basin; s.found.basin = true; s.beaten.swallower = true; at(p, L.cx + .5, L.cy + 3); go(s, 1); s.foes = [];
  s.foes.push({ id: s.nextId++, isle: 'basin', kind: k, minion: true, x: L.cx + .5, y: L.cy - 2, hp: R.FOES[k].hp, shield: 0, st: 'rest', t: R.FOES[k].hatch, dx: 0, dy: 0, kx: 0, ky: 0, hurt: 0 });
  const id = s.foes[0].id; let sprung = 0; for (let t = 0; t < R.FOES[k].hatch + 5; t += .05) { p.cd = 9; S.tick(s, .05); p.hp = 9; p.food = 20; sprung = Math.max(sprung, s.foes.length); } ok(!s.foes.some(o => o.id === id), k + ' is gone once it hatches'); ok(sprung === 1 && s.foes.length === (R.FOES[k].into ? 1 : 0), `${k} brings one creature at most (${sprung})`); }
console.log('eggs hatch once');
