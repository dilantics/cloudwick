// The far view: the whole of the beacon's light seen from high above. It opens while the beacon's window is open, and by itself when a repair lets the light reach new islands.
// A picture only: it reads the world and never changes it. It lies over the real view and fades with the zoom, so either can be let go of at any moment.
import * as R from './rules.js'; import * as S from './sim.js'; import { byTower } from './towers.js'; import { canvas, INK, landColor, lakeColor } from './art.js';
const T = 16, Q = 8, M = 8, B = R.BEACON, BX = B.x + .5, BY = B.y + .5; // Q: tiles along one square of ground. M: dots for each tile in its small picture
export const CLOSE = 13, FAR = .55, PLAIN = 3.4; // pixels a tile: the closest it goes, the farthest, and how small new islands may get before the view flies over to them
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), ease = u => { u = clamp(u, 0, 1); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };

// ---------- which islands, and how to fit them (tested in test/lookout.mjs)
export const ISLES = Object.entries(R.ISLANDS).filter(([, I]) => !I.floor).map(([id, I]) => { const q = I.rects, rx = q ? Math.max(...q.map(([x, , w]) => Math.max(I.cx - x, x + w - I.cx))) : I.rx, ry = q ? Math.max(...q.map(([, y, , h]) => Math.max(I.cy - y, y + h - I.cy))) : I.ry; return { id, x: I.cx + .5, y: I.cy + .5, rx: rx || 4, ry: ry || 4, d: Math.hypot(I.cx - B.x, I.cy - B.y), boss: !!I.boss, main: !I.boss && I.kind !== 'gloom', name: I.name.replace(/^The (.)/, (_, c) => c.toUpperCase()) }; });
export const inLight = stage => ISLES.filter(I => I.d <= R.LIGHT[stage]);
// What the repair that led to this stage has opened. Two that share a spot count once.
export const opened = stage => stage < 1 ? [] : ISLES.filter(I => I.d <= R.LIGHT[stage] && I.d > R.LIGHT[stage - 1]).sort((a, b) => b.main - a.main).filter((I, n, l) => !l.slice(0, n).some(o => Math.hypot(o.x - I.x, o.y - I.y) < 3));
export const boxOf = (l, pad = 2) => { const x0 = Math.min(...l.map(I => I.x - I.rx)) - pad, y0 = Math.min(...l.map(I => I.y - I.ry)) - pad, x1 = Math.max(...l.map(I => I.x + I.rx)) + pad, y1 = Math.max(...l.map(I => I.y + I.ry)) + pad; return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }; };
// The camera that shows a box inside the free part of the screen. x, y: the tile in the middle of the whole screen. k: pixels a tile.
export function fit(b, free, sw, sh, most = CLOSE) { const k = clamp(Math.min(free.w / b.w, free.h / b.h), FAR, most); return { k, x: b.x + b.w / 2 - (free.x + free.w / 2 - sw / 2) / k, y: b.y + b.h / 2 - (free.y + free.h / 2 - sh / 2) / k }; }
// Between two cameras. The zoom changes by the same share every moment, and the view keeps heading for one spot instead of swinging about.
export function between(a, b, u) { const k = a.k * Math.pow(b.k / a.k, u), v = Math.abs(1 / a.k - 1 / b.k) < 1e-3 || Math.abs(Math.log(a.k / b.k)) < .15 ? u : (1 / a.k - 1 / k) / (1 / a.k - 1 / b.k); return { k, x: a.x + (b.x - a.x) * v, y: a.y + (b.y - a.y) * v }; }
// What happens after a repair, in seconds. home is the real view, wide has the beacon and the new islands, near only the new ones.
export function plan(wide, near) { const l = [{ to: 'home', d: .55 }, { to: 'home', d: .95, hold: true }, { to: 'wide', d: 1.35, grow: [.55, 1.9] }, { to: 'wide', d: near ? .9 : .8, hold: true }]; if (near && wide.k < PLAIN && near.k > wide.k * 1.25) l.push({ to: 'near', d: 1.2 }); l.push({ to: 'at', d: near ? 2.4 : .7, hold: true }); return l; }

