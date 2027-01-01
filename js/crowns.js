// The last spell of every element but Earth (whose mine is js/lode.js): Fire, Water, Wind, Moon, Light, Dark and Sun.
// Each saves real time once per MAGIC.rest seconds of play. All numbers are in MAGIC in js/spells.js: haul, soar, slumber, copy, hunt.
// s.magic.hunt = { by, kind, n, at }: a shadow that is out, and when it is back. p.soar = until when somebody flies.
import * as R from './rules.js'; import * as S from './sim.js'; import * as Mg from './magic.js'; import * as Fb from './fishbook.js'; import * as Gulp from './gulp.js';
const { MAGIC: M, W } = R, key = (x, y) => y * W + x, cell = p => [Math.floor(p.x), Math.floor(p.y)];
const gain = (s, p, pid, item, n, ev) => { Mg.hand(s, item, n, p.x, p.y, ev, pid); ev.push({ e: 'gain', item, n, x: p.x, y: p.y - .6, pid }); };

// ---------- Water: fifty casts at once, in any water this world has reached. The same every time: nothing here is luck.
export const watersFor = s => Object.keys(R.REGIONS).filter(r => R.GOODS[r] && R.ISLANDS[r] && Fb.reached(s, r)).map(id => { const l = R.GOODS[id].map(([i, n, odds]) => [i, Math.round(M.haul.casts * odds) * n]); return { id, name: R.ISLANDS[id].name, gives: [['fish', M.haul.casts - R.GOODS[id].reduce((a, o) => a + Math.round(M.haul.casts * o[2]), 0)], ...l] }; });
const biting = (s, r) => Object.keys(R.FISHES).filter(id => { const F = R.FISHES[id]; return F.region === r && F.kind < (S.night(s) > .5 ? 3 : 2) && !F.pond && (!F.lake || !!s.found[R.LAKES[r]?.isle || r]); });
// ---------- Light: what can be copied, and how many at most. Common things, ores and bars; nothing that is dropped, grown, made or found only once.
const PLAIN = new Set(['wood', 'stone', 'fibre', 'sand', 'clay', 'reed', 'stick', 'coal', 'glass', 'thread']), BARS = new Set([...Object.keys(R.METALS), 'bronze', 'steel', 'skysteel']);
export const copyMost = i => PLAIN.has(i) ? M.copy.plain : R.ORES.has(i) ? M.copy.ore : BARS.has(i) && R.RECIPES[i] ? M.copy.bar : 0;
export const copies = s => Object.keys(s.inv).filter(i => s.inv[i] > 0 && copyMost(i)).map(i => ({ id: i, n: Math.min(s.inv[i], copyMost(i)) }));
// ---------- Dark: every creature this world has beaten, one for each thing they drop.
export const prey = s => { const seen = new Set(); return R.PAGES.creatures.list.filter(k => { const F = R.FOES[k]; if (!s.met?.[k] || !F || F.boss || F.elite || F.deep || F.still || !F.drop || seen.has(F.drop[0])) return false; seen.add(F.drop[0]); return true; }).map(k => ({ id: k, name: R.FOES[k].name, item: R.FOES[k].drop[0] })); };
export function stepHunt(s, ev) { const h = s.magic?.hunt, p = h && s.players[h.by]; if (!h || h.at > s.time || !p || p.ride) return; delete s.magic.hunt; const item = R.FOES[h.kind].drop[0]; ev.push({ e: 'hunted', item, n: h.n, x: p.x, y: p.y, pid: h.by }); S.as(s, h.by, () => gain(s, p, h.by, item, h.n, ev)); }

// ---------- Moon: s.magic.ahead = how many seconds of the sleep are still to come. A little of it each moment.
export function stepSleep(s, ev) { const m = s.magic, left = m?.ahead; if (!(left > 0)) return; m.ahead = left - S.leapAhead(s, left, M.slumber.secs - left, M.slumber.ms); if (m.ahead <= 0) { delete m.ahead; ev.push({ e: 'slumbered' }); } }

