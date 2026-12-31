// The Online panel: accounts, online saves and playing with a friend. main.js hands over what it needs in setup().
import * as C from './cloud.js'; import * as W from './worlds.js'; import * as L from './relay.js'; import * as S from './sim.js'; import * as R from './rules.js'; import { CLOUD } from './config.js'; import { LocalHost } from './host.js'; import { CoopHost, GuestHost, guestId } from './coop.js';
let m, me = null, state = 'off', said = '', busy = '', pushAt = 0, form = false, naming = null, sure = null, more = null, typed = null, pick = null, page = 'home', checking = null, room = null, code = '', link = null, invited = '', bannerSig = '', okAt = 0;
const here = () => !CLOUD.sites || CLOUD.sites.includes(location.hostname), saves = () => C.online() && here(), together = () => !!CLOUD.relay && here();
export const available = () => saves() || together();
// Things both players should hear about, whoever did them.
export const SHARED = new Set(['repair', 'found', 'gift', 'unseal', 'won', 'gen', 'helped', 'room']);
export function setup(ctx) { m = ctx; const q = new URLSearchParams(location.search).get('join'); if (q && together()) { invited = q.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); history.replaceState(null, '', location.pathname); } }
const WHY = { closed: 'No open world has that code. Check it, and ask your friend to keep their game open.', full: 'Someone else is already playing there.', taken: 'Could not open a room. Try again.', unreachable: 'Could not connect. Check your internet and try again.', version: 'One of you has an older version of the game. Refresh both pages.', none: 'Your friend’s game did not answer. Ask them to open it and tap Invite a friend.' };
const text = () => m.pack(m.state()), textOf = id => id === W.current() && !m.remote() ? text() : W.text(id), EVERY = 60000, IDLE = 5 * 60000; // how often a world goes online, and how often if nobody did anything
const again = () => m.redraw(), say = t => { said = t; again(); };
const task = async (name, fn) => { if (busy) return; busy = name; said = ''; again(); try { await fn(); } catch (e) { console.warn('online:', e?.message || e); said = e?.why ? WHY[e.why] : e?.code === 'confirm' ? 'New accounts are not switched on yet. Try again later.' : C.why(e); } busy = ''; again(); };

// ---------- names
// Signed in, your username is your name. Without an account you can pick one, kept on this device.
export const nameOf = u => W.nameOf(u?.user_metadata?.name) || W.nameOf(u?.email?.split('@')[0]);
function call(n) { n = W.nameOf(n); if (n === W.myName()) return; W.callMe(n); if (room) { const p = m.state().players.p1; if (n) p.name = n; else delete p.name; } }
const friend = () => m.state().players[room?.guest]?.name || 'Your friend';
// Who you are in a friend's world: your account if you are signed in, or else this browser.
async function identity() { const here = guestId(await L.pass(L.device())), id = saves() && C.userId(); return id ? [guestId(await L.pass('account ' + id)), here] : [here]; }

