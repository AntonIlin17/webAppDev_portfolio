// Scorch: the pointer burns a hole through the picture, as a match does through paper.
//
// A burn starts where the pointer is and spreads outward at an even pace, its edge uneven. A
// dot the edge reaches glows white and yellow for a moment and is gone, burnt through, so that
// what is left is a hole with a thin bright rim, the picture just outside it browned and
// lit by the glow. A few sparks lift off the rim. When a burn has gone as far as it will, the
// rim dies down, and the hole grows back from its edge inward, char first.
import { clamp, FALL, FIRE, hash, LOOSE, noise, shade, tone } from '../grainTools.js'

const GLOW = tone(255, 150, 66)
const SPEED = 62 // how fast the edge moves, in pixels a second
const FLARE = 0.26 // seconds a dot glows as the edge passes

export default {
  tune: { reach: 0.62, rate: 0, hover: 1, gravity: -0.2, drag: 1.5, wait: 1.5, spring: 30, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, memo, seed } = sim
    const burns = memo.burns ??= new Map()
    const size = sim.span(params, kind.reach) * Math.sqrt(clamp(params.force, 0.3, 2.5))
    if (p.inside && size >= 3) {
      const last = memo.last
      if (!last || !burns.has(last.id) || (sim.time - last.at > 0.22 && Math.hypot(p.x - last.x, p.y - last.y) > last.size * 0.75)) {
        const id = memo.next = (memo.next || 0) + 1, roll = seed + sim.ticks * 59
        memo.last = { id, x: p.x, y: p.y, at: sim.time, size: size * (0.6 + 0.4 * hash(1, roll)), radius: 0, was: 0, live: 0, shape: hash(2, roll) * 40, done: 0 }
        burns.set(id, memo.last)
        if (burns.size > 6) burns.delete(burns.keys().next().value)
      }
    }
    for (const burn of burns.values()) {
      if (burn.done) continue
      burn.was = burn.radius
      // It slows as it comes to the end of what it can burn.
      burn.radius += SPEED / sim.px * dt * Math.min(1, 0.25 + 2 * (1 - burn.radius / burn.size))
      if (burn.radius >= burn.size) { burn.done = sim.time; continue }
      const far = Math.ceil(burn.radius * 1.4) + 2
      for (let y = Math.max(0, Math.floor(burn.y - far)); y <= Math.min(rows - 1, Math.ceil(burn.y + far)); y++) {
        for (let x = Math.max(0, Math.floor(burn.x - far)); x <= Math.min(cols - 1, Math.ceil(burn.x + far)); x++) {
          const dx = x - burn.x, dy = y - burn.y
          // How far out the edge has to be to reach this dot: further in some directions than others.
          const out = Math.hypot(dx, dy) * (0.78 + 0.5 * noise(Math.atan2(dy, dx) * 1.6 + 9, burn.shape)) + hash(y * cols + x, seed) * 1.6
          if (out > burn.was && out <= burn.radius && sim.askable(y * cols + x)) sim.note(y * cols + x, out / burn.size, burn.id, 0)
        }
      }
    }
  },

  wake(sim, i, depth, id) {
    const burn = sim.memo.burns?.get(id)
    sim.group[i] = id
    sim.u[i] = depth // how far out in its burn it is, 0 to 1
    sim.w[i] = 0
    sim.color[i] = FIRE(0)
    if (burn) burn.live++
  },

  move(sim, dt, params, kind) {
    const { x, y, u, w, group, state, color, ink, owner, memo } = sim
    const burns = memo.burns ??= new Map(), sparks = memo.sparks ??= []
    const flicker = Math.floor(sim.time * 24), unit = 1 / sim.px
    const mends = 0.45 / Math.max(0.3, params.speed)
    let moving = false, lit = 0
    for (const [id, burn] of burns) {
      moving = true
      // The rim: a ring of light, and the browning just outside it. It dies down once the burn stops.
      const ebb = burn.done ? Math.max(0, 1 - (sim.time - burn.done) / 0.5) : 1
      if (ebb > 0 && lit < 4) {
        const waver = 0.75 + 0.4 * noise(sim.time * 8, id * 3.1)
        sim.light(burn.x, burn.y, 3.5, 1.3 * ebb * waver, GLOW, burn.radius)
        sim.light(burn.x, burn.y, 6, -0.55 * ebb, GLOW, burn.radius + 5)
        lit++
      }
      if (burn.done && !burn.live && sim.time - burn.done > 0.6) burns.delete(id)
    }
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      if (state[i] !== LOOSE) { sim.retire(i); continue }
      moving = true
      const burn = burns.get(group[i]), cell = sim.cell[i]
      if (!burn) { sim.retire(i); continue }
      w[i] += dt
      if (w[i] < FLARE) {
        color[i] = FIRE(0.04 + 0.5 * w[i] / FLARE + 0.1 * hash(cell, flicker))
        if (hash(cell, sim.ticks) < 0.0025 && sparks.length < 80) sparks.push({ x: x[i], y: y[i], vx: (sim.a[i] - 0.5) * 90 * unit, vy: -(50 + 120 * sim.b[i]) * unit, age: 0, life: 0.3 + 0.5 * sim.a[i] })
        continue
      }
      // Burnt through. It grows back once the burn is over, the rim before the middle.
      const due = burn.done ? burn.done + kind.wait * params.wait * (0.5 + 0.2 * sim.b[i]) + (1 - u[i]) * 0.9 : Infinity
      const mended = (sim.time - due) / mends
      if (mended < 0) { color[i] = 0; continue }
      if (mended >= 1) { burn.live--; sim.retire(i); continue }
      color[i] = shade(ink[i], 0.3 + 0.7 * Math.floor(mended * 5) / 5)
    }
    for (let n = sparks.length - 1; n >= 0; n--) {
      const spark = sparks[n]
      spark.age += dt
      if (spark.age >= spark.life) { sparks.splice(n, 1); continue }
      spark.vy += FALL * unit * 0.25 * dt
      spark.x += spark.vx * dt; spark.y += spark.vy * dt
      sim.mote(spark.x, spark.y, FIRE(0.15 + 0.6 * spark.age / spark.life))
      moving = true
    }
    sim.moving = moving
  },
}
