// Everything: lightning, fire, tiles, halftone and glitch on one picture, each setting off the next.
//
// Close round the pointer the dots swell into halftone, as if a charge were building. Now and
// then it goes: bolts run out from the pointer. Where a bolt comes down it starts a fire, and
// the bands of the picture there tear sideways for an instant. The strike itself sends a wave
// of turning tiles out across whatever is left. Each part keeps to the dots it took.
import combine from './combine.js'
import ember from './ember.js'
import glitch from './glitch.js'
import halftone from './halftone.js'
import lightning from './lightning.js'
import tiles from './tiles.js'

const BLOBS = 0, BOLTS = 1, FIRE = 2, CARDS = 3, BANDS = 4

export default combine(
  { reach: 1.5, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 1, spring: 30, damp: 1, turb: 0, plain: true },
  [halftone, lightning, ember, tiles, glitch],
  (sim, dt, params, on) => {
    const p = sim.pointer, near = { ...params, reach: params.reach * 0.42 }
    on(BLOBS, (part, kind) => { if (p.inside) sim.reach(dt, near, kind) })
    on(BOLTS, (part, kind) => part.seek(sim, dt, params, kind))
    const bolts = on.memo(BOLTS), ends = bolts.ended || [], struck = bolts.struck === sim.time
    on(FIRE, (part) => {
      for (const end of ends) part.ignite(sim, end.x, end.y, 4 + 5 * end.power, 0.5 * end.power, 1.3)
      part.burn(sim, dt, params)
    })
    on(CARDS, (part, kind) => {
      if (struck) part.wave(sim, p.x, p.y, sim.span(params, kind.reach * 0.8), params, sim.span(near, 1.1))
      part.turn(sim, dt, params)
    })
    on(BANDS, (part, kind) => {
      const wide = sim.span(params, kind.reach)
      for (const end of ends) part.tear(sim, end.x, end.y, wide * 0.22, 0.75, params)
      part.settle(sim, wide, params)
    })
  },
)
