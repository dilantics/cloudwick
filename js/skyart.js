// Pictures of the eight sky creatures. Two frames each: awake, and a blink. P makes a tiny pixel painter (art.js).
export function skyArt(P, INK) {
  const W = '#ffffff', eye = (a, x, y, shut, h = 3) => shut ? a.r(x - 1, y + h - 1, 3, 1, INK) : a.r(x, y, 2, h, INK).p(x, y, W), rosy = (a, x, y) => a.r(x, y, 2, 1, '#f08a7a');
  const D = {
    // Pouch mole: velvet brown, pink snout and digging hands, cheeks full of coal.
    cobb: [30, 26, (a, z) => { const C = ['#3b3047', '#544563', '#71607f', '#96849f'], K = ['#c97b74', '#eea59a', '#ffd0c2'];
      a.b(15, 16, 11, 8.5, C, 1).b(15, 9.5, 8, 7, C, 3).b(8, 14, 4.5, 3.8, ['#71607f', '#96849f', '#b9a8bf'], 2).b(22, 14, 4.5, 3.8, ['#71607f', '#96849f', '#b9a8bf'], 4).b(15, 20, 6, 4, ['#96849f', '#b9a8bf'], 1);
      a.b(15, 11.5, 3.4, 2.4, K, 1).r(14, 10, 3, 2, '#d4606a').p(14, 10, W); a.b(5, 21, 3.4, 2.8, K, 2).b(25, 21, 3.4, 2.8, K, 5); for (const x of [3, 5, 7, 23, 25, 27]) a.r(x, 23, 1, 2, '#fff0e4'); eye(a, 10, 7, z, 2); eye(a, 19, 7, z, 2); a.r(6, 13, 2, 2, '#1e1b2b').r(23, 13, 2, 2, '#1e1b2b'); }],
    // Glass snail: a coiled shell you can see the sky through.
    sill: [32, 28, (a, z) => { const B = ['#b9764a', '#dfa066', '#f6c98d', '#ffe6b8'], G = ['#3f8fa8', '#6fc3d2', '#aee8ea', '#f0fffb'];
      a.b(15, 23, 13, 3.6, B, 1).b(25, 18, 4.2, 6.5, B, 2).l(23, 11, 22, 5, B[2], 2).l(27, 11, 28, 5, B[2], 2).b(22.5, 4.5, 2.2, 2.2, z ? [B[1], B[2]] : ['#ffffff', '#ffffff']).b(29, 4.5, 2.2, 2.2, z ? [B[1], B[2]] : ['#ffffff', '#ffffff']); if (!z) a.r(22, 4, 2, 2, INK).r(28, 4, 2, 2, INK);
      a.b(12, 13, 10, 9.5, G, 1); for (let i = 0; i < 34; i++) { const t = i * .32, r = 8.4 - i * .235; a.p(12 + Math.cos(t) * r, 13 + Math.sin(t) * r, '#2f7389'); } a.r(6, 7, 4, 2, W).r(5, 9, 2, 2, W).r(16, 17, 2, 2, '#ffb347').r(8, 17, 2, 1, '#ff8d63'); rosy(a, 26, 19); a.r(24, 21, 4, 1, B[0]); }],
    // Cloud whale calf: floats, white belly, a little puff from the top.
    tully: [40, 30, (a, z) => { const C = ['#3f6fa3', '#5b95c6', '#86bfe0', '#bfe6f2'], F = ['#eaf4f6', '#ffffff'];
      a.b(17, 18, 14.5, 9.5, C, 1); for (let y = 0; y < 30; y++) for (let x = 0; x < 34; x++) if (y > 19 + (x > 24 ? (x - 24) * -.25 : 0) && a.g(x, y)) a.p(x, y, (x + y) % 5 ? F[1] : '#dcebf0'); for (const x of [7, 11, 15, 19]) a.r(x, 22, 1, 4, '#b9d3de');
      a.b(31, 14, 4, 4, C, 3).b(34, 8, 4.5, 3, C, 2).b(37.5, 12, 2.6, 3.6, C, 5).b(20, 23, 5, 2.4, [C[0], C[1]], 1); eye(a, 8, 15, z); rosy(a, 6, 19); a.r(3, 19, 4, 1, C[0]); a.b(15, 4, 3, 2.2, F).b(19, 5.5, 2.4, 1.8, F).b(11.5, 5.5, 2.2, 1.6, F).r(15, 6, 1, 3, F[1]); }],
    // Moss toad: a mossy hump with a flower growing out of it.
    fen: [30, 26, (a, z) => { const C = ['#4e6b2c', '#6f9440', '#9dbf57', '#cfe08a'], M = ['#2f6b4f', '#4a9152', '#7cc25a'];
      a.b(15, 17, 12, 8, C, 1).b(15, 10.5, 9, 4, M, 2).b(8, 12, 4, 3, M, 4).b(22, 12, 4, 3, M, 6); a.b(15, 20, 8, 4.4, ['#e6dc9c', '#fbf3c4'], 1); a.b(7.5, 10, 3.6, 3.6, C, 3).b(22.5, 10, 3.6, 3.6, C, 5); eye(a, 7, 9, z); eye(a, 22, 9, z); a.r(9, 16, 12, 1, '#3c5423').p(8, 15, '#3c5423').p(21, 15, '#3c5423'); rosy(a, 6, 15); rosy(a, 22, 15);
      a.b(5, 23, 4, 2, C, 1).b(25, 23, 4, 2, C, 2).r(15, 3, 1, 5, M[1]).r(13, 1, 5, 3, '#ff9ab0').r(14, 0, 3, 5, '#ff9ab0').r(15, 2, 1, 1, '#fff0a8'); }],
    // Ribbon bird: small and round, with two long streamers for a tail.
    wren: [36, 30, (a, z) => { const C = ['#a8475a', '#d8687a', '#f49a9a', '#ffd0c4'], T = ['#2f8f8c', '#7fd8cf'];
      for (let i = 0; i < 18; i++) { const y = Math.sin(i * .55) * 2.4; a.r(20 + i * .85, 17 + i * .35 + y, 2, 2, T[i % 4 < 2 ? 0 : 1]).r(19 + i * .8, 20 + i * .45 - y, 2, 2, i % 4 < 2 ? '#e8bb55' : '#fff0a8'); }
      a.b(13, 15, 8.5, 8, C, 1).b(12, 19, 5.5, 4, ['#ffe6d8', '#fff6ee'], 1).b(18, 15, 4, 5, [C[0], C[1]], 3).l(12, 7, 10, 2, C[1], 2).l(14, 7, 15, 3, C[2], 1); eye(a, 8, 12, z); rosy(a, 9, 17); a.r(2, 14, 4, 2, '#e8a03a').r(3, 16, 3, 1, '#b5762a').r(10, 23, 1, 4, '#b5762a').r(14, 23, 1, 4, '#b5762a').r(8, 27, 4, 1, '#b5762a').r(13, 27, 4, 1, '#b5762a'); }],
    // Dusk owl: violet, moon-pale face, a wisp of star on the brow.
    taper: [28, 32, (a, z) => { const C = ['#352c58', '#4f4280', '#7462ae', '#a593d6'], F = ['#cfc0ea', '#f1e8ff'];
      a.b(14, 19, 10, 11, C, 1).b(14, 10.5, 10, 7.5, C, 2).l(5, 5, 7, 1, C[1], 2).l(21, 5, 20, 1, C[1], 2).b(9.5, 11, 4.6, 4.6, F, 1).b(18.5, 11, 4.6, 4.6, F, 1); if (z) a.r(7, 11, 5, 1, INK).r(16, 11, 5, 1, INK); else a.r(8, 9, 4, 4, INK).r(16, 9, 4, 4, INK).r(8, 9, 2, 2, '#ffcf6b').r(16, 9, 2, 2, '#ffcf6b');
      a.r(13, 13, 2, 3, '#e8a03a').b(14, 22, 6, 6.5, ['#8f7fc4', '#c3b4e6'], 2); for (const [x, y] of [[11, 19], [15, 19], [13, 22], [17, 22], [10, 23], [14, 25]]) a.r(x, y, 2, 1, C[1]); a.b(4.5, 20, 2.6, 7, [C[0], C[1]], 1).b(23.5, 20, 2.6, 7, [C[0], C[1]], 2).r(10, 29, 3, 2, '#e8a03a').r(15, 29, 3, 2, '#e8a03a').r(13, 4, 2, 4, '#fff0a8').r(12, 5, 4, 2, '#fff0a8'); }],
    // Snow seal: a white dumpling with whiskers.
    ladle: [36, 24, (a, z) => { const C = ['#a9c3d2', '#d3e4ea', '#f2f9fb', '#ffffff'];
      a.b(20, 16, 13, 6.8, C, 1).b(10, 11.5, 8.5, 8, C, 2).b(32, 18, 3, 2.4, C, 1).b(33, 13.5, 2.4, 3, C, 2).b(15, 21, 4.4, 2, [C[0], C[1]], 1).b(5, 21, 3.4, 1.8, [C[0], C[1]], 1); eye(a, 5, 9, z); eye(a, 13, 9, z); a.b(10, 14, 3.4, 2.4, [C[1], C[3]]).r(9, 12, 3, 2, INK).p(9, 12, '#8a86a0'); for (const [x, y] of [[4, 14], [3, 16], [14, 14], [15, 16]]) a.r(x, y, 3, 1, '#8aa5b5'); rosy(a, 3, 12); rosy(a, 15, 12); for (const [x, y] of [[20, 11], [24, 13], [28, 14], [22, 15]]) a.r(x, y, 2, 1, C[0]); }],
    // Ember newt: dark hide with fire along its back and the tip of its tail.
    tongs: [38, 26, (a, z) => { const C = ['#40252f', '#6b3436', '#a04a3a', '#d4714a'], F = ['#d9482f', '#f47b34', '#ffb347', '#fff0a8'];
      a.b(19, 17, 11, 5.6, C, 1).l(27, 17, 33, 12, C[1], 4).l(33, 12, 34, 8, C[1], 3).b(34.5, 5, 2.6, 4, F, 1).b(9, 13, 8, 6.5, C, 2).b(10, 17, 6, 2.6, ['#efb27a', '#ffd9a0'], 1); for (const [x, y, h] of [[12, 5, 3], [16, 9, 3], [20, 9, 4], [24, 11, 3]]) a.r(x, y - h + 2, 2, h + 1, F[1]).r(x, y - h + 3, 1, h - 1, F[3]);
      for (const x of [9, 13, 22, 26]) a.r(x, 21, 3, 3, C[0]); eye(a, 5, 11, z); eye(a, 12, 11, z); a.r(6, 17, 7, 1, C[0]); rosy(a, 3, 15); rosy(a, 14, 15); for (const [x, y] of [[18, 16], [22, 17], [26, 16]]) a.r(x, y, 2, 1, F[2]); }],
  };
  return Object.fromEntries(Object.entries(D).map(([id, [w, h, draw]]) => [id, [0, 1].map(z => { const a = P(w, h); draw(a, z); return a.o().c(); })]));
}
// A picture of what an ask is about, small enough for the bubble. art is everything sprites() made.
const made = new WeakMap();
export function wishPic(art, [kind, k]) {
  const l = made.get(art) || made.set(art, {}).get(art), key = kind + k; if (l[key]) return l[key]; const src = [kind === 'foe' ? art[k] : art.icons[k] || art[k]].flat()[0], c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'), z = Math.min(1, 16 / src.width, 16 / src.height), w = Math.round(src.width * z), h = Math.round(src.height * z); g.imageSmoothingEnabled = false; g.drawImage(src, (16 - w) >> 1, (16 - h) >> 1, w, h); return l[key] = c;
}
