// The Online panel: accounts, online saves and playing with a friend. main.js hands over what it needs in setup().
import * as C from './cloud.js'; import * as L from './relay.js'; import * as S from './sim.js'; import * as R from './rules.js'; import { CLOUD } from './config.js'; import { LocalHost } from './host.js'; import { CoopHost, GuestHost, guestId } from './coop.js';
let m, me = null, state = 'off', said = '', busy = '', pushAt = 0, clash = null, form = false, room = null, code = '', link = null, invited = '', bannerSig = '';
const here = () => !CLOUD.sites || CLOUD.sites.includes(location.hostname), saves = () => C.online() && here(), together = () => !!CLOUD.relay && here();
export const available = () => saves() || together();
// Things both players should hear about, whoever did them.
export const SHARED = new Set(['repair', 'found', 'gift', 'unseal', 'won', 'gen', 'helped', 'room']);
export function setup(ctx) { m = ctx; const q = new URLSearchParams(location.search).get('join'); if (q && together()) { invited = q.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); history.replaceState(null, '', location.pathname); } }
const WHY = { closed: 'No open world has that code. Check it, and ask your friend to keep their game open.', full: 'Someone else is already playing there.', taken: 'Could not open a room. Try again.', unreachable: 'Could not connect. Check your internet and try again.', version: 'One of you has an older version of the game. Refresh both pages.', none: 'Your friend’s game did not answer. Ask them to open it and tap Invite a friend.' };
const text = () => m.pack(m.state()), info = () => { const s = m.state(); return { stage: s.stage, mins: Math.round(s.time / 60), at: Date.now() }; }, fresh = () => m.state().time < 120 && m.state().stage === 0;
const again = () => m.redraw(), say = t => { said = t; again(); };
const task = async (name, fn) => { if (busy) return; busy = name; said = ''; again(); try { await fn(); } catch (e) { console.warn('online:', e?.message || e); said = e?.why ? WHY[e.why] : e?.code === 'confirm' ? 'Check your email to finish making the account, then sign in.' : C.why(e); } busy = ''; again(); };

// ---------- saves
export async function start() { if (!saves() || !C.hasSession()) return; try { me = await C.user(); if (me) await sync(); } catch { state = 'offline'; } again(); }
async function sync() {
  if (!me || m.remote() || room) return; state = 'checking'; const r = await C.compare(me.id, fresh(), m.state().time); if (m.remote() || room) return;
  if (r.act === 'pull') { if (r.spare) C.keep(text()); await take(); } else if (r.act === 'ask') { clash = r.cloud.info || {}; state = 'clash'; if (m.started()) m.show(choose); } else if (r.act === 'push') await put(); else state = 'saved';
}
async function take() { const w = await C.pull(me.id); if (!m.adopt(w.text)) { state = 'offline'; throw new Error('That online world could not be read'); } w.done(m.state().time); state = 'saved'; if (m.started()) m.toast('Your online world is here'); }
async function put(force) { pushAt = performance.now(); state = 'saving'; try { if (await C.push(me.id, text(), info(), force, m.state().time)) state = 'saved'; else { state = 'saved'; await sync(); } } catch (e) { state = 'offline'; if (force) throw e; } again(); }
export function saved() { if (!me || clash) return; C.touched(); if (performance.now() - pushAt > 60000) put(); }
const mins = n => n < 60 ? `${n} minutes` : `${Math.floor(n / 60)} h ${n % 60} min`, about = i => `${i.stage || 0} of ${R.REPAIRS.length} repairs, ${mins(i.mins || 0)} played`;
function choose() {
  if (!clash) return panel(); if (m.again('clash' + busy + said)) return; const { el, btn } = m, here = info(), pick = online => task('pick', async () => { C.keep(online ? text() : (await C.pull(me.id)).text); if (online) await take(); else await put(true); clash = null; m.close(); m.toast('Carry on. The other one is kept in Online settings.'); });
  m.sheet('Two worlds', 'This device and your account have different worlds. Which one do you want to carry on with? The other is kept as a spare on this device.', el('div', 'line', el('b', '', 'This device'), about(here)), el('div', 'line', el('b', '', 'Online'), about(clash)), said ? el('p', '', said) : null, el('div', 'row', btn('act', 'This device', () => pick(false), busy), btn('act', 'Online', () => pick(true), busy)));
}

