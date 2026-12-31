// What color each player's Wick is when two share a world: flame, coat and scarf. The host keeps the first, which is how Wick looks alone.
// A friend gets the first color nobody in that world has, and it is saved with their bag (p.hue).
export const HUES = [
  { name: 'Orange', flame: null, coat: ['#26345c', '#35497c', '#4b67a3', '#7d9bcb'], scarf: ['#b83a3a', '#e85b45', '#ff8d63'], dot: '#ffb347' },
  { name: 'Pink', flame: ['#b0317c', '#ea56a6', '#ff9fd0', '#ffe6f4'], coat: ['#52204a', '#7a3269', '#a8508f', '#dc96c4'], scarf: ['#b8862b', '#e9b949', '#ffe08a'], dot: '#ff9fd0' },
  { name: 'Teal', flame: ['#0f7d78', '#22b8a6', '#74e8cf', '#e2fff5'], coat: ['#174a4c', '#23696a', '#3a918d', '#86cdc2'], scarf: ['#b0502a', '#e8803f', '#ffb473'], dot: '#74e8cf' },
  { name: 'Violet', flame: ['#5b35b8', '#8a5ff0', '#c0a2ff', '#f1eaff'], coat: ['#35245f', '#4f3787', '#7054b0', '#a990dc'], scarf: ['#1f6f7a', '#2fa3a8', '#7fd8cf'], dot: '#c0a2ff' },
  { name: 'Green', flame: ['#3c8a2c', '#69c33f', '#b4ec72', '#f3ffd0'], coat: ['#28472a', '#3b683a', '#5a9153', '#9cc98d'], scarf: ['#8a3a78', '#c45aa8', '#ee9ad4'], dot: '#b4ec72' },
  { name: 'Blue', flame: ['#1f52b4', '#3a86ea', '#86c2ff', '#e8f5ff'], coat: ['#5a3b22', '#825733', '#ad7d4e', '#dcb386'], scarf: ['#1f4f8f', '#3a7ac8', '#8dc0f0'], dot: '#86c2ff' },
  { name: 'Gold', flame: ['#b8860f', '#efc02a', '#ffe574', '#fffbd8'], coat: ['#4a4030', '#6d5f45', '#978562', '#cdbb93'], scarf: ['#2f5f3a', '#4b8f55', '#8fcf8c'], dot: '#ffe574' },
  { name: 'Red', flame: ['#96141f', '#e02b35', '#ff7a70', '#ffe2da'], coat: ['#2e2a38', '#474154', '#6a6279', '#a39bb2'], scarf: ['#9aa3b5', '#cfd6e2', '#ffffff'], dot: '#ff7a70' },
];
export const okHue = n => Number.isInteger(n) && n > 0 && n < HUES.length;
export function hueFor(s) { const n = HUES.map(() => 0); for (const p of [...Object.values(s.players), ...Object.values(s.guests || {})]) if (okHue(p.hue)) n[p.hue]++; let b = 1; for (let i = 2; i < n.length; i++) if (n[i] < n[b]) b = i; return b; }
const SHOWN = 5; // seconds that a spell's color stays on after it is cast, while two are playing
// [the element whose color shows, the player's own color]. Alone, Wick wears the chosen spell's color all the time.
export function colorsOf(s, q, tint) { if (Object.keys(s.players).length < 2) return [tint, 0]; return [q.castEl && s.time - (q.castAt ?? -99) < SHOWN ? q.castEl : '', okHue(q.hue) ? q.hue : 0]; }
