// The dots around the adventure photos, set in the browser.
//
// Each scene's dither asset says what colour a dot has at every place and how much of the ground
// the dots cover there (tools/adventures/build_scenes.py). Setting the dots here, rather than
// shipping them already set, lets a dot be a few screen pixels across on any screen while the
// page's layout stays on its own, coarser grid of cells. Every scene's dots fall on one grid,
// counted across from the page's centre line and down from the top of the first photo.
//
// Two things are decided here, dot by dot, that the assets cannot say finely enough: how a photo's
// edge wears away into its field, and which of two photos in one row a place between them goes to.
import { sheet } from './adventureData.js'

// The 8 x 8 ordered matrix, the one the site's dither engine uses (ditherEngine.js, B8).
export const B8 = (() => {
  const m = new Float32Array(64)
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      let n = 0
      for (let b = 0; b < 3; b++) {
        const X = (x >> b) & 1
        const Y = (y >> b) & 1
        n |= ((X ^ Y) * 2 + Y) << (4 - b * 2)
      }
      m[y * 8 + x] = (n + 0.5) / 64
    }
  }
  return m
})()

const GROUND = [0x26, 0x21, 0x21] // --bg, if the stylesheet's own value cannot be read

/** A dot's side in screen pixels: about a css pixel and a half, and never under two screen pixels. */
export function dotSize(dpr) {
  return Math.max(2, Math.floor(1.5 * dpr + 0.25))
}

// A smooth wandering value between 0 and 1: the same at the same place for the same seed, with
// no step anywhere. Places a whole number apart are unrelated.
function hash(x, y, seed) {
  let h = Math.imul(x, 0x165667b1) ^ Math.imul(y, 0x27d4eb2f) ^ Math.imul(seed + 1, 0x4f1bbcdd)
  h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d)
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}
export function wander(x, y, seed = 0) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const sx = fx * fx * (3 - 2 * fx)
  const sy = fy * fy * (3 - 2 * fy)
  const a = hash(ix, iy, seed)
  const b = hash(ix + 1, iy, seed)
  const c = hash(ix, iy + 1, seed)
  const d = hash(ix + 1, iy + 1, seed)
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy
}

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))
// how far a place is from a box: 0 on it
function away(x, y, box) {
  const dx = x < box.x ? box.x - x : x > box.x + box.width ? x - box.x - box.width : 0
  const dy = y < box.y ? box.y - y : y > box.y + box.height ? y - box.y - box.height : 0
  return dx && dy ? Math.sqrt(dx * dx + dy * dy) : dx + dy
}

/**
 * How much of a place belongs to the first of two photos in one row: all of it wherever the
 * first photo is the nearer by as much as the two stand apart, none where the second is, and
 * between those a line that wanders. `pair` holds the photos' boxes (`first`, `second`), how far
 * apart they stand (`gap`) and the row's `seed`; `x`, `y` is the place, on the same grid, and
 * `grain` the wander's size on it.
 */
export function shareOfFirst(x, y, pair, grain) {
  const nearer = (away(x, y, pair.second) - away(x, y, pair.first)) / pair.gap
  if (nearer >= 1) return 1
  if (nearer <= -1) return 0
  const drift = (wander(x / grain, y / grain, pair.seed) + 0.5 * wander((2 * x) / grain + 7.3, (2 * y) / grain + 1.9, pair.seed)) / 0.75 - 1
  return smooth(0.5 + (nearer + 0.7 * drift * (1 - nearer * nearer)) / 1.6)
}

// How far apart two boxes stand: 1 at least, so it can be divided by.
const apart = (a, b) => Math.max(1, Math.hypot(
  Math.max(b.x - a.x - a.width, a.x - b.x - b.width, 0), Math.max(b.y - a.y - a.height, a.y - b.y - b.height, 0)))

/**
 * Where a scene's canvas goes, and where its art and its photo fall on it.
 * `art` is the scene's exterior: its own box and its photo's (`cells`), in cells across from the
 * page's centre line and down from the top of the first photo. `cell` and `dot` are the css
 * sizes of a cell and a dot, `centre` the centre line's distance from the trail's left edge and
 * `width` the trail's width, in css pixels.
 * Lengths named `left`, `top`, `width`, `height` are css pixels from the scene's own box;
 * `field` and `photo` are in dots from the canvas's corner; `i0`, `j0` is that corner on the
 * page's grid of dots, and `pair` holds the row's two photos on that grid, if the scene shares
 * its row.
 */
