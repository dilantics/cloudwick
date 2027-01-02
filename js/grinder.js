import { amount } from './toolkit.js';
// The mob grinder. Nothing walks and nothing is fought: the player picks a creature they have beaten around here, and what it leaves comes at a fixed rate.
// Who lives where, and what counts as beaten, is the lure lamp's (lures.js). Numbers are in autos.js. m.wants = the creature picked.
import * as R from './rules.js'; import * as S from './sim.js'; import { livesBy, beaten, slow } from './lures.js'; import { note } from './teach.js';
const is = m => m.kind === 'grinder', has = k => Object.hasOwn(R.FOES, k ?? '');
// What one leaves, as [item, how many]. too: a mine creature's regular item, next to its shard.
export const leaves = o => [o.drop, R.FOES[o.k].too].filter(Boolean);
export const choices = (s, m) => livesBy(s, m).filter(o => beaten(s, o));
export const picked = (s, m) => has(m.wants) ? livesBy(s, m).find(o => o.k === m.wants && beaten(s, o)) || null : null;
export const whyNot = (s, kind, x, y) => kind === 'grinder' && !livesBy(s, { x, y }).length ? 'No creatures live around here' : null;
const room = (s, m) => S.stored(m) < S.statOf(m).cap;
export const busy = (s, m) => room(s, m) && !!picked(s, m);
export function grind(s, m, dt, ev, io) {
  if (!room(s, m)) return; const o = picked(s, m); if (!o) return; const secs = S.statOf(m).secs * slow(o.k); if (!(m.left > 0)) m.left = secs; if ((m.left -= dt * io.feed(s, m, dt)) > 0) return; m.left += secs;
  const F = R.FOES[o.k]; for (const [i, n] of leaves(o)) m.store[i] = (m.store[i] || 0) + n; note(m, 'combat', F.xp, F.blade > 2 || F.deep ? 5 : 3); ev.push({ e: 'minced', id: m.id, x: m.x, y: m.y });
}
export function want(s, m, k) { if (!is(m) || m.wants === k || !has(k) || !choices(s, m).some(o => o.k === k)) return; m.wants = k; m.left = 0; }
export const clean = (m, o) => { if (is(m) && has(m.wants)) o.wants = m.wants; return o; };
// ---------- the window
export function panel(h, { item, row, every, holds, held, sig, V, Pw }) {
  const { s, m, id, send, el, btn, img, sheet, redo, better, away } = h, can = choices(s, m), o = picked(s, m), all = livesBy(s, m), deep = all.find(q => q.mine && !beaten(s, q)), wild = all.filter(q => !q.mine && !beaten(s, q)).length; if (sig(m.wants, can.length, wild, JSON.stringify(m.store))) return;
  const low = i => { const t = R.ITEMS[i].name; return t[0].toLowerCase() + t.slice(1); }, inside = Object.keys(m.store).filter(i => m.store[i] > 0), list = inside.length ? ` Inside: ${inside.map(i => `${m.store[i]} ${low(i)}`).join(', ')}.` : '';
  const more = [wild ? `${wild} kind${wild === 1 ? '' : 's'} here you have not beaten yet.` : '', deep ? `Clear ${R.MINES[deep.mine].name.replace('The ', 'the ')} for more.` : ''].filter(Boolean).join(' ');
  const pick = q => { const b = btn('pick', '', () => { send({ t: 'lure', id, kind: q.k }); redo(); }); b.append(...leaves(q).map(([i]) => img(i, '')), el('span', '', R.FOES[q.k].name)); b.ariaPressed = o?.k === q.k; return b; };
  return sheet(S.nameOf(m), V.does, item(o ? o.drop[0] : 'grinder', held >= V.cap ? 'It is full.' : o ? `${leaves(o).map(([i, n]) => `${n}${n > 1 ? '×' : ''} ${low(i)}`).join(' and ')} every ${every(V.secs * slow(o.k))} seconds.` : can.length ? 'Pick a creature.' : 'You have beaten nothing here yet.', holds + list), el('p', '', el('b', '', amount(s, m, Pw)[0]), amount(s, m, Pw)[1]),
    can.length ? el('div', '', el('h3', '', 'Creature'), el('div', 'picks', ...can.map(pick))) : null, more ? el('small', '', more) : null, better(), row(...[held ? btn('act', 'Take everything', () => { send({ t: 'empty', id }); redo(); }) : null, away].filter(Boolean)));
}
