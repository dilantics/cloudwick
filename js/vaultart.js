// When each part opens is in J_CRAFT and J_UPGRADES (needs, plans, lock), and nowhere else.
// The Vault: what its parts are made of, their words and their pictures. The rules are in vault.js.
// CELLS = kinds of things a cell holds, CAPS = how many things in all. SLOTS = cells in a drive, OLD_SLOTS = in a Vault from before drives. FACE_MOVES = what an interface moves of one thing a second.
export const CELLS = { cell1: 40, cell2: 40, cell3: 40 }, CAPS = { cell1: 64000, cell2: 256000, cell3: 1024000 }, SLOTS = 8, OLD_SLOTS = 6, FACE_MOVES = 16;
export const J_ITEMS = { vault: { name: 'Vault' }, vdrive: { name: 'Drive' }, vcable: { name: 'Vault cable' }, vface: { name: 'Vault interface' }, vterm: { name: 'Crafting terminal' }, vpocket: { name: 'Pocket terminal' }, cell1: { name: 'Skysteel cell' }, cell2: { name: 'Dawnmetal cell' }, cell3: { name: 'Voltsteel cell' } };
export const J_PLACE = { vault: ['machine', 'vault'], vdrive: ['machine', 'vdrive'], vcable: ['vline', 'vcable'], vface: ['vface', 'vface'], vterm: ['machine', 'vterm'], vpocket: ['vpocket', 'vpocket'] };
export const J_USES = { vcable: { cost: { vcable: 1 }, blurb: 'Joins a Vault to drives, terminals and interfaces. Tap it again to take it up.' }, vface: { cost: { vface: 1 }, blurb: 'Tap Vault cable beside a chest or a machine.' }, vpocket: { cost: {}, blurb: 'Opens your Vault from anywhere.' } };
// jobs = orders worked on at once, every = seconds a step takes, lot = how many of one part a step makes.
export const J_MACHINES = {
  vault: { cost: { vault: 1 }, draws: true, blurb: 'One list for everything in its drives.', v: [
    { volts: 4, jobs: 0, every: 1.5, lot: 8, does: 'One list for everything. Needs 1,024 volts.' },
    { volts: 5, jobs: 1, every: .8, lot: 24, does: 'Makes things to order. Needs 4,096 volts.' },
    { volts: 6, jobs: 3, every: .4, lot: 64, does: 'Three orders at once, and much faster. Needs 16,384 volts.' }] },
  vdrive: { cost: { vdrive: 1 }, blurb: 'Holds eight cells for a Vault.' },
  vterm: { cost: { vterm: 1 }, blurb: 'Pick what you want, and the Vault makes it, parts and all.' },
};
export const J_UPGRADES = { vault: [
  { name: 'Dawnmetal Vault', cost: { dawnmetal: 512, coil: 192, embercore: 192 }, needs: 'epit', lock: 'crucible', plans: 'snuffer' },
  { name: 'Voltsteel Vault', cost: { voltsteel: 512, brightcoil: 96, zapwool: 192 }, needs: 'sden', plans: 'snuffer' }] };