export function place(art, { cell, dot, centre, width }) {
  const k = cell / dot // dots to a cell
  const artLeft = art.x * k
  const artTop = art.y * k
  // no wider than the trail: what would hang off the screen is not drawn
  const i0 = Math.floor(Math.max(artLeft, -centre / dot))
  const i1 = Math.ceil(Math.min(artLeft + art.width * k, (width - centre) / dot))
  const j0 = Math.floor(artTop)
  const j1 = Math.ceil(artTop + art.height * k)
  const onPage = (box) => ({ x: box.x * k, y: box.y * k, width: box.width * k, height: box.height * k })
  const mine = onPage(art.cells)
  const other = art.beside && onPage(art.beside)
  return {
    i0,
    j0,
    k,
    cols: Math.max(0, i1 - i0),
    rows: Math.max(0, j1 - j0),
    left: i0 * dot - art.cells.x * cell,
    top: j0 * dot - art.cells.y * cell,
    width: Math.max(0, i1 - i0) * dot,
    height: Math.max(0, j1 - j0) * dot,
    field: { x: artLeft - i0, y: artTop - j0, width: art.width * k, height: art.height * k },
    photo: { x: mine.x - i0, y: mine.y - j0, width: mine.width, height: mine.height },
    pair: other
      ? { first: art.beside.second ? other : mine, second: art.beside.second ? mine : other, gap: apart(mine, other), own: art.beside.second ? 1 : 0, seed: art.beside.seed }
      : null,
    band: art.edge.band * k,
    corner: art.edge.corner * k,
  }
}

/**
 * Sets a scene's dots. `ink` and `cover` are RGBA pixels, one per dot, read from the scene's
 * asset; `out` is filled with the canvas's RGBA pixels. A place gets a dot when its cover is over
 * the matrix's threshold there. Alternate scenes count the thresholds from opposite ends, so
 * where two fields share a gap they take different places and interleave.
 *
 * The canvas lies over the photo. Clear, it shows the photo; along the photo's edge and round
 * its corners more and more places are filled in instead, with a dot of the field or with bare
 * ground, so the photo breaks up into the field rather than ending at a line. The edge is worn
 * unevenly, like an old print's: hardly at all along one stretch, deep into the picture along
 * the next (`seed` picks where; never deeper than WEAR bands).
 *
 * A scene that shares its row (`spot.pair`) leaves the other photo alone, and takes its share of
 * the places between the two. The same test, made by both scenes, gives each place to one of them.
 */
export const WEAR = 2 // tools/adventures/build_scenes.py keeps the field this many bands deep under a photo
export function setDots(out, ink, cover, spot, { flip = false, ground = GROUND, floor = sheet.floor, seed = 0 } = {}) {
  const { i0, j0, cols, rows, photo, band, corner, pair, k = 1 } = spot
  const x0 = photo.x
  const y0 = photo.y
  const x1 = photo.x + photo.width
  const y1 = photo.y + photo.height
  const span = 255 - floor
  const wave = 3.2 * band // how long a stretch of edge is worn alike, in dots
  const grain = 24 * k
  for (let j = 0; j < rows; j++) {
    const gj = j0 + j
    const inRows = j + 1 > y0 && j < y1
    for (let i = 0; i < cols; i++) {
      const gi = i0 + i
      const p = (j * cols + i) * 4
      const t = B8[((gj & 7) << 3) | (gi & 7)]
      let on = (cover[p] - floor) / span > (flip ? 1 - t : t)
      if (inRows && i + 1 > x0 && i < x1) {
        // this place lies on the photo: how far in from its rounded outline, in dots
        const dx = Math.min(i + 0.5 - x0, x1 - i - 0.5)
        const dy = Math.min(j + 0.5 - y0, y1 - j - 0.5)
        const inside = dx < corner && dy < corner ? corner - Math.hypot(corner - dx, corner - dy) : Math.min(dx, dy)
        if (inside >= WEAR * band) continue // the photo shows
        if (inside > 0) {
          const worn = wander(gi / wave, gj / wave, seed) + 0.5 * wander((2 * gi) / wave + 3.7, (2 * gj) / wave + 9.1, seed)
          const s = Math.min(inside / (band * (0.35 + 1.1 * worn)), 1)
          if (s * s * (3 - 2 * s) > B8[(((gj + 3) & 7) << 3) | ((gi + 5) & 7)]) continue // the photo shows
        }
        if (!on) {
          out[p] = ground[0]
          out[p + 1] = ground[1]
          out[p + 2] = ground[2]
          out[p + 3] = 255
          continue
        }
      } else {
        if (!on) continue
        if (pair) {
          const share = shareOfFirst(gi + 0.5, gj + 0.5, pair, grain)
          const theirs = share > B8[(((gj + 6) & 7) << 3) | ((gi + 1) & 7)] ? 0 : 1
          if (theirs !== pair.own) continue
        }
      }
      out[p] = ink[p]
      out[p + 1] = ink[p + 1]
      out[p + 2] = ink[p + 2]
      out[p + 3] = 255
    }
  }
  return out
}

// The page's ground colour as the stylesheet has it, whatever notation it is written in.
function groundColour(element, scratch) {
  const value = getComputedStyle(element).getPropertyValue('--bg').trim()
  if (!value) return GROUND
  scratch.canvas.width = scratch.canvas.height = 1
  scratch.fillStyle = `rgb(${GROUND})`
  scratch.fillRect(0, 0, 1, 1)
  scratch.fillStyle = value
  scratch.fillRect(0, 0, 1, 1)
  return [...scratch.getImageData(0, 0, 1, 1).data.slice(0, 3)]
}

