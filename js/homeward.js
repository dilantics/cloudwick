// The wicks on their way home, small and far off in the sky behind the islands, and the sun once it burns again. Never explained in words.
// It only reads s.stage and s.stats.sunAt: when the last boss's fire was given back, 0 until then. Nothing here changes the world.
import { canvas } from './art.js'; import { DAY, WON, BEACON } from './rules.js'; import { HUES } from './hues.js';
// How many are in the sky of a phone-sized screen: some at the ending, more for every far place the light reaches, all of them after the sun.
export const FLOCK = [5, 7, 9, 12, 15, 18], ALL = 48, MOST = 90, T = 16;
export const SCENE = { rise: 7, noon: 13, set: 24, end: 30 }; // seconds after the sun is lit: it is up, it is highest, it is gone, the window opens
export const since = s => s.stats?.sunAt > 0 ? s.time - s.stats.sunAt : -1;
export const playing = s => { const u = since(s); return u >= 0 && u < SCENE.end; };
const mod = (v, n) => ((v % n) + n) % n, ease = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// How many wicks should be in a sky of w by h big pixels.
export function flock(s, w, h) { if (s.stage < WON && !(s.stats?.sunAt > 0)) return 0; const u = since(s), a = FLOCK[Math.min(FLOCK.length - 1, Math.max(0, s.stage - WON))], n = u < 0 ? a : a + (ALL - a) * ease((u - SCENE.noon) / (SCENE.end - SCENE.noon)); return Math.min(MOST, Math.round(n * Math.max(1, w * h / 84000))); }
// Where the sun stands: [across 0 to 1, height 0 to 1, how low and red 0 to 1], or null when it is down. The first day is the scene, after that it keeps the game's own hours.
export function sunAt(s, hour) {
  const u = since(s); if (u < 0) return null; let v; if (u < SCENE.end) { if (u >= SCENE.set) return null; v = u < SCENE.rise ? u / SCENE.rise * .3 : .3 + (u - SCENE.rise) / (SCENE.set - SCENE.rise) * .7; } else { const up = 1 - DAY.dawn + DAY.night; v = mod(hour - DAY.dawn, 1) / up; if (v >= 1 || v * up * DAY.secs > u) return null; /* that dawn was before it was lit */ }
  return [v, Math.sin(v * Math.PI), Math.pow(Math.abs(v * 2 - 1), 3)];
}
// The first evening: how warm and how dark the sky is, on top of the hour. It fades in as the sun goes down, and out again after the window has opened.
export const evening = s => { const u = since(s); return u < 0 || u > SCENE.end + 20 ? 0 : ease((u - SCENE.noon - 3) / 8) * (1 - ease((u - SCENE.end) / 20)); };
const PICS = {};
// A wick in a paper boat. big: 0 far, 1 near. hue: whose colours. f: the flame's flicker.
function wick(big, hue, f) {
  const id = big + '.' + hue + '.' + f; if (PICS[id]) return PICS[id]; const H = HUES[hue], F = H.flame || ['#e8622c', '#ff9d3c', '#ffd36b', '#fff6da'], S = H.scarf, c = PICS[id] = canvas(big ? 17 : 9, big ? 20 : 11), g = c.getContext('2d'), r = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
  if (!big) { r(3, 1, 3, 1, '#8a5a34'); r(2, 2, 5, 4, F[1]); r(3, 3 - f, 3, 3, F[2]); r(4, 4, 1, 1, F[3]); r(2, 6, 5, 1, S[1]); r(0, 7, 9, 1, '#f4ead2'); r(1, 8, 7, 1, '#d9c8a6'); r(2, 9, 5, 1, '#b39c7a'); return c; }
  r(7, 0, 3, 1, '#5b3a2a'); r(5, 1, 7, 1, '#c98f3a'); r(4, 2, 9, 7, '#5b3a2a'); r(5, 2, 7, 7, F[0]); r(5, 4 - f, 7, 5 + f, F[1]); r(6, 4 + f, 5, 4 - f, F[2]); r(7, 6, 3, 2, F[3]); r(6, 5, 1, 2, '#2a2237'); r(10, 5, 1, 2, '#2a2237');
  r(4, 9, 9, 2, S[1]); r(4, 9, 9, 1, S[2]); r(12, 10, 2, 2, S[0]); r(5, 11, 7, 2, H.coat[1]);
  r(0, 12, 2, 1, '#fff8e6'); r(15, 12, 2, 1, '#fff8e6'); r(0, 13, 17, 2, '#f4ead2'); r(1, 15, 15, 1, '#e4d5b4'); r(2, 16, 13, 1, '#cdb993'); r(4, 17, 9, 1, '#a99271'); r(8, 13, 1, 4, '#d9c8a6'); return c;
}
const GLOWS = {}, glow = (r, k) => { const id = r + k; if (GLOWS[id]) return GLOWS[id]; const c = GLOWS[id] = canvas(r * 2, r * 2), g = c.getContext('2d'), q = g.createRadialGradient(r, r, 0, r, r, r); q.addColorStop(0, k); q.addColorStop(1, 'transparent'); g.fillStyle = q; g.fillRect(0, 0, r * 2, r * 2); return c; };
// The sun, in flat steps like everything else.
const disc = (g, x, y, a, k) => { g.fillStyle = k; for (let v = -a; v <= a; v++) { const w = Math.round(Math.sqrt(a * a - v * v)); g.fillRect(x - w, y + v, w * 2 + 1, 1); } };
const SUNS = [['#ffe9a6', '#fff4cf', '#fffdf2'], ['#f58a5a', '#ffb070', '#ffd59a']];
function drawSun(g, w, h, s, at, back) {
  const [v, up, red] = at, big = playing(s) ? 1 : 0, R0 = Math.round(Math.min(w, h * .6) * (big ? .2 : .12)), x = Math.round(-R0 + v * (w + R0 * 2)), y = Math.round(h * .62 - up * h * (big ? .4 : .46)), t = s.time, K = SUNS[red > .55 ? 1 : 0];
  g.globalAlpha = .4; const q = glow(R0 * 3, red > .55 ? '#ff9a62' : '#ffe7a0'); g.drawImage(q, x - R0 * 3, y - R0 * 3); g.globalAlpha = 1;
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + t * .04, l = R0 * (1.32 + (i % 2) * .16 + Math.sin(t * .8 + i) * .04); for (let d = R0 * 1.14; d < l; d += 2) { g.fillStyle = K[0]; g.fillRect(Math.round(x + Math.cos(a) * d) - 1, Math.round(y + Math.sin(a) * d) - 1, 2, 2); } }
  disc(g, x, y, R0, K[0]); disc(g, x, y, Math.round(R0 * .86), K[1]); disc(g, x, y, Math.round(R0 * .64), K[2]);
  back.light(x, y, R0 * (big ? 5 : 4), red > .55 ? '#ff9a5a' : '#ffdc8c', big ? .1 : .08);
}
// Everyone's own way across the sky. They drift towards the beacon wherever you stand, and hang about once they are over it.
const FLY = { dx: 0, dy: 0, x: 0, y: 0 };
export function drawHome(g, s, w, h, cx, cy, dt, t, hour, night, back) {
  const at = sunAt(s, hour); if (at) drawSun(g, w, h, s, at, back);
  const n = flock(s, w, h); if (!n) return 0; const bx = BEACON.x * T - (cx + w / 2), by = BEACON.y * T - (cy + h / 2), far = Math.hypot(bx, by), k = Math.min(1, far / 300) / (far || 1), e = 1 - Math.exp(-Math.min(dt, .1) * .8);
  FLY.dx += (bx * k - FLY.dx) * e; FLY.dy += (by * k - FLY.dy) * e; const sp = playing(s) ? 26 : 5; FLY.x += FLY.dx * dt * sp; FLY.y += FLY.dy * dt * sp;
  for (let i = 0; i < n; i++) {
    const big = i % 4 === 1 || (i > 18 && i % 3 === 0) ? 1 : 0, par = big ? .3 : .16, pace = big ? 1 : .6 + (i % 3) * .1, W = w + 60, H = h + 60, x = Math.round(mod(i * 137.5 + 40 + FLY.x * pace - cx * par, W) - 30 + Math.sin(t * .23 + i * 1.9) * 5), y = Math.round(mod(i * 83.3 + i * i * 11 + FLY.y * pace - cy * par, H) - 30 + Math.sin(t * .9 + i * 2.3) * 2), hue = (i * 5 + (i >> 2)) % HUES.length, c = wick(big, hue, Math.sin(t * 5 + i * 1.7) > .2 ? 1 : 0), G = big ? 20 : 10;
    g.globalAlpha = .34 + night * .3; g.drawImage(glow(G, '#ffcf78'), x - G, y - G); g.globalAlpha = big ? .92 : .8; if (FLY.dx < 0) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(c, -(c.width >> 1), y - (c.height >> 1)); g.restore(); } else g.drawImage(c, x - (c.width >> 1), y - (c.height >> 1));
  }
  g.globalAlpha = 1; return n;
}
