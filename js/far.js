// The Far Sky: what lies past the first light, one place for each beacon upgrade after the fifth repair. Data only; rules.js folds it in.
// Each place keeps its own numbers: far1 the Greenwild, far2 the Sunken Fleet, and so on. A new place is one more line here and one in places.js.
import * as A from './far1.js'; import * as B from './far2.js'; import * as C from './far3.js'; import * as D from './far4.js'; import * as E from './far5.js';
const P = [A, B, C, D, E], tab = k => Object.assign({}, ...P.map(q => q[k] || {})), list = k => P.flatMap(q => q[k] || []);
export { GREEN, CREEP } from './far1.js';
// How many repairs relight the beacon. Upgrades after that push its light farther out.
export const WON = 5;
export const X_ITEMS = tab('X_ITEMS'), X_METALS = tab('X_METALS'), X_NODES = tab('X_NODES'), X_TILES = tab('X_TILES'), X_CRAFT = tab('X_CRAFT'), X_TOOLS = list('X_TOOLS'), X_SWORDS = list('X_SWORDS'), X_SETS = tab('X_SETS'), X_LOCKS = tab('X_LOCKS'), X_LAMPS = tab('X_LAMPS'), X_BOSSES = tab('X_BOSSES'), X_FOES = tab('X_FOES'), X_LIGHT = list('X_LIGHT'), X_REPAIRS = list('X_REPAIRS'), X_ISLANDS = tab('X_ISLANDS'), X_FROM_BEACON = tab('X_FROM_BEACON'), X_NEAR = tab('X_NEAR'), X_SHRINES = tab('X_SHRINES'), X_PEOPLE = tab('X_PEOPLE'), X_REMATCH = tab('X_REMATCH'), X_KEEPSAKES = tab('X_KEEPSAKES'), X_WHERE = tab('X_WHERE');
// Things on shelves: parts are made at a workbench, mats are dropped by creatures.
export const X_PARTS = list('X_PARTS'), X_MATS = list('X_MATS');
// STEPS: what to do in each place from the second on, for the line at the top of the screen, the questbook and the automated player.
export const STEPS = list('X_STEPS'), X_SAY = tab('X_SAY'), X_TASKS = tab('X_TASKS'), FOUND_SAY = tab('X_FOUND'), RAISED = tab('X_RAISED'), FAR = tab('X_NUM');
// Which older puzzle a shrine borrows. Its boards are its own (levels.js).
export const BORROWS = tab('X_BORROWS');
// The places drawn straight onto the big map. cut: rectangles from the middle, [x, y, width, height]. spots: rocks at fixed places.
export const at = (dx, dy) => ({ cx: 64 + dx, cy: 66 + dy, late: 4 });
