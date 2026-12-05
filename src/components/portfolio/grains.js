// Loose grains: the dots of a dithered picture, taken out of it for a while.
//
// A picture's dots are not objects: the renderer works each one out again every frame. When
// the pointer disturbs a picture, the dots it reaches are handed to this simulation instead.
// Each becomes a grain with a place and a colour of its own, is moved or lit by one of the
// behaviours in effects/, and in the end goes home, where the renderer takes it back.
//
// Nothing here draws, or knows about the page. The owner calls step() once a frame with where
// the pointer is, and then draws `count` grains from the arrays: `cell` (the dot each grain
// came from, which must be left blank while it is away), `x`, `y` and `color`; and besides
// those the `lights` and `motes` of the frame.
//
// Positions are in dots. The values tuned below are in CSS pixels and seconds; `px` is the
// width of one dot in CSS pixels.

import EFFECTS from './effects/index.js'
import { clamp, hash, LOOSE, PALE, RETURN, sieve } from './grainTools.js'

export { hash, LOOSE, RETURN }

/**
 * What each behaviour is made of: the `tune` of each file in effects/.
 *   reach    its share of the reach
 *   rate     how readily a dot in reach lets go, per second
 *   hover    how much of that happens under a pointer that is not moving, 0 to 1
 *   gravity  its share of FALL
 *   drag     how fast a loose grain loses its speed, per second
 *   wait     seconds a grain stays away before it starts home
 *   spring   how hard home pulls on a returning grain
 *   damp     1 comes to rest without overshooting; less wobbles
 *   turb     how hard the moving air pushes, in pixels a second per second
 */
export const VARIANTS = Object.fromEntries(Object.entries(EFFECTS).map(([name, effect]) => [name, effect.tune]))

/** The numbers a behaviour is played with. physics.js says which behaviour each picture has. */
export const PARAMS = {
  variant: 'everything',
  reach: 220, // pixels
  force: 1.4,
  gravity: 0, // added to the behaviour's own, as a share of FALL
  turbulence: 1,
  friction: 1,
  ragged: 1, // how uneven the edge of the reach is, 0 to 1
  wait: 1,
  speed: 1, // of going home
}

// Everything a grain carries, for when one takes another's place in the pool.
const CARRIED = ['cell', 'x', 'y', 'vx', 'vy', 'state', 'hops', 'timer', 'a', 'b', 'u', 'v', 'w', 'group', 'owner', 'ink', 'color']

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
    this.count = 0
    this.cell = new Int32Array(cap)
    this.x = new Float32Array(cap)
    this.y = new Float32Array(cap)
    this.vx = new Float32Array(cap)
    this.vy = new Float32Array(cap)
    this.state = new Uint8Array(cap)
    this.hops = new Uint8Array(cap)
    this.timer = new Float32Array(cap)
    this.a = new Float32Array(cap) // two numbers that are the grain's own, 0 to 1
    this.b = new Float32Array(cap)
    this.u = new Float32Array(cap) // three numbers and a group for whatever the behaviour needs to remember
    this.v = new Float32Array(cap)
    this.w = new Float32Array(cap)
    this.group = new Int32Array(cap)
    this.memo = {} // and whatever it keeps that is not about one grain: bolts, tiles, a field of heat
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
    this.seed = 1
    this.variant = ''
    this.ticks = 0
    this.time = 0
    this.moving = false // true while anything needs drawing again
    this.found = { cells: new Int32Array(2048), pull: new Float32Array(2048), fromX: new Float32Array(2048), fromY: new Float32Array(2048), owner: new Uint8Array(2048), count: 0 }
  }

  /** Every grain is home again, at once. */
  clear() {
    for (let i = 0; i < this.count; i++) this.away[this.cell[i]] = 0
    this.count = 0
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
    const effect = EFFECTS[params.variant] || EFFECTS[PARAMS.variant], kind = effect.tune
    // A change of behaviour starts from a whole picture.
    if (this.variant !== params.variant) { this.clear(); this.variant = params.variant }
    const p = this.pointer, inside = !!pointer.inside, entered = inside && !p.inside
    if (entered) {
      // Each visit is its own: a new edge to the reach, and new chances.
      this.seed = (this.random() * 0x7fffffff) | 0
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
    if (effect.seek) effect.seek(this, dt, params, kind)
    else if (inside) this.reach(dt, params, kind)
    this.release(params, kind, inkIn, effect)
    effect.move(this, dt, params, kind)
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

  // Turns the dots that let go into grains, where there really is a dot.
  release(params, kind, inkIn, effect) {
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
      if (ink) this.wake(cell, ink, found.pull[n], found.fromX[n], found.fromY[n], params, kind, found.owner[n], effect)
      else this.bare[cell] = (this.ticks & 0xffff) || 1
    }
  }

  /**
   * Makes the dot at `cell` a grain of colour `ink`, and lets its behaviour set it up: `pull`
   * is how strongly it let go, and `fromX`, `fromY` whatever the behaviour noted with it.
   */
  wake(cell, ink, pull = 1, fromX = this.pointer.x, fromY = this.pointer.y, params = PARAMS, kind = VARIANTS[params.variant], owner = 0, effect = EFFECTS[params.variant]) {
    if (this.count >= this.cap || this.away[cell]) return -1
    const i = this.count++, { cols, seed } = this
    this.away[cell] = 1
    this.u[i] = this.v[i] = this.w[i] = 0
    this.group[i] = 0
    this.owner[i] = owner
    this.cell[i] = cell
    this.x[i] = cell % cols; this.y[i] = (cell / cols) | 0
    this.vx[i] = this.vy[i] = 0
    this.state[i] = LOOSE
    this.hops[i] = 0
    // Two numbers that are this grain's own for the visit.
    this.a[i] = hash(cell, seed + 11); this.b[i] = hash(cell, seed + 23)
    this.ink[i] = this.color[i] = ink
    this.timer[i] = kind.wait * params.wait * (0.55 + 0.9 * this.b[i])
    effect.wake?.(this, i, pull, fromX, fromY, params, kind)
    return i
  }

  /** Grain `i` is home, and its dot is the picture's again. The last grain takes its place in the pool. */
  retire(i) {
    this.away[this.cell[i]] = 0
    const last = --this.count
    if (i === last) return
    for (const key of CARRIED) this[key][i] = this[key][last]
  }

  /** Grain `i` starts for home, in its own colour. */
  home(i) {
    this.state[i] = RETURN
    this.timer[i] = 0
    this.color[i] = this.ink[i]
  }

  /**
   * Moves grain `i` on by `h` seconds if it is on its way home: home pulls like a spring.
   * Returns false if it is not (its behaviour moves it).
   */
  tend(i, h, params, kind) {
    if (this.state[i] !== RETURN) return false
    const { x, y, vx, vy, timer } = this
    const homeX = this.cell[i] % this.cols, homeY = (this.cell[i] / this.cols) | 0
    const spring = kind.spring * params.speed * params.speed * (0.6 + 0.8 * this.a[i])
    const dx = homeX - x[i], dy = homeY - y[i]
    vx[i] += (spring * dx - 2 * kind.damp * Math.sqrt(spring) * vx[i]) * h
    vy[i] += (spring * dy - 2 * kind.damp * Math.sqrt(spring) * vy[i]) * h
    x[i] += vx[i] * h; y[i] += vy[i] * h
    timer[i] += h
    if ((Math.abs(dx) + Math.abs(dy) < 0.35 && Math.abs(vx[i]) + Math.abs(vy[i]) < 7) || timer[i] > 3.2) this.retire(i)
    return true
  }
}
