// Health potions. Food fills hunger and gives its buffs; only a potion mends hearts in a fight, and then the next one has to wait.
// Each player waits on their own: p.sip is when the next one may be drunk, p.sipWait how long that wait was. Numbers and rules are here, pictures in potionart.js.
export const SIP = 45, SOONER = 10, HEARTIER = 2, OLD_GIFT = 5; // seconds between two, what a sweet meal takes off, what an ember meal adds, and how many a world from before potions gets
export const POTIONS = {
  potion1: { name: 'Weak potion',   hearts: 3, tone: ['#8a2f4a', '#d8506a', '#ff9aa8'] },
  potion2: { name: 'Healing potion', hearts: 5, tone: ['#8f1f2c', '#e23b3f', '#ff8a70'] },
  potion3: { name: 'Strong potion', hearts: 7, tone: ['#4f2a8a', '#9058d8', '#d4b0ff'] },
  potion4: { name: 'Grand potion',  hearts: 10, tone: ['#a05a12', '#f0a428', '#ffe88a'] },
};
const KEYS = Object.keys(POTIONS);
export const O_ITEMS = Object.fromEntries(KEYS.map(k => [k, { name: POTIONS[k].name }]));
export const O_CRAFT = {
  potion1: { in: { berries: 3 }, or: [{ herb: 2 }], n: 2, hand: true, seen: ['herb', 'berries'] },
  potion2: { in: { herb: 2, glass: 1 }, n: 2, needs: 'dunes' },
  potion3: { in: { herb: 3, petal: 2, glass: 1 }, n: 2, needs: 'garden' },
  potion4: { in: { herb: 4, embercore: 1, glass: 1 }, n: 2, needs: 'epit' },
};
export const says = k => `Mends ${POTIONS[k].hearts} hearts.`;
// The strongest one in this bag, and how many there are of all of them.
export const best = s => KEYS.findLast(k => s.inv[k] > 0) || null, count = s => KEYS.reduce((n, k) => n + (s.inv[k] || 0), 0);
export const wait = (s, p) => Math.max(0, (p.sip || 0) - s.time);
// How far along the wait is, 0 just drunk to 1 ready.
export const ready = (s, p) => 1 - Math.min(1, wait(s, p) / (p.sipWait || SIP));
// K is what sim.js lends: dining, hearts, more (from Cooking and an older world's Puddle), no.
export function drink(s, p, pid, kind, ev, K) {
  const k = kind == null ? best(s) : Object.hasOwn(POTIONS, kind) && s.inv[kind] > 0 ? kind : null; if (!k || wait(s, p) > 0) return;
  const full = K.hearts(s, p), was = p.hp; if (was >= full) return K.no('Your hearts are full already');
  s.inv[k]--; p.hp = Math.min(full, was + POTIONS[k].hearts + K.more(s, p) + (K.dining(s, p, 'full') ? HEARTIER : 0));
  p.sipWait = SIP - (K.dining(s, p, 'heal') ? SOONER : 0); p.sip = s.time + p.sipWait; ev.push({ e: 'drink', kind: k, n: p.hp - was, x: p.x, y: p.y, pid });
}
export function restore(s, p, q, num) { const w = num(q.sip) - s.time; if (w > 0 && w <= SIP) { p.sip = s.time + w; p.sipWait = num(q.sipWait, SIP - SOONER, SIP); } }
// Worlds from before potions: a few of the best this world could have made, for everyone in it.
export const gift = (s, C) => KEYS.findLast(k => !C[k].needs || s.found[C[k].needs]);
