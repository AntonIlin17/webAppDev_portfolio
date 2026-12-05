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

const FALL = 900 // gravity, in pixels a second per second

export const LOOSE = 0 // moving freely
export const LANDED = 1 // at rest in a heap
export const RETURN = 2 // on its way home
export const GONE = 3 // out of sight, waiting to come back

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
 */
export const VARIANTS = {
  sand: { reach: 1, rate: 16, hover: 0.1, gravity: 1, drag: 0.7, wait: 2.6, spring: 44, damp: 0.85, turb: 70 },
  dust: { reach: 0.85, rate: 34, hover: 0, gravity: 0, drag: 4.4, wait: 1.8, spring: 26, damp: 1, turb: 120 },
  jelly: { reach: 1.1, rate: 240, hover: 1, gravity: 0, drag: 0, wait: 0.04, spring: 170, damp: 0.17, turb: 0 },
  well: { reach: 1.15, rate: 20, hover: 1, gravity: 0, drag: 1, wait: 0.5, spring: 30, damp: 0.6, turb: 60 },
  gust: { reach: 1, rate: 30, hover: 0, gravity: -0.05, drag: 3, wait: 1.5, spring: 16, damp: 1, turb: 520 },
  drum: { reach: 1.2, rate: 90, hover: 1, gravity: 1.5, drag: 0.5, wait: 0.5, spring: 40, damp: 0.9, turb: 0 },
}

