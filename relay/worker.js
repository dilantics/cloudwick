// The go-between for two players: passes messages between the host and the guest of a room, and keeps nothing of the game.
// Runs on Cloudflare's free plan. One Room object per code; it sleeps whenever nobody is talking.
import { DurableObject } from 'cloudflare:workers';
const HOME = ['https://dilantics.github.io'], LOCAL = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;
const MAX = 400000, PER_SECOND = 40, KEEP = 2 * 24 * 3600 * 1000;
const shut = (code, why) => { const p = new WebSocketPair(); p[1].accept(); p[1].close(code, why); return new Response(null, { status: 101, webSocket: p[0] }); };

export default {
  async fetch(q, env) {
    const u = new URL(q.url), at = u.pathname.match(/^\/room\/([A-Z2-9]{6})$/); if (u.pathname === '/') return new Response('Cloudwick relay is running');
    if (!at) return new Response('Not found', { status: 404 }); if (q.headers.get('upgrade')?.toLowerCase() !== 'websocket') return new Response('Expected a WebSocket', { status: 426 });
    const from = q.headers.get('origin') || ''; if (!HOME.includes(from) && !(env.LOCAL && LOCAL.test(from))) return new Response('Not from here', { status: 403 });
    const as = u.searchParams.get('as'), key = u.searchParams.get('key') || ''; if (!(as === 'host' && /^[a-z0-9]{20,40}$/.test(key)) && !(as === 'guest' && /^[a-z0-9]{20,40}$/.test(key))) return new Response('Bad request', { status: 400 });
    return env.ROOMS.get(env.ROOMS.idFromName(at[1])).fetch(q);
  },
};

export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.rate = new Map(); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  live(tag) { return this.ctx.getWebSockets(tag).filter(w => w.readyState === 1 && !w.deserializeAttachment()?.out); }
  drop(w, code, why) { w.serializeAttachment({ ...w.deserializeAttachment(), out: true }); try { w.close(code, why); } catch {} }
  async fetch(q) {
    const u = new URL(q.url), as = u.searchParams.get('as'), key = u.searchParams.get('key');
    if (as === 'host') { // the first to open a code owns it until it has been unused for two days
      const owner = await this.ctx.storage.get('owner'); if (owner && owner !== key) return shut(4003, 'taken'); if (!owner) await this.ctx.storage.put('owner', key);
      await this.ctx.storage.setAlarm(Date.now() + KEEP); for (const w of this.live('host')) this.drop(w, 4001, 'replaced');
    } else {
      if (!this.live('host').length) return shut(4004, 'closed'); for (const w of this.live('guest')) if (w.deserializeAttachment().key === key) this.drop(w, 4001, 'replaced'); else return shut(4009, 'full');
    }
    const p = new WebSocketPair(); this.ctx.acceptWebSocket(p[1], [as]); p[1].serializeAttachment({ as, key }); return new Response(null, { status: 101, webSocket: p[0] });
  }
  webSocketMessage(w, m) {
    const me = w.deserializeAttachment(); if (!me || me.out) return; if (typeof m !== 'string' || m.length > MAX) return this.drop(w, 1009, 'too big');
    const now = Date.now(), r = this.rate.get(w) || { t: now, n: 0 }; if (now - r.t > 5000) { r.t = now; r.n = 0; } r.n++; this.rate.set(w, r); if (r.n > PER_SECOND * 5) return this.drop(w, 4008, 'too fast');
    for (const o of this.live(me.as === 'host' ? 'guest' : 'host')) try { o.send(m); } catch {}
  }
  webSocketClose(w, code) { this.rate.delete(w); try { w.close(code >= 1000 && code < 5000 && ![1004, 1005, 1006, 1015].includes(code) ? code : 1000); } catch {} }
  webSocketError(w) { this.rate.delete(w); }
  async alarm() { if (this.ctx.getWebSockets().length) return this.ctx.storage.setAlarm(Date.now() + KEEP); await this.ctx.storage.deleteAll(); }
}
