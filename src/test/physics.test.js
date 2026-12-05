import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PARAMS, VARIANTS } from '../components/portfolio/grains.js'
import { CONTROLS, DEFAULTS, grainParams, grainy, loadPhysics, physics, savePhysics, setPhysics, subscribe } from '../components/portfolio/physics.js'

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
        if (item.options) expect(item.options.map(([value]) => value)).toContain(DEFAULTS[item.key])
        if (item.range) {
          expect(typeof DEFAULTS[item.key]).toBe('number')
          expect(DEFAULTS[item.key]).toBeGreaterThanOrEqual(item.range[0])
          expect(DEFAULTS[item.key]).toBeLessThanOrEqual(item.range[1])
        }
      }
    }
  })

  it('offers every behaviour the simulation has, and the old scatter', () => {
    const offered = CONTROLS[0].items[0].options.map(([value]) => value)
    expect(offered).toEqual([...Object.keys(VARIANTS), 'scatter'])
  })

  it('remembers only the choices that differ from the defaults', () => {
    savePhysics({ ...DEFAULTS, variant: 'gust', reach: 220 })
    expect(JSON.parse(window.localStorage.getItem(STORE))).toEqual({ variant: 'gust', reach: 220 })
    expect(loadPhysics()).toEqual({ ...DEFAULTS, variant: 'gust', reach: 220 })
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
})
