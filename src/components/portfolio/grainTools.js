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
