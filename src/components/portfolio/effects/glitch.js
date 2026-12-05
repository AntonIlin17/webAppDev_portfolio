// Glitch: bands of the picture jump sideways, hold, and snap back, like a bad signal.
//
// Nothing here is physics. The rows are cut into bands of uneven height. A band near the
// pointer keeps picking a new place for a stretch of itself, a whole number of dots to one
// side, and every dot in that stretch is drawn there: it lands a dot or two past, rings, and
// holds. For a moment after a jump the colours are out of register, a blue ghost to one side
// and a red to the other, every other row is dimmed like the lines of a screen, and there is
// snow along the tear. Now and then a band flashes white, lights what is round it, and leaves
// a glow that dies down. A few dots stick where they were thrown.
import { clamp, hash, PALE, shade, sieve, SPARK, tone } from '../grainTools.js'

const CYAN = tone(70, 225, 255), ROSE = tone(255, 70, 140), SNOW = tone(190, 190, 200)
const AFTER = 0.28 // seconds a flash goes on glowing

// The bands, cut afresh on each visit that starts from a whole picture.
function layout(sim) {
  const memo = sim.memo
  if (memo.bands && !(sim.entered && sim.count === 0)) return memo
  memo.bands = []
  memo.row = new Int16Array(sim.rows)
  for (let y = 0, n = 0; y < sim.rows; n++) {
    const tall = 1 + Math.floor(hash(n, sim.seed + 71) ** 2 * 34 / sim.px)
    const band = { y0: y, y1: Math.min(sim.rows, y + tall), x0: 0, x1: 0, shift: 0, flash: false, until: 0, at: 0, glow: 0 }
    for (let row = band.y0; row < band.y1; row++) memo.row[row] = n
    memo.bands.push(band)
    y = band.y1
  }
  return memo
}

// Throws band `n` to one side, `near` (0 to 1) being how hard.
function jump(sim, n, near, x, radius, params, heading) {
  const { bands } = sim.memo, band = bands[n], { cols, seed } = sim
  const moment = n + sim.ticks * 131, ragged = params.ragged
  const size = Math.max(1, Math.round((8 + 70 * hash(moment, seed + 1) ** 2) * params.force * (0.4 + 0.6 * near) / sim.px))
  const way = heading * (hash(moment, seed + 2) < 0.3 ? -1 : 1)
  const half = radius * (0.75 + ragged * (hash(moment, seed + 3) * 0.9 - 0.4))
  const middle = x + (hash(moment, seed + 4) - 0.5) * radius * 0.8 * ragged
  if (band.flash) band.glow = sim.time
  band.x0 = Math.max(0, Math.floor(middle - half)); band.x1 = Math.min(cols, Math.ceil(middle + half))
  band.shift = size * way
  band.flash = hash(moment, seed + 5) < 0.07
  band.at = sim.time
  band.until = sim.time + (0.05 + 0.22 * hash(moment, seed + 7)) / clamp(params.turbulence, 0.2, 3)
  for (let y = band.y0; y < band.y1; y++) {
    for (let col = band.x0; col < band.x1; col++) if (sim.askable(y * cols + col)) sim.note(y * cols + col, 1, x, y)
  }
}

/** Tears the bands within `radius` dots of `x`, `y` all at once, `strength` 0 to 1. */
export function tear(sim, x, y, radius, strength, params) {
  const { bands } = layout(sim)
  for (let n = 0; n < bands.length; n++) {
    const band = bands[n], near = 1 - Math.abs((band.y0 + band.y1 - 1) / 2 - y) / radius
    if (near > 0 && hash(n, sim.ticks + sim.seed) < strength) jump(sim, n, near, x, radius, params, hash(n, sim.seed + sim.ticks * 3) < 0.5 ? -1 : 1)
  }
}

