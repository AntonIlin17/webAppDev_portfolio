// The stage: one canvas over the whole window, drawn as a grid of dots three pixels wide,
// the same grain as every other picture on the site. Everything the contact page animates is
// drawn here: the hands, the form breaking into dots, the light, the butterfly.
//
// It is drawn on the CPU into a small image (one pixel per dot) that the browser scales up
// without smoothing. That keeps it independent of WebGL, and a full window is still only a
// few hundred thousand dots.
import BLUE64 from '../portfolio/blueNoise64.js'
import { browserCanDraw } from '../portfolio/engine.js'
import { mix, shade } from '../portfolio/grainTools.js'

export const CELL = 3 // one dot, in CSS pixels

/** True where the stage can be drawn at all. Without it the page shows a still picture of the hand. */
export const stageSupported = () => browserCanDraw() && typeof fetch === 'function' && !!window.HTMLCanvasElement

// The 8 x 8 ordered-dither pattern used across the site, anchored to the screen.
const BAYER = (() => {
  const matrix = new Float32Array(64)
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      let n = 0
      for (let bit = 0; bit < 3; bit++) {
        const bx = (x >> bit) & 1, by = (y >> bit) & 1
        n |= ((bx ^ by) * 2 + by) << (4 - bit * 2)
      }
      matrix[y * 8 + x] = (n + 0.5) / 64
    }
  }
  return matrix
})()
export const bayer = (x, y) => BAYER[(y & 7) * 8 + (x & 7)]

// Blue noise, 64 x 64: an even scatter with no visible pattern, for fades and for the pointer.
let BLUE = null
function blue(x, y) {
  if (!BLUE) {
    const text = atob(BLUE64)
    BLUE = new Float32Array(4096)
    for (let i = 0; i < 4096; i++) BLUE[i] = (text.charCodeAt(i) + 0.5) / 256
  }
  return BLUE[(y & 63) * 64 + (x & 63)]
}

