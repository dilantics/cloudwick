// Which phones Auto leaves alone, and how far it shrinks the rest. In a browser: test/shot.gui.mjs.
import assert from 'assert'; import { auto, most } from '../js/gui.js';
for (const [w, h] of [[440, 956], [440, 780], [430, 932], [430, 740], [412, 915], [414, 719], [956, 440], [932, 380], [768, 1024], [1024, 768]]) assert.equal(auto(w, h, true), 1, w + 'x' + h + ' keeps the full layout');
for (const [w, h] of [[320, 454], [320, 568], [360, 560], [360, 640], [375, 553], [375, 667], [375, 812], [390, 664], [393, 852], [667, 331], [844, 390]]) { const k = auto(w, h, true); assert(k < 1 && k >= .8, w + 'x' + h + ' ' + k); assert(k <= Math.max(1, most(w, h))); }
assert.equal(auto(700, 500, false), 1, 'a small window on a computer is not a phone'); assert(auto(320, 454, true) <= auto(375, 667, true) && auto(375, 667, true) <= auto(393, 852, true)); 
// The questbook is looked at every second, so a look has to be quick, also in a brand-new world.
import * as Q from '../js/quests.js'; import * as S from '../js/sim.js'; const s = S.newWorld(), p = Object.values(s.players)[0], t = performance.now(); for (let i = 0; i < 20; i++) Q.look(s, p, 'main'); const ms = (performance.now() - t) / 20; assert(ms < 20, 'a look takes ' + ms + ' ms'); console.log('gui ok');
