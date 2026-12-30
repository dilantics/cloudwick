// The Online panel: accounts, online saves and playing with a friend. main.js hands over what it needs in setup().
import * as C from './cloud.js'; import * as S from './sim.js'; import * as R from './rules.js'; import { CLOUD } from './config.js'; import { LocalHost } from './host.js'; import { CoopHost, GuestHost, guestId } from './coop.js';
let m, me = null, state = 'off', said = '', busy = '', pushAt = 0, clash = null, room = null, code = '', link = null, invited = '', bannerSig = '';
export const available = () => C.online() && (!CLOUD.sites || CLOUD.sites.includes(location.hostname));
// Things both players should hear about, whoever did them.
export const SHARED = new Set(['repair', 'found', 'gift', 'unseal', 'won', 'gen', 'helped', 'room', 'tool', 'sword']);
export function setup(ctx) { m = ctx; const q = new URLSearchParams(location.search).get('join'); if (q && available()) { invited = q.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); history.replaceState(null, '', location.pathname); } }
const text = () => m.pack(m.state()), info = () => { const s = m.state(); return { stage: s.stage, mins: Math.round(s.time / 60), at: Date.now() }; }, fresh = () => m.state().time < 120 && m.state().stage === 0;
const again = () => m.redraw(), say = t => { said = t; again(); };
const task = async (name, fn) => { if (busy) return; busy = name; said = ''; again(); try { await fn(); } catch (e) { console.warn('online:', e?.message || e); said = e?.code === 'confirm' ? 'Check your email to finish making the account, then sign in.' : C.why(e); } busy = ''; again(); };

// ---------- saves
export async function start() { if (!available() || !C.hasSession()) return; try { me = await C.user(); if (me) await sync(); } catch { state = 'offline'; } again(); }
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
export function row() { if (!available()) return null; const { el, btn } = m; return el('div', 'line', 'Online', btn('pick', m.remote() || room ? 'Playing together' : me ? 'Open' : 'Sign in', () => m.show(panel))); }
export function panel() {
  if (clash) return choose(); const { el, btn } = m; if (m.again(['net', me?.id, state, said, busy, code, !!room?.guest, m.remote(), !!C.kept(), !!link].join('|'))) return; const note = said || busy ? el('p', 'net', said || 'One moment…') : null;
  if (m.remote()) return m.sheet('Playing together', 'You are in your friend’s world. Your own world is safe and waiting. What you gather here stays here, and your skills are remembered for next time.', el('div', 'row', btn('act', 'Go back to my world', () => leave('You are back in your own world'))));
  const field = (type, hint, auto) => { const i = document.createElement('input'); i.type = type; i.placeholder = i.ariaLabel = hint; i.autocomplete = auto; i.autocapitalize = 'none'; i.spellcheck = false; return i; };
  if (!me) {
    const old = m.sheetEl().querySelector('input[type=email]')?.value || '', mail = field('email', 'Email', 'username'), pass = field('password', 'Password, 8 or more characters', 'current-password'); mail.value = old;
    const go = fn => { const a = mail.value.trim(), b = pass.value; if (!a || b.length < 8) { note2.textContent = !a ? 'Type your email first.' : 'Use at least 8 characters for the password.'; return; } task('account', async () => { me = await fn(a, b); await sync(); if (invited && !clash) await enter(invited); }); }, note2 = el('p', 'net', said || (busy ? 'One moment…' : ''));
    const form = document.createElement('form'); form.append(mail, pass); form.onsubmit = e => { e.preventDefault(); go(C.signIn); };
    form.append(el('div', 'row', btn('act', 'Sign in', () => {}, busy), Object.assign(btn('act alt', 'Make account', () => go(C.signUp), busy), { type: 'button' })));
    return m.sheet(invited ? 'Join your friend' : 'Play online', invited ? 'Sign in or make an account, and you will land in their world. Your own world stays as it is.' : 'An account saves your world online, so you can carry on from any phone or computer, and play with a friend. You can always play without one.', form, note2, el('small', '', 'Keep your password somewhere safe. There is no way to reset it yet.'));
  }
  const kids = [el('div', 'line', 'Online save', el('b', '', { saved: 'Saved', saving: 'Saving…', checking: 'Checking…', offline: 'Not reachable' }[state] || ''))];
  if (code) kids.push(el('h3', '', 'Play together'), el('p', '', room?.guest ? 'Your friend is here.' : 'Send your friend this link, or tell them the code. Keep your game open.'), el('div', 'code', code), el('div', 'row', btn('act', navigator.share ? 'Send the link' : 'Copy the link', share), btn('act alt', 'Stop', () => { stop(); m.toast('You are playing on your own again'); again(); })), el('div', 'row', btn('act alt', 'Use a new code', () => task('room', async () => { stop(); await host(true); }), busy)));
  else { const c = field('text', 'Friend’s code', 'off'); c.maxLength = 8; c.className = 'codein'; c.autocapitalize = 'characters'; kids.push(el('h3', '', 'Play together'), el('p', '', 'Two players share one world, with one bag between you.'), el('div', 'row', btn('act', 'Invite a friend', () => task('room', () => host()), busy)), el('div', 'row', c, btn('act alt', 'Join', () => c.value.trim() ? task('room', () => enter(c.value)) : c.focus(), busy))); }
  if (note) kids.push(note); let sure = 0;
  if (C.kept() && !code) kids.push(el('div', 'line', 'Your spare world', btn('pick', 'Swap to it', () => { const now = text(); if (m.adopt(C.kept())) { C.keep(now); m.save(); put(); m.close(); m.toast('Swapped. The other one is the spare now.'); } })));
  if (!code) kids.push(el('small', 'who', me.email || ''), el('div', 'row', btn('act alt', 'Sign out', () => task('out', async () => { await put(); await C.signOut(); me = null; state = 'off'; }), busy), btn('act alt', 'Delete account', b => { if (!sure++) { b.textContent = 'Delete it for good?'; return; } task('out', async () => { await C.removeAccount(); me = null; state = 'off'; said = 'Your account and online save are gone. Your world is still on this device.'; }); }, busy)));
  m.sheet('Online', '', ...kids);
}
async function share() { const url = location.origin + location.pathname + '?join=' + code; try { if (navigator.share) await navigator.share({ title: 'Cloudwick', text: 'Come and build in my world', url }); else { await navigator.clipboard.writeText(url); m.toast('Link copied'); } } catch (e) { if (e?.name !== 'AbortError') say(url); } }

