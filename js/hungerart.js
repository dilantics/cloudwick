// Pictures for the hunger bars: a round bun with two cuts across the top. Whole, half and gone, each with or without a golden rim for the reserve.
export function hungerArt(P, I, INK) {
  const bun = (cs, cut) => P(16, 16).b(8, 9, 6, 5, cs).l(5, 6, 6, 8, cut).l(9, 6, 10, 8, cut);
  const whole = bun(['#8a4f2a', '#c07a3a', '#e8a854', '#ffd894'], '#fff0c4'), gone = bun(['#2f2c44', '#4a4660', '#5b5674'], '#4a4660');
  const rim = [INK, '#ffd24a'];
  for (const f of [0, 1, 2]) for (const r of [0, 1]) { const q = P(16, 16); q.d = whole.d.map((c, i) => f === 2 || (f === 1 && i % 16 < 8) ? c : gone.d[i]); I['bun' + f + (r ? 'g' : '')] = q.o(rim[r]).c(); }
}
