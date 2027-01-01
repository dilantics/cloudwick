// The rune table: a puzzle for every element you have won. Each round is harder than the last, three hearts last the whole run, and every round
// won teaches that element. Here is what the world knows of it: the table itself, what a round pays, and how far each player got.
// The puzzles are in runeearth.js and its seven neighbours, runeui.js shows them.
import * as R from './rules.js'; import * as Mg from './magic.js';
export const HEARTS = 3, BACK = 5, TOP = 12, CALM = 2.4; // hearts for a run, a heart comes back every BACK rounds, rounds grow until TOP, and creatures leave you alone this close to the table
// What a round pays: little at first, then much more, times how long that puzzle takes next to minesweeper, and MORE times all of it.
export const MORE = 5;
const LONG = { earth: 1, fire: .7, water: .7, wind: .6, light: 1.1, dark: .9 }, MOON = [2, 5, 14, 22, 30, 130, 160, 190, 220, 250, 280, 310];
export const pay = (of, n) => { n = Math.min(TOP, n); return MORE * (of === 'moon' ? MOON[n - 1] : Math.max(1, Math.round((n * n + n) * LONG[of]))); };
export const is = m => m?.kind === 'runetable';
export const anyMagic = s => Object.values(s.magic?.awake || {}).some(Boolean);
export const open = (s, el) => Object.hasOwn(R.ELEMENTS, el) && !!s.magic?.awake[el] && !Mg.hidden(s, el);
export const offers = s => Object.keys(R.ELEMENTS).filter(el => open(s, el));
// A round was won. Rounds of a run come one after another, so none can be skipped; round 1 starts a new run.
export function act(s, p, pid, a, ev) {
  const { el, of, n } = a; if (!open(s, el) || !(el === 'sun' ? of !== 'sun' && open(s, of) : of === el) || !Number.isInteger(n) || n < 1 || n > 9999 || !Object.values(s.machines).some(is)) return;
  const at = p.runeAt ||= {}; if (n !== 1 && n !== (at[el] | 0) + 1) return; at[el] = n; const best = p.runes ||= {}, more = n > (best[el] | 0); if (more) best[el] = n;
  const xp = pay(of, n); Mg.study(s, el, xp, ev, pid); ev.push({ e: 'rune', el, n, xp, more, pid });
}
export function restore(s, p, q) { for (const k of ['runes', 'runeAt']) for (const el in R.ELEMENTS) { const n = Math.floor(+q[k]?.[el]); if (n > 0 && n < 1e4 && s.magic?.awake[el]) (p[k] ||= {})[el] = n; } }