export const J_CRAFT = {
  vault: { in: { skysteel: 512, coil: 128, mirror: 64, pane: 192 }, n: 1, needs: 'garden', plans: 'snuffer' },
  vdrive: { in: { skysteel: 128, coil: 32, pane: 32 }, n: 1, needs: 'garden', plans: 'snuffer' },
  vcable: { in: { skysteel: 4, coil: 2, pane: 2 }, n: 4, needs: 'garden', plans: 'snuffer' },
  vface: { in: { skysteel: 32, coil: 12, pane: 8 }, n: 1, needs: 'garden', plans: 'snuffer' },
  cell1: { in: { skysteel: 64, coil: 16, pane: 32 }, n: 1, needs: 'garden', plans: 'snuffer' },
  cell2: { in: { dawnmetal: 64, coil: 24, embercore: 32 }, n: 1, needs: 'epit', lock: 'crucible', plans: 'snuffer' },
  cell3: { in: { voltsteel: 64, brightcoil: 8, zapwool: 32 }, n: 1, needs: 'sden', plans: 'snuffer' },
  vterm: { in: { skysteel: 16, rime: 12, coil: 6, gear: 16, bracket: 16 }, n: 1, needs: 'epit', lock: 'crucible', plans: 'snuffer' }, // no use before the Dawnmetal Vault
  vpocket: { in: { voltsteel: 16, brightcoil: 4, zapwool: 8 }, n: 1, needs: 'sden', plans: 'snuffer' },
};
export const J_PARTS = ['vault', 'vdrive', 'vcable', 'vface', 'cell1', 'cell2', 'cell3', 'vterm', 'vpocket'];
// A cell with things in it is one of a kind (vaultnet.js). Up to FULL of each tier can be out of a drive at once. They hang on the item tables unlisted, like tiers and meals.
const FULL = 32;
export function full({ ITEMS, RANK }) { const l = [], add = (o, k, value) => Object.defineProperty(o, k, { value, writable: true, configurable: true }); for (const t in CELLS) for (let n = 1; n <= FULL; n++) { const k = `${t}#${n}`; l.push(k); add(ITEMS, k, { name: `Filled ${ITEMS[t].name.toLowerCase()}` }); add(RANK, k, RANK[t] + n / 100); } return l; }
// A heavy round door in a frame, with a slot for each cell on both sides. The eye in the door glows while it has power.
export function vaultArt(P, S, I, { INK, LOOKS }) {
  const T = [LOOKS.skysteel, LOOKS.dawnmetal, LOOKS.voltsteel], E = ['#23283a', '#3a4160', '#56608a'];
  T.forEach((M, n) => { S['vault' + (n ? n + 1 : '')] = [0, 1].map(on => { const a = P(30, 32), g = on ? M[3] : '#4b5068';
    a.r(1, 3, 28, 26, E[1]).r(1, 3, 28, 2, M[2]).r(1, 3, 28, 1, M[3]).r(1, 5, 2, 24, M[1]).r(27, 5, 2, 24, M[0]).r(1, 27, 28, 2, M[0]).r(3, 29, 5, 2, E[0]).r(22, 29, 5, 2, E[0]);
    for (const x of [4, 24]) for (const y of [8, 14, 20]) a.r(x, y, 2, 4, E[0]).r(x, y, 2, 1, g).p(x, y + 2, on ? M[2] : E[2]);
    a.b(15, 16, 8, 8, [M[0], M[1], M[2], M[3]]).b(15, 16, 5.4, 5.4, [E[0], E[1], E[2]]).r(14, 9, 2, 3, M[3]).r(14, 20, 2, 3, M[0]).r(8, 15, 3, 2, M[3]).r(19, 15, 3, 2, M[0]);
    a.b(15, 16, 2.6, 2.6, on ? [M[1], M[2], M[3]] : [E[0], E[2], '#7b84a8']); if (on) a.r(14, 14, 1, 2, '#ffffff'); if (n) a.r(12, 1, 6, 2, M[2]).r(12, 1, 6, 1, M[3]); if (n > 1) a.r(3, 1, 4, 2, M[2]).r(23, 1, 4, 2, M[2]); return a.o().c(); }); });
  I.vault = S.vault[1]; const D = LOOKS.rime;
  // A slanted desk with a bright screen.
  S.vterm = [0, 1].map(on => { const a = P(24, 28), g = on ? ['#15414a', '#2f9a9a', '#a8fff0'] : ['#1b2030', '#2a3148', '#3d4666'];
    a.r(2, 17, 20, 9, E[1]).r(2, 17, 20, 2, D[1]).r(2, 17, 20, 1, D[3]).r(2, 19, 2, 7, D[0]).r(20, 19, 2, 7, D[0]).r(7, 21, 10, 3, E[0]).r(8, 22, 2, 1, D[2]).r(11, 22, 2, 1, D[2]).r(14, 22, 2, 1, D[2]);
    a.r(3, 2, 18, 14, D[1]).r(3, 2, 18, 1, D[3]).r(3, 15, 18, 1, D[0]).r(5, 4, 14, 10, g[0]); for (const y of [5, 8, 11]) for (const x of [6, 10, 14]) a.r(x, y, 3, 2, g[1]).p(x, y, g[2]); return a.o().c(); });
  I.vterm = S.vterm[1];
  T.forEach((M, n) => { const a = P(16, 16).r(3, 2, 10, 12, E[1]).r(3, 2, 10, 1, M[3]).r(3, 3, 1, 11, M[2]).r(12, 3, 1, 11, M[0]).r(3, 13, 10, 1, M[0]).r(5, 4, 6, 6, E[0]); for (let i = 0; i <= n; i++) a.r(5, 8 - i * 2, 6, 1, M[2]).p(5, 8 - i * 2, M[3]); I['cell' + (n + 1)] = a.r(5, 11, 2, 1, M[2]).r(8, 11, 3, 1, M[1]).o().c(); });
  // A rack of eight slots, each with a light once a cell is in it.
  S.vdrive = Array.from({ length: 18 }, (_, n) => { const a = P(24, 30), M = T[0], on = n > 8, c = n % 9; a.r(1, 3, 22, 25, E[1]).r(1, 3, 22, 2, M[2]).r(1, 3, 22, 1, M[3]).r(1, 5, 2, 23, M[1]).r(21, 5, 2, 23, M[0]).r(1, 26, 22, 2, M[0]).r(3, 28, 4, 1, E[0]).r(17, 28, 4, 1, E[0]);
    for (let i = 0; i < 8; i++) { const x = i % 2 ? 13 : 4, y = 6 + (i >> 1) * 5; a.r(x, y, 7, 4, E[0]); if (i < c) a.r(x, y + 1, 7, 3, M[1]).r(x, y + 1, 7, 1, M[2]).r(x + 5, y + 2, 1, 1, on ? '#8ff0e0' : '#7b84a8'); } return a.o().c(); });
  I.vdrive = S.vdrive[14];
  I.vcable = P(16, 16).r(1, 5, 14, 7, '#34507f').r(1, 5, 14, 1, '#7fe8d8').r(1, 11, 14, 1, '#1b2a4a').r(3, 7, 2, 3, '#1b2a4a').r(7, 7, 2, 3, '#1b2a4a').r(11, 7, 2, 3, '#1b2a4a').o().c();
  I.vface = P(16, 16).r(1, 6, 6, 5, '#34507f').r(1, 6, 6, 1, '#7fe8d8').r(7, 2, 5, 12, T[0][1]).r(7, 2, 5, 1, T[0][3]).r(7, 3, 1, 11, T[0][2]).r(11, 3, 1, 11, T[0][0]).r(9, 5, 1, 6, '#2f9a9a').r(12, 5, 2, 6, E[0]).p(9, 5, '#a8fff0').o().c();
  for (const t in CELLS) for (let n = 1; n <= FULL; n++) Object.defineProperty(I, `${t}#${n}`, { get: () => I[t] });
  const V = T[2]; I.vpocket = P(16, 16).r(3, 1, 10, 14, V[1]).r(3, 1, 10, 1, V[3]).r(3, 2, 1, 13, V[2]).r(12, 2, 1, 13, V[0]).r(5, 3, 6, 7, '#15414a').r(5, 3, 2, 2, '#a8fff0').r(8, 3, 2, 2, '#2f9a9a').r(5, 6, 2, 2, '#2f9a9a').r(8, 6, 2, 2, '#a8fff0').r(6, 12, 4, 1, V[3]).o().c();
}