// ---------- the panel
export function row() { if (!available()) return null; const { el, btn } = m; return el('div', 'line', together() ? 'Play together' : 'Online', btn('pick', m.remote() || room ? 'Playing' : 'Open', () => m.show(panel))); }
export function panel() {
  if (clash) return choose(); const { el, btn } = m; if (m.again(['net', me?.id, form, state, said, busy, code, !!room?.guest, m.remote(), !!C.kept(), !!link].join('|'))) return; const note = said || busy ? el('p', 'net', said || 'One moment…') : null;
  if (m.remote()) return m.sheet('Playing together', 'You are in your friend’s world. Your own world is safe and waiting. You have your own bag here. It and your skills are kept in this world for next time. Put things in a chest to share them.', el('div', 'row', btn('act', 'Go back to my world', () => leave('You are back in your own world'))));
  const field = (type, hint, auto) => { const i = document.createElement('input'); i.type = type; i.placeholder = i.ariaLabel = hint; i.autocomplete = auto; i.autocapitalize = 'none'; i.spellcheck = false; return i; };
  if (form && !me) {
    const old = m.sheetEl().querySelector('input[type=email]')?.value || '', mail = field('email', 'Email', 'username'), pass = field('password', 'Password, 8 or more characters', 'current-password'); mail.value = old;
    const go = fn => { const a = mail.value.trim(), b = pass.value; if (!a || b.length < 8) { note2.textContent = !a ? 'Type your email first.' : 'Use at least 8 characters for the password.'; return; } task('account', async () => { me = await fn(a, b); form = false; await sync(); }); }, note2 = el('p', 'net', said || (busy ? 'One moment…' : ''));
    const f = document.createElement('form'); f.append(mail, pass); f.onsubmit = e => { e.preventDefault(); go(C.signIn); };
    f.append(el('div', 'row', btn('act', 'Sign in', () => {}, busy), Object.assign(btn('act alt', 'Make account', () => go(C.signUp), busy), { type: 'button' })));
    return m.sheet('Save online', 'An account saves your world online, so you can carry on from any phone or computer. You can always play without one.', f, note2, el('small', '', 'Keep your password somewhere safe. There is no way to reset it yet.'));
  }
  const kids = [], alone = !saves();
  if (!together()) ; else if (code) kids.push(el('p', '', room?.guest ? 'Your friend is here.' : 'Send your friend this link, or tell them the code. Keep your game open.'), el('div', 'code', code), el('div', 'row', btn('act', navigator.share ? 'Send the link' : 'Copy the link', share), btn('act alt', 'Stop', () => { stop(); m.toast('You are playing on your own again'); again(); })), el('div', 'row', btn('act alt', 'Use a new code', () => task('room', async () => { stop(); await host(true); }), busy)));
  else { const c = field('text', 'Friend’s code', 'off'); c.maxLength = 8; c.className = 'codein'; c.autocapitalize = 'characters'; kids.push(el('p', '', 'Two players share one world. Each has their own bag and skills, and chests are shared. Your friend needs no account.'), el('div', 'row', btn('act', 'Invite a friend', () => task('room', () => host()), busy)), el('div', 'row', c, btn('act alt', 'Join', () => c.value.trim() ? task('room', () => enter(c.value)) : c.focus(), busy))); }
  if (note) kids.push(note); let sure = 0; if (me) kids.push(el('div', 'line', 'Online save', el('b', '', { saved: 'Saved', saving: 'Saving…', checking: 'Checking…', offline: 'Not reachable' }[state] || ''))); else if (!alone && !code) kids.push(el('div', 'line', 'Save your world online', btn('pick', 'Sign in', () => { form = true; said = ''; again(); })));
  if (C.kept() && !code) kids.push(el('div', 'line', 'Your spare world', btn('pick', 'Swap to it', () => { const now = text(); if (m.adopt(C.kept())) { C.keep(now); m.save(); if (me) put(); m.close(); m.toast('Swapped. The other one is the spare now.'); } })));
  if (!code && me) kids.push(el('small', 'who', me.email || ''), el('div', 'row', btn('act alt', 'Sign out', () => task('out', async () => { await put(); await C.signOut(); me = null; state = 'off'; }), busy), btn('act alt', 'Delete account', b => { if (!sure++) { b.textContent = 'Delete it for good?'; return; } task('out', async () => { await C.removeAccount(); me = null; state = 'off'; said = 'Your account and online save are gone. Your world is still on this device.'; }); }, busy)));
  m.sheet(together() ? 'Play together' : 'Online', '', ...kids);
}
async function share() { const url = location.origin + location.pathname + '?join=' + code; try { if (navigator.share) await navigator.share({ title: 'Cloudwick', text: 'Come and build in my world', url }); else { await navigator.clipboard.writeText(url); m.toast('Link copied'); } } catch (e) { if (e?.name !== 'AbortError') say(url); } }

