// The carrier: the luna moth from the collection, or a butterfly painted here.
//
// It is a small 3D model rather than a picture that gets moved about. Each wing is a sheet,
// hinged along the body and cut into a grid, with the picture of the wing laid over it. A wing
// beat is a wave that starts at the hinge and runs out to the tip and back to the tail, so the
// wing bends as it moves the way a real one does. The whole animal then pitches, banks into
// its turns and rises and falls, and is seen from above and a little behind, by a viewer who
// stands at the bottom of the screen. A second, flattened copy is its shadow on the ground.
//
// How it flies (how fast, when it beats and when it glides, how high) is worked out once per
// flight by flightPlan, as plain functions of time, so a flight is the same at any frame rate.

const HALF = 220 // the wing as painted: this wide, twice as tall, body along its left edge
const TW = 96, TH = 192 // the wing as used: small enough to sample without sparkle
const NU = 9, NV = 15 // the grid over one wing: across the span, and from head to tail

/** How far the view leans from straight down, in radians. */
export const TILT = 38 * Math.PI / 180
const COS = Math.cos(TILT), SIN = Math.sin(TILT)
// Where the light is, as seen from the carrier (x right, y up the screen, z toward the viewer).
const LIGHT = (() => { const v = [-0.42, 0.4, 0.82], n = Math.hypot(...v); return v.map((c) => c / n) })()
// How far a shadow lands from the point straight under whatever casts it, per unit of height.
const CAST = [0.22, -0.1]

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const smooth = (t) => { const c = clamp(t); return c * c * (3 - 2 * c) }

// What differs between the two carriers. Lengths are in half wing spans; angles in degrees.
//   pivot      where along the picture (0 at its top, 2 at its bottom) the wings are hinged
//   root       how far from the body's midline the hinge is
//   up, down   how far above and below level a wing beat reaches
//   rest       the angle the wings are held at in a glide
//   lagSpan    how far the tip trails the hinge through a beat, in radians
//   lagChord   how far the hind edge trails the leading edge, in radians
//   sweep      how far the wing tips row forward and back
//   tail       where the trailing tails start, behind the pivot (0 for none)
const KINDS = {
  butterfly: { pivot: 0.8, root: 0.035, up: 72, down: 30, rest: 22, lagSpan: 0.85, lagChord: 0.55, sweep: 8, tail: 0, body: true, rate: 1 },
  moth: { pivot: 0.56, root: 0.085, up: 62, down: 26, rest: 16, lagSpan: 1.05, lagChord: 0.75, sweep: 6, tail: 0.42, body: false, rate: 0.86 },
}

