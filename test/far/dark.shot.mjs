export default async ({ p, at, shot, W }) => {
  await at('lamps', () => { const C = game.R.ISLANDS.dark, s = game.state; s.locks.sunore = 99; go(C.cx, C.cy + 1); for (const [x, y] of [[-8, 0], [-3, -3], [3, -4], [3, 3], [-4, 4], [7, 0]]) { const id = 'z' + x + y; s.machines[id] = { id, kind: 'stonelamp', x: C.cx + x, y: C.cy + y, store: {}, cd: 0 }; } });
  await at('bowls', () => { const C = game.R.ISLANDS.dsun; go(C.cx, C.cy + 3); setTimeout(() => { const f = game.state.foes.find(f => f.kind === 'darksun'); if (f) { f.fire = [30, 0, 30, 0]; f.hold = [0, .4, 0, 0]; f.st = 'dim'; f.w = 5; f.t = 3; f.hp = f.max * .5; } }, 7000); });
};
