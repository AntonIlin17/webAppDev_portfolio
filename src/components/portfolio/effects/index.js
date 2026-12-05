// The behaviours that are not loose grains. Each is one file, and can be taken out by deleting
// it and its line here (and its name in physics.js).
//
// An effect is { tune, seek?, wake?, move }:
//   tune                  its numbers, as for the behaviours in grains.js
//   seek(sim, dt, ...)    notes which dots let go this frame; left out, the pointer's ordinary reach
//   wake(sim, i, ...)     sets up grain `i`, which has just let go
//   move(sim, dt, ...)    moves every grain, and says in `sim.moving` whether anything is still going
import bubbles from './bubbles.js'
import cloth from './cloth.js'
import curtain from './curtain.js'
import collapse from './collapse.js'
import ember from './ember.js'
import equaliser from './equaliser.js'
import filings from './filings.js'
import fireworks from './fireworks.js'
import flock from './flock.js'
import glitch from './glitch.js'
import halftone from './halftone.js'
import life from './life.js'
import lightning from './lightning.js'
import melt from './melt.js'
import pond from './pond.js'
import shatter from './shatter.js'
import thread from './thread.js'
import tiles from './tiles.js'
import twist from './twist.js'
import wireframe from './wireframe.js'

export default {
  pond, shatter, ember, melt, glitch, flock, filings, collapse, cloth, bubbles,
  twist, halftone, tiles, lightning, life, thread, fireworks, curtain, wireframe, equaliser,
}
