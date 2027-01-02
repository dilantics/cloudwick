// node test/maxvolts.mjs: every cable and wire you can hold says how many volts it takes
import assert from 'assert'; import * as R from '../js/rules.js'; import * as Ab from '../js/about.js';
let n = 0; for (const k in R.POWER.wires) { if (!R.ITEMS[k]) continue; const w = R.POWER.wires[k]; assert(Ab.does(k).startsWith(`Holds up to ${w.max.toLocaleString('en-US')} volts.`), k); assert.equal(/Shocks/.test(Ab.does(k)), !!(w.open || w.core), k); n++; } assert.equal(n, 24); console.log('max volts on', n, 'cables and wires');
