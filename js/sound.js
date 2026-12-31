// Music and sound effects for Skywick. The audio is computed by the Python scripts in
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
let ac, music, sound, cur = null, idx = 0, loading = false, restUntil = 0, retryAt = 0;
const SHEETS = ['sfx', 'spells'], sheets = []; // effects, then spells once the effects are in
const first = file('sfx').catch(() => null);

export function wake() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { ac = new C(); } catch { return; }
    const out = ac.createDynamicsCompressor(); out.threshold.value = -8; out.ratio.value = 6; out.knee.value = 8; out.attack.value = .004; out.release.value = .18; out.connect(ac.destination);
    music = ac.createGain(); music.gain.value = MUSIC; music.connect(out); sound = ac.createGain(); sound.gain.value = SOUND; sound.connect(out);
    loadSheet(0, first); setInterval(tick, 250);
  }
  if (ac.state !== 'running') ac.resume?.().catch(() => {});
}
export function hush(on) { if (ac) on ? ac.suspend?.().catch(() => {}) : ac.resume?.().catch(() => {}); }

async function loadSheet(k, p) {
  try {
    const raw = await p || await file(SHEETS[k]), b = await ac.decodeAudioData(raw), d = b.getChannelData(0);
    // Each sheet opens with one click. Finding it gives the true zero on every browser.
    let i = 0; const n = b.sampleRate * .5; while (i < n && Math.abs(d[i]) < .3) i++; sheets[k] = { b, zero: i < n ? i / b.sampleRate : .1 };
    if (k + 1 < SHEETS.length) loadSheet(k + 1);
  } catch { setTimeout(() => loadSheet(k), 8000); }
}
/** True once an effect can be heard. Until then play() is silent. */
export function ready(name = 'tap') { return !!sheets[MAP[name]?.f || 0] && ac.state === 'running'; }
const ALSO = { flare: 'sp_blast', pop: 'plop' }; // names the game used before these sounds existed
const last = {}, took = {};
export function play(name, level = 1) {
  const m = MAP[ALSO[name] || name], sh = m && sheets[m.f || 0]; if (!sh || !vol.sound || ac.state !== 'running') return;
  const t = ac.currentTime; if (t - (last[name] ?? -1) < .045) return; last[name] = t;
  let k = Math.floor(Math.random() * m.at.length); if (m.at.length > 1 && k === took[name]) k = (k + 1) % m.at.length; took[name] = k;
  const [at, len] = m.at[k], s = ac.createBufferSource(), g = ac.createGain(); s.buffer = sh.b;
  s.playbackRate.value = m.key ? 2 ** ((cur?.song.key ?? 0) / 12) : .96 + Math.random() * .08; g.gain.value = level; s.connect(g).connect(sound); s.start(t, sh.zero + at, len + .02);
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
/** Where each sound sits: [start, length] in seconds for every take. key: 1 follows the song's key. f: 1 is in spells.mp3, the rest in sfx.mp3. */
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
  no: {at: [[71.3177, 0.6575]]},
  sp_trail: {at: [[0.15, 0.5688]], f: 1},
  sp_ball: {at: [[0.7788, 0.4058], [1.2446, 0.4064]], f: 1},
  sp_blast: {at: [[1.7111, 0.4141], [2.1852, 0.4139]], f: 1},
  sp_smelt: {at: [[2.6591, 1.3977]], key: 1, f: 1},
  sp_hop: {at: [[4.1168, 0.2567], [4.4335, 0.2566]], f: 1},
  sp_ring: {at: [[4.7501, 0.8616]], f: 1},
  sp_rain: {at: [[5.6717, 0.6875]], f: 1},
  sp_camp: {at: [[6.4192, 1.813]], key: 1, f: 1},
  sp_mark: {at: [[8.2922, 1.4863]], key: 1, f: 1},
  sp_bubble: {at: [[9.8385, 0.4336], [10.3321, 0.4165]], f: 1},
  sp_stream: {at: [[10.8086, 2.8066]], key: 1, f: 1},
  sp_raft: {at: [[13.6752, 2.3156]], key: 1, f: 1},
  sp_boulder: {at: [[16.0509, 0.6373], [16.7482, 0.6421]], f: 1},
  sp_regrow: {at: [[17.4503, 1.1804]], key: 1, f: 1},
  sp_bridge: {at: [[18.6907, 0.5454]], f: 1},
  sp_gust: {at: [[19.2961, 0.5], [19.8561, 0.5037]], f: 1},
  sp_reap: {at: [[20.4198, 1.8979]], key: 1, f: 1},
  sp_glide: {at: [[22.3777, 2.5005]], key: 1, f: 1},
  sp_moonfall: {at: [[24.9381, 1.9114]], key: 1, f: 1},
  sp_moonhit: {at: [[26.9095, 2.4657], [29.4352, 2.4877]], key: 1, f: 1},
  sp_pocket: {at: [[31.9829, 2.4352]], key: 1, f: 1},
  sp_step: {at: [[34.4781, 3.3178]], key: 1, f: 1},
  sp_heal: {at: [[37.856, 2.1977]], key: 1, f: 1},
  sp_sprite: {at: [[40.1137, 1.7161]], key: 1, f: 1},
  sp_sting: {at: [[41.8897, 0.0807], [42.0304, 0.0809], [42.1713, 0.0805]], f: 1},
  sp_coat: {at: [[42.3118, 1.7579]], key: 1, f: 1},
  sp_wave: {at: [[44.1298, 1.0603]], f: 1},
  sp_spring: {at: [[45.2501, 2.1694]], key: 1, f: 1},
  sp_whirl: {at: [[47.4795, 0.9888]], f: 1},
  sp_cloud: {at: [[48.5284, 1.0132]], f: 1},
  sp_call: {at: [[49.6015, 1.8087]], key: 1, f: 1},
  sp_quake: {at: [[51.4702, 0.9387]], f: 1},
  sp_skin: {at: [[52.4689, 0.2895]], f: 1},
  sp_skinhit: {at: [[52.8184, 0.1113], [52.9897, 0.1113]], f: 1},
  sp_thorns: {at: [[53.161, 0.4063]], f: 1},
  sp_seam: {at: [[53.6272, 1.4327]], key: 1, f: 1},
  sp_burrow: {at: [[55.1199, 0.4964]], f: 1},
  sp_unburrow: {at: [[55.6763, 0.3966]], f: 1},
  sp_blade: {at: [[56.1329, 0.1861], [56.379, 0.1875]], f: 1},
  sp_haste: {at: [[56.6265, 0.7288]], key: 1, f: 1},
  sp_twister: {at: [[57.4154, 1.2261]], f: 1},
  sp_gather: {at: [[58.7015, 0.6756]], f: 1},
  sp_leap: {at: [[59.4371, 0.6043]], f: 1},
  sp_leapt: {at: [[60.1014, 0.2325], [60.3939, 0.2307]], f: 1},
  sp_arc: {at: [[60.6846, 2.5957]], key: 1, f: 1},
  sp_lull: {at: [[63.3402, 2.5939]], key: 1, f: 1},
  sp_stars: {at: [[65.9942, 2.9173]], key: 1, f: 1},
  sp_starhit: {at: [[68.9715, 0.32], [69.3515, 0.32], [69.7315, 0.32], [70.1115, 0.32]], key: 1, f: 1},
  sp_bench: {at: [[70.4915, 2.6978]], key: 1, f: 1},
  sp_double: {at: [[73.2493, 2.6851]], key: 1, f: 1},
  sp_doublegone: {at: [[75.9944, 1.2528]], key: 1, f: 1}
};
