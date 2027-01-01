// Earth: minesweeper. The first dig is always safe and opens a few tiles, and nobody ever has to guess: the board is made after
// that first dig, and only kept if a program can clear it by reasoning. The first rounds need nothing but one number at a time.
import { C, INK, px, word, disc, beside, cellAt, step, fit, mix } from './runekit.js';
const SIZE = [[6, 6], [6, 8], [7, 9], [8, 9], [8, 10], [9, 10], [9, 11], [9, 12], [9, 13]], FULL = [.13, .145, .155, .165, .175, .18, .185, .19, .195, .205, .215, .225];
const NUM = ['', '#2f6fb0', '#2f7a46', '#c23f36', '#5b3f9a', '#9a4a1e', '#1f7f86', '#2a2237', '#6a5a68'];
export function solve(w, h, mine, first, hard) { // true if reasoning alone clears it
  const N = beside(w, h, true), n = w * h, open = new Uint8Array(n), flag = new Uint8Array(n), num = i => N[i].reduce((a, j) => a + mine[j], 0), total = mine.reduce((a, b) => a + b, 0); let left = n - total;
  const dig = i => { const q = [i]; while (q.length) { const c = q.pop(); if (open[c]) continue; open[c] = 1; left--; if (!num(c)) for (const j of N[c]) if (!open[j]) q.push(j); } }; dig(first);
  while (left) {
    let moved = false; const facts = []; for (let i = 0; i < n; i++) { if (!open[i]) continue; const hid = N[i].filter(j => !open[j] && !flag[j]); if (!hid.length) continue; const m = num(i) - N[i].reduce((a, j) => a + flag[j], 0); if (!m) { hid.forEach(dig); moved = true; } else if (m === hid.length) { for (const j of hid) flag[j] = 1; moved = true; } else facts.push([hid, m, i]); }
    if (moved) continue; if (!hard) return false;
    for (const [A, a, i] of facts) { for (const [B, b, j] of facts) { if (i === j || Math.abs(i % w - j % w) > 2 || Math.abs((i / w | 0) - (j / w | 0)) > 2) continue; const onlyB = B.filter(k => !A.includes(k)); if (!onlyB.length || b - a !== onlyB.length) continue; const onlyA = A.filter(k => !B.includes(k)); for (const k of onlyB) flag[k] = 1; onlyA.forEach(dig); moved = true; break; } if (moved) break;
      for (const [B, b] of facts) { if (b !== a || B.length <= A.length || !A.every(k => B.includes(k))) continue; B.filter(k => !A.includes(k)).forEach(dig); moved = true; break; } if (moved) break; }
    if (moved) continue; const hid = []; for (let i = 0; i < n; i++) if (!open[i] && !flag[i]) hid.push(i); const m = total - flag.reduce((a, b) => a + b, 0); if (!m) { hid.forEach(dig); continue; } return false;
  }
  return true;
}
export function lay(B, first, rnd) { const { w, h, m, hard } = B, N = beside(w, h, true), free = [...Array(w * h).keys()].filter(i => i !== first && !N[first].includes(i)); for (let t = 0; t < 20000; t++) { const mine = new Uint8Array(w * h); for (const i of mix(free, rnd).slice(0, m)) mine[i] = 1; if (solve(w, h, mine, first, hard)) return mine; } return null; }
export default {
  name: 'Minesweeper', say: 'Dig up every safe tile. A number counts the mines touching it.', modes: [['dig', 'Dig'], ['flag', 'Flag']], min: 34, hold: true,
  make(n, rnd, shape) { const [w, h] = fit(step(n, ...SIZE), shape); return { w, h, m: Math.round(w * h * step(n, ...FULL)), hard: n > 3, rnd }; },
  start: B => ({ ...B, B, mine: null, open: new Uint8Array(B.w * B.h), flag: new Uint8Array(B.w * B.h), hit: new Uint8Array(B.w * B.h) }),
  size: s => [s.w * C, s.h * C],
  info: s => `${s.m - s.flag.reduce((a, b) => a + b, 0) - s.hit.reduce((a, b) => a + b, 0)} mines`,
  done: s => !!s.mine && s.open.every((o, i) => o || s.mine[i]),
  tap(s, x, y, mode) {
    const i = cellAt(s.w, s.h, x, y), N = beside(s.w, s.h, true); if (i < 0 || s.hit[i]) return; 
    if (s.open[i]) { const near = N[i].reduce((a, j) => a + s.flag[j] + s.hit[j], 0), shut = N[i].filter(j => !s.open[j] && !s.flag[j] && !s.hit[j]); if (!s.num(i) || near !== s.num(i) || !shut.length) return; return dig(s, shut); } // enough flags around a number: it opens the rest
    if (mode === 'flag') { s.flag[i] ^= 1; return 'ok'; } if (s.flag[i]) return 'no';
    if (!s.mine) { s.mine = lay(s.B, i, s.rnd) || new Uint8Array(s.w * s.h); s.num = c => N[c].reduce((a, j) => a + s.mine[j], 0); s.flag.fill(0); } return dig(s, [i]);
  },
  draw(g, s, t, v, done) {
    for (let i = 0; i < s.w * s.h; i++) { const x = i % s.w * C, y = (i / s.w | 0) * C, odd = (i % s.w + (i / s.w | 0)) % 2;
      if (s.open[i]) { px(g, x, y, C, C, odd ? '#e9d3a6' : '#e2c997'); const n = s.num(i); if (n) word(g, n, x + C / 2, y + C / 2, NUM[n], 19); continue; }
      px(g, x, y, C, C, odd ? '#7aa652' : '#6f9a4a'); px(g, x, y, C, 2, '#8bbb5e'); px(g, x, y + C - 3, C, 3, '#4f7a3a'); if (s.hit[i]) { px(g, x, y, C, C, '#c23f36'); } if (s.hit[i] || done && s.mine?.[i] && !s.flag[i]) { disc(g, x + 10, y + 11, 5, INK); px(g, x + 9, y + 3, 2, 4, INK); px(g, x + 8, y + 8, 2, 2, '#fff6da'); }
      if (s.flag[i]) { px(g, x + 7, y + 4, 2, 12, INK); px(g, x + 9, y + 4, 7, 6, '#ef6a4c'); px(g, x + 5, y + 15, 6, 2, INK); } }
  },
};
function dig(s, l) { const N = beside(s.w, s.h, true); let bad = false; for (const i of l) { if (s.mine[i]) { if (!bad) s.hit[i] = 1; bad = true; continue; } const q = [i]; while (q.length) { const c = q.pop(); if (s.open[c] || s.flag[c] && c !== i) continue; s.open[c] = 1; s.flag[c] = 0; if (!s.num(c)) q.push(...N[c].filter(j => !s.open[j])); } } return bad ? 'bad' : 'ok'; }