// ---------- saves
export async function start() { if (!saves() || !C.hasSession()) return; try { me = await C.user(); if (me) { call(nameOf(me)); await sync(); } else state = 'offline'; } catch { state = 'offline'; } again(); }
// Goes through every world once: sends what is new here, fetches what is new there. One at a time, and never two rounds at once.
const sync = () => checking ||= round().finally(() => { checking = null; again(); });
async function round() {
  if (!me || m.remote()) return; const owner = me.id, here = () => me?.id === owner && !m.remote(); state = 'checking'; const l0 = looks(m.state()); const rows = new Map((await C.list()).map(r => [r.id, r])); let trouble = null, copied = null; if (!here()) return;
  const now = W.current(), cur = now && W.world(now), live = [...rows.values()].filter(r => !r.gone && !W.world(r.id)), only = cur && !cur.owner && W.all().length === 1 && live.length && !room && m.state().time < 120 && m.state().stage === 0; // a world that has barely begun on a new device gives way to the ones from the account
  for (const w of W.all(true)) if (w.owner === owner) { await C.remove(w.id); if (!here()) return; W.drop(w.id); rows.delete(w.id); }
  for (const r of live) { const d = await C.pull(r.id); if (!here()) return; if (d.data && !W.world(r.id)) { W.add(d.data, { name: r.info?.name, at: r.info?.at || 0, stage: r.info?.stage, six: r.info?.six, mins: r.info?.mins }, r.id); C.same(r.id, owner, d); } }
  if (!now && !m.started()) { const best = W.all()[0]; if (best) open(best.id, true); }
  if (only) { const best = W.all().find(w => w.id !== now); if (best) { W.drop(now); open(best.id, true); } }
  for (const { id } of W.all()) {
    const w = W.world(id); if (!w || (w.owner && w.owner !== owner)) continue; const mine = id === W.current(); let what = w.owner ? C.decide(id, owner, rows.get(id), mine) : 'push'; if (what === 'pull' && mine && room) what = 'fork'; // never swap a world under a friend's feet
    try {
      if (what === 'fork') { const d = await C.pull(id); if (!here()) return; const c = W.fork(id); if (id === now) { m.save(); copied = W.world(c).name; } W.replace(id, d.data, d.info); C.same(id, owner, d); await send(c); }
      else if (what === 'pull') { const d = await C.pull(id); if (!here()) return; if (mine && id === W.current()) { if (!m.adopt(d.data)) throw new Error('That online world could not be read'); if (m.started()) m.toast('Your world from your other device is here'); } else W.replace(id, d.data, d.info); C.same(id, owner, d); }
      else if (what === 'drop') W.drop(id); else if (what === 'push') await send(id);
    } catch (e) { trouble = e; } if (!here()) return;
  }
  pushAt = performance.now(); if (trouble) { state = 'offline'; throw trouble; } state = 'saved'; okAt = Date.now(); looked = l0; if (copied) m.toast('This world was also played somewhere else. Both are in your list now.', copied, 5);
}
const send = async id => { if (!await C.push(me.id, id, textOf(id))) throw new Error('saved somewhere else at the same moment'); };
// What a player would notice: who stands where, what they carry, what stands in the world. Clocks and growing plants alone are no reason to save online.
let looked = ''; const looks = s => JSON.stringify([W.current(), s.stage, s.tool, s.sword, s.inv, s.stats, Object.keys(s.tiles).length, Object.keys(s.machines).length, Object.values(s.players).map(p => [p.x.toFixed(1), p.y.toFixed(1), p.own?.inv, p.skills])]);
async function put(id = W.current(), written) { if (!me || !id) return; pushAt = performance.now(); const l = id === W.current() ? looks(m.state()) : ''; state = 'saving'; try { if (C.pending(id)) { await sync(); return again(); } const ok = await C.push(me.id, id, written ?? textOf(id)); state = 'saved'; if (!ok) await sync(); else if (id === W.current() && !W.world(id)?.sent) { okAt = Date.now(); looked = l; } } catch { state = 'offline'; } again(); }
// The Save now button: true once this world is online as it is now, false if it could not be, null if nobody is signed in.
const mine1 = () => { const w = W.world(W.current()); return !!me && !m.remote() && !!w && (!w.owner || w.owner === me.id); };
export async function saveNow() { if (!mine1()) return null; await checking?.catch(() => {}); const t = Date.now(); for (let n = 0; n < 6; n++) { await put(); if (okAt >= t) return true; if (state === 'offline' || !mine1()) return false; await new Promise(r => setTimeout(r, 500)); } return false; }
// Whether the page may close without asking. What was saved online a few seconds ago is close enough.
export const unsaved = () => mine1() && Date.now() - okAt > 15000 && looks(m.state()) !== looked;
export const lastWord = () => { const id = W.current(); if (mine1()) C.pushLast(me.id, id, text()); };
export const online = () => !saves() ? null : { at: okAt, name: me && nameOf(me), other: !!me && !mine1(), away: state === 'offline' || (!me && C.hasSession()), busy: state === 'saving' || state === 'checking' };
export const hostName = () => m.state().players.p1?.name || '';
// Called each time the world is written down on this device. The same text goes online a moment later, so no frame has to do both.
export function saved(kept) {
  const now = performance.now(); if (!me || checking || now - pushAt <= EVERY || !mine1()) return; const l = looks(m.state()), id = W.current(); if (l === looked && state === 'saved' && now - pushAt <= IDLE) return; pushAt = now;
  setTimeout(() => { if (me && !m.remote() && W.current() === id) put(id, kept ? W.text(id) : undefined); }, 300);
}

