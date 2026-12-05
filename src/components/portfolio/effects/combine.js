// Several effects at once on one picture.
//
// Each part is an effect from this folder, left as it is. While a part is being run the
// simulation shows it its own notes (`memo`) and marks what it loosens as its own (`own`), and
// a part only ever moves the grains that are its own, so the parts do not get in each other's
// way. What joins them is `direct`: it is told how to run a part and decides, each frame, what
// each part is asked to do. That is where a bolt that ends starts a fire.
//
//   tune     the numbers of the whole (see VARIANTS in grains.js). Only `reach` matters much:
//            each part still goes by its own.
//   parts    the effects, in the order they are run
//   direct   (sim, dt, params, on) => void, where on(k, (part, kind, memo) => ...) runs part k
//            and on.memo(k) is what part k has noted

export default function combine(tune, parts, direct) {
  const memos = (sim) => (sim.memo.parts ??= parts.map(() => ({})))

  function run(sim, k, job) {
    const whole = sim.memo, own = sim.own
    sim.memo = memos(sim)[k]
    sim.own = k + 1
    try { return job(parts[k], parts[k].tune, sim.memo) } finally { sim.memo = whole; sim.own = own }
  }

  return {
    tune,
    parts,

    seek(sim, dt, params) {
      const on = (k, job) => run(sim, k, job)
      on.memo = (k) => memos(sim)[k]
      direct(sim, dt, params, on)
    },

    wake(sim, i, pull, fromX, fromY, params) {
      if (!sim.owner[i]) sim.owner[i] = 1
      run(sim, sim.owner[i] - 1, (part, kind) => {
        // The time away is the part's own, not the whole's.
        sim.timer[i] = kind.wait * params.wait * (0.55 + 0.9 * sim.b[i])
        part.wake?.(sim, i, pull, fromX, fromY, params, kind)
      })
    },

    move(sim, dt, params) {
      let moving = false
      for (let k = 0; k < parts.length; k++) {
        run(sim, k, (part, kind) => part.move(sim, dt, params, kind))
        moving ||= sim.moving
      }
      sim.moving = moving
    },
  }
}
