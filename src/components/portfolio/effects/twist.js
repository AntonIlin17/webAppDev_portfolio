// Twist: the picture winds up around the pointer like taffy, and unwinds when it leaves.
//
// Nothing is thrown or pushed. Every dot in reach is turned about the pointer, most at the
// middle and not at all at the edge, by one amount for the whole patch. That amount grows the
// longer the pointer stays and the faster it moves, and when the pointer goes it runs back on
// a spring, so the picture swings past true and settles.
import { clamp, LOOSE } from '../grainTools.js'

const MOST = 3.4 // how far the very middle can be turned, in radians

export default {
  tune: { reach: 1.1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 46, damp: 0.3, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    if (sim.pointer.inside) sim.sweep(dt, sim.span(params, kind.reach), Infinity, params.ragged)
  },

  move(sim, dt, params, kind) {
    const { cols, x, y, state, pointer: p, memo } = sim
    const far = sim.span(params, kind.reach) * 1.4 // as far as the ragged edge of the reach can get
    memo.wind ??= 0; memo.rate ??= 0
    if (p.inside) { memo.x = p.x; memo.y = p.y }
    const { steps, h } = sim.pace(dt)
    const most = MOST * clamp(params.force, 0.3, 2), brisk = Math.min(1, p.speed * sim.px / 900)
    const spring = kind.spring * params.speed * params.speed
    const ease = 2 * kind.damp / Math.max(0.3, params.bounce) * Math.sqrt(spring) * params.friction
    for (let pass = 0; pass < steps; pass++) {
      if (p.inside) {
        const want = Math.abs(memo.wind) < most ? (1.1 + 4 * brisk) * params.force * sim.spin : 0
        memo.rate += (want - memo.rate) * (1 - Math.exp(-6 * h))
      } else memo.rate += (-spring * memo.wind - ease * memo.rate) * h
      memo.wind += memo.rate * h
    }
    const flat = !p.inside && Math.abs(memo.wind) < 0.02 && Math.abs(memo.rate) < 0.08
    if (flat) memo.wind = memo.rate = 0
    for (let i = sim.count - 1; i >= 0; i--) {
      if (state[i] !== LOOSE) { sim.tend(i, dt, params, kind); continue }
      const dx = sim.cell[i] % cols - memo.x, dy = ((sim.cell[i] / cols) | 0) - memo.y, distance = Math.hypot(dx, dy)
      if (flat || distance >= far) { sim.retire(i); continue }
      const angle = memo.wind * (1 - distance / far) ** 2, c = Math.cos(angle), s = Math.sin(angle)
      x[i] = memo.x + dx * c - dy * s; y[i] = memo.y + dx * s + dy * c
    }
    sim.moving = sim.count > 0
  },
}