export function rgb(hex) {
  let text = String(hex || '').replace('#', '')
  if (text.length === 3) text = [...text].map((c) => c + c).join('')
  const n = parseInt(text, 16) || 0
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
// A colour as one 32-bit pixel (the byte order canvases use).
export const pixel = ([r, g, b]) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
export const mixRgb = (a, b, amount) => a.map((c, i) => Math.round(c + (b[i] - c) * amount))

const LIT = 0.018 // the least tone that counts as part of a picture

export class Stage {
  constructor(canvas) {
    this.canvas = canvas
    this.context = canvas.getContext('2d')
    this.cols = 0
    this.rows = 0
    this.resize()
  }

  /** Fits the grid to the window. Returns true when its size changed. */
  resize() {
    const cols = Math.max(8, Math.ceil(window.innerWidth / CELL)), rows = Math.max(8, Math.ceil(window.innerHeight / CELL))
    if (cols === this.cols && rows === this.rows) return false
    this.cols = cols
    this.rows = rows
    this.canvas.width = cols
    this.canvas.height = rows
    this.canvas.style.width = `${cols * CELL}px`
    this.canvas.style.height = `${rows * CELL}px`
    this.image = this.context.createImageData(cols, rows)
    this.pixels = new Uint32Array(this.image.data.buffer)
    this.ink = new Uint32Array(cols * rows) // the hands, kept apart so one can hide another
    this.depth = new Float32Array(cols * rows).fill(-Infinity)
    this.box = null // what this frame has drawn
    this.last = null // what the frame before drew, which has to be cleared
    this.field = null
    return true
  }

  mark(x0, y0, x1, y1) {
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0))
    x1 = Math.min(this.cols, Math.ceil(x1)); y1 = Math.min(this.rows, Math.ceil(y1))
    if (x1 <= x0 || y1 <= y0) return
    const box = this.box
    if (!box) this.box = [x0, y0, x1, y1]
    else { box[0] = Math.min(box[0], x0); box[1] = Math.min(box[1], y0); box[2] = Math.max(box[2], x1); box[3] = Math.max(box[3], y1) }
  }

  /** Starts a frame: wipes what the last one drew. */
  begin() {
    const last = this.last
    if (last) {
      for (let y = last[1]; y < last[3]; y++) {
        const from = y * this.cols + last[0], to = y * this.cols + last[2]
        this.pixels.fill(0, from, to)
        this.ink.fill(0, from, to)
        this.depth.fill(-Infinity, from, to)
      }
    }
    this.box = null
  }

  /** Ends a frame: sends the part of the image that changed to the screen. */
  end() {
    const box = this.box, last = this.last
    const x0 = Math.min(box?.[0] ?? Infinity, last?.[0] ?? Infinity), y0 = Math.min(box?.[1] ?? Infinity, last?.[1] ?? Infinity)
    const x1 = Math.max(box?.[2] ?? 0, last?.[2] ?? 0), y1 = Math.max(box?.[3] ?? 0, last?.[3] ?? 0)
    if (x1 > x0 && y1 > y0) this.context.putImageData(this.image, 0, 0, x0, y0, x1 - x0, y1 - y0)
    this.last = box
  }

  /**
   * The backdrop and the light behind the hands.
   *   ground   0 to 1: how much of the page is covered in `colors.ground`
   *   clouds   0 to 1: the red sky of the big moment, in `colors.cloudA` and `colors.cloudB`
   *   rays     { x, y, reach, gain }: streaks of light from a point
   *   ring     { x, y, radius, width }: a shock ring
   *   spot     { x, y, radius, soft }: a disc of light
   */
  backdrop({ ground = 0, clouds = 0, rays = null, ring = null, spot = null }, colors) {
    if (ground <= 0 && clouds <= 0 && !rays && !ring && !spot) return
    const { cols, rows, pixels } = this
    const groundPixel = pixel(colors.ground), light = pixel(colors.light)
    const cloudA = pixel(colors.cloudA), cloudB = pixel(colors.cloudB)
    const field = (rays || clouds > 0) ? this.burstField(rays ? rays.x : cols / 2, rays ? rays.y : rows / 2) : null
    this.mark(0, 0, cols, rows)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const at = y * cols + x, threshold = BAYER[(y & 7) * 8 + (x & 7)]
        let color = 0
        if (ground >= 1 || ground > threshold) color = groundPixel
        if (clouds > 0 && (clouds >= 1 || clouds > blue(x, y))) color = field.cloud[at] > threshold ? cloudB : cloudA
        if (rays) {
          const distance = field.distance[at]
          if (distance < rays.reach && field.ray[at] * (1 - distance / rays.reach) ** 0.5 * rays.gain > threshold) color = light
        }
        if (ring) {
          const edge = 1 - Math.abs(Math.hypot(x - ring.x, y - ring.y) - ring.radius) / ring.width
          if (edge > threshold) color = light
        }
        if (spot) {
          const amount = (spot.radius - Math.hypot(x - spot.x, y - spot.y)) / spot.soft + 0.5
          if (amount >= 1 || amount > threshold) color = light
        }
        pixels[at] = color
      }
    }
  }

  // The parts of the burst that do not change while it plays, worked out once per burst:
  // how far each dot is from the centre, how strong a ray passes through it, and the clouds.
  burstField(cx, cy) {
    const { cols, rows } = this
    if (this.field && this.field.cx === cx && this.field.cy === cy) return this.field
    const distance = new Float32Array(cols * rows), ray = new Float32Array(cols * rows), cloud = new Float32Array(cols * rows)
    // Rays: a ring of random strengths, smoothed, read by angle.
    const spokes = 720, strength = new Float32Array(spokes)
    let seed = 7
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
    for (let i = 0; i < spokes; i++) strength[i] = random() ** 3 * 1.6 + (random() > 0.93 ? 0.9 : 0)
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < spokes; i++) strength[i] = (strength[i] * 2 + strength[(i + 1) % spokes] + strength[(i + spokes - 1) % spokes]) / 4
    }
    // Clouds: a few layers of smooth noise.
    const lattice = new Float32Array(64 * 64)
    for (let i = 0; i < lattice.length; i++) lattice[i] = random()
    const noise = (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
      const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
      const a = lattice[(yi & 63) * 64 + (xi & 63)], b = lattice[(yi & 63) * 64 + ((xi + 1) & 63)]
      const c = lattice[((yi + 1) & 63) * 64 + (xi & 63)], d = lattice[((yi + 1) & 63) * 64 + ((xi + 1) & 63)]
      return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
    }
    const reach = Math.hypot(cols, rows) / 2
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const at = y * cols + x, dx = x - cx, dy = y - cy, far = Math.hypot(dx, dy)
        distance[at] = far
        ray[at] = strength[Math.floor(((Math.atan2(dy, dx) / (Math.PI * 2)) + 1) * spokes) % spokes]
        // Stretched away from the centre, so the clouds look blown outward.
        const pull = 1 + far / reach
        const u = cx + dx / pull, v = cy + dy / pull
        cloud[at] = Math.min(1, Math.max(0, (noise(u / 22, v / 22) * 0.55 + noise(u / 9, v / 9) * 0.3 + noise(u / 4, v / 4) * 0.15 - 0.2) * 1.5 * (1.15 - far / reach * 0.75)))
      }
    }
    this.field = { cx, cy, distance, ray, cloud }
    return this.field
  }

  /**
   * Draws a hand from a tone buffer (see handRig.js) whose top left dot is at `ox`, `oy`.
   *   color    the ink
   *   solid    true to fill the whole shape rather than dither it
   *   outline  a colour for the rim of a solid shape
   *   panel    { x0, y0, x1, y1, depth }: a flat sheet that hides whatever is behind it
   *   pointer  { x, y, radius, amount }: dots scatter away from this point
   *   fade     0 to 1: how much of the hand has appeared
   */
  hand(buffer, ox, oy, { color, solid = false, outline = null, panel = null, pointer = null, fade = 1 }) {
    const { cols, rows, ink, depth } = this
    const { w, h, tone } = buffer
    const colorPixel = pixel(color), outlinePixel = outline && pixel(outline)
    const reach = pointer && pointer.amount > 0.004 ? pointer.radius : 0
    this.mark(ox, oy, ox + w, oy + h)
    const y0 = Math.max(0, oy), y1 = Math.min(rows, oy + h), x0 = Math.max(0, ox), x1 = Math.min(cols, ox + w)
    for (let y = y0; y < y1; y++) {
      for (let x = x0; x < x1; x++) {
        let bx = x - ox, by = y - oy
        if (reach) {
          const far = Math.hypot(x - pointer.x, y - pointer.y)
          if (far < reach) {
            const push = (1 - far / reach) ** 2 * reach * 1.3 * pointer.amount
            bx = Math.round(bx + (blue(x, y) - 0.5) * push)
            by = Math.round(by + (blue(x + 31, y + 17) - 0.5) * push)
            if (bx < 0 || by < 0 || bx >= w || by >= h) continue
          }
        }
        const from = by * w + bx, level = tone[from]
        if (level <= LIT) continue
        const near = buffer.depth[from], at = y * cols + x
        if (panel && near < panel.depth && x >= panel.x0 && x < panel.x1 && y >= panel.y0 && y < panel.y1) continue
        if (near <= depth[at]) continue
        depth[at] = near
        if (fade < 1 && blue(x + 7, y + 3) > fade) { ink[at] = 0; continue }
        if (solid) {
          const rim = outlinePixel && (bx < 1 || by < 1 || bx >= w - 1 || by >= h - 1
            || tone[from - 1] <= LIT || tone[from + 1] <= LIT || tone[from - w] <= LIT || tone[from + w] <= LIT)
          ink[at] = rim ? outlinePixel : colorPixel
        } else ink[at] = level > BAYER[(y & 7) * 8 + (x & 7)] ? colorPixel : 0
      }
    }
  }

  /**
   * The colour of every dot of the hands in a box of the stage, row by row, 0 where there is
   * none. For grains.js, which asks which dots are there to be loosened.
   */
  inkIn(x0, y0, x1, y1) {
    const width = x1 - x0, size = width * (y1 - y0)
    if (!this.asked || this.asked.length < size) this.asked = new Uint32Array(size * 2)
    for (let y = y0; y < y1; y++) this.asked.set(this.ink.subarray(y * this.cols + x0, y * this.cols + x1), (y - y0) * width)
    return this.asked
  }

  /** Takes the dots at `cells` (the first `count` of them) out of the hands: they are loose grains now. */
  lift(cells, count) {
    for (let i = 0; i < count; i++) this.ink[cells[i]] = 0
  }

  /** Lays the hands over the backdrop. Call once, after every hand() of the frame. */
  flushHands() {
    const box = this.box
    if (!box) return
    const { cols, ink, pixels } = this
    for (let y = box[1]; y < box[3]; y++) {
      for (let at = y * cols + box[0], end = y * cols + box[2]; at < end; at++) if (ink[at]) pixels[at] = ink[at]
    }
  }

  /**
   * Loose dots: `count` of them at `xs`, `ys`, in `colors` (one pixel value each).
   * None is drawn inside `behind` ({ x0, y0, x1, y1 }), a sheet they pass behind.
   */
  /**
   * Lights the grains have put on the hand for this frame (grains.js): each tints the dots of
   * the hands near it toward its colour, or darkens them if its power is below zero. Call
   * after flushHands().
   */
  lit(lights) {
    const { cols, rows, ink, pixels } = this
    for (const light of lights) {
      const ring = light.ring || 0, reach = light.radius + ring
      const x0 = Math.max(0, Math.floor(light.x - reach)), x1 = Math.min(cols, Math.ceil(light.x + reach) + 1)
      const y0 = Math.max(0, Math.floor(light.y - reach)), y1 = Math.min(rows, Math.ceil(light.y + reach) + 1)
      for (let y = y0; y < y1; y++) {
        for (let x = x0; x < x1; x++) {
          const at = y * cols + x
          if (!ink[at]) continue
          const fall = 1 - Math.abs(Math.hypot(x - light.x, y - light.y) - ring) / light.radius
          if (fall <= 0) continue
          const amount = fall * fall * light.power
          pixels[at] = amount > 0 ? mix(pixels[at], light.color, Math.min(0.9, amount * 0.75)) : shade(pixels[at], 1 + Math.max(-1, amount) * 0.75)
        }
      }
      this.mark(x0, y0, x1, y1)
    }
  }

  dots(xs, ys, colors, count, behind = null) {
    const { cols, rows, pixels } = this
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (let i = 0; i < count; i++) {
      if (!colors[i]) continue
      const x = Math.round(xs[i]), y = Math.round(ys[i])
      if (x < 0 || y < 0 || x >= cols || y >= rows) continue
      if (behind && x >= behind.x0 && x < behind.x1 && y >= behind.y0 && y < behind.y1) continue
      pixels[y * cols + x] = colors[i]
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
    }
    if (x1 >= x0) this.mark(x0, y0, x1 + 1, y1 + 1)
  }

  /**
   * A follow spot: a pool of light with a soft edge, and the dark around it.
   *   x, y      its middle
   *   radius    where the light has fallen to half
   *   feather   how wide the soft edge is
   *   dim       0 to 1: how much the pool darkens toward its rim, and the ground just outside it
   *   page      true to leave the page showing around the light, rather than `colors.ground`
   * Unlike everything else on the stage this is drawn in smooth tones, with only a trace of
   * the dither grain: light does not end on a line.
   */
  spotlight({ x, y, radius, feather, dim = 1, page = false }, colors) {
    const { cols, rows, pixels } = this
    const [gr, gg, gb] = colors.ground, [lr, lg, lb] = colors.light
    const inner = Math.max(0, radius - feather * 0.5), outer = radius + feather * 0.5
    // Past `far` the ground is as it always is.
    const reach = feather * 1.5, far = outer + reach * 3.2
    const plain = page ? 0 : pixel(colors.ground)
    this.mark(0, 0, cols, rows)
    for (let row = 0; row < rows; row++) {
      const dy = row - y
      for (let column = 0; column < cols; column++) {
        const at = row * cols + column, dx = column - x
        const square = dx * dx + dy * dy
        if (square >= far * far) { pixels[at] = plain; continue }
        const distance = Math.sqrt(square), grain = (BAYER[(row & 7) * 8 + (column & 7)] - 0.5) * 0.045
        // The light: brightest in the middle, easing off toward the rim, then falling away.
        let light = 1 - 0.14 * dim * Math.min(1, distance / Math.max(1, radius)) ** 2.2
        if (distance > inner) {
          const t = Math.min(1, (distance - inner) / (outer - inner))
          light *= 1 - t * t * (3 - 2 * t)
        }
        // Next to a bright light the ground looks darker than it is: a soft shadow rings the pool.
        let shade = 0
        if (distance > radius) {
          const rise = Math.min(1, (distance - radius) / (outer - radius + 0.001))
          shade = 0.42 * dim * rise * rise * (3 - 2 * rise) * Math.exp(-Math.max(0, distance - outer) / reach)
        }
        if (light > 0.004 && light < 0.996) light = Math.min(1, Math.max(0, light + grain))
        if (shade > 0.01) shade = Math.max(0, shade + grain * 0.6)
        if (page) {
          // Over the page: white with some of it showing through, or a see-through shadow.
          const alpha = light + shade * (1 - light)
          if (alpha < 0.004) { pixels[at] = 0; continue }
          const share = light / alpha
          pixels[at] = ((Math.round(alpha * 255) << 24) | (Math.round(lb * share) << 16) | (Math.round(lg * share) << 8) | Math.round(lr * share)) >>> 0
        } else {
          const dark = 1 - shade
          const r = gr * dark + (lr - gr * dark) * light, g = gg * dark + (lg - gg * dark) * light, b = gb * dark + (lb - gb * dark) * light
          pixels[at] = ((255 << 24) | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0
        }
      }
    }
  }

  /**
   * The carrier, from a buffer made by createWings().draw, with its middle at `x`, `y`.
   *   colors   { dark, mid, pale }: its three inks, darkest first
   *   fade     0 to 1: how much of it has not yet dissolved
   *   shadow   0 to 1: how dark its shadow on the ground is
   */
  flyer(buffer, x, y, colors, { fade = 1, shadow = 0.5 } = {}) {
    const { cols, rows, pixels } = this
    const { side, tone, cover } = buffer
    const dark = pixel(colors.dark), mid = pixel(colors.mid), pale = pixel(colors.pale)
    const ox = Math.round(x - side / 2), oy = Math.round(y - side / 2)
    // The shadow first: it darkens whatever it falls on, smoothly.
    if (shadow > 0.01) {
      const sx = Math.round(x + buffer.shadowX - side / 2), sy = Math.round(y + buffer.shadowY - side / 2)
      this.mark(sx, sy, sx + side, sy + side)
      for (let row = Math.max(0, sy); row < Math.min(rows, sy + side); row++) {
        for (let column = Math.max(0, sx); column < Math.min(cols, sx + side); column++) {
          const amount = buffer.shadow[(row - sy) * side + (column - sx)] * shadow * fade
          if (amount < 0.02) continue
          const at = row * cols + column, under = pixels[at], alpha = under >>> 24
          if (!alpha) { pixels[at] = (Math.round(amount * 200) << 24) >>> 0; continue }
          const keep = 1 - amount
          pixels[at] = ((alpha << 24) | (Math.round(((under >> 16) & 255) * keep + 12 * amount) << 16)
            | (Math.round(((under >> 8) & 255) * keep + 6 * amount) << 8) | Math.round((under & 255) * keep + 8 * amount)) >>> 0
        }
      }
    }
    this.mark(ox, oy, ox + side, oy + side)
    for (let row = Math.max(0, oy); row < Math.min(rows, oy + side); row++) {
      for (let column = Math.max(0, ox); column < Math.min(cols, ox + side); column++) {
        const bx = column - ox, by = row - oy, from = by * side + bx
        if (cover[from] < 0.5) continue
        if (fade < 1 && blue(column, row) > fade) continue
        const threshold = BAYER[(row & 7) * 8 + (column & 7)]
        // A dark line round the outside keeps the shape whole against the light.
        const rim = bx < 1 || by < 1 || bx >= side - 1 || by >= side - 1
          || cover[from - 1] < 0.25 || cover[from + 1] < 0.25 || cover[from - side] < 0.25 || cover[from + side] < 0.25
        const level = tone[from]
        pixels[row * cols + column] = rim ? dark
          : level < 0.42 ? (level / 0.42 > threshold * 0.92 + 0.06 ? mid : dark)
            : ((level - 0.42) / 0.58 > threshold * 0.9 + 0.12 ? pale : mid)
      }
    }
  }

  /**
   * Light in front of everything: a disc growing from a point, and a flat white-out.
   *   core   { x, y, radius, soft }
   *   white  0 to 1
   */
  glare({ core = null, white = 0 }, color) {
    if (!core && white <= 0) return
    const { cols, rows, pixels } = this
    const light = pixel(color)
    this.mark(0, 0, cols, rows)
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const threshold = BAYER[(y & 7) * 8 + (x & 7)]
        if (white >= 1 || white > threshold) { pixels[y * cols + x] = light; continue }
        if (core) {
          const amount = (core.radius - Math.hypot(x - core.x, y - core.y)) / core.soft + 0.5
          if (amount >= 1 || amount > threshold) pixels[y * cols + x] = light
        }
      }
    }
  }

  clear() {
    this.begin()
    this.end()
    this.last = null
  }
}
