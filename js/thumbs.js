// Fingers and the mouse on the world. Every finger is followed by itself: the first one that drags walks, and any other can build, mine, fight or dash meanwhile.
// Also the Build button, which puts what is in hand in front of Wick, so the free thumb never has to aim.
let U, side = 'right', way = [1, 0], push = null, seen = false, sig = '';
const fingers = new Map(), $ = id => document.getElementById(id), now = () => performance.now(), put = (el, k, v) => { if (el.dataset[k] !== v) el.dataset[k] = v; };
const LABEL = { tile: 'Build', floor: 'Lay', till: 'Dig', sow: 'Sow', plant: 'Plant', machine: 'Place', dolly: 'Set down' };
const AIMED = b => b && b.cat !== 'cast' && b.cat !== 'lines'; // things that go on a tile under a finger
const LOOK = 1, FAR = 2.6; // how far off (in tiles) the next gap may be while the button is held, and for the press itself
export const walking = () => [...fingers.values()].some(f => f.mode === 'stick'), has = mode => [...fingers.values()].some(f => f.mode === mode);

// Straight on when the thumb is nearly straight, else a proper diagonal.
export function heading(dx, dy) { const a = Math.abs(dx), b = Math.abs(dy); return a < .01 && b < .01 ? null : [a > b * .45 ? Math.sign(dx) : 0, b > a * .45 ? Math.sign(dy) : 0]; }
// The tile the button would fill: land(x, y) says where there is ground, free(x, y) where this piece may go. first is true for the press, false while it is held.
export function front(p, [sx, sy], cat, land, free, first, lean = 0) {
  const cx = Math.floor(p.x), cy = Math.floor(p.y), ok = l => l.find(([x, y]) => free(x, y)) || null;
  if (cat === 'tile') {
    if (sx && sy) { const a = [cx + sx, cy], b = [cx, cy + sy]; if (land(...a) || land(...b)) { const c = [cx + sx, cy + sy]; return land(...c) ? null : ok([c]); } return ok(lean > 0 ? [b, a] : [a, b]); } // stairs, one step at a time
    for (let i = 1; i <= 4; i++) { const x = cx + sx * i, y = cy + sy * i; if (land(x, y)) continue; const gap = sx ? (sx > 0 ? x - p.x : p.x - x - 1) : sy > 0 ? y - p.y : p.y - y - 1; return gap <= (first ? FAR : LOOK) ? ok([[x, y]]) : null; } return null;
  }
  const ahead = [[cx + sx, cy + sy], ...(first ? [[cx + sx * 2, cy + sy * 2]] : [])];
  return cat === 'machine' || cat === 'dolly' || cat === 'plant' ? first ? ok(ahead) : null : ok([[cx, cy], ...ahead]);
}

