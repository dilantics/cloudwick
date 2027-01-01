// The list of worlds on this device. Each one has a text (see save.js) and a line in the list: its name, how far it is, and what the online copy knows of it.
// The list is read again before every change, so two tabs don't undo each other. Which world is open belongs to the tab.
const LIST = 'cloudwick.worlds', FIRST = 'cloudwick.save', TEXT = 'cloudwick.w.'; let mem = {}, open;
export const MOST = 12, LONG = 24;
const get = k => { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } };
const put = (k, v) => { if (v == null) delete mem[k]; else mem[k] = v; try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } };
const newId = () => { let s = ''; while (s.length < 12) s += Math.random().toString(36).slice(2); return s.slice(0, 12); };
export const clean = (n, long = LONG) => String(n ?? '').replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, long).trim();
// What a player is called, over their head and in the worlds they visit.
export const nameOf = n => typeof n === 'string' ? clean(n, 16) : '', myName = () => nameOf(get('cloudwick.name')), callMe = n => put('cloudwick.name', nameOf(n) || null);
function book() {
  let b; try { b = JSON.parse(get(LIST)); } catch {} if (b && typeof b.list === 'object' && b.list) return b;
  b = { open: null, list: {} }; if (get(FIRST)) { const id = newId(); b.list[id] = { name: 'My world', at: Date.now(), key: FIRST, dirty: true }; b.open = id; put(LIST, JSON.stringify(b)); } return b; // the one world from before there was a list stays where it was, so nothing has to be copied
}
const change = fn => { const b = book(); fn(b); put(LIST, JSON.stringify(b)); };
const at = (b, id) => Object.hasOwn(b.list, id) ? b.list[id] : null, keyOf = (id, w) => w?.key || TEXT + id;
export const world = id => at(book(), id);
export const all = gone => Object.entries(book().list).filter(([, w]) => !w.gone === !gone).map(([id, w]) => ({ ...w, id })).sort((a, b) => (b.at || 0) - (a.at || 0));
export const text = id => get(keyOf(id, world(id)));
export const mark = (id, more) => change(b => { const w = at(b, id); if (w) Object.assign(w, more); for (const k in w) if (w[k] === undefined) delete w[k]; });
export function current() { if (open !== undefined) return open; const b = book(); return open = at(b, b.open) && !b.list[b.open].gone ? b.open : all()[0]?.id ?? null; }
export function choose(id) { open = id; change(b => { b.open = id; }); }
export function fresh() { const l = all(); if (!l.length) return 'My world'; for (let n = l.length + 1; ; n++) if (!l.some(w => w.name === 'World ' + n)) return 'World ' + n; }
export function add(t, more = {}, id = newId()) { change(b => { b.list[id] = { at: Date.now(), dirty: true, ...more, name: clean(more.name) || fresh() }; }); if (t != null) put(TEXT + id, t); return id; }
export const rungs = w => { const n = (w.stage || 0) + (!w.six && w.stage >= 5 ? 1 : 0); return w.six === 2 || n < 7 ? n : Math.max(6, n - 2); };
// Writes a world down. s is the world itself, for the line in the list.
export function write(id, t, s) { const ok = put(keyOf(id, world(id)), t); mark(id, { at: Date.now(), t: Math.round(s.time), stage: s.stage, six: 2, mins: Math.round(s.time / 60), class: s.players?.p1?.main, dirty: true, later: true }); return ok; }
// Puts the online copy in the place of the one here.
export function replace(id, t, i = {}) { put(keyOf(id, world(id)), t); mark(id, { at: i.at || 0, stage: i.stage, six: i.six, mins: i.mins }); }
export function drop(id) { put(keyOf(id, world(id)), null); change(b => { delete b.list[id]; if (b.open === id) b.open = null; }); if (open === id) open = null; }
// Thrown away here, but the online copy still has to hear of it.
export function bin(id) { const w = world(id); if (!w?.owner || !w.rev) return drop(id); put(keyOf(id, w), null); mark(id, { gone: true, key: undefined }); if (open === id) choose(null); }
// The same world went on in two places: this copy becomes a world of its own.
export function fork(id) { const w = world(id), now = add(text(id), { name: clean(w.name.slice(0, LONG - 7)) + ' (copy)', at: w.at, t: w.t, stage: w.stage, six: w.six, mins: w.mins }); if (current() === id) choose(now); return now; }
