import { describe, expect, it } from 'vitest'
import { B8, LEAST, WEAR, alongSeam, dotSize, drawLands, place, setDots, wander } from '../pages/adventureDots.js'

// An exterior 40 cells wide and 30 tall, with a photo of 20 by 10 cells set 10 in and 12 down.
// The photo is centred on the page's centre line, at the top of the page.
const art = {
  x: -20,
  y: -12,
  width: 40,
  height: 30,
  cells: { x: -10, y: 0, width: 20, height: 10 },
  edge: { band: 2, corner: 3 },
  flip: false,
}
// The same, 24 cells further down the page.
const lower = { ...art, y: 12, cells: { ...art.cells, y: 24 } }
const screenOf = (cell, dot, width = 2000) => ({ cell, dot, centre: width / 2, width })

function flat(spot, value) {
  return new Uint8ClampedArray(spot.cols * spot.rows * 4).fill(value)
}

describe('the size of a dot', () => {
  it('is a whole number of screen pixels, two at least, about a css pixel and a half', () => {
    expect(dotSize(1)).toBe(2)
    expect(dotSize(1.5)).toBe(2)
    expect(dotSize(2)).toBe(3)
    expect(dotSize(3)).toBe(4)
    for (const dpr of [1, 1.25, 1.5, 2, 2.625, 3]) {
      expect(Number.isInteger(dotSize(dpr))).toBe(true)
      expect(dotSize(dpr) / dpr).toBeLessThanOrEqual(2)
    }
  })
})

describe('the place of a scene on the dot grid', () => {
  it('covers its exterior with whole dots and knows where the photo falls', () => {
    const spot = place(art, screenOf(3, 2))
    // 40 cells of 3px are 120px: 60 dots, from 30 left of the centre line
    expect([spot.i0, spot.cols]).toEqual([-30, 60])
    expect([spot.j0, spot.rows]).toEqual([-18, 45])
    expect(spot.photo).toEqual({ x: 15, y: 18, width: 30, height: 15 })
    // css pixels from the scene's box, whose left edge is half a photo left of the centre line
    expect([spot.left, spot.top, spot.width, spot.height]).toEqual([-30, -36, 120, 90])
    expect([spot.band, spot.corner]).toEqual([3, 4.5])
  })

  it('keeps every scene on one grid when cells are not a whole number of dots', () => {
    const screen = screenOf(3.5, 1.5)
    const first = place(art, screen)
    const second = place(lower, screen)
    for (const [spot, top] of [[first, 0], [second, 24]]) {
      // the canvas's corner is a whole number of dots from the grid's origin
      expect(Number.isInteger(spot.i0) && Number.isInteger(spot.j0)).toBe(true)
      expect(spot.left).toBeCloseTo(spot.i0 * 1.5 + 10 * 3.5, 9)
      expect(spot.top).toBeCloseTo(spot.j0 * 1.5 - top * 3.5, 9)
      // and the art fills it to within a dot
      expect(spot.field.x).toBeGreaterThanOrEqual(0)
      expect(spot.field.x).toBeLessThan(1)
      expect(spot.field.y + spot.field.height).toBeLessThanOrEqual(spot.rows)
    }
  })

  it('is no wider than the trail', () => {
    const spot = place(art, screenOf(3, 2, 60))
    expect([spot.i0, spot.cols]).toEqual([-15, 30])
    expect(spot.field.x).toBe(-15)
  })

  it('follows a photo that stands to one side, with its field on the other', () => {
    // the photo 30 cells right of the centre line, the exterior reaching 50 cells to its left and none to its right
    const aside = { ...art, x: -20, width: 70, cells: { ...art.cells, x: 30 } }
    const spot = place(aside, screenOf(3, 2))
    expect([spot.i0, spot.cols]).toEqual([-30, 105])
    expect(spot.photo).toEqual({ x: 75, y: 18, width: 30, height: 15 })
    // css pixels from the scene's own box, which starts where its photo does
    expect([spot.left, spot.width]).toEqual([-150, 210])
    expect(spot.pair).toBeNull()
  })

  it('knows the row\'s two photos, in the same words for both scenes', () => {
    const left = { ...art, x: -60, width: 100, cells: { ...art.cells, x: -34 }, beside: { x: 4, y: 0, width: 20, height: 10, second: false, seed: 5 } }
    const right = { ...art, x: -50, width: 100, cells: { ...art.cells, x: 4 }, beside: { ...art.cells, x: -34, second: true, seed: 5 } }
    const one = place(left, screenOf(3, 2)).pair
    const other = place(right, screenOf(3, 2)).pair
    expect(one.first).toEqual(other.first)
    expect(one.second).toEqual(other.second)
    expect([one.own, other.own, one.seed, other.seed]).toEqual([0, 1, 5, 5])
    expect(one.first).toEqual({ x: -51, y: 0, width: 30, height: 15 })
    expect([one.gap, other.gap]).toEqual([27, 27]) // 18 cells apart, in dots
    expect([one.mid, one.top, one.bottom]).toEqual([-7.5, 0, 15])
    expect([other.mid, other.top, other.bottom]).toEqual([-7.5, 0, 15])
  })
})

