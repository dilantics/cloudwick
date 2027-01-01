// The Wardrobe tab of the collection book: every scarf there is, in one place. Ones not earned yet are blanks that say nothing.
import { scarf as gulpScarf } from './gulp.js'; import { HUES } from './hues.js';
import * as R from './rules.js';
export const SCARVES = ['', ...Object.keys(R.SECRETS).sort((a, b) => R.SECRETS[a].pic - R.SECRETS[b].pic), ...Object.keys(R.PAGES), 'gulp']; // '' is the plain one everybody starts with
export const has = (s, id) => !id || (id === 'gulp' ? gulpScarf(s) : Object.hasOwn(R.SECRETS, id) ? !!s.secrets[id] : !!s.pages?.[id]);
export const full = s => SCARVES.every(id => has(s, id));
export const sig = s => SCARVES.filter(id => has(s, id)).join();
const name = (id, hue) => id ? R.scarfOf(id).scarf : hue ? 'Plain' : 'Coral';
export function body(U) {
  const { el, btn, s, art } = U, worn = U.worn || '', hue = U.dress?.at(-1) | 0;
  return [el('h3', 'leafh', 'Wardrobe', el('small', '', `${SCARVES.filter(id => has(s, id)).length} of ${SCARVES.length}`)),
    el('div', 'leafnote stay wearing', U.drawn('hammer', art.hero('front', 0, 'happy', Math.min(2, s.stage), worn, ...(U.dress || []))), el('b', '', name(worn, hue) + ' scarf')),
    el('div', 'grid leafs', ...SCARVES.map(id => { const got = has(s, id), b = btn('cell' + (got ? '' : ' blankcell') + (got && worn === id ? ' on' : ''), '', () => U.wear(id || null), !got);
      if (got) b.append(U.drawn('hammer', id || !hue ? art.scarf(id) : art.scarfIn(HUES[hue].scarf))); b.dataset.scarf = id; b.ariaPressed = got && worn === id; b.ariaLabel = got ? name(id, hue) + ' scarf' : 'Not found yet'; return b; }))];
}
