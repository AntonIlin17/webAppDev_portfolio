// Loose grains: the dots of a dithered picture as things with weight.
//
// A picture's dots are not objects: the renderer works each one out again every frame. When
// the pointer disturbs a picture, the dots it reaches are handed to this simulation instead.
// Each becomes a grain with a place, a speed and a weight of its own, is moved about by one of
// the behaviours below, and in the end goes home, where the renderer takes it back.
//
// Nothing here draws, or knows about the page. The owner calls step() once a frame with where
// the pointer is, and then draws `count` grains from the arrays: `cell` (the dot each grain
// came from, which must be left blank while it is away), `x`, `y` and `color`.
//
// Positions are in dots. The values tuned below are in CSS pixels and seconds; `px` is the
// width of one dot in CSS pixels.

import EFFECTS from './effects/index.js'
import { clamp, FALL, GONE, hash, LANDED, LOOSE, noise, PALE, RETURN, sieve } from './grainTools.js'

export { GONE, hash, LANDED, LOOSE, RETURN }

/**
 * What each behaviour is made of.
 *   reach    its share of the reach the visitor chose
 *   rate     how readily a dot in reach lets go, per second
 *   hover    how much of that happens under a pointer that is not moving, 0 to 1
 *   gravity  its share of FALL
 *   drag     how fast a loose grain loses its speed, per second
 *   wait     seconds a grain stays away before it starts home
 *   spring   how hard home pulls on a returning grain
 *   damp     1 comes to rest without overshooting; less wobbles
 *   turb     how hard the moving air pushes, in pixels a second per second
 *   plain    true where a grain always flies home, whatever way of re-forming is chosen
 *   reform   a way of re-forming that this behaviour always uses
 *
 * The first six are loose grains, each pushed about on its own, and are moved by move() below.
 * The rest are in effects/, one file each, and are added to this list from there.
 */
export const VARIANTS = {
  sand: { reach: 1, rate: 16, hover: 0.1, gravity: 1, drag: 0.7, wait: 2.6, spring: 44, damp: 0.85, turb: 70 },
  dust: { reach: 0.85, rate: 34, hover: 0, gravity: 0, drag: 4.4, wait: 1.8, spring: 26, damp: 1, turb: 120 },
  jelly: { reach: 1.1, rate: 240, hover: 1, gravity: 0, drag: 0, wait: 0.04, spring: 170, damp: 0.17, turb: 0, plain: true },
  well: { reach: 1.15, rate: 20, hover: 1, gravity: 0, drag: 1, wait: 0.5, spring: 30, damp: 0.6, turb: 60 },
  gust: { reach: 1, rate: 30, hover: 0, gravity: -0.05, drag: 3, wait: 1.5, spring: 16, damp: 1, turb: 520 },
  drum: { reach: 1.2, rate: 90, hover: 1, gravity: 1.5, drag: 0.5, wait: 0.5, spring: 40, damp: 0.9, turb: 0, plain: true },
}
for (const [name, effect] of Object.entries(EFFECTS)) VARIANTS[name] = effect.tune

/** The choices a behaviour is played with. See physics.js for where a visitor sets them. */
export const PARAMS = {
  variant: 'sand',
  reach: 220, // pixels
  force: 1.4,
  gravity: 0, // added to the behaviour's own, as a share of FALL
  variety: 1, // how much grains differ in weight, 0 to 1
  turbulence: 1,
  friction: 1,
  bounce: 1,
  ragged: 1, // how uneven the edge of the reach is, 0 to 1
  wait: 1,
  speed: 1, // of re-forming
  reform: 'fly', // 'fly', 'rain' or 'fade'
  heap: true, // sand lands in a heap, or falls out of the picture
  floor: 0, // how far above the bottom of the picture sand lands, in pixels
  stepped: false, // for whoever draws: move in whole dots
}

// Everything a grain carries, for when one takes another's place in the pool.
const CARRIED = ['cell', 'x', 'y', 'vx', 'vy', 'state', 'hops', 'timer', 'weight', 'a', 'b', 'u', 'v', 'w', 'group', 'owner', 'ink', 'color']

const LIGHTS = 8 // the most lights a picture can have at once
const MOTES = 16000 // and the most free dots

