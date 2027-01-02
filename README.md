# Skywick
A vertical-first island building game for the browser. No build step: serve this folder and open index.html.

- `js/rules.js` all game data and balance numbers
- `js/moves.js` the later moves of every boss
- `js/kin.js`, `js/kinds.js`, `js/kinart.js` the everyday creatures: numbers, what they do, and pictures
- `js/about.js` what every craftable thing does (the card at the workbench) and which tiers share a line. A new recipe needs a blurb in its own rules or a line in WHY here, or test/about.mjs fails
- `js/pipes.js` pipes, `js/grid.js` power lines, `js/watts.js` their numbers (`POWER_ON` is how many pieces are switched on). Both lie on layers under everything: `s.tubes`, `s.wires` and `s.ends`
- `js/lines.js` draws them, `js/toolkit.js` their panels, `js/wattart.js` the pictures
- `js/foundryart.js` the picture of the foundry, the machine that mixes metals. In the code it is still called `pot`, so old worlds open
- `js/fuels.js` what a dynamo burns and for how long, and the compressor that presses fuel; `js/fuelart.js` their pictures
- `js/rails.js` rails, carts and rail motors, `js/railart.js` their pictures. Riding is a way of walking (`walk` calls `ride`), so nothing about it is saved or sent
- `js/spells.js` the elements, their trees, spells and lantern glasses, `js/magic.js` how they work, `js/spellbook.js` the Cast button and the tree screen, `js/magicart.js` pictures
- `js/requests.js` what Gulp the pelican pays, `js/gulp.js` its rules, `js/gulpart.js` its picture
- `js/fishbook.js` the Fishing tab of the collection book: what is on it, what it says, what counts as found
- `js/waters.js` fishing: lakes, the fish of every region, crabs and rods
- `js/tiers.js` upgrading a machine in its own window, to any tier you know
- `js/cans.js` watering can numbers, `js/watering.js` what they do, `js/canart.js` their pictures
- `js/ground.js` digging up the islands' own ground, and the spots that stay
- `js/bridges.js` wooden bridges, which leave the lake or pool under them as water
- `js/vault.js` the Vault: crafting to order, terminals; `js/vaultnet.js` its drives, cells, cable and interfaces; `js/vaultui.js` and `js/driveui.js` their windows; `js/vaultart.js` its numbers, costs and pictures
- `js/pipepick.js` what each side of a pipe may take out of a chest, and how much it leaves
- `js/trash.js` the trash can: throwing things away by hand and off the pipes; `js/trashart.js` its numbers and picture
- `js/runeart.js` what the rune table is made of and its picture, `js/runes.js` its rules and what a round pays; `js/runeui.js` its window; `js/runekit.js` what the puzzles share; `js/runeearth.js`, `runefire.js`, `runewater.js`, `runewind.js`, `runemoon.js`, `runelight.js`, `runedark.js` and `runesun.js` one puzzle each. Every board is checked by a solver before it is shown (test/runes.mjs)
- `js/wellspring.js` the wellspring, water that never runs dry, learned with Water magic
- `js/ponds.js` numbers and fish of pools you pour, `js/pools.js` what buckets and pools do
- `js/farlife.js` fish, wild finds, crops and feasts of the Far Sky; `js/farlifeart.js` the pictures of those crops
- `js/growth.js` how long every crop takes to grow
- `js/feasts.js` the rare crop of each region and the feast it makes with a prize fish; `js/feastart.js` its pictures
- `js/larder.js` useful things from crops and fish: flax, scales, glow, fertilizer and bait; `js/larderart.js` its pictures
- `js/dolly.js` moving a chest with everything in it (`m.dolly`), `js/reach.js` the five clingvines (`VINES`), their second uses, and how far a chest lends what it holds (`m.reach`); `js/reachart.js` its pictures
- `js/teach.js` what players learn from machines: the share, what can wait in one, and the limit
- `js/hunger.js` hunger: ten bars, the reserve behind them, and what each food gives; `js/hungerart.js` its pictures
- `js/packs.js` the backpack Wick drops on falling (`s.packs`): where it lies, who may empty or carry it; `js/packart.js` its picture
- `js/sim.js` the world and its rules, no screen or storage. Every change goes through `act(state, player, action)`
- `js/away.js` the hours the game was closed: what is played out second by second and what is counted in leaps. `catchingUp` in sim.js runs it, `makeUp` in main.js shows the bar
- `js/host.js` runs the world for one device. Co-op adds a guest version with the same `send` and `step`
- `js/online.js` the Online panel, `js/cloud.js` accounts and online saves, `js/coop.js` two players in one world, `js/relay.js` the connection between two players, `relay/` the small Cloudflare worker it goes through (not part of the website), `js/config.js` where both live (each part is hidden while it is empty), `js/vendor/supabase.js` Supabase's own library, unchanged (MIT)
- `supabase/setup.sql` tables, rooms and their protection; run it in the project's SQL editor
- `js/save.js` turns a world into text and back, `js/worlds.js` keeps the list of worlds on this device
- `js/echoes.js` the echoes, one on every main island: what each does and which piece it misses, `js/haunt.js` their rules (`s.echoes`), `js/echoart.js` the ghosts and their pictures for the book
- `js/quests.js` the questbook: every tab, step and rule for what shows (nothing is saved, ticks are read from the world), `js/questui.js` its screen, `js/questart.js` its pictures
  Its order and `S.goal`'s must agree, and the iron pickaxe comes before the first repair (test/metals.mjs). A repair that needs something a boss holds names that first (`pieceOf` in rules.js).
