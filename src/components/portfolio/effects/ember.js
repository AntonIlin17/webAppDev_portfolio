// Ember: the pointer sets the picture alight, and the fire spreads by its own heat.
//
// Under the dots is a coarse field of heat. The pointer warms it; a dot catches when its place
// is hot enough, and while it burns it heats its place in turn, so the fire creeps on through
// the picture and climbs, burning hotter where the dots are dense and stopping at bare
// ground. How far it can go is its fuel, which thins with every step from the pointer.
//
// A burning dot is white, then yellow, and licks upward as a flame. Then it either stays and
// cools through orange and red to char, or lifts off as an ember, carried up by its own heat
// in the moving air, cooling as it goes. The fire lights the picture round it with a warm,
// unsteady light, gives off a little smoke and the odd spark, and leaves char that
// smoulders, then warms back to the picture from the edge inward.
import { ASH, clamp, FALL, FIRE, hash, LOOSE, noise, shade, sieve, tone } from '../grainTools.js'

const GRID = 3 // dots to a side of one place in the heat field
const CATCH = 0.3 // how hot a place must be for its dots to catch
const HEATING = 6.5 // heat a burning dot gives its place, a second
const BLOCK = 8 // places to a side of the blocks the firelight is gathered in
const GLOW = tone(255, 156, 72) // the colour of that light
const BURNS = 0, FLIES = 1, GLOWS = 2, CHAR = 3, MENDS = 4 // what `group` says a dot is doing

// How long grain `i` burns before it is spent, in seconds.
const burning = (sim, i) => 0.2 + 0.34 * sim.b[i]

function field(sim) {
  const memo = sim.memo
  if (!memo.heat) {
    memo.wide = Math.ceil(sim.cols / GRID); memo.high = Math.ceil(sim.rows / GRID)
    const size = memo.wide * memo.high
    memo.heat = new Float32Array(size); memo.next = new Float32Array(size); memo.fuel = new Float32Array(size); memo.used = new Uint8Array(size)
    memo.blocks = new Float32Array(Math.ceil(memo.wide / BLOCK) * Math.ceil(memo.high / BLOCK) * 3)
    memo.bits = []
    memo.hot = 0
  }
  return memo
}

/** Sets fire to the picture within `radius` dots of `x`, `y`, with `fuel`, 0 to 1, to spread on. */
export function ignite(sim, x, y, radius, fuel, heat = 1) {
  const memo = field(sim), reach = Math.max(1, radius / GRID), cx = x / GRID, cy = y / GRID
  for (let gy = Math.max(0, Math.floor(cy - reach)); gy <= Math.min(memo.high - 1, Math.ceil(cy + reach)); gy++) {
    for (let gx = Math.max(0, Math.floor(cx - reach)); gx <= Math.min(memo.wide - 1, Math.ceil(cx + reach)); gx++) {
      const fall = 1 - Math.hypot(gx + 0.5 - cx, gy + 0.5 - cy) / (reach + 0.5)
      if (fall <= 0) continue
      const at = gy * memo.wide + gx
      memo.heat[at] = Math.max(memo.heat[at], Math.min(1.6, memo.heat[at] + heat * fall))
      memo.fuel[at] = Math.max(memo.fuel[at], fuel)
    }
  }
  memo.hot = 1
}

/** Moves the heat on, and lights the dots whose places are hot enough. */
export function burn(sim, dt, params) {
  const memo = field(sim), { cols, rows, state, u, group, owner, wind } = sim
  if (!memo.hot && !sim.count) return
  const { wide, high, heat, next, fuel, used } = memo
  for (let i = 0; i < sim.count; i++) {
    if (owner[i] !== sim.own || state[i] !== LOOSE || group[i] !== BURNS) continue
    const cell = sim.cell[i], at = Math.floor(((cell / cols) | 0) / GRID) * wide + Math.floor((cell % cols) / GRID)
    heat[at] = Math.min(2, heat[at] + HEATING * u[i] * dt)
  }
  // Heat spreads to the places beside it, more upward than down and more downwind, and is lost.
  const keep = Math.exp(-dt * 2.7), share = 1 - Math.exp(-dt * 8), lean = clamp(wind.x * sim.px / 500, -0.6, 0.6)
  const loss = 0.1 / clamp(params.force, 0.2, 3), moment = sim.ticks * 977 + sim.seed
  const rate = 10 * dt
  let hot = 0
  for (let gy = 0; gy < high; gy++) {
    for (let gx = 0; gx < wide; gx++) {
      const at = gy * wide + gx, here = heat[at]
      const left = gx ? heat[at - 1] : 0, right = gx < wide - 1 ? heat[at + 1] : 0
      const above = gy ? heat[at - wide] : 0, below = gy < high - 1 ? heat[at + wide] : 0
      const around = (left * (1 + lean) + right * (1 - lean) + above * 0.6 + below * 1.4) / 4
      if (here < 0.004 && around < 0.004) { next[at] = 0; fuel[at] = 0; used[at] = 0; continue }
      const now = next[at] = (here + (around - here) * share) * keep
      hot = Math.max(hot, now)
      // Fuel goes where the heat goes, a little less of it each step. Some places take more than others.
      const most = Math.max(left > CATCH ? fuel[at - 1] : 0, right > CATCH ? fuel[at + 1] : 0, above > CATCH ? fuel[at - wide] : 0, below > CATCH ? fuel[at + wide] : 0)
      if (most > fuel[at]) fuel[at] = Math.max(fuel[at], most - loss * (0.5 + hash(at, sim.seed)))
      // A place burns once: a fire cannot live on what grows back behind it.
      if (now <= CATCH || fuel[at] <= 0.04 || used[at] > GRID * GRID) continue
      const chance = 1 - Math.exp(-rate * (now - CATCH * 0.8))
      for (let y = gy * GRID; y < Math.min(rows, gy * GRID + GRID); y++) {
        for (let x = gx * GRID; x < Math.min(cols, gx * GRID + GRID); x++) {
          const cell = y * cols + x
          if (!sim.askable(cell) || hash(cell, moment) >= chance) continue
          sim.note(cell, fuel[at], x, y)
          used[at]++
        }
      }
    }
  }
  memo.heat = next; memo.next = heat
  memo.hot = hot > 0.01 ? hot : 0
}

