// A machine above its first tier is an item of its own, 'drill+3' for a steel drill, so a bag, a chest or a dropped backpack keeps each one what it is.
// Like meals, they hang on the item tables without being listed: Object.keys(R.ITEMS) still gives the plain items.
export const tierItem = (kind, v) => v > 0 ? `${kind}+${v}` : kind;
// Called once by rules.js, when its tables are done. Returns every key.
export function hang({ UPGRADES, ITEMS, PLACE, RANK }) {
  const keys = [], add = (o, k, value) => Object.defineProperty(o, k, { value, writable: true, configurable: true });
  for (const kind in UPGRADES) UPGRADES[kind].forEach((U, n) => { const v = n + 1, k = tierItem(kind, v); keys.push(k); add(ITEMS, k, { name: U.name, up: { kind, v } }); add(PLACE, k, ['machine', kind, null, v]); add(RANK, k, RANK[kind] + v / 10); });
  return keys;
}
// Worlds from when better machines shared one item and the world kept a list of their tiers (o.spare): each tier moves to an item of its own.
// The best go first, as they went down first: to the bag, then to backpacks, chests, friends, the ground, recyclers and trash cans. A count never changes.
export function split(o, R) {
  const list = o.spare; if (!list || typeof list !== 'object') return false; delete o.spare; let any = false; o.inv ||= {};
  const num = n => Number.isFinite(+n) ? Math.max(0, Math.floor(+n)) : 0, friends = Object.values({ ...o.guests, ...o.players }).map(p => p?.own).filter(b => b?.inv), ms = Object.values(o.machines || {}).filter(Boolean);
  for (const kind in R.UPGRADES) {
    const l = (Array.isArray(list[kind]) ? list[kind] : []).filter(v => Number.isInteger(v) && v > 0 && v <= R.UPGRADES[kind].length).sort((a, b) => b - a); if (!l.length) continue;
    // Takes up to n off the list, as { item: how many }.
    const next = n => { const c = {}; for (const v of l.splice(0, n)) { const k = tierItem(kind, v); c[k] = (c[k] || 0) + 1; any = true; } return c; };
    const bag = (b, slots) => { const n = num(b.inv[kind]); if (!n) return; const c = next(n), ks = Object.keys(c); for (const k of ks) { b.inv[k] = num(b.inv[k]) + c[k]; b.inv[kind] = num(b.inv[kind]) - c[k]; } const at = Array.isArray(slots) ? slots.indexOf(kind) : -1; if (at >= 0 && ks.length && !b.inv[kind]) slots[at] = ks[0]; };
    bag(o, o.bag); for (const k of Object.values(o.packs || {})) if (k?.inv) bag(k, k.slots);
    for (const m of ms) if (num(m.box?.[kind])) { const c = next(num(m.box[kind])), on = Array.isArray(m.locks) ? m.locks : [], room = R.chestRoom(m);
      for (const k in c) { m.box[kind] -= c[k]; if (!m.box[kind] && !on.includes(kind)) delete m.box[kind]; else if (!m.box[kind]) { delete m.box[kind]; on[on.indexOf(kind)] = k; } // the lock goes along
        if (Object.keys(m.box).length < room) m.box[k] = c[k]; else o.inv[k] = num(o.inv[k]) + c[k]; } } // no square left in the chest: into the bag
    for (const b of friends) bag(b, b.bag);
    const row = a => a.flatMap(q => { if (q?.[q.item ? 'item' : 'i'] !== kind || !num(q.n)) return [q]; const c = next(num(q.n)), left = num(q.n) - Object.values(c).reduce((a, b) => a + b, 0), key = q.item ? 'item' : 'i'; return [...Object.keys(c).map(k => ({ ...q, [key]: k, n: c[k] })), ...(left ? [{ ...q, n: left }] : [])]; });
    if (Array.isArray(o.drops)) o.drops = row(o.drops); for (const m of ms) for (const f of ['line', 'tossed']) if (Array.isArray(m[f])) m[f] = row(m[f]);
  }
  return any;
}
// When tiers come in between, everything an older world says about that machine moves along: was[v] is where tier v is now. Items and kits are found wherever they are: bags, chests, backpacks, orders, locks, marks.
export function reseat(o, kind, was) {
  const name = t => t.replace(new RegExp('(^|\\|)' + kind + '\\+(\\d+)(?=$|\\|)', 'g'), (q, a, v) => was[v] ? a + tierItem(kind, was[v]) : q).replace(new RegExp('^kit' + kind + '(\\d+)$'), (q, v) => was[v] ? 'kit' + kind + was[v] : q);
  const walk = q => {
    if (typeof q === 'string') return q.length < 99 ? name(q) : q; if (!q || typeof q !== 'object') return q;
    if (Array.isArray(q)) { q.forEach((x, n) => { q[n] = walk(x); }); return q; }
    if (q.kind === kind && was[q.v]) q.v = was[q.v];
    const l = Object.entries(q), other = l.some(([k]) => name(k) !== k); if (other) for (const [k] of l) delete q[k]; for (const [k, x] of l) q[other ? name(k) : k] = walk(x); return q;
  };
  if (Array.isArray(o.spare?.[kind])) o.spare[kind] = o.spare[kind].map(v => was[v] || v); return walk(o);
}
