// Filings: the dots near the pointer line up into spikes around it, like iron filings on a magnet.
//
// The dots are not pushed anywhere: each is given a place on the nearest of a ring of spokes
// through the pointer, and is sprung to it. The spokes turn to face the way the pointer is going,
// some reach further than others, and the pull fades toward the end of each.
import { clamp, hash, LOOSE } from '../grainTools.js'

export default {
  tune: { reach: 1.1, rate: 70, hover: 1, gravity: 0, drag: 0, wait: 0.3, spring: 46, damp: 0.8, turb: 0, plain: true },

  move(sim, dt, params, kind) {
    const { cols, x, y, vx, vy, state, timer, pointer: p, memo } = sim
    const radius = sim.span(params, kind.reach)
    memo.turn ??= hash(9, sim.seed) * 6.283
    if (p.inside && p.speed * sim.px > 40) {
      let off = Math.atan2(p.vy, p.vx) - memo.turn
      off -= Math.round(off / 6.283) * 6.283
      memo.turn += off * (1 - Math.exp(-dt * 6))
    }
    const turn = memo.turn
    const spokes = clamp(Math.round(radius * sim.px / 5.5), 14, 44), gap = 6.283 / spokes
    const slack = Math.max(0.3, params.bounce)
    const { steps, h } = sim.pace(dt)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        const homeX = sim.cell[i] % cols, homeY = (sim.cell[i] / cols) | 0
        const dx = homeX - p.x, dy = homeY - p.y, distance = Math.hypot(dx, dy)
        let toX = homeX, toY = homeY
        // Held for as long as the pointer could loosen it again, so the edge does not flicker.
        const held = p.inside && distance < radius * 1.45
        if (held && distance > 0.01) {
          const angle = Math.atan2(dy, dx), spoke = Math.round((angle - turn) / gap)
          const long = radius * (0.75 + 0.5 * hash(((spoke % spokes) + spokes) % spokes, sim.seed))
          const grip = Math.min(1, Math.max(0, 1 - distance / long) * 2.2 * params.force)
          if (grip > 0) {
            const along = angle + (turn + spoke * gap - angle) * grip
            const out = distance + (sim.b[i] - 0.5) * 1.6 * grip
            toX = p.x + Math.cos(along) * out; toY = p.y + Math.sin(along) * out
          }
        }
        const spring = 190 * (0.6 + 0.8 * sim.a[i]), ease = 2 * 0.5 / slack * Math.sqrt(spring) * params.friction
        vx[i] += (spring * (toX - x[i]) - ease * vx[i]) * h
        vy[i] += (spring * (toY - y[i]) - ease * vy[i]) * h
        x[i] += vx[i] * h; y[i] += vy[i] * h
        if (Math.abs(vx[i]) + Math.abs(vy[i]) > 1.5) moving = true
        if (held) timer[i] = kind.wait * params.wait * (0.55 + 0.9 * sim.b[i])
        else {
          timer[i] -= h
          if (timer[i] <= 0) sim.home(i, params, kind)
        }
      }
    }
    sim.moving = moving
  },
}
