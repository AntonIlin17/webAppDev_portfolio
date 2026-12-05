// Wildfire: lightning, and a fire wherever it comes down.
//
// The bolts are as in Lightning and the fire as in Ember, but the pointer lights nothing
// itself: each bolt starts a fire at its far end, bigger for a stronger bolt, and the fires
// spread and meet.
import combine from './combine.js'
import ember from './ember.js'
import lightning from './lightning.js'

export default combine(
  { reach: 1.5, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 1, spring: 30, damp: 1, turb: 0, plain: true },
  [lightning, ember],
  (sim, dt, params, on) => {
    on(0, (part, kind) => part.seek(sim, dt, params, kind))
    const ends = on.memo(0).ended || []
    on(1, (part) => {
      for (const end of ends) part.ignite(sim, end.x, end.y, 5 + 7 * end.power, 0.8 * end.power, 1.4)
      part.burn(sim, dt, params)
    })
  },
)
