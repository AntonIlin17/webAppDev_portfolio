import { describe, expect, it } from 'vitest'
import { Grains, LANDED, PARAMS, VARIANTS } from '../components/portfolio/grains.js'

const INK = 0xff1a08ba
const COLS = 120, ROWS = 90

// A picture that is all dots.
const solid = (x0, y0, x1, y1) => new Uint32Array((x1 - x0) * (y1 - y0)).fill(INK)

// A seeded source of chance, so a run can be repeated.
function chance(seed) {
  let n = seed
  return () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296)
}

const make = (seed = 7, options = {}) => new Grains(COLS, ROWS, { px: 3, random: chance(seed), ...options })
// The reach and force these tests were written at.
const with_ = (patch) => ({ ...PARAMS, reach: 150, force: 1, ...patch })

// Sweeps the pointer across the middle of the picture, then takes it away.
function sweep(grains, params, { frames = 30, dt = 1 / 60, y = 40 } = {}) {
  for (let f = 0; f < frames; f++) grains.step(dt, { x: 20 + f * 2.5, y: y + Math.sin(f / 4) * 4, inside: true }, params, solid)
}
function rest(grains, params, seconds, dt = 1 / 60) {
  for (let t = 0; t < seconds; t += dt) grains.step(dt, { x: 0, y: 0, inside: false }, params, solid)
}
const awayCount = (grains) => grains.away.reduce((sum, flag) => sum + flag, 0)

