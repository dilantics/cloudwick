// node test/foundry.mjs: the machine that mixes metals is called Foundry wherever a player reads it. Its id stays pot, so worlds still open.
import assert from 'assert'; import fs from 'fs'; import * as R from '../js/rules.js'; import * as S from '../js/sim.js'; import { pack, unpack } from '../js/save.js';
assert.equal(R.ITEMS.pot.name, 'Foundry'); R.UPGRADES.pot.forEach((U, v) => { assert.match(U.name, /^\w+ electric foundry$/); assert.match(R.ITEMS[R.kitOf('pot', v)].name, /^\w+ foundry upgrade$/); });
// Every word of data. The kettle is a pot too, and flowers and plants stand in one.
const ok = /flower ?pots?|potted|bigger pot/gi, seen = new Set(), walk = (o, at) => { if (typeof o === 'string') return assert(!(/\s/.test(o) && /\bpots?\b/i.test(o.replace(ok, ''))) && !/mixing pot/i.test(o), at + ': ' + o); if (!o || typeof o !== 'object' || seen.has(o)) return; seen.add(o); for (const k in o) walk(o[k], at + '.' + k); };
for (const k in R) walk(R[k], k);
// And the sentences written straight into the code.
const BAD = /\b(mixing|electric|bronze|steel|skysteel|dawnmetal|voltsteel|hotter|better|a|the|your|this|that|any|every) pots?\b(?! [=(])/gi;
for (const f of fs.readdirSync(new URL('../js/', import.meta.url))) { if (!/\.js$/.test(f) || /^(kettle|kettleart|skills)\.js$/.test(f)) continue; const t = fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8').replace(ok, ''); assert.deepEqual(t.match(BAD) || [], [], 'js/' + f + ' still calls the foundry a pot'); }
// A foundry of every tier, in the middle of a batch, comes back from a save as it was.
{ const s = S.newWorld(3); R.MACHINES.pot.v.forEach((_, v) => { s.tiles[S.key(20 + v, 20)] = 'turf'; s.machines[900 + v] = { id: 900 + v, kind: 'pot', x: 20 + v, y: 20, store: {}, cd: 0, left: 3, recipe: 'bronze', queue: 2, auto: false, ...(v ? { v } : {}) }; }); s.inv.pot = 1;
  const z = unpack(pack(s)).s, l = Object.values(z.machines).filter(m => m.kind === 'pot'); assert.equal(l.length, R.MACHINES.pot.v.length); assert.deepEqual(l.map(m => m.v | 0).sort(), R.MACHINES.pot.v.map((_, v) => v)); assert(l.every(m => m.queue === 2 && m.recipe === 'bronze')); assert.equal(z.inv.pot, 1); }
console.log('foundry ok');