// ---------- the list of worlds
const mins = n => n < 60 ? `${n} min` : `${Math.floor(n / 60)} h ${n % 60} min`, about = w => { if (w.mins == null) try { const o = JSON.parse(W.text(w.id)), s = o.s; w.stage = s.stage; w.six = o.rev >= 14 ? 1 : undefined; w.mins = Math.round(s.time / 60); } catch {} const n = W.rungs(w), up = n - R.WON; return `${up < 0 ? `${n} of ${R.WON} repairs` : up ? `Beacon lit, ${up} of ${R.REPAIRS.length - R.WON} upgrades` : 'Beacon lit'}, ${mins(w.mins || 0)}`; };
// Opens another world. The one that was open is already written down.
const readable = id => { if (m.reads(W.text(id))) return true; m.toast('It was saved by a newer version of the game. Refresh the page, then open it.', 'Refresh to play this world', 6); return false; };
function open(id, quiet) { if (room) stop(); W.choose(id); m.home(); if (!quiet) { m.close(); m.toast('', W.world(id)?.name || ''); } }
export function addWorld(state, name, kind) { if (W.all().length >= W.MOST) return false; m.save(); put(); if (room) stop(); W.choose(W.add(null, { name, class: kind || undefined })); m.begin(state); if (kind) m.send({ t: 'class', skill: kind }); m.play(); m.save(); put(); return true; }
function erase(id) { const mine = id === W.current(), was = W.world(id); if (mine && room) stop(); W.bin(id); if (mine) { const next = W.all()[0]; if (next) W.choose(next.id); m.home(); m.save(); } if (me && was.owner === me.id) task('bin', sync); m.toast(`${was.name} is gone`); }
const account = () => { form = true; said = ''; m.show(panel); if (!me && C.hasSession()) start(); };
// The title screen: Play carries on where you left off, World select has every world as a card with a new one and the account, Join a world takes a friend's code. Returns true on the first page.
export function menu(box) {
  const { el, btn, img } = m, l = W.all(), now = W.current(), home = page === 'home', full = l.length >= W.MOST;
  const sig = ['menu', page, naming, sure, more, pick, busy, state, me?.id, C.hasSession(), now, JSON.stringify(l.map(w => [w.id, w.name, w.mins, w.stage, w.class, me && w.owner === me.id && !w.dirty]))].join('|'); if (box.dataset.sig === sig) return home; box.dataset.sig = sig;
  const name = (hint, was, done, label, ...extra) => { const i = document.createElement('input'); i.type = 'text'; i.placeholder = i.ariaLabel = hint; i.maxLength = W.LONG; i.value = typed ?? was; i.autocomplete = 'off'; i.oninput = () => { typed = i.value; }; const f = document.createElement('form'); f.onsubmit = e => { e.preventDefault(); const n = W.clean(i.value); typed = null; done(n); }; f.append(i, ...extra, el('div', 'row', btn('act', label, () => {}), Object.assign(btn('act alt', 'Never mind', () => { reset(); if (!l.length) page = 'home'; }), { type: 'button' }))); return f; };
  const play = (id, word) => { const b = btn('act', word, () => { sure = more = null; if (id !== now) { if (!readable(id)) return; open(id, true); } m.play(); }); return b; };
  const card = w => {
    if (naming === w.id) return el('div', 'world card', name('Name', w.name, n => { if (n && n !== w.name) { W.mark(w.id, { name: n, dirty: true, later: true }); if (me) put(w.id); } reset(); }, 'Save'));
    const on = w.id === now, far = w.owner && w.owner !== me?.id, C = R.CLASSES?.[w.class], dots = btn('dots', '⋯', () => { more = more === w.id ? null : w.id; sure = null; }); dots.ariaLabel = `Rename or delete ${w.name}`; dots.ariaExpanded = more === w.id;
    return el('div', 'world card' + (on ? ' on' : ''), el('div', '', el('b', '', w.name), el('small', '', (C ? C.name + '. ' : '') + about(w)), me ? el('small', '', far ? 'Belongs to another account' : w.owner && w.rev && !w.dirty ? 'Saved online' : 'Not online yet') : null), dots, play(w.id, on ? 'Continue' : 'Play'),
      more === w.id ? el('div', 'row', btn('pick', 'Rename', () => { reset(); naming = w.id; }), btn('pick', sure === w.id ? 'Delete it for good?' : 'Delete', () => { if (sure !== w.id) { sure = w.id; return; } reset(); erase(w.id); })) : null); };
  const make = () => {
    const picks = R.CLASSES ? [el('p', '', 'What does Wick do best?'), el('div', 'classes', ...Object.entries(R.CLASSES).map(([k, C]) => { const b = btn('pick', '', () => { pick = k; }); b.type = 'button'; b.ariaPressed = pick === k; b.append(img(k), el('b', '', C.name)); return b; })), el('small', 'does', pick ? `${R.CLASSES[pick].line} Starts with: ${R.CLASSES[pick].start.toLowerCase()}.` : 'Pick one. You can still learn everything else.')] : [];
    return el('div', 'world card new', el('h2', '', 'New world'), name('Name of the new world', W.fresh(), n => { if (R.CLASSES && !pick) { typed = n; delete box.dataset.sig; return; } const c = pick; reset(); addWorld(S.newWorld(), n, c); }, 'Start it', ...picks)); };
  if (home) {
    const last = l.find(w => w.id === now) || l[0], begin = () => { if (last) { if (last.id !== now) { if (!readable(last.id)) return; open(last.id, true); } m.play(); } else if (R.CLASSES) { page = 'worlds'; naming = 'new'; } else m.play(); };
    const b = Object.assign(btn('big', 'Play', begin), { id: 'play' }); if (l.length > 1) b.append(el('small', '', last.name));
    const back = !me && C.hasSession() && saves(), who = !saves() ? null : btn(me || back ? 'plain who' : 'big two who', me ? nameOf(me) : back ? (state === 'offline' ? 'Your account' : 'Signing in…') : 'Sign in', account); if (who && (me || back)) who.append(el('small', '', { saved: 'Signed in, worlds saved online', offline: 'Online saves are not reachable right now' }[state] || 'Checking your worlds…'));
    box.replaceChildren(el('div', 'home', b, btn('big two', 'World select', () => { reset(); page = 'worlds'; }), together() ? btn('big two', 'Join a world', () => { form = false; said = ''; m.show(panel); }) : null, who)); return home;
  }
  const foot = naming === 'new' ? null : el('div', 'foot', btn('act', full ? `${W.MOST} worlds is the most` : 'New world', () => { reset(); naming = 'new'; }, full),
    el('div', 'row', btn('plain', 'Back', () => { reset(); page = 'home'; }), saves() ? btn('plain', me ? nameOf(me) : 'Sign in', account) : null));
  const top = box.querySelector('.list')?.scrollTop || 0, list = el('div', 'list', ...(naming === 'new' ? [make()] : l.length ? [...l].sort((a, b) => (b.id === now) - (a.id === now)).map(card) : [el('p', 'none', 'No worlds here yet.')])); box.replaceChildren(...[list, foot].filter(Boolean)); list.scrollTop = top; return home;
}
export const reset = () => { naming = sure = more = typed = pick = null; };