// ---------- Wind: real flight. Anywhere the beacon or a light tower lights, over everything, but not in a mine and not near a boss that is awake.
const roused = (s, p) => s.foes.some(f => { if (!R.FOES[f.kind].boss || f.st === 'sleep') return false; const I = R.ISLANDS[f.isle]; return Math.hypot(I.cx - p.x, I.cy - p.y) < Math.max(I.rx, I.ry) + M.soar.clear; });
export const flying = (s, p) => p?.soar > s.time && !S.floorOf(p) && !roused(s, p);
// The end of a flight. Over open sky, or on top of something, Wick glides to the nearest free ground that is joined to Home.
export function alight(s, p, pid, ev) {
  if (!p.soar || flying(s, p)) return false; const over = p.soar <= s.time, [x, y] = cell(p); if (over) { p.soar = 0; ev.push({ e: 'soarend', x: p.x, y: p.y, pid }); } if (S.floorOf(p)) return false;
  if (p.raft > s.time || S.tileAt(s, x, y) && !Object.values(s.machines).some(m => m.x === x && m.y === y && !R.MACHINES[m.kind].flat) && !(s.nodes[key(x, y)]?.k && s.nodes[key(x, y)].t <= 0)) return false;
  let b = null, bd = 1e9; for (const k of S.reachSet(s)) { const a = k % W, c = k / W | 0, d = Math.hypot(a + .5 - p.x, c + .5 - p.y); if (d < bd && !R.ISLANDS[S.isleAt(a, c)]?.floor && Mg.free(s, a, c) && (over || !roused(s, { x: a + .5, y: c + .5 }))) { bd = d; b = [a + .5, c + .5]; } } b ||= [R.SPAWN.x, R.SPAWN.y];
  if (!over) ev.push({ e: 'no', pid, why: 'No flying near a boss that is awake' }); p.mine = p.foe = p.line = null; p.ice = 0; p.ride = { x0: p.x, y0: p.y, x1: b[0], y1: b[1], t: 0, d: Math.min(4, .6 + bd * .05), kind: 'leap' }; return true;
}

// ---------- casting, in the same shape as CAST in magic.js
export const cast = {
  forge(s, p, pid, a, ev) { const l = Object.values(s.machines).filter(m => (m.kind === 'furnace' || m.kind === 'pot') && m.queue > 0); if (!l.length) return 'Nothing is in your furnaces or foundries'; let n = 0, bars = 0; for (const m of l) for (const [i, c] of Object.entries(S.finish(s, m, M.forge.most - n))) { n += c; if (R.METALS[i] || i === 'steel') bars += c; } for (const m of l) ev.push({ e: 'forged', x: m.x + .5, y: m.y + .5 }); ev.push({ e: 'allforged', n, pid }); if (bars) Mg.tally(s, 'smelt', ev, bars); },
  haul(s, p, pid, a, ev) { const w = watersFor(s).find(o => o.id === a.to); if (!w) return 'You have not been to that water'; for (const id of biting(s, w.id)) { (s.fish ||= {})[id] = Math.max(s.fish[id] | 0, R.FISHES[id].size); Gulp.caught(s, id, ev, pid); } ev.push({ e: 'bighaul', x: p.x, y: p.y, pid }); for (const [i, n] of w.gives) { if (i !== 'fish') Fb.fished(s, i); gain(s, p, pid, i, n, ev); } Mg.tally(s, 'fish', ev, w.gives[0][1]); },
  soar(s, p) { const no = Mg.shut(s, p) || (roused(s, p) ? 'Not near a boss that is awake' : null); if (no) return no; p.soar = s.time + M.soar.secs; p.mine = p.foe = p.line = null; },
  slumber(s, p, pid, a, ev) { const no = Mg.shut(s, p); if (no) return no; if (s.magic.ahead) return 'You are asleep already'; if (s.foes.some(f => R.FOES[f.kind].boss && f.st !== 'sleep')) return 'Not while a boss is awake'; s.magic.ahead = M.slumber.secs; },
  copy(s, p, pid, a, ev) { const o = copies(s).find(o => o.id === a.to); if (!o) return 'That can\u2019t be copied'; gain(s, p, pid, o.id, o.n, ev); },
  hunt(s, p, pid, a) { if (s.magic.hunt) return 'Your shadow is still out'; const o = prey(s).find(o => o.id === a.to); if (!o) return 'You have not beaten that yet'; s.magic.hunt = { by: pid, kind: o.id, n: M.hunt.n, at: s.time + M.hunt.secs }; },
  zenith(s) { const l = Object.keys(s.magic.cap || {}).filter(el => el !== 'sun' && s.magic.cap[el] > s.time); if (!l.length) return 'Nothing is resting'; for (const el of l) delete s.magic.cap[el]; },
};
export const ASKS = { haul: watersFor, copy: copies, hunt: prey }; // the ones that ask something first
export function restore(s, q) { if (q?.ahead > 0 && Mg.knows(s, 'slumber')) s.magic.ahead = Math.min(Math.floor(+q.ahead) || 1, M.slumber.secs); const h = q?.hunt; if (h && Mg.knows(s, 'hunt') && /^[a-z][a-z0-9_]{0,15}$/.test(h.by) && typeof h.kind === 'string' && Object.hasOwn(R.FOES, h.kind) && R.PAGES.creatures.list.includes(h.kind) && R.FOES[h.kind].drop && !R.FOES[h.kind].boss && !R.FOES[h.kind].elite && Number.isFinite(+h.at)) s.magic.hunt = { by: h.by, kind: h.kind, n: M.hunt.n, at: Math.min(+h.at, s.time + M.hunt.secs) }; }
