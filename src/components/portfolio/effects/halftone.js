// Halftone: dots near the pointer clump into the round blobs of a newspaper picture.
//
// The picture is sampled again, more coarsely, on a screen set at an angle as a printer's is.
// A loosened dot joins the nearest point of the screen and takes the next place on a spiral
// round it, so each point grows a solid disc whose size is the number of dots it took: big
// where the picture is dense, small where it is thin. A disc swells on a spring, a little
// past its size and back. It is shaded as a bead of ink would be, lit from above and to the
// left: a highlight, a darker far side. Where two big ones nearly touch, the ink bridges
// between them. When the pointer has moved off, a disc's dots go home from the outside in.
import { clamp, LOOSE, shade } from '../grainTools.js'

const PITCH = 15 // from one point to the next, in pixels
const COS = Math.cos(0.26), SIN = Math.sin(0.26) // the screen is turned by about fifteen degrees

export default {
  tune: { reach: 1, rate: 60, hover: 1, gravity: 0, drag: 0, wait: 0.45, spring: 40, damp: 0.9, turb: 0 },

  wake(sim, i) {
    const memo = sim.memo
    memo.points ??= new Map()
    memo.pitch ??= Math.max(3, Math.round(PITCH / sim.px))
    const homeX = sim.cell[i] % sim.cols, homeY = (sim.cell[i] / sim.cols) | 0
    // Its place on the turned screen, and the point of the screen nearest it.
    const column = Math.round((homeX * COS + homeY * SIN) / memo.pitch), row = Math.round((homeY * COS - homeX * SIN) / memo.pitch)
    const key = (row + 2048) * 4096 + column + 2048
    let point = memo.points.get(key)
    if (!point) {
      point = { x: (column * COS - row * SIN) * memo.pitch, y: (column * SIN + row * COS) * memo.pitch, column, row, next: 0, live: 0, until: 0, size: 0, rate: 0, ink: sim.ink[i] }
      memo.points.set(key, point)
    }
    sim.group[i] = key
    sim.u[i] = point.next++ // its place on the spiral
    point.live++
  },

  move(sim, dt, params, kind) {
    const { x, y, u, group, state, color, ink, owner, pointer: p, memo } = sim
    const points = memo.points ??= new Map(), radius = sim.span(params, kind.reach)
    // A disc swells a little as it fills, and breathes.
    const swell = 0.62 * Math.sqrt(clamp(params.force, 0.4, 1.6)) * (1 + 0.05 * Math.sin(sim.time * 4))
    const { steps, h } = sim.pace(dt)
    for (const [key, point] of points) {
      if (!point.live) { points.delete(key); continue }
      if (p.inside && Math.hypot(point.x - p.x, point.y - p.y) < radius * 1.45) point.until = sim.time + kind.wait * params.wait
      // Its size is on a spring, loose enough to swing past and back.
      for (let pass = 0; pass < steps; pass++) {
        point.rate += (260 * (1 - point.size) - 13 * point.rate) * h
        point.size += point.rate * h
      }
      point.wide = swell * point.size * Math.sqrt(point.next)
    }
    const gather = 1 - Math.exp(-h * 11)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      const last = pass === steps - 1
      for (let i = sim.count - 1; i >= 0; i--) {
        if (owner[i] !== sim.own) continue
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const point = points.get(group[i])
        if (!point || sim.time > point.until + Math.max(0, point.next - u[i]) * 0.012) {
          if (point) point.live--
          group[i] = 0
          color[i] = ink[i]
          sim.home(i, params, kind)
          continue
        }
        const out = swell * point.size * Math.sqrt(u[i]), angle = u[i] * 2.39996
        const dx = Math.cos(angle) * out, dy = Math.sin(angle) * out
        x[i] += (point.x + dx - x[i]) * gather
        y[i] += (point.y + dy - y[i]) * gather
        if (!last) continue
        if (point.wide < 1.6) { color[i] = ink[i]; continue }
        // A bead of ink under a light from the upper left: its face, its far side, its highlight.
        const nx = dx / point.wide, ny = dy / point.wide, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))
        const facing = -0.5 * nx - 0.6 * ny + 0.62 * nz, glint = Math.max(0, -0.3 * nx - 0.36 * ny + 0.88 * nz) ** 14
        color[i] = shade(ink[i], Math.round(clamp(0.5 + 0.62 * facing + 0.75 * glint, 0.35, 1.7) * 10) / 10)
      }
    }
    // Where two big discs nearly touch, the ink runs between them.
    const pitch = memo.pitch
    if (pitch) {
      for (const point of points.values()) {
        if (point.wide < pitch * 0.36) continue
        for (const [dc, dr] of [[1, 0], [0, 1]]) {
          const other = points.get((point.row + dr + 2048) * 4096 + point.column + dc + 2048)
          if (!other || other.wide < pitch * 0.36 || point.wide + other.wide < pitch * 0.82) continue
          const gap = pitch - point.wide - other.wide, ax = (other.x - point.x) / pitch, ay = (other.y - point.y) / pitch
          for (let step = 0; step <= gap + 1; step++) {
            const at = point.wide + step - 0.5, bx = point.x + ax * at, by = point.y + ay * at
            sim.mote(bx, by, shade(point.ink, 0.8))
            sim.mote(bx - ay, by + ax, shade(point.ink, 0.62))
          }
        }
      }
    }
    sim.moving = moving
  },
}
