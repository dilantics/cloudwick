// A pelican on the Meadow pond asks for one kind of fish a day. Data only; gulp.js has the rules, gulpart.js the picture.
export const GULP = { name: 'Gulp', job: 'old pelican', isle: 'meadow', off: [5.7, .5], near: 3, last: 6, every: 5, times: 2, wear: 10, catches: 15, share: .1 }; // XP: a share of the next Fishing level, or so many ordinary catches if that is more
export const GULP_SCARF = { scarf: 'Pelican', tone: ['#b8642a', '#f0a03c', '#fff0c8'] };
// What it pays with, by where the fish lives: a thing from that place and one from ANY. Only things the world has held before, or that grow at Home, so nothing is skipped.
// Never prize fish, rare crops, feasts or anything lasting. A request is worth about five minutes of gathering.
// A place with no line here still has its fish asked for, and Gulp pays from ANY.
export const PAY = {
  home: [['fibre', 8], ['sapling', 3], ['wheat', 5], ['wood', 12]], quarry: [['coal', 8], ['copper', 3], ['iron', 2]], dunes: [['glass', 5], ['tin', 3], ['amber', 2]], reef: [['pearl', 1], ['cord', 3], ['silver', 2]],
  marsh: [['reed', 6], ['clay', 6], ['melonseed', 3]], hollow: [['coal', 10], ['thread', 5]], peaks: [['feather', 3], ['cord', 3], ['coal', 8]], garden: [['petal', 4], ['silver', 2], ['lamp', 1]],
  frost: [['frostcore', 2], ['moonsilver', 1], ['coal', 8]], ember: [['embercore', 2], ['emberite', 1], ['coal', 10]],
};
export const ANY = [['bait', 4], ['bread', 3], ['compost', 2], ['cooked', 3], ['scale', 3], ['seed', 5]];
