// Kettle meals. Every pair of ingredients is an item of its own, 'lunch:a+b', so different meals lie side by side in a bag or a
// chest and each stays what it is. They hang on the item tables without being listed: Object.keys(R.ITEMS) still gives the plain items.
export const keyOf = (a, b) => `lunch:${a}+${b}`;
// Called once by rules.js. same puts a pair in its fixed order. Returns every meal's key.
export function hang({ TASTES, ITEMS, PLACE, FOOD, RANK, FILLS, same, name, does }) {
  const T = Object.keys(TASTES), keys = [], add = (o, k, v) => Object.defineProperty(o, k, { value: v, writable: true, configurable: true });
  for (const [n, i] of T.entries()) for (const j of T.slice(n)) {
    const [a, b] = same(i, j), k = keyOf(a, b); keys.push(k); add(ITEMS, k, { name: name(a, b), meal: [a, b] }); add(PLACE, k, ['eat', k]);
    add(FOOD, k, { ...FOOD.lunch, does: does(a, b).join(' ') }); add(FILLS, k, FILLS.lunch); add(RANK, k, RANK.lunch + keys.length / 1000);
  }
  return keys;
}
// Worlds and bags from when a bag held one kind of meal, and the world remembered which: the count moves to that meal, and so does its slot.
export function unlump(b, pair, n, R) {
  b.inv.lunch = 0; if (!Array.isArray(pair) || pair.length !== 2 || !pair.every(i => typeof i === 'string' && Object.hasOwn(R.TASTES, i)) || !(n >= 1)) return;
  const k = keyOf(...R.sameMeal(...pair)); b.inv[k] = (b.inv[k] || 0) + Math.floor(n); const l = b.bag || b.slots, at = l ? l.indexOf('lunch') : -1; if (at >= 0) l[at] = k;
}
// A bowl with what went in lying on top. Drawn the first time it is needed.
export function paint(I, S, keys, R, canvas) {
  const of = i => I[i] || [S[i]].flat().find(Boolean);
  for (const k of keys) { let c; Object.defineProperty(I, k, { configurable: true, get: () => c ||= draw(...R.ITEMS[k].meal) }); }
  function draw(a, b) {
    const c = canvas(20, 20), g = c.getContext('2d'); g.imageSmoothingEnabled = false; const put = (i, x, y, z) => { const im = of(i); if (im) { const q = z / Math.max(im.width, im.height); g.drawImage(im, Math.round(x + (z - im.width * q) / 2), Math.round(y + (z - im.height * q)), Math.round(im.width * q), Math.round(im.height * q)); } };
    if (a === b) put(a, 3, 0, 14); else { put(a, 0, 1, 12); put(b, 8, 1, 12); }
    const r = (x, y, w, h, f) => { g.fillStyle = f; g.fillRect(x, y, w, h); }; r(1, 10, 18, 5, '#2b2135'); r(2, 15, 16, 2, '#2b2135'); r(4, 17, 12, 2, '#2b2135'); r(6, 18, 8, 2, '#2b2135');
    r(2, 11, 16, 4, '#efe2c4'); r(2, 11, 16, 1, '#fffaf0'); r(3, 15, 14, 1, '#d8c49a'); r(5, 16, 10, 1, '#d8c49a'); r(7, 18, 6, 1, '#b08a5a'); r(6, 17, 8, 1, '#d8c49a'); return c;
  }
}
