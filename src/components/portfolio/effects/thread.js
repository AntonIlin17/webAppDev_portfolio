// Thread: dots are pulled off the picture into one long thread that trails the pointer.
//
// The thread lies along the path the pointer took. A loosened dot joins it at the pointer and
// is given the next number; every dot's place is so far back along the path from the pointer,
// and each new one moves all the others a step back. So the thread runs out behind the pointer
// like line off a reel, waving a little, and a dot that reaches the end of the path goes home.
import { clamp, HOT, LOOSE } from '../grainTools.js'

const LONG = 620 // the most of the path that is kept, in dots
const APART = 0.6 // dots of path between one dot of thread and the next
const JOIN = 220 // the most dots that can join in a second

export default {
  tune: { reach: 0.55, rate: 30, hover: 0.3, gravity: 0, drag: 0, wait: 1, spring: 30, damp: 0.9, turb: 1 },

  seek(sim, dt, params, kind) {
    const { pointer: p, memo } = sim
    if (!p.inside) return
    // The path, a point every dot of the way.
    const path = memo.path ??= []
    if (!path.length || (sim.entered && sim.count === 0)) { path.length = 0; path.push(p.x, p.y); memo.serial = 0; memo.due = 0 }
    let lastX = path[path.length - 2], lastY = path[path.length - 1], gap = Math.hypot(p.x - lastX, p.y - lastY)
    while (gap >= 1) {
      lastX += (p.x - lastX) / gap; lastY += (p.y - lastY) / gap
      path.push(lastX, lastY)
      gap -= 1
    }
    if (path.length > LONG * 2) path.splice(0, path.length - LONG * 2)
    sim.reach(dt, params, kind)
    memo.due = Math.min(4, memo.due + JOIN * clamp(params.force, 0.3, 2) * dt)
    // A pointer that has stopped pulls no more off: the thread reels in and that is that.
    sim.found.count = memo.still >= 0.6 ? 0 : Math.min(sim.found.count, Math.floor(memo.due))
  },

  wake(sim, i) {
    const memo = sim.memo
    sim.u[i] = memo.serial++
    sim.color[i] = HOT
    memo.due--
  },

  move(sim, dt, params, kind) {
    const { x, y, u, state, pointer: p, memo } = sim
    const path = memo.path ??= []
    memo.serial ??= 0
    // It always runs out a little, and fast once the pointer has gone or has stopped for a
    // moment, so no thread lasts for ever.
    memo.still = p.inside && p.speed * sim.px > 25 ? 0 : (memo.still || 0) + dt
    memo.serial += (memo.still < 0.6 ? 14 : 190) * dt / Math.max(0.2, params.wait)
    const points = path.length / 2, wave = 1.3 * params.turbulence * kind.turb
    const { steps, h } = sim.pace(dt)
    const gather = 1 - Math.exp(-h * 16)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const back = (memo.serial - 1 - u[i]) * APART, at = points - 1 - back
        if (at < 1 || points < 3) { sim.home(i, params, kind); continue }
        const k = Math.min(points - 2, Math.floor(at)), part = at - k
        const ax = path[k * 2], ay = path[k * 2 + 1], bx = path[k * 2 + 2], by = path[k * 2 + 3]
        // Across the thread: a wave that travels along it, and a second strand.
        const across = Math.sin(back * 0.22 - sim.time * 7) * wave * Math.min(1, back / 12) + (u[i] % 2 - 0.5) * 0.9
        x[i] += (ax + (bx - ax) * part - (by - ay) * across - x[i]) * gather
        y[i] += (ay + (by - ay) * part + (bx - ax) * across - y[i]) * gather
      }
    }
    sim.moving = moving
  },
}
