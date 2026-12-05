// Fireworks: dots gather at the pointer into rockets that climb and burst into coloured shells.
//
// In stages. A loosened dot joins the rocket that is being packed at the pointer. A packed
// rocket climbs as a tight bunch, the slower dots trailing as its tail, and bursts at the top
// of its climb: its dots are thrown out in rings, all in the rocket's one colour, slow and
// fall, blink out now and then, and go home.
import { clamp, FALL, hash, HOT, LOOSE, PALE, WARM } from '../grainTools.js'

const COLOURS = [PALE, HOT, WARM, HOT, PALE]

export default {
  tune: { reach: 0.6, rate: 5, hover: 0.5, gravity: 0.22, drag: 1.7, wait: 1.2, spring: 30, damp: 0.9, turb: 0 },

  wake(sim, i) {
    const memo = sim.memo, p = sim.pointer
    memo.rockets ??= new Map()
    let rocket = memo.rockets.get(memo.packing)
    if (!rocket || rocket.stage || rocket.filled >= rocket.size) {
      const id = memo.next = (memo.next || 0) + 1
      rocket = { x: p.x, y: p.y, vx: 0, vy: 0, stage: 0, filled: 0, size: 70 + Math.floor(hash(id, sim.seed) * 100), born: sim.time, tint: Math.floor(hash(id, sim.seed + 1) * COLOURS.length), rings: 1 + Math.floor(hash(id, sim.seed + 2) * 2.4) }
      memo.rockets.set(id, rocket)
      memo.packing = id
    }
    sim.group[i] = memo.packing
    sim.u[i] = rocket.filled++
    sim.w[i] = rocket.tint // all of a rocket's dots are one colour
    sim.color[i] = COLOURS[rocket.tint]
  },

  move(sim, dt, params, kind) {
    const { x, y, vx, vy, u, w, group, state, timer, color, pointer: p, memo } = sim
    const rockets = memo.rockets ??= new Map(), unit = 1 / sim.px
    const fall = FALL * unit * (kind.gravity + params.gravity)
    for (const [id, rocket] of rockets) {
      if (rocket.stage === 2) { rockets.delete(id); continue }
      if (rocket.stage === 0) {
        if (p.inside) { rocket.x = p.x; rocket.y = p.y }
        if (rocket.filled >= rocket.size || !p.inside || sim.time - rocket.born > 0.55) {
          // Lit. One with hardly any dots only fizzles.
          rocket.stage = rocket.filled < 14 ? 2 : 1
          if (memo.packing === id) memo.packing = 0
          rocket.vx = p.vx * 0.15 + (hash(id, sim.seed + 3) - 0.5) * 70 * unit
          rocket.vy = -(300 + 170 * hash(id, sim.seed + 4)) * unit * Math.sqrt(clamp(params.force, 0.4, 2.5))
        }
        continue
      }
      rocket.vy += FALL * unit * 0.62 * dt
      rocket.x += rocket.vx * dt; rocket.y += rocket.vy * dt
      if (rocket.vy > -45 * unit || rocket.y < 5) rocket.stage = 2 // the top of its climb
    }

    const { steps, h } = sim.pace(dt)
    const blink = Math.floor(sim.time * 14)
    let moving = rockets.size > 0
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const a = sim.a[i], b = sim.b[i]
        const rocket = group[i] ? rockets.get(group[i]) : null
        if (rocket && rocket.stage < 2) {
          // Packed round the pointer, or climbing: the laggards make the tail.
          const angle = u[i] * 2.39996, out = rocket.stage ? 0.9 : 0.5 * Math.sqrt(u[i])
          const gather = 1 - Math.exp(-h * (rocket.stage ? 7 + 30 * a : 12))
          x[i] += (rocket.x + Math.cos(angle) * out - x[i]) * gather
          y[i] += (rocket.y + Math.sin(angle) * out - y[i]) * gather
          continue
        }
        if (group[i]) {
          // The burst: out from the middle in rings, the inner ones slower.
          const ring = rocket ? 1 - (u[i] % rocket.rings) / rocket.rings * 0.55 : 1
          const angle = u[i] * 2.39996 + a * 0.5, speed = (130 + 110 * hash(group[i], sim.seed + 5)) * unit * ring * (0.88 + 0.24 * b) * Math.sqrt(clamp(params.force, 0.4, 2.5))
          if (rocket) { x[i] = rocket.x; y[i] = rocket.y }
          vx[i] = Math.cos(angle) * speed + (rocket ? rocket.vx * 0.4 : 0); vy[i] = Math.sin(angle) * speed
          timer[i] = kind.wait * params.wait * (0.7 + 0.8 * b)
          sim.v[i] = timer[i]
          group[i] = 0
        }
        vy[i] += fall * h
        const slow = Math.exp(-kind.drag * params.friction * h)
        vx[i] *= slow; vy[i] *= slow
        x[i] += vx[i] * h; y[i] += vy[i] * h
        timer[i] -= h
        if (timer[i] <= 0) { sim.home(i, params, kind); continue }
        // Toward the end it blinks.
        color[i] = timer[i] < sim.v[i] * 0.5 && hash(sim.cell[i], blink) < 0.35 ? 0 : COLOURS[w[i]]
      }
    }
    sim.moving = moving
  },
}
