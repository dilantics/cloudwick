// Gulp, a pelican sitting on the water. Three frames: awake, a blink, and beak open for a fish. P makes a tiny pixel painter (art.js).
import { wishPic } from './skyart.js'; import * as G from './gulp.js';
export const gulpArt = (P, INK) => [0, 1, 2].map(z => { const a = P(40, 34), F = ['#b9c4d6', '#dfe6ee', '#f7f9f8', '#ffffff'], B = ['#c9702a', '#ef9a3a', '#ffc768', '#ffe6a4'], up = z === 2 ? 3 : 0;
  a.b(25, 25, 12.5, 7.5, F, 1).b(35, 21, 3.6, 3, F, 4).b(28, 23, 7.5, 4.6, ['#8d9bb4', '#b9c4d6', '#dfe6ee'], 2).r(31, 26, 6, 2, '#5d6b86').r(29, 24, 6, 1, '#5d6b86');
  a.b(17, 17, 3.6, 7, F, 2).b(16.5, 8.5, 5.6, 5.2, F, 3).r(19, 2, 2, 3, '#ffe6a4').r(21, 4, 2, 2, '#ffe6a4');
  a.b(8, 15.5 + up * .5, 6.8, 4.2 + up * .6, B, 1); for (let i = 0; i < 13; i++) a.r(1 + i, 11 - up + (i > 9 ? -1 : 0), 1, 2, B[2]); a.r(0, 12 - up, 2, 2, B[0]).r(2, 13 - (up ? 1 : 0), 11, 1, B[0]); if (up) a.r(3, 12, 9, 2, '#7a2f22');
  if (z === 1) a.r(14, 8, 3, 1, INK); else a.r(15, 7, 2, 3, INK).p(15, 7, '#ffffff'); a.r(17, 11, 2, 1, '#f0a0a0'); return a.o().c(); });
export function drawGulp(art, g, s, list, X, Y, t, see, INK) {
  const [a, b] = G.at(); if (!s.found[G.GULP.isle] || !see(Math.floor(a), Math.floor(b))) return; list.push([b + .3, () => {
    const q = s.gulp, c = art.gulp[q?.got ? 2 : (t + 1) % 4.1 < .14 ? 1 : 0], x = X(a), y = Y(b + .35) + Math.round(Math.sin(t * 1.5)); g.strokeStyle = 'rgba(230,250,240,.55)'; g.lineWidth = 1; for (const k of [0, .5]) { const u = (t * .35 + k) % 1; g.globalAlpha = 1 - u; g.beginPath(); g.ellipse(x + 4, y - 3, 13 + u * 7, 3 + u * 2, 0, 0, 7); g.stroke(); } g.globalAlpha = 1;
    g.save(); g.beginPath(); g.rect(x - 30, y - 60, 60, 57); g.clip(); g.drawImage(c, x - (c.width >> 1), y - c.height + 2); g.restore(); if (q && !q.id) return; const fish = q && !q.got, w = fish ? 20 : 10, h = fish ? 20 : 9, v = y - c.height - h - 3 + Math.round(Math.sin(t * 3)), m = x - 4;
    g.fillStyle = INK; g.fillRect(m - w / 2 - 1, v - 1, w + 2, h + 2); g.fillRect(m - 2, v + h + 1, 4, 2); g.fillStyle = q?.got ? '#ffe08c' : '#fff6da'; g.fillRect(m - w / 2, v, w, h); g.fillRect(m - 1, v + h, 2, 2);
    if (fish) g.drawImage(wishPic(art, ['icon', 'fish_' + q.id]), m - 8, v + 2); else { g.fillStyle = INK; g.fillRect(m - 1, v + 1, 2, 4); g.fillRect(m - 1, v + 6, 2, 2); } }]);
}
