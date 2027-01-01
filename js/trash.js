// The trash can. By hand: tap a thing in its window and it is thrown away. The last few stay on top and can be taken back (m.tossed, newest first).
// By pipe: only the things marked in its window (m.eats) are taken off the line, and those are gone at once.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Mk from './makers.js';
export const TOP = 7, EATS = 24, GULP = 16; // things that can be taken back, things that can be marked, and how many of each a second
export const is = m => m?.kind === 'trashcan';
const known = i => typeof i === 'string' && Object.hasOwn(R.ITEMS, i);
// null if it can go, or why not. Only things nobody could get again are refused. s.inv is the bag of whoever asks.
export function whyKeep(s, i) {
  const I = R.ITEMS[i]; if ((I.gear === 'tool' || I.gear === 'sword') && I.n >= s[I.gear]) return 'You need your best one';
  return S.ONE(i) || R.ONLY(i) || (R.KEEP(i) && !I.gear && !R.CRAFT[i] && i !== 'waterbucket') ? 'There is no other one like it' : null;
}
export const mayEat = i => known(i) && !R.KEEP(i) && !R.SINGLE(i) && !R.ONLY(i) && !S.ONE(i);
// A better machine that is gone for good takes its upgrades along, or the next plain one would get them.
const settle = (s, i) => { const l = s.spare?.[i]; if (l?.length) { l.sort((a, b) => a - b); while (l.length > Math.max(0, Mk.owned(s, i))) l.shift(); } };
export function act(s, m, a, pid, ev, { no, near, worn, give, some }) {
  if (!is(m)) return; if (!near(m.x, m.y)) return no('Walk closer to the trash can');
  if (a.t === 'trash') {
    const i = a.item; if (!known(i) || !(s.inv[i] > 0)) return; if (worn(i)) return no('Take it off first'); const why = whyKeep(s, i); if (why) return no(why);
    const one = R.SINGLE(i), n = one ? 1 : some(s.inv[i], a.half), w = one ? s.wear[i] : null, l = m.tossed ||= []; s.inv[i] -= n; if (one && !s.inv[i]) delete s.wear[i];
    if (l[0]?.i === i && !one) l[0].n += n; else l.unshift({ i, n, ...(w != null ? { w } : {}) }); const gone = l.splice(TOP); S.tidy(s); for (const o of gone) settle(s, o.i); m.at = s.time; ev.push({ e: 'toss', item: i, id: m.id, pid });
  } else if (a.t === 'untrash') { // the item is sent along, so a friend's tap a moment earlier can't bring back the wrong thing
    const o = Number.isInteger(a.n) && m.tossed?.[a.n]; if (!o || o.i !== a.item) return; if (!S.canCarry(s, o.i)) return no('Your bag is full');
    m.tossed.splice(a.n, 1); const had = s.inv[o.i] > 0; give(o.i, o.n); if (o.w != null && !had) s.wear[o.i] = o.w; S.tidy(s); ev.push({ e: 'stow', id: m.id, out: true, pid });
  } else if (a.t === 'eats') { const l = m.eats ||= [], n = l.indexOf(a.item); if (n >= 0) { if (a.on !== true) l.splice(n, 1); } else if (a.on === true && mayEat(a.item)) { if (l.length >= EATS) return no('That is all it can look out for'); l.push(a.item); } }
}
// Once a second, for each line of pipes: what is marked goes, out of chests and machines alike.
export function eat(s, ends, takes, gives) {
  let any = false; for (const m of ends) { if (!is(m) || !gives.has(m) || !m.eats?.length) continue;
    for (const i of m.eats) { if (!mayEat(i)) continue; let left = GULP; for (const o of ends) { const b = takes.has(o) && !is(o) && (o.box || o.store), n = b ? Math.min(left, Math.floor(b[i] || 0)) : 0; if (n > 0) { left -= n; b[i] -= n; if (o.box && !b[i]) delete b[i]; } } if (left < GULP) { any = true; m.at = s.time; settle(s, i); } } }
  return any;
}
// What is on the pipes that touch it and could be marked.
export const onLine = (s, m) => { const L = S.lineOf(s, m); if (!L) return null; const o = new Set(); for (const e of L.ends) if (!is(e) && L.takes.has(e)) for (const [i, n] of Object.entries(e.box || e.store || {})) if (n > 0 && mayEat(i)) o.add(i); return [...o]; };
export const gone = (s, m) => { for (const o of m.tossed || []) settle(s, o.i); };
export const clean = (m, num) => ({ tossed: (Array.isArray(m.tossed) ? m.tossed : []).filter(o => known(o?.i) && o.n >= 1).slice(0, TOP).map(o => ({ i: o.i, n: Math.floor(num(o.n)), ...(o.w != null ? { w: Math.floor(num(o.w, 0, 1e5)) } : {}) })), eats: [...new Set(Array.isArray(m.eats) ? m.eats : [])].filter(mayEat).slice(0, EATS) });
// A bag with more rows than the window has room for scrolls under a finger, so there a finger can't drag things about. Taps and holding still work.
export const long = box => { const r = box.querySelector('.rows'); r.classList.toggle('long', r.scrollHeight > r.clientHeight + 1); };
// Its window, laid out like a chest's: the can, the bag under it (beside it on a wide screen), then the pipes.
export function panel({ s, m, id, me, send, el, btn, img, sheet, again, carried, fill, away, sortBag }) {
  const l = m.tossed || [], line = onLine(s, m), piped = s.had?.pipe || line || R.CRAFT.pipe && S.unlocked(s, R.CRAFT.pipe), box = document.getElementById('sheet'), wide = innerWidth >= 820; if (again('trash' + wide + JSON.stringify([l, m.eats, line]) + carried())) return;
  const b = s.bag || [], cell = (i, n, word, fn) => { const c = btn('cell' + (i ? '' : ' none'), '', i ? fn : () => {}); if (i) { fill(c, i, n); c.dataset.tip = i; } c.ariaLabel = i ? `${word} ${R.ITEMS[i].name}` : 'Empty slot'; return c; };
  const slots = (from, to) => Array.from({ length: to - from }, (_, k) => { const i = b[from + k], c = cell(i, s.inv[i], 'Throw away', () => send({ t: 'trash', id, item: i })); c.dataset.slot = from + k; if (i && whyKeep(s, i)) c.classList.add('kept'); return c; });
  const top = Array.from({ length: TOP }, (_, k) => { const o = l[k], c = cell(o?.i, o?.n, 'Take back', () => send({ t: 'untrash', id, n: k, item: o.i })); if (o) c.dataset.back = k; return c; }), eats = m.eats || [], marks = [...new Set([...eats, ...(line || [])])].sort(R.byKind);
  const pipes = !piped ? null : el('div', 'eats', el('h3', '', 'Pipes'), el('p', '', !line ? 'Lay a pipe from a chest or a machine to this can, and it can throw things away by itself.' : marks.length ? 'Tap what the pipes should throw away. It is gone for good as soon as it comes in.' : 'Nothing on this line can be thrown away right now.'), marks.length ? el('div', 'pack box', el('div', 'grid', ...marks.map(i => { const on = eats.includes(i), c = btn('cell' + (on ? ' on' : ''), '', () => send({ t: 'eats', id, item: i, on: !on })); c.append(img(i, '')); c.dataset.tip = i; c.dataset.eat = i; c.ariaPressed = on; c.ariaLabel = `Pipes throw away ${R.ITEMS[i].name}`; return c; }))) : null);
  const keep = [box.scrollTop, ...['.bagp', '.chestp', '.rows'].map(q => box.querySelector(q)?.scrollTop | 0)], opts = el('div', 'opts', pipes, el('div', 'row', away));
  const chestp = el('div', 'half chestp', el('p', 'trashsay', 'Tap things in your bag to throw them away. The last few wait here. Tap one to take it back.'), el('div', 'pack box boxin', el('div', 'grid', ...top)));
  sheet(R.ITEMS.trashcan.name, '', el('div', 'sides', chestp, el('div', 'half bagp', el('div', 'line', el('b', '', wide ? 'Your bag' : 'Bag'), piped ? btn('pick toopts', 'Pipes', () => opts.scrollIntoView({ block: 'start', behavior: 'smooth' })) : null, sortBag()), el('div', 'pack', el('div', 'grid rows', ...slots(R.HOT, S.roomIn(s))), el('div', 'grid hot', ...slots(0, R.HOT))), opts)));
  box.style.setProperty('--rows', Math.ceil(S.roomIn(s) / R.HOT)); box.style.setProperty('--crows', Math.ceil(TOP / R.HOT)); long(box); if (wide) chestp.append(opts); chestp.prepend(...box.querySelectorAll(':scope > .x, :scope > h2')); box.scrollTop = keep[0]; ['.bagp', '.chestp', '.rows'].forEach((q, n) => { box.querySelector(q).scrollTop = keep[n + 1]; });
}
