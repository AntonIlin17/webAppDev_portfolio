import { describe, expect, it } from 'vitest'
import EFFECTS from '../components/portfolio/effects/index.js'
import { Grains, LOOSE, PARAMS, VARIANTS } from '../components/portfolio/grains.js'
import { PALE, tone } from '../components/portfolio/grainTools.js'

const HOT = tone(255, 210, 122), WARM = tone(255, 138, 60)

const INK = 0xff1a08ba
const COLS = 160, ROWS = 120, PX = 3

// A picture that is all dots.
const solid = (x0, y0, x1, y1) => new Uint32Array((x1 - x0) * (y1 - y0)).fill(INK)

function chance(seed) {
  let n = seed
  return () => ((n = (n * 1664525 + 1013904223) >>> 0) / 4294967296)
}

const make = (variant, patch = {}) => ({
  grains: new Grains(COLS, ROWS, { px: PX, random: chance(11) }),
  // The reach and force the older tests were written at; the newer ones give their own.
  params: { ...PARAMS, reach: 150, force: 1, variant, ...patch },
})
const homeX = (grains, i) => grains.cell[i] % COLS
const homeY = (grains, i) => Math.floor(grains.cell[i] / COLS)

// Holds the pointer still at the middle, sweeps it across, or takes it away. `each` is called after every frame.
function hover({ grains, params }, seconds, each, at = { x: 80, y: 60 }) {
  for (let t = 0; t < seconds; t += 1 / 60) { grains.step(1 / 60, { ...at, inside: true }, params, solid); each?.() }
}
function sweep({ grains, params }, each, frames = 40) {
  for (let f = 0; f < frames; f++) { grains.step(1 / 60, { x: 30 + f * 2.5, y: 60 + Math.sin(f / 5) * 8, inside: true }, params, solid); each?.() }
}
function leave({ grains, params }, seconds, each) {
  for (let t = 0; t < seconds; t += 1 / 60) { grains.step(1 / 60, { x: 0, y: 0, inside: false }, params, solid); each?.() }
}

