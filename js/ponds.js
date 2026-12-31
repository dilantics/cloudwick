// Pools you pour yourself: the numbers, and the fish of the two places that have no lake. Data only; what a pool does is in pools.js.
import { FISHES } from './waters.js'; import { FAR_POOLS, FAR_TINTS } from './farlife.js';
// size: tiles that have to touch before fish move in. slow: how much longer a bite takes than in a lake or the clouds.
export const POOL = { size: 6, slow: 1.25, iron: 3 };
// Every pool holds the everyday and night fish of the lake in its region. Home and the Hollow have no lake, so theirs live only in pools.
// Like REGIONS in waters.js: name, length, body, colours. The third only bites after dark. Pools never hold a prize.
const ONLY = { ...FAR_POOLS,
  home:   [['Puddle dace', 10, 0, '#4a7f8a #86bcc0 #eaf8ee'], ['Button carp', 24, 2, '#8a5a34 #cf9450 #ffe6b0'], ['Candle loach', 19, 1, '#7a3f2a #d8793c #ffe59a']],
  hollow: [['Murk dace', 14, 0, '#332f52 #6a639a #c4bcec'], ['Cellar carp', 36, 2, '#2c2a3c #57536e #a49fc0'], ['Wickless eel', 62, 4, '#1a1826 #443c66 #ffd98a']],
};
export const POND_FISH = [];
for (const r in ONLY) ONLY[r].forEach(([name, size, body, tone], n) => { const k = r + 'l' + 'abc'[n]; if (FISHES[k]) return; /* it has a lake of its own by now */ FISHES[k] = { name, size, body, tone: tone.split(' '), region: r, lake: true, pond: true, kind: n }; POND_FISH.push(k); });
// Water colours where there is no lake to copy them from: dark to light, then the bank.
export const POND_TINTS = { ...FAR_TINTS, home: { tint: ['#2b6f9a', '#3f8fb8', '#66b4d2', '#d6f3f6'], bank: '#8a6a4a' }, hollow: { tint: ['#27264a', '#38366a', '#5a568e', '#c0b8ec'], bank: '#28314a' } };