// ---------- hosting
// main.js asks for a host whenever a world begins, so an open room carries on into it.
export const hostFor = s => { if (link && !m?.remote()) { room = new CoopHost(s, 'p1', link, told); return room; } return new LocalHost(s); };
async function host(freshCode) {
  let r = L.myRoom(freshCode), p; try { p = await L.pipe(r.code, 'host', r.key); } catch (e) { if (e.why !== 'taken') throw e; r = L.myRoom(true); p = await L.pipe(r.code, 'host', r.key); } if (m.remote()) return p.close(); link = p; code = r.code; p.onend = why => { stop(); m.toast(why === 'gone' ? 'Lost the connection, so the room is closed' : 'Your room is open in another tab', '', 4); again(); };
  p.onstate = up => banner(up ? '' : 'Reconnecting…'); room = new CoopHost(m.state(), 'p1', p, told); m.swap(room); }
function told(what) { m.toast(what === 'joined' ? 'Your friend is here' : 'Your friend has left'); if (what === 'left') m.save(); again(); }
function stop() { if (!room) return; const s = room.stop(); room = null; link = null; code = ''; banner(''); m.swap(new LocalHost(s)); m.save(); if (me) put(); }

// ---------- visiting
let guest = null;
async function enter(c) {
  c = c.toUpperCase().replace(/[^A-Z0-9]/g, ''); invited = ''; if (!/^[A-Z2-9]{6}$/.test(c)) return void (said = 'A code has six letters and numbers.'); if (code) stop();
  m.save(); if (me) await put(); const p = await L.pipe(c, 'guest', L.device()); let ok; const ready = new Promise(q => ok = q), g = guest = new GuestHost(guestId(await L.pass(L.device())), p, (what, why) => {
    if (what === 'ready') ok(true); else if (what === 'over') { ok(why); if (m.remote()) leave(WHY[why] || 'Your friend stopped playing together'); }
    else if (what === 'fresh' || what === 'back') { banner(''); m.repaint(); } else banner(what === 'paused' ? 'Your friend put the game down for a moment' : 'Looking for your friend…'); });
  g.hi(); const t = setInterval(() => g.hi(), 3000), got = await Promise.race([ready, new Promise(q => setTimeout(() => q('none'), 15000))]); clearInterval(t);
  if (got !== true) { if (!g.done) g.stop(); else p.close(); guest = null; said = WHY[got] || WHY.none; return; }
  p.onstate = up => { if (up) g.hi(); else banner('Reconnecting…'); }; p.onend = why => leave(why === 'gone' ? 'Lost touch with your friend, so you are back home' : 'You joined from another tab'); m.begin(g.state, g); m.close(); m.toast('You are in your friend’s world', '', 3);
}
function leave(words) { const g = guest; guest = null; if (g) { if (g.done) g.pipe.close(); else g.stop(); } banner(''); m.home(); m.close(); m.toast(words, '', 4); }

export function pause(on, secs = 0, closing) { if (guest && m.remote()) return guest.pause(on); if (room) room.pause(on); if (!me || clash) return; if (on) { if (!m.started()) return; if (closing) C.pushLast(me.id, text(), info()); else put(); } else if (!room && secs > 20) sync().catch(() => { state = 'offline'; }); }
export function closing() { if (guest && m.remote()) guest.pipe.send({ k: 'bye', from: guest.me }); else if (room) room.pipe.send({ k: 'zz' }); }
export function played() { if (clash) m.show(choose); else if (invited) { m.toast('Joining your friend…', '', 4); task('room', () => enter(invited)).then(() => said && m.show(panel)); } }
export const stats = () => { const p = guest?.pipe || link; return p && { sent: p.sent, got: p.got }; };
function banner(t) { if (t === bannerSig) return; bannerSig = t; let b = document.getElementById('net'); if (!b) { b = document.createElement('div'); b.id = 'net'; b.setAttribute('role', 'status'); document.body.append(b); } b.textContent = t; b.hidden = !t; }
