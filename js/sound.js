// Music and sound effects for Skywick. The audio is computed by the Python scripts in
// cloudwick-audio/source; nothing here comes from samples or a music generator.
// Songs: each file has a little of its own end before the start, and of its start after the
// end, so looping between LEAD and LEAD + secs joins exactly whatever padding a decoder adds.
export const vol = { sound: true, music: true, stage: 0, repeat: false, touch: true }; // repeat: stay on one song. touch: any tap, click or key turns the sound on
// Five for the day and three for the night. The first of each opens it, and the others take turns after that.
export const SONGS = [
  { id: 'calm-cloudbreak', name: 'Morning Cloudbreak', secs: 4838400 / 44100, key: 0 },
  { id: 'calm-terraces', name: 'Sunlit Terraces', secs: 5292000 / 44100, key: 2 },
  { id: 'calm-workshop', name: 'Windmill Workshop', secs: 4456421 / 44100, key: -5 },
  { id: 'calm-pond', name: 'Sky-Pond Drift', secs: 5292000 / 44100, key: -3 },
  { id: 'calm-amber', name: 'Amber Horizon', secs: 4980706 / 44100, key: -2 },
  { id: 'calm-starlight', name: 'Starlight Canopy', secs: 5462710 / 44100, key: 3, night: true },
  { id: 'calm-crystals', name: 'Moonlit Crystals', secs: 5644800 / 44100, key: 0, night: true },
  { id: 'calm-threeam', name: '3:00 AM Above the World', secs: 5109517 / 44100, key: -5, night: true },
];
// One song for each boss, by the boss's name in rules.js. It loops for as long as you are in the arena.
export const BOSS = {
  foreman: { id: 'boss-kettle', name: 'Boiling Over', secs: 56, key: -5 },
  swallower: { id: 'boss-sparks', name: 'Flying Sparks', secs: 52, key: 0 },
  tidecap: { id: 'boss-undertow', name: 'Undertow', secs: 64, key: 5 },
  snuffer: { id: 'boss-low', name: 'Low Flame', secs: 60, key: 0 },
  // Hushfang's follows the hunt, by what it is doing (st). parts: where the stalking, the snow and the pounce sit in the song, moved a hair so that each repeats without a click. hush: almost nothing while it stares.
  hushfang: { id: 'boss-paws', name: 'Held Breath', secs: 72, key: 4, bar: 1.8, parts: [[-.015, 28.8], [43.1971, 14.4], [57.5965, 14.4]], at: { prowl: 1, pounce: 2, open: 2, rise: 2 }, hush: ['stare', 'hold'] },
  longdark: { id: 'boss-dark', name: 'Almost Out', secs: 72, key: -2 },
  topplestone: { id: 'boss-stones', name: 'Five Stones', secs: 64, key: -3 },
  greenkeeper: { id: 'boss-roots', name: 'Old Roots', secs: 60, key: -3 },
  keelback: { id: 'boss-broadside', name: 'Broadside', secs: 60, key: 0 },
  stormcrown: { id: 'boss-thunder', name: 'Thunderhead', secs: 60, key: 2 },
  twinswan: { id: 'boss-glass', name: 'Broken Waltz', secs: 64, key: 2 },
  // The last song comes in pieces that follow the fight. cuts: how long each piece is. All share one beat and the same chords, so any can follow any.
  darksun: { id: 'boss-sun-fight', name: 'Every Last Wick', key: 0, rate: 32000, cuts: [16, 32, 32, 32], then: { id: 'boss-sun-lights', name: 'Every Last Wick', key: 0, rate: 32000, cuts: [16, 16, 16, 16, 16, 16, 16, 32] } },
};
const length = (song, c) => song.cuts ? song.cuts[c] : song.parts?.[c]?.[1] ?? song.secs, offset = (song, c) => song.parts ? song.parts[c]?.[0] ?? 0 : (song.cuts || []).slice(0, c).reduce((a, b) => a + b + .6, 0); // each piece has .3 s spare at both ends
const LEAD = .15, TIMES = 1, REST = 5, MUSIC = .55, SOUND = .8;
const SHEETS = ['sfx', 'spells', 'bosses'], STAMP = ['02459f4e', '6c17da00', 'c57d9bac'], sheets = []; // effects, then spells, then the bosses' warnings
// A sheet's STAMP changes whenever it does, so a browser never pairs an old sheet with new positions.
// A slow download is left alone for as long as bytes keep coming. If none come for HEDGE seconds a second try starts beside it,
// and whichever finishes first is used. One that has been silent for IDLE seconds is dropped, so nothing waits for ever.
const HEDGE = 10, IDLE = 60;
function get(u) {
  return new Promise((yes, no) => {
    const tries = []; let over = false;
    const end = (f, v) => { over = true; for (const t of tries) { clearInterval(t.clock); t.stop.abort(); } f(v); };
    const start = async () => {
      const t = { stop: new AbortController(), at: Date.now(), dead: false }; tries.push(t);
      t.clock = setInterval(() => { const quiet = (Date.now() - t.at) / 1000; if (quiet > HEDGE && tries.at(-1) === t && tries.length < 3) start(); if (quiet > IDLE) t.stop.abort(); }, 1000);
      try {
        const r = await fetch(u, { signal: t.stop.signal, cache: tries.length > 1 ? 'reload' : 'default' }); if (!r.ok) throw new Error(u + ' ' + r.status); t.at = Date.now();
        const parts = [], from = r.body.getReader(); for (;;) { const { done, value } = await from.read(); if (done) break; parts.push(value); t.at = Date.now(); }
        const b = await new Blob(parts).arrayBuffer(); if (!over) { clearInterval(t.clock); t.dead = true; end(yes, b); }
      } catch (e) { clearInterval(t.clock); t.dead = true; if (!over && tries.every(q => q.dead)) end(no, e); }
    };
    start();
  });
}
// Unpacking uses an offline engine: it needs no tap first, and it is not lost when the real one is replaced.
const decode = (raw, rate) => new Promise((yes, no) => { setTimeout(no, 30000, new Error('decode took too long')); const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; new C(2, 128, rate || ac?.sampleRate || 48000).decodeAudioData(raw, yes, no)?.then?.(yes, no); });
const file = n => { const u = new URL(`../audio/${n}.mp3`, import.meta.url).href; return SHEETS.includes(n) ? get(u + '?s=' + STAMP[SHEETS.indexOf(n)]).catch(() => get(u)) : get(u); };
let ac, music, sound, cur = null, idx = 0, ahead = 1, loading = null, fetching = false, restUntil = 0, retryAt = 0, fetchAt = 0;
const held = new Map(); // songs already downloaded, still compressed, about 1.4 MB each
let warm = null; // the song being unpacked, or unpacked and waiting for the first tap
const unpacked = song => { if (warm?.id !== song.id) warm = { id: song.id, p: bytes(song).then(b => decode(b, song.rate)) }; return warm.p; };

