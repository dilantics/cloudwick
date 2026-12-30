// Accounts and online saves. Nothing here loads until someone signs in or opens the Online panel.
// The save on this device always comes first; the online copy follows it.
import { CLOUD } from './config.js';
const META = 'cloudwick.cloud', KEPT = 'cloudwick.kept', AUTH = 'cloudwick.auth';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} };
export const online = () => !!(CLOUD.url && CLOUD.key), hasSession = () => online() && !!get(AUTH);

let lib = null;
export function client() {
  return lib ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = new URL('./vendor/supabase.js', import.meta.url); s.onerror = () => { lib = null; s.remove(); no(new Error('offline')); };
    s.onload = () => ok(window.supabase.createClient(CLOUD.url, CLOUD.key, {
      auth: { storageKey: AUTH, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      realtime: { vsn: '1.0.0' },
      // Small requests may finish after the page closes, so leaving the game still saves.
      global: { fetch: (u, o = {}) => fetch(u, { ...o, keepalive: typeof o.body === 'string' && o.body.length < 60000 }) },
    })); document.head.append(s);
  });
}
// Plain words for what went wrong.
export function why(e) {
  const c = e?.code || '', m = e?.message || '';
  if (c === 'user_already_exists' || c === 'email_exists' || /already registered/i.test(m)) return 'That email already has an account. Tap Sign in instead.';
  if (c === 'invalid_credentials' || /invalid login/i.test(m)) return 'That email and password do not match.';
  if (c === 'weak_password' || /password should/i.test(m)) return 'Use a longer password, at least 8 characters.';
  if (c === 'email_address_invalid' || /validate email/i.test(m)) return 'That email does not look right.';
  if (c === 'over_request_rate_limit' || e?.status === 429) return 'Too many tries. Wait a few minutes.';
  if (c === 'signup_disabled') return 'New accounts are closed right now.';
  return 'Could not reach the online service. Your world is still saved on this device.';
}
export async function user() { if (!hasSession()) return null; const c = await client(), { data } = await c.auth.getSession(); return data.session?.user || null; }
export async function signUp(email, password) { const c = await client(), { data, error } = await c.auth.signUp({ email, password }); if (error) throw error; if (!data.session) throw Object.assign(new Error('confirm'), { code: 'confirm' }); return data.user; }
export async function signIn(email, password) { const c = await client(), { data, error } = await c.auth.signInWithPassword({ email, password }); if (error) throw error; return data.user; }
export async function signOut() { const c = await client(); await c.auth.signOut({ scope: 'local' }); put(META, null); }
export async function removeAccount() { const c = await client(), { error } = await c.rpc('delete_me'); if (error) throw error; await signOut(); }

// ---------- online saves
// META remembers which online revision this device's world came from, so a newer one from another device is noticed.
const meta = () => { try { return JSON.parse(get(META)) || {}; } catch { return {}; } };
const setMeta = m => put(META, JSON.stringify(m));
export const kept = () => get(KEPT), keep = t => put(KEPT, t);
export const touched = () => { const m = meta(); if (m.owner && !(m.dirty && m.later)) setMeta({ ...m, dirty: true, later: true }); };

