import { amount } from './toolkit.js';
// The screens of the machines in autos.js. main.js calls panel() from its machine sheet and passes in its own helpers.
import * as R from './rules.js'; import * as S from './sim.js'; import * as M from './makers.js'; import * as Lu from './lures.js'; import * as Gr from './grinder.js';
import { JUNK, JOIN, POUCH, HOLDS } from './autos.js';
const low = t => t[0].toLowerCase() + t.slice(1), nm = i => low(R.ITEMS[i].name);
const FR = [[1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾']], much = q => { const n = Math.floor(q + 1e-9), f = q - n; if (f < .005) return String(n); const g = FR.find(x => Math.abs(x[0] - f) < .005); return g ? (n || '') + g[1] : n ? q.toFixed(1) : f < .1 ? 'a bit of' : f.toFixed(1); };
let sel = null, last = null;
export function panel(h) {
  const { s, m, id, me, send, el, btn, img, sheet, again, redo, carried, better, away, cost } = h, V = S.statOf(m); if (last !== id) { sel = null; last = id; }
  const Pw = S.powerOf(s, m), held = S.stored(m), sig = (...l) => again([m.kind, m.v, Pw.volts, Pw.sum, m.got, m.off, held, ...l].join() + carried());
  const power = bare => !Pw.can ? null : el('p', '', el('b', '', amount(s, m, Pw)[0]), bare && Pw.volts ? '' : amount(s, m, Pw)[1]);
  const every = (secs = V.secs) => { const t = secs / R.HASTE[Pw.can]; return t < 10 ? t.toFixed(1).replace('.0', '') : Math.round(t); }, holds = V.cap ? `It holds ${held} of ${V.cap}.` : '', item = (i, big, text) => el('div', 'item', img(i, ''), el('p', '', el('b', '', big + ' '), text)), row = (...l) => el('div', 'row', ...l);
  const take = () => held ? btn('act', 'Take everything', () => { send({ t: 'empty', id }); redo(); }) : null;
  if (m.kind === 'lurelamp' || m.kind === 'sparkcoil') return Lu.panel(h, { item, row, every, holds, held, sig, V, Pw });
  if (m.kind === 'grinder') return Gr.panel(h, { item, row, every, holds, held, sig, V, Pw });
  if (m.kind === 'driftnet') {
    const w = M.waters(s, m); if (sig(w?.region, w?.lake, JSON.stringify(m.store))) return; const l = Object.keys(m.store).filter(i => m.store[i] > 0);
    return sheet(S.nameOf(m), V.does, item(l[0] || 'fish', !w ? 'No water here any more.' : held >= V.cap ? 'It is full.' : `One catch every ${every()} seconds.`, `${holds}${l.length ? ' Inside: ' + l.map(i => `${m.store[i]} ${nm(i)}`).join(', ') + '.' : ''}`), power(), el('small', '', 'Walk by to collect. A recycler beside it takes the junk.'), row(...[take(), away].filter(Boolean)), better());
  }
  const inside = Object.keys(m.store).filter(i => m.store[i] > 0), list = inside.length ? ` Inside: ${inside.map(i => `${m.store[i]} ${nm(i)}`).join(', ')}.` : '';
  if (m.kind === 'picker') {
    const cap = S.capOf(s, m), F = V.dig ? M.grownAt(s, m.x, m.y) : []; if (sig(cap, JSON.stringify([F, m.store]))) return; const text = `It holds ${held} of ${cap}.${list}`;
    return sheet(S.nameOf(m), V.does, item(inside[0] || F[0]?.[0] || 'picker', held >= cap ? 'It is full.' : V.dig ? `One find every ${every()} seconds.` : '', text), power(),
      F.length ? el('div', '', el('h3', '', 'What it makes'), el('div', 'finds', ...F.map(([i, q]) => { const c = el('span', '', img(i, ''), `${M.lump(i) > 1 ? M.lump(i) + ' at a time, ' : ''}${Math.round(q * 100)}%`); c.dataset.tip = i; return c; }))) : null, better(), row(...[take(), away].filter(Boolean)));
  }
  if (m.kind === 'drill' && V.dig) {
    const F = M.finds(s, m), o = M.oreAt(m.x, m.y), why = M.keeps(s, V, o); if (sig(JSON.stringify([F, why, m.store]))) return;
    return sheet(S.nameOf(m), V.does, item(inside[0] || R.NODES[F[0][0]].drop, held >= V.cap ? 'It is full.' : `${V.dig} every ${every()} seconds.`, `${holds}${list}`), power(),
      el('div', '', el('h3', '', 'What it digs up'), el('div', 'finds', ...F.map(([k, q]) => { const c = el('span', '', img(R.NODES[k].drop, ''), `${Math.max(1, Math.round(q * 100))}%`); c.dataset.tip = R.NODES[k].drop; return c; })), M.oreSaid(why, o) ? el('small', '', M.oreSaid(why, o)) : null), better(), row(away));
  }
  if (m.kind === 'hammer' && V.dig) { if (sig()) return; return sheet(S.nameOf(m), V.does, item('stone', held >= V.cap ? 'It is full.' : `${M.chips(V)} stone every ${every()} seconds.`, holds), power(), better(), row(...[take(), away].filter(Boolean))); }
  if (m.kind === 'hammer' || m.kind === 'drill') {
    const Q = M.reach(s, m), one = m.kind === 'hammer'; if (sig(JSON.stringify([Q, m.store]))) return; const seen = one ? `${Q.n} generator block${Q.n === 1 ? '' : 's'} beside it.` : `${Q.n} vein${Q.n === 1 ? '' : 's'} within reach, ${Q.up || 'none'} grown now.`;
    return sheet(S.nameOf(m), V.does, item(inside[0] || Q.kinds[0] || (one ? 'stone' : 'ore'), !Q.n ? 'Nothing here it can work on.' : held >= V.cap ? 'It is full.' : one ? `One strike every ${every()} seconds.` : !Q.up ? 'Waiting for ore to grow back.' : `One vein every ${every()} seconds.`, Q.n ? `${seen} ${holds}${list}` : one ? 'Put it beside a stone generator.' : 'It needs a vein in reach that you can mine.'), power(), better(), row(away));
  }
  if (m.kind === 'forester' && V.dig) { if (sig()) return; return sheet(S.nameOf(m), V.does, item('wood', held >= V.cap ? 'It is full.' : `${M.logs(V)} wood every ${every()} seconds.`, holds), power(), better(), row(...[take(), away].filter(Boolean))); }
  if (m.kind === 'forester') {
    const Q = M.reach(s, m), mine = S.have(s, 'sapling', me), more = Math.min(POUCH - (m.seeds | 0), mine); if (sig(JSON.stringify([Q, m.store]), m.seeds)) return;
    return sheet(S.nameOf(m), V.does, item(inside[0] || 'wood', held >= V.cap ? 'It is full.' : `${['', 'One tree', 'Two trees', 'Three trees', 'Four trees', 'Five trees', 'Six trees'][V.trees]} every ${every()} seconds.`, `${Q.n} tree${Q.n === 1 ? '' : 's'} within reach, ${Q.up || 'none'} grown now. ${holds}${list}`), power(),
      el('div', '', el('h3', '', 'Sapling pouch'), el('small', '', `Saplings go on open grass. ${Q.plots ? `Room for ${Q.plots} more.` : 'No open grass left in reach.'}`), row(btn('act', more > 1 ? `Add ${more} saplings` : 'Add a sapling', () => { send({ t: 'pouch', id, crop: 'sapling', n: more }); redo(); }, more < 1), el('small', '', `${m.seeds | 0} of ${POUCH} in the pouch`))), better(), row(away));
  }
  if (m.kind === 'recycler') return recycler(h, V, Pw, power, every, item, row, take);
  // the garden
  const n = M.tends(s, m), sows = m.sows && R.CROPS[m.sows], seed = sows?.seed, crops = Object.keys(R.CROPS).filter(k => M.canSow(m, k) && (S.have(s, R.CROPS[k].seed, me) > 0 || m.sows === k)), pair = M.pairOf(s, m), why = pair && M.whyNotJoin(s, m); if (sig(n, m.sows, m.seeds, pair?.id, why)) return;
  if (M.grows(m)) {
    const on = m.seeds > 0 && sows, wet = M.damp(s, m), y = on ? M.yield1(m.sows) : {}, per = q => { const t = q * M.reaps(s, m) * 60; return t < 10 ? t.toFixed(1).replace('.0', '') : Math.round(t); }; if (again(['grow', m.sows, m.seeds, wet, m.v, held, Pw.volts, Pw.sum, m.got, m.off, pair?.id, why, JSON.stringify(crops)].join() + carried())) return;
    const join = pair ? el('div', 'part', img('gardener', ''), el('div', '', el('b', '', 'Combine into a gardener'), el('small', '', why ? why + '.' : 'Waters itself and grows more.'), cost(JOIN)), btn('act', 'Combine', () => { send({ t: 'join', id }); h.close(); }, !!why || !S.canPay(s, JOIN, me))) : null;
    return sheet(S.nameOf(m), V.does, item(on ? Object.keys(y)[0] : 'seed', !on ? 'Put in a seed.' : held >= V.cap ? 'It is full.' : wet > 1 ? 'Watered by a sprinkler.' : wet === 1 ? 'Water is close.' : 'Dry ground.', holds), power(true),
      on ? el('div', '', el('h3', '', 'What it grows a minute'), el('div', 'finds', ...Object.keys(y).map(i => { const c = el('span', '', img(i, ''), String(per(y[i]))); c.dataset.tip = i; return c; }))) : null,
      el('div', '', el('h3', '', 'Seed'), crops.length ? el('div', 'picks', ...crops.map(k => { const b = btn('pick', '', () => { send({ t: 'pouch', id, crop: k, n: 1 }); redo(); }); b.append(img(R.CROPS[k].seed), el('span', '', R.CROPS[k].name || R.ITEMS[k].name)); b.ariaPressed = on && m.sows === k; return b; })) : el('p', 'more', 'You have no seeds with you.')), join, better(), row(...[take(), away].filter(Boolean)));
  }
  const say = `${n} garden bed${n === 1 ? '' : 's'} within reach.`, more = seed ? Math.min(POUCH - (m.seeds | 0), S.have(s, seed, me)) : 0;
  const pouch = m.kind === 'sprinkler' ? null : el('div', '', el('h3', '', 'Seed pouch'), el('small', '', 'For empty beds.'), crops.length ? el('div', 'picks', ...crops.map(k => { const b = btn('pick', '', () => { send({ t: 'pouch', id, crop: k, n: 0 }); redo(); }); b.append(img(R.CROPS[k].seed), el('span', '', R.CROPS[k].name || R.ITEMS[k].name)); b.ariaPressed = m.sows === k; return b; })) : el('p', 'more', 'You have no seeds with you.'), seed ? row(btn('act', more > 1 ? `Add ${more} seeds` : 'Add a seed', () => { send({ t: 'pouch', id, crop: m.sows, n: more }); redo(); }, more < 1), el('small', '', `${m.seeds | 0} of ${POUCH} in the pouch`)) : null);
  const join = pair ? el('div', 'part', img('gardener', ''), el('div', '', el('b', '', 'Combine into a gardener'), el('small', '', why ? why + '.' : `Joins this ${m.kind === 'farmhand' ? 'sprinkler' : 'farmhand'} into one machine.`), cost(JOIN)), btn('act', 'Combine', () => { send({ t: 'join', id }); h.close(); }, !!why || !S.canPay(s, JOIN, me))) : null;
  return sheet(S.nameOf(m), V.does, item(m.kind === 'sprinkler' ? 'sprinkler' : Object.keys(m.store).find(i => m.store[i] > 0) || 'wheat', m.kind === 'sprinkler' ? `Waters every ${every()} seconds.` : held >= V.cap ? 'It is full.' : `One bed every ${every()} seconds.`, `${say} ${holds}`), power(), pouch, join, better(), row(away));
}
function recycler(h, V, Pw, power, every, item, row, take) {
  const { s, m, id, send, el, btn, img, sheet, again, redo, carried, better, away } = h, line = m.line || [], n = M.loadOf(m), list = [...new Set((s.bag || []).filter(i => i && s.inv[i] > 0 && !M.whyKeep(s, i)))]; if (sel && !list.includes(sel)) sel = null;
  if (!again(['rc', m.v, Pw.volts, Pw.sum, m.got, m.off, S.stored(m), sel, JSON.stringify([line, m.bits])].join() + carried())) {
    const F = { 3: 'a quarter', 4: 'a third', 6: 'half', 9: 'three quarters', 12: 'all' }[V.part], one = sel && (R.ITEMS[sel].gear || R.GEAR[sel]), max = sel ? Math.min(one ? 1 : 1e9, s.inv[sel], HOLDS - n) : 0;
    const says = i => JUNK[i] ? `Gives ${JUNK[i].out.filter(o => !o[4] || s.found[o[4]]).map(o => (o[1] < o[2] ? `${o[1]} to ${o[2]} ` : o[1] + ' ') + nm(o[0])).join(', or ')}.` : `Each gives ${Object.entries(M.yields(i, V.part, one ? s.wear[i] : null)).map(([j, u]) => `${much(u / M.WHOLE)} ${nm(j)}`).join(', ')}.`;
    const cells = list.map(i => { const b = btn('cell' + (sel === i ? ' on' : ''), '', () => { sel = sel === i ? null : i; redo(); }); b.append(img(i, ''), el('span', '', s.inv[i] > 1 ? String(Math.min(999, s.inv[i])) : '')); b.dataset.tip = i; b.dataset.scrap = i; b.ariaLabel = R.ITEMS[i].name; return b; }), bits = Object.entries(m.bits || {}).map(([j, u]) => `${Math.max(1, Math.floor(u / M.WHOLE * 100))}% of 1 ${nm(j)}`), sc = document.getElementById('sheet').scrollTop;
    sheet(S.nameOf(m), `Gives back ${F}. One thing every ${every()} seconds.`,
      n ? el('div', '', el('div', 'bar', el('i')), el('small', '', `Taking apart: ${line.map(o => `${o.n} ${nm(o.i)}`).join(', ')}.`), row(btn('act alt', 'Cancel', () => { send({ t: 'unscrap', id }); redo(); }))) : null,
      bits.length ? el('small', '', `Saved up so far: ${bits.join(', ')}.`) : null, S.stored(m) ? row(take()) : null,
      cells.length ? el('div', 'pack box', el('div', 'grid', ...cells)) : el('p', 'more', 'Nothing in your bag can be taken apart.'),
      sel ? el('div', '', item(sel, R.ITEMS[sel].name + '.', says(sel)), row(btn('act', 'Put in 1', () => { send({ t: 'scrap', id, item: sel, n: 1 }); redo(); }, max < 1), ...(one ? [] : [btn('act', max > 1 ? `Put in ${max}` : 'Put in all', () => { send({ t: 'scrap', id, item: sel, n: max }); redo(); }, max < 2)]))) : el('small', '', 'Tap something to see what it gives.'),
      power(), better(), row(away)); document.getElementById('sheet').scrollTop = sc;
  }
  const bar = document.getElementById('sheet').querySelector('.bar i'); if (bar) bar.style.width = (m.left > 0 ? (1 - m.left / V.secs) * 100 : 0) + '%';
}
