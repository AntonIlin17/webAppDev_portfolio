// Arc: the pointer holds a charge, and arcs stand between it and the picture.
//
// A few points on the picture, more of them with more force, are where the arcs come down.
// Each arc is drawn afresh every frame, a jagged line that writhes, with a white core and a
// violet edge. Where it comes down the dots are charged: they turn blue-white and shake, and
// the place is lit. An arc lasts a moment and then finds somewhere else to go, and it is
// stretched as the pointer moves until it lets go.
import { clamp, hash, LOOSE, noise, SPARK, tone } from '../grainTools.js'

const BLUE = tone(190, 206, 255)
const JOINTS = 12 // straight pieces to an arc

// Somewhere for an arc to come down: of a few tries, the first that is not known to be bare ground.
function root(sim, range, roll) {
  const { cols, rows, pointer: p } = sim
  let x = p.x, y = p.y
  for (let attempt = 0; attempt < 5; attempt++) {
    const angle = hash(roll, attempt * 2 + 1) * 6.283, far = range * (0.4 + 0.6 * hash(roll, attempt * 2 + 2))
    x = clamp(Math.round(p.x + Math.cos(angle) * far), 0, cols - 1); y = clamp(Math.round(p.y + Math.sin(angle) * far), 0, rows - 1)
    if (!sim.bare[y * cols + x]) break
  }
  return { x, y, until: sim.time + 0.25 + 0.7 * hash(roll, 31), wave: hash(roll, 32) * 50, power: 0.6 + 0.4 * hash(roll, 33) }
}

export default {
  tune: { reach: 1.3, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0.3, spring: 30, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, memo } = sim
    const arcs = memo.arcs ??= [], range = sim.span(params, kind.reach)
    if (!p.inside || range < 4) { arcs.length = 0; return }
    const count = clamp(Math.round(1 + 2.2 * params.force), 2, 6)
    arcs.length = Math.min(arcs.length, count)
    for (let k = 0; k < count; k++) {
      const arc = arcs[k]
      if (!arc || sim.time > arc.until || Math.hypot(arc.x - p.x, arc.y - p.y) > range * 1.25) arcs[k] = root(sim, range, sim.seed + sim.ticks * 17 + k * 101)
      // The dots where it comes down take the charge.
      const at = arcs[k]
      for (let n = 0; n < 3; n++) {
        const roll = sim.ticks * 7 + k * 13 + n
        const x = at.x + Math.round((hash(roll, 1) - 0.5) * 7), y = at.y + Math.round((hash(roll, 2) - 0.5) * 7)
        if (x >= 0 && x < cols && y >= 0 && y < rows && sim.askable(y * cols + x)) sim.note(y * cols + x, at.power, at.x, at.y)
      }
    }
  },

  wake(sim, i) {
    sim.w[i] = 0
    sim.color[i] = SPARK(0)
  },

  move(sim, dt, params, kind) {
    const { cols, x, y, w, state, color, owner, pointer: p, memo } = sim
    const arcs = memo.arcs ??= [], flicker = Math.floor(sim.time * 30)
    const jag = 0.1 + 0.08 * params.ragged, life = 0.32 * Math.max(0.3, kind.wait / 0.3 * params.wait)
    let moving = arcs.length > 0
    for (let k = 0; k < arcs.length; k++) {
      const arc = arcs[k], dx = arc.x - p.x, dy = arc.y - p.y, long = Math.hypot(dx, dy)
      if (long < 1) continue
      // A line from the pointer to where it comes down, pushed out of true at each joint.
      let fromX = p.x, fromY = p.y
      for (let joint = 1; joint <= JOINTS; joint++) {
        const along = joint / JOINTS, bow = Math.sin(along * Math.PI) * long * jag
        const push = (noise(joint * 1.7 + arc.wave, sim.time * 13) - 0.5) * 2 * bow + (hash(joint + k * 31, flicker) - 0.5) * bow * 0.7
        const toX = p.x + dx * along - dy / long * push, toY = p.y + dy * along + dx / long * push
        const steps = Math.max(1, Math.ceil(Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY))))
        for (let step = 0; step < steps; step++) {
          const mx = Math.round(fromX + (toX - fromX) * step / steps), my = Math.round(fromY + (toY - fromY) * step / steps)
          sim.mote(mx, my, SPARK(0.05 + 0.2 * hash(mx + my * 7, flicker)))
          if (hash(mx * 3 + my, flicker + 1) < 0.4) sim.mote(mx + (hash(mx, my + flicker) < 0.5 ? -1 : 1), my, SPARK(0.5 + 0.3 * along))
        }
        fromX = toX; fromY = toY
      }
      const waver = arc.power * (0.6 + 0.6 * hash(k, flicker))
      sim.light(arc.x, arc.y, 11 + 5 * arc.power, 1.1 * waver, BLUE)
      sim.halo(arc.x, arc.y, 5, 0.5 * waver, SPARK(0.35))
    }
    if (arcs.length) sim.light(p.x, p.y, 13, 0.55, BLUE)
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      if (state[i] !== LOOSE) { sim.retire(i); continue }
      moving = true
      const cell = sim.cell[i], spent = (w[i] += dt) / life
      if (spent >= 1) { sim.retire(i); continue }
      const roll = hash(cell, flicker)
      x[i] = cell % cols + (spent < 0.5 ? (roll < 0.2 ? -1 : roll > 0.8 ? 1 : 0) : 0)
      y[i] = ((cell / cols) | 0) + (spent < 0.5 && hash(cell, flicker + 7) < 0.15 ? -1 : 0)
      color[i] = hash(cell, flicker + 3) < 0.35 * spent ? 0 : SPARK(spent * 0.9)
    }
    sim.moving = moving
  },
}
