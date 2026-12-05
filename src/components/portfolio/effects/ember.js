// Ember: the pointer sets dots alight, and the fire spreads on its own.
//
// A dot the pointer lights burns where it is, white and then yellow, and while it burns it
// can light a dot a little way off, which gets less fuel than it had. So the fire runs on
// from the pointer in a ragged patch and stops by itself. A burnt dot either glows and goes
// out, or lifts off as an ember that cools from yellow to red. The patch grows back from its
// edge inward.
import { clamp, FALL, GONE, hash, HOT, LOOSE, noise, PALE, tone, WARM } from '../grainTools.js'

const RED = tone(214, 58, 36)
const SPREAD = 22 // how often a burning dot tries to light another, per second
const FLIES = 1, GLOWS = 2 // what `group` says a burnt dot does

// How long grain `i` burns before it is spent, in seconds.
const burning = (sim, i) => 0.16 + 0.3 * sim.b[i]

export default {
  tune: { reach: 0.5, rate: 26, hover: 0.5, gravity: -0.16, drag: 1.6, wait: 1.3, spring: 30, damp: 1, turb: 200, reform: 'fade' },

  seek(sim, dt, params, kind) {
    const { cols, rows, state, u, w, wind } = sim
    if (sim.pointer.inside) sim.reach(dt, params, kind)
    const chance = 1 - Math.exp(-SPREAD * dt), less = 0.15 / clamp(params.force, 0.2, 3)
    // It spreads a little further the way the air is moving, and upward.
    const leanX = clamp(wind.x * sim.px / 500, -1, 1) * 1.2
    for (let i = 0; i < sim.count; i++) {
      if (state[i] !== LOOSE || w[i] >= burning(sim, i) || u[i] < less * 0.5) continue
      const cell = sim.cell[i], moment = sim.ticks * 977 + sim.seed
      if (hash(cell, moment) >= chance) continue
      const homeX = cell % cols, homeY = (cell / cols) | 0
      const toX = homeX + Math.round((hash(cell, moment + 1) - 0.5) * 6.4 + leanX)
      const toY = homeY + Math.round((hash(cell, moment + 2) - 0.5) * 6.4 - 0.4)
      if (toX < 0 || toX >= cols || toY < 0 || toY >= rows || !sim.askable(toY * cols + toX)) continue
      const fuel = u[i] - less * (0.5 + hash(cell, moment + 3))
      // A dot lit by another is noted with its fuel below zero, to tell it from one the pointer lit.
      if (fuel > 0) sim.note(toY * cols + toX, -fuel, homeX, homeY)
    }
  },

  wake(sim, i, pull) {
    sim.u[i] = pull < 0 ? -pull : 0.6 + 0.4 * pull // fuel
    sim.color[i] = PALE
  },

  move(sim, dt, params, kind) {
    const { x, y, vx, vy, u, w, group, state, timer, color, wind } = sim
    const unit = 1 / sim.px
    const lift = FALL * unit * (kind.gravity + params.gravity), air = kind.turb * params.turbulence * unit
    const { steps, h } = sim.pace(dt)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const a = sim.a[i], b = sim.b[i], burn = burning(sim, i)
        w[i] += h
        if (w[i] < burn) { color[i] = w[i] < burn * 0.45 ? PALE : HOT; continue }
        if (!group[i]) {
          group[i] = a < 0.4 ? FLIES : GLOWS
          vx[i] = (b - 0.5) * 50 * unit; vy[i] = -(20 + 70 * b) * unit
        }
        const age = w[i] - burn
        let spent
        if (group[i] === GLOWS) {
          spent = age / (0.14 + 0.3 * a)
          color[i] = spent < 0.45 ? WARM : RED
        } else {
          const angle = noise(x[i] * sim.px / 60, y[i] * sim.px / 60 - sim.time * 0.6) * 12.566
          vx[i] += (Math.cos(angle) * air + (wind.x * 0.4 - vx[i]) * 1.5) * h
          vy[i] += (Math.sin(angle) * air * 0.5 + lift) * h
          const slow = Math.exp(-kind.drag * params.friction * h)
          vx[i] *= slow; vy[i] *= slow
          x[i] += vx[i] * h; y[i] += vy[i] * h
          spent = age / ((0.5 + 2.6 * a) * params.wait)
          color[i] = spent < 0.3 ? HOT : spent < 0.62 ? WARM : RED
        }
        if (spent >= 1) {
          // Out. The dots that had most fuel, nearest where it started, are the last to grow back.
          state[i] = GONE
          color[i] = 0
          timer[i] = kind.wait * params.wait * (0.5 + 1.3 * u[i])
        }
      }
    }
    sim.moving = moving
  },
}
