// The trash can: what it is made of, its words and its picture. The rules are in trash.js.
export const B_ITEMS = { trashcan: { name: 'Trash can' } };
export const B_PLACE = { trashcan: ['machine', 'trashcan'] };
export const B_MACHINES = { trashcan: { cost: { trashcan: 1 }, blurb: 'What goes in is gone. Open it and tap what you want to throw away.' } };
export const B_CRAFT = { trashcan: { in: { iron: 5 }, n: 1, needs: 'pit' } };
export const LID = .45; // seconds the lid stays up after something goes in
// A ribbed iron can. The lid lifts when something goes in.
export function trashArt(P, S, I) {
  const M = ['#4d5468', '#6b7288', '#8f97aa', '#dfe5ee'];
  S.trashcan = [0, 1].map(up => { const a = P(20, 28), y = up ? 3 : 7;
    a.r(3, 11, 14, 14, M[1]).r(4, 25, 12, 1, M[0]).r(3, 11, 3, 14, M[2]).r(4, 11, 1, 14, M[3]).r(14, 11, 3, 14, M[0]); for (const x of [8, 11]) a.r(x, 13, 1, 10, M[0]).r(x + 1, 13, 1, 10, M[2]);
    a.r(3, 23, 14, 1, M[0]).r(1, 14, 2, 1, M[2]).r(1, 14, 1, 4, M[2]).r(1, 17, 2, 1, M[0]).r(17, 14, 2, 1, M[2]).r(18, 14, 1, 4, M[1]).r(17, 17, 2, 1, M[0]); if (up) a.r(4, 10, 12, 2, '#23283a');
    a.r(2, y + 2, 16, 3, M[1]).r(3, y, 14, 2, M[2]).r(3, y, 14, 1, M[3]).r(2, y + 2, 16, 1, M[3]).r(2, y + 4, 16, 1, M[0]).r(8, y - 2, 4, 1, M[2]).r(8, y - 2, 1, 2, M[2]).r(11, y - 2, 1, 2, M[1]); return a.o().c(); });
  I.trashcan = S.trashcan[0];
}
