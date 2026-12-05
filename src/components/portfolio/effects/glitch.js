// Glitch: bands of the picture jump sideways, hold, and snap back.
//
// Nothing here is physics. The rows are cut into bands of uneven height. A band near the
// pointer keeps picking a new place for a stretch of itself, a whole number of dots to one
// side, and every dot in that stretch is drawn there with no easing. Now and then a band
// flashes white.
import { clamp, hash, PALE } from '../grainTools.js'

// The bands, cut afresh on each visit that starts from a whole picture.
function layout(sim) {
  const memo = sim.memo
  if (memo.bands && !(sim.entered && sim.count === 0)) return memo
  memo.bands = []
  memo.row = new Int16Array(sim.rows)
  for (let y = 0, n = 0; y < sim.rows; n++) {
    const tall = 1 + Math.floor(hash(n, sim.seed + 71) ** 2 * 34 / sim.px)
    const band = { y0: y, y1: Math.min(sim.rows, y + tall), x0: 0, x1: 0, shift: 0, flash: false, until: 0 }
    for (let row = band.y0; row < band.y1; row++) memo.row[row] = n
    memo.bands.push(band)
    y = band.y1
  }
  return memo
}

export default {
  tune: { reach: 1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 60, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { bands } = layout(sim), { cols, pointer: p, seed } = sim
    const radius = sim.span(params, kind.reach)
    if (radius < 1) return
    const restless = clamp(params.turbulence, 0.2, 3), ragged = params.ragged
    for (let n = 0; n < bands.length; n++) {
      const band = bands[n]
      const near = p.inside ? 1 - Math.abs((band.y0 + band.y1 - 1) / 2 - p.y) / radius : 0
      if ((near <= 0 && !band.shift) || sim.time < band.until) continue
      const moment = n + sim.ticks * 131
      const length = hash(moment, seed + 7)
      if (near > 0 && hash(moment, seed) < 0.2 + 0.65 * near) {
        const size = Math.max(1, Math.round((8 + 70 * hash(moment, seed + 1) ** 2) * params.force * (0.4 + 0.6 * near) / sim.px))
        // Mostly the way the pointer is going.
        const way = (Math.abs(p.vx) * sim.px > 60 ? Math.sign(p.vx) : 1) * (hash(moment, seed + 2) < 0.3 ? -1 : 1)
        const half = radius * (0.75 + ragged * (hash(moment, seed + 3) * 0.9 - 0.4))
        const middle = p.x + (hash(moment, seed + 4) - 0.5) * radius * 0.8 * ragged
        band.x0 = Math.max(0, Math.floor(middle - half)); band.x1 = Math.min(cols, Math.ceil(middle + half))
        band.shift = size * way
        band.flash = hash(moment, seed + 5) < 0.06
        band.until = sim.time + (0.05 + 0.22 * length) / restless
        for (let y = band.y0; y < band.y1; y++) {
          for (let x = band.x0; x < band.x1; x++) if (sim.askable(y * cols + x)) sim.note(y * cols + x, 1, p.x, p.y)
        }
      } else {
        band.shift = 0
        band.until = near > 0 ? sim.time + (0.04 + 0.2 * length) / restless : 0
      }
    }
  },

  wake(sim, i) {
    sim.group[i] = sim.memo.row[(sim.cell[i] / sim.cols) | 0] + 1
  },

  move(sim) {
    const { cols, x, color, ink } = sim, bands = sim.memo.bands
    for (let i = sim.count - 1; i >= 0; i--) {
      const band = bands?.[sim.group[i] - 1], homeX = sim.cell[i] % cols
      if (!band || !band.shift || homeX < band.x0 || homeX >= band.x1) { sim.retire(i); continue }
      x[i] = homeX + band.shift
      color[i] = band.flash ? PALE : ink[i]
    }
    sim.moving = sim.count > 0
  },
}
