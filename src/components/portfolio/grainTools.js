// Small things the simulation of loose grains (grains.js) and each of its effects share.

export const FALL = 900 // gravity, in pixels a second per second

// What a grain is doing.
export const LOOSE = 0 // moving freely
export const LANDED = 1 // at rest in a heap
export const RETURN = 2 // on its way home
export const GONE = 3 // out of sight, waiting to come back

// A colour as grains carry it: one 32-bit pixel, in the byte order canvases use.
export const tone = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0
export const PALE = tone(253, 252, 252) // the white of the headings
export const HOT = tone(255, 210, 122)
export const WARM = tone(255, 138, 60)

export const clamp = (value, low, high) => Math.min(high, Math.max(low, value))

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
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi
  const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy)
  const a = LATTICE[(yi & 63) * 64 + (xi & 63)], b = LATTICE[(yi & 63) * 64 + ((xi + 1) & 63)]
  const c = LATTICE[((yi + 1) & 63) * 64 + (xi & 63)], d = LATTICE[((yi + 1) & 63) * 64 + ((xi + 1) & 63)]
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

// Colour. A dot is always whole and square; what changes is its tone, a step at a time.

/** Colour `a` moved toward colour `b` by `t`, 0 to 1. */
export function mix(a, b, t) {
  t = clamp(t, 0, 1)
  const r = (a & 255) + ((b & 255) - (a & 255)) * t
  const g = ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t
  const blue = ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t
  return ((255 << 24) | (Math.round(blue) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0
}

const DARK = tone(22, 16, 17)

/** A colour in shadow (`k` below 1) or caught by the light (above 1, up to 2). */
export const shade = (color, k) => (k <= 1 ? mix(DARK, color, k) : mix(color, PALE, (k - 1) * 0.9))

/**
 * A scale of colours, as a function of 0 to 1. Worked out once, in `steps` flat tones, so
 * that a dot moving along it changes a step at a time and never fades.
 */
export function ramp(stops, steps = 24) {
  const table = new Uint32Array(steps)
  for (let n = 0; n < steps; n++) {
    const at = n / (steps - 1) * (stops.length - 1), k = Math.min(stops.length - 2, Math.floor(at))
    table[n] = mix(stops[k], stops[k + 1], at - k)
  }
  return (t) => table[Math.round(clamp(t, 0, 1) * (steps - 1))]
}

// Fire by how much it has cooled: white hot, yellow, orange, red, a dull glow, char.
export const FIRE = ramp([tone(255, 250, 236), tone(255, 226, 150), tone(255, 176, 76), tone(250, 118, 44), tone(214, 58, 36), tone(140, 30, 30), tone(74, 24, 26), tone(44, 30, 30)])
// A spark of electricity as it dies: white, blue-white, violet, a dim trace.
export const SPARK = ramp([tone(255, 255, 255), tone(226, 236, 255), tone(176, 190, 255), tone(140, 124, 240), tone(96, 70, 170), tone(52, 38, 84)])
// Ice: white where it glints, blue in its shadow.
export const ICE = ramp([tone(255, 255, 255), tone(214, 238, 252), tone(160, 208, 240), tone(104, 150, 200), tone(60, 84, 124)])
// Smoke and ash.
export const ASH = ramp([tone(120, 112, 110), tone(84, 78, 78), tone(56, 50, 52), tone(38, 32, 34)])

// The ordered pattern the pictures are dithered with: a threshold, 0 to 1, for each dot.
const BAYER = (() => {
  const out = new Float32Array(64)
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    let n = 0
    for (let bit = 0; bit < 3; bit++) { const X = (x >> bit) & 1, Y = (y >> bit) & 1; n |= ((X ^ Y) * 2 + Y) << (4 - bit * 2) }
    out[y * 8 + x] = (n + 0.5) / 64
  }
  return out
})()
/** True where a tone of `amount`, 0 to 1, has a dot at `x`, `y`: soft light is made of this. */
export const sieve = (x, y, amount) => amount > BAYER[(y & 7) * 8 + (x & 7)]
