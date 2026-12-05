// Heat: the pointer warms the picture, and the warmth shows.
//
// Nothing is thrown about. Under the dots is a field of heat that the pointer adds to, which
// spreads, rises a little and is slowly lost. A dot takes the colour of how hot its place is:
// white under the pointer, then yellow, orange, a deep red, and its own colour again, so that
// the path the pointer took is left glowing and cools from its edges. Where it is hottest the
// dots shimmer, a dot up or down, as things do seen through hot air.
import { clamp, FIRE, LOOSE, mix, noise, tone } from '../grainTools.js'

const GRID = 2 // dots to a side of one place in the field
const SHOWS = 0.1 // how warm a place must be before its dots show it
const GLOW = tone(255, 170, 90)

function field(sim) {
  const memo = sim.memo
  if (!memo.heat) {
    memo.wide = Math.ceil(sim.cols / GRID) + 1; memo.high = Math.ceil(sim.rows / GRID) + 1
    memo.heat = new Float32Array(memo.wide * memo.high); memo.next = new Float32Array(memo.wide * memo.high)
    memo.warm = 0
  }
  return memo
}

export default {
  tune: { reach: 0.5, rate: 0, hover: 0.6, gravity: 0, drag: 0, wait: 1, spring: 30, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const memo = field(sim), { cols, rows, pointer: p } = sim, { wide, high } = memo
    let { heat, next } = memo
    if (p.inside) {
      // Along the path it has just taken, so that a quick pointer leaves no gaps.
      const radius = Math.max(1.5, sim.span(params, kind.reach) / GRID), brisk = Math.min(1, p.speed * sim.px / 700)
      // It warms toward a heat that is greatest in the middle, so a still pointer makes a glow, not a blank.
      const gain = 1 - Math.exp(-(kind.hover + (1 - kind.hover) * brisk) * 11 * dt), most = 0.55 + 0.4 * clamp(params.force, 0.3, 1.6)
      const jump = Math.hypot(p.x - p.fromX, p.y - p.fromY), pieces = jump > radius * GRID * 3 ? 1 : Math.max(1, Math.ceil(jump / (radius * GRID * 0.5)))
      for (let piece = 1; piece <= pieces; piece++) {
        const cx = (pieces === 1 ? p.x : p.fromX + (p.x - p.fromX) * piece / pieces) / GRID, cy = (pieces === 1 ? p.y : p.fromY + (p.y - p.fromY) * piece / pieces) / GRID
        for (let gy = Math.max(0, Math.floor(cy - radius)); gy <= Math.min(high - 1, Math.ceil(cy + radius)); gy++) {
          for (let gx = Math.max(0, Math.floor(cx - radius)); gx <= Math.min(wide - 1, Math.ceil(cx + radius)); gx++) {
            const fall = 1 - Math.hypot(gx - cx, gy - cy) / radius
            const aim = most * fall * (2 - fall)
            if (fall > 0 && aim > heat[gy * wide + gx]) heat[gy * wide + gx] += (aim - heat[gy * wide + gx]) * gain
          }
        }
      }
      memo.warm = 1
    }
    if (!memo.warm) return
    const keep = Math.exp(-dt * 0.85 / Math.max(0.2, params.wait)), share = 1 - Math.exp(-dt * 3.2)
    let warm = 0
    for (let gy = 0; gy < high; gy++) {
      for (let gx = 0; gx < wide; gx++) {
        const at = gy * wide + gx, here = heat[at]
        const around = ((gx ? heat[at - 1] : here) + (gx < wide - 1 ? heat[at + 1] : here) + (gy ? heat[at - wide] : here) * 0.8 + (gy < high - 1 ? heat[at + wide] : here) * 1.2) / 4
        if (here < 0.01 && around < 0.01) { next[at] = 0; continue }
        const now = next[at] = (here + (around - here) * share) * keep
        if (now > warm) warm = now
        if (now < SHOWS) continue
        // Warm: its dots are taken, to be shown in the colour of their heat.
        for (let y = gy * GRID; y < Math.min(rows, gy * GRID + GRID); y++) {
          for (let x = gx * GRID; x < Math.min(cols, gx * GRID + GRID); x++) if (sim.askable(y * cols + x)) sim.note(y * cols + x, 1, x, y)
        }
      }
    }
    memo.heat = next; memo.next = heat
    memo.warm = warm > 0.02 ? warm : 0
  },

  move(sim, dt, params) {
    const { cols, x, y, state, color, ink, owner, pointer: p } = sim, memo = field(sim), { heat, wide } = memo
    const waver = 1.3 * params.turbulence
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      const cell = sim.cell[i], homeX = cell % cols, homeY = (cell / cols) | 0
      // The heat of its own spot, taken between the four places round it.
      const fx = homeX / GRID, fy = homeY / GRID, gx = Math.floor(fx), gy = Math.floor(fy), at = gy * wide + gx
      const tx = fx - gx, ty = fy - gy
      const warmth = (heat[at] * (1 - tx) + heat[at + 1] * tx) * (1 - ty) + (heat[at + wide] * (1 - tx) + heat[at + wide + 1] * tx) * ty
      if (state[i] !== LOOSE || warmth < SHOWS * 0.8) { sim.retire(i); continue }
      x[i] = homeX
      y[i] = homeY + (warmth > 0.7 ? Math.round((noise(homeX * 0.3, homeY * 0.2 - sim.time * 3) - 0.5) * waver * warmth) : 0)
      color[i] = mix(ink[i], FIRE(0.82 - 0.82 * Math.min(1, warmth)), Math.min(1, (warmth - SHOWS * 0.8) * 2.4))
    }
    if (p.inside && memo.warm > 0.3) sim.light(p.x, p.y, 16, 0.45 * Math.min(1, memo.warm), GLOW)
    sim.moving = memo.warm > 0 || sim.count > 0
  },
}
