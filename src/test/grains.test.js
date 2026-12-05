import { describe, expect, it } from 'vitest'
import { Grains, LOOSE, PARAMS, RETURN, VARIANTS } from '../components/portfolio/grains.js'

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
// The reach and force these tests were written at. Halftone stands for the plain reach: it has no rule of its own for which dots let go.
const with_ = (patch) => ({ ...PARAMS, reach: 150, force: 1, variant: 'halftone', ...patch })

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
    it(`${variant}: every grain goes home, and nothing is left lit or drawn`, () => {
      const grains = make()
      const params = with_({ variant })
      sweep(grains, params)
      expect(grains.count).toBeGreaterThan(20)
      expect(awayCount(grains)).toBe(grains.count)
      rest(grains, params, 14)
      expect(grains.count).toBe(0)
      expect(awayCount(grains)).toBe(0)
      expect(grains.motes.count).toBe(0)
      expect(grains.lights).toHaveLength(0)
      expect(grains.moving).toBe(false)
    })
  }

  it('wakes only dots that are really there', () => {
    const grains = make()
    const nothing = (x0, y0, x1, y1) => new Uint32Array((x1 - x0) * (y1 - y0))
    for (let f = 0; f < 30; f++) grains.step(1 / 60, { x: 20 + f * 2.5, y: 40, inside: true }, with_({}), nothing)
    expect(grains.count).toBe(0)
  })

  it('reaches only so far, and not in a circle', () => {
    const grains = make()
    const params = with_({ reach: 90 })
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
    // 90 pixels at 3 to a dot, times the behaviour's share, with the edge pushed out at most 40%.
    expect(furthest).toBeGreaterThan(15)
    expect(furthest).toBeLessThanOrEqual(90 / 3 * VARIANTS.halftone.reach * 1.4 + 1)
    expect(furthest - nearest).toBeGreaterThan(3)
  })

  it('never reaches further than a small picture allows', () => {
    const grains = make()
    grains.limit = 45 // CSS pixels: what the owner sets for a small picture
    for (let f = 0; f < 40; f++) grains.step(1 / 60, { x: 60, y: 45, inside: true }, with_({ reach: 220 }), solid)
    let furthest = 0
    for (let i = 0; i < grains.count; i++) furthest = Math.max(furthest, Math.hypot(grains.cell[i] % COLS - 60, Math.floor(grains.cell[i] / COLS) - 45))
    expect(furthest).toBeLessThanOrEqual(45 / 3 * 1.4 + 1)
  })

  it('is the same again from the same seed, and different from another', () => {
    const run = (seed) => {
      const grains = make(seed)
      sweep(grains, with_({}))
      return Array.from(grains.cell.subarray(0, grains.count))
    }
    expect(run(3)).toEqual(run(3))
    expect(run(3)).not.toEqual(run(4))
  })

  it('takes a grain home the same way at any frame rate, and gives its dot back', () => {
    const params = with_({}), kind = VARIANTS.halftone, cell = 40 * COLS + 60
    const fly = (dt, seconds) => {
      const grains = make()
      grains.step(dt, { x: 0, y: 0, inside: false }, params, solid) // settles the behaviour
      const i = grains.wake(cell, INK, 1, 0, 0, params)
      expect(grains.state[i]).toBe(LOOSE)
      expect(grains.tend(i, dt, params, kind)).toBe(false) // not on its way home yet: its behaviour moves it
      grains.x[i] += 22; grains.y[i] -= 13
      grains.home(i)
      expect(grains.state[i]).toBe(RETURN)
      for (let t = 0; t < seconds - 1e-9 && grains.count; t += dt) {
        const { steps, h } = grains.pace(dt)
        for (let pass = 0; pass < steps && grains.count; pass++) grains.tend(i, h, params, kind)
      }
      return grains
    }
    const quick = fly(1 / 120, 0.2), slow = fly(1 / 30, 0.2) // a length of time both divide evenly
    expect(quick.count).toBe(1)
    expect(Math.abs(quick.x[0] - 60)).toBeGreaterThan(1) // still on its way
    expect(Math.abs(quick.x[0] - slow.x[0])).toBeLessThan(0.5)
    expect(Math.abs(quick.y[0] - slow.y[0])).toBeLessThan(0.5)
    const done = fly(1 / 60, 4)
    expect(done.count).toBe(0)
    expect(done.away[cell]).toBe(0)
  })

  it('stays sane after a long pause and a pointer that jumps', () => {
    for (const variant of Object.keys(VARIANTS)) {
      const grains = make()
      const params = with_({ variant })
      sweep(grains, params, { frames: 10 })
      grains.step(5, { x: 115, y: 85, inside: true }, params, solid)
      grains.step(1 / 60, { x: 2, y: 3, inside: true }, params, solid)
      let wrong = 0
      for (let i = 0; i < grains.count; i++) if (!Number.isFinite(grains.x[i]) || !Number.isFinite(grains.y[i]) || Math.abs(grains.vx[i]) > 5000) wrong++
      for (let n = 0; n < grains.motes.count; n++) if (!Number.isFinite(grains.motes.x[n]) || !Number.isFinite(grains.motes.y[n])) wrong++
      expect(wrong, variant).toBe(0)
    }
  })

  it('never holds more grains than its cap', () => {
    const grains = make(7, { cap: 50 })
    sweep(grains, with_({}))
    expect(grains.count).toBe(50)
    expect(awayCount(grains)).toBe(50)
  })

  it('starts from a whole picture when the behaviour changes', () => {
    const grains = make()
    sweep(grains, with_({ variant: 'ember' }))
    expect(grains.count).toBeGreaterThan(0)
    grains.step(1 / 60, { x: 0, y: 0, inside: false }, with_({ variant: 'tiles' }), solid)
    expect(grains.count).toBe(0)
    expect(awayCount(grains)).toBe(0)
  })

  it('plays a behaviour it has never heard of as the usual one, rather than failing', () => {
    const grains = make()
    sweep(grains, with_({ variant: 'no-such-thing' }))
    expect(grains.count).toBeGreaterThan(20)
  })
})
