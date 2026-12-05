import { describe, expect, it } from 'vitest'
import EFFECTS from '../components/portfolio/effects/index.js'
import { Grains, LOOSE, PARAMS, VARIANTS } from '../components/portfolio/grains.js'
import { PALE } from '../components/portfolio/grainTools.js'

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
  params: { ...PARAMS, variant, ...patch },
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
    expect(Object.keys(EFFECTS)).toHaveLength(10)
    for (const [name, effect] of Object.entries(EFFECTS)) {
      expect(VARIANTS[name]).toBe(effect.tune)
      expect(typeof effect.move).toBe('function')
      for (const key of ['reach', 'wait', 'spring', 'damp']) expect(typeof effect.tune[key], `${name}.${key}`).toBe('number')
    }
  })

  it('pond: a dot moves only while a ring is passing, and never far', () => {
    const run = make('pond')
    const { grains } = run
    let furthest = 0
    hover(run, 0.5, () => {
      const [ring] = grains.rings
      for (let i = 0; i < grains.count; i++) {
        const fromCentre = Math.hypot(homeX(grains, i) - ring.x, homeY(grains, i) - ring.y)
        expect(fromCentre).toBeLessThanOrEqual(ring.radius + 1e-3)
        furthest = Math.max(furthest, Math.hypot(grains.x[i] - homeX(grains, i), grains.y[i] - homeY(grains, i)))
      }
    })
    expect(grains.rings).toHaveLength(1)
    expect(furthest).toBeGreaterThan(1)
    expect(furthest).toBeLessThan(11 / PX * 1.45 + 0.01)
  })

  it('shatter: the dots of a shard keep their places on it', () => {
    const run = make('shatter')
    const { grains } = run
    hover(run, 0.05)
    expect(grains.memo.shards.size).toBeGreaterThan(3)
    // Two dots of one shard, by where they came from, since a grain's number can change.
    const group = grains.group[0]
    const pair = []
    for (let i = 0; i < grains.count && pair.length < 2; i++) if (grains.group[i] === group) pair.push(grains.cell[i])
    const apart = () => {
      const [a, b] = pair.map((cell) => grains.cell.indexOf(cell))
      return Math.hypot(grains.x[a] - grains.x[b], grains.y[a] - grains.y[b])
    }
    const first = apart()
    let moved = 0
    hover(run, 0.6, () => {
      expect(apart()).toBeCloseTo(first, 3)
      moved = Math.max(moved, Math.abs(grains.x[grains.cell.indexOf(pair[0])] - pair[0] % COLS))
    })
    expect(moved).toBeGreaterThan(1)
  })

  it('ember: the fire runs on past the pointer’s reach, and stops by itself', () => {
    const run = make('ember')
    const { grains, params } = run
    const reach = params.reach * VARIANTS.ember.reach * 1.4 / PX
    let furthest = 0, colours = new Set()
    const watch = () => {
      for (let i = 0; i < grains.count; i++) {
        furthest = Math.max(furthest, Math.hypot(homeX(grains, i) - 80, homeY(grains, i) - 60))
        colours.add(grains.color[i])
      }
    }
    hover(run, 0.3, watch)
    leave(run, 1, watch)
    expect(furthest).toBeGreaterThan(reach + 3)
    expect(furthest).toBeLessThan(reach + 40)
    expect(colours.has(PALE)).toBe(true)
    expect(colours.size).toBeGreaterThan(3)
    // Nothing is lit once the pointer has been gone a while.
    const lit = grains.count
    leave(run, 0.5)
    expect(grains.count).toBeLessThanOrEqual(lit)
  })

  it('melt: a dot only ever moves up or down, and its column moves with it', () => {
    const run = make('melt')
    const { grains } = run
    let sideways = 0
    const check = () => { for (let i = 0; i < grains.count; i++) if (grains.x[i] !== homeX(grains, i)) sideways++ }
    sweep(run, check)
    expect(grains.count).toBeGreaterThan(50)
    leave(run, 1.2, check)
    expect(sideways).toBe(0)
    // At the end of its run every dot of a column has gone the same distance.
    const runs = new Map()
    for (let i = 0; i < grains.count; i++) {
      if (grains.state[i] !== LOOSE || grains.vy[i] !== 0) continue
      const column = homeX(grains, i), distance = Math.round(grains.y[i] - homeY(grains, i))
      if (runs.has(column)) expect(distance).toBe(runs.get(column))
      runs.set(column, distance)
    }
    expect(runs.size).toBeGreaterThan(5)
    expect(new Set(runs.values()).size).toBeGreaterThan(2)
  })

  it('glitch: every dot of a band is the same whole number of dots to one side', () => {
    const run = make('glitch')
    const { grains } = run
    let seen = 0, wrong = 0
    sweep(run, () => {
      const shifts = new Map()
      for (let i = 0; i < grains.count; i++) {
        const shift = grains.x[i] - homeX(grains, i)
        if (!Number.isInteger(shift) || shift === 0 || grains.y[i] !== homeY(grains, i)) wrong++
        if (shifts.has(grains.group[i]) && shift !== shifts.get(grains.group[i])) wrong++
        shifts.set(grains.group[i], shift)
      }
      seen = Math.max(seen, shifts.size)
    })
    expect(seen).toBeGreaterThan(2)
    expect(wrong).toBe(0)
  })

  it('flock: no dot stops or bolts, and the flock stays a flock', () => {
    const run = make('flock')
    const { grains } = run
    sweep(run)
    expect(grains.count).toBeGreaterThan(50)
    let slowest = Infinity, fastest = 0
    hover(run, 1.5, () => {
      for (let i = 0; i < grains.count; i++) {
        if (grains.state[i] !== LOOSE) continue
        const speed = Math.hypot(grains.vx[i], grains.vy[i]) * PX
        slowest = Math.min(slowest, speed); fastest = Math.max(fastest, speed)
      }
    }, { x: 120, y: 60 })
    expect(slowest).toBeGreaterThan(79)
    expect(fastest).toBeLessThan(301)
    // Having followed the pointer, they are round it.
    let near = 0
    for (let i = 0; i < grains.count; i++) if (Math.hypot(grains.x[i] - 120, grains.y[i] - 60) < 60) near++
    expect(near / grains.count).toBeGreaterThan(0.8)
  })

  it('filings: dots near the pointer stand on a few spokes through it', () => {
    const run = make('filings')
    const { grains, params } = run
    hover(run, 1.5)
    const radius = params.reach * VARIANTS.filings.reach / PX
    const spokes = Math.min(44, Math.max(14, Math.round(radius * PX / 5.5))), gap = Math.PI * 2 / spokes
    let near = 0, onSpoke = 0
    for (let i = 0; i < grains.count; i++) {
      const fromPointer = Math.hypot(homeX(grains, i) - 80, homeY(grains, i) - 60)
      if (fromPointer < 4 || fromPointer > radius * 0.4) continue
      near++
      const angle = Math.atan2(grains.y[i] - 60, grains.x[i] - 80) - grains.memo.turn
      if (Math.abs(angle / gap - Math.round(angle / gap)) < 0.12) onSpoke++
    }
    expect(near).toBeGreaterThan(100)
    expect(onSpoke / near).toBeGreaterThan(0.9)
  })

  it('collapse: what it swallows it gives back, every dot', () => {
    const run = make('collapse')
    const { grains } = run
    const hidden = () => { let n = 0; for (let i = 0; i < grains.count; i++) if (grains.state[i] === LOOSE && grains.color[i] === 0) n++; return n }
    hover(run, 0.8)
    const swallowed = hidden()
    expect(swallowed).toBeGreaterThan(5)
    expect(grains.memo.held).toBe(swallowed)
    const before = grains.count
    leave(run, 1 / 60)
    expect(hidden()).toBe(0)
    expect(grains.count).toBe(before)
    expect(grains.memo.held).toBe(0)
  })

  it('cloth: it stretches only so far, and lies flat again', () => {
    const run = make('cloth')
    const { grains, params } = run
    const most = params.reach * VARIANTS.cloth.reach / PX * 0.55 * 1.1
    let furthest = 0
    const watch = () => {
      for (let i = 0; i < grains.count; i++) furthest = Math.max(furthest, Math.hypot(grains.x[i] - homeX(grains, i), grains.y[i] - homeY(grains, i)))
    }
    sweep(run, watch)
    expect(furthest).toBeGreaterThan(2)
    expect(furthest).toBeLessThanOrEqual(most + 1e-3)
    leave(run, 6)
    expect(grains.count).toBe(0)
  })

  it('bubbles: the dots of a bubble are on its rim, or its shine', () => {
    const run = make('bubbles')
    const { grains } = run
    sweep(run)
    leave(run, 0.5)
    const bubbles = [...grains.memo.bubbles].filter(([, bubble]) => bubble.free && !bubble.popped)
    expect(bubbles.length).toBeGreaterThan(1)
    let onBubble = 0
    for (let i = 0; i < grains.count; i++) {
      const bubble = grains.memo.bubbles.get(grains.group[i])
      if (!bubble || bubble.popped) continue
      onBubble++
      expect(grains.color[i]).toBe(PALE)
      const fromCentre = Math.hypot(grains.x[i] - bubble.x, grains.y[i] - bubble.y)
      if (grains.v[i] === -1) expect(fromCentre).toBeLessThan(bubble.radius * 0.8)
      else expect(Math.abs(fromCentre - bubble.radius)).toBeLessThan(bubble.radius * 0.1 + 1) // it wobbles, and its rim is a dot or so thick
    }
    expect(onBubble).toBeGreaterThan(30)
  })
})
