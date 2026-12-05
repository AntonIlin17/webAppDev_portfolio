import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PARAMS, VARIANTS } from '../components/portfolio/grains.js'
import { BEHAVIOURS, CONTROLS, DEFAULTS, grainParams, grainy, LANDING, loadPhysics, physics, PICTURES, savePhysics, setPhysics, subscribe } from '../components/portfolio/physics.js'

const STORE = 'portfolio-physics-settings'

describe('The physics settings', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setPhysics({ ...DEFAULTS })
  })

  it('gives every control a default of the right kind', () => {
    for (const { items } of CONTROLS) {
      for (const item of items) {
        expect(DEFAULTS, item.key).toHaveProperty(item.key)
        // A choice can be spread over more than one row.
        const offered = items.filter((other) => other.key === item.key).flatMap((other) => other.options || [])
        if (item.options) expect(offered.map(([value]) => value)).toContain(DEFAULTS[item.key])
        if (item.select) expect(item.select.map(([value]) => value)).toContain(DEFAULTS[item.key])
        if (item.range) {
          expect(typeof DEFAULTS[item.key]).toBe('number')
          expect(DEFAULTS[item.key]).toBeGreaterThanOrEqual(item.range[0])
          expect(DEFAULTS[item.key]).toBeLessThanOrEqual(item.range[1])
        }
      }
    }
  })

  it('offers every behaviour the simulation has, the old scatter, and each picture its own', () => {
    const rows = CONTROLS.find((entry) => entry.group === 'When the pointer passes').items
    const offered = rows.flatMap((item) => item.options.map(([value]) => value))
    expect(offered).toEqual(BEHAVIOURS.map(([value]) => value))
    expect([...offered].sort()).toEqual([...Object.keys(VARIANTS), 'scatter', 'each'].sort())
    expect(new Set(rows.map((item) => item.id)).size).toBe(rows.length)
  })

  it('remembers only the choices that differ from the defaults', () => {
    savePhysics({ ...DEFAULTS, variant: 'gust', reach: 180 })
    expect(JSON.parse(window.localStorage.getItem(STORE))).toEqual({ variant: 'gust', reach: 180 })
    expect(loadPhysics()).toEqual({ ...DEFAULTS, variant: 'gust', reach: 180 })
    savePhysics({ ...DEFAULTS })
    expect(window.localStorage.getItem(STORE)).toBeNull()
  })

  it('ignores a saved copy that is damaged', () => {
    window.localStorage.setItem(STORE, '{"variant":7,"reach":"wide"')
    expect(loadPhysics()).toEqual(DEFAULTS)
    window.localStorage.setItem(STORE, '{"variant":7,"reach":200}')
    expect(loadPhysics()).toEqual({ ...DEFAULTS, reach: 200 })
  })

  it('tells whoever is listening when a choice changes, and keeps it', () => {
    const heard = vi.fn()
    const stop = subscribe(heard)
    setPhysics({ ...DEFAULTS, variant: 'well' })
    expect(heard).toHaveBeenCalledTimes(1)
    expect(physics().variant).toBe('well')
    expect(JSON.parse(window.localStorage.getItem(STORE))).toEqual({ variant: 'well' })
    stop()
    setPhysics({ ...DEFAULTS })
    expect(heard).toHaveBeenCalledTimes(1)
  })

  it('hands the simulation its choices as shares, not percentages', () => {
    // As set up, each picture has its own behaviour; the numbers are the simulation's own.
    expect(grainParams()).toEqual({ ...PARAMS, variant: 'everything' })
    setPhysics({ ...DEFAULTS, variant: 'drum', force: 250, gravity: -50, landing: 'fall', motion: 'stepped', reformSpeed: 200 })
    expect(grainParams()).toMatchObject({ variant: 'drum', force: 2.5, gravity: -0.5, heap: false, stepped: true, speed: 2 })
    expect(grainy()).toBe(true)
    setPhysics({ ...DEFAULTS, variant: 'scatter' })
    expect(grainy()).toBe(false)
  })

  it('as set up, gives the landing page Ember, Work Everything and the contact hand Short circuit', () => {
    expect(DEFAULTS.variant).toBe('each')
    expect(grainy()).toBe(true)
    expect(grainParams('orchid').variant).toBe('ember')
    expect(grainParams('hand').variant).toBe('shortcircuit')
    for (const name of ['gyroscope', 'dahlia', 'coral', 'helix', 'ammonite']) expect(grainParams(name).variant).toBe('everything')
    // A picture nobody has named is taken for one of Work's.
    expect(grainParams('unheard-of').variant).toBe('everything')
    expect(grainParams().variant).toBe('everything')
  })

  it('gives a picture a behaviour of its own only when that is what was chosen', () => {
    setPhysics({ ...DEFAULTS, variant: 'gust' })
    for (const [name] of PICTURES) expect(grainParams(name)).toBe(grainParams())
    setPhysics({ ...DEFAULTS, eachCoral: 'scorch' })
    for (const [name, key] of PICTURES) {
      const own = grainParams(name)
      expect(own.variant).toBe(name === 'coral' ? 'scorch' : DEFAULTS[key])
      expect(VARIANTS).toHaveProperty(own.variant)
      expect(own).toMatchObject({ reach: DEFAULTS.reach, force: DEFAULTS.force / 100 })
      expect(grainParams(name)).toBe(own) // made once, not every frame
    }
  })

  it('offers Ember and Datamosh for the landing page, and choosing one goes back to each picture its own', () => {
    const [row] = CONTROLS[0].items
    expect(CONTROLS[0].group).toBe('Landing page')
    expect(row.key).toBe('eachOrchid')
    expect(row.options).toBe(LANDING)
    expect(LANDING.map(([value]) => value)).toEqual(['ember', 'datamosh'])
    expect(row.also).toEqual({ variant: 'each' })
    // Every row's id is its own, across the whole panel.
    const ids = CONTROLS.flatMap((entry) => entry.items.map((item) => item.id || item.key))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('shows the choices for each picture only with "Each its own"', () => {
    const group = CONTROLS.find((entry) => entry.group === 'Each picture')
    expect(group.items.map((item) => item.key)).toEqual(PICTURES.map(([, key]) => key))
    expect(group.when({ ...DEFAULTS, variant: 'sand' })).toBe(false)
    expect(group.when({ ...DEFAULTS })).toBe(true)
    for (const item of group.items) expect(item.select.map(([value]) => value)).not.toContain('scatter')
  })
})
