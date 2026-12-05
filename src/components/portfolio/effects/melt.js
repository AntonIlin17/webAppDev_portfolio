// Melt: the picture runs like wet paint.
//
// A dot only ever moves straight down (or up, with gravity below zero). How far is the same
// for every dot of a column, and nearly the same for the columns beside it, so the dots run
// together as drips: a strip slides down and leaves bare canvas above it. A drip hangs at the
// end of its run, and is then drawn back.
import { clamp, LOOSE, noise } from '../grainTools.js'

// How runny a column is on this visit, 0 to 1. Most barely run; some run a long way.
const runny = (sim, column) => clamp((noise(column * sim.px / 17, (sim.seed & 255) + 0.5) - 0.42) / 0.3, 0, 1)

export default {
  tune: { reach: 0.8, rate: 60, hover: 0.5, gravity: 1, drag: 0, wait: 1.5, spring: 22, damp: 1, turb: 0 },

  seek(sim, dt, params, kind) {
    if (!sim.pointer.inside) return
    sim.reach(dt, params, kind)
    // Only the columns that run let go: the rest of the picture stays as it is.
    const found = sim.found
    let kept = 0
    for (let n = 0; n < found.count; n++) {
      if (runny(sim, found.cells[n] % sim.cols) <= 0) continue
      found.cells[kept] = found.cells[n]; found.pull[kept] = found.pull[n]
      found.fromX[kept] = found.fromX[n]; found.fromY[kept] = found.fromY[n]
      kept++
    }
    found.count = kept
  },

  wake(sim, i, pull, fromX, fromY, params, kind) {
    const column = sim.cell[i] % sim.cols, row = (sim.cell[i] / sim.cols) | 0
    const run = runny(sim, column)
    const way = kind.gravity + params.gravity
    const length = Math.round((6 + 140 * run * run * (3 - 2 * run)) * params.force * clamp(Math.abs(way), 0.3, 2.5) / sim.px)
    sim.u[i] = row + (way < 0 ? -length : length) // where it stops
    sim.v[i] = (70 + 170 * run) / sim.px / (0.8 + 0.2 * sim.weight[i]) // its top speed
  },

  move(sim, dt, params, kind) {
    const { y, vy, u, v, state, timer } = sim
    const { steps, h } = sim.pace(dt)
    const thick = Math.max(0.2, params.friction), ease = 1 - Math.exp(-6 * h)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        const left = u[i] - y[i]
        if (Math.abs(left) > 0.05) {
          // It gathers speed, and slows as it comes to the end of its run.
          const speed = Math.min(v[i] / thick, Math.abs(left) * 3.5 + 0.8)
          vy[i] += (Math.sign(left) * speed - vy[i]) * ease
          const step = vy[i] * h
          y[i] = Math.abs(step) >= Math.abs(left) ? u[i] : y[i] + step
          moving = true
        } else {
          vy[i] = 0
          timer[i] -= h
          if (timer[i] <= 0) sim.home(i, params, kind)
        }
      }
    }
    sim.moving = moving
  },
}
