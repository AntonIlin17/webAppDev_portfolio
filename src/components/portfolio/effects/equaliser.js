// Equaliser: the dots in reach re-stack into bars that pump up and down like a music display.
//
// A loosened dot is sorted, not thrown: it takes the next place in the bar its column belongs
// to, counted up from a line below the pointer. Each bar is then stretched and squashed in
// time, each to its own beat and more so near the pointer. When the pointer has moved off, a
// bar's dots go home from the top down.
import { clamp, LOOSE, noise } from '../grainTools.js'

const PITCH = 15 // from one bar to the next, in pixels: one column of that is the gap between them

export default {
  tune: { reach: 0.9, rate: 40, hover: 1, gravity: 0, drag: 0, wait: 0.5, spring: 40, damp: 0.9, turb: 0 },

  wake(sim, i) {
    const memo = sim.memo
    memo.bars ??= new Map()
    memo.pitch ??= Math.max(3, Math.round(PITCH / sim.px))
    const k = Math.floor((sim.cell[i] % sim.cols) / memo.pitch)
    let bar = memo.bars.get(k)
    if (!bar) memo.bars.set(k, bar = { next: 0, live: 0, until: 0 })
    sim.group[i] = k + 1
    sim.u[i] = bar.next++ // its place in the bar
    bar.live++
  },

  move(sim, dt, params, kind) {
    const { x, y, u, group, state, pointer: p, memo } = sim
    const bars = memo.bars ??= new Map(), pitch = memo.pitch ??= Math.max(3, Math.round(PITCH / sim.px)), wide = pitch - 1
    const radius = sim.span(params, kind.reach)
    // The line the bars stand on follows the pointer, slowly, while it is among them.
    if (p.inside) {
      const base = p.y + radius * 0.55
      if (memo.base === undefined || !bars.size) memo.base = base
      else if (memo.among) memo.base += (base - memo.base) * (1 - Math.exp(-dt * 3))
    }
    memo.among = false
    const beat = sim.time * 2.6 * clamp(params.turbulence, 0.2, 3)
    for (const [k, bar] of bars) {
      if (!bar.live) { bars.delete(k); continue }
      const from = Math.abs((k + 0.5) * pitch - p.x)
      if (p.inside && from < radius * 1.45) bar.until = sim.time + kind.wait * params.wait
      bar.near = p.inside ? clamp(1 - from / (radius * 1.5), 0, 1) : 0
      if (bar.near > 0) memo.among = true
      // How far apart its rows are: under one they crowd, over one they open into lines.
      bar.stretch = 0.5 + (0.5 + 1.1 * bar.near) * params.force * noise(k * 0.83 + (sim.seed & 63), beat)
      bar.left = k * pitch
    }
    const { steps, h } = sim.pace(dt)
    const gather = 1 - Math.exp(-h * 12)
    let moving = false
    for (let pass = 0; pass < steps; pass++) {
      for (let i = sim.count - 1; i >= 0; i--) {
        if (state[i] !== LOOSE) { if (sim.tend(i, h, params, kind) === 2) moving = true; continue }
        moving = true
        const bar = bars.get(group[i] - 1), level = Math.floor(u[i] / wide)
        // The top of a bar goes first.
        if (!bar || sim.time > bar.until + Math.max(0, bar.next / wide - level) * 0.012) {
          if (bar) bar.live--
          group[i] = 0
          sim.home(i, params, kind)
          continue
        }
        x[i] += (bar.left + u[i] % wide - x[i]) * gather
        y[i] += (memo.base - level * bar.stretch - y[i]) * gather
      }
    }
    sim.moving = moving
  },
}
