// Danger registry.
// To add a new danger to the game:
// 1. Create a module in `js/dangers/` (see `_template.js`).
// 2. Import it here and append it to `DANGERS`.

import radioactiveHelmet from './radioactiveHelmet.js';
import boulderStick from './boulderStick.js';
import giantMousetrap from './giantMousetrap.js';
import mysteryPotion from './mysteryPotion.js';
import litDynamite from './litDynamite.js';

export const DANGERS = [
  radioactiveHelmet,
  boulderStick,
  giantMousetrap,
  mysteryPotion,
  litDynamite,
];