function engine() {
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; try { ac = new C(); } catch { return false; }
  const out = ac.createDynamicsCompressor(); out.threshold.value = -8; out.ratio.value = 6; out.knee.value = 8; out.attack.value = .004; out.release.value = .18; out.connect(ac.destination);
  music = ac.createGain(); music.gain.value = MUSIC; music.connect(out); sound = ac.createGain(); sound.gain.value = SOUND; sound.connect(out);
  asked = still = 0; seen = -1; const me = ac; me.onstatechange = () => { if (me === ac && me.state === 'running') asked = 0; }; return true;
}
const resume = () => { try { ac.resume?.()?.catch?.(() => {}); } catch {} };
export function wake() { if (!ac) { if (!engine()) return; setInterval(tick, 250); } if (ac.state !== 'running') resume(); }
export function hush(on) { hushed = on; if (!ac) return; if (on) { try { ac.suspend?.()?.catch?.(() => {}); } catch {} } else if (ac.state !== 'running') { asked ||= Date.now(); resume(); } }

// iPhones and iPads only let sound start as a finger lifts, and a call, another app or a locked screen can leave the engine
// 'interrupted', deaf to resume(), or saying it runs while its clock stands still. So every press wakes it, and a press that finds
// it stuck puts a fresh engine in its place, with the song going on from where it was.
let asked = 0, still = 0, seen = -1, hushed = false; // asked: when a resume that should have worked was first tried. still: checks in a row without the clock moving
function press(e) {
  if (!vol.touch) return; const lifts = e.type !== 'pointerdown' || e.pointerType === 'mouse'; hushed = false;
  if (lifts && ac && (ac.state === 'running' ? still > 5 : ac.state === 'interrupted' || ac.state === 'closed' || (asked && Date.now() - asked > 800))) renew();
  wake(); if (lifts && ac && ac.state !== 'running') asked ||= Date.now();
}
function renew() {
  const old = ac, t = old.currentTime, was = cur, at = cur && position(); if (!engine()) { ac = old; return; }
  for (const k in last) delete last[k]; restUntil -= t; retryAt -= t; fetchAt -= t; doneAt -= t; cur = null;
  if (was) { begin(was.song, was.src.buffer, at, .3); cur.until = was.until - t; } try { old.close()?.catch?.(() => {}); } catch {}
}
for (const n of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) globalThis.addEventListener?.(n, press, { capture: true, passive: true });
const shown = () => { if (hushed && !document.hidden) hush(false); }; globalThis.document?.addEventListener('visibilitychange', shown); globalThis.addEventListener?.('pageshow', shown);