// What should happen between this device's world and the online one: 'push', 'pull', 'same' or 'ask'.
// fresh means the world on this device has barely begun, so there is nothing to lose here. time is its age in seconds.
export async function compare(owner, fresh, time) {
  const c = await client(), { data, error } = await c.from('worlds').select('rev, info, updated_at').maybeSingle(); if (error) throw error;
  const m = meta(), mine = m.owner === owner; if (!data) { setMeta({ owner, rev: 0, dirty: true }); return { act: 'push' }; }
  const line = [data.info?.by, ...(data.info?.was || [])]; // the last few saves, newest first
  if (mine && m.sent && line.includes(m.sent)) { if (line[0] === m.sent) { m.rev = data.rev; m.was = line; } m.sent = null; m.dirty = !!m.later; setMeta(m); } // our last save, sent as the page closed, did arrive
  if (mine && m.rev === data.rev) return { act: m.dirty ? 'push' : 'same', cloud: data };
  // Only the last moments before this page closed never got sent, and play went on from there elsewhere: follow it, and keep ours as the spare.
  if (mine && m.dirty && m.was?.[0] && line.includes(m.was[0]) && Math.abs(time - (m.time ?? -1e9)) < 90) return { act: 'pull', spare: true, cloud: data };
  return { act: fresh || (mine && !m.dirty) ? 'pull' : 'ask', cloud: data };
}
export async function pull(owner) {
  const c = await client(), { data, error } = await c.from('worlds').select('data, rev, info').single(); if (error) throw error;
  return { text: data.data, done: time => setMeta({ owner, rev: data.rev, dirty: false, time, was: [data.info?.by, ...(data.info?.was || [])] }) };
}
// Saves online. Returns false if another device saved first. force replaces whatever is there.
// The page is closing: one plain request that can outlive it. The answer is worked out next time, in compare().
export function pushLast(owner, text, info) {
  let token; try { token = JSON.parse(get(AUTH)).access_token; } catch {} const m = meta(); if (busy || !token || m.owner !== owner || !m.rev || !m.dirty) return;
  const by = Math.random().toString(36).slice(2, 10), was = (m.was || []).filter(Boolean).slice(0, 10), body = JSON.stringify({ data: text, info: { ...info, by, was } }); if (body.length > 60000) return; setMeta({ ...m, dirty: true, later: false, sent: by });
  fetch(`${CLOUD.url}/rest/v1/worlds?rev=eq.${m.rev}`, { method: 'PATCH', keepalive: true, headers: { apikey: CLOUD.key, authorization: 'Bearer ' + token, 'content-type': 'application/json', prefer: 'return=minimal' }, body }).catch(() => {});
}
let busy = false;
export async function push(owner, text, info, force, time) {
  if (busy) return true; busy = true;
  try {
    const c = await client(), m = meta(), by = Math.random().toString(36).slice(2, 10), was = (force ? [] : m.owner === owner && m.was || []).filter(Boolean).slice(0, 10), row = { data: text, info: { ...info, by, was } }; let rev = m.owner === owner ? m.rev || 0 : 0;
    if (force) { const r = await c.from('worlds').select('rev').maybeSingle(); if (r.error) throw r.error; rev = r.data?.rev || 0; }
    setMeta({ owner, rev, dirty: true, later: false, sent: by, was, time: m.owner === owner ? m.time : undefined }); // still unsaved until the answer comes, which it won't if the page closes
    const r = rev ? await c.from('worlds').update(row).eq('rev', rev).select('rev') : await c.from('worlds').insert(row).select('rev');
    const now = meta(), ok = !r.error && r.data?.length;
    if (ok) { if (now.sent === by) setMeta({ ...now, rev: r.data[0].rev, sent: null, dirty: !!now.later, was: [by, ...was], time }); return true; }
    setMeta({ ...now, rev, dirty: true }); if (!r.error || r.error.code === '23505') return false; throw r.error;
  } catch (e) { const now = meta(); if (now.owner === owner) setMeta({ ...now, dirty: true }); throw e; } finally { busy = false; }
}

// ---------- rooms
export async function openRoom(fresh = false) { const c = await client(), { data, error } = await c.rpc('open_room', { fresh }); if (error) throw error; return data; }
export async function joinRoom(room) { const c = await client(), { data, error } = await c.rpc('join_room', { room }); if (error) throw error; return data; }
// One room as a plain pipe: send(message), onmessage, onstate(up). Another kind of connection only needs these.
export async function pipe(code) {
  const c = await client(); await c.realtime.setAuth();
  const ch = c.channel('room:' + code, { config: { private: true, broadcast: { self: false, ack: false } } });
  const p = { onmessage: null, onstate: null, up: false, sent: 0, got: 0,
    send(m) { if (!p.up) return false; p.sent++; ch.send({ type: 'broadcast', event: 'm', payload: m }); return true; },
    close() { p.onmessage = p.onstate = null; p.up = false; setTimeout(() => c.removeChannel(ch), 150); } };
  ch.on('broadcast', { event: 'm' }, e => { p.got++; p.onmessage?.(e.payload); });
  return new Promise((ok, no) => { let first = true; const t = setTimeout(() => { if (first) { first = false; c.removeChannel(ch); no(new Error('timeout')); } }, 12000);
    ch.subscribe(s => { p.up = s === 'SUBSCRIBED'; if (first && p.up) { first = false; clearTimeout(t); ok(p); } else if (first && s === 'CHANNEL_ERROR') { first = false; clearTimeout(t); c.removeChannel(ch); no(new Error('refused')); } else p.onstate?.(p.up); }); });
}