// ---------- the panel
// Whether the worlds are saved, and the ways out of the account.
function mine(out) {
  const { el, btn } = m; let sure = 0; const l = [el('div', 'line', 'Online saves', el('b', '', { saved: 'Saved', saving: 'Saving…', checking: 'Checking…', offline: 'Not reachable' }[state] || ''))];
  if (out) l.push(el('small', 'who', 'Signed in as ' + nameOf(me)), el('div', 'row', btn('act alt', 'Sign out', () => task('out', async () => { await put(); await C.signOut(); me = null; state = 'off'; }), busy), btn('act alt', 'Delete account', b => { if (!sure++) { b.textContent = 'Delete it for good?'; return; } task('out', async () => { await C.removeAccount(me.id); me = null; state = 'off'; said = 'Your account and online saves are gone. Your worlds are still on this device.'; }); }, busy)));
  return l;
}
export function row() { if (!available()) return ''; const { el, btn } = m; return el('div', 'line', together() ? 'Play together' : 'Online', btn('pick', m.remote() || room ? 'Playing' : 'Open', () => { form = false; m.show(panel); })); }
export function panel() {
  const { el, btn } = m; if (m.again(['net', me?.id, form, state, said, busy, code, !!room?.guest, m.remote(), !!link].join('|'))) return; const note = said || busy ? el('p', 'net', said || 'One moment…') : null;
  if (m.remote()) return m.sheet('Playing together', 'You are in your friend’s world. Your own world is safe and waiting. You have your own bag here. It and your skills are kept in this world for next time. Put things in a chest to share them.', el('div', 'row', btn('act', 'Go back to my world', () => leave('You are back in your own world'))));
  const field = (type, hint, auto) => { const i = document.createElement('input'); i.type = type; i.placeholder = i.ariaLabel = hint; i.autocomplete = auto; i.autocapitalize = 'none'; i.spellcheck = false; return i; };
  if (form && !me) {
    const old = m.sheetEl().querySelector('.user')?.value || '', oldPass = m.sheetEl().querySelector('input[type=password]')?.value || '', mail = Object.assign(field('text', 'Username', 'username'), { className: 'user', maxLength: 16 }), pass = field('password', 'Password, 8 or more characters', 'current-password'); mail.value = old; pass.value = oldPass;
    const go = fn => { const a = mail.value.trim(), b = pass.value; if (!C.okName(a) || b.length < 8) { note2.textContent = !C.okName(a) ? 'A username has 3 to 16 letters, numbers or _.' : 'Use at least 8 characters for the password.'; return; } task('account', async () => { me = await fn(a, b); form = !m.started(); pushAt = 0; call(nameOf(me)); await sync(); }); }, note2 = el('p', 'net', said || (busy ? 'One moment…' : ''));
    const f = document.createElement('form'); f.append(mail, pass); f.onsubmit = e => { e.preventDefault(); go(C.signIn); };
    f.append(el('div', 'row', btn('act', 'Sign in', () => {}, busy), Object.assign(btn('act alt', 'Make account', () => go(C.signUp), busy), { type: 'button' })));
    return m.sheet('Save online', 'An account saves your worlds online, so you can carry on from any phone or computer. You can always play without one.', f, note2, el('small', '', 'Your friends see your username over your head. Keep your password somewhere safe, because there is no way to reset it.'));
  }
  if (form && me) return m.sheet('Your account', 'Your worlds are saved online every minute while you play. Sign in with the same username on another phone or computer to carry on there.', ...mine(true), note);
  if (!m.started() && !me) {
    const c = field('text', 'Friend’s code', 'off'), i = field('text', 'Your name', 'nickname'); c.maxLength = 8; c.className = 'codein'; c.autocapitalize = 'characters'; i.maxLength = 16; i.className = 'myname'; i.value = W.myName(); i.onchange = () => call(i.value);
    return m.sheet('Join a world', 'Your friend gets a code from “Invite a friend” in their settings. You have your own bag there, and your own worlds stay as they are.', el('div', 'line', 'Your name', i), el('div', 'row', c, btn('act', 'Join', () => c.value.trim() ? task('room', () => enter(c.value)) : c.focus(), busy)), note);
  }
  const kids = [], alone = !saves();
  if (!together()) ; else if (code) kids.push(el('p', '', room?.guest ? friend() + ' is here.' : 'Send your friend this link, or tell them the code. Keep your game open.'), el('div', 'code', code), el('div', 'row', btn('act', navigator.share ? 'Send the link' : 'Copy the link', share), btn('act alt', 'Stop', () => { stop(); m.toast('You are playing on your own again'); again(); })), el('div', 'row', btn('act alt', 'Use a new code', () => task('room', async () => { stop(); await host(true); }), busy)));
  else { const c = field('text', 'Friend’s code', 'off'); c.maxLength = 8; c.className = 'codein'; c.autocapitalize = 'characters'; kids.push(el('p', '', 'Two players share one world. Each has their own bag and skills, and chests are shared. Your friend needs no account, but with one their things follow them to any device.'), el('div', 'row', m.started() ? btn('act', 'Invite a friend', () => task('room', () => host()), busy) : 'To invite a friend, open your world first. The button is in its settings.'), el('div', 'row', c, btn('act alt', 'Join', () => c.value.trim() ? task('room', () => enter(c.value)) : c.focus(), busy))); }
  if (together() && !me) { const i = field('text', 'Your name', 'nickname'); i.maxLength = 16; i.className = 'myname'; i.value = W.myName(); i.onchange = () => call(i.value); kids.unshift(el('div', 'line', 'Your name', i)); }
  const known = Object.values(m.state().guests || {}).map(p => p.name).filter(Boolean); if (known.length) kids.push(el('small', 'who', `This world keeps the bag and skills of ${known.slice(-6).join(', ')} for next time.`));
  if (note) kids.push(note); if (me) kids.push(...mine(!code)); else if (!alone && !code) kids.push(el('div', 'line', 'Save your worlds online', btn('pick', 'Sign in', () => { form = true; said = ''; again(); })));
  m.sheet(together() ? 'Play together' : 'Online', '', ...kids);
}
async function share() { const url = location.origin + location.pathname + '?join=' + code; try { if (navigator.share) await navigator.share({ title: 'Skywick', text: 'Come and build in my world', url }); else { await navigator.clipboard.writeText(url); m.toast('Link copied'); } } catch (e) { if (e?.name !== 'AbortError') say(url); } }