// A butterfly's right wing pair, in tone: bright panels, dark veins, a dark edge with pale spots.
function paintButterfly() {
  const canvas = document.createElement('canvas')
  canvas.width = HALF
  canvas.height = HALF * 2
  const c = canvas.getContext('2d')
  const u = HALF // one unit: the body runs from (0, 0.2u) to (0, 1.5u)
  const fore = new Path2D(), hind = new Path2D()
  fore.moveTo(0, u * 0.74)
  fore.bezierCurveTo(u * 0.12, u * 0.3, u * 0.62, u * 0.02, u * 0.96, u * 0.1)
  fore.bezierCurveTo(u * 1.02, u * 0.34, u * 0.9, u * 0.72, u * 0.6, u * 0.9)
  fore.bezierCurveTo(u * 0.36, u * 0.98, u * 0.14, u * 0.94, 0, u * 0.88)
  fore.closePath()
  hind.moveTo(0, u * 0.86)
  hind.bezierCurveTo(u * 0.3, u * 0.86, u * 0.66, u * 0.94, u * 0.74, u * 1.2)
  hind.bezierCurveTo(u * 0.78, u * 1.52, u * 0.5, u * 1.74, u * 0.3, u * 1.66)
  hind.bezierCurveTo(u * 0.16, u * 1.56, u * 0.06, u * 1.3, 0, u * 1.16)
  hind.closePath()

  for (const [wing, root, spread] of [[hind, [0, u * 0.9], u * 0.95], [fore, [0, u * 0.8], u * 1.1]]) {
    c.save()
    c.clip(wing)
    const panel = c.createRadialGradient(root[0], root[1], u * 0.05, root[0], root[1], spread)
    panel.addColorStop(0, '#6e6e6e')
    panel.addColorStop(0.3, '#e9e9e9')
    panel.addColorStop(0.62, '#a4a4a4')
    panel.addColorStop(1, '#5c5c5c')
    c.fillStyle = panel
    c.fillRect(0, 0, u, u * 2)
    // Veins, fanned out from where the wing joins the body.
    c.strokeStyle = '#1c1c1c'
    c.lineWidth = u * 0.024
    for (let i = 0; i < 8; i++) {
      const angle = (wing === fore ? -1.25 : 0.15) + i * (wing === fore ? 0.2 : 0.21)
      c.beginPath()
      c.moveTo(root[0], root[1])
      c.quadraticCurveTo(root[0] + Math.cos(angle) * spread * 0.5, root[1] + Math.sin(angle) * spread * 0.42,
        root[0] + Math.cos(angle + 0.12) * spread * 1.2, root[1] + Math.sin(angle + 0.12) * spread * 1.2)
      c.stroke()
    }
    // The dark border, with a row of pale spots in it.
    c.lineWidth = u * 0.2
    c.strokeStyle = '#161616'
    c.stroke(wing)
    c.restore()
  }
  c.fillStyle = '#f6f6f6'
  const spots = [[0.9, 0.2], [0.9, 0.36], [0.85, 0.52], [0.77, 0.67], [0.64, 0.8], [0.68, 1.22], [0.66, 1.4], [0.56, 1.56], [0.4, 1.62]]
  for (const [x, y] of spots) { c.beginPath(); c.arc(u * x, u * y, u * 0.03, 0, Math.PI * 2); c.fill() }
  return canvas
}

// The luna moth, set upright with its body on the middle line, then cut into its two halves.
// In its picture the moth leans a little to the left; here it is turned straight.
const MOTH = { x: 0.502, y: 0.262, lean: 12.5 } // the middle of its thorax, and its lean in degrees
function paintMoth(image) {
  const whole = document.createElement('canvas')
  whole.width = whole.height = HALF * 2
  const c = whole.getContext('2d')
  const scale = HALF * 2 / image.naturalWidth
  c.fillStyle = '#000'
  c.fillRect(0, 0, HALF * 2, HALF * 2)
  c.translate(HALF, KINDS.moth.pivot * HALF)
  c.rotate(MOTH.lean * Math.PI / 180)
  c.drawImage(image, -MOTH.x * image.naturalWidth * scale, -MOTH.y * image.naturalHeight * scale,
    image.naturalWidth * scale, image.naturalHeight * scale)
  return [1, -1].map((side) => {
    const half = document.createElement('canvas')
    half.width = HALF
    half.height = HALF * 2
    const h = half.getContext('2d')
    if (side < 0) { h.translate(HALF, 0); h.scale(-1, 1) }
    h.drawImage(whole, side > 0 ? HALF : 0, 0, HALF, HALF * 2, 0, 0, HALF, HALF * 2)
    return half
  })
}

// A wing picture as numbers: how bright each point is, and whether it is part of the wing.
function textureOf(canvas, photo) {
  const small = document.createElement('canvas')
  small.width = TW
  small.height = TH
  const c = small.getContext('2d', { willReadFrequently: true })
  c.drawImage(canvas, 0, 0, TW, TH)
  const data = c.getImageData(0, 0, TW, TH).data
  const tone = new Float32Array(TW * TH), solid = new Uint8Array(TW * TH)
  for (let i = 0; i < TW * TH; i++) {
    const light = (data[i * 4] * 0.3 + data[i * 4 + 1] * 0.59 + data[i * 4 + 2] * 0.11) / 255
    if (photo) {
      // A photograph on black: the ground is cut away and the greys are stretched apart.
      solid[i] = light > 0.085 ? 1 : 0
      tone[i] = clamp((light - 0.14) / 0.56) ** 1.1
    } else {
      solid[i] = data[i * 4 + 3] > 127 ? 1 : 0
      tone[i] = light
    }
  }
  return { tone, solid }
}

