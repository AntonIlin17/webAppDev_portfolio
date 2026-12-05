// Flock: loosened dots become a flock that wheels around the pointer and follows it.
//
// A dot here steers by the dots near it: it turns to fly the way they fly, keeps with them,
// and moves off where they crowd. So that no dot has to look for its neighbours, the picture
// is cut into coarse squares each frame and a dot is told what the squares around it hold.
// The flock is pale, to show against the picture it flies over. A dot flies for a while and
// then peels off home, sooner once the pointer has gone, and others take its place.
import { clamp, LOOSE, noise, PALE } from '../grainTools.js'

const MOST = 3600 // dots in the flock
const SLOW = 80, FAST = 300 // how fast a dot flies, in pixels a second

export default {
  tune: { reach: 0.8, rate: 6, hover: 0.4, gravity: 0, drag: 0, wait: 2.2, spring: 26, damp: 0.9, turb: 60 },

  seek(sim, dt, params, kind) {
    if (sim.pointer.inside && sim.count < MOST) sim.reach(dt, params, kind)
  },

  wake(sim, i) {
    const p = sim.pointer, cols = sim.cols
    const dx = sim.cell[i] % cols - p.x, dy = ((sim.cell[i] / cols) | 0) - p.y, distance = Math.hypot(dx, dy) || 1
    const speed = (120 + 80 * sim.a[i]) / sim.px * sim.spin
    sim.color[i] = PALE
    sim.timer[i] *= 2.5 // how long it flies
    sim.vx[i] = p.vx * 0.4 - dy / distance * speed; sim.vy[i] = p.vy * 0.4 + dx / distance * speed
  },

  move(sim, dt, params, kind) {
    const { cols, rows, x, y, vx, vy, state, timer, pointer: p, memo } = sim
    const unit = 1 / sim.px, size = Math.max(3, Math.round(26 * unit))
    const wide = Math.ceil(cols / size) + 4, high = Math.ceil(rows / size) + 4
    if (!memo.sums || memo.sums.length !== wide * high * 5) { memo.sums = new Float32Array(wide * high * 5); memo.near = new Float32Array(wide * high * 5) }
    const { sums, near } = memo
    const square = (px, py) => clamp(Math.floor(py / size) + 2, 1, high - 2) * wide + clamp(Math.floor(px / size) + 2, 1, wide - 2)
    // What each square holds: how many, where, and which way they are going...
    sums.fill(0)
    for (let i = 0; i < sim.count; i++) {
      if (state[i] !== LOOSE) continue
      const k = square(x[i], y[i]) * 5
      sums[k]++; sums[k + 1] += x[i]; sums[k + 2] += y[i]; sums[k + 3] += vx[i]; sums[k + 4] += vy[i]
    }
    // ...and the same for each square together with the eight around it.
    near.fill(0)
    for (let row = 1; row < high - 1; row++) {
      for (let column = 1; column < wide - 1; column++) {
        const k = (row * wide + column) * 5
        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            const from = ((row + dy) * wide + column + dx) * 5
            if (!sums[from]) continue
            for (let part = 0; part < 5; part++) near[k + part] += sums[from + part]
          }
        }
      }
    }
    const radius = sim.span(params, kind.reach), orbit = Math.max(4, radius * 0.45)
    const air = kind.turb * params.turbulence * unit, slowest = SLOW * unit, fastest = FAST * unit * clamp(params.force, 0.5, 2)
    const { steps, h } = sim.pace(dt)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const at = square(x[i], y[i]), k = at * 5, others = near[k]
        let ax = 0, ay = 0
        if (others > 1) {
          ax += (near[k + 3] / others - vx[i]) * 2.4 + (near[k + 1] / others - x[i]) * 1.2
          ay += (near[k + 4] / others - vy[i]) * 2.4 + (near[k + 2] / others - y[i]) * 1.2
          ax -= (sums[k + 5] - sums[k - 5]) * 16 * unit; ay -= (sums[k + wide * 5] - sums[k - wide * 5]) * 16 * unit
        }
        if (p.inside) {
          // Toward a ring round the pointer, and round it.
          const dx = p.x - x[i], dy = p.y - y[i], distance = Math.hypot(dx, dy) || 0.001
          const inward = clamp((distance - orbit) / orbit, -1, 1.6) * 560 * unit * params.force
          const round = 320 * unit * params.force * sim.spin * orbit / (distance + orbit)
          ax += dx / distance * inward - dy / distance * round; ay += dy / distance * inward + dx / distance * round
        } else {
          timer[i] = Math.min(timer[i], kind.wait * params.wait * (0.2 + 1.3 * sim.b[i]))
          // Left alone, it does not wander out of sight.
          ax += (cols / 2 - x[i]) * 0.6; ay += (rows / 2 - y[i]) * 0.6
        }
        timer[i] -= h
        if (timer[i] <= 0) { sim.home(i, params, kind); continue }
        const angle = noise(x[i] * sim.px / 80 + sim.a[i] * 3, y[i] * sim.px / 80 + sim.time * 0.5) * 12.566
        ax += Math.cos(angle) * air; ay += Math.sin(angle) * air
        vx[i] += ax * h; vy[i] += ay * h
        // A bird neither stops nor bolts.
        const speed = Math.hypot(vx[i], vy[i]) || 0.001, kept = clamp(speed, slowest, fastest) / speed
        vx[i] *= kept; vy[i] *= kept
        x[i] += vx[i] * h; y[i] += vy[i] * h
      }
    }
    sim.moving = moving
  },
}
