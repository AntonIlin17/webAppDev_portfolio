import { describe, expect, it } from 'vitest'
import { PARAMS, VARIANTS } from '../components/portfolio/grains.js'
import { grainParams, OTHERWISE, PICTURES } from '../components/portfolio/physics.js'

describe('What each picture does under the pointer', () => {
  it('is fire on the landing page, everything at once on Work, and a short circuit on the contact hand', () => {
    expect(grainParams('orchid').variant).toBe('ember')
    expect(grainParams('hand').variant).toBe('shortcircuit')
    for (const name of ['gyroscope', 'dahlia', 'coral', 'helix', 'ammonite']) expect(grainParams(name).variant).toBe('everything')
  })

  it('names only behaviours that exist', () => {
    for (const variant of [...Object.values(PICTURES), OTHERWISE]) expect(VARIANTS).toHaveProperty(variant)
  })

  it('gives a picture nobody has named the one Work has', () => {
    expect(grainParams('unheard-of').variant).toBe('everything')
    expect(grainParams().variant).toBe('everything')
    expect(grainParams('constructor').variant).toBe('everything')
  })

  it('plays every picture with the same numbers, made once and not every frame', () => {
    for (const name of Object.keys(PICTURES)) {
      const { variant, ...numbers } = grainParams(name)
      expect({ ...numbers, variant: PARAMS.variant }).toEqual(PARAMS)
      expect(variant).toBe(PICTURES[name])
      expect(grainParams(name)).toBe(grainParams(name))
    }
    expect(grainParams('helix')).toBe(grainParams('coral'))
  })
})