// ---------- hosting
// main.js asks for a host whenever a world begins, so an open room carries on into it.
export const hostFor = s => { if (link && !m?.remote()) { room = new CoopHost(s, 'p1', link, told); return room; } return new LocalHost(s); };
async function host(freshCode) {
  let r = L.myRoom(freshCode), p; try { p = await L.pipe(r.code, 'host', r.key); } catch (e) { if (e.why !== 'taken') throw e; r = L.myRoom(true); p = await L.pipe(r.code, 'host', r.key); } if (m.remote()) return p.close(); link = p; code = r.code; p.onend = why => { stop(); m.toast(why === 'gone' ? 'Lost the connection, so the room is closed' : 'Your room is open in another tab', '', 4); again(); };
  p.onstate = up => banner(up ? '' : 'Reconnecting…'); room = new CoopHost(m.state(), 'p1', p, told); if (W.myName()) m.state().players.p1.name = W.myName(); m.swap(room); }
let gone = null; function told(what) { const n = what === 'joined' ? friend() : m.state().guests?.[gone]?.name || 'Your friend'; if (what === 'joined') gone = room.guest; m.toast(what === 'joined' ? n + ' is here' : n + ' has left'); if (what === 'left') m.save(); again(); }
function stop() { if (!room) return; const s = room.stop(); room = null; link = null; code = ''; banner(''); m.swap(new LocalHost(s)); m.save(); if (me) put(); }

