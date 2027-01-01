import { carries, supply, laidName, wholeOf, fitFor, gets, loadOf, rivals, packed } from './grid.js';
// The panels for pipes, wires and electricity. main.js hands over its helpers once, and asks here for whatever has to do with a line.
import * as R from './rules.js'; import * as S from './sim.js';
const WAYS = { auto: 'Joined', in: 'Into the pipe', out: 'Out of the pipe', off: 'Closed' }, GLOW = { dusk: 'On at dusk', on: 'Always on', off: 'Off' }, V = v => N(R.VOLTS[v]), N = v => `${(Math.round(v * 10) / 10).toLocaleString('en-US')} volts`, many = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;
// Two parts: what it needs and gets, then how fast that is and, when it is short, why and what helps.
const plainly = m => S.nameOf(m).replace(/ (electric|rail) /, ' ').toLowerCase();
export function amount(s, m, P, slow) {
  const G = gets(s, m, P, slow), n = v => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)).toLocaleString('en-US'), rate = `${Math.round(G.rate * 10) / 10} times as fast`; if (!G.short) return [`Full speed: this ${plainly(m)} gets all ${n(G.want)} volts it needs. `, `It works ${rate}.`];
  const l = G.got < P.sum * .98 ? rivals(s, m) : [], used = n(l.reduce((v, o) => v + o.got, 0)), why = l.length ? `${l.length > 1 ? 'Other machines are' : `The ${plainly(l[0])} is`} using ${used} volts of the same power. ` : '';
  return [`This ${plainly(m)} needs ${n(G.want)} volts for full speed, but gets ${n(G.got)}. `, `It works ${rate}. ${why}${packed(s, m) ? 'Its cable is full, so upgrade the cable first.' : 'Add more power sources.'}`];
}
export function toolkit({ el, btn, img, sheet, again, send, show, close, st, me }) {
  const cell = (dir, ...kids) => { const e = el('div', 'side s' + dir, ...kids); return e; }, side = (name, now, cls, fn) => { const b = btn('pick ' + cls, '', fn); b.append(el('b', '', name), el('small', '', now)); b.ariaLabel = `${name}: ${now}`; return b; };
  // One tile: every side of its pipe, and every end of its wire.
  const tile = k => () => {
    const s = st(), x = k % R.W, y = k / R.W | 0, P = s.tubes?.[k], W = s.wires?.[k]; if (!P && !W) return close(); const on = Object.values(s.machines).find(m => m.x === x && m.y === y), a = P ? S.sidesOf(s, k) : [], b = W ? S.endsOf(s, x, y) : [], L = P && S.lineOf(s, k), net = W && S.nets(s).all.find(L => L.tiles.has(k));
    if (again('tk' + JSON.stringify([!!s.inv.toolkit, k, P, a, b, L?.ends.length, net?.ms.map(m => m.id), net?.max, net && carries(s, net), net && supply(s, net)]))) return; const mid = (name, icon) => cell(4, img(icon, ''), el('small', '', on ? S.nameOf(on) : name));
    const pipe = P && el('div', '', el('h3', '', 'Pipe'), el('div', 'cross', ...a.filter(q => q.pipe || q.id != null).map(q => q.dir === 4 ? null : cell(q.dir, side(q.name, WAYS[q.mode], q.mode, () => send({ t: 'side', x, y, dir: q.dir, mode: q.modes[(q.modes.indexOf(q.mode) + 1) % q.modes.length] })))),
      (q => q?.id != null ? cell(4, side(q.name, WAYS[q.mode], q.mode, () => send({ t: 'side', x, y, dir: 4, mode: q.modes[(q.modes.indexOf(q.mode) + 1) % q.modes.length] }))) : mid('Pipe', 'pipe'))(a[4])),
      el('small', '', !L?.ends.length ? 'Nothing is joined to this line yet. Lay it up to a chest or a machine.' : L.ends.some(m => m.box) ? `On this line: ${tally(L.ends)}.` : `On this line: ${tally(L.ends)}. It needs a storage chest before anything can move.`), el('div', 'row', btn('act alt', 'Take up the pipe', () => send({ t: 'pipe', x, y }))));
    const line = q => S.nets(s).of.get(s.machines[q.id]), burns = q => !q.on && net && (q.wire ? (o => o && o !== net && loadOf(s, net) + loadOf(s, o) > Math.min(net.max, o.max))(S.nets(s).all.find(L => L.tiles.has(k + [1, -1, R.W, -R.W][q.dir]))) : line(q) !== net && loadOf(s, { ms: [...net.ms, s.machines[q.id]] }) > net.max);
    const said = q => (q.wire ? (q.on ? 'Joined' : 'Cut') : q.on ? 'Plugged in here' : line(q) === net ? 'Plugged in elsewhere on this line' : 'Not plugged in') + (burns(q) ? `. This will burn the ${R.POWER.wires[W]?.open ? 'wire' : 'cable'}` : ''), flip = q => () => send({ t: 'plug', x, y, dir: q.dir, wire: q.wire, on: !q.on }), end = q => side(q.name, said(q), q.on ? 'auto' : 'off', flip(q)), here = b.filter(q => q.dir === 4);
    const wire = W && el('div', '', el('h3', '', laidName(W)), el('div', 'cross', ...[0, 1, 2, 3].map(d => { const l = b.filter(q => q.dir === d); return l.length ? cell(d, ...l.map(end)) : null; }), here.length ? cell(4, ...here.map(end)) : mid(laidName(W), wholeOf(W))),
      R.POWER.wires[W] && !R.POWER.wires[W].open ? null : el('p', '', 'It has no cover, so it shocks anyone who steps on it while power runs through it.'), net && (c => el('p', '', el('b', '', `${N(c.volts).replace(' volts', '')} of ${N(c.max)}. `), adds(net).replace(/^.*? now\. /, '')))(carries(s, net)), el('small', '', net?.ms.length ? `Plugged into this line: ${tally(net.ms)}.${carries(s, net).held ? ` Its sources add up to ${N(carries(s, net).load)}, more than it holds. Upgrade it to ${laidName(fitFor(carries(s, net).load)).toLowerCase()}, or it burns out.` : ''}` : 'Nothing is plugged into this line yet.'), el('div', 'row', btn('act alt', R.POWER.wires[W]?.open ? 'Take up the wire' : 'Take up the cable', () => send({ t: 'wire', kind: W, x, y, off: true }))));
    sheet(P && W ? 'Pipe and wire' : 'What runs here', W ? 'Each box is a neighbor of this one piece. Tap it to plug it in or out.' : 'Tap a side to change it.', pipe, wire);
  };
  const tally = l => { const n = {}; for (const m of l) n[S.nameOf(m)] = (n[S.nameOf(m)] || 0) + 1; return Object.keys(n).map(k => n[k] > 1 ? `${n[k]} × ${k.toLowerCase()}` : k.toLowerCase()).join(', '); };
  const item = (icon, big, text) => el('div', 'item', img(icon, ''), el('p', '', el('b', '', big), text));
  // How a machine is wired: said in words, with the plug right there.
  function plug(m) {
    const s = st(), L = S.lineAt(s, m), by = S.wiresBy(s, m).length, on = S.plugged(s, m); if (!by && !on) return null;
    return el('div', 'line', on ? `Plugged into a line${L && L.ms.length > 1 ? ` with ${tally(L.ms.filter(o => o !== m))}` : ', with nothing else on it yet'}.` : 'A wire runs right here.', btn(on ? 'pick' : 'act', on ? 'Unplug' : 'Plug in', () => send({ t: 'plug', id: m.id, on: !on })));
  }
  const key = m => { const s = st(), L = S.lineAt(s, m); return [S.plugged(s, m), S.wiresBy(s, m).length, L?.ms.map(o => o.id), L?.max]; };
  // What a line's sources give, and what its machines want.
  const adds = L => { const { makes, wants } = supply(st(), L); return `Its sources give ${N(makes)} right now. ${wants ? `The machines plugged in take ${N(wants)}.` : 'No machine is plugged in.'}`; };
  // The sheet for anything that is only about electricity. Returns true if it was one.
  function machine(m, more, away) {
    const s = st(), M = R.MACHINES[m.kind], v = S.statOf(m);
    if (m.kind === 'bulb' || m.kind === 'lightswitch') {
      const l = m.kind === 'lightswitch' ? S.lampsBy(s, m) : [], P = m.kind === 'bulb' && S.powerOf(s, m), glow = m.glow || 'dusk'; if (again('gl' + JSON.stringify([m.id, glow, l.length, P && P.volts, key(m)]))) return true;
      sheet(M.name, M.blurb, el('div', 'picks', ...['dusk', 'on', 'off'].map(g => { const b = btn('pick', GLOW[g], () => send({ t: 'glow', id: m.id, glow: g })); b.ariaPressed = g === glow; return b; })), el('p', '', P ? (P.volts ? 'It has power.' : 'No power reaches it. Run a wire to it, or put a dynamo close by.') : l.length ? `It turns ${many(l.length, 'lamp')}.` : 'There are no electric lamps close enough yet.'), P ? plug(m) : null, away()); return true;
    }
    if (m.kind === 'tap') { const n = S.treesBy(s, m), full = S.stored(m) >= R.POWER.sap.cap; if (again('tap' + [m.id, n, S.stored(m)])) return true; sheet(M.name, M.blurb, item('sap', `${S.stored(m)} sap. `, full ? 'It waits until you walk by, or a pipe takes it to a chest.' : n ? `A new drop takes about ${many(Math.round(R.POWER.sap.every / 60), 'minute')}.` : 'Its tree is gone.'), away()); return true; }
    if (m.kind === 'battery') {
      const full = S.holds(m), c = m.charge || 0, L = S.lineAt(s, m), mins = c / R.VOLTS[v.volts] / 60, pc = Math.round(c / full * 100); if (again('bat' + JSON.stringify([m.id, m.v, pc, Math.ceil(mins), key(m)]) + more.sig())) return true; const bar = el('div', 'bar', el('i')); bar.firstChild.style.width = pc + '%';
      sheet(S.nameOf(m), v.does, bar, el('p', '', el('b', '', `${pc}% full. `), c < 1 ? (S.stoker(s, L || { ms: [] }) || L?.ms.some(o => R.MACHINES[o.kind].source) ? 'It fills from whatever is on its line.' : 'Put a dynamo with coal, wind, sun or any other source on its line.') : `Enough for one machine that takes ${V(v.volts)} for about ${many(Math.max(1, Math.round(mins)), 'minute')}.`), plug(m) || el('p', '', 'Lay a wire to it and plug it in.'), more.better(), el('small', '', `It is only used when the sources and the coal have run out.${c > 1 ? ' Picking it up empties it.' : ''}`), away()); return true;
    }
    if (M.source && m.kind !== 'dynamo') {
      const n = S.sourceGives(s, m), L = S.lineAt(s, m), W = m.kind === 'mill' && S.windAt(m.x, m.y), all = n >= 1e6; if (again('src' + JSON.stringify([m.id, m.v, n, key(m), L && supply(s, L)]) + more.sig())) return true;
      sheet(S.nameOf(m), v.does || M.blurb, item(m.kind, W ? W.name + '. ' : n ? 'Working. ' : m.kind === 'rod480' ? 'Waiting for lightning. ' : 'Resting. ', all ? `It fills its line with as much as the cable holds, up to ${N(R.POWER.heart)}.` : n ? `It gives ${N(n * R.VOLTS[v.volts])}. A machine of the same metal takes ${V(v.volts)}.` : m.kind === 'sun' ? 'It starts again when the sun comes up.' : m.kind === 'moon' ? 'It starts when night falls.' : m.kind === 'tide' ? 'The lake beside it was scooped away. Pour water back in the gap.' : ''), L ? el('p', '', adds(L)) : null, L && carries(s, L).held ? el('p', '', `This line holds ${N(L.max)}. Upgrade it to ${laidName(fitFor(carries(s, L).load)).toLowerCase()}, or it burns out.`) : null, plug(m) || el('p', '', 'Lay a wire to it and plug it in.'), more.better(), away()); return true;
    }
    return false;
  }
  return { tile: k => show(tile(k)), plug, key, amount, machine, tally };
}
