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
// ---------- at the workbench: a machine made at a tier right away, for its own price and every step up to it. 'drill+3' is a drill of tier 3.
export const asTier = i => { const [kind, v] = String(i).split('+'); return v && R.UPGRADES[kind]?.[v - 1] ? { kind, v: +v } : null; };
export function recipe(s, kind, v, p) {
  const C = Object.hasOwn(R.UPGRADES, kind) && R.CRAFT[kind]; if (!C || !S.unlocked(s, C)) return null; const P = plan(s, { kind, v: 0 }, v, p); if (!P) return null;
  const cost = { ...C.in }; for (const i in P.cost) cost[i] = (cost[i] || 0) + P.cost[i]; return { ...P, cost };
}
// The tiers to offer there, best first: known, and its metals have been in hand once. So no pot that takes a metal only a better foundry can mix.
const smelted = new Set(Object.values(R.RECIPES).map(q => q.out)), held = (s, U) => Object.keys(U.cost).every(i => !smelted.has(i) || s.had?.[i]);
export function offered(s, kind) {
  if (!R.CRAFT[kind] || !S.unlocked(s, R.CRAFT[kind])) return []; const l = [kind], n = top(s, { kind, v: 0 }); for (let v = 1; v <= n && (held(s, R.UPGRADES[kind][v - 1]) || s.had?.[R.kitOf(kind, v - 1)]); v++) l.unshift(kind + '+' + v); return l;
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
  return el('div', 'better', el('h3', '', 'Upgrade'), chips, el('div', 'part', img(R.kitOf(m.kind, to - 1), ''), el('div', '', el('b', '', U.name), el('small', '', R.MACHINES[m.kind].v[to].does), notes ? el('small', '', notes) : null, cost(P.cost)), btn('act', 'Upgrade', () => send({ t: 'upgrade', id: m.id, to }), !S.canPay(s, P.cost, me))), lent?.('Upgrades are also'), why ? el('p', 'more', why) : null);
}
