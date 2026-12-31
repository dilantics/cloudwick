// A name a file declares itself hides the same name it passes on with "export * from". Nothing warns about it, and every reader then gets the wrong value.
import assert from 'node:assert/strict'; import { readdirSync, readFileSync } from 'node:fs'; import * as R from '../js/rules.js'; import * as K from '../js/skills.js'; import * as S from '../js/sim.js'; import * as Save from '../js/save.js';
const dir = new URL('../js/', import.meta.url); let n = 0;
for (const f of readdirSync(dir).filter(f => f.endsWith('.js'))) { const text = readFileSync(new URL(f, dir), 'utf8'); const all = [...text.matchAll(/export \* from '\.\/([\w/]+\.js)'/g)].map(m => m[1]); if (!all.length) continue;
  const own = await import(new URL(f, dir)), seen = {}; for (const g of all) { const M = await import(new URL(g, dir)); for (const k in M) if (k !== 'default') { n++; assert.ok(!(k in seen), `${f}: ${k} comes from both ${seen[k]} and ${g}`); seen[k] = g; assert.equal(own[k], M[k], `${f} hides ${k} from ${g}`); } } }
assert.ok(n > 50, 'it looked at something'); assert.equal(R.MOST, K.MOST);
// Skill points come through a save as they are, twice over.
{ const s = S.newWorld(4), p = S.join(s, 'p1'); Object.keys(R.SKILLS).forEach((k, i) => { p.skills[k] = 40 + 700 * i; }); const was = JSON.stringify(p.skills); let t = Save.pack(s); for (let i = 0; i < 2; i++) { const o = Save.unpack(t).s; assert.equal(JSON.stringify(o.players.p1.skills), was, 'opening a save never changes a skill'); t = Save.pack(o); } }
console.log('names and skill points ok');
