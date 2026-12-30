// Music and sound effects for Cloudwick. The audio is computed by the Python scripts in
// cloudwick-audio/source; nothing here comes from samples or a music generator.
// Songs: each file has a little of its own end before the start, and of its start after the
// end, so looping between LEAD and LEAD + secs joins exactly whatever padding a decoder adds.
export const vol = { sound: true, music: true, stage: 0, repeat: false }; // repeat: stay on one song
export const SONGS = [
  { id: 'lantern-light', name: 'Lantern Light', secs: 102.4, key: 0 },
  { id: 'above-the-clouds', name: 'Above the Clouds', secs: 110, key: -3 },
  { id: 'ember-hours', name: 'Ember Hours', secs: 92, key: -2 },
  { id: 'glass-dunes', name: 'Glass Dunes', secs: 98, key: 2 },
  { id: 'tide-pools', name: 'Tide Pools', secs: 96, key: 3 },
  { id: 'moonmoss', name: 'Moonmoss', secs: 90, key: -1 },
];
const LEAD = .15, TIMES = 2, REST = 5, MUSIC = .55, SOUND = .8;
const file = n => fetch(new URL(`../audio/${n}.mp3`, import.meta.url)).then(r => { if (!r.ok) throw new Error(n + ' ' + r.status); return r.arrayBuffer(); });
let ac, music, sound, sprite, zero = 0, cur = null, idx = 0, loading = false, restUntil = 0, retryAt = 0;
const first = file('sfx').catch(() => null);

export function wake() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ac = new C(); } catch { return; }
    const out = ac.createDynamicsCompressor(); out.threshold.value = -8; out.ratio.value = 6; out.knee.value = 8; out.attack.value = .004; out.release.value = .18; out.connect(ac.destination);
    music = ac.createGain(); music.gain.value = MUSIC; music.connect(out); sound = ac.createGain(); sound.gain.value = SOUND; sound.connect(out);
    loadSprite(first); setInterval(tick, 250);
  }
  if (ac.state !== 'running') ac.resume?.().catch(() => {});
}
export function hush(on) { if (ac) on ? ac.suspend?.().catch(() => {}) : ac.resume?.().catch(() => {}); }

async function loadSprite(p) {
  try {
    const raw = await p || await file('sfx'), b = await ac.decodeAudioData(raw), d = b.getChannelData(0);
    // The file opens with one click. Finding it gives the true zero on every browser.
    let i = 0; const n = b.sampleRate * .5; while (i < n && Math.abs(d[i]) < .3) i++; zero = i < n ? i / b.sampleRate : .1; sprite = b;
  } catch { setTimeout(() => loadSprite(file('sfx')), 8000); }
}
/** True once the effects are loaded. Until then play() is silent. */
export function ready() { return !!sprite && ac.state === 'running'; }
const last = {}, took = {};
export function play(name, level = 1) {
  const m = MAP[name]; if (!m || !sprite || !vol.sound || ac.state !== 'running') return;
  const t = ac.currentTime; if (t - (last[name] ?? -1) < .045) return; last[name] = t;
  let k = Math.floor(Math.random() * m.at.length); if (m.at.length > 1 && k === took[name]) k = (k + 1) % m.at.length; took[name] = k;
  const [at, len] = m.at[k], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = sprite;
  s.playbackRate.value = m.key ? 2 ** ((cur?.song.key ?? 0) / 12) : .96 + Math.random() * .08; g.gain.value = level; s.connect(g).connect(sound); s.start(t, zero + at, len + .02);
  if (BIG[name]) { const v = music.gain; v.cancelScheduledValues(t); v.setTargetAtTime(MUSIC * .45, t, .08); v.setTargetAtTime(MUSIC, t + BIG[name], .6); }
}
const BIG = { repair: 2.4, level: 1.2, found: 1.5 };

