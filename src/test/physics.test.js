import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PARAMS, VARIANTS } from '../components/portfolio/grains.js'
import { BEHAVIOURS, CONTROLS, DEFAULTS, grainParams, grainy, loadPhysics, physics, PICTURES, savePhysics, setPhysics, subscribe } from '../components/portfolio/physics.js'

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
    const offered = CONTROLS[0].items.flatMap((item) => item.options.map(([value]) => value))
    expect(offered).toEqual(BEHAVIOURS.map(([value]) => value))
    expect([...offered].sort()).toEqual([...Object.keys(VARIANTS), 'scatter', 'each'].sort())
    expect(new Set(CONTROLS[0].items.map((item) => item.id)).size).toBe(CONTROLS[0].items.length)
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
    expect(grainParams()).toEqual(PARAMS)
    setPhysics({ ...DEFAULTS, variant: 'drum', force: 250, gravity: -50, landing: 'fall', motion: 'stepped', reformSpeed: 200 })
    expect(grainParams()).toMatchObject({ variant: 'drum', force: 2.5, gravity: -0.5, heap: false, stepped: true, speed: 2 })
    expect(grainy()).toBe(true)
    setPhysics({ ...DEFAULTS, variant: 'scatter' })
    expect(grainy()).toBe(false)
  })

  it('gives a picture a behaviour of its own only when that is what was chosen', () => {
    setPhysics({ ...DEFAULTS, variant: 'gust' })
    for (const [name] of PICTURES) expect(grainParams(name)).toBe(grainParams())
    setPhysics({ ...DEFAULTS, variant: 'each', eachCoral: 'frost' })
    expect(grainy()).toBe(true)
    for (const [name, key] of PICTURES) {
      const own = grainParams(name)
      expect(own.variant).toBe(name === 'coral' ? 'frost' : DEFAULTS[key])
      expect(VARIANTS).toHaveProperty(own.variant)
      expect(own).toMatchObject({ reach: DEFAULTS.reach, force: DEFAULTS.force / 100 })
      expect(grainParams(name)).toBe(own) // made once, not every frame
    }
    // A picture nobody has named still gets something that is a behaviour.
    expect(VARIANTS).toHaveProperty(grainParams('unheard-of').variant)
    expect(VARIANTS).toHaveProperty(grainParams().variant)
  })

  it('shows the choices for each picture only with "Each its own"', () => {
    const group = CONTROLS.find((entry) => entry.group === 'Each picture')
    expect(group.items.map((item) => item.key)).toEqual(PICTURES.map(([, key]) => key))
    expect(group.when({ ...DEFAULTS })).toBe(false)
    expect(group.when({ ...DEFAULTS, variant: 'each' })).toBe(true)
    for (const item of group.items) expect(item.select.map(([value]) => value)).not.toContain('scatter')
  })
})
