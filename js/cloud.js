// Accounts and online saves. Nothing here loads until someone signs in. Playing together does not use any of it: see relay.js.
// The save on this device always comes first; the online copy follows it.
import { CLOUD } from './config.js'; import * as W from './worlds.js';
const AUTH = 'cloudwick.auth';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } };
export const online = () => !!(CLOUD.url && CLOUD.key), hasSession = () => online() && !!get(AUTH);

let lib = null;
export function client() {
  return lib ||= new Promise((ok, no) => {
    const s = document.createElement('script'); s.src = new URL('./vendor/supabase.js', import.meta.url); s.onerror = () => { lib = null; s.remove(); no(new Error('offline')); };
    s.onload = () => ok(window.supabase.createClient(CLOUD.url, CLOUD.key, {
      auth: { storageKey: AUTH, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
      // Small requests may finish after the page closes, so leaving the game still saves.
      global: { fetch: (u, o = {}) => fetch(u, { ...o, keepalive: typeof o.body === 'string' && o.body.length < 60000 }) },
    })); document.head.append(s);
  });
}
// Plain words for what went wrong.
export function why(e) {
  const c = e?.code || '', m = e?.message || '';
  if (c === 'user_already_exists' || c === 'email_exists' || /already registered/i.test(m)) return 'That username is taken. If it is yours, tap Sign in.';
  if (c === 'invalid_credentials' || /invalid login/i.test(m)) return 'That username and password do not match.';
  if (c === 'weak_password' || /password should/i.test(m)) return 'Use a longer password, at least 8 characters.';
  if (c === 'email_address_invalid' || /validate email/i.test(m)) return 'That username does not work here. Try another one.';
  if (c === 'over_request_rate_limit' || e?.status === 429) return 'Too many tries. Wait a few minutes.';
  if (/too many worlds/i.test(m)) return 'Your account has no room for another world. Delete one first.';
  if (c === 'signup_disabled') return 'New accounts are closed right now.';
  return 'Could not reach the online service. Your worlds are still saved on this device.';
}
export async function user() { if (!hasSession()) return null; const c = await client(), { data } = await c.auth.getSession(); return data.session?.user || null; }
// Players have a username and no email. The service wants an address, so it gets one made from the username, where no mail is ever sent.
const address = name => name.toLowerCase() + '@dilantics.github.io';
export const okName = n => /^[a-z0-9_]{3,16}$/i.test(n);
// Who is signed in, known at once and without the internet.
export const userId = () => { try { return online() && JSON.parse(get(AUTH)).user.id || null; } catch { return null; } };
export async function signUp(name, password) { const c = await client(), { data, error } = await c.auth.signUp({ email: address(name), password, options: { data: { name } } }); if (error) throw error; if (!data.session) throw Object.assign(new Error('confirm'), { code: 'confirm' }); return data.user; }
export async function signIn(name, password) { const c = await client(), { data, error } = await c.auth.signInWithPassword({ email: address(name), password }); if (error) throw error; return data.user; }
export async function signOut() { const c = await client(); await c.auth.signOut({ scope: 'local' }); }
export async function removeAccount(owner) { const c = await client(), { error } = await c.rpc('delete_me'); if (error) throw error; for (const w of [...W.all(), ...W.all(true)]) if (w.owner === owner) w.gone ? W.drop(w.id) : W.mark(w.id, { owner: undefined, rev: undefined, was: undefined, sent: undefined, dirty: true }); await signOut(); }

// ---------- online saves
// Each world in the list (worlds.js) remembers the online revision it came from, so a newer one from another device is noticed.
export async function list() { const c = await client(), { data, error } = await c.from('worlds').select('id, rev, info, gone').limit(200); if (error) throw error; return data; }
const lineOf = i => [i?.by, ...(Array.isArray(i?.was) ? i.was : [])].filter(Boolean).slice(0, 11), rand = () => Math.random().toString(36).slice(2, 10);
// What should happen to a world that is on this device, given its online line: 'push', 'pull', 'same', 'drop' or 'fork' when it went on in both places.
export function decide(id, owner, row, playing) {
  const m = W.world(id); if (!row) { W.mark(id, { owner, rev: 0, sent: undefined, was: undefined }); return 'push'; }
  if (row.gone) { if (!m.dirty && !playing) return 'drop'; W.mark(id, { owner, rev: row.rev, dirty: true }); return 'push'; }
  const line = lineOf(row.info); if (m.sent && line.includes(m.sent)) { if (line[0] === m.sent) { m.rev = row.rev; m.was = line; } m.dirty = !!m.later; W.mark(id, { rev: m.rev, was: m.was, dirty: m.dirty, sent: undefined }); } // our last save, sent as the page closed, did arrive
  if (m.rev === row.rev) return m.dirty ? 'push' : 'same'; if (!m.dirty) return 'pull';
  // Only the last moments before this page closed never got sent, and play went on from there elsewhere: follow it.
  return m.was?.[0] && line.includes(m.was[0]) && Math.abs((m.t ?? 0) - (m.time ?? -1e9)) < 90 ? 'pull' : 'fork';
}
export async function pull(id) { const c = await client(), { data, error } = await c.from('worlds').select('data, rev, info').eq('id', id).single(); if (error) throw error; return data; }
// Notes that this device now has exactly what is online.
export const same = (id, owner, d) => W.mark(id, { owner, rev: d.rev, dirty: false, later: false, sent: undefined, was: lineOf(d.info), time: W.world(id)?.t, name: W.clean(d.info?.name) || W.world(id)?.name });
const row = (m, text, by, was) => ({ data: text, info: { name: m.name, stage: m.stage || 0, six: m.six, mins: m.mins || 0, at: m.at || 0, by, was }, gone: false });
// The page is closing: one plain request that can outlive it. The answer is worked out next time, in decide().
let lastAt = 0;
export function pushLast(owner, id, text) {
  if (Date.now() - lastAt < 10000 && W.world(id)?.sent) return; // asked just before, and once is enough
  let token; try { token = JSON.parse(get(AUTH)).access_token; } catch {} const m = W.world(id); if (!m || busy.has(id) || !token || m.owner !== owner || !m.rev || !m.dirty) return;
  const by = rand(), body = JSON.stringify(row(m, text, by, (m.was || []).slice(0, 10))); if (body.length > 60000) return; lastAt = Date.now(); W.mark(id, { later: false, sent: by });
  fetch(`${CLOUD.url}/rest/v1/worlds?id=eq.${id}&rev=eq.${m.rev}`, { method: 'PATCH', keepalive: true, headers: { apikey: CLOUD.key, authorization: 'Bearer ' + token, 'content-type': 'application/json', prefer: 'return=minimal' }, body }).catch(() => {});
}
const busy = new Set();
// A save went out as the page was closing, and whether it arrived is not known yet. list() and decide() find out.
export const pending = id => !busy.has(id) && !!W.world(id)?.sent;
// Saves one world online. Returns false if another device saved it first.
export async function push(owner, id, text) {
  if (busy.has(id)) return true; busy.add(id);
  try {
    const c = await client(), m = W.world(id); if (!m || text == null) return true; const by = rand(), mine = m.owner === owner, rev = mine && m.rev || 0, was = (mine && m.was || []).slice(0, 10), t = m.t, r0 = row(m, text, by, was);
    W.mark(id, { owner, rev, dirty: true, later: false, sent: by }); // still unsaved until the answer comes, which it won't if the page closes
    const { gone, ...first } = r0, r = rev ? await c.from('worlds').update(r0).eq('id', id).eq('rev', rev).select('rev') : await c.from('worlds').insert({ id, ...first }).select('rev');
    if (!r.error && r.data?.length) { const now = W.world(id); if (now?.sent === by) W.mark(id, { rev: r.data[0].rev, sent: undefined, dirty: !!now.later, was: [by, ...was], time: t }); return true; }
    if (!r.error || r.error.code === '23505') return false; W.mark(id, { sent: undefined }); throw r.error;
  } finally { busy.delete(id); }
}
export async function remove(id) { const c = await client(), { error } = await c.from('worlds').update({ data: '', info: {}, gone: true }).eq('id', id); if (error) throw error; }
