import { describe, expect, it } from 'vitest'
import EFFECTS from '../components/portfolio/effects/index.js'
import { Grains, LOOSE, PARAMS, VARIANTS } from '../components/portfolio/grains.js'
import { HOT, PALE, WARM } from '../components/portfolio/grainTools.js'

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
    expect(Object.keys(EFFECTS)).toHaveLength(29)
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
    hover(run, 1.1, () => {
      expect(apart()).toBeCloseTo(first, 3)
      moved = Math.max(moved, Math.abs(grains.x[grains.cell.indexOf(pair[0])] - pair[0] % COLS))
    })
    expect(moved).toBeGreaterThan(1)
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

  it('melt: every dot in reach lets go, moves only up or down, and its column moves with it', () => {
    const run = make('melt')
    const { grains } = run
    let sideways = 0
    const check = () => { for (let i = 0; i < grains.count; i++) if (grains.x[i] !== homeX(grains, i)) sideways++ }
    sweep(run, check)
    expect(grains.count).toBeGreaterThan(50)
    leave(run, 1.2, check)
    expect(sideways).toBe(0)
    // Every dot of a column has gone the same distance, and no column is left out.
    const runs = new Map()
    let apart = 0
    for (let i = 0; i < grains.count; i++) {
      const column = homeX(grains, i), distance = grains.y[i] - homeY(grains, i)
      if (runs.has(column)) apart = Math.max(apart, Math.abs(distance - runs.get(column)))
      runs.set(column, distance)
    }
    expect(apart).toBeLessThan(0.05)
    expect(new Set([...runs.values()].map(Math.round)).size).toBeGreaterThan(4)
    for (let column = 40; column <= 120; column++) expect(runs.get(column), `column ${column}`).toBeGreaterThan(1)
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

  it('twist: a dot is turned about the pointer, and stays as far from it as it was', () => {
    const run = make('twist')
    const { grains } = run
    let moved = 0, off = 0
    hover(run, 0.8, () => {
      for (let i = 0; i < grains.count; i++) {
        const was = Math.hypot(homeX(grains, i) - 80, homeY(grains, i) - 60), is = Math.hypot(grains.x[i] - 80, grains.y[i] - 60)
        off = Math.max(off, Math.abs(was - is))
        moved = Math.max(moved, Math.hypot(grains.x[i] - homeX(grains, i), grains.y[i] - homeY(grains, i)))
      }
    })
    expect(moved).toBeGreaterThan(3)
    expect(off).toBeLessThan(1e-3)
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

  it('life: dots sit one to a place, never more than were taken, and the board changes', () => {
    const run = make('life')
    const { grains } = run
    const board = () => {
      const places = new Set()
      for (let i = 0; i < grains.count; i++) {
        if (grains.state[i] !== LOOSE || grains.color[i] === 0) continue
        expect(Number.isInteger(grains.x[i]) && Number.isInteger(grains.y[i])).toBe(true)
        places.add(grains.y[i] * COLS + grains.x[i])
      }
      return places
    }
    hover(run, 0.05)
    const first = board()
    expect(first.size).toBeGreaterThan(100)
    hover(run, 1)
    const later = board()
    let shown = 0
    for (let i = 0; i < grains.count; i++) if (grains.state[i] === LOOSE && grains.color[i] !== 0) shown++
    expect(later.size).toBe(shown)
    expect(shown).toBeGreaterThan(10)
    expect(shown).toBeLessThanOrEqual(grains.count)
    expect([...later].filter((place) => !first.has(place)).length).toBeGreaterThan(10)
  })

  it('thread: its dots lie along the path the pointer took', () => {
    const run = make('thread')
    const { grains } = run
    sweep(run)
    hover(run, 0.5, null, { x: 127.5, y: 60 + Math.sin(39 / 5) * 8 })
    const path = grains.memo.path
    let loose = 0, onPath = 0
    for (let i = 0; i < grains.count; i++) {
      if (grains.state[i] !== LOOSE) continue
      loose++
      let nearest = Infinity
      for (let k = 0; k < path.length; k += 2) nearest = Math.min(nearest, Math.hypot(grains.x[i] - path[k], grains.y[i] - path[k + 1]))
      if (nearest < 2.5) onPath++
      expect(grains.color[i]).toBe(HOT)
    }
    expect(loose).toBeGreaterThan(30)
    expect(onPath / loose).toBeGreaterThan(0.8) // the newest few are still on their way
  })

  it('fireworks: the dots of a rocket are all one colour, and it bursts', () => {
    const run = make('fireworks')
    const { grains } = run
    const tints = new Map()
    let mixed = 0, burst = 0
    const watch = () => {
      for (let i = 0; i < grains.count; i++) {
        if (grains.state[i] !== LOOSE) continue
        if (![PALE, HOT, WARM, 0].includes(grains.color[i])) mixed++
        if (!grains.group[i]) { burst++; continue }
        if (tints.has(grains.group[i]) && tints.get(grains.group[i]) !== grains.w[i]) mixed++
        tints.set(grains.group[i], grains.w[i])
      }
    }
    sweep(run, watch)
    hover(run, 1.2, watch, { x: 127.5, y: 60 })
    expect(tints.size).toBeGreaterThan(1)
    expect(burst).toBeGreaterThan(50)
    expect(mixed).toBe(0)
  })




  // The numbers the newer effects were made at.
  const NOW = { reach: 220, force: 1.4 }
  const stays = (grains, i, by = 0) => Math.abs(grains.x[i] - homeX(grains, i)) <= by && Math.abs(grains.y[i] - homeY(grains, i)) <= by

  it('arc: a few arcs stand from the pointer, more with more force, and a charged dot only shakes', () => {
    const count = (force) => {
      const run = make('arc', { ...NOW, force })
      let most = 0, wrong = 0, drawn = 0
      hover(run, 1.5, () => {
        most = Math.max(most, run.grains.memo.arcs?.length || 0)
        drawn = Math.max(drawn, run.grains.motes.count)
        for (let i = 0; i < run.grains.count; i++) if (!stays(run.grains, i, 1)) wrong++
      })
      expect(wrong).toBe(0)
      expect(drawn).toBeGreaterThan(20)
      return most
    }
    const few = count(0.5), many = count(2.5)
    expect(few).toBeGreaterThanOrEqual(2)
    expect(many).toBeGreaterThan(few)
    expect(many).toBeLessThanOrEqual(6)
  })

  it('circuit: tracks run only along rows and columns, and take no dot from the picture', () => {
    const run = make('circuit', NOW)
    const { grains } = run
    let drawn = 0
    hover(run, 1.2, () => { drawn = Math.max(drawn, grains.motes.count) })
    expect(grains.count).toBe(0)
    expect(drawn).toBeGreaterThan(100)
    // Every dot of a track is on whole rows and columns, one step along one of them from another.
    let loose = 0, dots = 0
    for (const board of grains.memo.boards) {
      const at = new Set([`${board.x},${board.y}`])
      for (let n = 0; n < board.dots.length; n += 3) at.add(`${board.dots[n]},${board.dots[n + 1]}`)
      for (let n = 0; n < board.dots.length; n += 3, dots++) {
        const x = board.dots[n], y = board.dots[n + 1]
        if (!Number.isInteger(x) || !Number.isInteger(y)) loose++
        if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => at.has(`${x + dx},${y + dy}`))) loose++
      }
      expect(board.pads.length).toBeGreaterThan(1)
    }
    expect(dots).toBeGreaterThan(60)
    expect(loose).toBe(0)
  })

  it('frost: a crystal has six arms, a sixth of a turn apart, and melts away', () => {
    const run = make('frost', NOW)
    const { grains } = run
    hover(run, 0.02)
    const first = grains.memo.arms.filter((arm) => arm.level === 0)
    expect(first).toHaveLength(6)
    const angles = first.map((arm) => arm.angle).sort((a, b) => a - b)
    for (let k = 1; k < 6; k++) expect(angles[k] - angles[k - 1]).toBeCloseTo(Math.PI / 3, 3)
    let drawn = 0
    hover(run, 1.5, () => { drawn = Math.max(drawn, grains.motes.count) })
    expect(drawn).toBeGreaterThan(150)
    expect(grains.count).toBe(0) // the ice lies over the picture
    leave(run, 14)
    expect(grains.motes.count).toBe(0)
    expect(grains.moving).toBe(false)
  })

  it('scorch: a hole opens from the middle outward with a lit rim, and no dot moves', () => {
    const run = make('scorch', NOW)
    const { grains } = run
    let wrong = 0, rims = 0
    const widths = []
    hover(run, 1.2, () => {
      let wide = 0
      for (let i = 0; i < grains.count; i++) {
        if (!stays(grains, i)) wrong++
        wide = Math.max(wide, Math.hypot(homeX(grains, i) - 80, homeY(grains, i) - 60))
      }
      widths.push(wide)
      if (grains.lights.some((light) => light.ring > 0 && light.power > 0)) rims++
    })
    expect(wrong).toBe(0)
    expect(rims).toBeGreaterThan(10)
    // It only ever grows while it burns.
    for (let n = 1; n < widths.length; n++) expect(widths[n]).toBeGreaterThanOrEqual(widths[n - 1] - 1e-6)
    expect(widths.at(-1)).toBeGreaterThan(widths[5] + 4)
  })

  it('heat: nothing is thrown; dots only change colour, and the hottest waver by a dot or two', () => {
    const run = make('heat', NOW)
    const { grains } = run
    let wrong = 0
    const colours = new Set()
    const watch = () => {
      for (let i = 0; i < grains.count; i++) {
        if (grains.x[i] !== homeX(grains, i) || Math.abs(grains.y[i] - homeY(grains, i)) > 3) wrong++
        colours.add(grains.color[i])
      }
    }
    sweep(run, watch)
    expect(grains.count).toBeGreaterThan(300)
    leave(run, 1, watch)
    expect(wrong).toBe(0)
    expect(colours.size).toBeGreaterThan(12)
    // The trail is still warm a second after the pointer has gone.
    expect(grains.count).toBeGreaterThan(100)
  })

  it('signal: a line of the screen slips sideways only, all of it together outside the rolling band', () => {
    const run = make('signal', NOW)
    const { grains } = run
    let wrong = 0, most = 0
    const colours = new Set()
    hover(run, 0.8, () => {
      most = Math.max(most, grains.count)
      for (let i = 0; i < grains.count; i++) {
        if (grains.y[i] !== homeY(grains, i) || !Number.isInteger(grains.x[i] - homeX(grains, i))) wrong++
        colours.add(grains.color[i])
      }
    })
    expect(most).toBeGreaterThan(500)
    expect(wrong).toBe(0)
    expect(colours.size).toBeGreaterThan(5) // the three stripes, and dimmer lines of each
  })

  it('datamosh: a block jumps by whole blocks, all its dots together, and a still pointer moves nothing', () => {
    const still = make('datamosh', NOW)
    hover(still, 0.6)
    expect(still.grains.count).toBe(0)
    const run = make('datamosh', NOW)
    const { grains } = run
    const SIDE = 8
    let wrong = 0, moved = 0
    sweep(run, () => {
      const jumps = new Map()
      for (let i = 0; i < grains.count; i++) {
        const dx = grains.x[i] - homeX(grains, i), dy = grains.y[i] - homeY(grains, i)
        if (dx % SIDE || dy % SIDE) wrong++
        const block = Math.floor(homeY(grains, i) / SIDE) * 4096 + Math.floor(homeX(grains, i) / SIDE), jump = dx * 4096 + dy
        if (jumps.has(block) && jumps.get(block) !== jump) wrong++
        jumps.set(block, jump)
        if (dx || dy) moved++
      }
    })
    expect(moved).toBeGreaterThan(100)
    expect(wrong).toBe(0)
  })

  it('misprint: the picture stays put, and the plates laid over it slide apart and back', () => {
    const run = make('misprint', NOW)
    const { grains } = run
    let wrong = 0, drawn = 0
    sweep(run, () => {
      drawn = Math.max(drawn, grains.motes.count)
      for (let i = 0; i < grains.count; i++) if (!stays(grains, i) || grains.color[i] !== grains.ink[i]) wrong++
    })
    expect(wrong).toBe(0)
    expect(drawn).toBeGreaterThan(200)
    leave(run, 6)
    expect(grains.motes.count).toBe(0)
    expect(grains.count).toBe(0)
  })

  it('misprint: a dot the pointer has left behind is let go, though the pointer stays on the picture', () => {
    const run = make('misprint', { reach: 90, force: 1.4 })
    sweep(run)
    const swept = run.grains.count
    hover(run, 1, null, { x: 127.5, y: 60 })
    expect(swept).toBeGreaterThan(2000)
    expect(run.grains.count).toBeLessThan(swept * 0.75)
    expect(run.grains.count).toBeGreaterThan(500) // those in reach are still held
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

  for (const name of ['everything', 'shortcircuit', 'wildfire', 'press']) {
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

  it('wildfire: fires start where bolts come down, away from the pointer', () => {
    const run = make('wildfire', { reach: 220, force: 1.4 })
    const { grains } = run
    let furthest = 0
    hover(run, 1.5, () => {
      for (let i = 0; i < grains.count; i++) {
        if (grains.owner[i] === 2) furthest = Math.max(furthest, Math.hypot(homeX(grains, i) - 80, homeY(grains, i) - 60))
      }
    })
    expect(furthest).toBeGreaterThan(25)
  })
})
