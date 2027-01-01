// The rules of Gulp's fish requests. s.gulp = { day, id, pay: [[item, n]...], got, done, last: [ids], swap: the day another was asked for }.
// There is one request for the whole world, and anyone can catch it. It waits until it is caught and shown; the next one comes the morning after.
import * as R from './rules.js'; import * as S from './sim.js'; import { GULP, PAY, ANY } from './requests.js';
export { GULP } from './requests.js';
export const at = () => [R.ISLANDS[GULP.isle].cx + GULP.off[0], R.ISLANDS[GULP.isle].cy + GULP.off[1]]; // it floats on the pond, so it is never in the way
export const day = s => (s.nights | 0) - (S.hour(s) >= R.DAY.dusk ? 1 : 0); // nights are counted at dusk, so this goes up by one each morning, also after a sleep
export const by = p => { const [x, y] = at(); return Math.hypot(p.x - x, p.y - y) <= GULP.near; };
// Fish anyone here can reach with a rod: never a prize, never one that needs a pool of your own.
export const can = (s, id) => { const F = R.FISHES[id]; if (!F || F.kind > 2 || F.pond || !R.ISLANDS[F.region] && F.region !== 'home') return false; return F.lake ? !!R.LAKES[F.region] && !!s.found[R.LAKES[F.region].isle || F.region] : F.region === 'home' || !!s.found[F.region]; };
export function wish(s, rand, no) {
  const q = s.gulp, past = q?.last || [], all = Object.keys(R.FISHES).filter(id => can(s, id) && id !== no), easy = q?.done ? all : all.filter(id => R.FISHES[id].region === 'home' && R.FISHES[id].kind < 2); // the first one is close by
  const fresh = easy.filter(id => !past.includes(id)), l = fresh.length ? fresh : easy, pot = l.map(id => s.fish?.[id] ? 1 : 2); let v = rand(s) * pot.reduce((a, b) => a + b, 0), i = 0; while (i < l.length - 1 && (v -= pot[i]) >= 0) i++;
  const held = o => s.had?.[o[0]] || s.inv[o[0]] > 0, one = o => o[Math.floor(rand(s) * o.length)], big = ((q?.done | 0) + 1) % GULP.every ? 1 : GULP.times, a = one((PAY[R.FISHES[l[i]].region] || []).filter(o => held(o) || PAY.home.includes(o))), b = one(ANY.filter(o => held(o) && o[0] !== a?.[0]));
  const pay = [a, b].filter(Boolean); if (pay.length < 2 && !pay.some(o => o[0] === 'bread')) pay.push(['bread', 3]);
  s.gulp = { ...q, day: day(s), id: l[i], pay: pay.map(([k, n]) => [k, n * big]), got: false, done: q?.done | 0, last: [...past, l[i]].slice(-GULP.last) };
}
export function step(s, ev, rand) { const q = s.gulp; if (!q || q.id || day(s) <= q.day) return; wish(s, rand); ev.push({ e: 'gulp', what: 'wish', id: s.gulp.id }); }
export function caught(s, id, ev, pid) { const q = s.gulp; if (q?.id !== id || q.got) return; q.got = true; ev.push({ e: 'gulp', what: 'got', id, by: pid }); }
export function act(s, p, pid, a, ev, { no, give, rand, teach }) {
  if (!s.found[GULP.isle]) return; if (!by(p)) return no('Walk closer first'); const q = s.gulp, [x, y] = at();
  if (!q) { wish(s, rand); ev.push({ e: 'gulp', what: 'met', id: s.gulp.id, x, y, pid }); return; }
  if (a.do === 'swap' && q.id && !q.got && q.swap !== day(s)) { wish(s, rand, q.id); s.gulp.swap = day(s); ev.push({ e: 'gulp', what: 'swap', id: s.gulp.id, pid }); return; }
  if (a.do !== 'give' || !q.id || !q.got) return; const id = q.id; for (const [i, n] of q.pay) if (give(i, n)) ev.push({ e: 'gain', item: i, n, x: p.x, y: p.y - .6, pid });
  teach(base(s, p) / R.SKILLS.fishing.pace); q.done++; q.id = null; q.pay = []; q.got = false; q.day = day(s); ev.push({ e: 'gulp', what: 'fed', id, n: q.done, x, y, pid });
}
// Fishing XP this player gets for the next fish shown. Whole numbers, with the Angler's extra already in.
const base = (s, p) => { const l = S.levelOf(p, 'fishing'); return l >= R.LEVELS.length ? 0 : Math.round(Math.max(GULP.catches * R.FISH.xp * R.SKILLS.fishing.pace, GULP.share * (R.LEVELS[l] - (R.LEVELS[l - 1] || 0))) * (((s.gulp?.done | 0) + 1) % GULP.every ? 1 : GULP.times) / 4) * 4; };
export const xp = (s, p) => base(s, p) * (p.main === 'fishing' ? R.MAIN.learn : 1);
export const scarf = s => (s.gulp?.done | 0) >= GULP.wear;
export function restore(s, o, num) {
  const q = o.gulp; if (!q || typeof q !== 'object') return; const now = day(s), fish = id => typeof id === 'string' && Object.hasOwn(R.FISHES, id), id = fish(q.id) && can(s, q.id) ? q.id : null, g = s.gulp = { day: Math.min(now, Math.floor(num(q.day, -1, 1e6))), id, pay: [], got: !!id && q.got === true, done: Math.floor(num(q.done, 0, 1e5)), last: Array.isArray(q.last) ? q.last.filter(fish).slice(-GULP.last) : [] };
  if (!id && q.id) g.day = now - 1; if (Number.isFinite(q.swap)) g.swap = Math.floor(q.swap);
  const most = Object.fromEntries([...Object.values(PAY).flat(), ...ANY].map(([i, n]) => [i, n * GULP.times])); if (id && Array.isArray(q.pay)) for (const o of q.pay.slice(0, 2)) if (Array.isArray(o) && Object.hasOwn(most, o[0])) g.pay.push([o[0], Math.max(1, Math.min(most[o[0]], Math.floor(num(o[1]))))]); if (id && !g.pay.length) g.pay = [['bread', 3]];
}
// ---------- in words
const the = n => n.replace(/^The /, 'the ');
export const where = id => { const F = R.FISHES[id], I = R.ISLANDS[F.region]; return F.lake ? `${the(R.LAKES[F.region].name)}${F.region === 'home' || /marsh|quarry/i.test(R.LAKES[F.region].name) ? '' : ', ' + the(I.name)}` : F.region === 'home' ? 'the clouds around Home' : `the clouds around ${the(I.name)}`; };
export const dark = id => R.FISHES[id].kind === 2;
export const task = s => { const q = s.gulp; return !q ? 'Say hello on the Meadow, at the edge of the pond.' : !q.id ? 'Nothing more today. Come back in the morning.' : q.got ? `You caught the ${R.FISHES[q.id].name}. Show it to Gulp on the Meadow.` : `Now: a ${R.FISHES[q.id].name}, from ${where(q.id)}${dark(q.id) ? ', after dark' : ''}.`; };
