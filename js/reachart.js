// The five clingvines: the crop, the coil in the bag, and the tendrils on a chest that has been fed.
// leaves from dark to light, then the flower.
const TONES = { cling: [['#1f5a4a', '#2f8a6a', '#5cc48c', '#b6f0b4'], ['#c25a8a', '#f0a0c0', '#ffe0ec']],
  shellvine: [['#1a4f6a', '#2f86a0', '#6fc8cc', '#d4f8ee'], ['#d08a6a', '#ffc8a8', '#fff2e4']],
  moonvine: [['#2f2a66', '#5a52a8', '#9a92e0', '#dcd8ff'], ['#8fa8e0', '#dfe8ff', '#ffffff']],
  goldvine: [['#5f5a14', '#a09a24', '#e0c83e', '#fff6b0'], ['#3f7a2a', '#7fc04a', '#dcf6a0']],
  twinvine: [['#6a6494', '#a8a2d4', '#dcd6f8', '#ffffff'], ['#c89a2a', '#ffe07a', '#fffbe0']] };
export function reachArt(P, S, I) {
  for (const k in TONES) { const [G, TIP] = TONES[k];
    S.crops[k] = [0, 1, 2, 3].map(v => { const a = P(18, 22), h = [4, 9, 14, 17][v]; a.r(8, 20 - h, 2, h, '#a9713f').r(8, 20 - h, 1, h, '#d9a066');
      for (let i = 0; i < h; i++) { const x = 8.5 + Math.sin(i * .9) * 3.4; a.r(Math.round(x), 20 - i, 2, 1, G[1 + (i % 3 === 0)]); if (i % 4 === 2) a.b(x + (i % 8 > 3 ? 2 : -1.5), 20 - i, 1.8, 1.3, G); }
      if (v === 3) for (const [x, y] of [[4, 6], [13, 9], [5, 14], [9, 2]]) a.b(x, y, 1.8, 1.7, TIP); return a.o().c(); });
    const a = P(16, 16); for (let i = 0; i < 60; i++) { const t = i / 60 * 9.6, r = .6 + t * .62; a.r(Math.round(7 + Math.cos(t) * r), Math.round(8 + Math.sin(t) * r), 1, 1, G[2]); }
    a.b(3, 3.5, 2, 1.5, G).b(12.5, 12.5, 2, 1.5, G).b(12.5, 4, 1.9, 1.8, TIP); I[k] = a.o().c(); }
}
// Drawn over a chest standing with its foot in the middle of x and at y. One tendril more for each step, in the colour of its vine.
const BITS = [[[-7, -4], [-6, -3], [-7, -2], [-8, -1], [-9, 0]], [[6, -4], [7, -3], [6, -2], [7, -1], [8, 0]], [[-6, -5], [-5, -6], [-6, -7], [-7, -8], [-6, -9]], [[5, -5], [6, -6], [5, -7], [6, -8], [5, -9]], [[-5, -10], [-4, -11], [-3, -10], [-2, -11], [-1, -12]], [[4, -10], [3, -11], [2, -10], [1, -11], [2, -13]]];
const OF = ['cling', 'cling', 'shellvine', 'moonvine', 'goldvine', 'twinvine'];
export function tendrils(g, m, x, y, t) {
  for (let i = 0; i < Math.min(BITS.length, m.reach | 0); i++) { const [G, TIP] = TONES[OF[i]]; for (const [n, [a, b]] of BITS[i].entries()) { const w = n > 3 ? Math.round(Math.sin(t * 1.6 + i + m.x) * .6) : 0; g.fillStyle = G[0]; g.fillRect(x + a - 1 + w, y + b, 3, 2); g.fillStyle = G[1 + n % 2]; g.fillRect(x + a + w, y + b, 2, 1); if (n === 4) { g.fillStyle = TIP[1]; g.fillRect(x + a + w, y + b - 1, 1, 1); } } }
}