// ---------- hosting
// main.js asks for a host whenever a world begins, so an open room carries on into it.
export const hostFor = s => { if (link && !m?.remote()) { room = new CoopHost(s, 'p1', link, told); return room; } return new LocalHost(s); };
async function host(freshCode) { const c = await C.openRoom(freshCode), p = await C.pipe(c); if (m.remote()) return p.close(); link = p; code = c; p.onstate = up => banner(up ? '' : 'Reconnecting…'); room = new CoopHost(m.state(), 'p1', p, told); m.swap(room); }
function told(what) { m.toast(what === 'joined' ? 'Your friend is here' : 'Your friend has left'); if (what === 'left') m.save(); again(); }
function stop() { if (!room) return; const s = room.stop(); room = null; link = null; code = ''; banner(''); m.swap(new LocalHost(s)); m.save(); if (me) put(); }

// ---------- visiting
let guest = null;
async function enter(c) {
  c = c.toUpperCase().replace(/[^A-Z0-9]/g, ''); invited = ''; const r = await C.joinRoom(c); if (r === 'wait') return void (said = 'Too many wrong codes. Try again in an hour.'); if (r === 'full') return void (said = 'That room is full.'); if (!r) return void (said = 'No open world has that code. Ask your friend to check it.');
  m.save(); await put(); const p = await C.pipe(r); let ok; const ready = new Promise(q => ok = q), g = guest = new GuestHost(guestId(me.id), p, (what, why) => {
    if (what === 'ready') ok(true); else if (what === 'over') { ok(why); if (m.remote()) leave({ version: 'One of you has an older version. Refresh both pages.', full: 'Someone else is already playing there.' }[why] || 'Your friend stopped playing together'); }
    else if (what === 'fresh' || what === 'back') { banner(''); m.repaint(); } else banner(what === 'paused' ? 'Your friend put the game down for a moment' : 'Looking for your friend…'); });
  g.hi(); const t = setInterval(() => g.hi(), 3000), got = await Promise.race([ready, new Promise(q => setTimeout(() => q('none'), 15000))]); clearInterval(t);
  if (got !== true) { if (!g.done) g.stop(); else p.close(); guest = null; said = { version: 'One of you has an older version of the game. Refresh both pages.', full: 'Someone else is already playing there.' }[got] || 'Your friend’s game is not open right now. Ask them to open it and tap Invite a friend.'; return; }
  p.onstate = up => { if (up) g.hi(); else banner('Reconnecting…'); }; m.begin(g.state, g); m.close(); m.toast('You are in your friend’s world', '', 3);
}
function leave(words) { const g = guest; guest = null; if (g) { if (g.done) g.pipe.close(); else g.stop(); } banner(''); m.home(); m.close(); m.toast(words, '', 4); }

export function pause(on, secs = 0, closing) { if (guest && m.remote()) return guest.pause(on); if (room) room.pause(on); if (!me || clash) return; if (on) { if (!m.started()) return; if (closing) C.pushLast(me.id, text(), info()); else put(); } else if (!room && secs > 20) sync().catch(() => { state = 'offline'; }); }
export function closing() { if (guest && m.remote()) guest.pipe.send({ k: 'bye', from: guest.me }); else if (room) room.pipe.send({ k: 'zz' }); }
export function played() { if (clash) m.show(choose); else if (invited) { if (me) task('room', () => enter(invited)).then(() => said && m.show(panel)); else m.show(panel); } }
export const stats = () => { const p = guest?.pipe || link; return p && { sent: p.sent, got: p.got }; };
function banner(t) { if (t === bannerSig) return; bannerSig = t; let b = document.getElementById('net'); if (!b) { b = document.createElement('div'); b.id = 'net'; b.setAttribute('role', 'status'); document.body.append(b); } b.textContent = t; b.hidden = !t; }
