import { carries, supply, laidName, wholeOf, WIRE_FOR } from './grid.js';
// The panels for pipes, wires and electricity. main.js hands over its helpers once, and asks here for whatever has to do with a line.
import * as R from './rules.js'; import * as S from './sim.js';
const WAYS = { auto: 'Joined', in: 'Into the pipe', out: 'Out of the pipe', off: 'Closed' }, GLOW = { dusk: 'On at dusk', on: 'Always on', off: 'Off' }, V = v => `${R.VOLTS[v]} volts`, many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
export function toolkit({ el, btn, img, sheet, again, send, show, close, st, me }) {
  const cell = (dir, ...kids) => { const e = el('div', 'side s' + dir, ...kids); return e; }, side = (name, now, cls, fn) => { const b = btn('pick ' + cls, '', fn, !st().inv.toolkit); b.append(el('b', '', name), el('small', '', now)); b.ariaLabel = `${name}: ${now}`; return b; };
  // One tile: every side of its pipe, and every end of its wire.
  const tile = k => () => {
    const s = st(), x = k % R.W, y = k / R.W | 0, P = s.tubes?.[k], W = s.wires?.[k]; if (!P && !W) return close(); const on = Object.values(s.machines).find(m => m.x === x && m.y === y), a = P ? S.sidesOf(s, k) : [], b = W ? S.endsOf(s, x, y) : [], L = P && S.lineOf(s, k), N = W && S.nets(s).all.find(L => L.tiles.has(k));
    if (again('tk' + JSON.stringify([!!s.inv.toolkit, k, P, a, b, L?.ends.length, N?.ms.map(m => m.id), N?.cap, N && carries(s, N), N && supply(s, N)]))) return; const mid = (name, icon) => cell(4, img(icon, ''), el('small', '', on ? S.nameOf(on) : name));
    const pipe = P && el('div', '', el('h3', '', 'Pipe'), el('div', 'cross', ...a.filter(q => q.pipe || q.id != null).map(q => q.dir === 4 ? null : cell(q.dir, side(q.name, WAYS[q.mode], q.mode, () => send({ t: 'side', x, y, dir: q.dir, mode: q.modes[(q.modes.indexOf(q.mode) + 1) % q.modes.length] })))),
      (q => q?.id != null ? cell(4, side(q.name, WAYS[q.mode], q.mode, () => send({ t: 'side', x, y, dir: 4, mode: q.modes[(q.modes.indexOf(q.mode) + 1) % q.modes.length] }))) : mid('Pipe', 'pipe'))(a[4])),
      el('small', '', !L?.ends.length ? 'Nothing is joined to this line yet. Lay it up to a chest or a machine.' : L.ends.some(m => m.box) ? `On this line: ${tally(L.ends)}.` : `On this line: ${tally(L.ends)}. It needs a storage chest before anything can move.`), el('div', 'row', btn('act alt', 'Take up the pipe', () => send({ t: 'pipe', x, y }))));
    const flip = q => () => send({ t: 'plug', x, y, dir: q.dir, wire: q.wire, on: !q.on }), end = q => side(q.name, q.wire ? (q.on ? 'Joined' : 'Cut') : q.on ? 'Plugged in' : 'Not plugged in', q.on ? 'auto' : 'off', flip(q)), here = b.filter(q => q.dir === 4);
    const wire = W && el('div', '', el('h3', '', laidName(W)), el('div', 'cross', ...[0, 1, 2, 3].map(d => { const l = b.filter(q => q.dir === d); return l.length ? cell(d, ...l.map(end)) : null; }), here.length ? cell(4, ...here.map(end)) : mid(laidName(W), wholeOf(W))),
      W === 'bare' && el('p', '', 'It has no cover, so it shocks anyone who steps on it while power runs through it.'), N && (c => el('p', '', c.volts ? `This line carries ${V(c.volts)} now. ${adds(N)}` : 'This line carries no power now.'))(carries(s, N)), el('small', '', N?.ms.length ? `Plugged into this line: ${tally(N.ms)}. It can carry up to ${V(N.cap)}.${carries(s, N).held ? ` A source on it is stronger. Upgrade the line with ${R.ITEMS[WIRE_FOR[carries(s, N).could]].name.toLowerCase()}, or it burns out.` : ''}` : 'Nothing is plugged into this line yet.'), el('div', 'row', btn('act alt', 'Take up the wire', () => send({ t: 'wire', kind: W, x, y, off: true }))));
    sheet(P && W ? 'Pipe and wire' : 'What runs here', s.inv.toolkit ? 'Tap a side to change it.' : 'A toolkit from the workbench can change the sides.', pipe, wire);
  };
  const tally = l => { const n = {}; for (const m of l) n[S.nameOf(m)] = (n[S.nameOf(m)] || 0) + 1; return Object.keys(n).map(k => n[k] > 1 ? `${n[k]} × ${k.toLowerCase()}` : k.toLowerCase()).join(', '); };
  const item = (icon, big, text) => el('div', 'item', img(icon, ''), el('p', '', el('b', '', big), text));
  // How a machine is wired: said in words, with the plug right there.
  function plug(m) {
    const s = st(), L = S.lineAt(s, m), by = S.wiresBy(s, m).length, on = S.plugged(s, m); if (!by && !on) return null;
    return el('div', 'line', on ? `Plugged into a line${L && L.ms.length > 1 ? ` with ${tally(L.ms.filter(o => o !== m))}` : ', with nothing else on it yet'}.` : 'A wire runs right here.', btn(on ? 'pick' : 'act', on ? 'Unplug' : 'Plug in', () => send({ t: 'plug', id: m.id, on: !on })));
  }
  const key = m => { const s = st(), L = S.lineAt(s, m); return [S.plugged(s, m), S.wiresBy(s, m).length, L?.ms.map(o => o.id), L?.cap]; };
  // Why a machine runs as it does. from can be a dynamo, a storm jar, any free source or a battery.
  function better(P) { const n = P.from?.kind; return P.volts < P.can ? ` It could take ${V(P.can)} from something stronger.` : P.gives > P.can ? ` ${V(P.gives)} reach it. A better one of these could use them.` : n === 'battery' ? ' A battery is feeding it.' : ''; }
  const short = (m, P) => (m.share > 0 && m.share < 1 ? ` It gets about ${Math.round(m.share * 100)}% of the power it wants. More sources on the line add up.` : m.share === 0 && P?.volts && m.queue > 0 ? ' Other machines use up all the power first. More sources on the line add up.' : '');
  // How many machines a line can run, and how many it has.
  const count = n => n >= 1e5 ? 'everything' : many(Math.round(n * 10) / 10, 'machine'), adds = L => { const { makes, wants } = supply(st(), L); return `Its sources can run ${count(makes)} at full speed right now, and ${wants ? many(wants, 'machine') + (wants === 1 ? ' is' : ' are') : 'none is'} plugged in.`; };
  // The sheet for anything that is only about electricity. Returns true if it was one.
  function machine(m, more, away) {
    const s = st(), M = R.MACHINES[m.kind], v = S.statOf(m);
    if (m.kind === 'bulb' || m.kind === 'lightswitch') {
      const l = m.kind === 'lightswitch' ? S.lampsBy(s, m) : [], P = m.kind === 'bulb' && S.powerOf(s, m), glow = m.glow || 'dusk'; if (again('gl' + JSON.stringify([m.id, glow, l.length, P && P.volts, key(m)]))) return true;
      sheet(M.name, M.blurb, el('div', 'picks', ...['dusk', 'on', 'off'].map(g => { const b = btn('pick', GLOW[g], () => send({ t: 'glow', id: m.id, glow: g })); b.ariaPressed = g === glow; return b; })), el('p', '', P ? (P.volts ? 'It has power.' : 'No power reaches it. Run a wire to it, or put a dynamo close by.') : l.length ? `It turns ${many(l.length, 'lamp')}.` : 'There are no electric lamps close enough yet.'), P ? plug(m) : null, away()); return true;
    }
    if (m.kind === 'tap') { const n = S.treesBy(s, m), full = S.stored(m) >= R.POWER.sap.cap; if (again('tap' + [m.id, n, S.stored(m)])) return true; sheet(M.name, M.blurb, item('sap', `${S.stored(m)} sap. `, full ? 'It waits until you walk by, or a pipe takes it to a chest.' : n ? `A new drop takes about ${many(Math.round(R.POWER.sap.every / 60), 'minute')}.` : 'Its tree is gone.'), away()); return true; }
    if (m.kind === 'battery') {
      const full = S.holds(m), c = m.charge || 0, L = S.lineAt(s, m), mins = c / R.HASTE[m.gives || v.volts] / 60, pc = Math.round(c / full * 100); if (again('bat' + JSON.stringify([m.id, m.v, pc, Math.ceil(mins), key(m)]) + more.sig())) return true; const bar = el('div', 'bar', el('i')); bar.firstChild.style.width = pc + '%';
      sheet(S.nameOf(m), v.does, bar, el('p', '', el('b', '', `${pc}% full. `), c < 1 ? (S.stoker(s, L || { ms: [] }) || L?.ms.some(o => R.MACHINES[o.kind].source) ? 'It fills from whatever is on its line.' : 'Put a dynamo with coal, wind, sun or any other source on its line.') : `Enough to run one machine for about ${many(Math.max(1, Math.round(mins)), 'minute')}.`), plug(m) || el('p', '', 'Lay a wire to it and plug it in.'), more.better(), el('small', '', `It is only used when the sources and the coal have run out.${c > 1 ? ' Picking it up empties it.' : ''}`), away()); return true;
    }
    if (M.source && m.kind !== 'dynamo') {
      const n = S.sourceGives(s, m), L = S.lineAt(s, m), W = m.kind === 'mill' && S.windAt(m.x, m.y), all = n >= 1e6; if (again('src' + JSON.stringify([m.id, m.v, n, key(m), L && supply(s, L)]) + more.sig())) return true;
      sheet(S.nameOf(m), v.does || M.blurb, item(m.kind, W ? W.name + '. ' : n ? 'Working. ' : m.kind === 'rod480' ? 'Waiting for lightning. ' : 'Resting. ', all ? 'It runs everything on its line.' : n ? `It gives ${V(v.volts)}. ${n >= 1 ? `It runs ${many(n, 'machine')} at full speed.` : `${Math.ceil(1 / n - .01)} like it run one machine at full speed.`}` : m.kind === 'sun' ? 'It starts again when the sun comes up.' : m.kind === 'moon' ? 'It starts when night falls.' : m.kind === 'tide' ? 'The lake beside it was scooped away. Pour water back in the gap.' : ''), L ? el('p', '', adds(L)) : null, L && L.cap < v.volts ? el('p', '', `This line can only carry ${V(L.cap)}. Upgrade it with ${R.ITEMS[WIRE_FOR[v.volts]].name.toLowerCase()} first, or the piece plugged in here burns out.`) : null, plug(m) || el('p', '', 'Lay a wire to it and plug it in.'), more.better(), away()); return true;
    }
    return false;
  }
  return { tile: k => show(tile(k)), plug, key, better, short, machine, tally };
}
