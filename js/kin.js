// The everyday creatures, two for each dark place, made to work with the one that already lives there.
// Data only. What each one does is in kinds.js (rules) and kinart.js (pictures). Every number to tune is here.
// late = moves in once the place's lock is open. n = how many at a time.
export const KIN_ON = ['pit', 'dpit', 'flats', 'hollow', 'garden', 'ppit', 'fpit', 'epit']; // take one out to switch a place back
export const KIN = {
  pit: {
    // Holds a stone lid over the shades beside it. Nothing under the lid can be hurt.
    lidder:   { n: 1, name: 'Lidder', trick: 'lid', blade: 1, hp: 4, speed: 1.7, dmg: 0, wind: 1, rest: 1, lid: 1.9, drop: ['dust', 1], xp: 7, tip: 'It holds a stone lid over the others. Beat it first, or draw them away from it.' },
    // Nothing alone. In a cloud they take turns to dive.
    gnat:     { n: 3, late: true, name: 'Soot gnat', trick: 'swarm', blade: 1, hp: 2, speed: 2.7, dmg: 1, wind: .7, rest: 1.6, every: 1.5, drop: ['dust', 1], xp: 3, tip: 'They dive one at a time, and scatter when only one is left.' } },
  dpit: {
    // Swims under the sand and comes up where you stand.
    sandpike: { n: 1, name: 'Sand pike', trick: 'dig', blade: 2, hp: 12, speed: 2.7, dmg: 1, wind: .85, rest: 1.9, r: .95, drop: ['amber', 1], xp: 13, tip: 'It comes up where you stand. Step aside, then strike.' },
    // Rolls in a straight line, over you and its friends alike, until it hits the edge.
    tumbler:  { n: 1, late: true, name: 'Tumbler', trick: 'roll', blade: 2, hp: 16, speed: 1.3, dmg: 1, wind: 1, rest: 2.3, roll: 8, bowl: 8, big: true, drop: ['amber', 1], xp: 14, tip: 'It can\u2019t turn while it rolls, and it bowls over other creatures.' } },
  flats: {
    // Casts a line and reels you in, towards the shellbacks.
    angler:   { n: 1, name: 'Line crab', trick: 'hook', blade: 4, hp: 18, speed: 1.4, dmg: 0, wind: .95, rest: 2, line: 5.5, wide: .55, drop: ['shell', 1], xp: 14, tip: 'Its line reels you in. Step off the line before it is cast.' },
    // Heals whoever is hurt.
    mender:   { n: 1, late: true, name: 'Mend jelly', trick: 'mend', blade: 4, hp: 12, speed: 1.7, dmg: 0, wind: 1, rest: 1, heal: 3, far: 5, drop: ['shell', 1], xp: 14, tip: 'It heals the others through a thread of light. A hit breaks the thread.' } },
  hollow: {
    // Hurries every creature in the Hollow, unless a hit cuts it short.
    crier:    { n: 1, name: 'Crier', trick: 'cry', blade: 1, hp: 12, speed: 1.6, dmg: 0, wind: 1.7, rest: 1.8, every: 4, fast: 4, drop: ['spark', 1], xp: 12, tip: 'Its cry hurries the others. Hit it while it breathes in.' },
    // Falls into two.
    murk:     { n: 1, name: 'Murk', blade: 1, hp: 18, speed: 1, dmg: 1, wind: 1.3, rest: 2.4, big: true, splits: 'murkling', drop: ['spark', 1], xp: 10, tip: 'It falls into two smaller ones.' },
    murkling: { n: 0, name: 'Murkling', base: 'murk', blade: 1, hp: 6, speed: 2, dmg: 1, wind: .9, rest: 1.5, drop: ['dust', 1], xp: 4 } },
  garden: {
    // Looks like a nightbud until you are close.
    falsebud: { n: 2, name: 'False bud', trick: 'mimic', blade: 4, hp: 18, speed: 1.5, dmg: 1, wind: .95, rest: 2, wakes: 1.9, drop: ['petal', 2], xp: 16, tip: 'It looks like a nightbud until you come close.' },
    // Never moves. Its spores slow you, but not the shades.
    dozecap:  { n: 1, name: 'Dozecap', trick: 'spores', blade: 4, hp: 24, speed: 0, dmg: 0, wind: 1, rest: .5, big: true, every: 7, cloud: 1.9, secs: 3, drop: ['petal', 2], xp: 14, tip: 'Its spores make you slow. Fight outside the cloud.' } },
  ppit: {
    // A pair with lightning between them.
    sparkimp: { n: 2, name: 'Spark imp', trick: 'arc', blade: 4, hp: 18, speed: 1.6, dmg: 1, wind: 1, rest: 2.6, off: 2.2, warn: .9, on: 1.3, wide: .4, span: 6.5, drop: ['feather', 1], xp: 14, tip: 'Lightning jumps between the two. Beat one and the other is stunned.' },
    // Drifts over your head and strikes whatever is under it.
    thunderhead: { n: 1, late: true, name: 'Thunderhead', trick: 'strike', blade: 4, hp: 24, speed: 1.9, dmg: 1, wind: 1, rest: 1.8, r: 1.25, zap: 12, big: true, drop: ['feather', 1], xp: 16, tip: 'Its lightning hits everything below. Lead it over the others.' } },
  fpit: {
    // Never stands still for long. Every third hop it throws snow.
    hare:     { n: 1, name: 'Rime hare', trick: 'hop', blade: 5, hp: 27, speed: 6.5, dmg: 1, wind: 1, rest: 1.5, lob: 7, snow: 1.6, drop: ['frostcore', 1], xp: 18, tip: 'Three hops, then a snowball that slows you. It rests after the throw.' },
    // A wall of ice in front, nothing behind.
    warden:   { n: 1, late: true, name: 'Ice warden', trick: 'front', blade: 5, hp: 45, speed: 1, dmg: 1, wind: 1.4, rest: 1.9, turn: 1.5, big: true, drop: ['frostcore', 1], xp: 22, tip: 'Its wall stops any blade from the front. Go round, or wait until it has lunged.' } },
  epit: {
    // Runs at you and goes off, along with everything near it.
    fusebug:  { n: 1, name: 'Fuse bug', trick: 'fuse', blade: 7, hp: 26, speed: 2.7, dmg: 1, wind: 1.1, rest: 1, r: 1.7, boom: 39, drop: ['embercore', 1], xp: 16, tip: 'It hurts the others as much as you. Lead it to them, then run.' },
    // Lights a fallen cinder again.
    kindler:  { n: 1, late: true, name: 'Kindler', trick: 'relight', blade: 7, hp: 39, speed: 1.6, dmg: 0, wind: 1, rest: 1, secs: 4, drop: ['embercore', 1], xp: 20, tip: 'It relights cinders you have beaten. Beat it first.' } },
};