describe('the effects', () => {
  it('are all behaviours of the simulation, each with its own numbers', () => {
    expect(Object.keys(EFFECTS).sort()).toEqual(['ember', 'everything', 'glitch', 'halftone', 'lightning', 'shortcircuit', 'tiles'])
    for (const [name, effect] of Object.entries(EFFECTS)) {
      expect(VARIANTS[name]).toBe(effect.tune)
      expect(typeof effect.move).toBe('function')
      for (const key of ['reach', 'wait', 'spring', 'damp']) expect(typeof effect.tune[key], `${name}.${key}`).toBe('number')
    }
  })

  it('ember: the fire runs on from where it was lit, through many tones, and burns out by itself', () => {
    const run = make('ember')
    const { grains, params } = run
    // What the pointer itself can set alight.
    const lit = params.reach * VARIANTS.ember.reach / PX * 0.75
    let furthest = 0, most = 0, lights = 0
    const colours = new Set()
    const watch = () => {
      most = Math.max(most, grains.count)
      lights = Math.max(lights, grains.lights.length)
      for (let i = 0; i < grains.count; i++) {
        furthest = Math.max(furthest, Math.hypot(homeX(grains, i) - 80, homeY(grains, i) - 60))
        colours.add(grains.color[i])
      }
    }
    hover(run, 0.3, watch)
    leave(run, 2, watch)
    expect(most).toBeGreaterThan(200)
    expect(furthest).toBeGreaterThan(lit + 2)
    // Its fuel thins with every place it crosses, three dots to a place, and is gone in twenty.
    expect(furthest).toBeLessThan(lit + 60)
    // Not three flat colours: a dot cools through a ramp of them.
    expect(colours.size).toBeGreaterThan(12)
    // The fire lights the picture round it.
    expect(lights).toBeGreaterThan(0)
    expect(lights).toBeLessThanOrEqual(8)
    // A place burns once: with nothing new lit, it all goes out.
    leave(run, 12)
    expect(grains.count).toBe(0)
    expect(grains.lights).toHaveLength(0)
  })

  it('glitch: a dot keeps its row, moves by whole dots, and a thrown stretch moves as one', () => {
    const run = make('glitch')
    const { grains } = run
    let seen = 0, wrong = 0, split = 0
    sweep(run, () => {
      const shifts = new Map()
      for (let i = 0; i < grains.count; i++) {
        const shift = grains.x[i] - homeX(grains, i), band = grains.memo.bands[grains.group[i] - 1]
        if (!Number.isInteger(shift) || grains.y[i] !== homeY(grains, i)) wrong++
        // Within the stretch of its band that is thrown just now, every dot is thrown alike.
        if (!band.shift || homeX(grains, i) < band.x0 || homeX(grains, i) >= band.x1) continue
        if (shift === 0) wrong++
        if (shifts.has(band) && shift !== shifts.get(band)) split++
        shifts.set(band, shift)
      }
      seen = Math.max(seen, shifts.size)
    })
    expect(seen).toBeGreaterThan(2)
    expect(wrong).toBe(0)
    expect(split).toBe(0)
  })

  it('halftone: a point’s dots make a disc whose size follows how many it took', () => {
    const run = make('halftone')
    const { grains } = run
    hover(run, 1.2)
    expect(grains.count).toBeGreaterThan(200)
    let outside = 0, full = 0
    for (let i = 0; i < grains.count; i++) {
      const point = grains.memo.points.get(grains.group[i])
      if (!point) continue
      if (point.next > 8) full++
      if (Math.hypot(grains.x[i] - point.x, grains.y[i] - point.y) > 0.7 * Math.sqrt(point.next) + 0.5) outside++
    }
    expect(full).toBeGreaterThan(100)
    expect(outside / grains.count).toBeLessThan(0.02) // the newest few are still on their way
  })

  it('tiles: a dot stays on its tile, which is lit by its angle and shows a pale back', () => {
    const run = make('tiles')
    const { grains } = run
    let wrong = 0, backs = 0, most = 0, shadows = 0
    const tones = new Set()
    hover(run, 1.2, () => {
      const side = grains.memo.side
      most = Math.max(most, grains.count)
      for (const light of grains.lights) if (light.power < 0 && light.ring > 0) shadows++
      for (let i = 0; i < grains.count; i++) {
        const left = Math.floor(homeX(grains, i) / side) * side, top = Math.floor(homeY(grains, i) / side) * side
        // The near edge of a turning card is drawn a touch larger, so by a dot at most.
        if (grains.x[i] < left - 1 || grains.x[i] > left + side || grains.y[i] < top - 1 || grains.y[i] > top + side) wrong++
        // Green is what the ink has least of and the back of a card has most of.
        if (((grains.color[i] >> 8) & 255) > 150) backs++
        tones.add(grains.color[i])
      }
    })
    expect(most).toBeGreaterThan(100)
    expect(backs).toBeGreaterThan(100)
    expect(tones.size).toBeGreaterThan(6)
    expect(shadows).toBeGreaterThan(0)
    expect(wrong).toBe(0)
  })

  it('lightning: a bolt lights a thin, joined-up line of dots and leaves the rest', () => {
    const run = make('lightning')
    const { grains, params } = run
    hover(run, 0.12)
    const reach = params.reach * VARIANTS.lightning.reach / PX
    expect(grains.count).toBeGreaterThan(30)
    expect(grains.count).toBeLessThan(Math.PI * reach * reach * 0.2)
    let joined = 0
    for (let i = 0; i < grains.count; i++) {
      for (let j = 0; j < grains.count; j++) {
        if (i !== j && Math.abs(homeX(grains, i) - homeX(grains, j)) <= 1 && Math.abs(homeY(grains, i) - homeY(grains, j)) <= 1) { joined++; break }
      }
    }
    expect(joined / grains.count).toBeGreaterThan(0.95)
  })

})