/** A buffer the carrier is drawn into: see `draw` below. */
function carrierBuffer(side) {
  return {
    side,
    tone: new Float32Array(side * side), // how bright, 0 to 1
    cover: new Float32Array(side * side), // how much of each dot the carrier fills, 0 to 1
    shadow: new Float32Array(side * side), // its shadow, 0 to 1, in a picture of its own
    shadowX: 0, shadowY: 0, // where the middle of the shadow is, from the middle of the carrier
  }
}

/**
 * Makes a carrier.
 *
 * `draw(pose)` returns a buffer (see carrierBuffer) with the carrier in the middle of it:
 *   size      wing span, in dots
 *   heading   which way it flies, in radians: 0 is up the screen, a quarter turn is to the right
 *   pitch     nose up, in radians
 *   bank      right wing down, in radians
 *   phase     where in the wing beat it is, in radians: 0 is wings up
 *   power     0 in a glide, 1 at a full beat
 *   height    how high above the ground, in wing spans
 *   turn      how fast it is turning, in radians a second: the moth's tails swing out behind
 */
export function createWings(kind) {
  let shape = KINDS[kind] || KINDS.butterfly
  let textures = null
  const butterfly = () => { const one = textureOf(paintButterfly(), false); textures = [one, one] }
  butterfly()
  if (kind === 'moth') {
    // Until the moth's picture arrives, or if it never does, the butterfly flies in its place.
    shape = KINDS.butterfly
    const image = new Image()
    image.onload = () => {
      try {
        textures = paintMoth(image).map((half) => textureOf(half, true))
        shape = KINDS.moth
      } catch { /* a picture that cannot be read leaves the butterfly */ }
    }
    image.src = '/build-art/moth.webp'
  }

  const count = NU * NV
  // Each grid point: where it is on the screen (twice the size of a dot), how near, how lit,
  // and where its shadow falls.
  const px = new Float32Array(count * 2), py = new Float32Array(count * 2), pz = new Float32Array(count * 2)
  const lit = new Float32Array(count * 2), gx = new Float32Array(count * 2), gy = new Float32Array(count * 2)
  const wx = new Float32Array(count), wy = new Float32Array(count), wz = new Float32Array(count)
  let out = carrierBuffer(1), fineTone = new Float32Array(0), fineDepth = new Float32Array(0), blur = new Float32Array(0)

  // One filled triangle. `shadow` draws its outline on the ground instead.
  function triangle(a, b, c, texture, mirror, shadow) {
    const X = shadow ? gx : px, Y = shadow ? gy : py
    const x0 = X[a], y0 = Y[a], x1 = X[b], y1 = Y[b], x2 = X[c], y2 = Y[c]
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
    if (Math.abs(area) < 1e-4) return
    const W = shadow ? out.side : out.side * 2
    const left = Math.max(0, Math.floor(Math.min(x0, x1, x2))), right = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)))
    const top = Math.max(0, Math.floor(Math.min(y0, y1, y2))), bottom = Math.min(W - 1, Math.ceil(Math.max(y0, y1, y2)))
    // Where each corner is on the wing picture.
    const ua = (a - mirror) % NU, va = Math.floor((a - mirror) / NU), ub = (b - mirror) % NU, vb = Math.floor((b - mirror) / NU)
    const uc = (c - mirror) % NU, vc = Math.floor((c - mirror) / NU)
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        const sx = column + 0.5, sy = row + 0.5
        const w0 = ((x1 - sx) * (y2 - sy) - (x2 - sx) * (y1 - sy)) / area
        const w1 = ((x2 - sx) * (y0 - sy) - (x0 - sx) * (y2 - sy)) / area
        const w2 = 1 - w0 - w1
        if (w0 < -0.001 || w1 < -0.001 || w2 < -0.001) continue
        const tu = Math.round((w0 * ua + w1 * ub + w2 * uc) / (NU - 1) * (TW - 1))
        const tv = Math.round((w0 * va + w1 * vb + w2 * vc) / (NV - 1) * (TH - 1))
        const from = clamp(tv, 0, TH - 1) * TW + clamp(tu, 0, TW - 1)
        if (!texture.solid[from]) continue
        const at = row * W + column
        if (shadow) { out.shadow[at] = 1; continue }
        const depth = w0 * pz[a] + w1 * pz[b] + w2 * pz[c]
        if (depth <= fineDepth[at]) continue
        fineDepth[at] = depth
        fineTone[at] = texture.tone[from] * (w0 * lit[a] + w1 * lit[b] + w2 * lit[c])
      }
    }
  }

  // A dark ball, for the butterfly's body and feelers.
  function ball(x, y, depth, radius, shadowX, shadowY, shadowRadius) {
    const W = out.side * 2
    const reach = Math.max(0.75, radius)
    for (let row = Math.max(0, Math.floor(y - reach)); row <= Math.min(W - 1, Math.ceil(y + reach)); row++) {
      for (let column = Math.max(0, Math.floor(x - reach)); column <= Math.min(W - 1, Math.ceil(x + reach)); column++) {
        if ((column + 0.5 - x) ** 2 + (row + 0.5 - y) ** 2 > reach * reach) continue
        const at = row * W + column
        if (depth <= fineDepth[at]) continue
        fineDepth[at] = depth
        fineTone[at] = 0.02
      }
    }
    if (shadowRadius > 0) {
      const S = out.side, far = Math.max(0.6, shadowRadius)
      for (let row = Math.max(0, Math.floor(shadowY - far)); row <= Math.min(S - 1, Math.ceil(shadowY + far)); row++) {
        for (let column = Math.max(0, Math.floor(shadowX - far)); column <= Math.min(S - 1, Math.ceil(shadowX + far)); column++) {
          if ((column + 0.5 - shadowX) ** 2 + (row + 0.5 - shadowY) ** 2 <= far * far) out.shadow[row * S + column] = 1
        }
      }
    }
  }

  return {
    get kind() { return shape === KINDS.moth ? 'moth' : 'butterfly' },

    draw({ size, heading = 0, pitch = 0, bank = 0, phase = 0, power = 1, height = 0.5, turn = 0 }) {
      const side = (Math.ceil(size * 1.74) | 1) + 6
      if (out.side !== side) {
        out = carrierBuffer(side)
        fineTone = new Float32Array(side * side * 4)
        fineDepth = new Float32Array(side * side * 4)
        blur = new Float32Array(side * side)
      }
      fineDepth.fill(-Infinity)
      out.shadow.fill(0)
      const unit = size / 2 // one half span, in dots
      const middle = side / 2
      const RAD = Math.PI / 180

      // The body's own directions, in the world: forward, to its right, and out of its back.
      const ch = Math.cos(heading), sh = Math.sin(heading), cp = Math.cos(pitch), sp = Math.sin(pitch)
      const cb = Math.cos(bank), sb = Math.sin(bank)
      const F = [sh * cp, ch * cp, sp]
      const up1 = [-sh * sp, -ch * sp, cp]
      const R = [ch * cb - up1[0] * sb, -sh * cb - up1[1] * sb, -up1[2] * sb]
      const U = [ch * sb + up1[0] * cb, -sh * sb + up1[1] * cb, up1[2] * cb]
      // A point given in the body's directions, placed on the screen and on the ground.
      const high = height * 2 // in half spans
      out.shadowX = high * CAST[0] * unit
      out.shadowY = (high * SIN - high * CAST[1] * COS) * unit
      const place = (index, l, f, z) => {
        const x = l * R[0] + f * F[0] + z * U[0], y = l * R[1] + f * F[1] + z * U[1], w = l * R[2] + f * F[2] + z * U[2]
        px[index] = (middle + x * unit) * 2
        py[index] = (middle - (y * COS + w * SIN) * unit) * 2
        pz[index] = w * COS - y * SIN
        gx[index] = middle + (x + w * CAST[0]) * unit
        gy[index] = middle - (y + w * CAST[1]) * COS * unit
        return [x, y, w]
      }

      // The wing beat. A beat is quicker on the way down than on the way back up.
      const mean = (shape.rest + (((shape.up - shape.down) / 2) - shape.rest) * power) * RAD
      const swing = (shape.up + shape.down) / 2 * (0.07 + 0.93 * power) * RAD
      const angle = (span, chord) => {
        const late = phase - shape.lagSpan * span ** 1.3 - shape.lagChord * chord
        return mean + swing * Math.cos(late + 0.4 * (1 - Math.cos(late)))
      }
      const row = Math.sin(phase - 0.5) * shape.sweep * RAD * (0.25 + 0.75 * power)
      const swing2 = clamp(turn * 0.22, -0.3, 0.3)

      for (const wing of [0, 1]) {
        const side2 = wing ? -1 : 1, base = wing * count
        for (let j = 0; j < NV; j++) {
          const v = j / (NV - 1) * 2, chord = j / (NV - 1)
          let l = 0, z = 0
          for (let i = 0; i < NU; i++) {
            const u = i / (NU - 1)
            if (i > 0) {
              const step = 1 / (NU - 1), mid = u - step / 2
              if (mid <= shape.root) l += step
              else {
                const a = angle((mid - shape.root) / (1 - shape.root), chord)
                l += step * Math.cos(a)
                z += step * Math.sin(a)
              }
            }
            let f = shape.pivot - v + row * Math.max(0, u - shape.root)
            let across = side2 * l, lift = z
            if (shape.tail) {
              // The tails stream out behind: a slow wave runs down them, and they swing wide in a turn.
              const q = clamp((shape.pivot - v + shape.tail) / -0.8)
              if (q > 0) {
                across += q * q * (0.11 * Math.sin(phase * 0.5 - 2.4 * q) - swing2 * 1.6)
                lift += q * q * (0.12 * Math.sin(phase - 1.2 - 2.6 * q) - 0.1)
                f -= q * q * 0.04 * Math.sin(phase - 2 * q)
              }
            }
            const index = base + j * NU + i
            const world = place(index, across, f, lift)
            wx[j * NU + i] = world[0]; wy[j * NU + i] = world[1]; wz[j * NU + i] = world[2]
          }
        }
        // How each point is lit: by which way the wing faces there. The underside is duller.
        for (let j = 0; j < NV; j++) {
          for (let i = 0; i < NU; i++) {
            const a = j * NU + Math.max(0, i - 1), b = j * NU + Math.min(NU - 1, i + 1)
            const c = Math.max(0, j - 1) * NU + i, d = Math.min(NV - 1, j + 1) * NU + i
            const ux = wx[b] - wx[a], uy = wy[b] - wy[a], uz = wz[b] - wz[a]
            const vx = wx[d] - wx[c], vy = wy[d] - wy[c], vz = wz[d] - wz[c]
            let nx = -side2 * (uy * vz - uz * vy), ny = -side2 * (uz * vx - ux * vz), nz = -side2 * (ux * vy - uy * vx)
            const length = Math.hypot(nx, ny, nz) || 1
            nx /= length; ny /= length; nz /= length
            const toward = nz * COS - ny * SIN
            const under = toward < 0
            if (under) { nx = -nx; ny = -ny; nz = -nz }
            lit[base + j * NU + i] = (0.56 + 0.62 * Math.max(0, nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2])) * (under ? 0.68 : 1)
          }
        }
        const texture = textures[wing]
        for (let j = 0; j < NV - 1; j++) {
          for (let i = 0; i < NU - 1; i++) {
            const a = base + j * NU + i, b = a + 1, c = a + NU, d = c + 1
            triangle(a, b, c, texture, base, false)
            triangle(b, d, c, texture, base, false)
            triangle(a, b, c, texture, base, true)
            triangle(b, d, c, texture, base, true)
          }
        }
      }

      if (shape.body) {
        // Head, thorax and a tapering abdomen that swings a little against the wings.
        const stamp = (l, f, z, radius, shade) => {
          const x = l * R[0] + f * F[0] + z * U[0], y = l * R[1] + f * F[1] + z * U[1], w = l * R[2] + f * F[2] + z * U[2]
          ball((middle + x * unit) * 2, (middle - (y * COS + w * SIN) * unit) * 2, w * COS - y * SIN + 0.05, radius * unit * 2,
            middle + (x + w * CAST[0]) * unit, middle - (y + w * CAST[1]) * COS * unit, shade ? radius * unit : 0)
        }
        for (let k = 0; k <= 26; k++) {
          const t = k / 26, f = 0.52 - t * 1.22
          const thick = t < 0.1 ? 0.04 + t * 0.2 : t < 0.38 ? 0.062 : 0.062 - (t - 0.38) * 0.07
          const droop = t > 0.4 ? -((t - 0.4) ** 2) * (0.5 + 0.35 * Math.sin(phase + 1)) * (0.4 + 0.6 * power) : 0
          stamp(0, f, 0.02 + droop, thick, true)
        }
        for (const feeler of [1, -1]) {
          for (let k = 1; k <= 14; k++) {
            const t = k / 14
            stamp(feeler * (0.03 + 0.2 * t * t), 0.52 + 0.4 * t, 0.03 + 0.06 * t - 0.05 * t * t * Math.sin(phase - 0.8), 0.013, false)
          }
        }
      }

      // Averaged down to the size of a dot: softer edges make a steadier picture in motion.
      const W = side * 2
      for (let y = 0; y < side; y++) {
        for (let x = 0; x < side; x++) {
          let sum = 0, filled = 0
          for (let k = 0; k < 4; k++) {
            const at = (y * 2 + (k >> 1)) * W + x * 2 + (k & 1)
            if (fineDepth[at] === -Infinity) continue
            sum += fineTone[at]
            filled++
          }
          out.tone[y * side + x] = filled ? sum / filled : 0
          out.cover[y * side + x] = filled / 4
        }
      }
      // The shadow is blurred: the higher the carrier, the softer.
      const passes = 2 + Math.round(clamp(height) * 2)
      for (let pass = 0; pass < passes; pass++) {
        for (let y = 0; y < side; y++) {
          for (let x = 0; x < side; x++) {
            const at = y * side + x
            blur[at] = (out.shadow[at] * 2 + (x ? out.shadow[at - 1] : 0) + (x < side - 1 ? out.shadow[at + 1] : 0)) / 4
          }
        }
        for (let y = 0; y < side; y++) {
          for (let x = 0; x < side; x++) {
            const at = y * side + x
            out.shadow[at] = (blur[at] * 2 + (y ? blur[at - side] : 0) + (y < side - 1 ? blur[at + side] : 0)) / 4
          }
        }
      }
      return out
    },
  }
}

