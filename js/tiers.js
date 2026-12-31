// Upgrading a machine in its own window. Any tier you know can be picked, and it costs every step between the machine's tier and that one.
// Everything comes from UPGRADES, KITS and MACHINES[kind].v in rules.js, so a new machine with tiers there needs nothing here: its window only has to show better().
import * as R from './rules.js'; import * as S from './sim.js';

// The highest tier this machine could be taken to now. A tier behind one you don't know yet stays out of reach.
export const top = (s, m) => { const l = R.UPGRADES[m.kind] || []; let v = m.v | 0; while (l[v] && S.unlocked(s, l[v])) v++; return v; };
// What it takes to get from here to tier `to`: { cost, kits, steps }, or null if it can't go there. A kit you already have pays for its own step.
export function plan(s, m, to, p) {
  const from = m.v | 0; if (!R.UPGRADES[m.kind] || !Number.isInteger(to) || to <= from || to > top(s, m)) return null; const cost = {}, kits = [];
  for (let v = from; v < to; v++) { const k = R.kitOf(m.kind, v); if (S.have(s, k, p) >= 1) { kits.push(k); cost[k] = 1; } else for (const i in R.UPGRADES[m.kind][v].cost) cost[i] = (cost[i] || 0) + R.UPGRADES[m.kind][v].cost[i]; }
  return { cost, kits, steps: to - from };
}
// ---------- the window. aim = the tier looked at, pick(v) looks at another
const metal = U => U.name.split(' ')[0], low = t => t[0].toLowerCase() + t.slice(1), all = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);
export function box({ s, m, me, aim, pick, send, el, btn, img, cost, boss, lent }) {
  const L = R.UPGRADES[m.kind], from = m.v | 0, last = top(s, m), next = L?.[last]; if (!L || from >= L.length) return null;
  const why = !next ? null : S.taught(s, next.plans) ? `${last > from ? 'Better ones need' : 'Making it better needs'} something found farther out.` : `Beat ${boss(next.plans)} to learn how to make it ${last > from ? 'even ' : ''}better.`;
  if (last === from) return el('p', 'more', why);
  const to = aim > from && aim <= last ? aim : from + 1, P = plan(s, m, to, me), U = L[to - 1], on = L.slice(from, to).map(metal);
  const chips = L.length - from < 2 ? null : el('div', 'picks tierpick', ...L.slice(from).map((o, n) => { const v = from + n + 1, b = btn('pick', '', () => pick(v), v > last); b.append(img(R.kitOf(m.kind, v - 1), ''), el('span', '', metal(o))); b.ariaPressed = v === to; b.dataset.tier = v; return b; }));
  const notes = [P.steps > 1 ? `The cost covers ${P.steps} steps: ${all(on.map(low))}.` : '', P.kits.length ? `It uses your ${all(P.kits.map(k => low(R.ITEMS[k].name)))}.` : ''].filter(Boolean).join(' ');
  return el('div', 'better', el('h3', '', 'Upgrade'), chips, el('div', 'part', img(R.kitOf(m.kind, to - 1), ''), el('div', '', el('b', '', U.name), el('small', '', R.MACHINES[m.kind].v[to].does), notes ? el('small', '', notes) : null, cost(P.cost)), btn('act', 'Upgrade', () => send({ t: 'upgrade', id: m.id, to }), !S.canPay(s, P.cost, me))), lent?.(), why ? el('p', 'more', why) : null);
}
