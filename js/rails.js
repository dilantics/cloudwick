// Rails. Push along one and Wick is in a cart: it follows the bends by itself for as long as you keep pushing.
// Riding is a way of walking, not a trip: each device moves its own player, nothing is saved, and nothing is sent.
// Electric rails run at the speed of the best motor that touches the line, and the motor uses power only while someone rides.
import * as R from './rules.js'; import * as S from './sim.js';
const { W, RAILS } = R, D4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], key = (x, y) => y * W + x, dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const carts = new WeakMap(), paces = new WeakMap(), used = new WeakMap(); // by player, by player, by world
export const cartOf = p => carts.get(p) || null;
export const railAt = (s, x, y) => RAILS.kinds[s.floors[key(x, y)]] || 0; // 0 none, 1 plain, 2 electric

// Something standing on the rails closes them. Doors and pipes do not.
const shutBy = s => { const o = new Set(); for (const id in s.machines) { const m = s.machines[id]; if (!R.MACHINES[m.kind].flat) o.add(key(m.x, m.y)); } return o; };
const exits = (s, x, y, shut) => D4.filter(([a, b]) => railAt(s, x + a, y + b) && S.tileAt(s, x + a, y + b) && !shut.has(key(x + a, y + b)));

// Every motor beside the electric rails that join this one.
export function motorsOf(s, x, y) {
  if (railAt(s, x, y) !== 2) return []; const at = new Map(); for (const id in s.machines) if (s.machines[id].kind === 'motor') at.set(key(s.machines[id].x, s.machines[id].y), s.machines[id]); if (!at.size) return [];
  const seen = new Set([key(x, y)]), q = [[x, y]], out = new Set(); for (const [a, b] of q) for (const [u, v] of D4) { const k = key(a + u, b + v), m = at.get(k); if (m) out.add(m); if (!seen.has(k) && railAt(s, a + u, b + v) === 2) { seen.add(k); q.push([a + u, b + v]); } }
  return [...out];
}
// How fast a motor drives carts right now. share is how much of its power it got, when the line it is on runs short.
export const driveOf = (s, m) => { const v = S.powerOf(s, m).volts; return RAILS.plain + (RAILS.drive[v] - RAILS.plain) * (v ? m.share ?? 1 : 0); };
const bestOf = (s, ms) => ms.map(m => [driveOf(s, m), m]).sort((a, b) => b[0] - a[0])[0];
// The electric rails a motor drives, counted, for its panel.
export function tilesOf(s, m) { const seen = new Set(), q = D4.map(([a, b]) => [m.x + a, m.y + b]).filter(([x, y]) => railAt(s, x, y) === 2); for (const [x, y] of q) seen.add(key(x, y)); for (const [x, y] of q) for (const [a, b] of D4) if (!seen.has(key(x + a, y + b)) && railAt(s, x + a, y + b) === 2) { seen.add(key(x + a, y + b)); q.push([x + a, y + b]); } return seen; }

