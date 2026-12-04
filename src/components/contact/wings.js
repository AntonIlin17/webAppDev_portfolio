// The carrier: a butterfly drawn here, or the luna moth from the collection, seen from above.
// One wing is kept as a picture; each frame it is drawn twice, mirrored about the body and
// squeezed toward it, which reads as wings beating.

const HALF = 220 // the wing picture: this wide, twice as tall, body along its left edge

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
    panel.addColorStop(0, '#8a8a8a')
    panel.addColorStop(0.35, '#f2f2f2')
    panel.addColorStop(0.8, '#c4c4c4')
    panel.addColorStop(1, '#6a6a6a')
    c.fillStyle = panel
    c.fillRect(0, 0, u, u * 2)
    // Veins, fanned out from where the wing joins the body.
    c.strokeStyle = '#1c1c1c'
    c.lineWidth = u * 0.022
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
  for (const [x, y] of spots) { c.beginPath(); c.arc(u * x, u * y, u * 0.028, 0, Math.PI * 2); c.fill() }
  return canvas
}

// The right half of the luna moth, with its black ground made see-through.
function paintMoth(image) {
  const canvas = document.createElement('canvas')
  canvas.width = HALF
  canvas.height = HALF * 2
  const c = canvas.getContext('2d', { willReadFrequently: true })
  // The moth sits a little left of centre in its picture; its body axis is at 49%.
  const size = image.naturalWidth, axis = size * 0.49
  c.drawImage(image, axis, size * 0.02, size * 0.5, size, 0, 0, HALF, HALF * 2)
  const pixels = c.getImageData(0, 0, HALF, HALF * 2)
  for (let i = 0; i < pixels.data.length; i += 4) {
    const tone = pixels.data[i] * 0.3 + pixels.data[i + 1] * 0.59 + pixels.data[i + 2] * 0.11
    const lifted = Math.min(255, tone * 1.9)
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = lifted
    pixels.data[i + 3] = tone > 26 ? 255 : 0
  }
  c.putImageData(pixels, 0, 0)
  return canvas
}

/**
 * Makes a carrier. `draw(size, heading, beat)` returns canvas pixels, `side` x `side`, with the
 * carrier `size` dots across, pointing along `heading` (radians, 0 is up the screen), its wings
 * `beat` open: 1 is flat, 0 is folded.
 */
export function createWings(kind) {
  const scratch = document.createElement('canvas')
  const context = scratch.getContext('2d', { willReadFrequently: true })
  let wing = kind === 'moth' ? null : paintButterfly()
  let body = kind !== 'moth'
  if (kind === 'moth') {
    const image = new Image()
    image.onload = () => { wing = paintMoth(image) }
    // Until the moth arrives, or if it never does, the butterfly flies instead.
    image.onerror = () => { wing = paintButterfly(); body = true }
    image.src = '/build-art/moth.webp'
    wing = paintButterfly()
    image.decode?.().catch(() => {})
  }
  return {
    draw(size, heading, beat) {
      const side = Math.ceil(size * 1.5) | 1
      if (scratch.width !== side) scratch.width = scratch.height = side
      context.setTransform(1, 0, 0, 1, 0, 0)
      context.clearRect(0, 0, side, side)
      context.translate(side / 2, side / 2)
      context.rotate(heading)
      const half = size / 2, squeeze = 0.3 + 0.7 * Math.sqrt(Math.min(1, Math.abs(beat)))
      for (const mirror of [1, -1]) {
        context.save()
        context.scale(mirror * squeeze, 1)
        context.drawImage(wing, 0, -half * 0.86, half, half * 2)
        context.restore()
      }
      if (body) {
        context.fillStyle = '#2a2a2a'
        context.beginPath()
        context.ellipse(0, half * 0.08, Math.max(0.9, half * 0.055), half * 0.62, 0, 0, Math.PI * 2)
        context.fill()
        context.strokeStyle = '#2a2a2a'
        context.lineWidth = Math.max(0.7, half * 0.02)
        for (const mirror of [1, -1]) {
          context.beginPath()
          context.moveTo(0, -half * 0.5)
          context.quadraticCurveTo(mirror * half * 0.1, -half * 0.8, mirror * half * 0.26, -half * 0.92)
          context.stroke()
        }
      }
      return { side, data: context.getImageData(0, 0, side, side).data }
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
 * The flight path: `at(progress)` gives where the carrier is, and which way it is heading,
 * for progress 0 to 1. `width`, `height` and `logo` are in dots.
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
    at(progress) {
      const here = along(progress), ahead = along(progress + 0.012), behind = along(progress - 0.012)
      return { x: here[0], y: here[1], heading: Math.atan2(ahead[0] - behind[0], -(ahead[1] - behind[1])) }
    },
  }
}
