import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { drawHand, handBuffer, mixPose, parseHand, POSES } from '../components/contact/handRig.js'
import { CONTROLS, DEFAULTS, loadSettings, saveSettings } from '../components/contact/settings.js'
import { flightPath } from '../components/contact/wings.js'

describe('The hand', () => {
  const file = readFileSync('public/build-art/hand/hand.glb')
  const hand = parseHand(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength))
  // How many dots a pose covers, and how tall it stands.
  function drawn(shape) {
    const buffer = handBuffer(120, 120)
    drawHand(hand, buffer, { shape, x: 60, y: 60, size: 80, yaw: 0, pitch: 0, roll: 0, spin: 0 })
    let dots = 0, top = 120, bottom = 0
    for (let y = 0; y < 120; y++) {
      for (let x = 0; x < 120; x++) {
        if (buffer.tone[y * 120 + x] > 0.02) { dots++; top = Math.min(top, y); bottom = Math.max(bottom, y) }
      }
    }
    return { dots, height: bottom - top }
  }

  it('is drawn from the model, about as long as it is asked to be', () => {
    const open = drawn(POSES.open)
    expect(open.dots).toBeGreaterThan(800)
    expect(open.height).toBeGreaterThan(60)
    expect(open.height).toBeLessThan(100)
  })

  it('closes into a fist, which stands shorter than an open hand', () => {
    expect(drawn(POSES.fist).height).toBeLessThan(drawn(POSES.open).height * 0.8)
  })

  it('moves between two poses by degrees', () => {
    const half = mixPose(POSES.open, POSES.fist, 0.5)
    expect(half.index[0]).toBeCloseTo(POSES.fist.index[0] / 2)
    expect(mixPose(POSES.open, POSES.fist, 1)).toEqual(POSES.fist)
  })
})

describe('The animation settings', () => {
  beforeEach(() => window.localStorage.clear())

  it('gives every control a default of the right kind', () => {
    for (const { items } of CONTROLS) {
      for (const item of items) {
        expect(DEFAULTS, item.key).toHaveProperty(item.key)
        if (item.options) expect(item.options.map(([value]) => value)).toContain(DEFAULTS[item.key])
        if (item.range) expect(typeof DEFAULTS[item.key]).toBe('number')
        if (item.color) expect(DEFAULTS[item.key]).toMatch(/^#[0-9a-f]{6}$/)
      }
    }
  })

  it('remembers only the choices that differ from the defaults', () => {
    saveSettings({ ...DEFAULTS, greeting: 'bump', theirs: '#8fd0e8' })
    expect(JSON.parse(window.localStorage.getItem('portfolio-contact-settings'))).toEqual({ greeting: 'bump', theirs: '#8fd0e8' })
    expect(loadSettings()).toEqual({ ...DEFAULTS, greeting: 'bump', theirs: '#8fd0e8' })
    saveSettings({ ...DEFAULTS })
    expect(window.localStorage.getItem('portfolio-contact-settings')).toBeNull()
  })

  it('ignores a saved copy that is damaged', () => {
    window.localStorage.setItem('portfolio-contact-settings', '{"greeting":7,"speed":"fast"')
    expect(loadSettings()).toEqual(DEFAULTS)
    window.localStorage.setItem('portfolio-contact-settings', '{"greeting":7,"speed":150}')
    expect(loadSettings()).toEqual({ ...DEFAULTS, speed: 150 })
  })
})

describe('The flight to the logo', () => {
  const logo = { x: 20, y: 14 }

  it.each(['loop', 'arc', 'wave'])('%s: comes in at the bottom left and ends at the logo', (kind) => {
    const path = flightPath(kind, 480, 300, logo)
    const start = path.at(0), end = path.at(1)
    expect(start.x).toBeLessThan(0)
    expect(start.y).toBeGreaterThan(300)
    expect(end.x).toBeCloseTo(logo.x, 0)
    expect(end.y).toBeCloseTo(logo.y, 0)
    // It moves at an even pace: no step is much longer than the others.
    const steps = Array.from({ length: 50 }, (_, i) => {
      const a = path.at(i / 50), b = path.at((i + 1) / 50)
      return Math.hypot(b.x - a.x, b.y - a.y)
    })
    expect(Math.max(...steps)).toBeLessThan(Math.min(...steps) * 1.6)
  })
})
