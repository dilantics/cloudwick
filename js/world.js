// Draws the world. Reads the state, never changes it.
import * as R from './rules.js';
import * as S from './sim.js';
import * as A from './art.js';
const isFight = (s, q) => s.foes.some(f => Math.hypot(f.x - q.x, f.y - q.y) < 2.2);
const T = 16, { W, H, BEACON } = R;

export class View {
  constructor(low, high) {
    this.low = low; this.high = high; this.g = low.getContext('2d'); this.f = high.getContext('2d');
    this.art = A.sprites(); this.ground = new Map(); // painted in squares of 8 tiles, each when it first comes into view
    this.dark = A.canvas(1, 1); this.sky = A.clouds(256, 3, 26, ['#3a6787', '#47789a', '#5b8dab'], '#33597a'); this.puff = A.clouds(320, 8, 9, ['#5784a3', '#86a9b9', '#c9b3b4', '#f0c5b0']);
    this.sky2 = A.clouds(256, 3, 26, ['#dd9185', '#eba98d', '#f7c79c'], '#c97d80'); this.puff2 = A.clouds(320, 8, 9, ['#eda088', '#f7c29b', '#ffdfb2', '#fff3d2']);
    this.mood = {}; this.zs = []; this.hits = []; this.flares = []; this.dt = 0;
    this.parts = []; this.floats = []; this.shakes = {}; this.kites = []; this.zaps = []; this.shots = []; this.pops = {}; this.cam = { x: BEACON.x * T, y: BEACON.y * T }; this.t = 0; this.radius = R.LIGHT[0]; this.dawn = 0; this.shake = 0; this.resize();
  }
  resize() {
    const w = innerWidth, h = innerHeight, dpr = Math.min(3, devicePixelRatio || 1);
    this.z = Math.max(2, Math.min(5, Math.round(Math.min(w / 128, h / 225)))); this.w = Math.ceil(w / this.z) + 2; this.h = Math.ceil(h / this.z) + 2; this.dpr = dpr;
    for (const c of [this.low, this.dark]) { c.width = this.w; c.height = this.h; }
    this.low.style.width = this.w * this.z + 'px'; this.low.style.height = this.h * this.z + 'px';
    this.high.width = Math.round(w * dpr); this.high.height = Math.round(h * dpr); this.sw = w; this.sh = h;
  }
  repaint(s, x, y) {
    if (x == null) return this.ground.clear();
    for (const k of new Set([[x - 1, y - 1], [x + 1, y - 1], [x - 1, y + 3], [x + 1, y + 3]].map(([a, b]) => (a >> 3) + ',' + (b >> 3)))) { const c = this.ground.get(k); if (c === null) this.ground.delete(k); else if (c) this.paint(s, c, x - 1, y - 1, x + 1, y + 3); }
  }
  paint(s, c, x0, y0, x1, y1) { x0 = Math.max(x0, c.x); y0 = Math.max(y0, c.y); x1 = Math.min(x1, c.x + 7); y1 = Math.min(y1, c.y + 7); if (x0 <= x1 && y0 <= y1) A.paintGround(c.g, (a, b) => S.tileAt(s, a, b), (a, b) => !!S.isleAt(a, b), x0, y0, x1, y1, W, H, c.x, c.y); }
  // One square of ground. Empty sky is remembered as null, so it costs nothing.
  square(s, a, b) {
    const k = a + ',' + b; let c = this.ground.get(k); if (c !== undefined) return c; const x = a * 8, y = b * 8; let any = false; for (let v = y - 2; v < y + 8 && !any; v++) for (let u = x; u < x + 8 && !any; u++) any = !!S.tileAt(s, u, v);
    if (any) { const cv = A.canvas(8 * T, 8 * T); c = { cv, g: cv.getContext('2d'), x, y }; this.paint(s, c, x, y, x + 7, y + 7); } else c = null; this.ground.set(k, c); return c;
  }
  // Paints one square just out of view each frame, so walking on never has to wait for the ground.
  ahead(s, x, y, w, h) { const Q = 8 * T, a0 = Math.floor(x / Q) - 1, a1 = Math.floor((x + w) / Q) + 1, b0 = Math.floor(y / Q) - 1, b1 = Math.floor((y + h) / Q) + 1; for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) if (a >= 0 && b >= 0 && !this.ground.has(a + ',' + b) && this.square(s, a, b)) return; }
  // Draws the ground inside a box of world pixels. ix, iy is where the screen starts.
  land(g, s, x, y, w, h, ix, iy) { const Q = 8 * T; for (let b = Math.max(0, Math.floor(y / Q)); b * Q < y + h; b++) for (let a = Math.max(0, Math.floor(x / Q)); a * Q < x + w; a++) { const c = this.square(s, a, b); if (!c) continue; const x0 = Math.max(x, a * Q), y0 = Math.max(y, b * Q), dw = Math.min(x + w, a * Q + Q) - x0, dh = Math.min(y + h, b * Q + Q) - y0; if (dw > 0 && dh > 0) g.drawImage(c.cv, x0 - a * Q, y0 - b * Q, dw, dh, x0 - ix, y0 - iy, dw, dh); } }
  snap(p) { this.cam.x = p.x * T; this.cam.y = p.y * T - 8; }
  toWorld(sx, sy) { return [((sx / this.z) + this.cx) / T, ((sy / this.z) + this.cy) / T]; }
  toScreen(x, y) { return [(x * T - this.cx) * this.z, (y * T - this.cy) * this.z]; }

  burst(x, y, cols, n = 7, up = 1) { for (let i = 0; i < n; i++) this.parts.push({ x: x * T, y: y * T, vx: (Math.random() - .5) * 60, vy: (-Math.random() * 60 - 10) * up, l: .5 + Math.random() * .3, c: cols[i % cols.length], g: 130, s: Math.random() < .4 ? 2 : 1 }); }
  events(evs) {
    const FX = { wood: ['#b57c4e', '#8bcf62', '#5cab54'], leaf: ['#8bcf62', '#b3dd6c', '#5cab54'], stone: ['#9ba1b3', '#c3c8d2', '#7b8096'], sand: ['#efca82', '#fbe3a8', '#d9a963'] };
    for (const e of evs) {
      if (e.e === 'hit') { this.shakes[S.key(e.x, e.y)] = .2; this.burst(e.x + .5, e.y + .3, FX[R.NODES[e.kind].fx], 3); }
      else if (e.e === 'broke') this.burst(e.x + .5, e.y + .3, FX[R.NODES[e.kind].fx], 12);
      else if (e.e === 'harvest' || e.e === 'till' || e.e === 'sow') { this.burst(e.x + .5, e.y + .5, e.e === 'harvest' ? ['#f0c257', '#8bcf62', '#fff'] : ['#7a4c3e', '#a9745a'], 9, .7); if (e.e === 'sow') this.pops['b' + S.key(e.x, e.y)] = .3; }
      else if (e.e === 'herd') this.burst(e.x + .5, e.y + .8, ['#fff', '#ffe08c'], 14);
      else if (e.e === 'lay') this.pops['m' + e.id] = .3;
      else if (e.e === 'water') this.burst(e.x + .5, e.y + .2, ['#8fd4ec', '#d3f3ea'], 7, .3);
      else if (e.e === 'strike') { this.burst(e.x, e.y - .5, ['#fff', '#ffd38a'], 5); this.hits.push({ x: e.x + (Math.random() - .5) * .5, y: e.y - 1, n: Math.round(e.n * 10) / 10, l: .7 }); }
      else if (e.e === 'block') { this.burst(e.x, e.y - .6, e.broke ? ['#c9cdd6', '#e8bb55', '#777d97'] : ['#fff', '#c9cdd6'], e.broke ? 24 : 5); if (e.need) this.needs = { x: e.x, y: e.y - 1.5, l: .9, k: e.need }; }
      else if (e.e === 'spit') this.burst(e.x, e.y, ['#ffb347', '#b9713a', '#fff0b0'], 18);
      else if (e.e === 'crack') { this.shake = .5; this.burst(e.x, e.y - .5, ['#c3c8d2', '#9ba1b3', '#7b8096', '#ffe08c'], 44, 1.5); }
      else if (e.e === 'dive') this.burst(e.x, e.y, ['#efca82', '#d9a963', '#fbe3a8'], 26);
      else if (e.e === 'thud' || e.e === 'slam') { this.shake = e.e === 'slam' ? .4 : .2; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, q = e.e === 'slam' ? 1.9 : .8; this.burst(e.x + Math.cos(a) * q * (e.soft ? .7 : 1), e.y + Math.sin(a) * q, e.soft ? ['#efca82', '#d9a963'] : ['#c3c8d2', '#9ba1b3'], 3); } }
      else if (e.e === 'boss') this.shake = .6;
      else if (e.e === 'charge') this.burst(e.x, e.y - .6, ['#f5d58a', '#fff', '#d9a24a'], 14);
      else if (e.e === 'rage') { this.shake = .9; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; this.burst(e.x + Math.cos(a) * 1.6, e.y - .6 + Math.sin(a) * 1.2, ['#ef4a3c', '#ff9a5c', '#fff'], 3); } }
      else if (e.e === 'relit') this.burst(e.x, e.y - 1.4, ['#ffe08c', '#ffb347', '#fff'], 20);
      else if (e.e === 'snuffed') this.burst(e.x, e.y - 1.4, ['#6a75a6', '#434b78', '#aab4dc'], 16);
      else if (e.e === 'breath') for (let i = 0; i < 34; i++) { const a = Math.atan2(e.dy, e.dx) + (Math.random() - .5) * 1.1, v = 60 + Math.random() * 90; this.parts.push({ x: e.x * T, y: e.y * T - 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: .55, c: ['#8d88c8', '#5a68a4', '#dcdce8'][i % 3], g: 0, s: 2 }); }
      else if (e.e === 'gust') this.shake = .15;
      else if (e.e === 'blast') { this.burst(e.x, e.y, ['#ff7a32', '#ffe08c', '#c4423a', '#5a4a50'], e.r > 1 ? 34 : 16, e.r > 1 ? 1.5 : 1); if (e.r > 1) this.shake = .25; }
      else if (e.e === 'freeze') this.burst(e.x, e.y, ['#eef8fb', '#a8dcea', '#fff'], 16);
      else if (e.e === 'won') { this.shake = .9; for (let i = 0; i < 5; i++) this.burst(e.x + (Math.random() - .5) * 2, e.y - Math.random() * 1.5, ['#ffe08c', '#fff', '#ff9468', '#c3c8d2'], 24, 1.6); }
      else if (e.e === 'poof') this.burst(e.x, e.y - .5, ['#434b78', '#6a75a6', '#ffb347'], 26);
      else if (e.e === 'flare') { this.flares.push({ x: e.x, y: e.y, l: .4 }); this.burst(e.x, e.y - .8, ['#fff0a8', '#ffb347', '#fff'], 30, 1.4); }
      else if (e.e === 'hurt') { this.shake = .25; this.burst(e.x, e.y - 1, ['#f47b34', '#ffb347'], 12); }
      else if (e.e === 'dash' || e.e === 'arrive' || e.e === 'ride' || e.e === 'spawn' || e.e === 'eat') this.burst(e.x, e.y - .3, e.e === 'spawn' ? ['#2c3154', '#434b78'] : ['#fff', '#ffe08c'], 10);
      else if (e.e === 'cast' || e.e === 'bite' || e.e === 'caught') this.burst(e.x, e.y, ['#fff', '#d3f3ea'], e.e === 'cast' ? 6 : 14, .8);
      else if (e.e === 'grow') this.pops[S.key(e.x, e.y)] = .35;
      else if (e.e === 'gain') { const f = this.floats.find(o => o.item === e.item && o.l > .75 && Math.hypot(o.x - e.x, o.y - e.y) < 2); if (f) { f.n += e.n; f.l = 1.15; } else this.floats.push({ ...e, y: e.y - .3 - this.floats.filter(o => o.l > .6).length * .35 % 1.4, l: 1.15 }); }
      else if (e.e === 'tile') { this.pops['t' + S.key(e.x, e.y)] = .22; this.burst(e.x + .5, e.y + .8, ['#dfe9ea', '#a9c3cf'], 6, .4); }
      else if (e.e === 'machine' || e.e === 'unmachine') { this.pops['m' + e.id] = .3; this.burst(e.x + .5, e.y + .7, ['#dfe9ea', '#ffd38a'], 12, .6); }
      else if (e.e === 'plant' || e.e === 'replant') this.burst(e.x + .5, e.y + .8, ['#8bcf62', '#794a3d'], 6, .5);
      else if (e.e === 'gen' || e.e === 'melt') this.burst(e.x + .5, e.y + .5, ['#fff', '#d3f3ea', '#ffb347'], e.e === 'gen' ? 30 : 10);
      else if (e.e === 'catch' || e.e === 'gift') this.burst(e.x + .5, e.y, ['#ffe08c', '#ff9468', '#fff'], 22);
      else if (e.e === 'delve' && e.wall) this.wallHit = .4;
      else if (e.e === 'pet') { const o = this.pets?.[e.pid]; if (o) o.go = { x: e.x, y: e.y, t: .5 }; } else if (e.e === 'hatch') this.burst(e.x + .5, e.y + .2, ['#fff', '#ffe08c', '#f2a0a0'], 18);
      else if (e.e === 'shot') this.shots.push({ ...e, l: .13 }); else if (e.e === 'parry') this.burst(e.x + .1, e.y - .5, e.perfect ? ['#fff', '#f5d58a', '#fff6da'] : ['#c5cad2', '#8a8f98'], e.perfect ? 16 : 7);
      else if (e.e === 'zap') this.zaps.push({ ...e, l: .22 });
      else if (e.e === 'quake') { this.shake = Math.max(this.shake, .16); }
      else if (e.e === 'flow') (this.flowing ||= []).push(e.id);
      else if (e.e === 'kite') this.kites.push({ ...e, t: 0 });
      else if (e.e === 'tool') this.burst(e.x, e.y - .8, ['#ffe08c', '#fff', '#93d6da'], 24);
      else if (e.e === 'repair') { this.shake = .9; for (let i = 0; i < 4; i++) this.burst(BEACON.x + .5, BEACON.y - 2.5, ['#ffe08c', '#ff9468', '#fff'], 22, 1.6); }
    }
  }

  // Warnings on the ground, the boulders and the boss itself.
  boss(g, s, f, list, X, Y, sh, t) {
    const as = S.bossOf(f).as || f.kind; if (as === 'swallower') return this.worm(g, s, f, list, X, Y, sh, t); if (as === 'tidecap') return this.crab(g, s, f, list, X, Y, sh, t); if (as === 'snuffer') return this.snuffer(g, s, f, list, X, Y, sh, t);
    const B = S.bossOf(f), A_ = this.art, x = X(f.x), y = Y(f.y), warn = 'rgba(255,95,70,.3)', edge = '#ff7f66';
    B.rocks.forEach(([a, b], i) => { if (f.rocks[i] > 0) { if (f.rocks[i] < 1.2) { g.fillStyle = 'rgba(28,18,40,.35)'; g.beginPath(); g.ellipse(X(a + .5), Y(b + .7), 14 * (1.2 - f.rocks[i]), 7 * (1.2 - f.rocks[i]), 0, 0, 7); g.fill(); } return; } list.push([b + .9, () => { const c = A_.boulder; sh(X(a + .5), Y(b + .85), 14); g.drawImage(c, X(a + .5) - 17, Y(b + 1.1) - c.height); }]); });
    if (f.st === 'aim') { const u = 1 - f.t / (f.w || B.warn), len = 12 * T, w = B.lane * T, a = Math.atan2(f.dy, f.dx); g.save(); g.translate(x, y); g.rotate(a); const L = this.laneLen(s, f) * T; g.fillStyle = warn; g.fillRect(0, -w, L, w * 2); g.fillStyle = f.fixed ? Math.floor(t * 16) % 2 ? 'rgba(255,224,140,.75)' : 'rgba(255,95,70,.7)' : 'rgba(255,95,70,.35)'; g.fillRect(0, -w, f.fixed ? L : L * u, w * 2); // bright and flashing: its line is set, step out now
      g.fillStyle = edge; for (let i = Math.floor(t * 24) % 8; i < L; i += 8) { g.fillRect(i, -w, 4, 1); g.fillRect(i, w - 1, 4, 1); } g.restore(); }
    if (f.st === 'slam') { const u = 1 - f.t / (f.w || B.warn), q = B.ring * T; g.fillStyle = warn; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.beginPath(); g.arc(x, y, q * u, 0, 7); g.fill(); g.fillStyle = edge; for (let i = 0; i < 56; i++) { const a = i / 56 * 6.283; g.fillRect(x + Math.round(Math.cos(a) * q), y + Math.round(Math.sin(a) * q), 2, 2); } }
    list.push([f.y + .5, () => { const walk = Math.floor(t * 4) % 2, pose = { sleep: 5, wake: 2, aim: 2, slam: 2, run: 3, open: 4 }[f.st] ?? walk, im = (A_[f.kind] || A_.foreman)[pose], c = f.hurt > 0 && f.st === 'open' ? this.worn(im, f.kind + pose, 'w') : im, j = 'wake aim slam'.includes(f.st) ? Math.round(Math.sin(t * 50)) : 0; sh(x, Y(f.y + .75), 20); this.big(g, f, im, c, x - (c.width >> 1) + j, Y(f.y + .95) - c.height + (f.st === 'sleep' ? Math.round(Math.sin(t * 1.6)) : 0));
      if (f.st === 'sleep' && Math.random() < this.dt * .9) this.zs.push({ x: f.x + .8, y: f.y - 1.6, l: 1.6 }); if (f.st === 'open') for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; g.fillStyle = '#ffe08c'; g.fillRect(x + 4 + Math.round(Math.cos(a) * 14), Y(f.y + .95) - 46 + Math.round(Math.sin(a) * 4), 3, 3); } }]);
  }
  ring2(g, x, y, r, u) { g.fillStyle = 'rgba(255,95,70,.3)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.beginPath(); g.arc(x, y, r * u, 0, 7); g.fill(); g.fillStyle = '#e8432f'; const n = Math.round(r * 1.5); for (let i = 0; i < n; i++) { const a = i / n * 6.283; g.fillRect(x + Math.round(Math.cos(a) * r), y + Math.round(Math.sin(a) * r), 2, 2); } }
  worm(g, s, f, list, X, Y, sh, t) {
    const B = S.bossOf(f), A_ = this.art, x = X(f.x), y = Y(f.y);
    for (const [a, b] of B.slabs) g.drawImage(A_.slab, X(a + .5) - 15, Y(b + .5) - 13);
    if (f.st === 'wait') this.ring2(g, x, y, B.ring * T, 1 - f.t / (f.w || B.warn));
    if (f.st === 'spit') for (const [a, b] of f.shots) this.ring2(g, X(a), Y(b), B.blot * T, 1 - f.t / (f.w || B.spit));
    const mound = (o, real) => list.push([o.y + .3, () => { const j = f.st === 'wait' && real ? Math.round(Math.sin(t * 50)) : 0; g.drawImage(A_.mound, X(o.x) - 18 + j, Y(o.y + .4) - 18); if (real && f.st === 'under' && Math.random() < this.dt * 22) this.parts.push({ x: (o.x + (Math.random() - .5)) * T, y: (o.y + .3) * T, vx: (Math.random() - .5) * 26, vy: -26 - Math.random() * 20, l: .5, c: ['#efca82', '#d9a963'][Math.random() * 2 | 0], g: 90, s: 2 }); }]);
    if (S.hidden(f)) { mound(f, true); if (f.fake) mound(f.fake, false); if (f.st === 'sleep' && Math.random() < this.dt * .9) this.zs.push({ x: f.x + .7, y: f.y - .6, l: 1.6 }); return; }
    list.push([f.y + .4, () => { const pose = f.st === 'open' ? 4 : f.st === 'spit' ? 2 : Math.floor(t * 4) % 2, im = A_.swallower[pose], c = f.hurt > 0 ? this.worn(im, 'swallower' + pose, 'w') : im; g.drawImage(A_.mound, x - 18, Y(f.y + .75) - 18); this.big(g, f, im, c, x - (c.width >> 1), Y(f.y + .6) - c.height); g.drawImage(A_.mound, 0, 10, 36, 10, x - 18, Y(f.y + .75) - 8, 36, 10);
      if (f.st === 'open') for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; g.fillStyle = '#ffe08c'; g.fillRect(x + Math.round(Math.cos(a) * 15), Y(f.y + .6) - 56 + Math.round(Math.sin(a) * 4), 3, 3); } }]);
  }
  crab(g, s, f, list, X, Y, sh, t) {
    const B = S.bossOf(f), A_ = this.art, I = R.ISLANDS[f.isle], x = X(f.x), each = fn => { for (let b = I.cy - 5; b <= I.cy + 5; b++) for (let a = I.cx - 4; a <= I.cx + 4; a++) if (S.isleAt(a, b) === f.isle) fn(a, b); };
    if (f.tide > 0) { const al = Math.min(.55, f.tide, (B.tide - f.tide) * 1.2); each((a, b) => { if (!S.wading(f, { x: a + .5, y: b + .5 })) return; g.fillStyle = `rgba(70,170,190,${al})`; g.fillRect(X(a), Y(b), T, T); g.fillStyle = `rgba(230,250,250,${al})`; const q = Math.floor(t * 5 + a * 3 + b * 5) % T; g.fillRect(X(a) + q, Y(b) + (a * 5 + b * 3) % T, 5, 1); }); }
    if (f.st === 'claw') { const u = 1 - f.t / (f.w || B.warn); each((a, b) => { if ((a + .5 < I.cx + .5 ? -1 : 1) !== f.side && a !== I.cx) return; const half = a === I.cx; g.fillStyle = `rgba(255,80,60,${.22 + u * .28})`; g.fillRect(X(a) + (half && f.side > 0 ? T / 2 : 0), Y(b), half ? T / 2 : T, T); }); g.fillStyle = '#e8432f'; for (let i = Math.floor(t * 24) % 8; i < 11 * T; i += 8) g.fillRect(X(I.cx + .5), Y(I.cy - 5) + i, 2, 4); }
    list.push([f.y + .6, () => { const pose = { sleep: 5, wake: 2, claw: 2, open: 4 }[f.st] ?? Math.floor(t * 5) % 2, im = (A_[f.kind] || A_.tidecap)[pose], c = f.hurt > 0 && f.st === 'open' ? this.worn(im, f.kind + pose, 'w') : im, j = 'wake claw'.includes(f.st) ? Math.round(Math.sin(t * 50)) : 0; sh(x, Y(f.y + .85), 26); g.save(); g.translate(x + j, 0); if (f.st === 'claw' && f.side < 0) g.scale(-1, 1); this.big(g, f, im, c, -(c.width >> 1), Y(f.y + 1) - c.height); g.restore();
      if (f.st === 'sleep' && Math.random() < this.dt * .9) this.zs.push({ x: f.x + 1, y: f.y - 1.6, l: 1.6 }); if (f.st === 'open') for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.1; g.fillStyle = '#ffe08c'; g.fillRect(x + Math.round(Math.cos(a) * 16), Y(f.y + 1) - 50 + Math.round(Math.sin(a) * 4), 3, 3); } }]);
  }
  snuffer(g, s, f, list, X, Y, sh, t) {
    const B = S.bossOf(f), A_ = this.art, x = X(f.x), y = Y(f.y), edge = '#ff7f66', u = 1 - f.t / (f.w || B.warn), a = Math.atan2(f.dy, f.dx);
    B.lamps.forEach(([p, q], i) => { const on = f.lit?.[i] ?? 1, cx = X(p + .5), cy = Y(q + .5); if (!on && f.warm?.[i] > 0) { g.fillStyle = '#ffb347'; const n = Math.round(24 * f.warm[i] / B.relight); for (let k = 0; k < n; k++) { const a = k / 24 * 6.283 - 1.57; g.fillRect(cx + Math.round(Math.cos(a) * 19), cy + Math.round(Math.sin(a) * 14), 2, 2); } } list.push([q + .8, () => { sh(cx, cy + 5, 8); g.drawImage(A_.courtlamp[on ? 1 : 0], cx - 11, cy + 8 - A_.courtlamp[0].height); }]); });
    if (f.st === 'breath') { const L = B.cone * T; for (const [r, c] of [[L, 'rgba(255,95,70,.3)'], [L * u, 'rgba(255,95,70,.3)']]) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r, a - B.wide, a + B.wide); g.fill(); } g.fillStyle = edge; for (let i = 0; i <= 20; i++) { const b = a - B.wide + i / 20 * B.wide * 2; g.fillRect(x + Math.round(Math.cos(b) * L), y + Math.round(Math.sin(b) * L), 2, 2); } }
    if (f.st === 'aim') { const w = B.lane * T, L = 6 * T; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(255,95,70,.3)'; g.fillRect(0, -w, L, w * 2); g.fillRect(0, -w, L * u, w * 2); g.fillStyle = edge; for (let i = Math.floor(t * 24) % 8; i < L; i += 8) { g.fillRect(i, -w, 4, 1); g.fillRect(i, w - 1, 4, 1); } g.restore(); }
    list.push([f.y + .6, () => { const pose = { sleep: 5, wake: 2, breath: 2, aim: 2, run: 3, rest: 4 }[f.st] ?? Math.floor(t * 4) % 2, im = (A_[f.kind] || A_.snuffer)[pose], c = f.hurt > 0 ? this.worn(im, f.kind + pose, 'w') : im, j = 'wake breath aim'.includes(f.st) ? Math.round(Math.sin(t * 50)) : 0; sh(x, Y(f.y + .75), 16); this.big(g, f, im, c, x - (c.width >> 1) + j, Y(f.y + .9) - c.height + (f.st === 'sleep' ? Math.round(Math.sin(t * 1.6)) : 0)); if (f.st === 'sleep' && Math.random() < this.dt * .9) this.zs.push({ x: f.x + .8, y: f.y - 2, l: 1.6 }); }]);
  }
  // A boss turns see-through while Wick is behind it, and only pales when hit, so a big one never flashes the whole screen.
  // What a player has on, as metal colours: cap, then coat.
  dress(s, q) { return ['cap', 'coat'].map(k => R.ARMOR[S.wears(s, q, k)]?.set || ''); }
  big(g, f, im, c, x, y) { if (f.mad && f.st !== 'open') { const r = im.width * .8, cx = x + im.width / 2, cy = y + im.height * .55, q = g.createRadialGradient(cx, cy, 4, cx, cy, r); q.addColorStop(0, `rgba(255,60,40,${.42 + Math.sin(this.t * 9) * .12})`); q.addColorStop(1, 'rgba(255,60,40,0)'); g.fillStyle = q; g.fillRect(cx - r, cy - r, r * 2, r * 2); if (Math.random() < this.dt * 9) this.parts.push({ x: (f.x + (Math.random() - .5) * 1.6) * T, y: (f.y - Math.random()) * T, vx: 0, vy: -26, l: .7, c: Math.random() < .5 ? '#ef4a3c' : '#ffb347', g: 0, s: 2 }); }
    const p = this.me, a = p && Math.abs(p.x - f.x) < im.width / T / 2 && p.y < f.y + .7 && p.y > f.y - im.height / T + .6 ? .5 : 1; g.globalAlpha = a; g.drawImage(im, x, y); if (c !== im) { g.globalAlpha = a * .4; g.drawImage(c, x, y); } g.globalAlpha = 1; }
  laneLen(s, f) { let l = 0; while (l < 14 && S.isleAt(Math.floor(f.x + f.dx * (l + .6)), Math.floor(f.y + f.dy * (l + .6))) === f.isle && !S.bossOf(f).rocks.some(([a, b], i) => f.rocks[i] <= 0 && Math.hypot(a + .5 - f.x - f.dx * l, b + .5 - f.y - f.dy * l) < 1.15 && (a + .5 - f.x) * f.dx + (b + .5 - f.y) * f.dy > 0)) l += .25; return l; }

  draw(s, me, dt, ui) { this.me = s.players[me] || me;
    const g = this.g, t = this.t += (this.dt = dt), A_ = this.art, p = s.players[me]; this.holder = me; this.holds = ui.build ? null : ui.hold === 'sling' && S.held(s, p, 'sling') ? 'sling' : ui.hold === 'sword' && S.held(s, p, 'sword') ? 'sword' : 'tool';
    const tx = p.x * T, ty = p.y * T - 8 + Math.max(-60, Math.min(60, (ui.pad.bottom - ui.pad.top) / 2 / this.z)), bs = !ui.title && !ui.focus && S.bossAt(s, p), bi = bs && R.ISLANDS[bs.isle], fx = bs ? (bi.cx + .5) * T : ui.title ? (BEACON.x - .3) * T : ui.focus ? (BEACON.x + .5) * T : tx, fy = bs ? (bi.cy + .5) * T + Math.max(-60, Math.min(60, (ui.pad.bottom - ui.pad.top) / 2 / this.z)) : ui.title ? (BEACON.y + 3.4) * T : ui.focus ? (BEACON.y - 1) * T : ty, k = 1 - Math.exp(-dt * (ui.focus || bs ? 3 : 9));
    this.cam.x += (fx - this.cam.x) * k; this.cam.y += (fy - this.cam.y) * k; this.shake = Math.max(0, this.shake - dt);
    const rx = this.cam.x - this.sw / this.z / 2 + (this.shake ? Math.sin(t * 70) * this.shake * 2 : 0), ry = this.cam.y - this.sh / this.z / 2; this.cx = rx; this.cy = ry;
    const ix = Math.floor(rx), iy = Math.floor(ry); this.low.style.transform = `translate3d(${-(rx - ix) * this.z}px,${-(ry - iy) * this.z}px,0)`;
    this.radius += (S.lightOf(s) - this.radius) * (1 - Math.exp(-dt * .9)); this.dawn += ((s.stage >= R.REPAIRS.length ? 1 : 0) - this.dawn) * (1 - Math.exp(-dt * .5));

    // sky
    const tileBg = (c, par, vx) => { const z = c.width, x = ((ix * par + t * vx) % z + z) % z | 0, y = ((iy * par) % z + z) % z | 0; for (let a = -x; a < this.w; a += z) for (let b = -y; b < this.h; b += z) g.drawImage(c, a, b); };
    const cave = !ui.title && !ui.focus && S.floorOf(p); this.cave = cave;
    const d = this.dawn; if (cave) { g.fillStyle = '#1b172b'; g.fillRect(0, 0, this.w, this.h); } else if (d < .99) { tileBg(this.sky, .35, 2); tileBg(this.puff, .6, 5); } if (!cave && d > .01) { g.globalAlpha = Math.min(1, d); tileBg(this.sky2, .35, 2); tileBg(this.puff2, .6, 5); g.globalAlpha = 1; }
    if (!cave) { this.land(g, s, ix, iy, g.canvas.width, g.canvas.height, ix, iy); this.ahead(s, ix, iy, g.canvas.width, g.canvas.height); } else this.land(g, s, (cave.cx - 5) * T, (cave.cy - 5) * T, 11 * T, 11 * T, ix, iy);

    const X = x => Math.round(x * T) - ix, Y = y => Math.round(y * T) - iy;
    let vx0 = ix / T - 2, vx1 = (ix + this.w) / T + 2, vy0 = iy / T - 2, vy1 = (iy + this.h) / T + 5; if (cave) { vx0 = cave.cx - 6; vx1 = cave.cx + 7; vy0 = cave.cy - 7; vy1 = cave.cy + 7; } const see = (x, y) => x > vx0 && x < vx1 && y > vy0 && y < vy1;
    const list = [], sh = (x, y, w) => { g.fillStyle = 'rgba(32,24,48,.28)'; g.fillRect(x - w + 1, y - 1, w * 2 - 2, 3); g.fillRect(x - w, y, w * 2, 1); };
    if (cave) { const here = (a, b) => S.isleAt(a, b) === cave.mine + cave.floor; for (let b = Math.floor(iy / T); b <= (iy + this.h) / T; b++) for (let a = Math.floor(ix / T); a <= (ix + this.w) / T; a++) { if (here(a, b)) continue; const v = Math.abs(a * 7 + b * 13) % 3; g.drawImage(here(a, b + 1) ? A_.caveface[cave.mine][v] : A_.cave[v], X(a), Y(b)); if (here(a, b - 1)) { g.fillStyle = '#0f0c1a'; g.fillRect(X(a), Y(b), T, 3); } }
      const id = cave.mine + cave.floor, M = S.mineOf(s, cave.mine), [ux, uy] = S.STAIRS[id].up, [dx, dy] = S.STAIRS[id].down; g.fillStyle = 'rgba(255,233,168,.16)'; g.beginPath(); g.ellipse(X(ux + .5), Y(uy + .7), 22, 14, 0, 0, 7); g.fill(); list.push([uy + .4, () => g.drawImage(A_.stairsup, X(ux + .5) - 11, Y(uy + .9) - 34)]);
      if (cave.floor < R.FLOORS) { if (M.done >= cave.floor) list.push([dy - .5, () => g.drawImage(A_.stairsdown, X(dx + .5) - 14, Y(dy + .5) - 12)]); else if (cave.floor === 2) list.push([dy + .8, () => { const c = A_.crackwall[Math.min(2, M.n)], j = this.wallHit > 0 ? Math.round(Math.sin(this.wallHit * 60)) : 0; this.wallHit -= dt; sh(X(dx + .5), Y(dy + 1), 17); g.drawImage(c, X(dx + .5) - 19 + j, Y(dy + 1.15) - 34); }]); else { g.fillStyle = '#2a3148'; g.fillRect(X(dx) - 3, Y(dy) - 1, 22, 18); g.fillStyle = '#4c5c7b'; g.fillRect(X(dx) - 2, Y(dy), 20, 7); g.fillRect(X(dx) - 2, Y(dy) + 9, 20, 7); } } }
    for (const k in s.slick) { const x = k % W, y = k / W | 0; if (!see(x, y)) continue; const u = s.slick[k]; g.globalAlpha = u < 2 && Math.sin(t * 14) > 0 ? .45 : .9; g.fillStyle = '#74bcd0'; g.fillRect(X(x), Y(y) + 1, 16, 17); g.fillStyle = '#b4e8ee'; g.fillRect(X(x), Y(y), 16, 14); g.fillStyle = '#f4ffff'; g.fillRect(X(x) + 2, Y(y) + 3, 6, 1); g.fillRect(X(x) + 9, Y(y) + 8, 4, 1); g.globalAlpha = 1; }
    for (const q of Object.values(s.players)) if (q.ghost) { const c = this.art.hero('front', 0, 'open', Math.min(2, s.stage)); list.push([q.ghost.y + .3, () => { g.globalAlpha = .4 + Math.sin(t * 20) * .12; g.drawImage(c, X(q.ghost.x) - 14, Y(q.ghost.y) - 30); g.globalAlpha = 1; }]); }
    for (const z of this.shots) { z.l -= dt; const u = 1 - Math.max(0, z.l) / .13, c = R.LOOKS[['', 'tin', 'silver', 'moonsilver', 'emberite'][z.n]]; list.push([999, () => { const at = v => [X(z.x + (z.tx - z.x) * v), Y(z.y + (z.ty - z.y) * v) - Math.sin(v * 3.14) * 6], [ax, ay] = at(Math.max(0, u - .4)), [bx, by] = at(u); g.globalAlpha = .6; g.strokeStyle = c[3]; g.lineWidth = 2; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke(); g.globalAlpha = 1; g.fillStyle = A.INK; g.fillRect(bx - 3, by - 3, 6, 6); g.fillStyle = '#b9bec8'; g.fillRect(bx - 2, by - 2, 4, 4); }]); } this.shots = this.shots.filter(z => z.l > 0);
    for (const z of this.zaps) { z.l -= dt; list.push([999, () => { g.strokeStyle = '#fff6b8'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(z.x), Y(z.y)); for (let i = 1; i < 5; i++) g.lineTo(X(z.x + (z.tx - z.x) * i / 5) + Math.sin(i * 9 + t * 60) * 5, Y(z.y + (z.ty - z.y) * i / 5) + Math.cos(i * 7 + t * 50) * 5); g.lineTo(X(z.tx), Y(z.ty)); g.stroke(); }]); } this.zaps = this.zaps.filter(z => z.l > 0);
    for (const k of S.recalls(s)) { const [a, b] = S.recallAt(k); if (see(a, b)) { list.push([b + .4, () => { g.drawImage(A_.recall, X(a + .5) - 10, Y(b + .5) - 20); }]); if (Math.random() < dt * 3) this.parts.push({ x: (a + .4 + Math.random() * .3) * T, y: (b - .1) * T, vx: 0, vy: -14, l: .8, c: '#ff9468', g: 0, s: 1 }); } }
    for (const m in S.HATCH) { const [a, b] = S.HATCH[m]; if (!cave && see(a, b)) { const c = A_.hatch[S.hatchOpen(s, m) ? 1 : 0]; list.push([b + .3, () => g.drawImage(c, X(a + .5) - 17, Y(b + .5) - 14)]); } }
    for (const k in s.nodes) {
      const n = s.nodes[k], x = k % W, y = k / W | 0; if (!see(x, y)) continue;
      if (this.shakes[k] > 0) this.shakes[k] -= dt; if (this.pops[k] > 0) this.pops[k] -= dt;
      if (n.planted && n.t > 0) { const u = 1 - n.t / R.NODES.tree.regrow, c = A_.sapling[u > .66 ? 2 : u > .3 ? 1 : 0]; list.push([y + .7, () => { sh(X(x + .5), Y(y + .82), 4); g.drawImage(c, X(x + .5) - 7, Y(y + .92) - 20); }]); continue; }
      if (n.gen && n.t > 0) { if (Math.random() < dt * 9) this.parts.push({ x: (x + .3 + Math.random() * .5) * T, y: (y + .6) * T, vx: 0, vy: -16, l: .7, c: '#e6edf0', g: -6, s: 2 }); continue; }
      if (!n.k || n.t > 0) { if (n.nat || n.t < 14) { const cx = X(x + .5), cy = Y(y + .72); g.fillStyle = n.nat && /rock|coal|ore/.test(n.k) ? '#666b82' : n.k === 'dune' || n.k === 'cactus' ? '#bd8a56' : '#3d7a45'; g.fillRect(cx - 2, cy, 1, 2); g.fillRect(cx, cy - 2, 1, 4); g.fillRect(cx + 2, cy, 1, 2); } continue; }
      const im = A_[n.k], vi = (x * 7 + y * 3) % im.length, dmg = Math.min(3, Math.ceil((1 - n.hp / R.NODES[n.k].hp) * 3.99) | 0), c = this.shakes[k] > .13 ? this.worn(im[vi], n.k + vi, 'w') : dmg ? this.worn(im[vi], n.k + vi, dmg) : im[vi], j = this.shakes[k] > 0 ? Math.round(Math.sin(this.shakes[k] * 60)) : 0, pop = this.pops[k] > 0 ? 1 - this.pops[k] / .35 : 1;
      list.push([y + .8, () => { sh(X(x + .5), Y(y + .86), n.k === 'cactus' ? 5 : 8); const h = Math.max(1, Math.round(c.height * pop)); g.drawImage(c, X(x + .5) - (c.width >> 1) + j, Y(y + .95) - h, c.width, h);
        if (S.sealed(s, n.k)) { const L = R.LOCKS[n.k], a = X(x + .5), b = Y(y + .95); g.drawImage(A_.seal[Math.floor(t * 2 + x + y) % 2], a - 13, b - 21); for (let i = 0; i < L.n; i++) { const on = i >= (s.locks[n.k] || 0), lx = a - L.n * 2 + i * 4; g.fillStyle = A.INK; g.fillRect(lx, b - 25, 4, 4); g.fillStyle = on ? '#b48cff' : '#3b3352'; g.fillRect(lx + 1, b - 24, 2, 2); } }
        if (p.target == k && n.hp < R.NODES[n.k].hp) { const a = X(x + .5), b = Y(y + .95) + 2, q = n.hp / R.NODES[n.k].hp; g.fillStyle = A.INK; g.fillRect(a - 7, b, 14, 4); g.fillStyle = '#ffb347'; g.fillRect(a - 6, b + 1, Math.ceil(12 * q), 2); } }]);
    }
    const posts = Object.values(s.machines).filter(m => m.kind === 'post'); for (const [i, a] of posts.entries()) for (const b of posts.slice(i + 1)) if (Math.hypot(a.x - b.x, a.y - b.y) <= R.MACHINES.post.travel.range) list.push([998, () => { g.fillStyle = '#7fae5c'; const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 8); for (let q = 0; q <= n; q++) { const u = q / n, x = X(a.x + .5 + (b.x - a.x) * u), y = Y(a.y + 1 + (b.y - a.y) * u) - 28 + Math.round(Math.sin(u * Math.PI) * 6); if (x > -2 && x < this.w && y > -2 && y < this.h) g.fillRect(x, y, 2, 1); } }]);
    // Copper wire sags from each dynamo to what it can power. It brightens while current runs.
    const runs = new Set(); for (const m of Object.values(s.machines)) { if (!R.MACHINES[m.kind].v?.[m.v | 0]?.volts || !S.cooks(m)) continue; const P = S.powerOf(s, m), o = P.from || Object.values(s.machines).find(o => o.kind === 'dynamo' && Math.hypot(o.x - m.x, o.y - m.y) <= S.statOf(o).range); if (!o) continue; const on = P.volts && m.queue > 0; if (on) runs.add(o.id); if (!see(m.x, m.y) && !see(o.x, o.y)) continue;
      list.push([Math.max(m.y, o.y) + .8, () => { const n = Math.ceil(Math.hypot(o.x - m.x, o.y - m.y) * 14), at = Math.floor(t * 20) % 12; for (let q = 0; q <= n; q++) { const u = q / n; g.fillStyle = on && (q + 12 - at) % 12 < 3 ? '#fff6d0' : '#c4633f'; g.fillRect(X(o.x + .5 + (m.x - o.x) * u), Y(o.y + .3 + (m.y - o.y) * u) + Math.round(Math.sin(u * Math.PI) * 5), 1, 1); } }]); }
    // Pipes lie on the ground and reach out to whatever they join. Beads run along them while things move.
    for (const id of this.flowing || []) { const L = s.machines[id] && S.lineOf(s, s.machines[id]); if (L) for (const o of L.pipes) (this.flows ||= {})[o.id] = 1.1; } this.flowing = [];
    { const ps = new Map(Object.values(s.machines).filter(S.joins).map(m => [m.x + ',' + m.y, m])); for (const m of ps.values()) { if (m.kind !== 'pipe' || !see(m.x, m.y)) continue; const go = (this.flows ||= {})[m.id] > 0; if (go) this.flows[m.id] -= dt; const arms = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => ps.has((m.x + a) + ',' + (m.y + b)));
      list.push([m.y - .9, () => { const x = X(m.x + .5), y = Y(m.y + .5), bar = (a, b, w, h) => { g.fillStyle = A.INK; g.fillRect(a - 1, b - 1, w + 2, h + 2); }, fill = (a, b, w, h, v) => { g.fillStyle = '#a8553c'; g.fillRect(a, b, w, h); g.fillStyle = '#f8bd84'; v ? g.fillRect(a, b, 1, h) : g.fillRect(a, b, w, 1); };
        const seg = arms.map(([a, b]) => a ? [a > 0 ? x : x - 8, y - 2, 8, 5, 0] : [x - 2, b > 0 ? y : y - 8, 5, 8, 1]); for (const q of seg) bar(...q); bar(x - 3, y - 3, 7, 7); for (const q of seg) fill(...q); fill(x - 3, y - 3, 7, 7, 0); if (go) { g.fillStyle = '#fff6d0'; for (const [a, b] of arms) { const u = (t * 14 + (a + b > 0 ? 0 : 4)) % 8 | 0; g.fillRect(x + a * u, y + b * u, 2, 2); } } }]); } }
    for (const k in s.floors) { const x = k % W, y = k / W | 0; if (see(x, y)) g.drawImage(A_.floors[s.floors[k]], X(x), Y(y)); }
    const walls = new Set(); for (const m of Object.values(s.machines)) if (R.MACHINES[m.kind].wall || m.kind === 'door') walls.add(m.x + ',' + m.y);
    // Animals wander on open ground near their trough. Only a picture: nobody else needs to know where each one stands.
    const herds = this.herds ||= {}; for (const id in herds) if (!s.machines[id]) delete herds[id];
    for (const m of Object.values(s.machines)) { if (m.kind !== 'trough' || !see(m.x, m.y)) continue; const l = (herds[m.id] ||= []); if (l.of !== m.animal) { l.length = 0; l.of = m.animal; }
      const open = (x, y) => Math.hypot(x - m.x, y - m.y) < 3.7 && S.tileAt(s, x, y) && !Object.values(s.machines).some(o => o.x === x && o.y === y && (!R.MACHINES[o.kind].flat || o.kind === 'door')) && !s.beds[S.key(x, y)] && !(s.nodes[S.key(x, y)]?.k && s.nodes[S.key(x, y)].t <= 0) && !S.isBeacon(x, y) && !S.chestAt(x, y);
      const beside = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1]].map(([a, b]) => [m.x + a, m.y + b]).filter(q => open(...q)); while (l.length > m.n) l.pop(); while (l.length < m.n && beside.length) { const q = beside[l.length % beside.length]; l.push({ x: q[0], y: q[1], tx: q[0], ty: q[1], wait: 1 + Math.random() * 2, left: Math.random() < .5, love: 0 }); }
      for (const o of l) {
        if (o.love > 0) o.love -= dt; const dx = o.tx - o.x, dy = o.ty - o.y, d = Math.hypot(dx, dy), v = dt * (m.animal === 'hen' ? 1.3 : .9);
        if (d > v) { o.x += dx / d * v; o.y += dy / d * v; if (dx) o.left = dx < 0; } else { o.x = o.tx; o.y = o.ty; if ((o.wait -= dt) <= 0) { const c = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [o.x + a, o.y + b]).filter(q => open(...q) && !l.some(k => k.tx === q[0] && k.ty === q[1])); if (!open(o.x, o.y) && beside.length) [o.x, o.y] = [o.tx, o.ty] = beside[0]; else if (c.length) [o.tx, o.ty] = c[Math.random() * c.length | 0]; o.wait = 1 + Math.random() * 4; } }
        list.push([o.y + .84, () => { const walk = d > v, c = A_.animals[m.animal][walk ? (t * 7 | 0) % 2 : 0], x = X(o.x + .5), y = Y(o.y + .92) - (walk && (t * 7 | 0) % 2 ? 1 : 0); sh(x, Y(o.y + .9), m.animal === 'hen' ? 6 : 8); g.save(); g.translate(x, y); if (o.left) g.scale(-1, 1); g.drawImage(c, -(c.width >> 1), -c.height); g.restore(); if (o.love > 0) { const h = y - c.height - 8 - Math.round((1.4 - o.love) * 6); g.fillStyle = '#ef6a6a'; g.fillRect(x - 3, h, 3, 3); g.fillRect(x + 1, h, 3, 3); g.fillRect(x - 3, h + 2, 7, 2); g.fillRect(x - 2, h + 4, 5, 1); g.fillRect(x - 1, h + 5, 3, 1); g.fillRect(x, h + 6, 1, 1); } }]);
      } }
    for (const m of Object.values(s.machines)) {
      if (A_.walls[m.kind] && see(m.x, m.y)) { const q = A_.walls[m.kind], n = (a, b) => walls.has((m.x + a) + ',' + (m.y + b)); list.push([m.y + .85, () => { const x = X(m.x), y = Y(m.y) - 10; if (n(0, 1)) { g.fillStyle = q.top; g.fillRect(x, y, 16, 26); } else { g.drawImage(q.front, x, y + 10); g.fillStyle = q.top; g.fillRect(x, y, 16, 10); g.fillStyle = q.low; g.fillRect(x, y + 9, 16, 1); g.fillStyle = A.INK; g.fillRect(x, y + 26, 16, 1); }
        if (!n(0, -1)) { g.fillStyle = q.edge; g.fillRect(x, y + 1, 16, 1); g.fillStyle = A.INK; g.fillRect(x, y, 16, 1); } g.fillStyle = A.INK; const h = n(0, 1) ? 26 : 27; if (!n(-1, 0)) g.fillRect(x, y, 1, h); if (!n(1, 0)) g.fillRect(x + 15, y, 1, h); }]); continue; }
      if (m.kind === 'door' && see(m.x, m.y)) { const o = Object.values(s.players).some(q => Math.hypot(q.x - m.x - .5, q.y - m.y - .5) < 1.3); list.push([m.y + (o ? .05 : .85), () => { const x = X(m.x), y = Y(m.y) - 10; g.drawImage(A_.door[o ? 1 : 0], x, y); g.fillStyle = A.INK; g.fillRect(x, y, 16, 1); }]); continue; }
      if (m.kind === 'pipe' || !see(m.x, m.y)) continue; const pk = 'm' + m.id; if (this.pops[pk] > 0) this.pops[pk] -= dt;
      let c = m.look || m.tier ? A_.trimmed(m.kind, m.look || m.tier) : A_[m.kind + (m.v ? m.v + 1 : '')]; if (m.kind === 'lava' || (m.kind === 'ice' && m.left <= 0)) { const f = (m.kind === 'lava' ? A_.lava : A_.water)[Math.floor(t * (m.kind === 'lava' ? 1.4 : 2.4) + m.x) % 2]; list.push([m.y - 1, () => g.drawImage(f, X(m.x) - 1, Y(m.y) - 1)]); if (Math.random() < dt * 2) this.parts.push({ x: (m.x + .2 + Math.random() * .6) * T, y: (m.y + .4) * T, vx: 0, vy: m.kind === 'lava' ? -22 : -8, l: .7, c: m.kind === 'lava' ? '#ffb347' : '#d3f3ea', g: 0, s: 1 }); continue; }
      if (m.kind === 'nest' && m.pet) c = A_.nested[m.pet]; if (Array.isArray(c)) c = m.kind === 'kettle' ? c[m.cd > 0 ? 1 : 0] : m.kind === 'trough' ? c[m.hay > 0 ? 1 : 0] : m.kind === 'ice' ? c[m.left < R.MELT / 2 ? 1 : 0] : S.cooks(m) ? c[m.queue > 0 ? 1 : 0] : m.kind === 'dynamo' ? c[runs.has(m.id) ? (t * 6 | 0) % 2 : 0] : c[S.stored(m) < S.capOf(s, m) && m.cd > 1.15 ? 1 : 0];
      list.push([m.y + .85, () => { sh(X(m.x + .5), Y(m.y + .9), 9); const q = this.pops[pk] > 0 ? 1 + Math.sin(this.pops[pk] / .3 * Math.PI) * .18 : 1, h = Math.round(c.height * q); g.drawImage(c, X(m.x + .5) - (c.width >> 1), Y(m.y + 1) - h, c.width, h);
        if (S.cooks(m) && m.queue > 0 && Math.random() < dt * 6) this.parts.push({ x: (m.x + .5) * T, y: m.y * T - 10, vx: 4 + Math.random() * 5, vy: -14, l: 1.2, c: '#c8c3cc', g: -4, s: 2 });
        if (m.kind === 'jar' && Math.random() < dt * 8) { const a = Math.random() * 6.3, r = Math.random() * S.statOf(m).range * .9; this.parts.push({ x: (m.x + .5 + Math.cos(a) * r) * T, y: (m.y + .3 + Math.sin(a) * r) * T - 12, vx: 0, vy: 40, l: .4, c: '#bfeef2', g: 0, s: 1 }); }
        const full = S.stored(m); if (full) { const it = Object.keys(m.store).find(i => m.store[i]); g.drawImage(A_.icons[it], X(m.x + .5) - 8, Y(m.y + 1) - c.height - 15 + Math.round(Math.sin(t * 4) * 1.2)); } }]);
    }
    for (const k in s.beds) {
      const b = s.beds[k], x = k % W, y = k / W | 0; if (!see(x, y)) continue; const pk = 'b' + k; if (this.pops[pk] > 0) this.pops[pk] -= dt; if (this.shakes[k] > 0) this.shakes[k] -= dt;
      list.push([y - 1, () => g.drawImage(A_.bed[b.wet > 0 || S.wet(s, x, y) ? 1 : 0], X(x), Y(y))]); if (!b.crop) continue;
      const u = 1 - b.t / R.CROPS[b.crop].secs, st = u >= 1 ? 3 : u > .6 ? 2 : u > .25 ? 1 : 0, c = A_.crops[b.crop][st]; list.push([y + .7, () => { const sw = u >= 1 ? Math.round(Math.sin(t * 2.4 + x) * .8) : 0; g.drawImage(c, X(x + .5) - (c.width >> 1) + sw, Y(y + .92) - c.height); if (u >= 1 && Math.random() < dt * 1.2) this.parts.push({ x: (x + .2 + Math.random() * .6) * T, y: (y - .1) * T, vx: 0, vy: -8, l: .7, c: '#fff6c8', g: 0, s: 1 }); }]);
    }
    { const id = S.isleAt(Math.floor(p.x), Math.floor(p.y)), w = S.gustOf(s, id); if (w && (w.warn || w.blow)) { const [dx, dy] = w.dir, I = R.ISLANDS[id], f = w.warn ? 1.6 : 6; list.push([999, () => { g.fillStyle = w.warn ? 'rgba(255,255,255,.7)' : 'rgba(255,255,255,.9)'; for (let i = 0; i < 34; i++) { const u = (i * .618 + t * f * .16) % 1, v = (i * .377) % 1, a = X(I.cx - 7 + (dx ? (dx > 0 ? u : 1 - u) : v) * 15), b = Y(I.cy - 6 + (dy ? (dy > 0 ? u : 1 - u) : v) * 13), L = w.warn ? 9 : 20; g.fillRect(a, b, dx ? L : 1, dy ? L : 1); } }]); } }
    for (const id in S.SECRET_AT) { const [a, b] = S.SECRET_AT[id]; if (cave || !see(a, b)) continue; const c = A_.secret[id][s.secrets[id] ? 1 : 0]; list.push([R.SECRETS[id].under ? b - .6 : b + .7, () => g.drawImage(c, X(a + .5) - 10, Y(b + 1) - c.height + (R.SECRETS[id].under ? 2 : 0))]); }
    for (const id in S.SHRINE_AT) { const [a, b] = S.SHRINE_AT[id]; if (!see(a, b)) continue; const c = A_.shrine(id)[s.shrines[id] || 0]; list.push([b + .75, () => { sh(X(a + .5), Y(b + .95), 16); g.drawImage(c, X(a + .5) - 18, Y(b + 1.1) - c.height); }]); if (S.blessed(s, id) && Math.random() < dt * 3) this.parts.push({ x: (a + .3 + Math.random() * .4) * T, y: (b + .6) * T, vx: 0, vy: -16, l: 1.3, c: R.SHRINES[id].gem, g: 0, s: 1 }); }
    for (const id in S.SPOTS) { const [a, b] = S.SPOTS[id]; if (see(a, b)) list.push([b + .8, () => { const q = S.askOf(s, id), c = A_.people[id][(t + a) % 3.7 < .14 ? 1 : 0], hop = q?.ready && s.people[id] ? Math.round(Math.abs(Math.sin(t * 5)) * 3) : 0, x = X(a + .5), y = Y(b + .9) - hop; sh(x, Y(b + .85), 8); g.drawImage(c, x - (c.width >> 1), y - c.height + (hop ? 0 : Math.floor(t * 1.4 + a) % 2)); if (!q) return;
      const m = s.people[id], w = y - c.height - 11 + Math.round(Math.sin(t * 3) * 1); g.fillStyle = A.INK; g.fillRect(x - 6, w - 1, 12, 11); g.fillRect(x - 2, w + 10, 4, 2); g.fillStyle = q.ready && m ? '#ffe08c' : '#fff6da'; g.fillRect(x - 5, w, 10, 9); g.fillRect(x - 1, w + 9, 2, 2); g.fillStyle = A.INK; if (m && !q.ready) for (const d of [-3, 0, 3]) g.fillRect(x + d - 1, w + 4, 2, 2); else { g.fillRect(x - 1, w + 1, 2, 4); g.fillRect(x - 1, w + 6, 2, 2); } }]); }
    for (const f of s.foes) if (f.ice?.t > 0) { const r = R.FOES[f.kind].ice.r * T, a = Math.min(.55, f.ice.t); g.fillStyle = `rgba(170,225,245,${a})`; g.beginPath(); g.ellipse(X(f.ice.x), Y(f.ice.y), r, r * .92, 0, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${a + .2})`; for (let i = 0; i < 9; i++) { const b = i * 2.4, d = r * (.25 + i % 4 * .2); g.fillRect(X(f.ice.x) + Math.round(Math.cos(b) * d), Y(f.ice.y) + Math.round(Math.sin(b) * d), i % 2 ? 5 : 2, 1); } }
    for (const b of s.blasts || []) { const u = 1 - b.t / b.max; this.ring2(g, X(b.x), Y(b.y), b.r * T, u); if (b.rock && u > .45) list.push([b.y + 1, () => { const c = A_.boulder, k = .62; g.drawImage(c, X(b.x) - Math.round(c.width * k / 2), Math.round(Y(b.y + .5) - c.height * k - (1 - u) / .55 * 120), Math.round(c.width * k), Math.round(c.height * k)); }]); }
    if (S.chilled(p) && Math.random() < dt * 9) this.parts.push({ x: p.x * T + (Math.random() - .5) * 12, y: p.y * T - 14 - Math.random() * 12, vx: 6, vy: -12, l: .8, c: ['#eef8fb', '#b4e8ee'][Math.random() * 2 | 0], g: 0, s: 2 });
    { const c = R.ISLANDS.epit; if (see(c.cx, c.cy)) list.push([c.cy + .6, () => { sh(X(c.cx + .5), Y(c.cy + .9), 18); g.drawImage(A_.crucible[S.sealed(s, 'crucible') ? 0 : 1], X(c.cx + .5) - 23, Y(c.cy + 1.1) - A_.crucible[0].height); }]); }
    for (const f of s.foes) if (R.FOES[f.kind].boss) this.boss(g, s, f, list, X, Y, sh, t); else if (see(f.x, f.y)) list.push([f.y + .2, () => {
      const im = A_[f.kind + (f.plate > 0 ? 'P' : '')], big = R.FOES[f.kind].big, pose = f.st === 'wind' ? 2 : f.st === 'lunge' ? 3 : f.st === 'rest' ? 4 : Math.floor(t * 4 + f.id) % 2, c = f.hurt > 0 ? this.worn(im[pose], f.kind + (f.plate > 0 ? 'P' : '') + pose, 'w') : im[pose], j = f.st === 'wind' ? Math.round(Math.sin(t * 50)) : 0, hov = Math.round(Math.sin(t * 3 + f.id) * 1.5);
      sh(X(f.x), Y(f.y + .3), big ? 11 : 7); g.drawImage(c, X(f.x) - (c.width >> 1) + j, Y(f.y + .25) - c.height + hov - 1); if (f.shield > 0 && f.st !== 'rest') g.drawImage(A_.shield, X(f.x) - 12 + j, Y(f.y + .25) - 16 + hov); const F = R.FOES[f.kind], a = X(f.x), b = Y(f.y + .25) + 3; if (f.hp < F.hp) { g.fillStyle = A.INK; g.fillRect(a - 7, b, 14, 4); g.fillStyle = '#ef6a4c'; g.fillRect(a - 6, b + 1, Math.ceil(12 * f.hp / F.hp), 2); }
      if (f.st === 'wind' && F.lob) { const u = 1 - f.t / F.wind, cx = X(f.tx), cy = Y(f.ty); g.fillStyle = 'rgba(255,127,60,.25)'; g.beginPath(); g.ellipse(cx, cy, 15, 11, 0, 0, 7); g.fill(); g.fillStyle = '#ff7f66'; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; g.fillRect(cx + Math.round(Math.cos(a) * 15), cy + Math.round(Math.sin(a) * 11), 2, 1); } if (u > .45) { const v = (u - .45) / .55; g.fillStyle = A.INK; const bx = X(f.x + (f.tx - f.x) * v), by = Y(f.y + (f.ty - f.y) * v) - 14 - Math.round(Math.sin(v * Math.PI) * 34); g.fillRect(bx - 4, by - 4, 8, 8); g.fillStyle = '#ffb347'; g.fillRect(bx - 3, by - 3, 6, 6); } } else if (f.st === 'wind') { g.fillStyle = '#ff7f66'; for (let i = 2; i < 8; i++) g.fillRect(X(f.x + f.dx * i * .32) - 1, Y(f.y + f.dy * i * .32) - 1, 3, 2); }
    }]);
    for (const o of s.drops) if (see(o.x, o.y)) list.push([o.y, () => { const c = A_.icons[o.item], h = o.age < .3 ? Math.sin(o.age / .3 * Math.PI) * 9 : 1 + Math.sin(t * 3 + o.x * 5) * 1.2; sh(X(o.x), Y(o.y), 5); const w = Math.min(14, c.width), hh = Math.round(c.height * w / c.width); for (let q = Math.min(2, o.n > 2 ? 2 : 1); q--;) g.drawImage(c, X(o.x) - (w >> 1) + q * 3, Y(o.y) - hh - Math.round(h) - q * 2, w, hh); }]);
    for (const i of [...R.CHESTS, ...R.ISLETS]) if (see(i.cx, i.cy)) list.push([i.cy + .8, () => { const c = A_.chest[s.gifts[i.id] ? 1 : 0]; sh(X(i.cx + .5), Y(i.cy + .85), 8); g.drawImage(c, X(i.cx + .5) - 9, Y(i.cy + .95) - 17); }]);
    if (see(BEACON.x, BEACON.y) || see(BEACON.x, BEACON.y - 3)) list.push([BEACON.y + .75, () => { const c = A_.beacon[s.stage >= R.REPAIRS.length ? 2 : Math.min(1, s.stage)]; g.drawImage(c, X(BEACON.x + .5) - 22, Y(BEACON.y + 1.15) - 72); }]);
    // Pets trot after whoever brought them. Where one stands is only a picture, so it lives here and not in the rules.
    const pets = this.pets ||= {}; for (const id in pets) if (!s.players[id]?.pet || pets[id].kind !== s.players[id].pet) delete pets[id];
    for (const id in s.players) { const q = s.players[id], k = q.pet; if (!k || !A_.pets[k]) continue; const o = pets[id] ||= { kind: k, x: q.x - .8, y: q.y + .2, still: 0, go: null, love: 0, side: 1 }; if (Math.hypot(o.x - q.x, o.y - q.y) > 8) { o.x = q.x - .8; o.y = q.y + .2; o.go = null; }
      if (Math.abs(q.dx) > .2) o.side = Math.sign(q.dx); const dt = this.dt || 0; if (o.go && (o.go.t -= dt) <= 0) o.go = null; const T = o.go || { x: q.x - o.side * .85, y: q.y + .25 }, dx = T.x - o.x, dy = T.y - o.y, d = Math.hypot(dx, dy), move = d > (o.go ? .15 : .35); if (move) { const v = Math.min(d, (o.go ? 11 : Math.max(2.5, d * 4)) * dt); o.x += dx / d * v; o.y += dy / d * v; if (Math.abs(dx) > .05) o.left = dx < 0; } o.still = move ? 0 : o.still + dt; o.love = Math.max(0, o.love - dt);
      if (q.ride) continue; list.push([o.y + .2, () => { const fly = k === 'flutter', f = fly ? (t * (move ? 14 : 8) | 0) % 2 : move ? (t * 9 | 0) % 2 : 0, c = A_.pets[k][f], x = X(o.x), y = Y(o.y + .3) - (fly ? 10 + Math.round(Math.sin(t * 3) * 2) : move ? f : o.still > 8 ? 0 : (t * 1.5 | 0) % 2 ? 1 : 0) - (o.love > 0 ? Math.round(Math.abs(Math.sin(o.love * 9)) * 4) : 0); sh(x, Y(o.y + .3), fly ? 4 : 5); g.save(); g.translate(x, y); if (o.left) g.scale(-1, 1); g.drawImage(c, -(c.width >> 1), -c.height); g.restore(); if (o.love > 0) g.drawImage(this.art.icons.heart, x - 6, y - c.height - 12 - Math.round((1.2 - o.love) * 6), 12, 12); }]); }
    for (const id in s.players) { const q = s.players[id]; list.push([q.y + .25, () => { if (q.safe > 0 && q.hp < S.heartsOf(s, q) && !q.ride && Math.floor(t * 14) % 2) return; const lift = q.ride ? Math.round(Math.sin(Math.min(1, q.ride.t / q.ride.d) * Math.PI) * (q.ride.kind === 'dock' ? 14 : 5)) : 0; if (q.ride?.kind === 'gate') return; if (q.ride?.kind === 'dock') g.drawImage(A_.ferry, X(q.x) - 17, Y(q.y) - 44 - lift + 9); this.keeper(g, s, q, X(q.x), Y(q.y + .3) - lift - (q.ride ? 4 : 0), t, sh, id); }]); if (q.line) list.push([999, () => this.float(g, s, q, X, Y, t)]); }
    list.sort((a, b) => a[0] - b[0]); for (const l of list) l[1]();
    if (s.drift) { const d = s.drift; g.fillStyle = 'rgba(32,24,48,.2)'; g.fillRect(X(d.x) - 5, Y(d.y + .5), 10, 2); g.drawImage(A_.drift, X(d.x) - 11, Y(d.y) - 26 + Math.round(Math.sin(t * 2) * 2)); }
    for (const q of this.kites) { q.t += dt * 1.1; const u = q.t < .5 ? q.t * 2 : 2 - q.t * 2, a = q.x + (q.tx - q.x) * u, b = q.y + (q.ty - q.y) * u; g.drawImage(A_.flykite, X(a + .5) - 8, Y(b - 1.2 - Math.sin(u * 3) * .5)); } this.kites = this.kites.filter(q => q.t < 1);
    for (const q of this.parts) { q.l -= dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; g.fillStyle = q.c; g.fillRect(Math.round(q.x) - ix, Math.round(q.y) - iy, q.s, q.s); } this.parts = this.parts.filter(q => q.l > 0);

    for (const f of this.flares) { f.l -= dt; g.strokeStyle = '#ffe9a6'; g.lineWidth = 2; g.beginPath(); g.arc(X(f.x), Y(f.y) - 6, (1 - f.l / .4) * 48, 0, 7); g.stroke(); } this.flares = this.flares.filter(f => f.l > 0);
    this.light(s, g, X, Y, t); if (ui.build) this.buildOverlay(s, g, ui, X, Y, t);
    if (p.mine != null && !s.nodes[p.mine]?.k && s.tiles[p.mine] && p.floor < 3) g.drawImage(this.cracks(Math.min(3, Math.ceil(3 - p.floor) + 1)), X(p.mine % W), Y(p.mine / W | 0));
    const aim = p.mine != null ? [p.mine % W, p.mine / W | 0] : ui.path?.aim || (!ui.build && ui.hover && this.hot(s, ...ui.hover)); if (aim) this.brackets(g, s, X(aim[0]), Y(aim[1]), s.nodes[S.key(...aim)], t); this.top(s, p, dt, ui);
  }
  // The fishing line and its float.
  float(g, s, q, X, Y, t) {
    const l = q.line, x0 = X(q.x) + 10 * q.face, y0 = Y(q.y) - 24, x1 = X(l.x), y1 = Y(l.y) + (l.bite ? 3 + Math.round(Math.sin(t * 40)) : Math.round(Math.sin(t * 2.5) * 1.5)); g.fillStyle = '#8a5640'; for (let i = 0; i <= 12; i++) g.fillRect(X(q.x) + Math.round((2 + i * .75) * q.face), Y(q.y) - 8 - Math.round(i * 1.35), 2, 2);
    g.fillStyle = '#f2f7f8'; for (let i = 0; i <= 40; i++) { const u = i / 40; g.fillRect(Math.round(x0 + (x1 - x0) * u), Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * (l.bite ? 0 : 7)), 1, 1); }
    g.fillStyle = A.INK; g.fillRect(x1 - 3, y1 - 4, 6, 8); g.fillStyle = '#fff'; g.fillRect(x1 - 2, y1, 4, 3); g.fillStyle = '#ef6a4c'; g.fillRect(x1 - 2, y1 - 3, 4, 3); g.fillStyle = '#eef6f7'; for (const d of [-6, 5]) g.fillRect(x1 + d, y1 + 3, 3, 1);
    if (l.bite) { g.fillStyle = A.INK; g.fillRect(x1 - 3, y1 - 19, 6, 13); g.fillStyle = '#ffe08c'; g.fillRect(x1 - 1, y1 - 17, 2, 6); g.fillRect(x1 - 1, y1 - 10, 2, 2); }
  }
  petAt(x, y) { for (const id in this.pets || {}) { const o = this.pets[id]; if (Math.hypot(o.x - x, o.y - (o.kind === 'flutter' ? .7 : .15) - y) < .6) return o; } }
  hot(s, x, y) { x = Math.floor(x); y = Math.floor(y); const n = s.nodes[S.key(x, y)]; return ((n?.k && n.t <= 0) || s.beds[S.key(x, y)]?.crop) && [x, y]; }
  // Corner marks around the block you chose.
  brackets(g, s, x, y, n, t) {
    const up = n?.k && n.t <= 0 ? (n.k === 'tree' ? 19 : 4) : 0, o = Math.sin(t * 6) > 0 ? 1 : 0, l = x - 1 - o, r = x + 16 + o, a = y - up - 1 - o, b = y + 16 + o;
    for (const [c, d] of [[A.INK, 1], ['#fff6da', 0]]) { g.fillStyle = c; for (const [px, sx] of [[l, 1], [r, -1]]) for (const [py, sy] of [[a, 1], [b, -1]]) { g.fillRect(sx > 0 ? px : px - 4, py + d, 5, 1); g.fillRect(px + d, sy > 0 ? py : py - 4, 1, 5); } }
  }
  cracks(v) { return (this._cr ||= {})[v] ||= (() => { const c = A.canvas(26, 34), g = c.getContext('2d'); g.fillStyle = '#2a2237'; const L = [[8, 12, 11, 8], [11, 8, 10, 4], [8, 12, 4, 13], [11, 8, 16, 10], [16, 10, 18, 6], [8, 12, 10, 17], [10, 17, 15, 18], [16, 10, 19, 15], [4, 13, 2, 9]].slice(0, v * 3); for (const [a, b, d, e] of L) for (let i = 0; i <= 8; i++) for (const y of [0, 15]) g.fillRect(Math.round(a + (d - a) * i / 8), Math.round(b + (e - b) * i / 8) + y, 1, 1); return c; })(); }
  // The same block, cracked (1 to 3) or flashing white ('w').
  worn(im, id, v) { return (this._wn ||= {})[id + v] ||= (() => { const c = A.canvas(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; if (v === 'w') { g.fillStyle = 'rgba(255,255,255,.72)'; g.fillRect(0, 0, 99, 99); } else g.drawImage(this.cracks(v), 0, 0); return c; })(); }
  // Picks Wick's pose. Only the picture depends on this; the rules never see it.
  keeper(g, s, q, x, y, t, sh, id) {
    const m = this.mood[id] ||= { dir: 'front', still: 0, happy: 0 }, mv = Math.hypot(q.dx, q.dy) > .1, foe = q.foe != null && s.foes.find(f => f.id === q.foe && Math.hypot(f.x - q.x, f.y - q.y) < 2.2), busy = q.target != null || !!foe || (q.swing > 0 && isFight(s, q)), dt = this.dt; m.happy = Math.max(0, m.happy - dt); m.still = mv || busy || q.line ? 0 : m.still + dt;
    if (mv) m.dir = Math.abs(q.dy) > Math.abs(q.dx) * 1.15 ? (q.dy < 0 ? 'back' : 'front') : 'side'; else if (busy) { if (q.swing > 0) m.dir = 'side'; } else if (m.still > .35) m.dir = 'front';
    const pk = S.held(s, q, 'tool'), sw = S.held(s, q, 'sword'), mine = id === this.holder, held = !busy && !q.line && !q.ride && (S.held(s, q, 'sling') && (!mine || this.holds === 'sling') ? this.art.sling[q.aim] : mine && this.holds === 'sword' ? this.art.sword[sw] : (!mine || this.holds === 'tool') && this.art.pick[pk]); const step = mv ? Math.floor(t * 9) % 4 : 0, doze = m.still > 14, face = m.happy ? 'happy' : doze ? 'doze' : t % 3.4 < .12 ? 'blink' : busy && !mv ? 'work' : 'open';
    const bob = mv ? 0 : Math.floor(t * (doze ? .8 : 1.6)) % 2, hop = m.happy ? Math.round(Math.abs(Math.sin(m.happy * 9)) * 4) : 0, c = this.art.hero(m.dir, step, face, Math.min(2, s.stage), q.scarf || (mine ? '' : 'friend'), ...this.dress(s, q)); sh(x, y, 7);
    // A matching set glows thinly; Vein fury and Untouched glow brighter once they are ready to be spent.
    for (const set of S.powers(s, q).slice(0, 1)) { const Z = R.SETS[set], hot = set === 'bronze' ? q.vein > s.time : set === 'emberite' && s.time - (q.sore ?? -99) > Z.secs; g.save(); g.globalAlpha = hot ? .5 + .2 * Math.sin(t * 6) : .28; g.strokeStyle = R.LOOKS[Z.look || set][3]; g.lineWidth = hot ? 3 : 1.5; g.beginPath(); g.ellipse(x, y - 1, 12, 5, 0, 0, 7); g.stroke(); g.restore(); }
    g.save(); g.translate(x, y - 30 + bob - hop); if (m.dir === 'side' && q.face < 0) g.scale(-1, 1);
    const tool = (pk || (foe && sw)) && busy && (q.swing > 0 || !mv), draw = () => { if (!tool) { if (!held) return; g.save(); g.translate(m.dir === 'side' ? 3 : m.dir === 'back' ? -9 : 9, 24); g.rotate(-.5); g.drawImage(held, -2, -13); g.restore(); return; } const n = s.nodes[q.target], ic = foe ? (foe.plate > 0 ? this.art.pick[pk] : this.art.sword[sw]) : !n?.k || /rock|coal|ore|geode|dune|cobble|coral|clay|wreck/.test(n.k) ? this.art.pick[pk] : this.art.axe[pk]; if (!ic) return; g.save(); g.translate(m.dir === 'side' ? 3 : 8, 24); g.rotate(q.swing > 0 ? -1.1 + (1 - q.swing / .26) * 1.9 : -.5); g.drawImage(ic, -2, -13); g.restore(); };
    if (m.dir === 'back') draw(); g.drawImage(c, -14, 0); if (m.dir !== 'back') draw(); if (S.guarding(s, q)) { const hot = s.time - q.guardAt < R.SHIELD.perfect; g.drawImage(this.art.buckler, m.dir === 'side' ? 1 : -9, 12); if (hot) { g.strokeStyle = '#fff6da'; g.lineWidth = 1.5; g.beginPath(); g.arc(m.dir === 'side' ? 9 : -1, 20, 11, 0, 7); g.stroke(); } } g.restore();
    if (doze && Math.random() < dt * .8) this.zs.push({ x: q.x + .5, y: q.y - 1.6, l: 2 });
  }
  cheer(id, secs = 1.6) { (this.mood[id] ||= { dir: 'front', still: 0, happy: 0 }).happy = secs; }
  light(s, g, X, Y, t) {
    const d = this.dark.getContext('2d'), bx = X(BEACON.x + .5), by = Y(BEACON.y + .5), r = this.radius * T;
    if (this.cave) {
      d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, this.w, this.h); d.fillStyle = 'rgba(9,7,20,.74)'; d.fillRect(0, 0, this.w, this.h); d.globalCompositeOperation = 'destination-out'; const id = this.cave.mine + this.cave.floor, [ux, uy] = S.STAIRS[id].up;
      const hole = (x, y, r) => { const q = d.createRadialGradient(x, y, r * .25, x, y, r); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(1, 'transparent'); d.fillStyle = q; d.fillRect(x - r, y - r, r * 2, r * 2); }; for (const q of Object.values(s.players)) hole(X(q.x), Y(q.y) - 8, 96); hole(X(ux + .5), Y(uy), 44); for (const f of s.foes) if (f.st === 'wind') hole(X(f.x), Y(f.y) - 6, 26); g.drawImage(this.dark, 0, 0);
    } else if (r < 1600) {
      d.globalCompositeOperation = 'source-over'; d.clearRect(0, 0, this.w, this.h); d.fillStyle = 'rgba(17,24,46,.78)'; d.fillRect(0, 0, this.w, this.h); d.globalCompositeOperation = 'destination-out';
      const gr = d.createRadialGradient(bx, by, r * .9, bx, by, r + 10); gr.addColorStop(0, '#000'); gr.addColorStop(.8, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'transparent'); d.fillStyle = gr; d.beginPath(); d.arc(bx, by, r + 10, 0, 7); d.fill();
      // A waking boss lights its own ground, so every warning can be seen.
      const up = this.me && S.bossAt(s, this.me); if (up) this.arena = up.isle; this.lit = Math.max(0, Math.min(1, (this.lit || 0) + (up ? 1.2 : -1.2) * this.dt)); if (this.lit > 0) { const I = R.ISLANDS[this.arena], x = X(I.cx + .5), y = Y(I.cy + .5), q = d.createRadialGradient(x, y, 7 * T, x, y, 10 * T); q.addColorStop(0, `rgba(0,0,0,${this.lit * .85})`); q.addColorStop(1, 'transparent'); d.fillStyle = q; d.fillRect(x - 10 * T, y - 10 * T, 20 * T, 20 * T); }
      g.drawImage(this.dark, 0, 0);
      const n = Math.floor(r * .5); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + t * .01, x = Math.round(bx + Math.cos(a) * (r + 5)), y = Math.round(by + Math.sin(a) * (r + 5)); if (x < 0 || y < 0 || x > this.w || y > this.h) continue; const v = Math.sin(t * 2 + i * 1.7); g.fillStyle = v > .3 ? '#ffcf6b' : '#d9743f'; if (v > -.6) g.fillRect(x, y + Math.round(v), 2, 2); }
    }
    g.globalCompositeOperation = 'lighter';
    const glow = (x, y, r, c, a) => { if (x < -r || y < -r || x > this.w + r || y > this.h + r) return; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalAlpha = 1; };
    const fl = 1 + Math.sin(t * 9) * .05 + Math.sin(t * 23) * .04; glow(X(BEACON.x + .5), Y(BEACON.y) + (s.stage ? -44 : -10), (s.stage ? s.stage * 45 : 34) * fl, '#ff9a4a', s.stage > 1 ? .7 : .5);
    for (const m of Object.values(s.machines)) if (m.kind === 'lava') glow(X(m.x + .5), Y(m.y + .5), 26 * fl, '#ff7a32', .45); else if (S.cooks(m) && m.queue) glow(X(m.x + .5), Y(m.y + .6), 30 * fl, '#ff7a32', .5);
    for (const q of Object.values(s.players)) { const dim = S.tileAt(s, Math.floor(q.x), Math.floor(q.y)) === 'gloom'; glow(X(q.x), Y(q.y) - 8, dim ? 58 * fl : 26, '#ffc46b', dim ? .4 : .22); }
    for (const f of s.foes) if ((R.FOES[f.kind].base || f.kind) === 'cinder') glow(X(f.x), Y(f.y) - 6, 26 * fl, '#ff7a32', .5); else if (f.kind === 'longdark') glow(X(f.x), Y(f.y) - 14, (f.st === 'open' ? 70 : 26) * fl, '#ffc46b', f.st === 'open' ? .7 : .3);
    for (const k of S.recalls(s)) { const [a, b] = S.recallAt(k); glow(X(a + .5), Y(b) - 4, 44 * fl, '#ff8a4a', .5); }
    if (!S.sealed(s, 'crucible')) glow(X(R.ISLANDS.epit.cx + .5), Y(R.ISLANDS.epit.cy) - 8, 60 * fl, '#ff9a4a', .6);
    // One small light by the beacon for every lamp lit.
    if (!this.cave) for (let i = 0, n = S.lamps(s); i < n; i++) { const a = i / S.LAMPS_ALL * 6.283 - 1.57 + t * .05, x = bx + Math.cos(a) * 34, y = by - 16 + Math.sin(a) * 22; glow(x, y, 9 * fl, '#ffcf6b', .55); }
    if (!this.cave) for (const id in s.secrets) { const [a, b] = S.SECRET_AT[id]; glow(X(a + .5), Y(b + .6), 20 * fl, '#ffcf6b', .4); }
    for (const id in S.SHRINE_AT) if (s.shrines[id]) { const [a, b] = S.SHRINE_AT[id]; glow(X(a + .5), Y(b) - 8, 14 + s.shrines[id] * 10 * fl, R.SHRINES[id].gem, .45); }
    for (const o of s.drops) if (/spark|amber|core|petal/.test(o.item)) glow(X(o.x), Y(o.y) - 6, 18, '#ffb347', .6); for (const m of Object.values(s.machines)) if (m.kind === 'petallamp') glow(X(m.x + .5), Y(m.y) - 6, 86 * fl, '#c9b0ff', .5); else if (m.kind === 'stormjar') glow(X(m.x + .5), Y(m.y + .4), 26 * fl, '#8fa0ee', .4); else if (m.kind === 'stonelamp') glow(X(m.x + .5), Y(m.y) - 2, 40 * fl, '#ffc46b', .45); else if (m.kind === 'lamp') glow(X(m.x + .5), Y(m.y) - 4, 54 * fl, '#ffc46b', .5); else if (m.kind === 'gate') glow(X(m.x + .5), Y(m.y) - 4, 34 * fl, '#ffb347', .5);
    if (this.dawn > .02) { const cx = X(BEACON.x + .5), cy = Y(BEACON.y) - 44; for (const o of [0, Math.PI]) { const a = t * .35 + o, L = 700; const q = g.createRadialGradient(cx, cy, 4, cx, cy, L); q.addColorStop(0, 'rgba(255,220,140,.75)'); q.addColorStop(1, 'transparent'); g.globalAlpha = this.dawn * .45; g.fillStyle = q; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - .13) * L, cy + Math.sin(a - .13) * L); g.lineTo(cx + Math.cos(a + .13) * L, cy + Math.sin(a + .13) * L); g.fill(); } g.globalAlpha = 1; }
    g.globalCompositeOperation = 'source-over';
  }
  // Where the chosen piece can go. Recomputed a few times a second.
  spots(s, p, b) {
    const sig = b.kind + '|' + b.cat + '|' + Math.floor(p.x) + ',' + Math.floor(p.y) + '|' + s.stats.placed + '|' + Object.keys(s.tiles).length + '|' + JSON.stringify(s.floors).length + '|' + s.nextId + '|' + Object.keys(s.machines).length + '|' + Object.values(s.beds).map(b => b.crop ? 1 : 0).join('') + '|' + s.stage + '|' + (this.t * 2 | 0);
    if (this.sig === sig) return this._spots; this.sig = sig; const o = [], cx = Math.floor(p.x), cy = Math.floor(p.y), rich = { ...s, inv: new Proxy({}, { get: () => 1e9 }) }, reach = b.cat === 'tile' ? S.reachSet(s) : null;
    for (let y = cy - 9; y <= cy + 9; y++) for (let x = cx - 9; x <= cx + 9; x++) { if (Math.hypot(p.x - x - .5, p.y - y - .5) > 9) continue; if (b.cat === 'tile' ? !S.whyNotTile(rich, b.kind, x, y, reach) : b.cat === 'plant' ? !S.whyNotPlant(rich, x, y) : b.cat === 'machine' ? !S.whyNotMachine(rich, b.kind, x, y) : b.cat === 'floor' ? !S.whyNotFloor(rich, b.kind, x, y) : b.cat === 'till' ? !S.whyNotTill(s, x, y) : b.cat === 'sow' ? !S.whyNotSow(rich, b.kind, x, y) : false) o.push([x, y]); }
    return this._spots = o;
  }
  buildOverlay(s, g, ui, X, Y, t) {
    const b = ui.build, def = b.def, can = !def || S.canPay(s, def.cost), p = s.players[ui.me], pulse = .55 + Math.sin(t * 5) * .2;
    const color = can ? '#ffe08c' : '#c9d3dc';
    for (const [x, y] of this.spots(s, p, b)) { const a = X(x), c = Y(y); g.globalAlpha = pulse * (b.cat === 'tile' || b.cat === 'sow' ? .3 : .2); g.fillStyle = color; g.fillRect(a + 1, c + 1, 14, 14); g.globalAlpha = Math.min(1, pulse + .3); for (const [q, w] of [[1, 4], [11, 4]]) { g.fillRect(a + q, c + 1, w, 1); g.fillRect(a + q, c + 14, w, 1); g.fillRect(a + 1, c + q, 1, w); g.fillRect(a + 14, c + q, 1, w); } }
    g.globalAlpha = 1;
    // Lava and ice: show exactly which squares would start the generator.
    if (b.kind === 'lava' || b.kind === 'ice') { const other = Object.values(s.machines).find(m => m.kind === (b.kind === 'ice' ? 'lava' : 'ice')); if (other) for (const [x, y] of this.spots(s, p, b)) if (S.gapOf(s, other, { x, y }) != null) { g.globalAlpha = pulse; g.fillStyle = '#8ff0ff'; g.fillRect(X(x) + 1, Y(y) + 1, 14, 14); } g.globalAlpha = 1; }
    if (b.cat === 'till' || b.cat === 'sow') for (const m of Object.values(s.machines)) if (m.kind === 'ice') this.ring(g, X(m.x + .5), Y(m.y + .5), (R.WET + .5) * T);
    if (def?.safe) { this.ring(g, X(p.x), Y(p.y), S.safeOf(s, b.kind) * T); for (const m of Object.values(s.machines)) if (R.MACHINES[m.kind].safe) this.ring(g, X(m.x + .5), Y(m.y + .5), S.safeOf(s, m.kind) * T); }
    if (b.kind === 'post') for (const m of Object.values(s.machines)) if (m.kind === 'post') this.ring(g, X(m.x + .5), Y(m.y + .5), R.MACHINES.post.travel.range * T);
    if (def?.v?.[0].range) for (const m of Object.values(s.machines)) if (m.kind === b.kind) this.ring(g, X(m.x + .5), Y(m.y + .5), S.statOf(m).range * T);
    if (def?.v?.[0].range && ui.hover) this.ring(g, X(Math.floor(ui.hover[0]) + .5), Y(Math.floor(ui.hover[1]) + .5), S.statOf({ kind: b.kind, v: s.spare[b.kind]?.at(-1) }).range * T);
  }
  ring(g, x, y, r) { g.fillStyle = '#d3f3ea'; for (let i = 0; i < 64; i++) { const a = i / 64 * 6.283; if (i % 2) g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(y + Math.sin(a) * r), 2, 1); } }

  // Crisp layer: numbers, the joystick and the pointer to your next goal.
  top(s, p, dt, ui) {
    const f = this.f, D = this.dpr; f.setTransform(D, 0, 0, D, 0, 0); f.clearRect(0, 0, this.sw, this.sh); f.imageSmoothingEnabled = false; f.textBaseline = 'middle'; f.lineJoin = 'round';
    f.font = '400 24px "Jersey 15", ui-rounded, sans-serif';
    for (const o of this.floats) { o.l -= dt; const [x, y] = this.toScreen(o.x, o.y), a = Math.min(1, o.l * 3), yy = y - (1.15 - o.l) * 34, txt = '+' + o.n; f.globalAlpha = Math.max(0, a); { const c = this.art.icons[o.item], q = 24 / Math.max(c.width, c.height); f.drawImage(c, x - 14 - c.width * q / 2, yy - c.height * q / 2, c.width * q, c.height * q); } f.lineWidth = 4; f.strokeStyle = A.INK; f.strokeText(txt, x, yy); f.fillStyle = '#fff6da'; f.fillText(txt, x, yy); } f.globalAlpha = 1; this.floats = this.floats.filter(o => o.l > 0);
    if (this.needs?.l > 0) { const n = this.needs; n.l -= dt; const [x, y] = this.toScreen(n.x, n.y); f.globalAlpha = Math.min(1, n.l * 3); f.fillStyle = '#fff4dc'; f.strokeStyle = A.INK; f.lineWidth = 3; f.beginPath(); f.arc(x, y - 10, 22, 0, 7); f.fill(); f.stroke(); f.drawImage(this.art.sword[n.k], x - 16, y - 26, 32, 32); f.globalAlpha = 1; }
    for (const o of this.hits) { o.l -= dt; const [x, y] = this.toScreen(o.x, o.y); f.globalAlpha = Math.max(0, Math.min(1, o.l * 4)); f.lineWidth = 4; f.strokeStyle = A.INK; f.strokeText(o.n, x, y - (.7 - o.l) * 40); f.fillStyle = '#ffd38a'; f.fillText(o.n, x, y - (.7 - o.l) * 40); } f.globalAlpha = 1; this.hits = this.hits.filter(o => o.l > 0);
    for (const o of this.zs) { o.l -= dt; o.y -= dt * .5; const [x, y] = this.toScreen(o.x + Math.sin(o.l * 3) * .12, o.y); f.globalAlpha = Math.max(0, Math.min(1, o.l)); f.lineWidth = 4; f.strokeStyle = A.INK; f.strokeText('z', x, y); f.fillStyle = '#fff6da'; f.fillText('z', x, y); } f.globalAlpha = 1; this.zs = this.zs.filter(o => o.l > 0);
    if (ui.goal?.at && !ui.focus && !(ui.build && this.sh - ui.pad.top - ui.pad.bottom < 260)) { const [x, y] = this.toScreen(ui.goal.at.x + .5, ui.goal.at.y + .5), mt = ui.pad.top + 28, mb = this.sh - ui.pad.bottom - 28; if (x < 0 || y < mt || x > this.sw || y > mb) { const cx = this.sw / 2, cy = (mt + mb) / 2, dx = x - cx, dy = y - cy, q = Math.min((this.sw / 2 - 30) / Math.abs(dx || 1), (mb - mt) / 2 / Math.abs(dy || 1)), a = Math.atan2(dy, dx), px = cx + dx * q, py = cy + dy * q; f.save(); f.translate(px, py); f.fillStyle = '#ef6a4c'; f.strokeStyle = A.INK; f.lineWidth = 3; f.rotate(a); f.beginPath(); f.moveTo(20, 0); f.lineTo(4, -11); f.lineTo(4, 11); f.closePath(); f.stroke(); f.fill(); f.rotate(-a); f.beginPath(); f.arc(0, 0, 13, 0, 7); f.stroke(); f.fill(); f.drawImage(this.art.icons.flame, -10, -11, 20, 20); f.restore(); } }
    if (ui.stick) { const j = ui.stick; f.globalAlpha = .55; f.lineWidth = 3; f.strokeStyle = '#fff6da'; f.beginPath(); f.arc(j.x, j.y, 44, 0, 7); f.stroke(); f.globalAlpha = .85; f.fillStyle = '#fff6da'; f.beginPath(); f.arc(j.x + j.dx * 34, j.y + j.dy * 34, 18, 0, 7); f.fill(); f.globalAlpha = 1; }
  }
}
