import { plug } from './grid.js';
// The dolly: moves a storage chest with everything in it. The chest never leaves s.machines and never changes its place while it is
// on the dolly: m.dolly = who has it, and its old tile stays kept for it. So there is only ever one chest, and whatever goes wrong
// (falling, leaving, losing the dolly, an older copy of the game) it simply stands where it stood. Setting it down is what moves it.
// While it rides, nobody can open it, and pipes, workbenches and helpers leave it alone.
import * as S from './sim.js'; import * as R from './rules.js';
export const LOAD = 2.6, SET = 2.9; // how close to stand, in tiles
const far = (p, x, y) => Math.hypot(p.x - x - .5, p.y - y - .5);
export const loadOf = (s, pid) => Object.values(s.machines).find(m => m.dolly === pid && m.box) || null;
export function whyNotSet(s, m, x, y) { return x === m.x && y === m.y ? null : S.whyNotMachine(s, m.kind, x, y, {}); }
export const canSet = (s, p, m, x, y) => far(p, x, y) <= SET && !whyNotSet(s, m, x, y);
// Things that would touch a riding chest, or take the dolly out from under it. Says why not.
export function refuse(s, pid, a) {
  if (a.t !== 'dolly' && a.id != null && Object.hasOwn(s.machines, a.id) && s.machines[a.id].dolly) return 'This chest is on a dolly';
  return a.item === 'dolly' && /^(stow|drop|toss|trash)$/.test(a.t) && !a.out && loadOf(s, pid) ? 'Set the chest down first' : null;
}
export function act(s, p, pid, a, ev, no) {
  if (!(s.inv.dolly > 0) || p.ride) return; const m = loadOf(s, pid);
  if (a.id != null) { const c = Object.hasOwn(s.machines, a.id) && s.machines[a.id]; if (!c?.box) return; if (m) return no('One chest at a time'); if (c.dolly) return no('Someone is moving this chest'); if (far(p, c.x, c.y) > LOAD) return no('Walk closer to the chest'); c.dolly = pid; return void ev.push({ e: 'dolly', on: true, id: c.id, x: c.x, y: c.y, pid }); }
  if (!m || !Number.isInteger(a.x) || !Number.isInteger(a.y)) return; if (far(p, a.x, a.y) > SET) return no('Walk closer to set it down'); const why = whyNotSet(s, m, a.x, a.y); if (why) return no(why);
  delete m.dolly; if (a.x !== m.x || a.y !== m.y) { if (m.kind === 'vault') plug(s, m, false); S.bare(s, m.x, m.y); m.x = a.x; m.y = a.y; delete s.nodes[S.key(a.x, a.y)]; } ev.push({ e: 'dolly', on: false, id: m.id, x: m.x, y: m.y, pid });
}
// Whoever had it fell, left, or has no dolly any more: the chest is back where it stood.
export function back(s, pid, ev) { for (const m of Object.values(s.machines)) if (m.dolly === pid) { delete m.dolly; ev?.push({ e: 'dollyback', id: m.id, x: m.x, y: m.y, pid }); } }
export function step(s, ev) { for (const m of Object.values(s.machines)) if (m.dolly && !(s.players[m.dolly] && S.as(s, m.dolly, () => s.inv.dolly > 0))) back(s, m.dolly, ev); }
// Kept in a save only for the world's own player. A friend is never there when a world opens.
export const kept = (m, o) => typeof m.dolly === 'string' && !m.dolly.startsWith('g_') && Object.hasOwn(o.players || {}, m.dolly) ? { dolly: m.dolly } : {};