/** The choices a behaviour is played with. See physics.js for where a visitor sets them. */
export const PARAMS = {
  variant: 'sand',
  reach: 150, // pixels
  force: 1,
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

// A number from 0 to 1 that is always the same for the same two whole numbers.
export function hash(a, b) {
  let h = Math.imul(a ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(b + 0x7f4a7c15, 0xc2b2ae35)
  h ^= h >>> 15
  h = Math.imul(h, 0x2c1b3c6d)
  h ^= h >>> 12
  h = Math.imul(h, 0x297a2d39)
  h ^= h >>> 15
  return (h >>> 0) / 4294967296
}

// Smooth noise, 0 to 1, for the moving air.
const LATTICE = (() => {
  const values = new Float32Array(64 * 64)
  for (let i = 0; i < values.length; i++) values[i] = hash(i, 4099)
  return values
})()
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
  const a = LATTICE[(yi & 63) * 64 + (xi & 63)], b = LATTICE[(yi & 63) * 64 + ((xi + 1) & 63)]
  const c = LATTICE[((yi + 1) & 63) * 64 + (xi & 63)], d = LATTICE[((yi + 1) & 63) * 64 + ((xi + 1) & 63)]
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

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
    this.found = { cells: new Int32Array(2048), pull: new Float32Array(2048), fromX: new Float32Array(2048), fromY: new Float32Array(2048), count: 0 }
  }

  /** Every grain is home again, at once. */
  clear() {
    for (let i = 0; i < this.count; i++) this.away[this.cell[i]] = 0
    this.heap?.fill(0)
    this.count = 0
    this.rings.length = 0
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
    const kind = VARIANTS[params.variant] || VARIANTS.sand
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
    if (dt <= 0) return
    this.time += dt
    this.ticks++
    const wind = this.wind
    if (inside) { const ease = 1 - Math.exp(-dt * 5); wind.x += (p.vx - wind.x) * ease; wind.y += (p.vy - wind.y) * ease }
    else { const fade = Math.exp(-dt * 1.1); wind.x *= fade; wind.y *= fade }

    this.found.count = 0
    if (params.variant === 'drum') this.ring(dt, params, kind, entered)
    else if (inside) this.reach(dt, params, kind)
    this.release(params, kind, inkIn)
    this.move(dt, params, kind)
  }

  // Notes a dot that is letting go: how strongly, and what it is letting go from.
  note(cell, pull, fromX, fromY) {
    const found = this.found
    if (found.count === found.cells.length) {
      for (const key of ['cells', 'pull', 'fromX', 'fromY']) {
        const longer = new found[key].constructor(found.count * 2)
        longer.set(found[key])
        found[key] = longer
      }
    }
    const n = found.count++
    found.cells[n] = cell; found.pull[n] = pull; found.fromX[n] = fromX; found.fromY[n] = fromY
  }

  // Which dots the pointer loosens this frame. It reaches along the path it has just taken,
  // further in some directions than others, and a dot's own grip decides whether it lets go.
  reach(dt, params, kind) {
    const { cols, rows, away, bare, pointer: p, seed } = this
    const now = this.ticks & 0xffff
    const radius = Math.min(params.reach, this.limit) * kind.reach / this.px
    if (radius < 1) return
    const brisk = Math.min(1, p.speed * this.px / 900)
    const stir = kind.hover + (1 - kind.hover) * brisk
    if (stir <= 0.002) return
    let ax = p.fromX, ay = p.fromY
    const bx = p.x, by = p.y
    // A jump (the pointer came back from elsewhere) is not a path.
    if (Math.hypot(bx - ax, by - ay) > radius * 3) { ax = bx; ay = by }
    const sx = bx - ax, sy = by - ay, length = sx * sx + sy * sy
    const ragged = params.ragged, far = radius * (1 + 0.4 * ragged)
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
        if (hash(cell, moment) < 1 - Math.exp(-kind.rate * pull * stir * dt)) this.note(cell, pull, nx, ny)
      }
    }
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
      if (ink) this.wake(cell, ink, found.pull[n], found.fromX[n], found.fromY[n], params, kind)
      else this.bare[cell] = (this.ticks & 0xffff) || 1
    }
  }

  /** Makes the dot at `cell` a grain of colour `ink`, thrown from `fromX`, `fromY` with strength `pull`. */
  wake(cell, ink, pull = 1, fromX = this.pointer.x, fromY = this.pointer.y, params = PARAMS, kind = VARIANTS[params.variant] || VARIANTS.sand) {
    if (this.count >= this.cap || this.away[cell]) return -1
    const i = this.count++, { cols, pointer: p, seed } = this
    const x = cell % cols, y = (cell / cols) | 0
    const a = hash(cell, seed + 11), b = hash(cell, seed + 23), c = hash(cell, seed + 37)
    this.away[cell] = 1
    this.cell[i] = cell
    this.x[i] = x; this.y[i] = y
    this.state[i] = LOOSE
    this.hops[i] = 0
    this.a[i] = a; this.b[i] = b
    this.ink[i] = this.color[i] = ink
    const weight = this.weight[i] = Math.max(0.3, 1 + params.variety * (c - 0.5) * 1.3)
    this.timer[i] = kind.wait * params.wait * (0.55 + 0.9 * b)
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

  // The last grain takes the place of grain `i`, which has gone home.
  retire(i) {
    const cols = this.cols
    this.away[this.cell[i]] = 0
    if (this.state[i] === LANDED) this.heap[Math.round(this.y[i]) * cols + Math.round(this.x[i])] = 0
    const last = --this.count
    if (i === last) return
    for (const key of ['cell', 'x', 'y', 'vx', 'vy', 'state', 'hops', 'timer', 'weight', 'a', 'b', 'ink', 'color']) this[key][i] = this[key][last]
    if (this.state[i] === LANDED) this.heap[Math.round(this.y[i]) * cols + Math.round(this.x[i])] = i + 1
  }

  // Grain `i` starts for home, in the way the visitor chose.
  home(i, params) {
    const cols = this.cols
    if (this.state[i] === LANDED) this.heap[Math.round(this.y[i]) * cols + Math.round(this.x[i])] = 0
    this.state[i] = RETURN
    this.timer[i] = 0
    const plain = params.variant === 'jelly' || params.variant === 'drum'
    if (!plain && params.reform === 'rain') {
      // From above the picture, straight down into its place.
      this.x[i] = this.cell[i] % cols
      this.y[i] = -2 - this.b[i] * 120 / this.px
      this.vx[i] = 0; this.vy[i] = 0
      this.color[i] = this.ink[i]
    } else if (!plain && params.reform === 'fade') {
      this.color[i] = 0
      this.timer[i] = this.b[i] * 0.7 / Math.max(0.1, params.speed)
    } else this.color[i] = this.ink[i]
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
    const steps = Math.max(1, Math.ceil(dt * 120 - 1e-6)), h = dt / steps
    let moving = false

    for (let pass = 0; pass < steps; pass++) {
      for (let i = this.count - 1; i >= 0; i--) {
        const kindOf = state[i]
        const homeX = this.cell[i] % cols, homeY = (this.cell[i] / cols) | 0
        const a = this.a[i], b = this.b[i], weight = this.weight[i]

        if (kindOf === LANDED) {
          timer[i] -= h
          if (timer[i] <= 0) { this.home(i, params); moving = true; continue }
          // A pointer dragged through the heap kicks it up again.
          if (p.inside && brisk > 0.25 && Math.hypot(x[i] - p.x, y[i] - p.y) < radius * 0.45 && hash(i, this.ticks + pass) < brisk * h * 14) {
            this.heap[y[i] * cols + x[i]] = 0
            state[i] = LOOSE
            vx[i] = p.vx * (0.2 + 0.4 * a) / weight
            vy[i] = (p.vy * 0.3 - (90 + 200 * b) * unit) / weight
          }
          continue
        }
        if (kindOf === GONE) {
          timer[i] -= h
          if (timer[i] <= 0) { this.home(i, params); moving = true }
          continue
        }

        if (kindOf === RETURN) {
          moving = true
          const plain = variant === 'jelly' || variant === 'drum'
          if (!plain && params.reform === 'fade') {
            timer[i] -= h
            if (timer[i] <= 0) this.retire(i)
            continue
          }
          if (!plain && params.reform === 'rain') {
            vy[i] += FALL * unit * 1.6 * params.speed * h
            y[i] += vy[i] * h
            if (y[i] >= homeY) this.retire(i)
            continue
          }
          // Home pulls like a spring. Jelly is slack enough to swing past and back.
          const spring = kind.spring * params.speed * params.speed * (0.6 + 0.8 * a)
          const ease = variant === 'jelly' ? kind.damp / Math.max(0.3, params.bounce) : kind.damp
          const dx = homeX - x[i], dy = homeY - y[i]
          vx[i] += (spring * dx - 2 * ease * Math.sqrt(spring) * vx[i]) * h
          vy[i] += (spring * dy - 2 * ease * Math.sqrt(spring) * vy[i]) * h
          x[i] += vx[i] * h; y[i] += vy[i] * h
          timer[i] += h
          if (variant === 'jelly' || variant === 'well') {
            // The pointer can take it back before it arrives.
            if (p.inside && Math.hypot(x[i] - p.x, y[i] - p.y) < radius * 0.9) { state[i] = LOOSE; timer[i] = kind.wait * params.wait * (0.55 + 0.9 * b); continue }
          }
          if ((Math.abs(dx) + Math.abs(dy) < 0.35 && Math.abs(vx[i]) + Math.abs(vy[i]) < 7) || timer[i] > 3.2) this.retire(i)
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
          if (timer[i] <= 0) { this.home(i, params); continue }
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
        } else if (Math.abs(x[i] - homeX) + Math.abs(y[i] - homeY) > (cols + rows) * 2) this.home(i, params)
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
