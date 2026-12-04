import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it } from 'vitest'
import { drawHand, handBuffer, mixPose, parseHand, POSES } from '../components/contact/handRig.js'
import { CONTROLS, DEFAULTS, loadSettings, saveSettings } from '../components/contact/settings.js'
import { contactOf, Follower, greetingAt, PACE } from '../components/contact/handMotion.js'
import { flightPath, flightPlan } from '../components/contact/wings.js'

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

describe('The flight itself', () => {
  const logo = { x: 20, y: 14 }
  const plan = flightPlan(flightPath('arc', 480, 300, logo), { duration: 5, beat: 2.6, glide: 0.35, flutter: 1, span: 60 })

  it('starts off the screen and lands on the logo, on the ground', () => {
    expect(plan.at(0).x).toBeLessThan(0)
    const end = plan.at(5)
    expect(end.x).toBeCloseTo(logo.x, 0)
    expect(end.y).toBeCloseTo(logo.y, 0)
    expect(end.height).toBeLessThan(0.02)
  })

  it('beats its wings throughout, harder in some stretches than in others', () => {
    const moments = Array.from({ length: 250 }, (_, i) => plan.at(i / 50))
    for (let i = 1; i < moments.length; i++) expect(moments[i].phase).toBeGreaterThan(moments[i - 1].phase)
    const power = moments.map((moment) => moment.power)
    expect(Math.max(...power)).toBeGreaterThan(0.9)
    expect(Math.min(...power.slice(20))).toBeLessThan(0.3)
    // About 2.6 beats a second over five seconds, fewer for the glides.
    const beats = moments.at(-1).phase / (Math.PI * 2)
    expect(beats).toBeGreaterThan(7)
    expect(beats).toBeLessThan(14)
  })

  it('never jumps: each moment is close to the one before', () => {
    let before = plan.at(0)
    for (let time = 0.01; time <= 5; time += 0.01) {
      const now = plan.at(time)
      expect(Math.hypot(now.x - before.x, now.y - before.y)).toBeLessThan(6)
      expect(Math.abs(now.heading - before.heading)).toBeLessThan(0.2)
      expect(Math.abs(now.bank)).toBeLessThan(0.75)
      before = now
    }
  })

  it('is followed by its light, close behind', () => {
    for (let time = 0.5; time <= 4.5; time += 0.25) {
      const now = plan.at(time)
      expect(Math.hypot(now.spotX - now.x, now.spotY - now.y)).toBeLessThan(30)
    }
  })
})

describe('How a hand moves', () => {
  const still = { x: 0, y: 0, size: 100, yaw: 0, pitch: 0, roll: 0, spin: 0 }

  it('arrives where it is sent, and its fingers close one after another', () => {
    const hand = new Follower([1, 2, 3, 4, 0])
    hand.snap({ ...still, shape: POSES.open })
    const target = { ...still, x: 60, yaw: 90, shape: POSES.fist }
    for (let i = 0; i < 9; i++) hand.step(target, 1 / 60, PACE.hold)
    // Part of the way there, the first finger to move is ahead of the last.
    expect(hand.state.x).toBeGreaterThan(5)
    expect(hand.state.x).toBeLessThan(60)
    expect(hand.state.shape.index[0]).toBeGreaterThan(hand.state.shape.pinky[0] + 5)
    for (let i = 0; i < 120; i++) hand.step(target, 1 / 60, PACE.hold)
    expect(hand.state.x).toBeCloseTo(60, 0)
    expect(hand.state.yaw).toBeCloseTo(90, 0)
    expect(hand.state.shape.pinky[1]).toBeCloseTo(POSES.fist.pinky[1], 0)
  })

  it('moves the same whatever the frame rate', () => {
    const run = (frames, seconds) => {
      const hand = new Follower()
      hand.snap({ ...still, shape: POSES.open })
      for (let i = 0; i < frames; i++) hand.step({ ...still, x: 40, shape: POSES.grip }, seconds, PACE.travel)
      return hand.state.x
    }
    expect(run(30, 1 / 60)).toBeCloseTo(run(15, 1 / 30), 1)
  })

  it.each(['dab', 'shake', 'bump', 'five'])('%s: the hands start apart, meet, and carry on after', (name) => {
    const contact = contactOf(name)
    expect(contact).toBeGreaterThan(1)
    expect(greetingAt(name, 0).dx).toBeGreaterThan(1)
    expect(greetingAt(name, contact).dx).toBeLessThan(0.35)
    // No jump at the moment of contact, or anywhere else.
    let before = greetingAt(name, 0)
    for (let time = 0.005; time < contact + 1.5; time += 0.005) {
      const now = greetingAt(name, time)
      expect(Math.hypot(now.dx - before.dx, now.dy - before.dy)).toBeLessThan(0.12)
      for (const finger of ['thumb', 'index', 'middle', 'ring', 'pinky']) expect(now.shape[finger]).toHaveLength(4)
      before = now
    }
  })
})