- `js/world.js`, `js/art.js` drawing and pixel art, made in code; `js/sound.js` plays `audio/`
- `js/pages.js` the Lamps and Pictures tabs of the collection book
- `js/main.js`, `game.css` interface and controls
- `js/thumbs.js` fingers and the mouse on the world: each finger is followed by itself, so one walks while another builds, and the Build button

Classic start: chop the tree, craft in the bag, workbench, wooden pickaxe, then the stone generator, which is already built. There is no starting chest.
Blocks are mined by tapping (`mine`), drop items, and are placed from the hotbar (`PLACE` in rules.js). Everything craftable is in `CRAFT`.
The bag has 21 slots to start and grows with backpacks (`PACKS`, `S.roomIn`): the first seven are the hotbar. Pickaxes and blades are items (`tool1`, `sword1`...); storage chests (`crate`) hold the overflow and workbenches and furnaces in reach can use them once they are fed clingvine.

People helped, shrines and mines light `LAMPS`, and bosses wake for a number of them. Worn things (`OUTFIT`) take no bag slot. Recipes appear by progress, never by what is carried.

Ten hidden places (`SECRETS`) each hold one picture from js/pictures.js and a scarf colour. Four mine crops cook into `DISHES`, which switch off one hazard each for four minutes.

Skills, crops, fish, foes, travel machines and tool wear are data in rules.js (`SKILLS`, `CROPS`, `FISH`, `FOES`, `MACHINES.*.travel`, `uses`/`fix`). New islands are marked `late` so older saves keep their map. Wick never speaks.

Bosses are in `BOSSES`; each arena is an island with `boss`, and its piece is part of a repair cost.

Houses: `COVERS` lie on land in `s.floors`; machines with `wall` stop Wick; `roomAt` in sim.js finds a space shut in by walls and a door.

Animals: `ANIMALS` in rules.js. A trough keeps its herd as a number; world.js walks them about, so fences pen them in without the rules knowing.

Metal trim: `TRIMS` lists what can wear a metal's colours and `LOOKS` the colours; `S.trimmed` in art.js recolours the picture.

Metals: add a line to `METALS` in rules.js and its ore, bar, recipe and icons follow. `LOCKS` seals an ore until enough of a creature is beaten in its dark patch (`ISLANDS` with `foes`).

## Play and publish
Every push to `main` runs the tests and, only if they pass, puts the game on GitHub Pages (Settings, Pages, Source: GitHub Actions).
To play locally, serve this folder with any static server, for example `npx http-server`, and open it. No build step.

## Tests
`npm test` needs Node 22 and nothing else: it checks the rules and old saves, then a bot plays from start to finish.
The other files in `test/` drive a real browser with Playwright against a server on port 8123.

Shrines: `SHRINES` in rules.js says where and what, puzzles.js holds the rules of each puzzle, levels.js the boards (all proved solvable in test/rules.mjs) and shrine.js draws them. A finished room is sent as its list of moves and replayed before it counts.

Mines: `MINES` and `FLOOR` in rules.js. Floors are ordinary dark patches far below the map (y 276 and up), made from that data. A mine's mark opens two `TEMPERS`, one for the pickaxe and one for the blade.