/** Lets go of the bands whose time is up. With `p`, the bands near it keep jumping. */
export function settle(sim, radius, params, p = null) {
  const { bands } = layout(sim), restless = clamp(params.turbulence, 0.2, 3)
  for (let n = 0; n < bands.length; n++) {
    const band = bands[n]
    const near = p ? 1 - Math.abs((band.y0 + band.y1 - 1) / 2 - p.y) / radius : 0
    if ((near <= 0 && !band.shift) || sim.time < band.until) continue
    const moment = n + sim.ticks * 131
    if (near > 0 && hash(moment, sim.seed) < 0.2 + 0.65 * near) {
      // Mostly the way the pointer is going.
      jump(sim, n, near, p.x, radius, params, Math.abs(p.vx) * sim.px > 60 ? Math.sign(p.vx) : 1)
    } else {
      if (band.flash) band.glow = sim.time
      band.shift = 0
      band.flash = false
      band.until = near > 0 ? sim.time + (0.04 + 0.2 * hash(moment, sim.seed + 7)) / restless : 0
    }
  }
}

export default {
  tune: { reach: 1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 60, damp: 1, turb: 0, plain: true },
  tear,
  settle,

  seek(sim, dt, params, kind) {
    const radius = sim.span(params, kind.reach)
    if (radius >= 1) settle(sim, radius, params, sim.pointer.inside ? sim.pointer : null)
  },

  wake(sim, i) {
    sim.group[i] = sim.memo.row[(sim.cell[i] / sim.cols) | 0] + 1
    sim.hops[i] = hash(sim.cell[i], sim.seed + 9) < 0.025 ? 1 : 0 // one that will stick
    sim.v[i] = 0
    sim.w[i] = 0
  },

  move(sim, dt) {
    const { cols, x, v, w, color, ink, hops, owner } = sim, bands = sim.memo.bands
    const flicker = Math.floor(sim.time * 30)
    let moving = false
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      moving = true
      const cell = sim.cell[i], band = bands?.[sim.group[i] - 1], homeX = cell % cols, homeY = (cell / cols) | 0
      if (band && band.shift && homeX >= band.x0 && homeX < band.x1) {
        // Thrown: it lands past where it is going, and rings.
        const since = sim.time - band.at
        const ring = Math.round(band.shift * 0.3 * Math.exp(-since * 34) * Math.cos(since * 95))
        v[i] = band.shift + ring
        w[i] = 0
        x[i] = homeX + v[i]
        if (band.flash) { color[i] = PALE; continue }
        color[i] = homeY & 1 ? shade(ink[i], 0.62) : ink[i]
        // Out of register for a moment: a ghost of each colour to either side.
        // It shows as a fringe at the two ends of what was thrown, and a trace within.
        if (since < 0.1) {
          const apart = 1 + (Math.abs(band.shift) > 6 ? 1 : 0), within = hash(cell, 77) < 0.05
          if (homeX - band.x0 < 2 || within) sim.mote(x[i] - apart, homeY, CYAN)
          if (band.x1 - homeX <= 2 || within) sim.mote(x[i] + apart, homeY, ROSE)
        }
        continue
      }
      w[i] += dt
      // Let go. A flash glows on where it was, and a few dots stick where they were thrown.
      if (band && band.glow && sim.time - band.glow < AFTER) {
        const gone = (sim.time - band.glow) / AFTER
        x[i] = homeX
        color[i] = sieve(homeX, homeY, 1.1 - gone) ? SPARK(0.15 + 0.8 * gone) : ink[i]
        continue
      }
      if (hops[i] && v[i] && w[i] < 0.4) { color[i] = hash(cell, flicker) < 0.3 ? 0 : CYAN; continue }
      sim.retire(i)
    }
    // Snow along each tear, and the light of a flash.
    if (bands) {
      for (let n = 0; n < bands.length; n++) {
        const band = bands[n]
        if (!band.shift) continue
        const since = sim.time - band.at, wide = band.x1 - band.x0
        if (since < 0.09) {
          for (let k = 0; k < 5; k++) {
            const roll = hash(n * 16 + k, sim.ticks)
            sim.mote(band.x0 + band.shift + Math.floor(roll * wide), hash(n + k, sim.ticks + 3) < 0.5 ? band.y0 : band.y1 - 1, roll < 0.5 ? SNOW : PALE)
          }
        }
        if (band.flash) sim.light((band.x0 + band.x1) / 2 + band.shift, (band.y0 + band.y1) / 2, Math.max(8, wide * 0.5), 0.8, PALE)
      }
    }
    sim.moving = moving
  },
}