async function loadSheet(k, p) {
  try {
    const raw = await p || await file(SHEETS[k]), b = await decode(raw), d = b.getChannelData(0);
    // Each sheet opens with one click. Finding it gives the true zero on every browser.
    let i = 0; const n = b.sampleRate * .5; while (i < n && Math.abs(d[i]) < .3) i++; sheets[k] = { b, zero: i < n ? i / b.sampleRate : .1 };
    if (k + 1 < SHEETS.length) loadSheet(k + 1);
  } catch { setTimeout(() => loadSheet(k), 8000); }
}
/** True once an effect can be heard. Until then play() is silent. */
export function ready(name = 'tap') { return !!sheets[MAP[name]?.f || 0] && ac?.state === 'running'; }
/** The warning for a boss's attack, such as 'foreman_slam': its own sound, or the plain one while that is not here. */
export const attack = as => MAP['m_' + as] && sheets[2] ? 'm_' + as : 'warn';
const ALSO = { flare: 'sp_blast', pop: 'plop' }; // names the game used before these sounds existed
const last = {}, took = {};
export function play(name, level = 1) {
  const m = MAP[ALSO[name] || name], sh = m && sheets[m.f || 0]; if (!sh || !vol.sound || ac?.state !== 'running') return;
  const t = ac.currentTime; if (t - (last[name] ?? -1) < .045) return; last[name] = t;
  let k = Math.floor(Math.random() * m.at.length); if (m.at.length > 1 && k === took[name]) k = (k + 1) % m.at.length; took[name] = k;
  const [at, len] = m.at[k], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = sh.b;
  s.playbackRate.value = m.key ? 2 ** ((cur?.song.key ?? 0) / 12) : .96 + Math.random() * .08; g.gain.value = level; s.connect(g).connect(sound); s.start(t, sh.zero + at, len + .02);
  if (BIG[name]) { const v = music.gain; v.cancelScheduledValues(t); v.setTargetAtTime(MUSIC * .45, t, .08); v.setTargetAtTime(MUSIC, t + BIG[name], .6); }
}
/** A machine finished something, this many tiles away: heard only from nearby. Several at once make one hiss, and in a busy workshop it sinks to a third. */
let doneAt = -9, busy = 0;
export function done(away) {
  const level = Math.min(1, 1 - (away - 2) / 8), t = ac?.currentTime ?? 0; if (!(level > 0) || t - doneAt < 1.5) return;
  busy = Math.max(0, busy - (t - doneAt) / 6) + 1; doneAt = t; play('smelt', level * Math.max(.33, .7 ** (busy - 1)));
}
/** Something reached the bag. From a machine that was just heard finishing, the hiss has already said it. */
export function gained(from) { if (!from || !(ac?.currentTime - doneAt < 2)) play('gain'); }
const BIG = { repair: 2.4, level: 1.2, found: 1.5 };

/** Jump to a song by number. Without a call, each plays through, rests a moment, and hands over to the next. */
export function song(i) { idx = (i + SONGS.length) % SONGS.length; ahead = after(idx); restUntil = retryAt = 0; kept = null; if (cur) stop(.6); }
/** Hold the songs back, and let them go on later from the same place. Effects keep playing. */
export function pause(on) { on = !!on; if (on === paused) return; paused = on; if (on && cur && !duel) { kept = { song: cur.song, at: position(), left: cur.until - ac.currentTime }; stop(1.4); } }
/** In a boss's arena: on holds the songs back, boss says whose song to play there. Without one it stays quiet.
    stage is for a song in pieces: 0 asleep, 1 to 3 the parts of the fight, 4 to 10 gone out with 0 to 6 lights carried home, 11 won.
    For Hushfang it is the boss's st instead; anything but a word plays the whole song. */
