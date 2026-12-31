// Every direction in the texts agrees with the map, and no ore or drop names a small island without one.
import assert from 'assert'; import fs from 'fs'; import * as R from '../js/rules.js'; import * as S from '../js/sim.js'; import * as Q from '../js/quests.js';
const way = (k, o) => { const A = R.ISLANDS[k], B = R.ISLANDS[o], a = Math.atan2(A.cy - B.cy, A.cx - B.cx) * 180 / Math.PI; return a; }, DEG = { east: 0, 'south-east': 45, south: 90, 'south-west': 135, west: 180, 'north-west': -135, north: -90, 'north-east': -45 };
const off = (a, b) => Math.abs(((a - b) % 360 + 540) % 360 - 180);
for (const k in R.NEARS) { const [d, o] = R.NEARS[k]; assert(off(way(k, o), DEG[d]) <= 35, `${k} is not ${d} of ${o}: ${way(k, o).toFixed(0)}`); }
for (const i in R.ITEMS) { const t = S.source(i); for (const k of ['dpit', 'bar', 'flats', 'ppit', 'fpit', 'pit', 'ember']) { const nm = R.ISLANDS[k].name.replace('The', 'the'); if (new RegExp(`(Mine it|Beat|Salvage)[^.]*${nm}\\b(?! )`).test(t)) assert(t.includes(nm + R.nearTo(k)) || t.includes('of ' + nm), `${i}: ${t}`); } }
assert.equal(R.ISLANDS.bar.name, 'The Silver Isle'); for (const f of fs.readdirSync(new URL('../js', import.meta.url)).filter(f => f.endsWith('.js'))) assert(!/Silver Bar/.test(fs.readFileSync(new URL('../js/' + f, import.meta.url), 'utf8')), f);
const s = S.newWorld(5); S.join(s, 'a'); const all = Object.assign({}, ...Q.TABS.main.parts.map(P => P.nodes)); assert.match(all.silver.text(s, s.players.a), /^Mine it on the Silver Isle, west of the Reef, with a bronze pickaxe\./); console.log('where things are ok');
