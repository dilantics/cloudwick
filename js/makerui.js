import { amount } from './toolkit.js';
// The screens of the machines in autos.js. main.js calls panel() from its machine sheet and passes in its own helpers.
import * as R from './rules.js'; import * as S from './sim.js'; import * as M from './makers.js'; import * as Lu from './lures.js';
import { JUNK, JOIN, POUCH, HOLDS } from './autos.js';
const low = t => t[0].toLowerCase() + t.slice(1), nm = i => low(R.ITEMS[i].name);
const FR = [[1 / 4, '¼'], [1 / 3, '⅓'], [1 / 2, '½'], [2 / 3, '⅔'], [3 / 4, '¾']], much = q => { const n = Math.floor(q + 1e-9), f = q - n; if (f < .005) return String(n); const g = FR.find(x => Math.abs(x[0] - f) < .005); return g ? (n || '') + g[1] : n ? q.toFixed(1) : f < .1 ? 'a bit of' : f.toFixed(1); };
let sel = null, last = null;
export function panel(h) {
  const { s, m, id, me, send, el, btn, img, sheet, again, redo, carried, better, away, cost } = h, V = S.statOf(m); if (last !== id) { sel = null; last = id; }
  const Pw = S.powerOf(s, m), held = S.stored(m), sig = (...l) => again([m.kind, m.v, Pw.volts, Pw.sum, m.got, m.share, held, ...l].join() + carried());
  const power = () => !Pw.can ? null : el('p', '', el('b', '', Pw.volts ? amount(s, m, Pw)[0] : 'No power, so it works slowly. '), Pw.volts ? amount(s, m, Pw)[1] : 'Power speeds it up.');
  const every = (secs = V.secs) => { const t = secs / R.HASTE[Pw.volts]; return t < 10 ? t.toFixed(1).replace('.0', '') : Math.round(t); }, holds = V.cap ? `It holds ${held} of ${V.cap}.` : '', item = (i, big, text) => el('div', 'item', img(i, ''), el('p', '', el('b', '', big + ' '), text)), row = (...l) => el('div', 'row', ...l);
  const take = () => held ? btn('act', 'Take everything', () => { send({ t: 'empty', id }); redo(); }) : null;
  if (m.kind === 'lurelamp' || m.kind === 'sparkcoil') return Lu.panel(h, { item, row, every, holds, held, sig, V, Pw });
  if (m.kind === 'driftnet') {
    const w = M.waters(s, m); if (sig(w?.region, w?.lake, JSON.stringify(m.store))) return; const l = Object.keys(m.store).filter(i => m.store[i] > 0);
    return sheet(S.nameOf(m), V.does, item(l[0] || 'fish', !w ? 'No water here any more.' : held >= V.cap ? 'It is full.' : `One catch every ${every()} seconds.`, `${holds}${l.length ? ' Inside: ' + l.map(i => `${m.store[i]} ${nm(i)}`).join(', ') + '.' : ''}`), power(), el('small', '', 'Walking by collects everything but junk. A recycler right beside the net takes the junk by itself.'), row(...[take(), away].filter(Boolean)), better());
  }
  const inside = Object.keys(m.store).filter(i => m.store[i] > 0), list = inside.length ? ` Inside: ${inside.map(i => `${m.store[i]} ${nm(i)}`).join(', ')}.` : '';
  if (m.kind === 'drill' && V.dig) {
    const F = M.finds(s, m), more = Object.keys(V.finds).length - F.length; if (sig(JSON.stringify([F, m.store]))) return;
    return sheet(S.nameOf(m), V.does, item(inside[0] || 'ore', held >= V.cap ? 'It is full.' : `${V.dig} ores every ${every()} seconds.`, `${holds}${list}`), power(),
      el('div', '', el('h3', '', 'What it digs up'), el('div', 'finds', ...F.map(([k, q]) => { const c = el('span', '', img(R.NODES[k].drop, ''), `${Math.max(1, Math.round(q * 100))}%`); c.dataset.tip = R.NODES[k].drop; return c; })), more ? el('small', '', `${more} more kind${more > 1 ? 's' : ''} of ore will join once you can mine ${more > 1 ? 'them' : 'it'} yourself.`) : null), better(), row(away));
  }
  if (m.kind === 'hammer' || m.kind === 'drill') {
    const Q = M.reach(s, m), one = m.kind === 'hammer'; if (sig(JSON.stringify([Q, m.store]))) return; const seen = one ? `${Q.n} generator block${Q.n === 1 ? '' : 's'} beside it.` : `${Q.n} vein${Q.n === 1 ? '' : 's'} within reach, ${Q.up || 'none'} grown now.`;
    return sheet(S.nameOf(m), V.does, item(inside[0] || Q.kinds[0] || (one ? 'stone' : 'ore'), !Q.n ? 'Nothing here it can work on.' : held >= V.cap ? 'It is full.' : one ? `One strike every ${every()} seconds.` : !Q.up ? 'Waiting for ore to grow back.' : `One vein every ${every()} seconds.`, Q.n ? `${seen} ${holds}${list}` : one ? 'It needs the fresh stone of a generator right beside it.' : 'It needs a vein within reach that your best pickaxe could break.'), power(), better(), row(away));
  }
  if (m.kind === 'forester') {
    const Q = M.reach(s, m), mine = S.have(s, 'sapling', me), more = Math.min(POUCH - (m.seeds | 0), mine); if (sig(JSON.stringify([Q, m.store]), m.seeds)) return;
    return sheet(S.nameOf(m), V.does, item(inside[0] || 'wood', held >= V.cap ? 'It is full.' : `${['', 'One tree', 'Two trees', 'Three trees', 'Four trees', 'Five trees', 'Six trees'][V.trees]} every ${every()} seconds.`, `${Q.n} tree${Q.n === 1 ? '' : 's'} within reach, ${Q.up || 'none'} grown now. ${holds}${list}`), power(),
      el('div', '', el('h3', '', 'Sapling pouch'), el('small', '', `Trees it chops are planted again for free. Saplings from the pouch go on open grass, with room to walk between. ${Q.plots ? `Room for ${Q.plots} more here.` : 'No open grass left in reach.'} It leaves a tree with a sap tap on it alone.`), row(btn('act', more > 1 ? `Add ${more} saplings` : 'Add a sapling', () => { send({ t: 'pouch', id, crop: 'sapling', n: more }); redo(); }, more < 1), el('small', '', `${m.seeds | 0} of ${POUCH} in the pouch`))), better(), row(away));
  }
  if (m.kind === 'recycler') return recycler(h, V, Pw, power, every, item, row, take);
  // the garden
  const n = M.tends(s, m), sows = m.sows && R.CROPS[m.sows], seed = sows?.seed, crops = Object.keys(R.CROPS).filter(k => M.canSow(m, k) && (S.have(s, R.CROPS[k].seed, me) > 0 || m.sows === k)), pair = M.pairOf(s, m), why = pair && M.whyNotJoin(s, m); if (sig(n, m.sows, m.seeds, pair?.id, why)) return;
  const say = `${n} garden bed${n === 1 ? '' : 's'} within reach.`, more = seed ? Math.min(POUCH - (m.seeds | 0), S.have(s, seed, me)) : 0;
  const pouch = m.kind === 'sprinkler' ? null : el('div', '', el('h3', '', 'Seed pouch'), el('small', '', 'For beds that stand empty. Beds it picks are planted again with their own seed.'), crops.length ? el('div', 'picks', ...crops.map(k => { const b = btn('pick', '', () => { send({ t: 'pouch', id, crop: k, n: 0 }); redo(); }); b.append(img(R.CROPS[k].seed), el('span', '', R.CROPS[k].name || R.ITEMS[k].name)); b.ariaPressed = m.sows === k; return b; })) : el('p', 'more', 'You have no seeds with you.'), seed ? row(btn('act', more > 1 ? `Add ${more} seeds` : 'Add a seed', () => { send({ t: 'pouch', id, crop: m.sows, n: more }); redo(); }, more < 1), el('small', '', `${m.seeds | 0} of ${POUCH} in the pouch`)) : null);
  const join = pair ? el('div', 'part', img('gardener', ''), el('div', '', el('b', '', 'Combine into a gardener'), el('small', '', why ? why + '.' : `Becomes one machine with this ${m.kind === 'farmhand' ? 'sprinkler' : 'farmhand'}. It waters, picks and plants.`), cost(JOIN)), btn('act', 'Combine', () => { send({ t: 'join', id }); h.close(); }, !!why || !S.canPay(s, JOIN, me))) : null;
  return sheet(S.nameOf(m), V.does, item(m.kind === 'sprinkler' ? 'sprinkler' : Object.keys(m.store).find(i => m.store[i] > 0) || 'wheat', m.kind === 'sprinkler' ? `${V.wets} bed${V.wets > 1 ? 's' : ''} every ${every()} seconds.` : held >= V.cap ? 'It is full.' : `One bed every ${every()} seconds.`, `${say} ${holds}`), power(), pouch, join, better(), row(away));
}
function recycler(h, V, Pw, power, every, item, row, take) {
  const { s, m, id, send, el, btn, img, sheet, again, redo, carried, better, away } = h, line = m.line || [], n = M.loadOf(m), list = [...new Set((s.bag || []).filter(i => i && s.inv[i] > 0 && !M.whyKeep(s, i)))]; if (sel && !list.includes(sel)) sel = null;
  if (!again(['rc', m.v, Pw.volts, Pw.sum, m.got, S.stored(m), sel, JSON.stringify([line, m.bits])].join() + carried())) {
    const F = { 3: 'a quarter', 4: 'a third', 6: 'half', 9: 'three quarters', 12: 'all' }[V.part], one = sel && (R.ITEMS[sel].gear || R.GEAR[sel]), max = sel ? Math.min(one ? 1 : 1e9, s.inv[sel], HOLDS - n) : 0;
    const says = i => JUNK[i] ? `Gives ${JUNK[i].out.filter(o => !o[4] || s.found[o[4]]).map(o => (o[1] < o[2] ? `${o[1]} to ${o[2]} ` : o[1] + ' ') + nm(o[0])).join(', or ')}.` : `Each gives ${Object.entries(M.yields(i, V.part, one ? s.wear[i] : null)).map(([j, u]) => `${much(u / M.WHOLE)} ${nm(j)}`).join(', ')}.`;
    const cells = list.map(i => { const b = btn('cell' + (sel === i ? ' on' : ''), '', () => { sel = sel === i ? null : i; redo(); }); b.append(img(i, ''), el('span', '', s.inv[i] > 1 ? String(Math.min(999, s.inv[i])) : '')); b.dataset.tip = i; b.dataset.scrap = i; b.ariaLabel = R.ITEMS[i].name; return b; }), bits = Object.entries(m.bits || {}).map(([j, u]) => `${Math.max(1, Math.floor(u / M.WHOLE * 100))}% of 1 ${nm(j)}`), sc = document.getElementById('sheet').scrollTop;
    sheet(S.nameOf(m), `Gives back ${F} of what a thing was made of. One thing every ${every()} seconds.`,
      n ? el('div', '', el('div', 'bar', el('i')), el('small', '', `Taking apart: ${line.map(o => `${o.n} ${nm(o.i)}`).join(', ')}.`), row(btn('act alt', 'Cancel', () => { send({ t: 'unscrap', id }); redo(); }))) : null,
      bits.length ? el('small', '', `Saved up so far: ${bits.join(', ')}.`) : null, S.stored(m) ? row(take()) : null,
      cells.length ? el('div', 'pack box', el('div', 'grid', ...cells)) : el('p', 'more', 'Nothing in your bag can be taken apart.'),
      sel ? el('div', '', item(sel, R.ITEMS[sel].name + '.', says(sel)), row(btn('act', 'Put in 1', () => { send({ t: 'scrap', id, item: sel, n: 1 }); redo(); }, max < 1), ...(one ? [] : [btn('act', max > 1 ? `Put in ${max}` : 'Put in all', () => { send({ t: 'scrap', id, item: sel, n: max }); redo(); }, max < 2)]))) : el('small', '', 'Tap something to see what it gives. Raw materials, bars and cooked food can\u2019t go in, because they were never put together.'),
      power(), better(), row(away)); document.getElementById('sheet').scrollTop = sc;
  }
  const bar = document.getElementById('sheet').querySelector('.bar i'); if (bar) bar.style.width = (m.left > 0 ? (1 - m.left / V.secs) * 100 : 0) + '%';
}