// One step of riding. Returns true if the cart moved the player, false if they should walk.
export function ride(s, p, dt, speed) {
  let c = carts.get(p); const l = Math.hypot(p.dx, p.dy), push = l > .1, stick = push ? [p.dx / l, p.dy / l] : [0, 0], off = () => { carts.delete(p); return false; };
  if (!speed || p.ride || p.dash > 0 || p.shove > 0) { if (c) off(); return false; }
  const tx = Math.floor(p.x), ty = Math.floor(p.y); let shut;
  if (!c) { // climbing in: on a rail, near its middle, pushing the way it goes, for a moment
    const w = paces.get(p) || {}; paces.set(p, w); if (w.left && (!push || dot(stick, w.left) < .7)) w.left = null;
    const d = push && !w.left && railAt(s, tx, ty) && D4.find(d => dot(stick, d) > .85); if (!d || Math.abs(d[0] ? p.y - ty - .5 : p.x - tx - .5) > .4) { w.on = 0; return false; }
    shut = shutBy(s); const has = (x, y) => exits(s, x, y, shut).some(e => e[0] === d[0] && e[1] === d[1]); if (!has(tx, ty) || !(has(tx + d[0], ty + d[1]) || exits(s, tx + d[0], ty + d[1], shut).length > 1)) { w.on = 0; return false; }
    if ((w.on = (w.on || 0) + dt) < RAILS.climb) return false; w.on = 0;
    c = { x: tx, y: ty, d, u: (p.x - tx - .5) * d[0] + (p.y - ty - .5) * d[1], v: speed, want: stick, turned: false, side: 0, ox: d[0] ? 0 : p.x - tx - .5, oy: d[0] ? p.y - ty - .5 : 0, look: 0, top: RAILS.plain }; carts.set(p, c);
  }
  shut ||= shutBy(s); if (!railAt(s, c.x, c.y) || Math.hypot(c.x + .5 + c.d[0] * c.u + c.ox - p.x, c.y + .5 + c.d[1] * c.u + c.oy - p.y) > 1.5) return off(); // the rail is gone, or something moved Wick
  if (push && dot(stick, c.want) < .7) { c.want = stick; c.turned = true; c.side = 0; }
  if ((c.look -= dt) <= 0) { c.look = .25; const [x, y] = c.u > .5 ? [c.x + c.d[0], c.y + c.d[1]] : [c.x, c.y]; c.top = railAt(s, x, y) === 2 ? bestOf(s, motorsOf(s, x, y))?.[0] || RAILS.plain : RAILS.plain; }
  if (push && c.turned && dot(stick, c.d) < -.7) { c.x += c.d[0]; c.y += c.d[1]; c.d = [-c.d[0], -c.d[1]]; c.u = 1 - c.u; c.v = Math.min(c.v, speed); c.turned = false; } // pull back to turn round
  else if (push && c.turned && Math.abs(dot(stick, c.d)) < .6) { // pushing off to one side: take a turning if one is coming, or else step out
    const e = D4.find(e => dot(stick, e) > .7); let soon = !e; if (e) for (let i = 0, [x, y] = [c.x, c.y]; i < 4 && !soon && railAt(s, x, y); i++, x += c.d[0], y += c.d[1]) soon = i >= c.u && !!railAt(s, x + e[0], y + e[1]);
    if (soon || !S.tileAt(s, tx + e[0], ty + e[1]) || shut.has(key(tx + e[0], ty + e[1]))) c.side = 0; else if ((c.side += dt) > RAILS.leave) return off();
  }
  const top = push ? c.top * Math.min(1, l * 1.6) : 0; c.v = c.v < top ? Math.min(top, c.v + RAILS.pull * dt) : Math.max(top, c.v - RAILS.brake * dt); if (c.v < .4) return off();
  c.u += c.v * dt; let over = false;
  for (let i = 0; i < 9; i++) {
    const fx = c.x + c.d[0], fy = c.y + c.d[1]; if (c.u < 0) break;
    if (!railAt(s, fx, fy) || shut.has(key(fx, fy)) || !S.tileAt(s, fx, fy)) { c.u = 0; over = true; break; } if (c.u < 1) break;
    // at the middle of the next rail: straight on unless you are pushing toward a side turning, and round a bend by itself
    c.x = fx; c.y = fy; c.u -= 1; const o = exits(s, fx, fy, shut).filter(e => e[0] !== -c.d[0] || e[1] !== -c.d[1]); if (!o.length) { c.u = 0; over = true; break; }
    const pick = o.map(e => [dot(c.want, e) + (e[0] === c.d[0] && e[1] === c.d[1] ? .3 : 0), e]).sort((a, b) => b[0] - a[0])[0][1]; if (pick[0] !== c.d[0] || pick[1] !== c.d[1]) { c.d = pick; c.turned = false; c.side = 0; }
  }
  const ease = Math.max(0, 1 - dt * 12); c.ox *= ease; c.oy *= ease; p.x = c.x + .5 + c.d[0] * c.u + c.ox; p.y = c.y + .5 + c.d[1] * c.u + c.oy; if (c.d[0]) p.face = c.d[0];
  if (over) { (paces.get(p) || paces.set(p, {}).get(p)).left = push ? stick : null; carts.delete(p); } // the end of the line: walk on from here
  return true;
}

// Which motors have a rider on their line. A friend's cart is only known here by how fast they cross electric rails.
export function watch(s, dt) {
  const busy = new Set(); for (const id in s.players) { const p = s.players[id], w = paces.get(p) || paces.set(p, {}).get(p), v = w.x == null ? 0 : Math.hypot(p.x - w.x, p.y - w.y) / dt; w.x = p.x; w.y = p.y; w.v = v > 60 ? 0 : (w.v || 0) + (v - (w.v || 0)) * Math.min(1, dt * 8); if (p.ride || !(carts.get(p) || w.v > RAILS.fast)) continue; const x = Math.floor(p.x), y = Math.floor(p.y); if (railAt(s, x, y) !== 2) continue; const m = bestOf(s, motorsOf(s, x, y).filter(m => S.powerOf(s, m).volts))?.[1]; if (m) busy.add(m.id); } used.set(s, busy);
}
export const running = (s, m) => !!used.get(s)?.has(m.id);

// Laying as you go. With rails in hand, walking or riding off the end of a line carries it on under your feet,
// and electric rails take the place of plain ones you pass over. Returns the tiles to lay, from one step to the next.
export function trail(s, kind, from, to) {
  if (!RAILS.kinds[kind] || !from || (from[0] === to[0] && from[1] === to[1])) return []; const [x, y] = to, here = railAt(s, x, y); if (here) return here < RAILS.kinds[kind] ? [to] : [];
  if (Math.abs(from[0] - x) + Math.abs(from[1] - y) !== 1 || !railAt(s, ...from)) return []; const joins = (a, b) => D4.filter(([u, v]) => railAt(s, a + u, b + v)).length;
  return joins(...from) < 2 && joins(x, y) < 2 ? [to] : [];
}
// A motor at work for dt seconds. A dynamo takes another coal when the last one is spent. (Once grid.js is in, tick calls its feed instead.)
export function draw(s, m, dt) { const P = S.powerOf(s, m), d = P.from; if (!P.volts || d.kind !== 'dynamo') return; if (!(d.burn > 0)) { d.fuel--; d.burn = (d.burn || 0) + R.COAL_LASTS; } d.burn -= dt; }
