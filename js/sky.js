// The sky, on layers of its own behind the world, so the browser's compositor can slide the clouds. They move smoothly between
// the game's big pixels, and keep moving while the game is busy. Light sits on top, added to everything beneath it. It is drawn with
// WebGL because that can add light without covering anything; a blend mode in the page looks the same but costs far more.
import * as A from './art.js';
const BANKS = [['sky', 256, .35, 2], ['puff', 320, .6, 5], ['sky2', 256, .35, 2], ['puff2', 320, .6, 5]].flatMap(b => [b, [...b, true]]); // picture, size, how far it follows the camera, drift in pixels a second. Each has a copy in evening colours that fades in over it
const RGB = {}, EVE = new Map(), evening = c => { let o = EVE.get(c); if (!o) { EVE.set(c, o = A.canvas(c.width, c.height)); const g = o.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#ff966e'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(c, 0, 0); } return o; };
export class Sky {
  constructor(low, pics) {
    const div = (cls, ...kids) => { const e = document.createElement('div'); e.className = cls; e.append(...kids); return e; };
    this.pics = pics; this.glow = A.canvas(1, 1); this.glow.id = 'glow'; this.veil = div('veil'); this.veil.hidden = true;
    this.banks = BANKS.map(([id, size, par, v, eve]) => { const c = A.canvas(1, 1), box = div('bank', c); box.hidden = true; return { id, size, par, v, eve, c, box }; });
    this.world = div(''); this.world.id = 'world'; low.before(this.world); this.world.append(...this.banks.map(b => b.box), this.veil, low, this.glow); this.lights = []; this.setup();
  }
  setup() {
    const c = this.glow, L = this.gl = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false }); if (!L) { this.g = c.getContext('2d'); c.className = 'plain'; return; }
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); c.addEventListener('webglcontextrestored', () => { this.lost = false; this.wire(); }); this.wire();
  }
  wire() {
    const L = this.gl, P = L.createProgram(); for (const [k, src] of [[L.VERTEX_SHADER, 'attribute vec2 p, q; attribute vec3 c; varying vec2 u; varying vec3 v; uniform vec2 s; void main() { u = q; v = c; gl_Position = vec4(p.x / s.x * 2. - 1., 1. - p.y / s.y * 2., 0., 1.); }'], [L.FRAGMENT_SHADER, 'precision mediump float; varying vec2 u; varying vec3 v; void main() { float f = max(0., 1. - length(u)); gl_FragColor = vec4(v * f * f, 0.); }']]) { const o = L.createShader(k); L.shaderSource(o, src); L.compileShader(o); L.attachShader(P, o); }
    L.linkProgram(P); L.useProgram(P); this.size = L.getUniformLocation(P, 's'); L.bindBuffer(L.ARRAY_BUFFER, L.createBuffer()); [['p', 2, 0], ['q', 2, 8], ['c', 3, 16]].forEach(([n, k, at]) => { const i = L.getAttribLocation(P, n); L.enableVertexAttribArray(i); L.vertexAttribPointer(i, k, L.FLOAT, false, 28, at); });
    L.enable(L.BLEND); L.blendFunc(L.ONE, L.ONE); L.clearColor(0, 0, 0, 0);
  }
  // A round light, brightest in the middle. x, y, r in the game's big pixels, a: how strong.
  light(x, y, r, c, a) { if (r > 0 && x > -r && y > -r && x < this.glow.width + r && y < this.glow.height + r) this.lights.push([c, a, [x - r, y - r, -1, -1], [x + r, y - r, 1, -1], [x - r, y + r, -1, 1], [x - r, y + r, -1, 1], [x + r, y - r, 1, -1], [x + r, y + r, 1, 1]]); }
  // A beam from x, y towards angle b, half as wide as w.
  beam(x, y, b, w, len, c, a) { this.lights.push([c, a, [x, y, 0, 0], [x + Math.cos(b - w) * len, y + Math.sin(b - w) * len, 1, 0], [x + Math.cos(b + w) * len, y + Math.sin(b + w) * len, 1, 0]]); }
  shine() {
    const l = this.lights, L = this.gl, { width: w, height: h } = this.glow; this.lights = []; const rgb = c => (RGB[c] ||= [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255));
    if (!L) { const g = this.g; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); g.globalCompositeOperation = 'lighter'; for (const [c, a, ...p] of l) { const round = p.length > 3, [x, y] = round ? [(p[0][0] + p[1][0]) / 2, (p[0][1] + p[2][1]) / 2] : p[0], r = round ? x - p[0][0] : 700, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, c); q.addColorStop(1, 'transparent'); g.globalAlpha = a; g.fillStyle = q; g.beginPath(); (round ? [p[0], p[1], p[5], p[2]] : p).forEach(o => g.lineTo(o[0], o[1])); g.fill(); } return; }
    if (this.lost) return; let n = 0; for (const o of l) n += o.length - 2; if (!this.buf || this.buf.length < n * 7) this.buf = new Float32Array(n * 14 + 700); const B = this.buf; let i = 0; for (const o of l) { const [r, g, b] = rgb(o[0]), a = o[1]; for (let k = 2; k < o.length; k++) { const v = o[k]; B[i++] = v[0]; B[i++] = v[1]; B[i++] = v[2]; B[i++] = v[3]; B[i++] = r * a; B[i++] = g * a; B[i++] = b * a; } }
    L.viewport(0, 0, w, h); L.uniform2f(this.size, w, h); L.clear(L.COLOR_BUFFER_BIT); L.bufferData(L.ARRAY_BUFFER, B.subarray(0, i), L.STREAM_DRAW); L.drawArrays(L.TRIANGLES, 0, n);
  }
  resize(w, h, z) {
    this.z = z; this.glow.width = w; this.glow.height = h; this.glow.style.width = w * z + 'px'; this.glow.style.height = h * z + 'px'; for (const b of this.banks) { b.w = 0; if (!b.box.hidden) this.fill(b); }
  }
  // Lays the clouds out once, with room to slide a full picture for the drift and another for the camera.
  fill(b) {
    const s = b.size, w = this.glow.width + s * 2, h = this.glow.height + s; b.c.width = b.w = w; b.c.height = h; b.c.style.width = w * this.z + 'px'; b.c.style.height = h * this.z + 'px';
    const g = b.c.getContext('2d'); for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) g.drawImage(b.eve ? evening(this.pics[b.id]) : this.pics[b.id], x, y);
    b.run?.cancel(); b.run = b.c.animate([{ transform: 'translate3d(0,0,0)' }, { transform: `translate3d(${-s * this.z}px,0,0)` }], { duration: s / b.v * 1000, iterations: Infinity }); b.run.startTime = 0; // all by one clock, so a picture and its evening copy stay together
  }
  // Sliding layers wake the whole screen 60 times a second, even when nothing else moves. While the game draws less often they step along with it.
  beat(b) { if (this.slow) { if (b.run.playState !== 'paused') b.run.pause(); b.run.currentTime = document.timeline.currentTime; } else if (b.run.playState !== 'running') b.run.startTime = 0; }
  still() { for (const b of this.banks) if (b.run && b.run.playState !== 'paused') b.run.pause(); }
  // x, y: the camera in world pixels. dawn: 0 to 1. warm: how strong the evening colour is. night: 0 to 1.
  draw(x, y, dawn, cave, warm, night) {
    for (const [i, b] of this.banks.entries()) {
      const a = (cave ? 0 : i < 4 ? (dawn < .99 ? 1 : 0) : dawn > .01 ? Math.min(1, dawn) : 0) * (b.eve ? Math.round(warm * 200) / 200 : 1); if (b.box.hidden !== !a) b.box.hidden = !a; if (!a) continue; if (!b.w) this.fill(b); this.beat(b);
      const m = v => ((v * b.par) % b.size + b.size) % b.size * this.z, to = `translate3d(${-m(x)}px,${-m(y)}px,0)`; if (b.to !== to) b.box.style.transform = b.to = to; if (b.a !== a) b.box.style.opacity = b.a = a;
    }
    const n = Math.round(night * 100) / 200; if (n !== this.n) { this.n = n; this.veil.hidden = !n; this.veil.style.opacity = n; } this.shine();
  }
}
