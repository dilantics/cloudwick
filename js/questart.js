// The questbook's own few pictures. Everything else in it is the game's own art.
export function questArt(P, I) {
  I.quests = P(16, 16).r(0, 4, 16, 10, '#1f5f68').r(1, 3, 6, 10, '#fff4dc').r(9, 3, 6, 10, '#fff4dc').r(7, 4, 2, 10, '#d3ac74').r(1, 12, 6, 1, '#e0c79a').r(9, 12, 6, 1, '#e0c79a').r(2, 5, 4, 1, '#8a5640').r(2, 7, 4, 1, '#8a5640').r(2, 9, 3, 1, '#8a5640').l(10, 8, 11, 9, '#2f8a3a', 2).l(11, 9, 13, 5, '#2f8a3a', 2).o().c();
  I.bolt = P(16, 16).l(10, 1, 5, 8, '#ffcf6b', 2).r(4, 7, 8, 2, '#ffcf6b').l(10, 8, 6, 14, '#ffb347', 2).p(9, 2, '#fff6d0').p(8, 4, '#fff6d0').p(6, 7, '#fff6d0').o('#7a4a1a').c();
  I.plug = P(16, 16).r(4, 1, 2, 4, '#c3c8d2').r(10, 1, 2, 4, '#c3c8d2').r(3, 5, 10, 5, '#ef6a4c').r(3, 5, 10, 1, '#ff9468').r(5, 10, 6, 2, '#b93f30').r(7, 12, 2, 4, '#35394c').o().c();
}
