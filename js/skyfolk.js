// The eight sky creatures who want a hand, one island each. They never speak: say and thanks are what they do, not words.
// The ids are the ones older worlds saved for the people who stood here before, so nobody loses progress. Keep them, and keep three asks each.
// bring: handed over. do: [what to count, how many], counted from when they ask. near: [machine or tile, how many, how close to them].
// Whoever is fully helped changes something for good, and every second one adds a heart.
export const PEOPLE = {
  cobb:  { name: 'Mumble', job: 'pouch mole', isle: 'quarry', off: [-2, -1], gift: 'Your picker machines store twice as much before they fill up.', asks: [
    { say: 'It sniffs along a seam of coal, scratches at it, and looks up at you.', do: ['broke:coal', 6] },
    { say: 'It curls into a ball and shivers. Somewhere warm close by would help.', near: ['furnace', 1, 5] },
    { say: 'It hides behind your legs and points its nose at the dark end. Shades are sleeping in its burrow.', do: ['beat:snuff', 5] }], thanks: 'It turns out its cheeks to show you how much fits. Your pickers seem to have been watching.' },
  sill:  { name: 'Glint', job: 'glass snail', isle: 'dunes', off: [2, 1], gift: 'Every load of glass makes two.', asks: [
    { say: 'Three chips are missing from its shell. It holds the edges up to the sun.', bring: { pane: 3 } },
    { say: 'It pulls into its shell whenever a shadow passes. Two lamps close by might coax it out.', near: ['lamp', 2, 5] },
    { say: 'It taps an amber fleck in its shell, then the bare spots beside it.', bring: { amber: 3 } }], thanks: 'Its shell rings like a bell. Wherever it crawls, the sand turns to glass a little easier.' },
  tully: { name: 'Bobbin', job: 'cloud whale calf', isle: 'reef', off: [-1, 1], gift: 'Ropes and ferries go twice as fast.', asks: [
    { say: 'It watches your fishing line with its mouth wide open.', do: ['catch', 8] },
    { say: 'It keeps trying to rest its chin on the edge, and sliding off. Nine planks out over the clouds would hold it.', near: ['plank', 9, 8] },
    { say: 'It flinches and shows you its tail. It has been pinched. Shellbacks.', do: ['beat:shellback', 4] }], thanks: 'It puffs a warm wind along every rope and ferry you own.' },
  fen:   { name: 'Burble', job: 'moss toad', isle: 'marsh', off: [1, -1], gift: 'Crops grow 50% faster.', asks: [
    { say: 'It is sitting in half a nest, patting the gaps where reeds should go.', bring: { reed: 6 } },
    { say: 'It smells the wheat on your coat and drums on its belly. It wants to hear a harvest.', do: ['harvest:wheat', 8] },
    { say: 'It puffs itself up as round and green as it can, then licks its lips.', bring: { melon: 3 } }], thanks: 'It hums a low note, and everything you planted leans in to listen.' },
  wren:  { name: 'Whisk', job: 'ribbon bird', isle: 'peaks', off: [1, 1], gift: 'Gusts and wings can\u2019t push Wick, and Wick walks a little faster.', asks: [
    { say: 'The wind has taken its nest. It lays one last twig at your feet.', bring: { cord: 3, stick: 4 } },
    { say: 'It flaps in place, looking for somewhere to land. A rope post close by would do.', near: ['post', 1, 6] },
    { say: 'It fluffs up its bare chest. The long feathers of a gale moth would keep it warm.', bring: { feather: 4 } }], thanks: 'It leans into the wind and waits until you lean too. Now nothing can push you over.' },
  taper: { name: 'Hush', job: 'dusk owl', isle: 'garden', off: [0, -3], gift: 'Lamps keep the dark a tile and a half farther away.', asks: [
    { say: 'It blinks at the dark, and then at your flame. It would like three lamps close by.', near: ['lamp', 3, 7] },
    { say: 'Its feathers stand on end. Something in the garden keeps waking it. Night shades.', do: ['beat:nshade', 5] },
    { say: 'It tucks a petal under its wing and looks around for more.', bring: { petal: 8 } }], thanks: 'It opens its eyes wide, and every lamp you own seems to open a little wider too.' },
  ladle: { name: 'Puddle', job: 'snow seal', isle: 'frost', off: [-1, 1], gift: 'Food heals one heart more and lasts twice as long.', asks: [
    { say: 'It claps twice and opens its mouth. Cooked fish, by the look of it.', bring: { cooked: 4 } },
    { say: 'Its whiskers have frozen stiff. A furnace close by would thaw them.', near: ['furnace', 1, 5] },
    { say: 'It slaps the ice where its fishing hole used to be. The icebound have shut it.', do: ['beat:icebound', 4] }], thanks: 'It balances a fish on its nose, tosses it over, and shows you how to make a meal last.' },
  tongs: { name: 'Smolder', job: 'ember newt', isle: 'ember', off: [0, 1], gift: 'Mending tools is free.', asks: [
    { say: 'It licks your pickaxe and thinks it over. It wants to taste bronze, steel, silver and skysteel.', bring: { bronze: 1, steel: 1, silver: 1, skysteel: 1 } },
    { say: 'It noses at a glowing vein, then nudges your hand.', do: ['broke:emberore', 6] },
    { say: 'It sneezes, and a cinder sneezes back. Four of them have moved into its den.', do: ['beat:cinder', 4] }], thanks: 'It breathes on your tools until the cracks close. It will do that whenever you ask.' },
};
// What an ask is about, as one thing that has a picture: ['icon', item] or ['foe', kind]. For the bubble over a creature and its window.
export const wishOf = (A, n = 0) => { if (A.bring) { const l = Object.keys(A.bring); return ['icon', l[n % l.length]]; } if (A.near) return ['icon', A.near[0]]; const [k, v] = A.do[0].split(':'); return k === 'catch' ? ['icon', 'fish'] : k === 'beat' ? ['foe', v] : ['icon', v]; };
