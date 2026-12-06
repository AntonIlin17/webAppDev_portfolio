import { describe, expect, it } from 'vitest'
import { B8, dotSize, drawLands, place, setDots } from '../pages/adventureDots.js'

// An exterior 40 cells wide and 30 tall, with a photo of 20 by 10 cells set 10 in and 12 down.
const art = {
  width: 40,
  height: 30,
  rect: { x: 10 / 40, y: 12 / 30, width: 20 / 40, height: 10 / 30 },
  cells: { width: 20, height: 10, gap: 14 },
  edge: { band: 2, corner: 3 },
}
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
    const spot = place(art, 0, screenOf(3, 2))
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
    const first = place(art, 0, screen)
    const second = place(art, art.cells.height + art.cells.gap, screen)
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
    const spot = place(art, 0, screenOf(3, 2, 60))
    expect([spot.i0, spot.cols]).toEqual([-15, 30])
    expect(spot.field.x).toBe(-15)
  })
})

describe('setting the dots', () => {
  const spot = place(art, 0, screenOf(4, 2))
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

  it('gives neighbouring scenes different places, so their fields interleave', () => {
    const half = 8 + Math.round(0.5 * 247)
    const one = setDots(flat(spot, 0), flat(spot, 200), flat(spot, half), spot, { floor: 8 })
    const other = setDots(flat(spot, 0), flat(spot, 200), flat(spot, half), spot, { floor: 8, flip: true })
    for (let j = 0; j < spot.rows; j++) {
      for (let i = 0; i < spot.cols; i++) if (outside(i, j)) expect(at(one, i, j)[3] + at(other, i, j)[3]).toBe(255)
    }
  })

  it('shows the photo through its middle and breaks it up toward its rounded edge', () => {
    const ground = [38, 33, 33]
    const out = setDots(flat(spot, 0), flat(spot, 200), flat(spot, 8), spot, { floor: 8, ground })
    const { x, y, width, height } = spot.photo
    // the middle is clear
    expect(at(out, x + width / 2, y + height / 2)).toEqual([0, 0, 0, 0])
    // the corners are filled in with the ground
    for (const [i, j] of [[x, y], [x + width - 1, y], [x, y + height - 1], [x + width - 1, y + height - 1]]) {
      expect(at(out, i, j)).toEqual([...ground, 255])
    }
    // and the photo thins toward the edge: more of it shows in each ring further in
    const shown = (ring) => {
      let clear = 0
      let all = 0
      for (let i = x + spot.corner; i < x + width - spot.corner; i++) {
        all++
        clear += at(out, i, y + ring)[3] === 0
      }
      return clear / all
    }
    expect(shown(0)).toBeLessThan(shown(1))
    expect(shown(1)).toBeLessThan(shown(3))
    expect(shown(spot.band)).toBe(1)
  })

  it('fills the photo\'s broken edge with the field where the field has dots', () => {
    const out = setDots(flat(spot, 0), flat(spot, 200), flat(spot, 255), spot, { floor: 8, ground: [38, 33, 33] })
    expect(at(out, spot.photo.x, spot.photo.y)).toEqual([200, 200, 200, 255])
    expect(at(out, spot.photo.x + spot.photo.width / 2, spot.photo.y + spot.photo.height / 2)).toEqual([0, 0, 0, 0])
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