describe('light, free dots and effects run together', () => {
  it('a light or a free dot lasts one frame, and neither loosens anything', () => {
    const { grains, params } = make('sand')
    grains.step(1 / 60, { x: 0, y: 0, inside: false }, params, solid)
    grains.light(40, 40, 20, 1, PALE)
    grains.light(60, 40, 20, -0.5, PALE, 12)
    grains.light(60, 40, 0.2, 1, PALE) // too small to see: not kept
    grains.mote(10, 10, HOT)
    grains.mote(10, 11, 0) // no colour: not kept
    expect(grains.lights).toHaveLength(2)
    expect(grains.lights[1]).toMatchObject({ power: -0.5, ring: 12 })
    expect(grains.motes.count).toBe(1)
    expect(grains.count).toBe(0)
    grains.step(1 / 60, { x: 0, y: 0, inside: false }, params, solid)
    expect(grains.lights).toHaveLength(0)
    expect(grains.motes.count).toBe(0)
  })

  it('keeps the eight strongest lights and no more free dots than it has room for', () => {
    const { grains } = make('sand')
    for (let n = 1; n <= 12; n++) grains.light(n, 0, 10, n / 12, WARM)
    expect(grains.lights).toHaveLength(8)
    expect(Math.min(...grains.lights.map((light) => light.power))).toBeCloseTo(5 / 12)
    for (let n = 0; n < 20000; n++) grains.mote(n % 100, 0, PALE)
    expect(grains.motes.count).toBe(grains.motes.x.length)
  })

  it('a glow is dithered: denser toward its middle, and whole dots only', () => {
    const { grains } = make('sand')
    grains.halo(80, 60, 16, 0.9, HOT)
    const { x, y, count } = grains.motes
    expect(count).toBeGreaterThan(40)
    let near = 0, far = 0
    for (let n = 0; n < count; n++) {
      expect(Number.isInteger(x[n]) && Number.isInteger(y[n])).toBe(true)
      const away = Math.hypot(x[n] - 80, y[n] - 60)
      expect(away).toBeLessThanOrEqual(16)
      if (away < 8) near++; else far++
    }
    // The inner quarter of the disc holds more than the outer three quarters.
    expect(near).toBeGreaterThan(far)
  })

  for (const name of ['everything', 'shortcircuit']) {
    it(`${name}: every dot belongs to one part, and each part keeps its own notes`, () => {
      const run = make(name, { reach: 220, force: 1.4 })
      const { grains } = run
      const parts = EFFECTS[name].parts.length
      const owners = new Set()
      let wrong = 0
      const watch = () => {
        for (let i = 0; i < grains.count; i++) {
          if (!(grains.owner[i] >= 1 && grains.owner[i] <= parts)) wrong++
          owners.add(grains.owner[i])
        }
        if (grains.own !== 0) wrong++ // nothing is left claimed between frames
      }
      hover(run, 0.6, watch)
      sweep(run, watch)
      hover(run, 0.8, watch, { x: 127.5, y: 60 })
      expect(grains.memo.parts).toHaveLength(parts)
      expect(new Set(grains.memo.parts).size).toBe(parts)
      expect(wrong).toBe(0)
      expect(owners.size).toBeGreaterThan(1)
      leave(run, 16)
      expect(grains.count).toBe(0)
      expect(grains.motes.count).toBe(0)
      expect(grains.moving).toBe(false)
    })
  }

  it('everything: fires start where bolts come down, away from the pointer, and tiles turn beyond the halftone', () => {
    const run = make('everything', { reach: 220, force: 1.4 })
    const { grains } = run
    const parts = EFFECTS.everything.parts, FIRE = parts.indexOf(EFFECTS.ember) + 1, CARDS = parts.indexOf(EFFECTS.tiles) + 1, BLOBS = parts.indexOf(EFFECTS.halftone) + 1
    let fire = 0, cards = Infinity, blobs = 0
    hover(run, 1.5, () => {
      for (let i = 0; i < grains.count; i++) {
        const away = Math.hypot(homeX(grains, i) - 80, homeY(grains, i) - 60)
        if (grains.owner[i] === FIRE) fire = Math.max(fire, away)
        if (grains.owner[i] === CARDS) cards = Math.min(cards, away)
        if (grains.owner[i] === BLOBS) blobs = Math.max(blobs, away)
      }
    })
    expect(fire).toBeGreaterThan(25)
    expect(blobs).toBeGreaterThan(10)
    // The tiles leave the middle to the halftone.
    expect(cards).toBeGreaterThan(blobs * 0.5)
  })
})
