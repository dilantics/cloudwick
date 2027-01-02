// Things locked to a storage chest. m.locks lists them. A locked thing keeps its slot: m.box[i] stays at 0 when it runs out, and only then is a 0 ever in a box.
let Vn; export const vaults = o => { Vn = o; }; // vaultnet.js signs in here, since this file is needed before the game's rules are
export const has = (m, i) => !!m.locks?.includes(i);
// Takes n out of a chest. Everything that empties a slot comes through here.
export const take = (m, i, n) => { if (m.kind === 'vault') return void Vn.pull(m, i, n); if ((m.box[i] -= n) > 0) return; if (has(m, i)) m.box[i] = 0; else delete m.box[i]; };
export const empty = m => !Object.values(m.box).some(n => n > 0);
// Which of these chests something belongs in: one it is locked to, then one that has some.
export const home = (l, i) => l.find(m => has(m, i)) || l.find(m => m.box[i] > 0 && space(m, i) > 0);
// Everything that puts something into a chest or a Vault comes through here. Says how many went in: a chest takes any number, a Vault what its cells have room for.
export const space = (m, i) => m.kind === 'vault' ? Vn.spaceFor(m, i) : Infinity, put = (m, i, n) => { if (m.kind === 'vault') return Vn.put(m, i, n); m.box[i] = (m.box[i] || 0) + n; return n; };
// The one of these chests it goes into, a new square if need be.
export const spot = (l, i, room) => home(l, i) || l.find(c => c.kind === 'vault' ? Vn.spaceFor(c, i) > 0 : Object.keys(c.box).length < room(c));
// Returns why not, or nothing when it is done.
export function set(m, i, on, room) {
  if (!on) { if (!has(m, i)) return; m.locks = m.locks.filter(k => k !== i); if (!m.locks.length) delete m.locks; if (!(m.box[i] > 0)) delete m.box[i]; return; }
  if (has(m, i)) return; if (!Object.hasOwn(m.box, i)) { if (Object.keys(m.box).length >= room) return 'This chest is full'; m.box[i] = 0; } m.locks = [...(m.locks || []), i];
}
// From a save: what is in a chest and what is locked to it.
export function clean(m, all, room, num) {
  const on = new Set(Array.isArray(m.locks) ? m.locks : []), l = all.filter(i => m.box?.[i] >= 1 || on.has(i)).sort((a, b) => (m.box?.[b] >= 1) - (m.box?.[a] >= 1)).slice(0, room), box = Object.fromEntries(all.filter(i => l.includes(i)).map(i => [i, Math.floor(num(m.box?.[i]))])), locks = Object.keys(box).filter(i => on.has(i));
  return { box, ...(locks.length ? { locks } : {}) };
}
