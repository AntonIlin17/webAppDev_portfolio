// Bubbles: dots gather at the pointer into rings that float up, wobble, and pop.
//
// A loosened dot is not thrown: it turns pale and takes a place on the bubble forming at the pointer. When
// the bubble has its dots it lets go and rises as one thing, with a life of its own. When it
// pops, its dots become drops that fall, and go home in the ordinary way.
import { clamp, FALL, hash, LOOSE, PALE } from '../grainTools.js'

const SHINE = -1 // in `v`: this dot is part of the bubble's highlight, not its rim

export default {
  tune: { reach: 0.75, rate: 2.6, hover: 0.5, gravity: -0.2, drag: 1.5, wait: 1.5, spring: 30, damp: 0.9, turb: 50 },

  wake(sim, i, pull, fromX, fromY, params) {
    const memo = sim.memo, p = sim.pointer
    memo.bubbles ??= new Map()
    let bubble = memo.bubbles.get(memo.forming)
    if (!bubble || bubble.free || bubble.filled >= bubble.slots) {
      const id = memo.next = (memo.next || 0) + 1, size = hash(id, sim.seed)
      const radius = (7 + 22 * size * size) * Math.sqrt(clamp(params.force, 0.3, 3)) / sim.px
      bubble = { x: p.x, y: p.y, vx: 0, vy: 0, radius, slots: Math.max(8, Math.round(radius * 6.283 * 1.5)), filled: 0, free: false, popped: false, born: sim.time, life: 0, phase: size * 40 }
      memo.bubbles.set(id, bubble)
      memo.forming = id
    }
    sim.group[i] = memo.forming
    const n = bubble.filled++
    sim.color[i] = PALE
    if (n % 7 === 6) {
      // One dot in seven is the shine, on a short arc inside the upper left.
      sim.u[i] = 3.5 + 0.9 * sim.a[i]
      sim.v[i] = SHINE
    } else {
      sim.u[i] = n * 2.39996 // spaced so that a bubble is round however few dots it has so far
      sim.v[i] = (sim.a[i] - 0.5) * 0.9
    }
  },

  move(sim, dt, params, kind) {
    const { x, y, vx, vy, u, v, group, state, timer, pointer: p, wind } = sim
    const memo = sim.memo, unit = 1 / sim.px
    const bubbles = memo.bubbles ??= new Map()
    const lift = FALL * unit * (kind.gravity + params.gravity)
    for (const [id, bubble] of bubbles) {
      if (bubble.popped) { bubbles.delete(id); continue }
      if (!bubble.free) {
        if (p.inside) {
          const ease = 1 - Math.exp(-dt * 14)
          bubble.x += (p.x - bubble.x) * ease; bubble.y += (p.y - bubble.radius * 1.3 - bubble.y) * ease
        }
        if (bubble.filled >= bubble.slots || !p.inside || sim.time - bubble.born > 0.8) {
          bubble.free = true
          if (memo.forming === id) memo.forming = 0
          bubble.vx = p.vx * 0.2; bubble.vy = p.vy * 0.12 - (20 + 30 * hash(id, sim.seed + 4)) * unit
          bubble.life = (1 + 1.8 * hash(id, sim.seed + 2)) * params.wait
          // One that never got half its dots does not hold together.
          if (bubble.filled < bubble.slots * 0.5) bubble.popped = true
        }
        continue
      }
      // It rises, sways, and is carried a little by the air the pointer stirred.
      const sway = Math.sin(sim.time * 2.3 + bubble.phase) * 46 * unit * params.turbulence
      bubble.vx += (sway + (wind.x * 0.3 - bubble.vx) * 1.2) * dt
      bubble.vy += lift * dt
      const slow = Math.exp(-kind.drag * params.friction * dt)
      bubble.vx *= slow; bubble.vy *= slow
      bubble.x += bubble.vx * dt; bubble.y += bubble.vy * dt
      bubble.life -= dt
      if (bubble.life <= 0 || bubble.y < -bubble.radius * 2 || bubble.y > sim.rows + bubble.radius * 2) bubble.popped = true
    }

    const { steps, h } = sim.pace(dt)
    const gather = 1 - Math.exp(-h * 10)
    let moving = bubbles.size > 0
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const bubble = group[i] ? bubbles.get(group[i]) : null
        if (bubble && !bubble.popped) {
          let angle = u[i], out = bubble.radius * 0.55
          if (v[i] !== SHINE) {
            angle += sim.time * 0.5
            out = bubble.radius * (1 + (bubble.free ? 0.1 : 0) * Math.sin(2 * angle + sim.time * 5 + bubble.phase)) + v[i]
          }
          // Carried with the bubble, and drawn to its own place on it.
          if (bubble.free) { x[i] += bubble.vx * h; y[i] += bubble.vy * h }
          x[i] += (bubble.x + Math.cos(angle) * out - x[i]) * gather
          y[i] += (bubble.y + Math.sin(angle) * out - y[i]) * gather
          continue
        }
        if (group[i]) {
          // Popped: thrown out from where the bubble was, as a drop.
          group[i] = 0
          const b = sim.b[i], centreX = bubble ? bubble.x : x[i], centreY = bubble ? bubble.y : y[i]
          const dx = x[i] - centreX, dy = y[i] - centreY, distance = Math.hypot(dx, dy) || 1
          const speed = (40 + 150 * b) * unit
          vx[i] = (bubble ? bubble.vx : 0) + dx / distance * speed; vy[i] = (bubble ? bubble.vy : 0) + dy / distance * speed
          timer[i] = kind.wait * params.wait * 0.35 * (0.55 + 0.9 * b)
        }
        vy[i] += FALL * unit * 0.7 * h
        const slow = Math.exp(-0.8 * params.friction * h)
        vx[i] *= slow; vy[i] *= slow
        x[i] += vx[i] * h; y[i] += vy[i] * h
        timer[i] -= h
        if (timer[i] <= 0) sim.home(i, params, kind)
      }
    }
    sim.moving = moving
  },
}
