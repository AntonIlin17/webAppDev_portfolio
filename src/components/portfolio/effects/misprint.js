// Misprint: near the pointer the colours of the picture are printed out of register.
//
// A printed picture is several plates laid one over another, each a screen of dots of one
// ink, and when they are not lined up each shows beside the rest. Here the dots in reach stay
// where they are, and two more plates of the same picture are laid over, one blue and one
// yellow, each a coarse screen of its own, pushed apart the way the pointer is going. The push is on a
// spring, so the plates swing out as the pointer moves, overshoot and settle, and slide back
// into register when it leaves.
import { clamp, LOOSE, tone } from '../grainTools.js'

const BLUE = tone(60, 200, 235), YELLOW = tone(255, 206, 84)

export default {
  tune: { reach: 1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0.3, spring: 30, damp: 0.4, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    if (sim.pointer.inside) sim.sweep(dt, sim.span(params, kind.reach), Infinity, params.ragged * 0.4)
  },

  wake(sim, i) {
    sim.w[i] = 0 // how long it has been out of reach
    sim.u[i] = 0 // how near the pointer it last was
  },

  move(sim, dt, params, kind) {
    const { cols, u, w, state, color, ink, owner, pointer: p, memo } = sim
    const radius = sim.span(params, kind.reach), most = 3.6 * clamp(params.force, 0.3, 2.5)
    // Which way the plates are pushed, and how far: a spring that follows the pointer.
    const fast = p.speed * sim.px, aimX = p.inside ? (fast > 30 ? p.vx / p.speed : 0.8) : 0, aimY = p.inside ? (fast > 30 ? p.vy / p.speed : 0.6) : 0
    const pull = p.inside ? 0.55 + 0.45 * Math.min(1, fast / 600) : 0
    const { steps, h } = sim.pace(dt)
    memo.x ??= 0; memo.y ??= 0; memo.vx ??= 0; memo.vy ??= 0
    for (let pass = 0; pass < steps; pass++) {
      const stiff = 90 * params.speed, soft = 2 * kind.damp / Math.max(0.3, params.bounce) * Math.sqrt(stiff)
      memo.vx += (stiff * (aimX * pull - memo.x) - soft * memo.vx) * h; memo.vy += (stiff * (aimY * pull - memo.y) - soft * memo.vy) * h
      memo.x += memo.vx * h; memo.y += memo.vy * h
    }
    const out = Math.hypot(memo.x, memo.y), linger = kind.wait * params.wait
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      const cell = sim.cell[i], homeX = cell % cols, homeY = (cell / cols) | 0
      // While the pointer is here a dot goes by how near it is, and one left behind is soon let
      // go. Once the pointer has gone, each keeps its place on the plates until they are back.
      let near = u[i]
      if (p.inside) {
        near = 1 - Math.hypot(homeX - p.x, homeY - p.y) / (radius * 1.1)
        u[i] = Math.max(0, near)
        w[i] = near > 0 ? 0 : w[i] + dt
      } else w[i] += dt
      if (state[i] !== LOOSE || (w[i] > linger && (p.inside || out < 0.08))) { sim.retire(i); continue }
      color[i] = ink[i]
      const far = most * Math.min(1, Math.max(near, 0) * 4)
      if (far < 0.5) continue
      // Each plate is a screen of its own: clumps of dots, every so far apart.
      const ax = Math.round(memo.x * far), ay = Math.round(memo.y * far)
      if ((ax || ay) && homeX % 6 < 2 && homeY % 6 < 2) sim.mote(homeX + ax, homeY + ay, BLUE)
      const bx = Math.round(-memo.x * far * 0.7 - memo.y * far * 0.25), by = Math.round(-memo.y * far * 0.7 + memo.x * far * 0.25)
      if ((bx || by) && (homeX + 3) % 6 < 2 && (homeY + 3) % 6 < 2) sim.mote(homeX + bx, homeY + by, YELLOW)
    }
    sim.moving = sim.count > 0
  },
}