/**
 * Draws the land of every scene in a trail, each as it comes near the screen, and redraws when
 * the layout or the screen's density changes. `scenes` are the trail's scenes in order; each
 * scene's box holds one canvas. Returns a function that stops it all.
 * The land is decoration: wherever it cannot be drawn, the photos are left as they are.
 */
export function drawLands(trail, scenes, { Observer = globalThis.IntersectionObserver } = {}) {
  const stops = trail ? [...trail.querySelectorAll('.build-scene')] : []
  if (!Observer || !stops.length || stops.length !== scenes.length) return () => {}
  const scratch = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!scratch) return () => {}

  const narrow = window.matchMedia('(max-width: 760px)')
  const canvases = stops.map((stop) => stop.querySelector('canvas'))
  const live = new Map() // scene index -> what is loaded for it
  let layout = null
  let ground = GROUND
  let frame = 0
  let density = null

  const measure = () => {
    const which = narrow.matches ? 'exteriorSmall' : 'exterior'
    const box = stops[0].getBoundingClientRect()
    const outer = trail.getBoundingClientRect()
    const dpr = window.devicePixelRatio || 1
    const first = scenes[0][which].cells
    const cell = box.width / first.width
    return {
      which,
      cell,
      dot: dotSize(dpr) / dpr,
      centre: box.left - first.x * cell - outer.left,
      width: outer.width,
    }
  }

  const paint = (index) => {
    const entry = live.get(index)
    const art = scenes[index][layout.which]
    const canvas = canvases[index]
    const context = canvas?.getContext('2d')
    if (!entry?.image || entry.src !== art.src || !context || !(layout.cell > 0)) return
    const spot = place(art, layout)
    const { cols, rows, field } = spot
    if (!cols || !rows) return
    // the asset's two pictures, brought onto the dot grid one above the other
    scratch.canvas.width = cols
    scratch.canvas.height = rows * 2
    scratch.fillStyle = '#000'
    scratch.fillRect(0, 0, cols, rows * 2)
    scratch.imageSmoothingEnabled = true
    const inkRows = art.height * sheet.ink
    scratch.drawImage(entry.image, 0, 0, art.width * sheet.ink, inkRows, field.x, field.y, field.width, field.height)
    scratch.drawImage(entry.image, 0, inkRows + sheet.gutter, art.width * sheet.cover, art.height * sheet.cover,
      field.x, rows + field.y, field.width, field.height)
    const ink = scratch.getImageData(0, 0, cols, rows).data
    const cover = scratch.getImageData(0, rows, cols, rows).data
    canvas.width = cols
    canvas.height = rows
    Object.assign(canvas.style, { left: `${spot.left}px`, top: `${spot.top}px`, width: `${spot.width}px`, height: `${spot.height}px` })
    const pixels = context.createImageData(cols, rows)
    setDots(pixels.data, ink, cover, spot, { flip: art.flip, ground, seed: scenes[index].number })
    context.putImageData(pixels, 0, 0)
  }

  const load = (index) => {
    const src = scenes[index][layout.which].src
    const entry = { src, image: null }
    live.set(index, entry)
    const image = new Image()
    image.decoding = 'async'
    image.src = src
    image.decode().then(() => {
      if (live.get(index) !== entry) return
      entry.image = image
      paint(index)
    }, () => {}) // no land for this scene: its photo stands as it is
  }

  const clear = (index) => {
    live.delete(index)
    const canvas = canvases[index]
    if (canvas) canvas.width = canvas.height = 0 // gives the pixels back
  }

  const relay = () => {
    layout = measure()
    ground = groundColour(trail, scratch)
    for (const [index, entry] of live) {
      if (entry.src !== scenes[index][layout.which].src) load(index)
      else paint(index)
    }
    // a window dragged to a screen of another density changes size without being resized
    density?.removeEventListener('change', schedule)
    density = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
    density.addEventListener('change', schedule)
  }
  function schedule() {
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(relay)
  }

  relay()
  // a scene is drawn from a screen and a half away, and let go once it is further off than that
  const watcher = new Observer((entries) => {
    for (const entry of entries) {
      const index = stops.indexOf(entry.target)
      if (entry.isIntersecting && !live.has(index)) load(index)
      else if (!entry.isIntersecting) clear(index)
    }
  }, { rootMargin: '150% 0px' })
  stops.forEach((stop) => watcher.observe(stop))
  const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(schedule)
  sizes?.observe(trail)
  window.addEventListener('resize', schedule)

  return () => {
    cancelAnimationFrame(frame)
    watcher.disconnect()
    sizes?.disconnect()
    window.removeEventListener('resize', schedule)
    density?.removeEventListener('change', schedule)
    for (const index of [...live.keys()]) clear(index)
  }
}