export class Grains {
  /**
   * A picture `cols` dots wide and `rows` high.
   *   cap      the most grains that can be loose at once
   *   px       the width of a dot, in CSS pixels
   *   random   where the seed of each visit of the pointer comes from
   */
  constructor(cols, rows, { cap = 24000, px = 3, random = Math.random } = {}) {
    this.cols = cols
    this.rows = rows
    this.px = px
    this.limit = Infinity // the widest the reach may be, in CSS pixels: a small picture is not emptied in one pass
    this.cap = cap
    this.random = random
    this.away = new Uint8Array(cols * rows) // 1 where a dot has left the picture
    this.bare = new Uint16Array(cols * rows) // when a place was last found to hold no dot, so it is not asked about every frame
    this.heap = null // which grain rests in each dot of the heap, plus one
    this.count = 0
    this.cell = new Int32Array(cap)
    this.x = new Float32Array(cap)
    this.y = new Float32Array(cap)
    this.vx = new Float32Array(cap)
    this.vy = new Float32Array(cap)
    this.state = new Uint8Array(cap)
    this.hops = new Uint8Array(cap)
    this.timer = new Float32Array(cap)
    this.weight = new Float32Array(cap)
    this.a = new Float32Array(cap) // two numbers that are the grain's own, 0 to 1
    this.b = new Float32Array(cap)
    this.u = new Float32Array(cap) // three numbers and a group for whatever the behaviour needs to remember
    this.v = new Float32Array(cap)
    this.w = new Float32Array(cap)
    this.group = new Int32Array(cap)
    this.memo = {} // and whatever it keeps that is not about one grain: rings, shards, bubbles
    // In a behaviour made of several (effects/combine.js): which part a grain belongs to, plus
    // one, and which part is being run now. Both are 0 otherwise.
    this.owner = new Uint8Array(cap)
    this.own = 0
    // What a behaviour adds to the picture for one frame, for whoever draws. Lights fall on the
    // picture's own dots: { x, y, radius, power, color }, in dots, power below zero for a
    // shadow. Motes are dots of their own that came from nowhere: sparks, smoke, a glow on bare ground.
    this.lights = []
    this.motes = { x: new Float32Array(MOTES), y: new Float32Array(MOTES), color: new Uint32Array(MOTES), count: 0 }
    this.ink = new Uint32Array(cap) // the colour it left with
    this.color = new Uint32Array(cap) // the colour to draw it in now: 0 while out of sight
    this.pointer = { x: 0, y: 0, fromX: 0, fromY: 0, vx: 0, vy: 0, speed: 0, inside: false }
    this.wind = { x: 0, y: 0 }
    this.rings = []
    this.rung = 0 // when the last ring set off
    this.seed = 1
    this.spin = 1
    this.variant = ''
    this.ticks = 0
    this.time = 0
    this.sift = 0
    this.moving = false // true while anything needs drawing again
    this.found = { cells: new Int32Array(2048), pull: new Float32Array(2048), fromX: new Float32Array(2048), fromY: new Float32Array(2048), owner: new Uint8Array(2048), count: 0 }
  }

  /** Every grain is home again, at once. */
  clear() {
    for (let i = 0; i < this.count; i++) this.away[this.cell[i]] = 0
    this.heap?.fill(0)
    this.count = 0
    this.rings.length = 0
    this.memo = {}
    this.lights.length = 0
    this.motes.count = 0
    this.moving = false
  }

  /**
   * Moves everything on by `dt` seconds.
   *   pointer   { x, y, inside }: where it is, in dots, and whether it is over the picture
   *   params    see PARAMS
   *   inkIn     (x0, y0, x1, y1) => Uint32Array: the colour of every dot in that box, row by
   *             row, 0 where there is no dot. Asked only on frames where dots let go.
   */
  step(dt, pointer, params, inkIn) {
    dt = clamp(dt, 0, 0.05)
    const kind = VARIANTS[params.variant] || VARIANTS.sand, effect = EFFECTS[params.variant]
    // A change of behaviour starts from a whole picture.
    if (this.variant !== params.variant) { this.clear(); this.variant = params.variant }
    const p = this.pointer, inside = !!pointer.inside, entered = inside && !p.inside
    if (entered) {
      // Each visit is its own: new weights, a new edge, a new way round.
      this.seed = (this.random() * 0x7fffffff) | 0
      this.spin = hash(3, this.seed) < 0.5 ? -1 : 1
      p.fromX = pointer.x; p.fromY = pointer.y
      p.vx = p.vy = 0
    } else if (inside) { p.fromX = p.x; p.fromY = p.y }
    if (inside) {
      p.x = pointer.x; p.y = pointer.y
      if (dt > 0 && !entered) {
        // Its speed, smoothed, and never more than a very fast flick.
        const limit = 4500 / this.px, ease = 1 - Math.exp(-dt * 28)
        p.vx += (clamp((p.x - p.fromX) / dt, -limit, limit) - p.vx) * ease
        p.vy += (clamp((p.y - p.fromY) / dt, -limit, limit) - p.vy) * ease
      }
    } else if (dt > 0) { const fade = Math.exp(-dt * 9); p.vx *= fade; p.vy *= fade }
    p.inside = inside
    p.speed = Math.hypot(p.vx, p.vy)
    // The frame the pointer arrives on is often one of no length (the picture was at rest), so
    // an effect is told of the arrival on the first frame that has any.
    if (entered) this.arriving = true
    this.lights.length = 0
    this.motes.count = 0
    if (dt <= 0) return
    this.time += dt
    this.ticks++
    const wind = this.wind
    if (inside) { const ease = 1 - Math.exp(-dt * 5); wind.x += (p.vx - wind.x) * ease; wind.y += (p.vy - wind.y) * ease }
    else { const fade = Math.exp(-dt * 1.1); wind.x *= fade; wind.y *= fade }

    this.entered = !!this.arriving
    this.arriving = false
    this.found.count = 0
    if (effect?.seek) effect.seek(this, dt, params, kind)
    else if (effect) { if (inside) this.reach(dt, params, kind) }
    else if (params.variant === 'drum') this.ring(dt, params, kind, entered)
    else if (inside) this.reach(dt, params, kind)
    this.release(params, kind, inkIn)
    if (effect) effect.move(this, dt, params, kind)
    else this.move(dt, params, kind)
  }

