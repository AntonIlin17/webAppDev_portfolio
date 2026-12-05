// The behaviours that are not loose grains. Each is one file, and can be taken out by deleting
// it and its line here (and its name in physics.js).
//
// An effect is { tune, seek?, wake?, move }:
//   tune                  its numbers, as for the behaviours in grains.js
//   seek(sim, dt, ...)    notes which dots let go this frame; left out, the pointer's ordinary reach
//   wake(sim, i, ...)     sets up grain `i`, which has just let go
//   move(sim, dt, ...)    moves every grain, and says in `sim.moving` whether anything is still going
//
// The last few are several of the others at once, joined by combine.js.
import arc from './arc.js'
import bubbles from './bubbles.js'
import circuit from './circuit.js'
import cloth from './cloth.js'
import datamosh from './datamosh.js'
import collapse from './collapse.js'
import ember from './ember.js'
import everything from './everything.js'
import filings from './filings.js'
import fireworks from './fireworks.js'
import flock from './flock.js'
import frost from './frost.js'
import glitch from './glitch.js'
import halftone from './halftone.js'
import heat from './heat.js'
import life from './life.js'
import lightning from './lightning.js'
import melt from './melt.js'
import misprint from './misprint.js'
import pond from './pond.js'
import press from './press.js'
import scorch from './scorch.js'
import shatter from './shatter.js'
import shortcircuit from './shortcircuit.js'
import signal from './signal.js'
import thread from './thread.js'
import tiles from './tiles.js'
import twist from './twist.js'
import wildfire from './wildfire.js'

export default {
  pond, shatter, ember, melt, glitch, flock, filings, collapse, cloth, bubbles,
  twist, halftone, tiles, lightning, life, thread, fireworks,
  arc, circuit, frost, scorch, heat, signal, datamosh, misprint,
  everything, shortcircuit, wildfire, press,
}
