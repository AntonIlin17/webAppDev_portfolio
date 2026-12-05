// Cloth: the picture behaves like fabric that the pointer catches and drags a fold of.
//
// The dots are tied together. Under the picture is a net of knots, one every few dots; a knot
// is pulled by the four knots beside it and, weakly, back to where it belongs, and the pointer
// carries the knots it passes over along with it. A dot is where the knots around it put it.
// Where the net meets dots that are not loose, it is pinned.
import { FALL, LOOSE } from '../grainTools.js'

const PULL = 480 // of a knot on its neighbours
const TIE = 44 // of a knot to where it belongs
const LOSS = 5 // how fast a swing dies away

// The net, made to fit the picture the first time it is needed.
function net(sim) {
  const memo = sim.memo
  if (memo.gap) return memo
  memo.gap = Math.max(2, Math.round(9 / sim.px))
  memo.wide = Math.ceil(sim.cols / memo.gap) + 2
  memo.high = Math.ceil(sim.rows / memo.gap) + 2
  const knots = memo.wide * memo.high
  memo.dx = new Float32Array(knots); memo.dy = new Float32Array(knots)
  memo.vx = new Float32Array(knots); memo.vy = new Float32Array(knots)
  memo.loose = new Uint8Array(knots)
  return memo
}

export default {
  tune: { reach: 0.9, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 60, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    if (sim.pointer.inside) sim.sweep(dt, sim.span(params, kind.reach), Infinity, params.ragged)
  },

  move(sim, dt, params, kind) {
    const { cols, x, y, state, pointer: p } = sim
    const { gap, wide, high, dx, dy, vx, vy, loose } = net(sim)
    const radius = sim.span(params, kind.reach), grab = radius * 0.55, most = grab * 1.1
    // A knot is free where there is loose cloth on it.
    loose.fill(0)
    for (let i = 0; i < sim.count; i++) {
      if (state[i] !== LOOSE) continue
      const k = (Math.floor(((sim.cell[i] / cols) | 0) / gap) + 1) * wide + Math.floor((sim.cell[i] % cols) / gap) + 1
      loose[k] = loose[k + 1] = loose[k + wide] = loose[k + wide + 1] = 1
    }
    const sag = FALL / sim.px * 0.05 * params.gravity
    const loss = LOSS * params.friction / Math.max(0.3, params.bounce)
    const { steps, h } = sim.pace(dt)
    let fastest = 0
    for (let pass = 0; pass < steps; pass++) {
      for (let row = 1; row < high - 1; row++) {
        for (let column = 1; column < wide - 1; column++) {
          const k = row * wide + column
          if (!loose[k]) { dx[k] = dy[k] = vx[k] = vy[k] = 0; continue }
          let ax = PULL * (dx[k - 1] + dx[k + 1] + dx[k - wide] + dx[k + wide] - 4 * dx[k]) - TIE * dx[k] - loss * vx[k]
          let ay = PULL * (dy[k - 1] + dy[k + 1] + dy[k - wide] + dy[k + wide] - 4 * dy[k]) - TIE * dy[k] - loss * vy[k] + sag
          if (p.inside) {
            // Caught: the nearer the pointer, the more it goes where the pointer goes.
            const away = Math.hypot((column - 1) * gap + dx[k] - p.x, (row - 1) * gap + dy[k] - p.y)
            if (away < grab) {
              const hold = (1 - away / grab) ** 2 * 30 * params.force
              ax += (p.vx - vx[k]) * hold; ay += (p.vy - vy[k]) * hold
            }
          }
          vx[k] += ax * h; vy[k] += ay * h
        }
      }
      for (let k = 0; k < loose.length; k++) {
        if (!loose[k]) continue
        dx[k] += vx[k] * h; dy[k] += vy[k] * h
        // It only stretches so far.
        const far = Math.hypot(dx[k], dy[k])
        if (far > most) { dx[k] *= most / far; dy[k] *= most / far; vx[k] *= 0.5; vy[k] *= 0.5 }
        const speed = Math.abs(vx[k]) + Math.abs(vy[k])
        if (speed > fastest) fastest = speed
      }
    }
    for (let i = sim.count - 1; i >= 0; i--) {
      if (state[i] !== LOOSE) { sim.retire(i); continue }
      const homeX = sim.cell[i] % cols, homeY = (sim.cell[i] / cols) | 0
      const column = Math.floor(homeX / gap), row = Math.floor(homeY / gap)
      const k = (row + 1) * wide + column + 1, fx = homeX / gap - column, fy = homeY / gap - row
      const a = (1 - fx) * (1 - fy), b = fx * (1 - fy), c = (1 - fx) * fy, d = fx * fy
      const offX = dx[k] * a + dx[k + 1] * b + dx[k + wide] * c + dx[k + wide + 1] * d
      const offY = dy[k] * a + dy[k + 1] * b + dy[k + wide] * c + dy[k + wide + 1] * d
      // Lying flat again, and out of the pointer's way: the picture has it back.
      const still = Math.abs(offX) + Math.abs(offY) < 0.2
        && Math.abs(vx[k]) + Math.abs(vy[k]) + Math.abs(vx[k + 1]) + Math.abs(vy[k + 1]) + Math.abs(vx[k + wide]) + Math.abs(vy[k + wide]) + Math.abs(vx[k + wide + 1]) + Math.abs(vy[k + wide + 1]) < 1.2
      if (still && !(p.inside && Math.hypot(homeX - p.x, homeY - p.y) < radius * 1.45)) { sim.retire(i); continue }
      x[i] = homeX + offX; y[i] = homeY + offY
    }
    sim.moving = fastest > 0.5
  },
}