describe('grains', () => {
  for (const variant of Object.keys(VARIANTS)) {
    for (const reform of ['fly', 'rain', 'fade']) {
      it(`${variant}, re-forming by ${reform}: every grain goes home`, () => {
        const grains = make()
        const params = with_({ variant, reform })
        sweep(grains, params)
        // Some effects only draw over the picture, and take no dot from it.
        expect(grains.count + grains.motes.count).toBeGreaterThan(20)
        expect(awayCount(grains)).toBe(grains.count)
        rest(grains, params, 14)
        expect(grains.count).toBe(0)
        expect(awayCount(grains)).toBe(0)
        expect(grains.motes.count).toBe(0)
        expect(grains.lights).toHaveLength(0)
        expect(grains.moving).toBe(false)
      })
    }
  }

  it('wakes only dots that are really there', () => {
    const grains = make()
    const nothing = (x0, y0, x1, y1) => new Uint32Array((x1 - x0) * (y1 - y0))
    for (let f = 0; f < 30; f++) grains.step(1 / 60, { x: 20 + f * 2.5, y: 40, inside: true }, with_({ variant: 'jelly' }), nothing)
    expect(grains.count).toBe(0)
  })

  it('reaches only so far, and not in a circle', () => {
    const grains = make()
    const params = with_({ variant: 'jelly', reach: 90 })
    for (let f = 0; f < 40; f++) grains.step(1 / 60, { x: 60, y: 45, inside: true }, params, solid)
    let nearest = Infinity, furthest = 0
    const byAngle = new Array(12).fill(0)
    for (let i = 0; i < grains.count; i++) {
      const x = grains.cell[i] % COLS - 60, y = Math.floor(grains.cell[i] / COLS) - 45
      const distance = Math.hypot(x, y)
      furthest = Math.max(furthest, distance)
      const slice = Math.floor((Math.atan2(y, x) / (Math.PI * 2) + 0.5) * 12) % 12
      byAngle[slice] = Math.max(byAngle[slice], distance)
    }
    for (const reach of byAngle) nearest = Math.min(nearest, reach)
    // 90 pixels at 3 to a dot, times jelly's share, with the edge pushed out at most 40%.
    expect(furthest).toBeLessThanOrEqual(90 / 3 * VARIANTS.jelly.reach * 1.4 + 1)
    expect(furthest - nearest).toBeGreaterThan(3)
  })

  it('is the same again from the same seed, and different from another', () => {
    const run = (seed) => {
      const grains = make(seed)
      sweep(grains, with_({ variant: 'sand' }))
      return Array.from(grains.x.subarray(0, grains.count)).concat(Array.from(grains.cell.subarray(0, grains.count)))
    }
    expect(run(3)).toEqual(run(3))
    expect(run(3)).not.toEqual(run(4))
  })

  it('moves grains the same way at any frame rate', () => {
    const fall = (dt) => {
      const grains = make()
      const params = with_({ variant: 'sand', heap: false, turbulence: 0 })
      grains.step(dt, { x: 0, y: 0, inside: false }, params, solid) // settles the behaviour
      for (const cell of [10 * COLS + 20, 12 * COLS + 60, 8 * COLS + 90]) grains.wake(cell, INK, 1, 50, 20, params)
      for (let t = 0; t < 0.5 - 1e-9; t += dt) grains.step(dt, { x: 0, y: 0, inside: false }, params, solid)
      return [grains.x[0], grains.y[0], grains.x[2], grains.y[2]]
    }
    const quick = fall(1 / 120), slow = fall(1 / 30)
    quick.forEach((value, i) => expect(Math.abs(value - slow[i])).toBeLessThan(0.5))
  })

  it('stays sane after a long pause and a pointer that jumps', () => {
    const grains = make()
    const params = with_({ variant: 'well' })
    sweep(grains, params, { frames: 10 })
    grains.step(5, { x: 115, y: 85, inside: true }, params, solid)
    grains.step(1 / 60, { x: 2, y: 3, inside: true }, params, solid)
    for (let i = 0; i < grains.count; i++) {
      expect(Number.isFinite(grains.x[i]) && Number.isFinite(grains.y[i])).toBe(true)
      expect(Math.abs(grains.vx[i])).toBeLessThan(5000)
    }
  })

  it('never holds more grains than its cap', () => {
    const grains = make(7, { cap: 50 })
    sweep(grains, with_({ variant: 'jelly' }))
    expect(grains.count).toBe(50)
    expect(awayCount(grains)).toBe(50)
  })

  it('heaps sand on the floor: one grain to a dot, on slopes no steeper than one in one', () => {
    const grains = make()
    const params = with_({ variant: 'sand', wait: 4, bounce: 0 })
    sweep(grains, params, { frames: 40, y: 60 })
    const woken = grains.count
    rest(grains, params, 2.5)
    expect(grains.count).toBe(woken)
    const height = new Array(COLS).fill(0), seen = new Set()
    let landed = 0
    for (let i = 0; i < grains.count; i++) {
      if (grains.state[i] !== LANDED) continue // thrown clear of the picture
      landed++
      const key = grains.y[i] * COLS + grains.x[i]
      expect(seen.has(key)).toBe(false)
      seen.add(key)
      expect(grains.heap[key]).toBe(i + 1)
      height[grains.x[i]]++
    }
    expect(landed).toBeGreaterThan(woken * 0.6)
    // No gaps under a grain, so a column's count is its height.
    for (const key of seen) if (Math.floor(key / COLS) < ROWS - 1) expect(seen.has(key + COLS)).toBe(true)
    for (let column = 1; column < COLS; column++) expect(Math.abs(height[column] - height[column - 1])).toBeLessThanOrEqual(1)
  })

  it('lands sand above the bottom when the floor is raised', () => {
    const grains = make()
    const params = with_({ variant: 'sand', wait: 4, floor: 30 })
    sweep(grains, params, { frames: 30, y: 30 })
    rest(grains, params, 2.5)
    let lowest = 0
    for (let i = 0; i < grains.count; i++) if (grains.state[i] === LANDED) lowest = Math.max(lowest, grains.y[i])
    expect(lowest).toBe(ROWS - 10 - 1)
  })

  it('starts from a whole picture when the behaviour changes', () => {
    const grains = make()
    sweep(grains, with_({ variant: 'sand' }))
    expect(grains.count).toBeGreaterThan(0)
    grains.step(1 / 60, { x: 0, y: 0, inside: false }, with_({ variant: 'gust' }), solid)
    expect(grains.count).toBe(0)
    expect(awayCount(grains)).toBe(0)
  })
})