// The routes from the bottom left corner to the logo, as points across the window (0 to 1).
// The first point is where the carrier comes in; the logo is added as the last.
const ROUTES = {
  loop: [[-0.08, 1.1], [0.2, 0.8], [0.52, 0.74], [0.78, 0.54], [0.78, 0.26], [0.58, 0.16], [0.42, 0.36], [0.48, 0.62], [0.3, 0.7], [0.14, 0.44]],
  arc: [[-0.08, 1.1], [0.3, 0.84], [0.66, 0.7], [0.86, 0.42], [0.7, 0.16], [0.4, 0.1]],
  wave: [[-0.08, 1.1], [0.18, 0.62], [0.38, 0.8], [0.58, 0.42], [0.76, 0.6], [0.7, 0.24], [0.38, 0.14]],
}

/**
 * The route: `at(progress)` gives where along it the carrier is, and which way the route
 * points there, for progress 0 to 1. `width`, `height` and `logo` are in dots.
 */
export function flightPath(kind, width, height, logo) {
  const points = (ROUTES[kind] || ROUTES.loop).map(([x, y]) => [x * width, y * height])
  points.push([logo.x, logo.y])
  // A smooth curve through the points (Catmull-Rom), walked at an even pace.
  const curve = (t) => {
    const segment = Math.min(points.length - 2, Math.floor(t * (points.length - 1)))
    const local = t * (points.length - 1) - segment
    const p0 = points[Math.max(0, segment - 1)], p1 = points[segment], p2 = points[segment + 1]
    const p3 = points[Math.min(points.length - 1, segment + 2)]
    return [0, 1].map((axis) => 0.5 * ((2 * p1[axis]) + (-p0[axis] + p2[axis]) * local
      + (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * local * local
      + (-p0[axis] + 3 * p1[axis] - 3 * p2[axis] + p3[axis]) * local ** 3))
  }
  const steps = 240, lengths = [0]
  let before = curve(0)
  for (let i = 1; i <= steps; i++) {
    const now = curve(i / steps)
    lengths.push(lengths[i - 1] + Math.hypot(now[0] - before[0], now[1] - before[1]))
    before = now
  }
  const total = lengths[steps]
  const along = (progress) => {
    const want = Math.min(1, Math.max(0, progress)) * total
    let low = 0, high = steps
    while (high - low > 1) { const mid = (low + high) >> 1; if (lengths[mid] < want) low = mid; else high = mid }
    const span = lengths[high] - lengths[low] || 1
    return curve((low + (want - lengths[low]) / span) / steps)
  }
  return {
    length: total,
    at(progress) {
      const here = along(progress), ahead = along(progress + 0.012), behind = along(progress - 0.012)
      return { x: here[0], y: here[1], heading: Math.atan2(ahead[0] - behind[0], -(ahead[1] - behind[1])) }
    },
  }
}

const RATE = 120 // how many moments of a flight are worked out for each second of it

/**
 * The flight along a route, worked out ahead: `at(time)` gives, for a time in seconds,
 *   x, y        where the carrier is, in dots
 *   spotX, spotY  where the light that follows it points: a little behind, as a hand-turned lamp is
 *   heading, pitch, bank, phase, power, height, turn   for createWings().draw
 *
 *   duration   seconds from the corner to the logo
 *   beat       wing beats a second
 *   glide      0 to 1: how much of the time is spent gliding between runs of beats
 *   flutter    0 to 1 and beyond: how far it wanders off the route
 *   span       wing span in dots
 *   rate       how quickly this kind beats its wings, against the butterfly
 */
export function flightPlan(path, { duration, beat = 2.6, glide = 0.35, flutter = 1, span = 60, rate = 1 }) {
  const count = Math.max(8, Math.ceil(duration * RATE) + 1), step = 1 / RATE
  const make = () => new Float32Array(count)
  const x = make(), y = make(), spotX = make(), spotY = make(), heading = make(), pitch = make(), bank = make()
  const phase = make(), power = make(), height = make(), turn = make(), progress = make()

  // Runs of wing beats with glides between them. It beats all the way in at the end, to land.
  const cycle = 1.75
  const beating = (time) => {
    if (time > duration - 1.05 || glide <= 0.01) return 1
    const within = (time + cycle * 0.04) % cycle / cycle
    const share = 1 - clamp(glide, 0, 0.75)
    return smooth((share - within) / 0.1 + 0.5) * smooth(within / 0.06) + smooth((within - 0.97) / 0.03)
  }
  let turned = 0, travelled = 0, level = 0.5, raised = 0
  const pace = make()
  for (let i = 0; i < count; i++) {
    const time = i * step
    // Power follows the plan a little late, as muscle does.
    raised += (beating(time) - raised) * Math.min(1, step / 0.16)
    power[i] = clamp(raised)
    const landing = smooth((time - (duration - 0.9)) / 0.9)
    turned += Math.PI * 2 * beat * rate * (0.5 + 0.5 * power[i] + 0.3 * landing) * step
    phase[i] = turned
    // Each downstroke pushes it forward; a glide loses speed slowly.
    const push = 0.5 + 0.5 * Math.sin(turned + 0.5)
    pace[i] = (0.55 + 0.45 * smooth(time / 0.5)) * (1 - 0.72 * landing) * (0.74 + 0.26 * power[i]) * (1 + 0.2 * power[i] * (push - 0.5))
    travelled += pace[i]
    progress[i] = travelled
    // It climbs while it beats and sinks in a glide, and each beat lifts it a little.
    // At the end it comes down to the logo.
    level += (0.42 + 0.3 * power[i] - level) * Math.min(1, step / 0.55)
    height[i] = Math.max(0, (level + 0.035 * power[i] * Math.sin(turned - 1.9)) * (1 - landing))
  }
  for (let i = 0; i < count; i++) progress[i] = (progress[i] - progress[0]) / (travelled - progress[0] || 1)

  // Where it is: along the route, wandering a little to either side, lifted by each beat.
  const wander = span * 0.085 * flutter
  for (let i = 0; i < count; i++) {
    const time = i * step, on = path.at(progress[i])
    const taper = Math.sin(Math.PI * clamp(progress[i])) ** 0.7
    const aside = (Math.sin(time * 1.7 + 1.3) + 0.55 * Math.sin(time * 3.3 + 0.4)) * wander * taper
    x[i] = on.x + Math.cos(on.heading) * aside
    y[i] = on.y + Math.sin(on.heading) * aside - (height[i] - 0.5) * span * SIN * 0.35 * taper
  }
  // Which way it points, how hard it is turning, and from those how it banks and pitches.
  let before = 0
  for (let i = 0; i < count; i++) {
    const a = Math.max(0, i - 3), b = Math.min(count - 1, i + 3)
    // The ground is seen at a slant, so a step up the screen is a longer step over the ground.
    let now = Math.atan2(x[b] - x[a], -(y[b] - y[a]) / COS)
    if (i) { while (now - before > Math.PI) now -= Math.PI * 2; while (now - before < -Math.PI) now += Math.PI * 2 }
    heading[i] = before = now
  }
  let leaning = 0, facing = heading[0], turning = 0, lampX = x[0], lampY = y[0]
  for (let i = 0; i < count; i++) {
    const was = facing
    facing += (heading[i] - facing) * Math.min(1, step / 0.07)
    turning += ((i ? (facing - was) / step : 0) - turning) * Math.min(1, step / 0.12)
    turn[i] = turning
    leaning += (clamp(turning * 0.32, -0.62, 0.62) - leaning) * Math.min(1, step / 0.2)
    bank[i] = leaning + 0.05 * Math.sin(i * step * 2.3)
    const climb = i ? (height[i] - height[i - 1]) / step : 0
    pitch[i] = 0.1 + clamp(climb * 0.5, -0.3, 0.4) + 0.09 * power[i] * Math.sin(phase[i] + 0.7)
    heading[i] = facing
    // The lamp is turned by hand: it follows smoothly and a touch late.
    lampX += (x[i] - lampX) * Math.min(1, step / 0.07)
    lampY += (y[i] + height[i] * span * SIN * 0.3 - lampY) * Math.min(1, step / 0.07)
    spotX[i] = lampX
    spotY[i] = lampY
  }

  const all = { x, y, spotX, spotY, heading, pitch, bank, phase, power, height, turn }
  return {
    duration,
    at(time) {
      const place = clamp(time / step, 0, count - 1), low = Math.floor(place), high = Math.min(count - 1, low + 1), share = place - low
      const now = {}
      for (const key in all) now[key] = all[key][low] + (all[key][high] - all[key][low]) * share
      return now
    },
  }
}

export const carrierRate = (kind) => (KINDS[kind] || KINDS.butterfly).rate