// ---------- visiting
let guest = null;
async function enter(c) {
  c = c.toUpperCase().replace(/[^A-Z0-9]/g, ''); invited = ''; if (!/^[A-Z2-9]{6}$/.test(c)) return void (said = 'A code has six letters and numbers.'); if (code) stop();
  m.save(); if (me) await put(); const p = await L.pipe(c, 'guest', L.device()); const [who, was] = await identity(); let ok; const ready = new Promise(q => ok = q), g = guest = new GuestHost(who, p, (what, why) => {
    if (what === 'ready') ok(true); else if (what === 'over') { ok(why); if (m.remote()) leave(WHY[why] || 'Your friend stopped playing together'); }
    else if (what === 'fresh' || what === 'back') { banner(''); m.repaint(); } else banner(what === 'paused' ? 'Your friend put the game down for a moment' : 'Looking for your friend…'); }, { ...(W.myName() ? { name: W.myName() } : {}), ...(was ? { was } : {}) });
  g.hi(); const t = setInterval(() => g.hi(), 3000), got = await Promise.race([ready, new Promise(q => setTimeout(() => q('none'), 15000))]); clearInterval(t);
  if (got !== true) { if (!g.done) g.stop(); else p.close(); guest = null; said = WHY[got] || WHY.none; return; }
  p.onstate = up => { if (up) g.hi(); else banner('Reconnecting…'); }; p.onend = why => leave(why === 'gone' ? 'Lost touch with your friend, so you are back home' : 'You joined from another tab'); m.begin(g.state, g); m.play(); m.close(); m.toast('You are in your friend’s world', '', 3);
}
// Back to the main menu: an open room closes first.
export function quit() { stop(); if (me) put(); reset(); page = 'home'; }
function leave(words) { const g = guest; guest = null; if (g) { if (g.done) g.pipe.close(); else g.stop(); } banner(''); m.home(); m.close(); if (!W.current()) { reset(); page = 'home'; m.lobby(); } m.toast(words, '', 4); }

export function pause(on, secs = 0, closing) { if (guest && m.remote()) return guest.pause(on); if (room) room.pause(on); if (!me) return; if (on) { const id = W.current(); if (!m.started() || !id) return; if (closing) C.pushLast(me.id, id, text()); else put(); } else if (secs > 20) sync().catch(() => { state = 'offline'; }); }
export function closing() { if (guest && m.remote()) guest.pipe.send({ k: 'bye', from: guest.me }); else if (room) room.pipe.send({ k: 'zz' }); }
export function played() { if (invited) { m.toast('Joining your friend…', '', 4); task('room', () => enter(invited)).then(() => said && m.show(panel)); } }
export const stats = () => { const p = guest?.pipe || link; return p && { sent: p.sent, got: p.got }; };
function banner(t) { if (t === bannerSig) return; bannerSig = t; let b = document.getElementById('net'); if (!b) { b = document.createElement('div'); b.id = 'net'; b.setAttribute('role', 'status'); document.body.append(b); } b.textContent = t; b.hidden = !t; }
