// Echoes: after dark, a see-through wick plays a few seconds of something it never got to finish. Put in the missing piece and it is at rest.
// One on every main island. They are extra: nothing in the game waits for them. Rules are in haunt.js, pictures in echoart.js.
// off: where the scene likes to be, from the middle of the island. land: open ground it wants, as [x, y] from its own corner.
// want: the missing pieces, [x, y, what]. The scene can be mirrored left to right, so x can run either way.
// props: ghostly things already in place. who: the actors. Each step is [second, x, y, pose]; between two steps they walk.
// loop: how long it plays before starting over. end: where the first actor stands at the end. gift: a little of what the island already gives by hand.
export const PIECES = {
  sapling: { show: 'sapling' }, plank: { show: 'plank' }, wick: { show: 'wick' }, dig: { show: 'dig' }, // dig: a loose block that has to go
  wall:    { show: 'wall', any: ['wall', 'woodwall', 'window'] },
  chair:   { show: 'chair', any: ['chair', 'seat'] },
  light:   { show: 'stonelamp', any: ['stonelamp', 'lamp', 'starlamp', 'petallamp', 'bulb'] },
  flowers: { show: 'flowers', any: ['flowers', 'potplant'] },
  flag:    { show: 'banner', any: ['banner'] },
  fire:    { show: 'campfire', any: ['campfire', 'furnace', 'kettle'] },
};
const row = (n, y = 0) => Array.from({ length: n }, (_, x) => [x, y]);
export const ECHOES = {
  home: { name: 'Two trees', off: [2, 1], land: row(2), want: [[2, 0, 'sapling']], props: [['crate', 0, 0]], loop: 9, end: [1, 0], gift: { sapling: 2 },
    who: [{ scarf: 'home', steps: [[0, 1, 0, 'left'], [1.4, 1, 0, 'reach'], [3, 1, 0, 'back'], [4.6, 1, 0, 'right'], [5.4, 1.3, 0, 'kneel'], [7.6, 1.3, 0, 'front']] }] },
  // The Quarry teaches digging. An island's own ground never breaks, so this one brings three loose blocks and sets them against the near edge, below the words on screen, where taking them away can't cut anything off.
  quarry: { name: 'Loose ground', off: [0, 6], dig: 'rock', land: [[1, 1]], want: [[0, 0, 'dig'], [1, 0, 'dig'], [2, 0, 'dig']], loop: 10, end: [1, 1], gift: { coal: 6 },
    who: [{ scarf: 'quarry', steps: [[0, 0, 1, 'dig'], [3.6, 1, 1, 'dig'], [6.4, 2, 1, 'dig'], [8.8, 2, 1, 'front']] }] },
  dunes: { name: 'The last pane', off: [1, 2], land: [[0, 0], [0, 1], [1, 1]], want: [[1, 0, 'light']], props: [['table', 0, 0]], loop: 10, end: [0, 1], gift: { glass: 3 },
    who: [{ scarf: 'dunes', steps: [[0, 0, 1, 'work'], [3.4, 0, 1, 'back'], [4.6, 1, 1, 'back'], [7, 1, 1, 'back'], [8, 0, 1, 'work']] }], sky: 'shape' },
  reef: { name: 'The end of the pier', off: [3, 0], land: [[-1, 0], [0, 0]], want: [[1, 0, 'plank'], [2, 0, 'plank'], [3, 0, 'plank']], loop: 11, end: [0, 0], gift: { pearl: 1 },
    who: [{ scarf: 'reef', steps: [[0, -1, 0, 'ring'], [2.6, -1, 0, 'right'], [3.6, 0, 0, 'right'], [7, 0, 0, 'sit']] }] },
  marsh: { name: 'A seat for whoever was late', off: [0, 2], land: [[0, 0], [1, 0], ...row(3, 1)], want: [[2, 0, 'chair']], props: [['chair', 0, 0], ['chair', 1, 0]], loop: 10, end: [1, 1], gift: { reed: 6 },
    who: [{ scarf: 'marsh', steps: [[0, 0, 1, 'back'], [1.2, 0, 1, 'work'], [2.2, 1, 1, 'work'], [3.8, 2, 1, 'back'], [4.4, 2, 1, 'reach'], [6.6, 2, 1, 'front'], [8, 1, .3, 'sit']] }] },
  hollow: { name: 'Nearer', off: [0, 0], land: row(3), want: [[3, 0, 'light']], loop: 11, end: [2, 0], gift: { spark: 1 },
    who: [{ scarf: 'garden', steps: [[0, 0, 0, 'right'], [1, 0, 0, 'right'], [4, 2, 0, 'right'], [5, 2, 0, 'kneel'], [6.4, 2, 0, 'dark'], [10, 2, 0, 'dark']] }] },
  peaks: { name: 'Five lights', off: [0, 1], land: row(2), want: [[2, 0, 'flag']], loop: 8, end: [1, 0], gift: { feather: 1 },
    who: [{ scarf: 'peaks', steps: [[0, 0, 0, 'back'], [3, 0, 0, 'reach'], [4, 1, 0, 'right'], [4.6, 1, 0, 'reach'], [6.6, 1, 0, 'back']] }], sky: 'five' },
  garden: { name: 'Flowers for each', off: [0, 1], land: [[0, 0], [1, 0], [2, 0], ...row(4, 1)], want: [[3, 0, 'flowers']], props: [['stonelamp', 0, 0], ['flowers', 1, 0], ['stonelamp', 2, 0]], loop: 12, end: [2, 1], gift: { petal: 4 },
    who: [{ tall: true, steps: [[0, 0, 1, 'front'], [2, 1, 1, 'kneel'], [4, 1, 1, 'front'], [6, 3, 1, 'kneel'], [8.6, 3, 1, 'front']] }] },
  frost: { name: 'Supper is still on', off: [0, 1], land: [[0, 0], [2, 0]], want: [[1, 0, 'fire']], loop: 9, end: [0, 0], gift: { coal: 8 },
    who: [{ scarf: 'frost', steps: [[0, 0, 0, 'right'], [.6, 0, 0, 'stir'], [3.6, 0, 0, 'left'], [5.4, 0, 0, 'stir'], [7, 0, 0, 'left']] }] },
  ember: { name: 'A small one', off: [0, 2], land: [[0, 0], [0, 1], [1, 1]], want: [[1, 0, 'light']], props: [['table', 0, 0]], loop: 10, end: [0, 1], gift: { coal: 8 },
    who: [{ scarf: 'ember', steps: [[0, 0, 1, 'work'], [4, 0, 1, 'hold'], [6, .6, 1, 'hold'], [7.6, .6, 1, 'you']] }] },
  greenwild: { name: 'Room to grow', off: [0, 2], land: [[0, 0], [1, 0]], want: [[2, 0, 'flowers']], loop: 11, end: [1, 0], gift: { vineseed: 2 },
    who: [{ scarf: 'garden', steps: [[0, 0, 0, 'kneel'], [2, 0, 0, 'front'], [3.4, 1, 0, 'kneel'], [5.4, 1, 0, 'right'], [7, 1, 0, 'reach'], [8.6, 1, 0, 'right']] }] },
  fleet: { name: 'Room for one more', off: [0, 1], land: [[0, 0], [1, 0]], want: [[2, 0, 'chair']], props: [['chair', 0, 0]], loop: 10, end: [1, 0], gift: { pearl: 2 },
    who: [{ scarf: 'reef', steps: [[0, 0, 0, 'sit'], [2.4, 0, 0, 'right'], [3.4, 1, 0, 'right'], [4.4, 1, 0, 'reach'], [6.2, 1, 0, 'right'], [8, 1, 0, 'front']] }] },
  storm: { name: 'Still calling', off: [0, 1], land: [[0, 0], [1, 0]], want: [[2, 0, 'light']], loop: 10, end: [1, 0], gift: { feather: 4 },
    who: [{ scarf: 'peaks', steps: [[0, 0, 0, 'back'], [1.4, 0, 0, 'reach'], [3, 0, 0, 'back'], [4.4, 0, 0, 'reach'], [6, 1, 0, 'right'], [8.4, 1, 0, 'back']] }] },
  mirror: { name: 'The other one', off: [0, 2], land: [[0, 0], [2, 0]], want: [[1, 0, 'wick']], loop: 8, end: [0, 0], gift: { glass: 8 },
    who: [{ scarf: 'home', steps: [[0, 0, 0, 'front'], [2, 0, 0, 'right'], [4, 0, 0, 'reach'], [5.6, 0, 0, 'right'], [7, 0, 0, 'front']] }] },
  dark: { name: 'Keeping it company', off: [0, 2], land: [[0, 0], [1, 0]], want: [[2, 0, 'fire']], loop: 12, end: [1, 0], gift: { fallen: 5 },
    who: [{ scarf: 'ember', steps: [[0, 0, 0, 'back'], [2, 0, 0, 'reach'], [4, 1, 0, 'right'], [5, 1, 0, 'sit'], [9, 1, 0, 'kneel'], [11, 1, 0, 'sit']] }] },
  // The only one with more than one wick, and the only one that waits: it comes once the Long Dark has fallen.
  beacon: { name: 'The gap', off: [0, 3], land: [[0, 0], [2, 0], [1, -1]], want: [[1, 0, 'wick']], loop: 6, end: [1, -1], gift: { fallen: 3 }, after: 'longdark', far: 14, sky: 'pass',
    who: [{ scarf: 'garden', steps: [[0, 1, -1, 'front']] }, { scarf: 'reef', steps: [[0, 0, 0, 'right']] }, { scarf: 'marsh', steps: [[0, 2, 0, 'left']] }] },
};
export const FAREWELL = 5.2; // seconds an echo takes to finish and go out