export function setup(o) {
  U = o; const hi = $('high'), b = $('buildb'); try { if (localStorage.getItem('cloudwick.fight') === 'left') document.body.classList.add('fightleft'); } catch {}
  hi.addEventListener('pointerdown', down); hi.addEventListener('pointermove', move); hi.addEventListener('pointerup', up); hi.addEventListener('pointercancel', up); hi.addEventListener('lostpointercapture', up);
  addEventListener('pointerdown', e => { seen = e.pointerType !== 'mouse'; }, true);
  b.addEventListener('pointerdown', e => { if (push || e.button) return; e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch {} push = { id: e.pointerId, last: '', at: 0 }; U.wake(); lay(true); });
  const off = e => { if (push?.id === e.pointerId) push = null; }; b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('contextmenu', e => e.preventDefault());
  b.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.repeat) { e.preventDefault(); lay(true); } }); second();
}
// Browsers only make a click out of the first finger down. While one thumb walks, the other still has to reach the hotbar, the bag and the rest.
function second() {
  let held = new Map(), done = null; const at = e => document.elementFromPoint(e.clientX, e.clientY)?.closest?.('#top button, #bottom button');
  addEventListener('pointerdown', e => { const b = e.pointerType === 'touch' && !e.isPrimary && e.target.closest?.('#top button, #bottom button'); if (b && !/^(castb|guardb|buildb|potionb)$/.test(b.id) && !b.closest('#spells')) held.set(e.pointerId, { b, in: b.parentNode, x: e.clientX, y: e.clientY }); }, true);
  addEventListener('pointercancel', e => held.delete(e.pointerId), true);
  addEventListener('pointerup', e => { const h = held.get(e.pointerId); if (!h) return; held.delete(e.pointerId); const b = at(e); if (!b || (b !== h.b && (h.b.isConnected || b.parentNode !== h.in))) return; done = { x: e.clientX, y: e.clientY, t: now() }; b.click(); }, true); // a slot may have been drawn again meanwhile
  addEventListener('click', e => { if (e.isTrusted && done && now() - done.t < 500 && Math.hypot(e.clientX - done.x, e.clientY - done.y) < 30) { done = null; e.stopImmediatePropagation(); e.preventDefault(); } }, true); // in case this browser did make one
}
const tile = f => U.spot(...U.world(f.sx, f.sy)), again = (o, q) => { const k = q + '', t = now(); if (o.last === k && t - o.at < 400) return; o.last = k; o.at = t; U.place(q); }; // a friend's world answers a moment later, so never ask twice at once
function down(e) {
  if (!U.live() || fingers.has(e.pointerId) || fingers.size > 1 || (fingers.size && e.pointerType === 'mouse')) return; e.preventDefault(); const hi = $('high'), ui = U.ui; hi.focus({ preventScroll: true }); U.wake(); try { hi.setPointerCapture(e.pointerId); } catch {}
  if (e.pointerType === 'mouse' && (e.button === 2 || (e.button === 0 && e.ctrlKey)) && U.right(e.clientX, e.clientY)) return;
  const f = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, x0: e.clientX, y0: e.clientY, mode: null, at: now() }, l = !U.open() && U.me().line, busy = walking(); fingers.set(f.id, f); if (e.pointerType === 'mouse' && e.button === 0 && !U.open()) { f.w = U.world(f.x, f.y); f.pulls = U.pulls(...f.w); }
  if (l && (l.fish || l.bite)) { f.mode = 'reel'; if (!l.fish) U.send({ t: 'reel' }); return; } // the same press that hooks a fish can go on reeling
  if ((e.pointerType === 'mouse' || busy) && AIMED(ui.build) && !U.open()) { const q = tile(f); if (q) { f.mode = 'paint'; return again(f, q); } }
  setTimeout(() => { if (fingers.get(f.id) === f && !f.mode && !U.open() && U.live()) U.held(f); }, 320);
}
function move(e) {
  const f = fingers.get(e.pointerId), ui = U.ui; if (!f) return; f.sx = e.clientX; f.sy = e.clientY; const dx = f.sx - f.x, dy = f.sy - f.y, l = Math.hypot(dx, dy);
  if (f.mode === 'paint') return paint(f); if (f.mode === 'pull' || (!f.mode && l > 9 && f.pulls)) { f.mode = 'pull'; return pull(f); }
  if (!f.mode && l > 9) { if (!walking()) { f.mode = 'stick'; ui.path = ui.chase = null; if (!push && e.pointerType !== 'mouse') { const at = f.x0 / innerWidth; if (at < .4) side = 'right'; else if (at > .6) side = 'left'; } } else if (AIMED(ui.build) && !U.open()) { f.mode = 'paint'; return paint(f); } else f.mode = 'flick'; }
  if (f.mode !== 'stick') return; const q = Math.min(1, l / 40); ui.stick = { x: f.x, y: f.y, dx: l ? dx / l * q : 0, dy: l ? dy / l * q : 0 };
  if (l > 70) { f.x += dx / l * (l - 70); f.y += dy / l * (l - 70); }
}
function paint(f) { const b = U.ui.build; if (!b || !AIMED(b) || b.cat === 'machine' || b.cat === 'dolly' || U.open()) return; const q = tile(f); if (q) again(f, q); }
// Nothing comes up until the mouse is on another tile, so a shaky click stays a click. Every tile on the way counts, however fast it goes.
function pull(f) {
  if (U.open() || U.ui.build?.cat !== 'lines') return; const a = f.w, b = U.world(f.sx, f.sy), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 5) || 1, at = q => q.map(Math.floor); f.took ||= new Set(); if (!f.took.size && at(a) + '' === at(b) + '') return;
  for (let i = 0; i <= n; i++) { const q = at([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); if (f.took.has(q + '')) continue; f.took.add(q + ''); U.take(...q, f.pulls); } f.w = b;
}
function up(e) {
  const f = fingers.get(e.pointerId); if (!f) return; fingers.delete(f.id); const dx = e.clientX - f.x0, dy = e.clientY - f.y0; if (f.mode === 'stick') U.ui.stick = null;
  if (/stick|flick/.test(f.mode) && e.type === 'pointerup' && now() - f.at < 230 && Math.hypot(dx, dy) > 34) U.dash(dx, dy);
  if ((!f.mode || (f.mode === 'pull' && !f.took?.size)) && !f.did && e.type === 'pointerup') U.tap(f.x, f.y, walking());
}
export function letGo() { fingers.clear(); push = null; if (U) U.ui.stick = null; }

const next = first => { const b = U.ui.build, d = U.dir(), l = b && U.spots(); return l ? front(U.me(), way, b.cat, U.land, (x, y) => l.some(q => q[0] === x && q[1] === y), first, Math.abs(d[1]) - Math.abs(d[0])) : null; };
function lay(first) { if (!shown() || !(U.left() > 0)) return; const q = next(first); if (q) return again(push || {}, q); if (first) U.none(); }
const shown = () => seen && U.live() && !U.open() && !U.me().ride && !!LABEL[U.ui.build?.cat] && (U.ui.build.cat !== 'dolly' || U.spots().length > 0);
// Once a frame, after the walking: keep both thumbs' work going as the world slides by, and show where the next piece goes.
export function frame() {
  const ui = U.ui, b = $('buildb'), d = U.dir(), h = heading(...d), on = shown(); if (h) way = h; if (b.hidden === on) { b.hidden = !on; if (!on) push = null; }
  if (h) for (const f of fingers.values()) if (f.mode === 'paint') paint(f);
  if (!on) { ui.front = null; return; } if (push && h) lay(false);
  ui.front = next(true); b.classList.toggle('none', !ui.front); b.classList.toggle('down', !!push); put(document.body, 'build', side); const s = ui.build.item; if (s !== sig) { sig = s; b.replaceChildren(U.img(s, ''), Object.assign(document.createElement('span'), { textContent: LABEL[ui.build.cat] })); }
}
export const touched = () => seen; // was the last press a finger?
// Which side Cast and Guard sit on, for the settings.
export const fightSide = () => document.body.classList.contains('fightleft') ? 'left' : 'right';
export function swapFight() { const l = document.body.classList.toggle('fightleft'); try { localStorage.setItem('cloudwick.fight', l ? 'left' : 'right'); } catch {} }
