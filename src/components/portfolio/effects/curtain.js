// Curtain: the picture parts at the pointer, gathers in pleats to either side, and swings shut.
//
// Everything moves sideways about a seam, the pointer's column. How far open it is, is one
// number for the whole patch, on a spring: it opens briskly, and when the pointer goes it
// closes past shut and back. A dot keeps its row; its distance from the seam is squeezed
// toward the edge of the reach to make room, and bunched a little to show the folds.
import { clamp, hash, LOOSE } from '../grainTools.js'

const PLEAT = 15 // from one fold to the next, in pixels

export default {
  tune: { reach: 1.1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 38, damp: 0.28, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    if (sim.pointer.inside) sim.sweep(dt, sim.span(params, kind.reach), Infinity, params.ragged)
  },

  move(sim, dt, params, kind) {
    const { cols, x, state, pointer: p, memo } = sim
    const far = sim.span(params, kind.reach) * 1.4
    memo.open ??= 0; memo.rate ??= 0
    if (p.inside) { memo.x = p.x; memo.y = p.y }
    const { steps, h } = sim.pace(dt)
    const spring = p.inside ? 70 : kind.spring * params.speed * params.speed
    const ease = 2 * (p.inside ? 0.7 : kind.damp / Math.max(0.3, params.bounce)) * Math.sqrt(spring) * params.friction
    for (let pass = 0; pass < steps; pass++) {
      memo.rate += (spring * ((p.inside ? 1 : 0) - memo.open) - ease * memo.rate) * h
      memo.open += memo.rate * h
    }
    const shut = !p.inside && Math.abs(memo.open) < 0.01 && Math.abs(memo.rate) < 0.05
    if (shut) memo.open = memo.rate = 0
    const wide = clamp(memo.open * 0.5 * params.force, -0.3, 0.85), pleat = PLEAT / sim.px
    for (let i = sim.count - 1; i >= 0; i--) {
      if (state[i] !== LOOSE) { sim.tend(i, dt, params, kind); continue }
      const cell = sim.cell[i], dx = cell % cols - memo.x, dy = ((cell / cols) | 0) - memo.y
      const edge = Math.abs(dy) < far ? Math.sqrt(far * far - dy * dy) : 0, from = Math.abs(dx)
      if (shut || from >= edge) { sim.retire(i); continue }
      // Widest level with the pointer, closing to nothing above and below.
      const gap = wide * edge * (1 - (dy / far) ** 2)
      let to = gap + from * (edge - gap) / edge
      to += Math.sin(to * 6.283 / pleat) * pleat * 0.13 * memo.open * (1 - from / edge)
      x[i] = memo.x + (dx > 0 || (dx === 0 && hash(cell, sim.seed) < 0.5) ? to : -to)
    }
    sim.moving = sim.count > 0
  },
}