  /** The length of the short steps a frame of `dt` seconds is moved in: `{ steps, h }`. */
  pace(dt) {
    const steps = Math.max(1, Math.ceil(dt * 120 - 1e-6))
    return { steps, h: dt / steps }
  }

  /** The reach, in dots, of a behaviour whose share of it is `share`. */
  span(params, share) {
    return Math.min(params.reach, this.limit) * share / this.px
  }

  // Notes a dot that is letting go: how strongly, and what it is letting go from.
  note(cell, pull, fromX, fromY) {
    const found = this.found
    if (found.count === found.cells.length) {
      for (const key of ['cells', 'pull', 'fromX', 'fromY', 'owner']) {
        const longer = new found[key].constructor(found.count * 2)
        longer.set(found[key])
        found[key] = longer
      }
    }
    const n = found.count++
    found.cells[n] = cell; found.pull[n] = pull; found.fromX[n] = fromX; found.fromY[n] = fromY; found.owner[n] = this.own
  }

  /**
   * A light on the picture for this frame, `radius` dots wide, or a shadow if `power` is below
   * zero. With `ring` it is a ring that far out, `radius` wide. There is room for a few: when
   * it is full the weakest gives way.
   */
  light(x, y, radius, power, color = PALE, ring = 0) {
    if (radius < 0.5 || Math.abs(power) < 0.02) return
    const lights = this.lights
    if (lights.length < LIGHTS) { lights.push({ x, y, radius, power, color, ring }); return }
    let weakest = 0
    for (let n = 1; n < LIGHTS; n++) if (Math.abs(lights[n].power) * lights[n].radius < Math.abs(lights[weakest].power) * lights[weakest].radius) weakest = n
    if (Math.abs(lights[weakest].power) * lights[weakest].radius < Math.abs(power) * radius) lights[weakest] = { x, y, radius, power, color, ring }
  }

  /** A dot of its own at `x`, `y`, for this frame only. */
  mote(x, y, color) {
    const motes = this.motes
    if (motes.count >= MOTES || !color) return
    const n = motes.count++
    motes.x[n] = x; motes.y[n] = y; motes.color[n] = color
  }

  /** A soft glow of `color` round `x`, `y`: dots of the dither pattern, thinning toward `radius`. */
  halo(x, y, radius, power, color) {
    const x0 = Math.floor(x - radius), x1 = Math.ceil(x + radius), y0 = Math.floor(y - radius), y1 = Math.ceil(y + radius)
    for (let cy = y0; cy <= y1; cy++) {
      for (let cx = x0; cx <= x1; cx++) {
        const fall = 1 - Math.hypot(cx - x, cy - y) / radius
        if (fall > 0 && sieve(cx, cy, power * fall * fall)) this.mote(cx, cy, color)
      }
    }
  }

  // Which dots the pointer loosens this frame. It reaches along the path it has just taken,
  // further in some directions than others, and a dot's own grip decides whether it lets go.
  reach(dt, params, kind) {
    const brisk = Math.min(1, this.pointer.speed * this.px / 900)
    this.sweep(dt, this.span(params, kind.reach), kind.rate * (kind.hover + (1 - kind.hover) * brisk), params.ragged)
  }