describe('a wandering value', () => {
  it('stays between 0 and 1, is the same wherever it is asked twice, and has no steps', () => {
    for (let n = 0; n < 400; n++) {
      const x = (n * 37) % 23 - 9.3
      const y = (n * 53) % 31 - 12.7
      const value = wander(x, y, 4)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThanOrEqual(1)
      expect(wander(x, y, 4)).toBe(value)
      expect(Math.abs(wander(x + 0.01, y, 4) - value)).toBeLessThan(0.03)
    }
    expect(wander(1.5, 2.5, 1)).not.toBe(wander(1.5, 2.5, 2))
  })
})

describe('the seam between two photos in a row', () => {
  // a photo from 0 to 40 across and one from 60 to 80, the two reaching from 0 to 30 down
  const pair = { mid: 50, gap: 20, top: 0, bottom: 30, seed: 3 }

  it('leaves each photo itself and everything on its own side, whole', () => {
    expect(alongSeam(20, 15, pair, 24)).toBe(1)
    expect(alongSeam(70, 15, pair, 24)).toBe(-1)
    // however far out
    expect(alongSeam(-30, 60, pair, 24)).toBe(1)
    expect(alongSeam(-400, -300, pair, 24)).toBe(1)
    expect(alongSeam(400, 15, pair, 24)).toBe(-1)
  })

  it('never comes up against a photo: the ground beside each is its own, whole', () => {
    for (let y = 0; y <= 30; y += 0.5) {
      expect(alongSeam(40.5, y, pair, 24)).toBe(1)
      expect(alongSeam(59.5, y, pair, 24)).toBe(-1)
    }
  })

  it('thins each field away toward bare ground between them, without a jump', () => {
    const kept = []
    for (let x = 40; x <= 60; x += 0.25) kept.push(alongSeam(x, 15, pair, 24))
    expect(kept[0]).toBe(1)
    expect(kept.at(-1)).toBe(-1)
    expect(kept).toContain(0)
    kept.forEach((value, n) => {
      expect(Math.abs(value)).toBeLessThanOrEqual(1)
      if (n) expect(Math.abs(value - kept[n - 1])).toBeLessThan(0.12)
      // one field, the seam, then the other: never back again
      if (n && kept[n - 1] <= 0) expect(value).toBeLessThanOrEqual(0)
    })
  })

  it('runs on above and below the photos, however far', () => {
    for (const y of [-150, -60, 90, 180]) {
      const sides = []
      for (let x = -100; x <= 200; x += 0.1) sides.push(Math.sign(alongSeam(x, y, pair, 24)))
      expect(sides[0]).toBe(1)
      expect(sides.at(-1)).toBe(-1)
      expect(sides).toContain(0)
    }
  })
})

