// Collapse: dots spiral into the pointer and are swallowed, then blown back out.
//
// Two stages. While the pointer is over the picture, loose dots are drawn in on a spiral and
// vanish at its middle, where they are only counted. When it has taken enough, or nothing more
// is coming, or the pointer leaves, every swallowed dot is thrown out again from that spot at once.
import { FALL, LOOSE, noise, PALE } from '../grainTools.js'

const IN = 0, HELD = 1, OUT = 2 // what `u` says a grain is doing

export default {
  tune: { reach: 1.1, rate: 20, hover: 1, gravity: 0, drag: 1.2, wait: 0.9, spring: 30, damp: 0.75, turb: 40 },

  wake(sim, i, pull, fromX, fromY, params) {
    // Set off sideways, so it goes in on a spiral.
    const cols = sim.cols, p = sim.pointer
    let dx = sim.cell[i] % cols - p.x, dy = ((sim.cell[i] / cols) | 0) - p.y
    const distance = Math.hypot(dx, dy) || 1
    dx /= distance; dy /= distance
    const speed = (160 + 260 * sim.a[i]) / sim.px * params.force / sim.weight[i] * sim.spin
    sim.vx[i] = -dy * speed; sim.vy[i] = dx * speed
  },

  move(sim, dt, params, kind) {
    const { x, y, vx, vy, u, w, state, timer, color, ink, pointer: p, memo } = sim
    const unit = 1 / sim.px, radius = sim.span(params, kind.reach), core = Math.max(1.2, 5 * unit)
    memo.held ??= 0
    if (p.inside) { memo.x = p.x; memo.y = p.y }
    // It gives back what it has taken once it is full, has had nothing new for a while, or is left alone.
    const full = Math.max(60, Math.round(700 * params.wait))
    let burst = memo.held > 0 && (!p.inside || memo.held >= full || sim.time - memo.fed > 1.1 * params.wait)
    const air = kind.turb * params.turbulence * unit
    const { steps, h } = sim.pace(dt)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        const a = sim.a[i], b = sim.b[i], weight = sim.weight[i]
        if (u[i] === HELD) {
          if (!burst) { x[i] = memo.x; y[i] = memo.y; continue }
          const angle = a * 6.283 + b * 40, speed = (160 + 720 * b * b) * unit * params.force / weight
          x[i] = memo.x + Math.cos(angle) * core; y[i] = memo.y + Math.sin(angle) * core
          vx[i] = Math.cos(angle) * speed + p.vx * 0.3; vy[i] = Math.sin(angle) * speed + p.vy * 0.3
          u[i] = OUT
          w[i] = 0.1 + 0.22 * a // it comes out white-hot for a moment
          color[i] = PALE
          timer[i] = kind.wait * params.wait * (0.55 + 0.9 * b)
          moving = true
          continue
        }
        moving = true
        if (u[i] === IN && p.inside) {
          const dx = x[i] - p.x, dy = y[i] - p.y, distance = Math.hypot(dx, dy) || 0.001
          if (distance < core && !burst) { u[i] = HELD; color[i] = 0; memo.held++; memo.fed = sim.time; continue }
          const nx = dx / distance, ny = dy / distance
          // Pulled harder the closer it gets. What it has of going round dies away, so that it
          // spirals in rather than circling for good.
          const draw = 2600 * unit * params.force * (0.35 + 0.65 * radius / (distance + radius * 0.3))
          const round = (vx[i] * -ny + vy[i] * nx) * (1 - Math.exp(-2.2 * params.friction * h))
          vx[i] += -nx * draw * h + ny * round; vy[i] += -ny * draw * h - nx * round
          const slow = Math.exp(-kind.drag * params.friction * h)
          vx[i] *= slow; vy[i] *= slow
          x[i] += vx[i] * h; y[i] += vy[i] * h
          color[i] = distance < core * 4 ? PALE : ink[i]
          continue
        }
        // Thrown out, or left behind by a pointer that has gone.
        if (w[i] > 0) { w[i] -= h; if (w[i] <= 0) color[i] = ink[i] } else color[i] = ink[i]
        const angle = noise(x[i] * sim.px / 70, y[i] * sim.px / 70 + sim.time * 0.35) * 12.566
        const felt = air * Math.min(1, (Math.abs(vx[i]) + Math.abs(vy[i])) * sim.px / 240)
        vx[i] += Math.cos(angle) * felt / weight * h
        vy[i] += (Math.sin(angle) * felt / weight + FALL * unit * params.gravity) * h
        const slow = Math.exp(-2.4 * params.friction / weight * h)
        vx[i] *= slow; vy[i] *= slow
        x[i] += vx[i] * h; y[i] += vy[i] * h
        timer[i] -= h
        if (timer[i] <= 0) sim.home(i, params, kind)
      }
      if (burst) { memo.held = 0; burst = false }
    }
    sim.moving = moving
  },
}
