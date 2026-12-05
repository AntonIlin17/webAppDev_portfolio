// Pond: each touch drops a stone, and rings travel out through the picture.
//
// No dot is thrown. A dot's place is its home plus the push of every ring passing it, so the
// dots of a ring move together, rings cross each other, and a dot is home again the moment the
// last ring has gone by.
import { clamp, hash, LOOSE } from '../grainTools.js'

const SPEED = 250 // of a ring, in pixels a second
const WAVE = 38 // from one crest to the next, in pixels
const PUSH = 11 // how far the biggest wave moves a dot, in pixels
const MOST = 7 // rings at once

// How long a ring's train of waves is, in dots.
const train = (sim, params) => WAVE / sim.px * (0.5 + clamp(params.bounce, 0, 2))

export default {
  tune: { reach: 1.35, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 60, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, rings, seed } = sim
    if (p.inside && rings.length < MOST) {
      const since = sim.time - sim.rung, fast = p.speed * sim.px
      let power = 0
      if (sim.entered) power = 1
      else if (fast > 260 && since > 0.2) power = clamp(fast / 1500, 0.4, 1)
      else if (since > 1 + 0.6 * hash(sim.ticks, seed)) power = 0.5
      if (power) {
        rings.push({ x: p.x, y: p.y, born: sim.time, radius: 0, power, size: sim.span(params, kind.reach) * (0.55 + 0.6 * power), lobe: hash(sim.ticks, seed + 3) * 6.283 })
        sim.rung = sim.time
      }
    }
    const length = train(sim, params)
    for (let n = rings.length - 1; n >= 0; n--) {
      const ring = rings[n]
      ring.radius = (sim.time - ring.born) * SPEED / sim.px
      if (ring.radius - length > ring.size) { rings.splice(n, 1); continue }
      // The dots the train is passing over are the ones that move.
      const outer = Math.min(ring.radius, ring.size), inner = ring.radius - length
      const x0 = Math.max(0, Math.floor(ring.x - outer)), x1 = Math.min(cols, Math.ceil(ring.x + outer) + 1)
      const y0 = Math.max(0, Math.floor(ring.y - outer)), y1 = Math.min(rows, Math.ceil(ring.y + outer) + 1)
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const distance = Math.hypot(x - ring.x, y - ring.y)
          if (distance >= outer || distance <= inner) continue
          const cell = y * cols + x
          if (sim.askable(cell)) sim.note(cell, 1, ring.x, ring.y)
        }
      }
    }
  },

  move(sim, dt, params, kind) {
    const { cols, rings, x, y, state } = sim
    const length = train(sim, params), wave = WAVE / sim.px
    const push = PUSH / sim.px * params.force, ragged = params.ragged
    for (let i = sim.count - 1; i >= 0; i--) {
      if (state[i] !== LOOSE) { sim.tend(i, dt, params, kind); continue }
      const homeX = sim.cell[i] % cols, homeY = (sim.cell[i] / cols) | 0
      let offX = 0, offY = 0, passing = false
      for (let n = 0; n < rings.length; n++) {
        const ring = rings[n]
        const dx = homeX - ring.x, dy = homeY - ring.y, distance = Math.hypot(dx, dy)
        const behind = ring.radius - distance // how far the front of the ring has gone past
        if (behind <= 0 || behind >= length || distance >= ring.size) continue
        passing = true
        if (distance < 0.5) continue
        const c = dx / distance, s = dy / distance
        // Stronger on some sides than others, weaker with distance, and nothing at either end of the train.
        const uneven = 1 + ragged * 0.45 * (Math.cos(ring.lobe) * (4 * c * c * c - 3 * c) + Math.sin(ring.lobe) * (3 * s - 4 * s * s * s))
        const size = push * ring.power * uneven * (1 - distance / ring.size) ** 0.7 * Math.min(1, distance / 3)
          * Math.sin(Math.PI * behind / length) * Math.sin(6.283 * behind / wave)
        offX += c * size; offY += s * size
      }
      if (!passing) { sim.retire(i); continue }
      x[i] = homeX + offX; y[i] = homeY + offY
    }
    sim.moving = sim.count > 0 || rings.length > 0
  },
}
