// Frost: ice grows out over the picture from the pointer, and melts back.
//
// A crystal starts where the pointer is and sends out six arms, each of which throws off
// side arms at the same angle, shorter and shorter, as frost does on a window. It grows
// slowly. The ice is drawn over the picture in blue-white, glinting here and there; the
// picture near it is lit cold, and there is a breath of frost on the bare ground round the
// pointer. Left alone, a crystal melts from its tips inward, and the odd drop falls from it.
import { clamp, FALL, hash, ICE, sieve, tone } from '../grainTools.js'

const COLD = tone(170, 214, 255)
const SPEED = 110 // how fast an arm grows, in pixels a second
const MOST = 6000 // dots of ice at once

export default {
  tune: { reach: 1.1, rate: 0, hover: 1, gravity: 0.5, drag: 0, wait: 1.6, spring: 30, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, memo, seed } = sim
    const arms = memo.arms ??= [], crystals = memo.crystals ??= []
    const range = sim.span(params, kind.reach)
    if (p.inside && range >= 6) {
      const last = crystals[crystals.length - 1]
      if (!last || (sim.time - last.at > 0.28 && Math.hypot(p.x - last.x, p.y - last.y) > range * 0.3)) {
        const moment = seed + sim.ticks * 53, lean = hash(1, moment) * 1.047
        const crystal = { x: p.x, y: p.y, at: sim.time, kept: sim.time, dots: [], long: 0 }
        crystals.push(crystal)
        if (crystals.length > 7) crystals.shift()
        const size = range * 0.42 * Math.sqrt(clamp(params.force, 0.3, 2.5))
        for (let k = 0; k < 6; k++) arms.push({ crystal, x: p.x, y: p.y, angle: lean + k * 1.0472, left: size * (0.7 + 0.3 * hash(k + 3, moment)), gone: 0, level: 0, next: 3 + hash(k, moment) * 3, part: 0 })
      } else if (last && Math.hypot(p.x - last.x, p.y - last.y) < range * 0.5) last.kept = sim.time // kept from melting while the pointer is by
    }
    const grow = SPEED / sim.px * dt
    let total = 0
    for (const crystal of crystals) total += crystal.dots.length / 3
    for (let n = arms.length - 1; n >= 0; n--) {
      const arm = arms[n], crystal = arm.crystal
      arm.part += grow * (arm.level ? 0.8 : 1)
      while (arm.part >= 1) {
        arm.part--
        arm.x += Math.cos(arm.angle); arm.y += Math.sin(arm.angle)
        arm.left--; arm.gone++; arm.next--
        const x = Math.round(arm.x), y = Math.round(arm.y)
        const out = x < 0 || x >= cols || y < 0 || y >= rows
        if (!out && total < MOST) { crystal.dots.push(x, y, arm.gone); total++ }
        crystal.long = Math.max(crystal.long, arm.gone)
        // Side arms, a pair at a time, each shorter than the arm it grows from.
        if (arm.next <= 0 && arm.level < 2 && arm.left > 3 && arms.length < 400) {
          arm.next = 3 + (arm.level ? 2 : 1) + hash(arm.gone, n + seed) * 2
          for (const side of [-1, 1]) arms.push({ crystal, x: arm.x, y: arm.y, angle: arm.angle + side * 1.0472, left: arm.left * 0.45, gone: arm.gone, level: arm.level + 1, next: 3, part: 0 })
        }
        if (arm.left <= 0 || out || total >= MOST) { arms.splice(n, 1); break }
      }
    }
  },

  move(sim, dt, params, kind) {
    const { pointer: p, memo } = sim, crystals = memo.crystals ??= [], drops = memo.drops ??= []
    const lasts = kind.wait * params.wait, glint = Math.floor(sim.time * 9)
    for (let n = crystals.length - 1; n >= 0; n--) {
      const crystal = crystals[n], melting = Math.max(0, (sim.time - crystal.kept - lasts) / 1.1)
      if (melting >= 1) { crystals.splice(n, 1); continue }
      const keep = crystal.long * (1 - melting) + 1, { dots } = crystal
      for (let k = 0; k < dots.length; k += 3) {
        const along = dots[k + 2]
        if (along > keep) continue
        const x = dots[k], y = dots[k + 1], edge = keep - along < 2 && melting > 0
        // Blue in the body of an arm, white toward its tip, and a glint that comes and goes.
        const shine = hash(x * 31 + y, glint) < 0.035
        sim.mote(x, y, shine ? ICE(0) : edge ? ICE(0.85) : ICE(0.62 - 0.4 * along / (crystal.long + 1) + 0.12 * hash(x, y)))
        if (edge && hash(x + y * 13, sim.ticks) < 0.004 && drops.length < 40) drops.push({ x, y, vy: 0, age: 0 })
      }
      if (n >= crystals.length - 3) sim.light(crystal.x, crystal.y, crystal.long * 0.9 + 6, 0.5 * (1 - melting), COLD)
    }
    // Breath on the bare ground round the pointer.
    if (p.inside && crystals.length) {
      const reach = 9
      for (let dy = -reach; dy <= reach; dy++) {
        for (let dx = -reach; dx <= reach; dx++) {
          const fall = 1 - Math.hypot(dx, dy) / reach, x = Math.round(p.x) + dx, y = Math.round(p.y) + dy
          if (fall > 0 && sieve(x, y, 0.3 * fall)) sim.mote(x, y, ICE(0.9))
        }
      }
    }
    for (let n = drops.length - 1; n >= 0; n--) {
      const drop = drops[n]
      drop.age += dt
      drop.vy += FALL / sim.px * kind.gravity * dt
      drop.y += drop.vy * dt
      if (drop.age > 0.7 || drop.y >= sim.rows) { drops.splice(n, 1); continue }
      sim.mote(drop.x, Math.round(drop.y), ICE(0.3 + drop.age))
    }
    sim.moving = crystals.length > 0 || (memo.arms?.length || 0) > 0 || drops.length > 0
  },
}
