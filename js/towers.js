// Light towers, and the edge of the light. A tower carries the beacon's light past its edge, so there is more sky to build in.
// It never lights the sky around an island the beacon has not reached itself, so it opens nothing early.
import * as R from './rules.js';
const T = R.TOWER, far = Object.entries(R.ISLANDS).filter(([, I]) => !I.floor).map(([id, I]) => ({ id, x: I.cx + .5, y: I.cy + .5, d: Math.hypot(I.cx - R.BEACON.x, I.cy - R.BEACON.y), r: (I.rects ? Math.max(...I.rects.flatMap(([x, y, w, h]) => [I.cx - x, I.cy - y, x + w - I.cx, y + h - I.cy])) : Math.max(I.rx, I.ry)) + T.gap }));
export const towers = s => { const l = []; for (const id in s.machines) if (s.machines[id].kind === 'lighttower') l.push(s.machines[id]); return l; };
export const towersMax = s => s.stage < T.from ? 0 : s.stage - T.from + 1 + T.BONUS.filter(n => s.stage >= n).length;
// Is this spot too close to somewhere the beacon has yet to reach?
export const shunned = (s, x, y) => { const L = R.LIGHT[s.stage]; for (const I of far) if (I.d > L && Math.abs(I.x - x) < I.r && Math.hypot(I.x - x, I.y - y) < I.r) return true; return false; };
export const byTower = (s, x, y) => towers(s).some(m => Math.hypot(m.x + .5 - x, m.y + .5 - y) <= T.r);
export const towerLit = (s, x, y) => byTower(s, x, y) && !shunned(s, x, y);
export const whyDark = (s, x, y) => byTower(s, x, y) ? 'The dark is too thick here. The beacon has to reach it first' : 'Beyond the beacon\u2019s light';
export function whyNotTower(s) { const n = towersMax(s); if (!n) return 'The beacon needs its third repair first'; return towers(s).length < n ? null : n < towersMax({ stage: R.REPAIRS.length }) ? `The beacon can feed ${n} for now. The next repair feeds more` : `The beacon can feed ${n}. Pick one up to move it`; }