let U, cv, g, mask, mg, words, wg, view, hint, on = false, mode = '', cam = null, from = null, to = null, seg = 0, segs = [], t = 0, all = 0, ring = 0, ringTo = 0, ringFrom = 0, grew = 0, free = null, held = null, alpha = 0, news = [], lit = {}, leaving = 0, stage = 0, still = false, freeAt = 0, drop = 0;
export const active = () => mode === 'show', looking = () => mode === 'look', shade = () => alpha;
const real = () => ({ k: view.z * T, x: view.cam.x / T, y: view.cam.y / T });
const slow = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function setup(o) {
  U = o; view = o.view; cv = canvas(1, 1); cv.id = 'farview'; cv.setAttribute('aria-hidden', 'true'); view.high.after(cv); g = cv.getContext('2d'); mask = canvas(1, 1); mask.id = 'fardark'; mask.setAttribute('aria-hidden', 'true'); mg = mask.getContext('2d'); hint = document.createElement('p'); hint.id = 'farhint'; hint.textContent = matchMedia('(pointer: coarse)').matches ? 'Tap to go back' : 'Click or press a key to go back'; words = canvas(1, 1); words.id = 'farnames'; words.setAttribute('aria-hidden', 'true'); wg = words.getContext('2d'); cv.after(mask, words, hint);
  cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); for (const e of ['pointerup', 'pointercancel']) cv.addEventListener(e, up); cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('wheel', e => { if (mode !== 'look' || leaving) return; e.preventDefault(); zoom(Math.exp(-clamp(e.deltaY, -120, 120) * .0025), e.clientX, e.clientY); }, { passive: false });
  // Any key ends the show. Walking keys go on to walk, the others only end it.
  addEventListener('keydown', e => { if (!active() || leaving || e.repeat || /^(Shift|Control|Alt|Meta|Tab)$/.test(e.key)) return; skip(); if (!/^(arrow.*|[wasd])$/i.test(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
}
function begin() { if (!on) { on = true; cam = real(); alpha = 0; lit = {}; collect(); } leaving = 0; held = null; document.body.classList.add('far'); still = slow(); }
// Gone at once, for another world or the main menu.
export function off() { on = false; mode = ''; alpha = 0; leaving = 0; segs = []; fingers.clear(); if (view) { view.keep = null; layers(); g.clearRect(0, 0, cv.width, cv.height); } document.body.classList.remove('far', 'show'); }
// While the beacon's window is open.
export function look() { begin(); mode = 'look'; stage = U.state().stage; ring = ringTo = S.lightOf(U.state()); news = []; from = cam; t = 0; freeAt = 0; }
// The window closed: back to Wick.
export function back(secs = .6) { if (!on || leaving || mode !== 'look') return; go(secs); }
function go(secs) { leaving = secs; from = { ...cam }; t = 0; fingers.clear(); view.keep = null; document.body.classList.remove('far', 'show'); }
export function skip() { if (!active() || leaving) return; U.over(true); go(.45); }
// After a repair: a moment beside the beacon, then up and out as the light spreads, then home.
export function show(now) {
  begin(); mode = 'show'; stage = now; document.body.classList.add('show'); ringFrom = ring = view.keep = R.LIGHT[now - 1]; ringTo = R.LIGHT[now]; grew = 0; news = opened(now); for (const I of news) delete lit[I.id]; from = { ...cam }; t = all = seg = 0; aim();
  segs = plan(to.wide, news.length ? to.near : null); return segs.reduce((n, q) => n + q.d, 0);
}
// Where the show goes, worked out again when the screen turns.
function aim() { const r = room(), sw = innerWidth, sh = innerHeight, me = ISLES.find(I => I.id === 'beacon'); to = { sw, sh, wide: fit(boxOf(news.length ? [me, ...news] : inLight(stage), 5), r, sw, sh, 9), near: news.length ? fit(boxOf(news, 5), r, sw, sh, 9) : null }; }
// The part of the screen with nothing on top of it.
function room() {
  const sw = innerWidth, sh = innerHeight, st = U.inset(), s = U.sheet(); if (mode === 'show' || !s) return { x: 14, y: st + 118, w: sw - 28, h: Math.max(120, sh - st - 178) };
  const r = s.getBoundingClientRect(), y = st + 26; if (sw >= 820) return { x: 20, y, w: Math.max(200, r.left - 40), h: sh - y - 20 };
  return { x: 10, y, w: sw - 20, h: Math.max(130, r.top - y - 12) };
}

// ---------- fingers and the mouse: drag to look about, pinch or scroll to zoom, tap to go back
const fingers = new Map(); let gone = 0, spread = 0;
const bounds = () => { const b = boxOf(inLight(U.state().stage), 6); return b; };
function hold(c) { const b = bounds(); held = { k: clamp(c.k, FAR, CLOSE), x: clamp(c.x, b.x, b.x + b.w), y: clamp(c.y, b.y, b.y + b.h) }; if (!still) t = 9; cam = { ...held }; }
function zoom(f, x, y) { const k = clamp(cam.k * f, FAR, CLOSE), dx = x - innerWidth / 2, dy = y - innerHeight / 2; hold({ k, x: cam.x + dx / cam.k - dx / k, y: cam.y + dy / cam.k - dy / k }); }
function down(e) { e.preventDefault(); if (active()) { if (all > .5) skip(); return; } if (mode !== 'look' || leaving) return; if (!fingers.size) gone = 0; try { cv.setPointerCapture(e.pointerId); } catch {} fingers.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (fingers.size > 1) gone = 99; spread = apart(); }
const apart = () => { const [a, b] = [...fingers.values()]; return b ? Math.hypot(a.x - b.x, a.y - b.y) : 0; };
function move(e) {
  const f = fingers.get(e.pointerId); if (!f || mode !== 'look' || leaving) return; const n = Math.min(2, fingers.size), dx = (e.clientX - f.x) / n, dy = (e.clientY - f.y) / n; gone += Math.abs(dx) + Math.abs(dy); f.x = e.clientX; f.y = e.clientY; if (gone < 9) return;
  hold({ k: cam.k, x: cam.x - dx / cam.k, y: cam.y - dy / cam.k }); if (fingers.size > 1) { const [a, b] = [...fingers.values()], now = apart(); if (spread > 10 && now > 10) zoom(now / spread, (a.x + b.x) / 2, (a.y + b.y) / 2); spread = now; }
}
function up(e) { if (!fingers.delete(e.pointerId)) return; spread = apart(); if (!fingers.size && e.type === 'pointerup' && gone < 9 && mode === 'look' && !leaving) U.close(); }

// ---------- small pictures of the ground, painted a few rows a frame, and painted again only where something was built
const SKY = Math.max(...ISLES.map(I => I.y + I.ry)) + 10; // the mines lie below this, and are no part of the sky
let mini = new Map(), rough = [], want = [], of = null, half = null, tmp = null, scanAt = -1e9;
function collect() {
  const s = U.state(); if (of !== s) { of = s; mini = new Map(); half = null; } scanAt = performance.now(); const sum = new Map(), add = (k, what) => { k = +k; const x = k % R.W, y = k / R.W | 0, a = x >> 3; if (y > SKY) return; const h = (Math.imul(k, 31) + what * 7919) | 0; for (const b of new Set([y >> 3, Math.max(0, y - 2) >> 3, (y + 2) >> 3])) { const q = b * 1000 + a; sum.set(q, ((sum.get(q) || 0) + h) | 0); } };
  const n = v => { let h = 5; for (const c of String(v)) h = Math.imul(h, 33) + c.charCodeAt(0) | 0; return h; };
  for (const k in S.MAP.land) if (S.MAP.land[k] && !s.dug?.[k] && !R.ISLANDS[S.MAP.land[k].isle]?.floor) add(k, 1); for (const k in S.LAKE) add(k, 2); for (const k in s.tiles) add(k, n(s.tiles[k])); for (const k in s.pools || {}) add(k, 4); for (const k in s.bridges || {}) add(k, 5); for (const k in s.floors) add(k, n(s.floors[k])); for (const k in s.beds) add(k, 6); for (const k in s.nodes) if (s.nodes[k].k && s.nodes[k].t <= 0) add(k, n(s.nodes[k].k)); for (const m of Object.values(s.machines)) add(S.key(m.x, m.y), n(m.kind + (m.v || '') + (m.look || '') + (m.tier || '')));
  want = []; for (const [q, sig] of sum) { const a = q % 1000, b = q / 1000 | 0, was = mini.get(q); if (was) was.live = true; if (was?.sig !== sig) want.push({ q, a, b, sig, d: Math.hypot(a * Q + 4 - BX, b * Q + 4 - BY) }); } for (const [q, c] of mini) { if (!sum.has(q)) mini.delete(q); }
  want = want.filter(c => c.d < R.LIGHT[Math.min(R.LIGHT.length - 1, s.stage + 1)] + 12 || S.towers(s).length).sort((a, b) => a.d - b.d); rough = want.filter(c => !mini.has(c.q));
}
// First a plain colour for every tile, which takes no time at all, so nothing is ever missing while the real pictures are painted.
function sketch(c) { const s = U.state(), x = c.a * Q, y = c.b * Q, cv = canvas(Q, Q), g = cv.getContext('2d'), d = g.createImageData(Q, Q); for (let i = 0; i < Q * Q; i++) { const u = x + i % Q, v = y + (i / Q | 0), k = S.tileAt(s, u, v), l = !k && (S.poolAt(s, u, v) || S.lakeAt(s, u, v)); if (k || l) d.data.set([...(k ? landColor(k) : lakeColor(l)).slice(0, 3), 255], i * 4); } g.putImageData(d, 0, 0); mini.set(c.q, { cv, x, y, sig: null, d: c.d, in: 0 }); }
const first = c => { while (Array.isArray(c)) c = c.find(Boolean); return c?.width ? c : null; };
function things(s, c) { // everything that stands on this square or just below it, back to front
  const A = view.art, x0 = c.a * Q, y0 = c.b * Q, l = [], G = tmp.getContext('2d'); for (let y = y0 - 1; y < y0 + Q + 3; y++) for (let x = x0 - 1; x <= x0 + Q; x++) { const k = S.key(x, y); if (x < 0 || y < 0 || x >= R.W) continue; const f = s.floors[k] && first(A.floors[s.floors[k]]); if (f) l.push([-1, f, x * T, y * T]); if (s.beds[k]) l.push([-1, first(A.bed), x * T, y * T]); const n = s.nodes[k], im = n?.k && n.t <= 0 && first(A[n.k]); if (im) l.push([y, im, (x + .5) * T - im.width / 2, (y + .95) * T - im.height]); }
  for (const m of Object.values(s.machines)) if (m.x >= x0 - 2 && m.x <= x0 + Q + 1 && m.y >= y0 - 1 && m.y < y0 + Q + 3) { const im = A.walls[m.kind] ? A.walls[m.kind].front : first(m.look || m.tier ? A.trimmed(m.kind, m.look || m.tier) : A[m.kind + (m.v ? m.v + 1 : '')]); if (im) l.push([m.y, im, (m.x + .5) * T - im.width / 2, (m.y + 1) * T - im.height]); }
  for (const [, im, x, y] of l.sort((a, b) => a[0] - b[0])) if (im) G.drawImage(im, Math.round(x - x0 * T), Math.round(y - y0 * T));
}
function paint(ms) {
  const end = performance.now() + ms; while (rough.length) { sketch(rough.shift()); if (performance.now() > end) return; } if (!want.length && !half) return; const s = U.state(); tmp ||= canvas(Q * T, Q * T);
  do { if (!half) { const c = want.shift(); if (!c) return; half = { ...c, n: 0 }; tmp.getContext('2d').clearRect(0, 0, Q * T, Q * T); } const x = half.a * Q, y = half.b * Q, c = { cv: tmp, g: tmp.getContext('2d'), x, y };
    if (half.n < Q) { view.paint(s, c, x, y + half.n, x + 7, y + half.n); half.n++; continue; }
    things(s, half); const p = canvas(Q * M, Q * M), h = p.getContext('2d'); h.imageSmoothingEnabled = true; h.drawImage(tmp, 0, 0, Q * M, Q * M); mini.set(half.q, { cv: p, x, y, sig: half.sig, d: half.d, in: mini.get(half.q)?.in || 0 }); half = null;
  } while (performance.now() < end);
}
// Beside the beacon the pictures are made ready ahead of time, a sliver each frame.
export function warm() { if (on) return; if (of !== U.state() || performance.now() - scanAt > 6000) collect(); else paint(.8); }

// ---------- every frame
function layers() { const a = 1 - alpha; for (const c of [view.low, view.back.glow, view.high]) c.style.opacity = a >= 1 ? '' : a; cv.style.display = on && alpha > 0 || mode ? 'block' : 'none'; for (const c of [cv, mask, words]) { c.style.opacity = alpha; c.style.display = cv.style.display; } hint.classList.toggle('on', active() && !leaving && all > 1.6); }
export function frame(dt) { if (on) try { step(dt); } catch (e) { console.warn('the far view gave up', e); const was = mode; off(); if (was === 'show') U.over(true); } } // only a picture: the game goes on without it
function step(dt) {
   t += dt; if (performance.now() - scanAt > 1500 && mode === 'look') collect(); paint(half || want.length > 40 ? 5 : 2.5); const home = real();
  if (leaving) { const u = t / leaving; if (u >= 1) return finish(); if (still) { alpha = Math.min(alpha, 1 - u); } else cam = between(from, home, ease(u)); }
  else if (mode === 'look') { const s = U.state(); ringTo = S.lightOf(s); if (s.stage !== stage) { news = opened(s.stage); stage = s.stage; } ring += (ringTo - ring) * (1 - Math.exp(-dt * 1.6));
    if (!held) { if ((freeAt -= dt) <= 0) { freeAt = .1; const r = room(); free = r; } if (drop) free = room(); const goal = fit(boxOf(inLight(s.stage), 4), free, innerWidth, innerHeight); if (still) { cam = goal; alpha = Math.min(1, t / .25); } else if (t < 1) cam = between(from, goal, ease(t)); else { const k = 1 - Math.exp(-dt * 11); cam = between(cam, goal, k); } } }
  else { all += dt; if (to.sw !== innerWidth || to.sh !== innerHeight) aim(); const q = segs[seg], u = Math.min(1, t / q.d), end = q.to === 'home' ? home : q.to === 'at' ? cam : to[q.to];
    if (still) { cam = q.to === 'at' ? cam : end; alpha = q.to === 'home' ? Math.max(0, seg ? 0 : 1 - u) : Math.min(1, alpha + dt * 4); if (q.to === 'home' && seg) cam = to.wide; } else cam = q.hold ? { ...end } : between(from, end, ease(u));
    if (seg >= 2) { grew += dt; const v = ease((grew - .5) / 1.6); ring = ringFrom + (ringTo - ringFrom) * v; view.keep = ring; }
    if (u >= 1) { t = 0; from = { ...cam }; if (++seg === 1) U.landed(); if (seg >= segs.length) { U.over(false); go(1.05); } } }
  if (!still) alpha = clamp(Math.log(home.k / cam.k) / Math.log(1.3), 0, 1); layers(); owed += dt; const now = [cam.k, cam.x, cam.y, ring, innerWidth, innerHeight].map(v => v.toFixed(2)).join(); if (now === drawn && owed < .045 && !rough.length) return; drawn = now; draw(U.state(), owed); owed = 0; // with nothing moving but the rings, every third frame will do
}
function finish() { on = false; mode = ''; leaving = 0; alpha = 0; view.keep = null; document.body.classList.remove('far', 'show'); layers(); for (const c of [cv, mask, words]) c.style.display = 'none'; }

let clock = 0, owed = 0, drawn = '';
function draw(s, dt) {
  clock += dt; const dpr = Math.min(1.5, devicePixelRatio || 1), w = innerWidth, h = innerHeight; if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); words.width = Math.round(w * Math.min(2, devicePixelRatio || 1)); words.height = Math.round(h * Math.min(2, devicePixelRatio || 1)); mask.width = Math.ceil(w / 4); mask.height = Math.ceil(h / 4); }
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); if (alpha <= 0) return; const k = cam.k, X = x => (x - cam.x) * k + w / 2, Y = y => (y - cam.y) * k + h / 2, A = view.art, near = (x, y, m) => x > -m && y > -m && x < w + m && y < h + m;
  // Ground. What the light has not reached stays hidden, unless Wick has been there.
  g.imageSmoothingEnabled = k * dpr < M * 1.5; const z = Q * k; for (const c of mini.values()) { const x = X(c.x), y = Y(c.y); if (x > w || y > h || x + z < 0 || y + z < 0) continue; const v = clamp((ring + 3 - c.d) / 5, 0, 1), a = v < 1 && (s.seen[S.cellOf(c.x + 4, c.y + 4)] || byTower(s, c.x + 4, c.y + 4)) ? 1 : v; if (!a) continue; c.in = Math.min(1, c.in + dt * 5); g.globalAlpha = a * c.in; const q = v => Math.round(v * dpr) / dpr; g.drawImage(c.cv, q(x), q(y), q(x + z) - q(x), q(y + z) - q(y)); } g.globalAlpha = 1;
  // The dark outside the light, and the night inside it: a small picture on a layer of its own, which costs next to nothing to stretch.
  { const n = S.night(s), f = .25, mw = mask.width, mh = mask.height, bx = X(BX) * f, by = Y(BY) * f, r = ring * k * f, cut = (x, y, r, a, soft) => { const q = mg.createRadialGradient(x, y, r * soft, x, y, r); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, 'transparent'); mg.fillStyle = q; mg.beginPath(); mg.arc(x, y, r, 0, 7); mg.fill(); };
    mg.globalCompositeOperation = 'source-over'; mg.clearRect(0, 0, mw, mh); mg.fillStyle = 'rgba(17,24,46,.78)'; mg.fillRect(0, 0, mw, mh); mg.globalCompositeOperation = 'destination-out'; cut(bx, by, r + 1.5, 1, .965); for (const m of S.towers(s)) cut(X(m.x + .5) * f, Y(m.y + .5) * f, R.TOWER.r * k * f, 1, .9);
    if (n > 0) { mg.globalCompositeOperation = 'source-over'; mg.fillStyle = `rgba(14,16,50,${n * .34})`; mg.fillRect(0, 0, mw, mh); mg.globalCompositeOperation = 'destination-out'; cut(bx, by, Math.max(14, 14 * k * f), .8, .1); } }
  g.save(); g.strokeStyle = '#ffcf6b'; g.lineWidth = 2; g.setLineDash([3, 9]); g.lineDashOffset = -clock * 6; g.globalAlpha = .85; g.beginPath(); g.arc(X(BX), Y(BY), ring * k, 0, 7); g.stroke(); g.restore();
  if (ringTo - ring > .5) { g.globalAlpha = .5; g.strokeStyle = '#fff1c4'; g.lineWidth = 5; g.beginPath(); g.arc(X(BX), Y(BY), ring * k, 0, 7); g.stroke(); g.globalAlpha = 1; }
  // The beacon and everyone in this world never get too small to find.
  g.imageSmoothingEnabled = false; { const x = X(BX), y = Y(BY), r = Math.max(34, 9 * k) * (1 + Math.sin(clock * 9) * .03), q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(255,190,90,.6)'); q.addColorStop(1, 'rgba(255,170,80,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; const c = A.beacon[s.stage >= R.WON ? 2 : Math.min(1, s.stage)], e = Math.max(k / T, .5); g.drawImage(c, x - 22 * e, Y(B.y + 1.15) - 72 * e, c.width * e, c.height * e); }
  for (const id in s.players) { const p = s.players[id]; if (S.floorOf(p)) continue; const c = A.hero('front', 0, 'open', Math.min(2, s.stage), p.scarf || '', ...view.dress(s, p)), e = Math.max(k / T, .8); g.drawImage(c, X(p.x) - 14 * e, Y(p.y + .3) - 32 * e, c.width * e, c.height * e); }
  names(s, X, Y, k, w, h, near, dt);
}
// Names. Gold, with a slow ring, for an island nobody has stood on yet. During the show only the new ones have one.
function names(s, X, Y, k, w, h, near, dt) {
  { const q = words.width / w; wg.setTransform(q, 0, 0, q, 0, 0); wg.clearRect(0, 0, w, h); }
  const show = active(), list = (show ? news : inLight(s.stage)).filter(I => I.id !== 'beacon' && ring > I.d - 2), fresh = I => show || !s.found[I.id], spots = [], fade = leaving ? clamp(1 - t / leaving * 2.5, 0, 1) : 1; if (!show) list.sort((a, b) => !s.found[b.id] - !s.found[a.id] || b.main - a.main);
  { const x = X(BX), y = Y(BY); spots.push([x - 12, y - 34, x + 12, y + 10]); } wg.textAlign = 'center'; wg.lineJoin = 'round'; wg.textBaseline = 'alphabetic';
  for (const I of list) {
    const u = lit[I.id] = Math.min(1, (lit[I.id] || 0) + dt * 3), x = X(I.x), y = Y(I.y), e = 1 - Math.pow(1 - u, 3); if (!near(x, y, 60)) continue; wg.globalAlpha = e * fade; const rx = Math.max(9, (I.rx + 1.6) * k), ry = Math.max(8, (I.ry + 1.9) * k);
    if (fresh(I)) { const p = still ? 0 : (clock * .7 + I.d * .01) % 1; wg.lineWidth = 4; wg.strokeStyle = INK; wg.beginPath(); wg.ellipse(x, y, rx * (1.25 - e * .25), ry * (1.25 - e * .25), 0, 0, 7); wg.stroke(); wg.lineWidth = 2; wg.strokeStyle = '#ffcf6b'; wg.stroke(); if (!still) { wg.globalAlpha = e * fade * (1 - p) * .7; wg.beginPath(); wg.ellipse(x, y, rx + p * 12, ry + p * 12, 0, 0, 7); wg.stroke(); wg.globalAlpha = e * fade; } }
  }
  for (const I of list) { // names go on top of every ring
    const x = X(I.x), y = Y(I.y), rx = Math.max(9, (I.rx + 1.6) * k), ry = Math.max(8, (I.ry + 1.9) * k); if (!near(x, y, 60)) continue; wg.globalAlpha = (1 - Math.pow(1 - lit[I.id], 3)) * fade;
    const big = show ? 24 : 18, text = I.boss && !s.found[I.id] ? '' : I.name; if (!text) continue; wg.font = `400 ${big}px "Jersey 15", sans-serif`; const m = wg.measureText(text).width / 2 + 4, cx = clamp(x, m + 4, w - m - 4);
    for (const cy of [y + ry + big * .85, y - ry - 6]) { const r = [cx - m, cy - big * .75, cx + m, cy + 4]; if (spots.some(o => r[0] < o[2] && r[2] > o[0] && r[1] < o[3] && r[3] > o[1])) continue; spots.push(r); wg.lineWidth = 5; wg.strokeStyle = INK; wg.strokeText(text, cx, cy); wg.fillStyle = fresh(I) ? '#ffcf6b' : '#fff6da'; wg.fillText(text, cx, cy); break; }
  } wg.globalAlpha = 1;
}

