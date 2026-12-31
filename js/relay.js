// The connection between two players in one world, through the small relay in relay/worker.js. No account needed.
// Gives coop.js a plain pipe: send(message), onmessage, onstate(up), close(). It reconnects by itself.
import { CLOUD } from './config.js';
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', SAVED = 'cloudwick.room', ME = 'cloudwick.me', get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch {} };
const pick = (n, abc) => [...crypto.getRandomValues(new Uint32Array(n))].map(v => abc[v % abc.length]).join(''), secret = () => pick(24, 'abcdefghijklmnopqrstuvwxyz0123456789');
// This device's own secret name, so a friend finds you with the skills you had last time.
export const device = () => { let k = get(ME); if (!/^[a-z0-9]{24}$/.test(k || '')) put(ME, k = secret()); return k; };
// What the other player's world knows you by: made from the secret, but not the secret.
export const pass = async k => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cloudwick ' + k)))].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join('');
export function myRoom(fresh) { let r; try { r = JSON.parse(get(SAVED)); } catch {} if (fresh || !/^[A-Z2-9]{6}$/.test(r?.code) || !/^[a-z0-9]{24}$/.test(r?.key)) put(SAVED, JSON.stringify(r = { code: pick(6, ABC), key: secret() })); return r; }
const FINAL = { 4003: 'taken', 4004: 'closed', 4009: 'full', 4001: 'replaced' };

export function pipe(code, as, key) {
  let ws = null, tries = 0, timer = 0, heard = 0, beat = 0, done = false; const url = `${CLOUD.relay.replace(/^http/, 'ws')}/room/${code}?as=${as}&key=${key}`;
  const p = { onmessage: null, onstate: null, onend: null, up: false, sent: 0, got: 0,
    send(m) { if (!p.up || ws.readyState !== 1) return false; ws.send(JSON.stringify(m)); p.sent++; return true; },
    close() { done = true; clearTimeout(timer); clearInterval(beat); document.removeEventListener('visibilitychange', wake); removeEventListener('online', wake); p.onmessage = p.onstate = p.onend = null; const w = ws; setTimeout(() => { p.up = false; try { w?.close(1000); } catch {} }, 200); } };
  const wake = () => { if (done || document.hidden) return; if (!ws || ws.readyState > 1) { clearTimeout(timer); tries = 0; open(); } else if (p.up) { heard = Math.min(heard, performance.now() - 40000); ws.send('ping'); } }; // after a sleep the line may be dead without knowing it
  let settle; const first = new Promise((ok, no) => settle = { ok, no });
  function open() {
    const w = ws = new WebSocket(url), old = setTimeout(() => w.readyState === 0 && w.close(), 10000);
    w.onopen = () => { clearTimeout(old); if (w !== ws) return; heard = performance.now(); opened = setTimeout(() => { if (w !== ws || w.readyState !== 1) return; tries = 0; p.up = true; settle.ok(p); p.onstate?.(true); }, 120); }; // a refusal arrives as an open followed by a close
    w.onmessage = e => { if (w !== ws) return; heard = performance.now(); if (e.data === 'pong') return; p.got++; let m; try { m = JSON.parse(e.data); } catch { return; } p.onmessage?.(m); };
    w.onclose = e => { clearTimeout(old); if (w !== ws) return; clearTimeout(opened); const was = p.up; p.up = false; if (done) return; const why = FINAL[e.code], begun = settled;
      if (!begun && (why || ++tries > 2)) { p.close(); return settle.no(Object.assign(new Error(why || 'unreachable'), { why: why || 'unreachable' })); }
      if (begun && (why === 'taken' || why === 'replaced')) { const end = p.onend; p.close(); return end?.(why); }
      if (begun && tries > 40) { const end = p.onend; p.close(); return end?.('gone'); } // about five minutes of trying
      if (was) p.onstate?.(false); timer = setTimeout(open, Math.min(8000, 600 * 2 ** Math.min(tries++, 4))); };
  }
  let opened = 0, settled = false; first.then(() => settled = true, () => {}); open();
  beat = setInterval(() => { if (!p.up || document.hidden) return; if (performance.now() - heard > 45000) { const w = ws; ws = null; p.up = false; p.onstate?.(false); try { w.close(); } catch {} open(); } else ws.send('ping'); }, 15000);
  document.addEventListener('visibilitychange', wake); addEventListener('online', wake); return first;
}