export function arena(on, boss = null, stage = 0) {
  let d = (on && BOSS[boss]) || null, c = 0; if (d?.cuts) { const n = d.cuts.length; if (stage >= n) { d = d.then; c = Math.min(stage - n, d.cuts.length - 1); } else c = stage; }
  const word = typeof stage === 'string', was = low; if (d?.parts) c = word ? d.at[stage] ?? 0 : -1; low = !!(word && d?.hush?.includes(stage));
  if (d && !paused && vol.music && !held.has(d.id)) { low = false; if (!coming.has(d.id) && Date.now() > askAt) { askAt = Date.now() + 8000; bytes(d).catch(() => {}); } return; } // not here yet: the songs go on until it is, so a slow download never means a silent fight
  if (on) pause(true);
  if (d !== duel) { if (cur && paused && (duel || d)) stop(on ? 2.5 : 1.6); duel = d; cut = c; place = 0; if (d) retryAt = 0; } else if (c !== cut) { cut = c; if (cur?.song === d) turn(); }
  else if (low !== was && cur && cur.song === d) { const g = cur.gain.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(low ? LOW : 1, t, .05); }
  if (d?.then && ac && cur && c === d.cuts.length - 1 && held.has(d.then.id) && warm?.id !== d.then.id) unpacked(d.then).catch(() => { warm = null; }); // the end can come at any moment now, so have its music ready
  if (!on) pause(false);
}
// Go over to another piece of the same song without losing the beat.
function turn() { 
  const { song, src } = cur, b = src.buffer, p = position(); if (song.parts && !cur.cut) place = p; // the stalking goes on from the bar it had reached
  const leap = song.parts && cut === 2, at = leap ? 0 : song.parts && cut >= 0 ? (cut ? 0 : Math.floor(place / song.bar) * song.bar) + p % song.bar : p % length(song, cut); // a pounce does not wait for the beat
  stop(leap ? .2 : .5); begin(song, b, at, leap ? .02 : .25);
}
/** The boss Wick is most likely to meet next, or null. Its song is downloaded then, once the effects are in, and no other boss's is kept. */
export function near(boss) {
  const d = BOSS[boss] || null; if (d !== close) { close = d; closeAt = 0; for (const b of Object.values(BOSS)) if (b !== d && b !== duel) { held.delete(b.id); held.delete(b.then?.id); } }
  const w = !d || !vol.music || !sheets[1] ? null : !held.has(d.id) ? d : d.then && !held.has(d.then.id) ? d.then : null;
  if (w && !coming.has(w.id) && Date.now() > closeAt) { const at = closeAt = Date.now() + 8000; bytes(w).then(() => { if (closeAt === at) closeAt = 0; }).catch(() => {}); }
}
const LOW = .05; let low = false, place = 0; // low: the song is held down to almost nothing. place: how far the stalking had got
let cut = 0, paused = false, kept = null, duel = null, close = null, closeAt = 0, askAt = 0; // kept: the song that was playing, and where. duel: the boss song wanted now, and cut the piece of it
/** The song you can hear now, as { id, name, secs }, or null while loading, resting between songs, or off. */
export function nowPlaying() { return cur?.song ?? null; }
/** The song that is playing, or the one coming up if none is. */
export function upNext() { return duel || SONGS[cur ? ahead : idx]; }
/** Which file is playing, and which piece of it. For tests. */
export function piece() { return cur && cur.song.id + (cur.song.cuts || cur.song.parts ? ' ' + cur.cut : '') + (low ? ' low' : ''); }
/** Seconds into the current song, and a way to jump there. The game does not need these; the listening page does. */
export function position() { return cur ? (ac.currentTime - cur.zero) % cur.secs : 0; }
export function seek(at) { if (!cur) return; const { song, src } = cur, b = src.buffer; stop(.08); begin(song, b, at, .06); }
function begin(song, b, at, fade) {
  const src = ac.createBufferSource(), gain = ac.createGain(), n = ac.currentTime + .03; src.buffer = b; src.loop = true; const secs = length(song, cut), base = LEAD + offset(song, cut); src.loopStart = base; src.loopEnd = base + secs;
  gain.gain.setValueAtTime(0, n); gain.gain.linearRampToValueAtTime(low && song === duel ? LOW : 1, n + fade); src.connect(gain).connect(music); src.start(n, base + at); cur = { song, src, gain, secs, cut, zero: n - at, until: n - at + secs * TIMES - 5 };
}
function stop(fade) { const { src, gain } = cur, t = ac.currentTime; cur = null; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, fade / 4); src.stop(t + fade * 1.5); src.onended = () => { src.disconnect(); gain.disconnect(); src.buffer = null; }; }
let dark = false; const turns = [0, 0]; // turns: whose turn it is among the day's songs and the night's, kept from one day to the next
const these = () => SONGS.map((_, i) => i).filter(i => !!SONGS[i].night === dark);
function after(i) { const l = these().slice(1), k = l.indexOf(i), n = +dark; if (!l.length) return i; if (k >= 0) turns[n] = k + 1; return l[turns[n] % l.length]; }
/** Whether it is night. The song that is playing gives way to one that fits as soon as that one is here. */
export function night(on) {
  if (!!on === dark) return; dark = !!on; const [first] = these(); if (first === undefined) return; kept = null;
  if (cur && !duel && !paused) { ahead = first; cur.until = Math.min(cur.until, ac.currentTime); } else { idx = first; ahead = after(idx); restUntil = 0; }
}
const coming = new Map(); // downloads on their way, so that nothing is asked for twice
async function bytes(song) {
  const id = song.id; if (held.has(id)) return held.get(id).slice(0);
  if (!coming.has(id)) coming.set(id, file(id).finally(() => coming.delete(id))); const raw = await coming.get(id); held.set(id, raw); return raw.slice(0);
}
// While a song plays, the next one is downloaded. If that fails, the one after it is tried, and so on round.
async function prepare() {
  fetching = true; const want = ahead;
  try { await bytes(SONGS[want]); } catch { if (want === ahead) { ahead = after(ahead); if (ahead === idx) ahead = after(ahead); } fetchAt = ac.currentTime + 5; } finally { fetching = false; }
}
async function tick() {
  if (ac.state !== 'running') { still = 0; return; } const t = ac.currentTime; still = t === seen ? still + 1 : 0; seen = t;
  if (!vol.music) { kept = null; if (cur) stop(.5); return; }
  if (paused) { if (duel && !cur && loading !== duel && t >= retryAt) load(duel, b => begin(duel, b, 0, .5)); return; }
  if (kept) { if (loading !== kept.song && t >= retryAt) load(kept.song, b => { const k = kept; kept = null; begin(k.song, b, k.at, 2.5); cur.until = ac.currentTime + k.left; }); return; }
  if (cur) {
    if (vol.repeat) return; const next = SONGS[ahead];
    if (!held.has(next.id)) { if (!fetching && t > fetchAt) prepare(); if (t > cur.until && !!cur.song.night === dark) cur.until += cur.song.secs; return; } // not here yet: play this one round again
    if (t > cur.until) { stop(5); restUntil = t + 5 + REST; idx = ahead; ahead = after(idx); } return;
  }
  if (loading || t < restUntil || t < retryAt) return; load(SONGS[idx], b => begin(SONGS[idx], b, 0, 1.2));
}
// The song that should be playing or starting now.
const wanted = () => !vol.music ? null : paused ? duel : kept ? kept.song : SONGS[idx];
async function load(song, start) {
  loading = song;
  try { const b = await unpacked(song); warm = null; if (song === wanted() && !cur) start(b); } // only one song is held unpacked at a time
  catch { warm = null; held.delete(song.id); retryAt = ac.currentTime + 3; if (song === kept?.song) kept = null; if (!song.id.startsWith('boss') && song === SONGS[idx]) { idx = after(idx); ahead = after(idx); } } // move on rather than wait in silence
  finally { if (loading === song) loading = null; }
}
// Before the first tap: fetch and unpack the effects, then the first song, so that the tap itself can start the music.
const first = file('sfx').catch(() => null); loadSheet(0, first);
first.then(() => { if (vol.touch && vol.music && !cur && !loading) unpacked(SONGS[idx]).catch(() => { warm = null; }); });
/** Where each sound sits: [start, length] in seconds for every take. key: 1 follows the song's key. f: 1 is in spells.mp3, 2 in bosses.mp3, the rest in sfx.mp3. */
export const MAP = {
  wood: {at: [[0.15, 0.1435], [0.3535, 0.1433], [0.5568, 0.1425]]},
  stone: {at: [[0.7593, 0.091], [0.9102, 0.0848], [1.055, 0.0688]]},
  ore: {at: [[1.1838, 0.2889], [1.5327, 0.2913], [1.8841, 0.2832]]},
  leaf: {at: [[2.2273, 0.1301], [2.4174, 0.1068], [2.5842, 0.1072]]},
  sand: {at: [[2.7514, 0.1596], [2.971, 0.1598], [3.1909, 0.1598]]},
  broke: {at: [[3.4107, 0.1345], [3.6053, 0.1346], [3.7998, 0.1346]]},
  clunk: {at: [[3.9945, 0.2052], [4.2597, 0.2105]]},
  fizz: {at: [[4.5302, 0.3884], [4.9787, 0.3917]]},
  gain: {at: [[5.4304, 0.445], [5.9354, 0.445], [6.4403, 0.445]], key: 1},
  tile: {at: [[6.9453, 0.1272], [7.1325, 0.1273], [7.3198, 0.1272]]},
  chest: {at: [[7.5071, 1.9512]]},
  craft: {at: [[9.5183, 1.5934], [11.1717, 1.6436]]},
  forge: {at: [[12.8753, 1.0183], [13.9536, 0.9583]]},
  machine: {at: [[14.9719, 1.09]], key: 1},
  smelt: {at: [[16.1219, 0.69], [16.8719, 0.6992], [17.6311, 0.627]]},
  tool: {at: [[18.318, 1.8025]], key: 1},
  mend: {at: [[20.1806, 1.9062], [22.1468, 1.9062]], key: 1},
  worn: {at: [[24.113, 0.243]]},
  till: {at: [[24.416, 0.1509], [24.6269, 0.1509], [24.8378, 0.1502]]},
  plant: {at: [[25.048, 0.1555], [25.2635, 0.1549]]},
  water: {at: [[25.4784, 0.5738], [26.1123, 0.5765]]},
  harvest: {at: [[26.7488, 1.4453], [28.2541, 1.366], [29.6801, 1.4538]], key: 1},
  eat: {at: [[31.1939, 0.3182], [31.5722, 0.3246]]},
  cast: {at: [[31.9568, 0.4681], [32.485, 0.4698]]},
  plop: {at: [[33.0148, 0.1257], [33.2005, 0.1262]]},
  bite: {at: [[33.3867, 1.6477]], key: 1},
  reel: {at: [[35.0944, 0.3616], [35.5161, 0.3616]]},
  catch: {at: [[35.9377, 1.7668]], key: 1},
  miss: {at: [[37.7644, 0.3641]]},
  swing: {at: [[38.1886, 0.1604], [38.409, 0.1612], [38.6301, 0.1612]]},
  hit: {at: [[38.8514, 0.1271], [39.0385, 0.127], [39.2255, 0.1271]]},
  block: {at: [[39.4125, 0.3615], [39.834, 0.3591]]},
  warn: {at: [[40.2531, 0.3337]]},
  spit: {at: [[40.6468, 0.1286], [40.8354, 0.1273]]},
  hurt: {at: [[41.0226, 0.2365], [41.3191, 0.2369]]},
  defeat: {at: [[41.6161, 1.5024], [43.1784, 1.5286]]},
  faint: {at: [[44.7671, 2.332]], key: 1},
  lamp: {at: [[47.159, 2.3548]], key: 1},
  dash: {at: [[49.5738, 0.2276], [49.8614, 0.2295]]},
  xp: {at: [[50.1509, 0.25], [50.4609, 0.25]], key: 1},
  level: {at: [[50.7709, 2.4727]], key: 1},
  found: {at: [[53.3036, 3.1844]], key: 1},
  gift: {at: [[56.548, 1.8361]], key: 1},
  repair: {at: [[58.4441, 4.7388]], key: 1},
  rope: {at: [[63.2429, 0.7731]]},
  ferry: {at: [[64.076, 2.3917]], key: 1},
  gate: {at: [[66.5277, 2.9447]], key: 1},
  spark: {at: [[69.5324, 1.6652]], key: 1},
  dock: {at: [[71.2576, 0.3709]]},
  tap: {at: [[71.6884, 0.0423], [71.7907, 0.0432]]},
  no: {at: [[71.8939, 0.6575]]},
  burnout: {at: [[72.6114, 1.1501], [73.8215, 1.1359]]},
  sp_trail: {at: [[0.15, 0.5675]], f: 1},
  sp_ball: {at: [[0.7775, 0.3936], [1.2311, 0.3944]], f: 1},
  sp_blast: {at: [[1.6855, 0.4047], [2.1502, 0.4042]], f: 1},
  sp_smelt: {at: [[2.6144, 1.2143]], key: 1, f: 1},
  sp_hop: {at: [[3.8887, 0.2556], [4.2042, 0.2553]], f: 1},
  sp_ring: {at: [[4.5195, 0.8391]], f: 1},
  sp_rain: {at: [[5.4185, 0.6794]], f: 1},
  sp_camp: {at: [[6.158, 1.6176]], key: 1, f: 1},
  sp_mark: {at: [[7.8356, 1.2424]], key: 1, f: 1},
  sp_bubble: {at: [[9.138, 0.4271], [9.6251, 0.4144]], f: 1},
  sp_stream: {at: [[10.0995, 2.6405]], key: 1, f: 1},
  sp_raft: {at: [[12.8, 1.9018]], key: 1, f: 1},
  sp_boulder: {at: [[14.7618, 0.6346], [15.4563, 0.6341]], f: 1},
  sp_regrow: {at: [[16.1505, 1.0429]], key: 1, f: 1},
  sp_bridge: {at: [[17.2534, 0.5413]], f: 1},
  sp_gust: {at: [[17.8546, 0.4776], [18.3922, 0.4837]], f: 1},
  sp_reap: {at: [[18.9359, 1.5315]], key: 1, f: 1},
  sp_glide: {at: [[20.5273, 2.1455]], key: 1, f: 1},
  sp_moonfall: {at: [[22.7328, 1.634]], key: 1, f: 1},
  sp_moonhit: {at: [[24.4268, 2.1846], [26.6714, 2.2116]], key: 1, f: 1},
  sp_pocket: {at: [[28.9429, 2.2144]], key: 1, f: 1},
  sp_step: {at: [[31.2173, 3.0423]], key: 1, f: 1},
  sp_heal: {at: [[34.3197, 1.5334]], key: 1, f: 1},
  sp_sprite: {at: [[35.9131, 1.4084]], key: 1, f: 1},
  sp_sting: {at: [[37.3814, 0.0758], [37.5172, 0.0768], [37.654, 0.0736]], f: 1},
  sp_coat: {at: [[37.7876, 1.6168]], key: 1, f: 1},
  sp_wave: {at: [[39.4644, 1.0173]], f: 1},
  sp_spring: {at: [[40.5416, 1.9516]], key: 1, f: 1},
  sp_whirl: {at: [[42.5532, 0.9718]], f: 1},
  sp_cloud: {at: [[43.585, 1.0082]], f: 1},
  sp_call: {at: [[44.6532, 1.4127]], key: 1, f: 1},
  sp_quake: {at: [[46.1259, 0.8509]], f: 1},
  sp_skin: {at: [[47.0367, 0.279]], f: 1},
  sp_skinhit: {at: [[47.3757, 0.1018], [47.5375, 0.1028]], f: 1},
  sp_thorns: {at: [[47.7002, 0.4036]], f: 1},
  sp_seam: {at: [[48.1638, 1.2459]], key: 1, f: 1},
  sp_burrow: {at: [[49.4698, 0.4883]], f: 1},
  sp_unburrow: {at: [[50.018, 0.3905]], f: 1},
  sp_blade: {at: [[50.4685, 0.1763], [50.7047, 0.1795]], f: 1},
  sp_haste: {at: [[50.9442, 0.6714]], key: 1, f: 1},
  sp_twister: {at: [[51.6756, 1.1517]], f: 1},
  sp_gather: {at: [[52.8873, 0.6717]], f: 1},
  sp_leap: {at: [[53.6189, 0.5873]], f: 1},
  sp_leapt: {at: [[54.2662, 0.2147], [54.5409, 0.2104]], f: 1},
  sp_arc: {at: [[54.8113, 2.4798]], key: 1, f: 1},
  sp_lull: {at: [[57.3511, 2.2633]], key: 1, f: 1},
  sp_stars: {at: [[59.6745, 2.6765]], key: 1, f: 1},
  sp_starhit: {at: [[62.4109, 0.32], [62.7909, 0.32], [63.1709, 0.32], [63.5509, 0.32]], key: 1, f: 1},
  sp_bench: {at: [[63.9309, 2.4891]], key: 1, f: 1},
  sp_double: {at: [[66.48, 2.2737]], key: 1, f: 1},
  sp_doublegone: {at: [[68.8137, 0.9682]], key: 1, f: 1},
  sp_beam: {at: [[69.8419, 2.0456], [71.9475, 1.646]], key: 1, f: 1},
  sp_halo: {at: [[73.6535, 2.2065]], key: 1, f: 1},
  sp_halohit: {at: [[75.92, 1.9232], [77.9032, 1.6466]], key: 1, f: 1},
  sp_flash: {at: [[79.6098, 1.9062]], key: 1, f: 1},
  sp_pillar: {at: [[81.576, 2.6462]], key: 1, f: 1},
  sp_day: {at: [[84.2822, 2.3088]], key: 1, f: 1},
  sp_lampstep: {at: [[86.651, 2.5585]], key: 1, f: 1},
  sp_sunny: {at: [[89.2696, 2.0728]], key: 1, f: 1},
  sp_bright: {at: [[91.4024, 1.0691]], key: 1, f: 1},
  sp_grasp: {at: [[92.5315, 1.1221]], key: 1, f: 1},
  sp_swallow: {at: [[93.7136, 1.2025]], key: 1, f: 1},
  sp_gulp: {at: [[94.9761, 0.4793], [95.5153, 0.4793]], f: 1},
  sp_sip: {at: [[96.0546, 1.2806]], key: 1, f: 1},
  sp_eclipse: {at: [[97.3952, 2.3207]], key: 1, f: 1},
  sp_eclipseend: {at: [[99.7759, 1.5634]], key: 1, f: 1},
  sp_cloak: {at: [[101.3994, 1.04]], key: 1, f: 1},
  sp_door: {at: [[102.4993, 1.6859]], key: 1, f: 1},
  sp_doorway: {at: [[104.2453, 0.85], [105.1552, 0.9207]], key: 1, f: 1},
  sp_helper: {at: [[106.136, 1.4268]], key: 1, f: 1},
  sp_nightfall: {at: [[107.6228, 2.6562]], key: 1, f: 1},
  sp_loose: {at: [[110.339, 2.5051]], key: 1, f: 1},
  sp_shadowback: {at: [[112.9041, 2.4107]], key: 1, f: 1},
  sp_lampout: {at: [[115.3749, 2.1804]], key: 1, f: 1},
  sp_stirred: {at: [[117.6152, 0.81]], key: 1, f: 1},
  sp_burst: {at: [[118.4852, 2.2187]], key: 1, f: 1},
  sp_harvest: {at: [[120.7639, 2.4461]], key: 1, f: 1},
  sp_noon: {at: [[123.2699, 2.834]], key: 1, f: 1},
  sp_sunwalk: {at: [[126.1639, 2.3979]], key: 1, f: 1},
  sp_dawn: {at: [[128.6219, 2.5419]], key: 1, f: 1},
  sp_golden: {at: [[131.2238, 2.5728]], key: 1, f: 1},
  sp_rise: {at: [[133.8566, 2.8056]], key: 1, f: 1},
  sp_shown: {at: [[136.7222, 1.9284]], key: 1, f: 1},
  sp_portal: {at: [[138.7106, 2.8779]], key: 1, f: 1},
  sp_forge: {at: [[141.6485, 2.7338]], key: 1, f: 1},
  sp_haul: {at: [[144.4423, 3.1628]], key: 1, f: 1},
  sp_soar: {at: [[147.6651, 3.327]], key: 1, f: 1},
  sp_slumber: {at: [[151.052, 3.4091]], key: 1, f: 1},
  sp_copy: {at: [[154.5211, 2.9946]], key: 1, f: 1},
  sp_hunt: {at: [[157.5758, 2.7517]], key: 1, f: 1},
  sp_zenith: {at: [[160.3874, 3.2826]], key: 1, f: 1},
  m_foreman_aim: {at: [[0.15, 0.4545], [0.6645, 0.4508]], f: 2},
  m_foreman_slam: {at: [[1.1754, 0.5384], [1.7737, 0.5322]], f: 2},
  m_foreman_cast: {at: [[2.3659, 0.6794], [3.1053, 0.6372]], f: 2},
  m_foreman_lift: {at: [[3.8025, 0.3963], [4.2588, 0.3963]], f: 2},
  m_swallower_wait: {at: [[4.7151, 0.5921], [5.3672, 0.5928]], f: 2},
  m_swallower_spit: {at: [[6.02, 0.3474], [6.4274, 0.346]], f: 2},
  m_tidecap_claw: {at: [[6.8334, 0.4733], [7.3667, 0.4777]], f: 2},
  m_tidecap_cast: {at: [[7.9044, 0.4698], [8.4341, 0.4061]], f: 2},
  m_topplestone_tip: {at: [[8.9003, 0.5177], [9.478, 0.5194]], f: 2},
  m_topplestone_drop: {at: [[10.0574, 0.8033], [10.9206, 0.8032]], key: 1, f: 2},
  m_topplestone_cups: {at: [[11.7839, 0.9691]], key: 1, f: 2},
  m_topplestone_hum: {at: [[12.8129, 0.8395]], key: 1, f: 2},
  m_hushfang_track: {at: [[13.7125, 0.4463], [14.2188, 0.4457]], f: 2},
  m_hushfang_prowl: {at: [[14.7245, 0.7495], [15.534, 0.7434]], f: 2},
  m_hushfang_stare: {at: [[16.3374, 0.891]], key: 1, f: 2},
  m_hushfang_pounce: {at: [[17.2884, 0.4861], [17.8345, 0.485]], f: 2},
  m_snuffer_breath: {at: [[18.3795, 0.4467], [18.8862, 0.4574]], f: 2},
  m_snuffer_aim: {at: [[19.4036, 0.3759], [19.8394, 0.3756]], f: 2},
  m_snuffer_gulp: {at: [[20.2751, 1.005]], key: 1, f: 2},
  m_last_more: {at: [[21.3401, 1.0408]], key: 1, f: 2},
  m_last_cast: {at: [[22.4409, 0.8462]], f: 2},
  m_last_slam: {at: [[23.347, 0.7633]], f: 2},
  m_halo_cast: {at: [[24.1703, 0.9872]], key: 1, f: 2},
  m_halo_slam: {at: [[25.2175, 0.5786]], key: 1, f: 2},
  m_greenkeeper_slam: {at: [[25.8562, 0.4446], [26.3608, 0.4449]], f: 2},
  m_greenkeeper_cast: {at: [[26.8657, 0.4039], [27.3295, 0.4506]], f: 2},
  m_greenkeeper_grasp: {at: [[27.8402, 0.5387], [28.4389, 0.5398]], f: 2},
  m_keelback_slam: {at: [[29.0387, 0.4279], [29.5266, 0.4267]], f: 2},
  m_keelback_fire: {at: [[30.0133, 0.4131], [30.4865, 0.4132]], f: 2},
  m_keelback_haul: {at: [[30.9597, 0.4506], [31.4703, 0.452]], f: 2},
  m_keelback_roll: {at: [[31.9823, 0.5368], [32.5791, 0.5375]], f: 2},
  m_keelback_side: {at: [[33.1766, 0.5984]], key: 1, f: 2},
  m_stormcrown_call: {at: [[33.835, 0.3365], [34.2315, 0.357]], f: 2},
  m_stormcrown_cast: {at: [[34.6485, 0.4917], [35.2002, 0.4914]], f: 2},
  m_stormcrown_wind: {at: [[35.7516, 0.7521], [36.5637, 0.7514]], f: 2},
  m_stormcrown_sheet: {at: [[37.3751, 0.3809], [37.816, 0.3826]], f: 2},
  m_stormcrown_eye: {at: [[38.2586, 0.5317]], f: 2},
  m_stormcrown_slam: {at: [[38.8503, 0.5872], [39.4975, 0.5928]], f: 2},
  m_twinswan_call: {at: [[40.1502, 0.3798], [40.59, 0.3816]], f: 2},
  m_twinswan_cast: {at: [[41.0317, 0.5562]], key: 1, f: 2},
  m_twinswan_order: {at: [[41.6478, 0.8783]], key: 1, f: 2},
  m_twinswan_flip: {at: [[42.5861, 0.9935]], key: 1, f: 2},
  m_twinswan_wings: {at: [[43.6396, 0.4567], [44.1563, 0.457]], f: 2},
  m_twinswan_row: {at: [[44.6733, 0.5901]], key: 1, f: 2},
  m_darksun_flare: {at: [[45.3233, 0.5535], [45.9368, 0.5572]], f: 2},
  m_darksun_steal: {at: [[46.554, 0.8495]], f: 2},
  m_darksun_blaze: {at: [[47.4635, 0.9793]], f: 2},
  m_darksun_dim: {at: [[48.5029, 0.8013]], f: 2}
};
