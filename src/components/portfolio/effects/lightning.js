// Lightning: forked bolts crawl out from the pointer through the dots, flash, flicker and go out.
//
// Most of the picture is left alone. A strike starts a few bolts at the pointer; each is a
// line that grows a little every frame, veers at random, sometimes forks, and loses strength
// as it goes. The dots it passes over are lit: pale, then yellow, jumping about by a dot and
// dropping out, in the order the bolt reached them. Then they fade back in.
import { clamp, GONE, hash, HOT, LOOSE, PALE } from '../grainTools.js'

const SPEED = 1500 // how fast a bolt grows, in pixels a second
const PIECE = 3 // the length of each straight piece of it, in dots

export default {
  tune: { reach: 1.5, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0.35, spring: 30, damp: 1, turb: 0, reform: 'fade' },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, memo, seed } = sim
    const bolts = memo.bolts ??= []
    const range = sim.span(params, kind.reach)
    if (p.inside) {
      const since = sim.time - (memo.struck ?? -9), fast = p.speed * sim.px
      const power = sim.entered ? 1 : fast > 380 && since > 0.22 ? clamp(fast / 1300, 0.5, 1) : since > 0.9 + 0.8 * hash(sim.ticks, seed) ? 0.7 : 0
      if (power && range >= 4) {
        memo.struck = sim.time
        const moment = seed + sim.ticks * 37, heading = fast > 120 ? Math.atan2(p.vy, p.vx) : hash(1, moment) * 6.283
        const count = 3 + Math.floor(hash(2, moment) * 2.4)
        for (let k = 0; k < count; k++) {
          // Mostly ahead of a moving pointer; anywhere round a still one.
          const angle = heading + (hash(k + 5, moment) - 0.5) * (fast > 120 ? 2.6 : 6.283)
          bolts.push({ x: p.x, y: p.y, angle, toward: angle, power: power * (0.7 + 0.3 * hash(k + 9, moment)), grown: 0, forks: 0 })
        }
      }
    }
    const grow = SPEED / sim.px * dt
    let piece = 0
    const jag = 1.3 * (0.4 + 0.6 * params.ragged)
    for (let n = bolts.length - 1; n >= 0; n--) {
      const bolt = bolts[n]
      for (let left = grow; left > 0; left -= PIECE) {
        const roll = seed + (sim.ticks * 13 + n * 101 + piece++) * 7
        // It veers, but keeps coming back to the way it set out.
        bolt.angle += (hash(1, roll) - 0.5) * jag + (bolt.toward - bolt.angle) * 0.3
        const toX = bolt.x + Math.cos(bolt.angle) * PIECE, toY = bolt.y + Math.sin(bolt.angle) * PIECE
        for (let step = 0; step <= PIECE * 2; step++) {
          const x = Math.round(bolt.x + (toX - bolt.x) * step / (PIECE * 2)), y = Math.round(bolt.y + (toY - bolt.y) * step / (PIECE * 2))
          for (let side = 0; side < (bolt.power > 0.3 ? 4 : 2); side++) {
            const cx = x + (side & 1), cy = y + (side >> 1)
            if (cx >= 0 && cx < cols && cy >= 0 && cy < rows && sim.askable(cy * cols + cx)) sim.note(cy * cols + cx, bolt.power, bolt.x, bolt.y)
          }
        }
        bolt.x = toX; bolt.y = toY
        bolt.grown += PIECE
        bolt.power -= PIECE / range * (0.8 + 0.6 * hash(2, roll)) / clamp(params.force, 0.3, 3)
        if (bolt.power > 0.25 && bolt.forks < 3 && bolts.length < 40 && hash(3, roll) < 0.13) {
          const turn = (hash(4, roll) < 0.5 ? -1 : 1) * (0.5 + 0.6 * hash(5, roll))
          bolts.push({ x: toX, y: toY, angle: bolt.angle + turn, toward: bolt.toward + turn, power: bolt.power * 0.62, grown: 0, forks: bolt.forks + 1 })
          bolt.forks++
        }
        if (bolt.power <= 0 || toX < -4 || toX > cols + 4 || toY < -4 || toY > rows + 4) { bolts.splice(n, 1); break }
      }
    }
  },

  wake(sim, i, pull) {
    sim.u[i] = pull // how strong the bolt was here
    sim.color[i] = PALE
    sim.timer[i] *= 0.6 + 0.8 * pull
  },

  move(sim, dt, params, kind) {
    const { cols, x, y, w, state, timer, color } = sim
    const flicker = Math.floor(sim.time * 28)
    let moving = (sim.memo.bolts?.length || 0) > 0
    for (let i = sim.count - 1; i >= 0; i--) {
      if (state[i] !== LOOSE) { if (sim.tend(i, dt, params, kind) === 2) moving = true; continue }
      moving = true
      const cell = sim.cell[i], spent = (w[i] += dt) / Math.max(0.03, timer[i])
      if (spent >= 1) {
        state[i] = GONE
        color[i] = 0
        timer[i] = 0.05 + 0.25 * sim.b[i]
        continue
      }
      // It jumps about by a dot, and drops out more and more often.
      const roll = hash(cell, flicker)
      x[i] = cell % cols + (roll < 0.18 ? -1 : roll > 0.82 ? 1 : 0)
      y[i] = ((cell / cols) | 0) + (hash(cell, flicker + 7) < 0.14 ? 1 : 0)
      color[i] = hash(cell, flicker + 3) < 0.1 + 0.5 * spent ? 0 : spent < 0.45 ? PALE : HOT
    }
    sim.moving = moving
  },
}
