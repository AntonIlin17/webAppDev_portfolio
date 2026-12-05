// What a picture's dots can do under the pointer. Each behaviour is one file.
//
// A behaviour is { tune, seek?, wake?, move }:
//   tune                  its numbers (see VARIANTS in grains.js)
//   seek(sim, dt, ...)    notes which dots let go this frame; left out, the pointer's ordinary reach
//   wake(sim, i, ...)     sets up grain `i`, which has just let go
//   move(sim, dt, ...)    moves every grain, and says in `sim.moving` whether anything is still going
//
// The last two are several of the others at once, joined by combine.js. Which picture has
// which is in physics.js.

import ember from './ember.js'
import everything from './everything.js'
import glitch from './glitch.js'
import halftone from './halftone.js'
import lightning from './lightning.js'
import shortcircuit from './shortcircuit.js'
import tiles from './tiles.js'

export default { ember, glitch, halftone, tiles, lightning, everything, shortcircuit }
