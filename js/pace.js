// How often the game draws. Walking, fighting and anything that slides across the screen gets every frame. Standing still, the home screen
// and open windows get fewer, because each frame wakes the whole phone: that, far more than the game's own sums, is what warms it up.
const FULL = 60, CALM = 30, phone = matchMedia('(any-pointer: coarse)').matches;
let save = false, rate = FULL, half = false, odd = false, fn = null, timer = 0, raf = 0, last = 0, until = 0, seen = null;
try { save = localStorage.getItem('cloudwick.battery') === '1'; } catch {}
export const saving = () => save, slow = () => rate < FULL;
export function setSaving(on) { save = on; try { localStorage.setItem('cloudwick.battery', on ? 1 : 0); } catch {} }
const run = now => { raf = 0; if (phone && now - last < 1000 / FULL - 4) { raf = requestAnimationFrame(run); return; } last = now; fn(now); }; // a phone with a faster screen still gets 60
const ask = () => { timer = 0; if (!raf) raf = requestAnimationFrame(run); };
// Asks for the next frame. The timer ends a little early and the screen's own beat does the rest.
export function next(f, now = performance.now()) { fn = f; if (rate >= FULL) ask(); else timer = setTimeout(ask, Math.max(0, now + 1000 / rate - 12 - performance.now())); }
// A finger, a key or the wheel: answer on the very next frame.
const wake = () => { until = performance.now() + 500; if (timer) { clearTimeout(timer); ask(); } }; for (const e of ['pointerdown', 'pointerup', 'keydown', 'wheel']) addEventListener(e, wake, { capture: true, passive: true });
// Behind an open window every second picture is left out. The world itself keeps its beat.
export const skip = () => half && (odd = !odd);
// Once a frame. busy: something needs every frame. open: a window is up. cam: a view that still slides counts as busy.
export function set({ busy, open, title, cam }) {
  const now = performance.now(), slid = seen && Math.abs(cam.x - seen[0]) + Math.abs(cam.y - seen[1]) > .03; seen = [cam.x, cam.y]; if (!title && (busy || slid)) until = Math.max(until, now + 250);
  const lively = !title && now < until && !(open && !slid && !busy); rate = lively && !save ? FULL : CALM; half = !!open && !slid && !busy;
}
