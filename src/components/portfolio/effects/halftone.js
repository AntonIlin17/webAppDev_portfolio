// Halftone: dots near the pointer clump into the round blobs of a newspaper picture.
//
// The picture is sampled again, more coarsely. There is a grid of points a few dots apart; a
// loosened dot joins the nearest one and takes the next place on a spiral round it, so each
// point grows a solid disc whose size is the number of dots it took: big where the picture is
// dense, small where it is thin. When the pointer has moved off, a disc's dots go home from
// the outside in.
import { LOOSE } from '../grainTools.js'

const PITCH = 15 // from one point to the next, in pixels

export default {
  tune: { reach: 1, rate: 60, hover: 1, gravity: 0, drag: 0, wait: 0.45, spring: 40, damp: 0.9, turb: 0 },

  wake(sim, i) {
    const memo = sim.memo
    memo.points ??= new Map()
    memo.pitch ??= Math.max(3, Math.round(PITCH / sim.px))
    const column = Math.round((sim.cell[i] % sim.cols) / memo.pitch), row = Math.round(((sim.cell[i] / sim.cols) | 0) / memo.pitch)
    const key = row * 4096 + column + 1
    let point = memo.points.get(key)
    if (!point) memo.points.set(key, point = { x: column * memo.pitch, y: row * memo.pitch, next: 0, live: 0, until: 0 })
    sim.group[i] = key
    sim.u[i] = point.next++ // its place on the spiral
    point.live++
  },

  move(sim, dt, params, kind) {
    const { x, y, u, group, state, pointer: p, memo } = sim
    const points = memo.points ??= new Map(), radius = sim.span(params, kind.reach)
    for (const [key, point] of points) {
      if (!point.live) { points.delete(key); continue }
      if (p.inside && Math.hypot(point.x - p.x, point.y - p.y) < radius * 1.45) point.until = sim.time + kind.wait * params.wait
    }
    // A disc swells a little as it fills, and breathes.
    const swell = 0.62 * Math.sqrt(Math.min(1.6, Math.max(0.4, params.force))) * (1 + 0.06 * Math.sin(sim.time * 4))
    const { steps, h } = sim.pace(dt)
    const gather = 1 - Math.exp(-h * 11)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const point = points.get(group[i])
        if (!point || sim.time > point.until + Math.max(0, point.next - u[i]) * 0.012) {
          if (point) point.live--
          group[i] = 0
          sim.home(i, params, kind)
          continue
        }
        const out = swell * Math.sqrt(u[i]), angle = u[i] * 2.39996
        x[i] += (point.x + Math.cos(angle) * out - x[i]) * gather
        y[i] += (point.y + Math.sin(angle) * out - y[i]) * gather
      }
    }
    sim.moving = moving
  },
}
