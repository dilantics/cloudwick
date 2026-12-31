// ?try=greenwild opens a ready-made world of its own at the lit beacon, with the sixth upgrade's materials in the bag. Other worlds are not touched.
import * as W from './worlds.js'; import { unpack } from './save.js';
export async function trial() { const t = await (await fetch(new URL('./try/greenwild.json', import.meta.url))).text(), w = unpack(t); history.replaceState(null, '', location.pathname); if (w) W.choose(W.add(JSON.stringify({ ...JSON.parse(t), at: Date.now() }), { name: 'Greenwild test', stage: w.s.stage, mins: Math.round(w.s.time / 60), t: Math.round(w.s.time) })); }
