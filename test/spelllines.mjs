// node test/spelllines.mjs: every spell on the wheel says in a few words what it does
import assert from 'node:assert/strict'; import * as R from '../js/rules.js'; import { LINES } from '../js/spelllines.js';
for (const k in R.SPELLS) { assert(LINES[k], k + ' has no line'); assert(LINES[k].length <= 46, k + ' is too long'); assert(!/\d/.test(LINES[k]), k + ' has a number'); }
console.log('spell lines hold');
