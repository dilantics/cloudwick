// No zoom on a double tap, nothing to select, no long-press menu. game.css says so for everything (touch-action, user-select), which is enough for most browsers.
// Safari still zoomed on a puzzle board that asked for no gestures at all. So the second of two quick taps is kept from the browser, and the click it would have made is made here at once: every tap still counts.
const FIELD = 'input, textarea, select, [contenteditable], .code', OWN = FIELD + ', a, label, claude-share', field = e => !!e.target.closest?.(FIELD);
let down = null, last = -1e9;
// The listener sits on the element under the finger itself: if a tap redraws a window, that element is gone from the page before the finger lifts, and nothing higher up would hear of it.
addEventListener('touchstart', e => {
  const t = e.touches[0], q = e.target; if (e.touches.length !== 1) { down = null; return; } const d = down = { x: t.clientX, y: t.clientY };
  const off = () => { q.removeEventListener('touchend', up); q.removeEventListener('touchcancel', off); }, up = z => { off(); if (down !== d || z.touches.length) return; down = null; end(z, q, d); }; q.addEventListener('touchend', up, { passive: false }); q.addEventListener('touchcancel', off);
}, { passive: true, capture: true });
function end(e, q, d) {
  const t = e.changedTouches[0], was = last; last = -1e9; if (Math.hypot(t.clientX - d.x, t.clientY - d.y) > 10) return; last = e.timeStamp; // a scroll or a drag is not a tap
  if (e.timeStamp - was > 500 || !e.cancelable || !q.closest || q.closest(OWN)) return; e.preventDefault();
  let to = q; if (!q.isConnected) { to = document.elementFromPoint(t.clientX, t.clientY); if (to?.tagName !== q.tagName || to.className !== q.className) return; } // drawn again meanwhile: the same thing in its new copy, never something else
  if (!to.closest('button')?.disabled) to.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, detail: 1, clientX: t.clientX, clientY: t.clientY }));
}
for (const k of ['contextmenu', 'selectstart', 'dragstart']) addEventListener(k, e => { if (!field(e)) e.preventDefault(); });
