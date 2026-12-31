// The dropped backpack: a small chest with straps in its owner's scarf color.
import { canvas, INK } from './art.js'; import { HUES } from './hues.js';
const kept = {};
const ROWS = [
  '....oooooooo....',
  '...osSSSSSSso...',
  '..ooooo..ooooo..',
  '.oLLtTLLLLtTLLo.',
  'oLMMtTMMMMtTMMLo',
  'oMMMtTMMMMtTMMMo',
  'oMMMtTMMMMtTMMMo',
  'oooooooggooooooo',
  'oDDDtTGggGtTDDDo',
  'oDMMtTMGGMtTMMDo',
  'oDMMbBMMMMbBMMDo',
  'oDMMtTMMMMtTMMDo',
  'oDDDtTDDDDtTDDDo',
  '.oooooooooooooo.'];
export function packPic(hue = 0) { return kept[hue] ||= (() => { const [d, m, l] = (HUES[hue] || HUES[0]).scarf, C = { o: INK, s: d, S: m, t: d, T: l, L: '#d6a266', M: '#b57c4e', D: '#8a5640', g: '#fbe08c', G: '#c08a3a', b: '#c08a3a', B: '#fbe08c' }, c = canvas(16, ROWS.length), g = c.getContext('2d'); ROWS.forEach((r, y) => [...r].forEach((k, x) => { if (C[k]) { g.fillStyle = C[k]; g.fillRect(x, y, 1, 1); } })); return c; })(); }
const hueOf = (s, who) => (s.players[who] || s.guests?.[who])?.hue || 0;
export const packOf = (s, who) => packPic(hueOf(s, who));
export function drawPacks(s, g, list, X, Y, t, sh) {
  for (const k of Object.values(s.packs || {})) { const c = packOf(s, k.who), q = k.on && s.players[k.on]; if (q) { list.push([q.y + .02, () => g.drawImage(c, X(q.x) - 8, Y(q.y) - 42 + Math.round(Math.sin(t * 6)))]); continue; }
    const hop = Math.max(0, 1 - (s.time - k.at) / .5); list.push([k.y + .55, () => { sh(X(k.x + .5), Y(k.y + .86), 8); g.drawImage(c, X(k.x + .5) - 8, Y(k.y + .92) - c.height - Math.round(Math.sin(hop * Math.PI) * 9)); }]); }
}
export function packGlow(s, glow, X, Y, fl) { for (const k of Object.values(s.packs || {})) if (!k.on) glow(X(k.x + .5), Y(k.y + .5), 30 * fl, '#ffcf6b', .5); }
