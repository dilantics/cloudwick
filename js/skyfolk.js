// The eight sky creatures who want a hand, one island each. They never speak: say and thanks are what they do, not words.
// The ids are the ones older worlds saved for the people who stood here before, so nobody loses progress. Keep them, and keep three asks each.
// bring: handed over. do: [what to count, how many], counted from when they ask. near: [machine or tile, how many, how close to them].
// gift: handed over once, after the third ask. Only things a player can already make or gather by then, so nothing is skipped. Extra hearts come from bosses, never from here.
export const PEOPLE = {
  cobb:  { name: 'Mumble', job: 'pouch mole', isle: 'quarry', off: [-2, -1], gift: { coal: 16, copper: 8 }, asks: [
    { say: 'It sniffs along a seam of coal, scratches at it, and looks up at you.', do: ['broke:coal', 6] },
    { say: 'It curls into a ball and shivers. Somewhere warm close by would help.', near: ['furnace', 1, 5] },
    { say: 'It hides behind your legs and points its nose at the dark end. Shades are sleeping in its burrow.', do: ['beat:snuff', 5] }], thanks: 'It empties both cheeks at your feet. There was a lot in there.' },
  sill:  { name: 'Glint', job: 'glass snail', isle: 'dunes', off: [2, 1], gift: { glass: 10, tin: 6 }, asks: [
    { say: 'Three chips are missing from its shell. It holds the edges up to the sun.', bring: { pane: 3 } },
    { say: 'It pulls into its shell whenever a shadow passes. Two lamps close by might coax it out.', near: ['lamp', 2, 5] },
    { say: 'It taps an amber fleck in its shell, then the bare spots beside it.', bring: { amber: 3 } }], thanks: 'Its shell rings like a bell. It has left you a neat little heap of shiny things.' },
  tully: { name: 'Bobbin', job: 'cloud whale calf', isle: 'reef', off: [-1, 1], gift: { pearl: 3, cord: 6, plank: 24 }, asks: [
    { say: 'It watches your fishing line with its mouth wide open.', do: ['catch', 8] },
    { say: 'It keeps trying to rest its chin on the edge, and sliding off. Nine planks out over the clouds would hold it.', near: ['plank', 9, 8] },
    { say: 'It flinches and shows you its tail. It has been pinched. Shellbacks.', do: ['beat:shellback', 4] }], thanks: 'It opens its mouth wide and lets out everything it has scooped up from the clouds.' },
  fen:   { name: 'Burble', job: 'moss toad', isle: 'marsh', off: [1, -1], gift: { clay: 12, melonseed: 6, wheat: 10 }, asks: [
    { say: 'It is sitting in half a nest, patting the gaps where reeds should go.', bring: { reed: 6 } },
    { say: 'It smells the wheat on your coat and drums on its belly. It wants to hear a harvest.', do: ['harvest:wheat', 8] },
    { say: 'It puffs itself up as round and green as it can, then licks its lips.', bring: { melon: 3 } }], thanks: 'It hums a low note and digs up what it was keeping under the nest.' },
  wren:  { name: 'Whisk', job: 'ribbon bird', isle: 'peaks', off: [1, 1], gift: { feather: 8, cord: 6, coal: 20 }, asks: [
    { say: 'The wind has taken its nest. It lays one last twig at your feet.', bring: { cord: 3, stick: 4 } },
    { say: 'It flaps in place, looking for somewhere to land. A rope post close by would do.', near: ['post', 1, 6] },
    { say: 'It fluffs up its bare chest. The long feathers of a gale moth would keep it warm.', bring: { feather: 4 } }], thanks: 'It drops things from above, one by one, each a little closer to your feet.' },
  taper: { name: 'Hush', job: 'dusk owl', isle: 'garden', off: [0, -3], gift: { petal: 10, lamp: 3, silver: 6 }, asks: [
    { say: 'It blinks at the dark, and then at your flame. It would like three lamps close by.', near: ['lamp', 3, 7] },
    { say: 'Its feathers stand on end. Something in the garden keeps waking it. Night shades.', do: ['beat:nshade', 5] },
    { say: 'It tucks a petal under its wing and looks around for more.', bring: { petal: 8 } }], thanks: 'It opens its eyes wide and spreads a wing. Everything it had tucked away falls out.' },
  ladle: { name: 'Puddle', job: 'snow seal', isle: 'frost', off: [-1, 1], gift: { frostcore: 4, cooked: 6, moonsilver: 4 }, asks: [
    { say: 'It claps twice and opens its mouth. Cooked fish, by the look of it.', bring: { cooked: 4 } },
    { say: 'Its whiskers have frozen stiff. A furnace close by would thaw them.', near: ['furnace', 1, 5] },
    { say: 'It slaps the ice where its fishing hole used to be. The icebound have shut it.', do: ['beat:icebound', 4] }], thanks: 'It balances a fish on its nose, tosses it over, and slides the rest across the ice.' },
  tongs: { name: 'Smolder', job: 'ember newt', isle: 'ember', off: [0, 1], gift: { emberite: 6, embercore: 4, coal: 20 }, asks: [
    { say: 'It licks your pickaxe and thinks it over. It wants to taste bronze, steel, silver and skysteel.', bring: { bronze: 1, steel: 1, silver: 1, skysteel: 1 } },
    { say: 'It noses at a glowing vein, then nudges your hand.', do: ['broke:emberore', 6] },
    { say: 'It sneezes, and a cinder sneezes back. Four of them have moved into its den.', do: ['beat:cinder', 4] }], thanks: 'It breathes on a small warm pile, then pushes it toward you with its nose.' },
};
// What an ask is about, as one thing that has a picture: ['icon', item] or ['foe', kind]. For the bubble over a creature and its window.
export const wishOf = (A, n = 0) => { if (A.bring) { const l = Object.keys(A.bring); return ['icon', l[n % l.length]]; } if (A.near) return ['icon', A.near[0]]; const [k, v] = A.do[0].split(':'); return k === 'catch' ? ['icon', 'fish'] : k === 'beat' ? ['foe', v] : ['icon', v]; };