describe('setting the dots', () => {
  const spot = place(art, screenOf(4, 2))
  const outside = (i, j) => i < spot.photo.x || i >= spot.photo.x + spot.photo.width || j < spot.photo.y || j >= spot.photo.y + spot.photo.height
  const at = (pixels, i, j) => [...pixels.slice((j * spot.cols + i) * 4, (j * spot.cols + i) * 4 + 4)]

  it('puts a dot wherever the cover is over the threshold, in the ink of that place', () => {
    const half = 8 + Math.round(0.5 * 247)
    const out = setDots(flat(spot, 0), flat(spot, 200), flat(spot, half), spot, { floor: 8 })
    let dots = 0
    let places = 0
    for (let j = 0; j < spot.rows; j++) {
      for (let i = 0; i < spot.cols; i++) {
        if (!outside(i, j)) continue
        places++
        const on = 0.5 > B8[(((spot.j0 + j) & 7) << 3) | ((spot.i0 + i) & 7)]
        expect(at(out, i, j)).toEqual(on ? [200, 200, 200, 255] : [0, 0, 0, 0])
        dots += on
      }
    }
    expect(dots / places).toBeCloseTo(0.5, 1)
  })

  it('leaves bare ground bare, even where the asset is not quite black', () => {
    const out = setDots(flat(spot, 0), flat(spot, 200), flat(spot, 9), spot, { floor: 8 })
    for (let j = 0; j < spot.rows; j++) {
      for (let i = 0; i < spot.cols; i++) if (outside(i, j)) expect(at(out, i, j)[3]).toBe(0)
    }
  })

  it('never sets a field thinner than an eighth: it stops instead', () => {
    const grey = (cover) => 8 + Math.round(cover * 247)
    const under = setDots(flat(spot, 0), flat(spot, 200), flat(spot, grey(LEAST - 0.02)), spot, { floor: 8 })
    const over = setDots(flat(spot, 0), flat(spot, 200), flat(spot, grey(LEAST + 0.02)), spot, { floor: 8 })
    let dots = 0
    let places = 0
    for (let j = 0; j < spot.rows; j++) {
      for (let i = 0; i < spot.cols; i++) {
        if (!outside(i, j)) continue
        expect(at(under, i, j)[3]).toBe(0)
        places++
        dots += at(over, i, j)[3] === 255
      }
    }
    // the thinnest field there is: an eighth of the places, each dot with others two places off
    expect(dots / places).toBeCloseTo(1 / 8, 2)
  })

  it('takes away a dot that is left on its own, and leaves dots that have company', () => {
    const cover = flat(spot, 8)
    const fill = (i, j) => cover.fill(255, (j * spot.cols + i) * 4, (j * spot.cols + i) * 4 + 4)
    fill(6, 6) // one place, far from anything
    for (const [i, j] of [[40, 6], [42, 6], [41, 8]]) fill(i, j) // three within reach of each other
    fill(spot.photo.x - 2, spot.photo.y + 5) // one place beside the photo
    const out = setDots(flat(spot, 0), flat(spot, 200), cover, spot, { floor: 8 })
    expect(at(out, 6, 6)[3]).toBe(0)
    for (const [i, j] of [[40, 6], [42, 6], [41, 8]]) expect(at(out, i, j)[3]).toBe(255)
    expect(at(out, spot.photo.x - 2, spot.photo.y + 5)[3]).toBe(255)
  })

  it('gives neighbouring scenes different places, so their fields interleave', () => {
    const half = 8 + Math.round(0.5 * 247)
    const one = setDots(flat(spot, 0), flat(spot, 200), flat(spot, half), spot, { floor: 8 })
    const other = setDots(flat(spot, 0), flat(spot, 200), flat(spot, half), spot, { floor: 8, flip: true })
    for (let j = 0; j < spot.rows; j++) {
      for (let i = 0; i < spot.cols; i++) if (outside(i, j)) expect(at(one, i, j)[3] + at(other, i, j)[3]).toBe(255)
    }
  })

  // A photo big enough to tell its edge from its middle: 80 by 60 cells, at 2 dots to a cell.
  const large = { ...art, x: -50, y: -10, width: 100, height: 80, cells: { x: -40, y: 0, width: 80, height: 60 }, edge: { band: 4, corner: 6 } }
  const big = place(large, screenOf(4, 2))
  const shownAt = (out, ring) => {
    // how much of the photo shows along its top and bottom edges, `ring` dots in, clear of the corners
    const { x, y, width, height } = big.photo
    let clear = 0
    let all = 0
    for (let i = x + big.corner; i < x + width - big.corner; i++) {
      for (const j of [y + ring, y + height - 1 - ring]) {
        all++
        clear += out[(j * big.cols + i) * 4 + 3] === 0
      }
    }
    return clear / all
  }

  it('shows the photo through its middle and breaks it up toward its rounded edge', () => {
    const ground = [38, 33, 33]
    const empty = new Uint8ClampedArray(big.cols * big.rows * 4)
    const out = setDots(empty.slice(), empty.slice().fill(200), empty.slice().fill(8), big, { floor: 8, ground, seed: 7 })
    const { x, y, width, height } = big.photo
    const at = (i, j) => [...out.slice((j * big.cols + i) * 4, (j * big.cols + i) * 4 + 4)]
    // the middle is clear
    expect(at(x + width / 2, y + height / 2)).toEqual([0, 0, 0, 0])
    // the corners are filled in with the ground
    for (const [i, j] of [[x, y], [x + width - 1, y], [x, y + height - 1], [x + width - 1, y + height - 1]]) {
      expect(at(i, j)).toEqual([...ground, 255])
    }
    // and the photo thins toward the edge: more of it shows the further in
    expect(shownAt(out, 0)).toBeLessThan(0.25)
    expect(shownAt(out, 0)).toBeLessThan(shownAt(out, 3))
    expect(shownAt(out, 3)).toBeLessThan(shownAt(out, 8))
    expect(shownAt(out, Math.ceil(WEAR * big.band))).toBe(1)
  })

  it('wears the edge unevenly: deep along one stretch and hardly at all along the next', () => {
    const empty = new Uint8ClampedArray(big.cols * big.rows * 4)
    const out = setDots(empty.slice(), empty.slice().fill(200), empty.slice().fill(8), big, { floor: 8, seed: 7 })
    const { x, y, width } = big.photo
    // how deep the wear goes at each place along the top edge: the last ring with any of it
    const depths = []
    for (let i = x + big.corner; i < x + width - big.corner; i += 4) {
      let deepest = 0
      for (let ring = 0; ring < WEAR * big.band; ring++) {
        for (let d = 0; d < 4; d++) if (out[((y + ring) * big.cols + i + d) * 4 + 3] !== 0) deepest = ring + 1
      }
      depths.push(deepest)
    }
    expect(Math.max(...depths)).toBeLessThanOrEqual(WEAR * big.band)
    expect(Math.max(...depths) - Math.min(...depths)).toBeGreaterThanOrEqual(big.band / 2)
    // and another photo is worn in other places
    const other = setDots(empty.slice(), empty.slice().fill(200), empty.slice().fill(8), big, { floor: 8, seed: 8 })
    expect([...other]).not.toEqual([...out])
  })

  it('fills the photo\'s broken edge with the field where the field has dots', () => {
    const out = setDots(flat(spot, 0), flat(spot, 200), flat(spot, 255), spot, { floor: 8, ground: [38, 33, 33] })
    expect(at(out, spot.photo.x, spot.photo.y)).toEqual([200, 200, 200, 255])
    expect(at(out, spot.photo.x + spot.photo.width / 2, spot.photo.y + spot.photo.height / 2)).toEqual([0, 0, 0, 0])
  })
})

