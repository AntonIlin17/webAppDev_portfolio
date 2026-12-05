// Signal: round the pointer the picture is on an old screen with a poor signal.
//
// The dots in reach are shown as a tube would show them: every other line dimmer, each dot
// leaning to the red, green or blue of the stripe it falls on, the whole lit faintly from
// behind. Lines slip a dot or two to the side, out of step. A band of interference rolls down
// through it, in which the lines are dragged well out of true, bright, with snow. At the edge
// of the patch the picture is itself again.
import { hash, LOOSE, mix, noise, PALE, shade, tone } from '../grainTools.js'

const STRIPES = [tone(255, 70, 60), tone(90, 255, 120), tone(90, 140, 255)]
const SCREEN = tone(170, 200, 255)

export default {
  tune: { reach: 1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0.25, spring: 30, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    if (sim.pointer.inside) sim.sweep(dt, sim.span(params, kind.reach), Infinity, params.ragged * 0.4)
  },

  wake(sim, i) {
    sim.w[i] = 0
  },

  move(sim, dt, params, kind) {
    const { cols, rows, x, y, w, state, color, ink, owner, pointer: p, memo } = sim
    const radius = sim.span(params, kind.reach), restless = params.turbulence
    // The band of interference rolls down through the patch, and comes round again.
    memo.roll = ((memo.roll ?? 0) + dt * 0.55 * (0.6 + 0.4 * restless)) % 1.6
    const band = p.y - radius + memo.roll * radius * 2, tall = Math.max(3, radius * 0.14)
    const tick = Math.floor(sim.time * 30), linger = kind.wait * params.wait
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      const cell = sim.cell[i], homeX = cell % cols, homeY = (cell / cols) | 0
      const inside = p.inside && Math.hypot(homeX - p.x, homeY - p.y) < radius * 1.12
      w[i] = inside ? 0 : w[i] + dt
      if (state[i] !== LOOSE || w[i] > linger) { sim.retire(i); continue }
      // Lines out of step: mostly still, now and then a dot or two across.
      const slip = (noise(homeY * 0.21, sim.time * 5) - 0.5) * 2
      let across = Math.abs(slip) > 0.55 ? Math.round(slip * 2.4 * restless) : 0
      const inBand = 1 - Math.abs(homeY - band) / tall
      if (inBand > 0) across += Math.round((noise(homeY * 0.9, sim.time * 14) - 0.5) * 14 * inBand * params.force)
      x[i] = homeX + across; y[i] = homeY
      const tint = mix(ink[i], STRIPES[((homeX % 3) + 3) % 3], 0.42)
      color[i] = inBand > 0.2 ? mix(tint, PALE, 0.5 * inBand) : homeY & 1 ? shade(tint, 0.5) : tint
    }
    if (p.inside && sim.count) {
      // Snow in the band, and the glow of the tube.
      for (let k = 0; k < 14; k++) {
        const sx = Math.round(p.x + (hash(k, tick) - 0.5) * radius * 2), sy = Math.round(band + (hash(k, tick + 5) - 0.5) * tall * 2)
        if (sx >= 0 && sx < cols && sy >= 0 && sy < rows && Math.hypot(sx - p.x, sy - p.y) < radius) sim.mote(sx, sy, hash(k, tick + 9) < 0.5 ? PALE : shade(PALE, 0.6))
      }
      sim.light(p.x, p.y, radius * 0.9, 0.3 + 0.08 * hash(1, tick), SCREEN)
    }
    sim.moving = sim.count > 0
  },
}
