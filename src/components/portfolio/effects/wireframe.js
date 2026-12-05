// Wireframe: dots turn pale and build a turning solid shape that follows the pointer.
//
// The shape is a list of corners and the edges between them, in three dimensions. A loosened
// dot is given a place along an edge and keeps it. Each frame the corners are turned (steadily,
// and faster the way the pointer is moving), flattened with a little perspective, and every
// dot is drawn toward where its place has got to. It takes only as many dots as it has places.
import { clamp, hash, LOOSE, PALE } from '../grainTools.js'

const REST = 2.5 // seconds a still pointer keeps its shape
const R = 1 / Math.sqrt(3)
const SHAPES = [
  { // a cube
    corners: [[-R, -R, -R], [R, -R, -R], [R, R, -R], [-R, R, -R], [-R, -R, R], [R, -R, R], [R, R, R], [-R, R, R]],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]],
  },
  { // a pyramid
    corners: [[0, -0.9, 0], [-0.7, 0.5, -0.7], [0.7, 0.5, -0.7], [0.7, 0.5, 0.7], [-0.7, 0.5, 0.7]],
    edges: [[0, 1], [0, 2], [0, 3], [0, 4], [1, 2], [2, 3], [3, 4], [4, 1]],
  },
  { // a diamond
    corners: [[0, -1, 0], [0, 1, 0], [-0.75, 0, 0], [0.75, 0, 0], [0, 0, -0.75], [0, 0, 0.75]],
    edges: [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [4, 3], [3, 5], [5, 2]],
  },
]

// The shape for this visit, with how far along its whole length each edge starts.
function shape(sim, size) {
  const memo = sim.memo
  if (memo.shape && !(sim.entered && sim.count === 0)) return memo.shape
  memo.visit = (memo.visit || 0) + 1 // never the same shape twice running
  const made = { ...SHAPES[(Math.floor(hash(21, sim.seed) * SHAPES.length) + memo.visit) % SHAPES.length], starts: [0], flat: [] }
  for (const [a, b] of made.edges) {
    const from = made.corners[a], to = made.corners[b]
    made.starts.push(made.starts[made.starts.length - 1] + Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]))
  }
  made.long = made.starts[made.edges.length]
  made.places = Math.round(made.long * size * 1.5)
  Object.assign(memo, { shape: made, live: 0, next: 0, turnX: hash(22, sim.seed) * 6.283, turnY: hash(23, sim.seed) * 6.283, spinX: 0.5, spinY: 0.9 * sim.spin, x: sim.pointer.x, y: sim.pointer.y, vx: 0, vy: 0 })
  return made
}

export default {
  tune: { reach: 0.9, rate: 4, hover: 0.6, gravity: 0, drag: 1.2, wait: 1.1, spring: 30, damp: 0.9, turb: 0 },

  seek(sim, dt, params, kind) {
    if (!sim.pointer.inside || sim.memo.still >= REST) return
    const room = shape(sim, sim.span(params, kind.reach) * 0.5).places - sim.memo.live
    if (room <= 0) return
    sim.reach(dt, params, kind)
    sim.found.count = Math.min(sim.found.count, room)
  },

  wake(sim, i) {
    const memo = sim.memo
    // Places are dealt out so that the shape is whole however few dots it has so far.
    sim.u[i] = (memo.next++ * 0.6180339887) % 1
    sim.color[i] = PALE
    memo.live++
  },

  move(sim, dt, params, kind) {
    const { x, y, u, state, timer, pointer: p, memo } = sim
    const size = sim.span(params, kind.reach) * 0.5 * Math.sqrt(clamp(params.force, 0.4, 2))
    const made = shape(sim, sim.span(params, kind.reach) * 0.5)
    // It keeps up with the pointer, and is spun by the way the pointer moves.
    const fromX = memo.x, fromY = memo.y
    // A pointer that has stopped for a while lets the shape go, as one that has left does.
    memo.still = p.inside && p.speed * sim.px > 25 ? 0 : (memo.still || 0) + dt
    const held = p.inside && memo.still < REST
    if (p.inside) {
      const ease = 1 - Math.exp(-dt * 8)
      memo.vx = (p.x - memo.x) * ease / Math.max(dt, 1e-4); memo.vy = (p.y - memo.y) * ease / Math.max(dt, 1e-4)
      memo.spinY += (p.vx * sim.px / 160 - memo.spinY * 0.4) * dt; memo.spinX += (-p.vy * sim.px / 160 - memo.spinX * 0.4) * dt
    } else { const slow = Math.exp(-kind.drag * params.friction * dt); memo.vx *= slow; memo.vy *= slow }
    memo.x += memo.vx * dt; memo.y += memo.vy * dt
    memo.spinX = clamp(memo.spinX, -7, 7); memo.spinY = clamp(memo.spinY, -7, 7)
    memo.turnX += (memo.spinX + 0.5) * dt; memo.turnY += (memo.spinY + 0.9 * sim.spin) * dt
    const cx = Math.cos(memo.turnX), sx = Math.sin(memo.turnX), cy = Math.cos(memo.turnY), sy = Math.sin(memo.turnY)
    made.flat.length = 0
    for (const [px, py, pz] of made.corners) {
      const turnedX = px * cy + pz * sy, depth = -px * sy + pz * cy
      const turnedY = py * cx - depth * sx, deep = py * sx + depth * cx
      const near = size / (1 + deep * 0.3) // what is further away is drawn smaller
      made.flat.push(memo.x + turnedX * near, memo.y + turnedY * near)
    }
    const { steps, h } = sim.pace(dt)
    const gather = 1 - Math.exp(-h * 10), carryX = (memo.x - fromX) / steps, carryY = (memo.y - fromY) / steps
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        if (held) timer[i] = kind.wait * params.wait * (0.4 + 1.2 * sim.b[i])
        else {
          timer[i] -= h
          if (timer[i] <= 0) { memo.live--; sim.home(i, params, kind); continue }
        }
        const along = u[i] * made.long
        let edge = 0
        while (edge < made.edges.length - 1 && made.starts[edge + 1] <= along) edge++
        const [a, b] = made.edges[edge], part = (along - made.starts[edge]) / (made.starts[edge + 1] - made.starts[edge])
        const toX = made.flat[a * 2] + (made.flat[b * 2] - made.flat[a * 2]) * part
        const toY = made.flat[a * 2 + 1] + (made.flat[b * 2 + 1] - made.flat[a * 2 + 1]) * part
        x[i] += carryX + (toX - x[i]) * gather; y[i] += carryY + (toY - y[i]) * gather
      }
    }
    // Once it has all gone home, the next one is a new shape.
    if (!held && memo.live <= 0 && memo.next > 0) memo.shape = null
    sim.moving = moving
  },
}
