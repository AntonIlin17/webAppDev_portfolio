// Press: halftone under the pointer, and tiles turning round it.
//
// Close to the pointer the dots clump into the beads of a printed picture. Round that, out to
// the edge of the reach, the picture is in tiles that turn over in a wave, away from the pointer.
import combine from './combine.js'
import halftone from './halftone.js'
import tiles from './tiles.js'

export default combine(
  { reach: 1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 1, spring: 30, damp: 1, turb: 0, plain: true },
  [halftone, tiles],
  (sim, dt, params, on) => {
    const p = sim.pointer, near = { ...params, reach: params.reach * 0.5 }
    on(0, (part, kind) => { if (p.inside) sim.reach(dt, near, kind) })
    on(1, (part, kind) => {
      if (p.inside) part.wave(sim, p.x, p.y, sim.span(params, kind.reach), params, sim.span(near, 1.15))
      part.turn(sim, dt, params)
    })
  },
)