  /**
   * Notes the dots within `radius` of the pointer's path that let go this frame, at up to
   * `rate` a second (Infinity for all of them at once). `ragged`, 0 to 1, is how uneven the edge is.
   */
  sweep(dt, radius, rate, ragged) {
    const { cols, rows, away, bare, pointer: p, seed } = this
    const now = this.ticks & 0xffff
    if (radius < 1 || rate <= 0.002) return
    let ax = p.fromX, ay = p.fromY
    const bx = p.x, by = p.y
    // A jump (the pointer came back from elsewhere) is not a path.
    if (Math.hypot(bx - ax, by - ay) > radius * 3) { ax = bx; ay = by }
    const sx = bx - ax, sy = by - ay, length = sx * sx + sy * sy
    const far = radius * (1 + 0.4 * ragged)
    const x0 = Math.max(0, Math.floor(Math.min(ax, bx) - far)), x1 = Math.min(cols, Math.ceil(Math.max(ax, bx) + far) + 1)
    const y0 = Math.max(0, Math.floor(Math.min(ay, by) - far)), y1 = Math.min(rows, Math.ceil(Math.max(ay, by) + far) + 1)
    const turn = this.time, lobeA = hash(5, seed) * 6.283, lobeB = hash(6, seed) * 6.283, lobeC = hash(7, seed) * 6.283
    const moment = seed + this.ticks * 7919
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        const cell = y * cols + x
        if (away[cell] || (bare[cell] && ((now - bare[cell]) & 0xffff) < 24)) continue
        const along = length > 0 ? clamp(((x - ax) * sx + (y - ay) * sy) / length, 0, 1) : 0
        const nx = ax + sx * along, ny = ay + sy * along
        const dx = x - nx, dy = y - ny, distance = Math.hypot(dx, dy)
        if (distance >= far) continue
        let limit = radius
        if (ragged > 0) {
          const angle = Math.atan2(dy, dx)
          limit *= 1 + ragged * (0.2 * Math.sin(angle * 2 + lobeA + turn * 1.1) + 0.12 * Math.sin(angle * 5 + lobeB - turn * 1.7) + 0.08 * Math.sin(angle * 9 + lobeC + turn * 2.6))
        }
        const near = 1 - distance / limit
        if (near <= 0) continue
        const pull = near * Math.sqrt(near)
        if (pull < hash(cell, seed) * ragged * 0.8) continue
        if (rate === Infinity || hash(cell, moment) < 1 - Math.exp(-rate * pull * dt)) this.note(cell, pull, nx, ny)
      }
    }
  }

  /** True where a dot could be asked about: it has not left, and was not just found to be missing. */
  askable(cell) {
    const bare = this.bare[cell]
    return !this.away[cell] && !(bare && (((this.ticks & 0xffff) - bare) & 0xffff) < 24)
  }

  // The drum: rings spread from where the pointer strikes, and loosen the dots they pass.
  ring(dt, params, kind, entered) {
    const { cols, rows, away, bare, pointer: p, rings, seed } = this
    const now = this.ticks & 0xffff
    const most = Math.min(params.reach, this.limit) * kind.reach / this.px
    if (p.inside) {
      const since = this.time - this.rung, fast = p.speed * this.px
      if (entered) rings.push({ x: p.x, y: p.y, radius: 0, power: 1 })
      else if (fast > 520 && since > 0.17) rings.push({ x: p.x, y: p.y, radius: 0, power: clamp(fast / 1700, 0.45, 1) })
      else if (since > 0.85 + 0.6 * hash(this.ticks, seed)) rings.push({ x: p.x, y: p.y, radius: 0, power: 0.5 })
      if (rings.length && rings[rings.length - 1].radius === 0) this.rung = this.time
    }
    const band = Math.max(2, 20 / this.px), moment = seed + this.ticks * 7919
    for (let n = rings.length - 1; n >= 0; n--) {
      const ring = rings[n], size = most * (0.55 + 0.75 * ring.power)
      ring.radius += 430 / this.px * dt
      if (ring.radius > size) { rings.splice(n, 1); continue }
      const fade = 1 - ring.radius / size, outer = ring.radius + band
      const x0 = Math.max(0, Math.floor(ring.x - outer)), x1 = Math.min(cols, Math.ceil(ring.x + outer) + 1)
      const y0 = Math.max(0, Math.floor(ring.y - outer)), y1 = Math.min(rows, Math.ceil(ring.y + outer) + 1)
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const cell = y * cols + x
          if (away[cell] || (bare[cell] && ((now - bare[cell]) & 0xffff) < 24)) continue
          const off = Math.abs(Math.hypot(x - ring.x, y - ring.y) - ring.radius)
          if (off >= band) continue
          // A ring loses a little of its strength as it spreads.
          const pull = ring.power * (0.4 + 0.6 * fade) * Math.sqrt(1 - off / band)
          if (pull < hash(cell, seed) * params.ragged * 0.5) continue
          if (hash(cell, moment + n) < 1 - Math.exp(-kind.rate * pull * dt)) this.note(cell, pull, ring.x, ring.y)
        }
      }
    }
  }

  // Turns the dots that let go into grains, where there really is a dot.
  release(params, kind, inkIn) {
    const found = this.found, { cols } = this
    if (!found.count || this.count >= this.cap) return
    let x0 = Infinity, y0 = Infinity, x1 = -1, y1 = -1
    for (let n = 0; n < found.count; n++) {
      const cell = found.cells[n], x = cell % cols, y = (cell / cols) | 0
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
    const inks = inkIn(x0, y0, x1 + 1, y1 + 1), width = x1 + 1 - x0
    if (!inks) return
    for (let n = 0; n < found.count; n++) {
      const cell = found.cells[n], x = cell % cols, y = (cell / cols) | 0
      const ink = inks[(y - y0) * width + (x - x0)]
      if (ink) this.wake(cell, ink, found.pull[n], found.fromX[n], found.fromY[n], params, kind, found.owner[n])
      else this.bare[cell] = (this.ticks & 0xffff) || 1
    }
  }

  /** Makes the dot at `cell` a grain of colour `ink`, thrown from `fromX`, `fromY` with strength `pull`. */
  wake(cell, ink, pull = 1, fromX = this.pointer.x, fromY = this.pointer.y, params = PARAMS, kind = VARIANTS[params.variant] || VARIANTS.sand, owner = 0) {
    if (this.count >= this.cap || this.away[cell]) return -1
    const i = this.count++, { cols, pointer: p, seed } = this
    const x = cell % cols, y = (cell / cols) | 0
    const a = hash(cell, seed + 11), b = hash(cell, seed + 23), c = hash(cell, seed + 37)
    this.away[cell] = 1
    this.u[i] = this.v[i] = this.w[i] = 0
    this.group[i] = 0
    this.owner[i] = owner
    this.cell[i] = cell
    this.x[i] = x; this.y[i] = y
    this.state[i] = LOOSE
    this.hops[i] = 0
    this.a[i] = a; this.b[i] = b
    this.ink[i] = this.color[i] = ink
    const weight = this.weight[i] = Math.max(0.3, 1 + params.variety * (c - 0.5) * 1.3)
    this.timer[i] = kind.wait * params.wait * (0.55 + 0.9 * b)
    this.vx[i] = this.vy[i] = 0
    const effect = EFFECTS[params.variant]
    if (effect) { effect.wake?.(this, i, pull, fromX, fromY, params, kind); return i }
    let dx = x - fromX, dy = y - fromY
    const distance = Math.hypot(dx, dy)
    if (distance > 0.01) { dx /= distance; dy /= distance } else { dx = Math.cos(a * 6.283); dy = Math.sin(a * 6.283) }
    const unit = 1 / this.px, push = params.force / weight
    let vx = 0, vy = 0
    switch (params.variant) {
      case 'dust': {
        // Thrown the way the pointer was going, fanned out to either side.
        const along = 0.35 + 0.8 * a, side = (b - 0.5) * 0.9
        vx = (p.vx * along - p.vy * side) * push + (c - 0.5) * 70 * unit
        vy = (p.vy * along + p.vx * side) * push + (a - 0.5) * 70 * unit
        break
      }
      case 'jelly':
        vx = dx * 150 * pull * unit * push
        vy = dy * 150 * pull * unit * push
        break
      case 'well':
        // Set off sideways, so it starts round the pointer rather than straight at it.
        vx = -dy * this.spin * (160 + 220 * a) * unit * push
        vy = dx * this.spin * (160 + 220 * a) * unit * push
        break
      case 'gust':
        vx = p.vx * (0.45 + 0.7 * a) * push + (b - 0.5) * 160 * unit
        vy = p.vy * (0.45 + 0.7 * a) * push + (c - 0.5) * 160 * unit - 40 * unit
        break
      case 'drum':
        vx = dx * (30 + 110 * a) * pull * unit * push
        vy = (-(320 + 420 * b) * pull * unit + dy * 40 * unit) * params.force / Math.sqrt(weight)
        break
      default:
        // Sand: knocked by the pointer, pushed out from it, and tossed up a little.
        vx = (p.vx * (0.12 + 0.34 * a) + (dx * (40 + 130 * b) + (a - 0.5) * 170) * pull * unit) * push
        vy = (p.vy * (0.12 + 0.34 * a) + (dy * (40 + 130 * b) - (50 + 150 * a)) * pull * unit) * push
    }
    this.vx[i] = vx; this.vy[i] = vy
    return i
  }

  /** Grain `i` is home, and its dot is the picture's again. The last grain takes its place in the pool. */
  retire(i) {
    const cols = this.cols
    this.away[this.cell[i]] = 0
    if (this.state[i] === LANDED) this.heap[Math.round(this.y[i]) * cols + Math.round(this.x[i])] = 0
    const last = --this.count
    if (i === last) return
    for (const key of CARRIED) this[key][i] = this[key][last]
    if (this.state[i] === LANDED) this.heap[Math.round(this.y[i]) * cols + Math.round(this.x[i])] = i + 1
  }

  /** Grain `i` starts for home, in the way the visitor chose (or the one its behaviour insists on). */
  home(i, params, kind = VARIANTS[params.variant] || VARIANTS.sand) {
    const cols = this.cols
    if (this.state[i] === LANDED) this.heap[Math.round(this.y[i]) * cols + Math.round(this.x[i])] = 0
    this.state[i] = RETURN
    this.timer[i] = 0
    const reform = kind.plain ? 'fly' : kind.reform || params.reform
    if (reform === 'rain') {
      // From above the picture, straight down into its place.
      this.x[i] = this.cell[i] % cols
      this.y[i] = -2 - this.b[i] * 120 / this.px
      this.vx[i] = 0; this.vy[i] = 0
      this.color[i] = this.ink[i]
    } else if (reform === 'fade') {
      this.color[i] = 0
      this.timer[i] = this.b[i] * 0.7 / Math.max(0.1, params.speed)
    } else this.color[i] = this.ink[i]
  }

  /**
   * Moves grain `i` on by `h` seconds if it is on its way home, or out of sight and waiting to be.
   * Returns 0 if it is neither (the behaviour moves it), 1 if it was waiting, 2 if it moved.
   */
  tend(i, h, params, kind) {
    const { x, y, vx, vy, timer } = this, mode = this.state[i]
    if (mode === GONE) {
      timer[i] -= h
      if (timer[i] <= 0) { this.home(i, params, kind); return 2 }
      return 1
    }
    if (mode !== RETURN) return 0
    const reform = kind.plain ? 'fly' : kind.reform || params.reform
    const homeX = this.cell[i] % this.cols, homeY = (this.cell[i] / this.cols) | 0
    if (reform === 'fade') {
      timer[i] -= h
      if (timer[i] <= 0) this.retire(i)
      return 2
    }
    if (reform === 'rain') {
      vy[i] += FALL / this.px * 1.6 * params.speed * h
      y[i] += vy[i] * h
      if (y[i] >= homeY) this.retire(i)
      return 2
    }
    // Home pulls like a spring. Jelly is slack enough to swing past and back.
    const spring = kind.spring * params.speed * params.speed * (0.6 + 0.8 * this.a[i])
    const ease = params.variant === 'jelly' ? kind.damp / Math.max(0.3, params.bounce) : kind.damp
    const dx = homeX - x[i], dy = homeY - y[i]
    vx[i] += (spring * dx - 2 * ease * Math.sqrt(spring) * vx[i]) * h
    vy[i] += (spring * dy - 2 * ease * Math.sqrt(spring) * vy[i]) * h
    x[i] += vx[i] * h; y[i] += vy[i] * h
    timer[i] += h
    if ((Math.abs(dx) + Math.abs(dy) < 0.35 && Math.abs(vx[i]) + Math.abs(vy[i]) < 7) || timer[i] > 3.2) this.retire(i)
    return 2
  }

  // Sand comes to rest: on the floor, or on the grains already there.
  land(i, column, row, floor) {
    const { cols, heap } = this
    row = Math.min(row, floor - 1)
    while (row >= 0 && heap[row * cols + column]) row--
    if (row < 0) return false
    heap[row * cols + column] = i + 1
    this.state[i] = LANDED
    this.x[i] = column; this.y[i] = row
    this.vx[i] = 0; this.vy[i] = 0
    return true
  }

  // The heap settles: a grain with nothing under it drops, one on a slope slides.
  settle(floor) {
    const { cols, heap, x, y, state } = this
    let moved = false
    for (let i = 0; i < this.count; i++) {
      if (state[i] !== LANDED) continue
      const column = x[i], row = y[i]
      if (row + 1 >= floor) continue
      const here = row * cols + column, below = here + cols
      let to = -1, shift = 0
      if (!heap[below]) to = below
      else {
        const first = hash(i, this.ticks) < 0.5 ? -1 : 1
        for (const side of [first, -first]) {
          const next = column + side
          if (next < 0 || next >= cols || heap[here + side] || heap[below + side]) continue
          to = below + side; shift = side
          break
        }
      }
      if (to < 0) continue
      heap[here] = 0
      heap[to] = i + 1
      x[i] = column + shift; y[i] = row + 1
      moved = true
    }
    return moved
  }

  // Moves every grain, in steps short enough that the frame rate makes no difference.
  move(dt, params, kind) {
    const { cols, rows, x, y, vx, vy, state, timer, pointer: p, wind } = this
    const unit = 1 / this.px, variant = params.variant
    const radius = Math.min(params.reach, this.limit) * kind.reach * unit, grasp = radius * 1.3
    // The drum needs something to bring its grains back down.
    const gravity = FALL * unit * Math.max(variant === 'drum' ? 0.3 : -Infinity, kind.gravity + params.gravity)
    const air = kind.turb * params.turbulence * unit
    const heaped = variant === 'sand' && params.heap
    const floor = clamp(rows - Math.round(params.floor * unit), 2, rows)
    if (heaped && !this.heap) this.heap = new Int32Array(cols * rows)
    const brisk = Math.min(1, p.speed * this.px / 900)
    const { steps, h } = this.pace(dt)
    let moving = false

    for (let pass = 0; pass < steps; pass++) {
      for (let i = this.count - 1; i >= 0; i--) {
        const kindOf = state[i]
        const homeX = this.cell[i] % cols, homeY = (this.cell[i] / cols) | 0
        const a = this.a[i], b = this.b[i], weight = this.weight[i]

        if (kindOf === LANDED) {
          timer[i] -= h
          if (timer[i] <= 0) { this.home(i, params, kind); moving = true; continue }
          // A pointer dragged through the heap kicks it up again.
          if (p.inside && brisk > 0.25 && Math.hypot(x[i] - p.x, y[i] - p.y) < radius * 0.45 && hash(i, this.ticks + pass) < brisk * h * 14) {
            this.heap[y[i] * cols + x[i]] = 0
            state[i] = LOOSE
            vx[i] = p.vx * (0.2 + 0.4 * a) / weight
            vy[i] = (p.vy * 0.3 - (90 + 200 * b) * unit) / weight
          }
          continue
        }
        if (kindOf === GONE || kindOf === RETURN) {
          // Jelly and the gravity well can take a grain back before it gets home.
          if (kindOf === RETURN && (variant === 'jelly' || variant === 'well') && p.inside && Math.hypot(x[i] - p.x, y[i] - p.y) < radius * 0.9) {
            state[i] = LOOSE
            timer[i] = kind.wait * params.wait * (0.55 + 0.9 * b)
            this.color[i] = this.ink[i]
            continue
          }
          if (this.tend(i, h, params, kind) === 2) moving = true
          continue
        }

        // Loose.
        let ax = 0, ay = gravity
        let drag = kind.drag * params.friction / weight
        const px = x[i] - p.x, py = y[i] - p.y, distance = Math.hypot(px, py) || 0.001
        const held = p.inside && distance < grasp
        const pull = held ? (1 - distance / grasp) ** 1.5 : 0
        let waiting = true

        if (air > 0) {
          // Moving air. Only a gust carries a grain that is lying still.
          const angle = noise(x[i] * this.px / 70, y[i] * this.px / 70 + this.time * 0.35) * 12.566 + a * 0.6
          const felt = variant === 'gust' ? air : air * Math.min(1, (Math.abs(vx[i]) + Math.abs(vy[i])) * this.px / 240)
          ax += Math.cos(angle) * felt / weight; ay += Math.sin(angle) * felt / weight
        }

        if (variant === 'jelly') {
          const spring = kind.spring * (0.55 + 0.9 * a)
          ax += spring * (homeX - x[i]); ay += spring * (homeY - y[i])
          drag = 2 * kind.damp / Math.max(0.3, params.bounce) * Math.sqrt(spring) * params.friction
          if (held) {
            ax += (px / distance * 5200 * pull * unit + p.vx * 7 * pull) * params.force / weight
            ay += (py / distance * 5200 * pull * unit + p.vy * 7 * pull) * params.force / weight
            waiting = false
          }
        } else if (variant === 'well') {
          if (p.inside && distance < radius * 1.7) {
            // Drawn in, kept off the very middle, and swept round.
            const core = radius * 0.24, nx = px / distance, ny = py / distance
            const draw = 2800 * unit * params.force * (distance / (distance + core))
            const keep = distance < core ? 6000 * unit * (1 - distance / core) : 0
            const sweep = 1500 * unit * params.force * (0.6 + 0.8 * b) * this.spin
            ax += -nx * draw + nx * keep - ny * sweep + (p.vx - vx[i]) * 1.6
            ay += -ny * draw + ny * keep + nx * sweep + (p.vy - vy[i]) * 1.6
            timer[i] = kind.wait * params.wait * (0.55 + 0.9 * b)
            waiting = false
          }
        } else if (variant === 'gust') {
          // Carried by the air: what the pointer stirred up, and the eddies in it.
          const carry = 3.4 / weight
          ax += (wind.x * 0.55 - vx[i]) * carry; ay += (wind.y * 0.55 - vy[i]) * carry
          drag = 0
          if (held && brisk > 0.1) timer[i] = Math.max(timer[i], kind.wait * params.wait * 0.5)
        } else if (variant === 'drum') {
          ax += 34 * (homeX - x[i])
        } else if (held) {
          // Sand and dust: pushed aside, and dragged along with a moving pointer.
          const shove = (variant === 'dust' ? 0 : 900) * unit * pull * params.force * (0.25 + brisk)
          const sweep = (variant === 'dust' ? 7 : 3) * pull * brisk
          ax += (px / distance * shove + (p.vx - vx[i]) * sweep) / weight
          ay += (py / distance * shove + (p.vy - vy[i]) * sweep) / weight
          if (variant === 'dust' && brisk > 0.1) timer[i] = Math.max(timer[i], kind.wait * params.wait * 0.45)
        }

        vx[i] += ax * h; vy[i] += ay * h
        if (drag > 0) { const slow = Math.exp(-drag * h); vx[i] *= slow; vy[i] *= slow }
        x[i] += vx[i] * h; y[i] += vy[i] * h
        const speed = Math.abs(vx[i]) + Math.abs(vy[i])
        if (speed > 1.5) moving = true
        else if (variant === 'dust' || variant === 'gust') { vx[i] = 0; vy[i] = 0 }

        if (variant === 'drum') {
          // It lands where it left, and hops lower each time.
          if (y[i] >= homeY && vy[i] > 0) {
            const again = vy[i] * 0.42 * params.bounce
            if (again < 60 * unit || this.hops[i] >= 4) { this.retire(i); continue }
            y[i] = homeY; vy[i] = -again; vx[i] *= 0.5
            this.hops[i]++
          }
          continue
        }

        if (waiting) {
          timer[i] -= h
          if (timer[i] <= 0) { this.home(i, params, kind); continue }
        }

        if (variant === 'sand') {
          const column = Math.round(x[i]), row = Math.round(y[i])
          const out = column < 0 || column >= cols
          if (heaped && vy[i] >= 0 && !out && row >= 0 && (row >= floor || this.heap[Math.min(row, rows - 1) * cols + column])) {
            if (params.bounce > 0 && vy[i] > 300 * unit && !this.hops[i] && row >= floor - 1) {
              // One small skip off the floor before it settles.
              this.hops[i] = 1
              y[i] = floor - 1
              vy[i] *= -0.2 * params.bounce * (0.4 + b)
              vx[i] += (a - 0.5) * 120 * unit
            } else if (this.land(i, column, row, floor)) timer[i] = kind.wait * params.wait * (0.5 + b)
            else { state[i] = GONE; this.color[i] = 0 }
          } else if (row > rows + 6 || column < -6 || column > cols + 6) {
            // Fallen out of the picture.
            state[i] = GONE
            this.color[i] = 0
            timer[i] = Math.min(timer[i], kind.wait * params.wait * (0.2 + 0.5 * b))
          }
        } else if (Math.abs(x[i] - homeX) + Math.abs(y[i] - homeY) > (cols + rows) * 2) this.home(i, params, kind)
      }
    }

    if (heaped) {
      this.sift += dt
      let turns = 0
      while (this.sift >= 1 / 90 && turns++ < 6) {
        this.sift -= 1 / 90
        if (this.settle(floor)) moving = true
      }
      if (this.sift > 0.1) this.sift = 0
    }
    this.moving = moving
  }
}