describe('two photos in one row', () => {
  // A landscape left of the centre line and a portrait right of it, 10 cells apart, each with an
  // exterior that reaches over the other.
  const cells = { left: { x: -50, y: 4, width: 40, height: 24 }, right: { x: 0, y: 0, width: 20, height: 32 } }
  const both = { x: -70, y: -20, width: 110, height: 72, edge: { band: 2, corner: 3 }, flip: false }
  const scenes = [
    { ...both, cells: cells.left, beside: { ...cells.right, second: false, seed: 9 } },
    { ...both, cells: cells.right, beside: { ...cells.left, second: true, seed: 9 } },
  ]
  const spots = scenes.map((scene) => place(scene, screenOf(4, 2)))
  const full = (spot) => new Uint8ClampedArray(spot.cols * spot.rows * 4).fill(255)
  const [one, other] = spots.map((spot, n) => setDots(flat(spot, 0), flat(spot, 100 + 100 * n), full(spot), spot, { floor: 8, seed: n }))
  const within = (i, j, box) => i >= box.x && i < box.x + box.width && j >= box.y && j < box.y + box.height

  it('share one canvas grid', () => {
    expect([spots[0].i0, spots[0].j0, spots[0].cols, spots[0].rows]).toEqual([spots[1].i0, spots[1].j0, spots[1].cols, spots[1].rows])
  })

  it('leave each other\'s photo alone, and never both set a dot in one place', () => {
    const { cols, rows } = spots[0]
    let mine = 0
    let theirs = 0
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const p = (j * cols + i) * 4 + 3
        const onFirst = within(i, j, spots[0].photo)
        const onSecond = within(i, j, spots[1].photo)
        if (onSecond) expect(one[p]).toBe(0)
        if (onFirst) expect(other[p]).toBe(0)
        if (onFirst || onSecond) continue
        expect(one[p] + other[p]).toBeLessThanOrEqual(255)
        mine += one[p] === 255
        theirs += other[p] === 255
      }
    }
    expect(mine).toBeGreaterThan(0)
    expect(theirs).toBeGreaterThan(0)
  })

  it('are parted by bare ground: between them each field stops short of the other', () => {
    const { cols } = spots[0]
    const j = Math.round(spots[0].photo.y + spots[0].photo.height / 2)
    const across = []
    for (let i = spots[0].photo.x + spots[0].photo.width; i < spots[1].photo.x; i++) {
      across.push(one[(j * cols + i) * 4 + 3] ? 1 : other[(j * cols + i) * 4 + 3] ? 2 : 0)
    }
    // the first photo's field, thinning; then nothing; then the second's, filling
    expect(across.join('')).toMatch(/^1[01]*00[02]*2$/)
  })

  it('keep the ground next to each photo for that photo', () => {
    const { cols } = spots[0]
    const j = Math.round(spots[0].photo.y + spots[0].photo.height / 2)
    const afterFirst = spots[0].photo.x + spots[0].photo.width
    const beforeSecond = spots[1].photo.x - 1
    expect(one[(j * cols + afterFirst) * 4 + 3]).toBe(255)
    expect(other[(j * cols + afterFirst) * 4 + 3]).toBe(0)
    expect(other[(j * cols + beforeSecond) * 4 + 3]).toBe(255)
    expect(one[(j * cols + beforeSecond) * 4 + 3]).toBe(0)
  })
})

describe('drawing the lands', () => {
  it('does nothing, and says so quietly, where there is nothing to draw with', () => {
    const trail = document.createElement('ol')
    trail.innerHTML = '<li class="build-scene"><canvas></canvas></li>'
    const stop = drawLands(trail, [{ exterior: art, exteriorSmall: art }], { Observer: undefined })
    expect(() => stop()).not.toThrow()
    expect(trail.querySelector('canvas').width).toBe(300) // untouched: a canvas's own default
  })
})
