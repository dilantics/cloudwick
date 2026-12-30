// Runs the world and passes messages. Today the player and the world share one device.
// For co-op, a guest gets an object with this same shape whose send() goes over the
// network, while the host keeps this one and feeds guests' actions into send().
import * as S from './sim.js';
export class LocalHost {
  constructor(state) { this.state = state; this.queue = []; }
  join(id) { return S.join(this.state, id); }
  send(id, action) { S.act(this.state, id, action, this.queue); }
  step(dt) { S.tick(this.state, dt, this.queue); const e = this.queue; this.queue = []; return e; }
}