export default {
  tune: { reach: 0.5, rate: 26, hover: 0.5, gravity: -0.16, drag: 1.6, wait: 1.3, spring: 30, damp: 1, turb: 200, plain: true },
  ignite,
  burn,

  seek(sim, dt, params, kind) {
    const p = sim.pointer
    if (p.inside) {
      // A moving pointer strikes more of a light than a still one.
      const brisk = Math.min(1, p.speed * sim.px / 900), radius = sim.span(params, kind.reach) * 0.75
      ignite(sim, p.x, p.y, radius, 1, kind.rate * (kind.hover + (1 - kind.hover) * brisk) * dt * 0.7)
    }
    burn(sim, dt, params)
  },

  wake(sim, i, fuel) {
    sim.u[i] = fuel
    sim.group[i] = BURNS
    sim.hops[i] = 0
    sim.color[i] = FIRE(0)
  },

  move(sim, dt, params, kind) {
    const { cols, x, y, vx, vy, u, v, w, group, state, hops, timer, color, ink, owner, wind } = sim
    const memo = field(sim), { wide, high, heat, blocks, bits } = memo
    const unit = 1 / sim.px
    const lift = FALL * unit * (kind.gravity + params.gravity), air = kind.turb * params.turbulence * unit
    const flicker = Math.floor(sim.time * 24)
    const { steps, h } = sim.pace(dt)
    let moving = memo.hot > 0
    for (let pass = 0; pass < steps; pass++) {
      const last = pass === steps - 1
      for (let i = sim.count - 1; i >= 0; i--) {
        if (owner[i] !== sim.own) continue
        if (state[i] !== LOOSE) { sim.retire(i); continue }
        moving = true
        const cell = sim.cell[i], a = sim.a[i], b = sim.b[i], homeX = cell % cols, homeY = (cell / cols) | 0
        w[i] += h
        if (group[i] === BURNS) {
          const burn = burning(sim, i)
          if (w[i] < burn) {
            if (!last) continue
            // Alight: white, then yellow, and where it is hot a tongue of flame licks up from it.
            const warmth = heat[Math.floor(homeY / GRID) * wide + Math.floor(homeX / GRID)]
            const lick = a < 0.55 ? Math.floor(Math.min(4, warmth * 2.4) * noise(homeX * 0.4, sim.time * 6 + b * 9) * 1.6) : 0
            x[i] = homeX; y[i] = homeY - lick
            color[i] = FIRE(0.04 + 0.22 * w[i] / burn + 0.12 * lick + 0.1 * hash(cell, flicker))
            continue
          }
          // Burnt through. Most stay and glow; some are carried off.
          group[i] = a < 0.36 ? FLIES : GLOWS
          x[i] = homeX; y[i] = homeY
          vx[i] = (b - 0.5) * 50 * unit; vy[i] = -(20 + 70 * b) * unit
          v[i] = 1 // how hot it still is
          w[i] = 0
          if (hash(cell, sim.ticks) < 0.1 && bits.length < 260) bits.push({ x: homeX, y: homeY, vx: (a - 0.5) * 24 * unit, vy: -(18 + 30 * b) * unit, age: 0, life: 0.9 + 1.6 * a, spark: false })
          if (hash(cell, sim.ticks + 5) < 0.012 && bits.length < 260) bits.push({ x: homeX, y: homeY, vx: (b - 0.5) * 300 * unit, vy: -(160 + 260 * a) * unit, age: 0, life: 0.25 + 0.4 * b, spark: true })
        }
        if (group[i] === GLOWS) {
          const spent = w[i] / (0.3 + 0.55 * a)
          if (spent < 1) { if (last) color[i] = FIRE(0.3 + 0.62 * spent + 0.06 * hash(cell, flicker)); continue }
          group[i] = CHAR
          timer[i] = kind.wait * params.wait * (0.5 + 1.3 * u[i])
        } else if (group[i] === FLIES) {
          // An ember: lifted by its own heat, pushed about by the air, cooling as it goes.
          const angle = noise(x[i] * sim.px / 60, y[i] * sim.px / 60 - sim.time * 0.6) * 12.566
          vx[i] += (Math.cos(angle) * air + (wind.x * 0.4 - vx[i]) * 1.5) * h
          vy[i] += (Math.sin(angle) * air * 0.5 + lift * (0.25 + 1.5 * v[i])) * h
          const slow = Math.exp(-kind.drag * params.friction * h)
          vx[i] *= slow; vy[i] *= slow
          x[i] += vx[i] * h; y[i] += vy[i] * h
          v[i] *= Math.exp(-h / ((0.35 + 1.5 * a) * params.wait))
          if (v[i] > 0.1) { if (last) color[i] = FIRE(0.22 + 0.7 * (1 - v[i])) ; continue }
          // Out, somewhere up there. Its place in the picture stays bare till it grows back.
          group[i] = CHAR
          hops[i] = 1
          x[i] = homeX; y[i] = homeY
          timer[i] = kind.wait * params.wait * (0.5 + 1.3 * u[i])
        }
        if (group[i] === CHAR) {
          // Char, with a little life in it yet. What had most fuel, nearest the start, mends last.
          timer[i] -= h
          if (last) color[i] = hops[i] ? 0 : hash(cell, Math.floor(sim.time * 5) + 3) < 0.035 ? FIRE(0.62) : FIRE(0.94 + 0.06 * a)
          if (timer[i] > 0) continue
          group[i] = MENDS
          w[i] = 0
        }
        if (group[i] === MENDS) {
          // Back to the picture, warming from char to its own colour a step at a time.
          const mended = w[i] / (0.45 / Math.max(0.3, params.speed))
          if (mended >= 1) { sim.retire(i); continue }
          if (last) color[i] = shade(ink[i], 0.3 + 0.7 * Math.floor(mended * 5) / 5)
        }
      }
    }
    // The light of the fire: gathered block by block, and the brightest few lit, unsteadily.
    if (memo.hot) {
      blocks.fill(0)
      const across = Math.ceil(wide / BLOCK)
      for (let gy = 0; gy < high; gy++) {
        for (let gx = 0; gx < wide; gx++) {
          const warmth = heat[gy * wide + gx]
          if (warmth < 0.08) continue
          const at = (Math.floor(gy / BLOCK) * across + Math.floor(gx / BLOCK)) * 3
          blocks[at] += warmth; blocks[at + 1] += warmth * gx; blocks[at + 2] += warmth * gy
        }
      }
      for (let n = 0; n < 5; n++) {
        let best = -1, most = 1.5
        for (let at = 0; at < blocks.length; at += 3) if (blocks[at] > most) { most = blocks[at]; best = at }
        if (best < 0) break
        const lx = (blocks[best + 1] / most + 0.5) * GRID, ly = (blocks[best + 2] / most + 0.5) * GRID
        const waver = 0.7 + 0.5 * noise(sim.time * 9, best * 0.37), size = Math.sqrt(most)
        sim.light(lx, ly - 2, 12 + 5 * size, Math.min(1, 0.2 * size) * waver, GLOW)
        sim.halo(lx, ly, 5 + 2.5 * size, Math.min(0.3, 0.07 * size) * waver, FIRE(0.5))
        blocks[best] = 0
      }
    }
    // Smoke rises and thins; sparks arc and go out.
    for (let n = bits.length - 1; n >= 0; n--) {
      const bit = bits[n]
      bit.age += dt
      if (bit.age >= bit.life) { bits.splice(n, 1); continue }
      const gone = bit.age / bit.life
      if (bit.spark) bit.vy += FALL * unit * 0.5 * dt
      else bit.vx += ((noise(bit.y * 0.08, sim.time * 0.7 + bit.life * 7) - 0.5) * 60 * unit + wind.x * 0.2 - bit.vx) * dt
      bit.x += bit.vx * dt; bit.y += bit.vy * dt
      const bx = Math.round(bit.x), by = Math.round(bit.y)
      if (bit.spark) sim.mote(bx, by, FIRE(0.1 + 0.6 * gone))
      else if (sieve(bx, by, 0.75 * (1 - gone))) { sim.mote(bx, by, ASH(gone)); if (gone < 0.5) sim.mote(bx + 1, by, ASH(gone + 0.2)) }
      moving = true
    }
    sim.moving = moving
  },
}