/** Jump to a song by number. Without a call, each plays twice through, rests a moment, and hands over to the next. */
export function song(i) { idx = (i + SONGS.length) % SONGS.length; restUntil = 0; if (cur) stop(.6); }
/** The song you can hear now, as { id, name, secs }, or null while loading, resting between songs, or off. */
export function nowPlaying() { return cur?.song ?? null; }
/** The song that is playing, or the one coming up if none is. */
export function upNext() { return cur ? SONGS[(idx + 1) % SONGS.length] : SONGS[idx]; }
/** Seconds into the current song, and a way to jump there. The game does not need these; the listening page does. */
export function position() { return cur ? (ac.currentTime - cur.zero) % cur.song.secs : 0; }
export function seek(at) { if (!cur) return; const { song, src } = cur, b = src.buffer; stop(.08); begin(song, b, at, .06); }
function begin(song, b, at, fade) {
  const src = ac.createBufferSource(), gain = ac.createGain(), n = ac.currentTime + .03; src.buffer = b; src.loop = true; src.loopStart = LEAD; src.loopEnd = LEAD + song.secs;
  gain.gain.setValueAtTime(0, n); gain.gain.linearRampToValueAtTime(1, n + fade); src.connect(gain).connect(music); src.start(n, LEAD + at); cur = { song, src, gain, zero: n - at, until: n - at + song.secs * TIMES - 5 };
}
function stop(fade) { const { src, gain } = cur, t = ac.currentTime; cur = null; gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, fade / 4); src.stop(t + fade * 1.5); src.onended = () => { src.disconnect(); gain.disconnect(); src.buffer = null; }; }
async function tick() {
  if (ac.state !== 'running') return; const t = ac.currentTime;
  if (!vol.music) { if (cur) stop(.5); return; }
  if (cur) { if (!vol.repeat && t > cur.until) { stop(5); restUntil = t + 5 + REST; idx = (idx + 1) % SONGS.length; } return; }
  if (loading || t < restUntil || t < retryAt) return; loading = true; const want = idx, song = SONGS[want];
  try {
    const b = await ac.decodeAudioData(await file(song.id)); // only one song is held in memory at a time
    if (want === idx && vol.music) {
      begin(song, b, 0, 1.2);
    }
  } catch { retryAt = ac.currentTime + 8; } finally { loading = false; }
}
/** Where each sound sits in sfx.mp3: [start, length] in seconds for every take. key: 1 follows the song's key. */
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
  smelt: {at: [[16.1219, 0.75], [16.9319, 0.75]], key: 1},
  tool: {at: [[17.7418, 1.8025]], key: 1},
  mend: {at: [[19.6044, 1.9062], [21.5705, 1.9062]], key: 1},
  worn: {at: [[23.5367, 0.243]]},
  till: {at: [[23.8398, 0.1509], [24.0507, 0.1509], [24.2616, 0.1502]]},
  plant: {at: [[24.4718, 0.1555], [24.6873, 0.1549]]},
  water: {at: [[24.9022, 0.5738], [25.536, 0.5765]]},
  harvest: {at: [[26.1726, 1.4453], [27.6779, 1.366], [29.1039, 1.4538]], key: 1},
  eat: {at: [[30.6177, 0.3182], [30.9959, 0.3246]]},
  cast: {at: [[31.3806, 0.4681], [31.9087, 0.4698]]},
  plop: {at: [[32.4386, 0.1257], [32.6243, 0.1262]]},
  bite: {at: [[32.8105, 1.6477]], key: 1},
  reel: {at: [[34.5182, 0.3616], [34.9398, 0.3616]]},
  catch: {at: [[35.3615, 1.7668]], key: 1},
  miss: {at: [[37.1882, 0.3641]]},
  swing: {at: [[37.6123, 0.1604], [37.8327, 0.1612], [38.0539, 0.1612]]},
  hit: {at: [[38.2751, 0.1271], [38.4622, 0.127], [38.6493, 0.1271]]},
  block: {at: [[38.8363, 0.3615], [39.2578, 0.3591]]},
  warn: {at: [[39.6768, 0.3337]]},
  spit: {at: [[40.0705, 0.1286], [40.2591, 0.1273]]},
  hurt: {at: [[40.4464, 0.2365], [40.7429, 0.2369]]},
  defeat: {at: [[41.0398, 1.5024], [42.6022, 1.5286]]},
  faint: {at: [[44.1908, 2.332]], key: 1},
  lamp: {at: [[46.5828, 2.3548]], key: 1},
  dash: {at: [[48.9976, 0.2276], [49.2852, 0.2295]]},
  xp: {at: [[49.5746, 0.25], [49.8846, 0.25]], key: 1},
  level: {at: [[50.1946, 2.4727]], key: 1},
  found: {at: [[52.7273, 3.1844]], key: 1},
  gift: {at: [[55.9717, 1.8361]], key: 1},
  repair: {at: [[57.8679, 4.7388]], key: 1},
  rope: {at: [[62.6667, 0.7731]]},
  ferry: {at: [[63.4998, 2.3917]], key: 1},
  gate: {at: [[65.9515, 2.9447]], key: 1},
  spark: {at: [[68.9561, 1.6652]], key: 1},
  dock: {at: [[70.6813, 0.3709]]},
  tap: {at: [[71.1122, 0.0423], [71.2145, 0.0432]]},
  no: {at: [[71.3177, 0.6575]]}
};
