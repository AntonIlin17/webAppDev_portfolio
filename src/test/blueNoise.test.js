import { describe, it, expect } from 'vitest'
import blueNoise from '../components/portfolio/blueNoise.gen.js'
import baked from '../components/portfolio/blueNoise64.js'

describe('Baked blue-noise table', () => {
  it('holds exactly what the generator produces', () => {
    const bytes = Uint8Array.from(atob(baked), (c) => c.charCodeAt(0))
    expect(bytes.length).toBe(64 * 64)
    expect(Array.from(bytes)).toEqual(Array.from(blueNoise(64)))
  })
})
