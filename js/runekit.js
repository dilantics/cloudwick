// Small things every rune puzzle uses: dice that can be thrown the same way twice, and a few ways to draw.
// A puzzle is { say, modes, min, make(n, rnd, shape), start(board), size(s), draw(g, s, t, v, done), tap(s, x, y, mode), done(s), info(s) }.
// make tries once and gives a board or null; whoever calls it tries again. x and y of a tap are in the units of size().
// tap changes the board and says 'ok', 'bad' (costs a heart), 'burnt' (costs a heart and the board starts over), 'no' (not possible) or nothing.
export const C = 20;
export const dice = seed => { let a = seed >>> 0; return () => { a = a + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const any = (l, r) => l[r() * l.length | 0];
export const mix = (l, r) => { l = [...l]; for (let i = l.length; i > 1;) { const j = r() * i-- | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const step = (n, ...l) => l[Math.min(l.length, Math.max(1, n)) - 1]; // the n-th of a list, and the last one from there on
export const fit = (want, [cols, rows]) => [Math.min(want[0], cols), Math.min(want[1], rows)];
export const D4 = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const around = new Map(); // the neighbours of every tile, 4 or 8 of them
export function beside(w, h, all) { const k = w * 1000 + h * 2 + (all ? 1 : 0); let o = around.get(k); if (!o) around.set(k, o = Array.from({ length: w * h }, (_, i) => { const x = i % w, y = i / w | 0, l = []; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) if ((a || b) && (all || !a || !b) && x + a >= 0 && y + b >= 0 && x + a < w && y + b < h) l.push(i + a + b * w); return l; })); return o; }
export const cellAt = (w, h, x, y, ox = 0, oy = 0) => { const a = Math.floor((x - ox) / C), b = Math.floor((y - oy) / C); return a < 0 || b < 0 || a >= w || b >= h ? -1 : b * w + a; };
export const INK = '#221c32';
export const px = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
export const word = (g, t, x, y, c, size = 16) => { g.font = `${size}px "Jersey 15", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(t, x, y); };
export const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
export const flame = (g, x, y, t, k = 1) => { const b = Math.sin(t * 9 + x) * k; px(g, x - 5 * k, y - 2 * k, 10 * k, 8 * k, '#d9482f'); px(g, x - 3 * k, y - 6 * k - b, 6 * k, 11 * k + b, '#f47b34'); px(g, x - 2 * k, y - 2 * k, 4 * k, 7 * k, '#ffcf6b'); px(g, x - k, y + 2 * k, 2 * k, 3 * k, '#fff0a8'); };
