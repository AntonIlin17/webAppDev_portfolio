// Short circuit: lightning, and the picture loses its signal with every strike.
//
// The bolts are as in Lightning. The moment they set out, the bands of the picture round the
// pointer are thrown sideways, and again, smaller, wherever a bolt comes down.
import combine from './combine.js'
import glitch from './glitch.js'
import lightning from './lightning.js'

export default combine(
  { reach: 1.5, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 1, spring: 30, damp: 1, turb: 0, plain: true },
  [lightning, glitch],
  (sim, dt, params, on) => {
    const p = sim.pointer
    on(0, (part, kind) => part.seek(sim, dt, params, kind))
    const bolts = on.memo(0), ends = bolts.ended || []
    on(1, (part, kind) => {
      const wide = sim.span(params, kind.reach)
      if (bolts.struck === sim.time) part.tear(sim, p.x, p.y, wide * 0.7, 0.8, params)
      for (const end of ends) part.tear(sim, end.x, end.y, wide * 0.25, 0.8, params)
      part.settle(sim, wide, params)
    })
  },
)
