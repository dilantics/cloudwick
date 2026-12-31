// What a kettle meal gives, one line for each buff: the ingredient it comes from, the words, and the seconds it lasts (0 for what happens at once).
// secs is how long this player's meal lasts in all. With only one ingredient picked, it is that one's own buff, without a time.
const ONCE = ['ember', 'melon'];
export function buffsOf(R, a, b, secs = 0) {
  const all = [...new Set([a, b])].filter(Boolean), lasting = all.some(i => !R.LONGER[i] && !ONCE.includes(i)), both = a && b;
  const l = all.filter(i => !both || !R.LONGER[i] || lasting).sort((p, q) => !!R.LONGER[p] - !!R.LONGER[q]).map(i => ({ i, text: R.TASTES[i].does, secs: both && !R.LONGER[i] && !ONCE.includes(i) ? secs : 0 }));
  return l.length ? l : [{ i: a, text: 'It only heals.', secs: 0 }];
}
export const mins = secs => `${Math.max(1, Math.round(secs / 60))} min`;
// The same in one sentence, for the line about the meal that is cooking.
export const inWords = (R, a, b, secs) => buffsOf(R, a, b, secs).filter(q => !R.LONGER[q.i] || q.text === 'It only heals.').map(q => q.text).join(' ') + (secs ? ` Lasts ${mins(secs)}.` : '');