// ---------- the beacon's window on a phone: pull it down to see the islands, up to read it
let low = false;
export const lower = () => { low = false; };
export function pull(sheet, btn) {
  const h = btn('pull', '', () => {}), head = sheet.querySelector('h2'); let d = null; h.append(document.createElement('i')); sheet.prepend(h); sheet.classList.add('pulls'); h.onclick = null;
  const win = () => U.win(), down = () => Math.max(0, (sheet.offsetHeight - head.offsetTop - head.offsetHeight - 14 - (parseFloat(getComputedStyle(sheet).paddingBottom) - 22 || 0)) * win()), at = v => sheet.style.setProperty('--drop', v + 'px'), set = v => { low = v; if (low) sheet.scrollTop = 0; at(low ? down() : 0); sheet.classList.toggle('low', low); h.ariaExpanded = !low; h.ariaLabel = low ? 'Pull the window up' : 'Pull the window down'; held = null; };
  const start = e => { if (e.button || innerWidth >= 820) return; d = { id: e.pointerId, y: e.clientY, x: e.clientX, from: low ? down() : 0, v: 0, last: e.clientY, at: e.timeStamp, far: 0 }; e.currentTarget.setPointerCapture(e.pointerId); }, drag = e => { if (d?.id !== e.pointerId) return; const dy = e.clientY - d.y, dt = Math.max(1, e.timeStamp - d.at); d.v = d.v * .5 + (e.clientY - d.last) / dt * .5; d.last = e.clientY; d.at = e.timeStamp; d.far = Math.max(d.far, Math.abs(dy)); if (d.far < 6) return; sheet.classList.add('drags'); drop = 1; held = null; const v = d.from + dy; at(v < 0 ? v * .15 : Math.min(down(), v)); };
  const end = e => { if (d?.id !== e.pointerId) return; const q = d; d = null; sheet.classList.remove('drags'); setTimeout(() => { drop = 0; }, 350); if (e.type === 'pointercancel') return set(low); if (q.far < 6) { if (e.currentTarget === h || low) { U.tap(); set(!low); } return; } const v = q.from + e.clientY - q.y + q.v * 180; set(v > down() / 2); };
  for (const o of [h, head]) { o.addEventListener('pointerdown', start); o.addEventListener('pointermove', drag); o.addEventListener('pointerup', end); o.addEventListener('pointercancel', end); } h.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); set(!low); } }); set(low && innerWidth < 820);
}
