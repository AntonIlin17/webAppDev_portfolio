// The director: decides, frame by frame, what the stage shows.
//
// At rest it floats one hand beside the address. When the form opens, that hand takes hold of
// the form's edge. When a message is sent, the form breaks into dots that gather into a second
// hand; the two greet each other; light fills the screen; and a butterfly carries the message
// up to the logo.
//
// Distances here are in dots (see CELL in stage.js) and times in seconds.
import { drawHand, handBuffer, mixPose, POSES } from './handRig.js'
import { bayer, CELL, mixRgb, pixel, rgb } from './stage.js'
import { createWings, flightPath } from './wings.js'
import { theme } from '../portfolio/theme.js'

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const lerp = (a, b, amount) => a + (b - a) * amount
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const easeOut = (t) => 1 - (1 - t) ** 3
const easeIn = (t) => t * t * t
const EASE = { in: easeIn, out: easeOut, inout: easeInOut }

const NUMBERS = ['x', 'y', 'size', 'yaw', 'pitch', 'roll', 'spin']
// A hand partway between two states.
function between(a, b, amount) {
  const out = { shape: mixPose(a.shape, b.shape, amount) }
  for (const key of NUMBERS) out[key] = lerp(a[key], b[key], amount)
  return out
}
// The same hand as the person opposite would hold it: turned half way round the vertical.
const across = (hand, centre) => ({ ...hand, x: 2 * centre - hand.x, yaw: hand.yaw + 180, spin: -hand.spin })

// How the hand takes hold of the form. `out` is how far the palm sits beyond the edge, and
// `plane` how far in front of the palm the form's surface is, both as a share of the hand's length.
const GRIPS = {
  fingers: { edge: 'right', yaw: -135, pitch: -16, roll: -90, spin: 0, out: 0.19, plane: 0.01 },
  thumb: { edge: 'right', yaw: -30, pitch: 0, roll: 90, spin: 0, out: 0.24, plane: 0.045 },
  top: { edge: 'top', yaw: -135, pitch: -16, roll: -90, spin: 90, out: 0.19, plane: 0.01 },
  under: { edge: 'bottom', yaw: -135, pitch: -16, roll: -90, spin: -90, out: 0.19, plane: 0.01 },
}

// The greetings, for the hand on the right; the other mirrors it. Each step is a time, where
// the hand is (`dx`, `dy`: its distance from the meeting point, in hand lengths), how it is
// turned, its pose, and how it eases in from the step before. The last step is the moment of contact.
const GREETINGS = {
  dab: [
    [0, { dx: 1.12, dy: 0, yaw: -22, pitch: -6, roll: 22, pose: 'reach' }],
    [0.6, { dx: 1.5, dy: 0.26, yaw: -56, pitch: 10, roll: -40, pose: 'open' }, 'out'],
    [0.9, { dx: 0.17, dy: -0.03, yaw: -36, pitch: -8, roll: 44, pose: 'clasp' }, 'in'],
  ],
  shake: [
    [0, { dx: 1.12, dy: 0, yaw: 6, pitch: -4, roll: 60, pose: 'reach' }],
    [0.62, { dx: 0.3, dy: 0, yaw: 14, pitch: 0, roll: 90, pose: 'clasp' }, 'inout'],
    [0.84, { dx: 0.3, dy: -0.17, yaw: 14, pitch: 0, roll: 96, pose: 'clasp' }, 'inout'],
    [1.04, { dx: 0.3, dy: 0.13, yaw: 14, pitch: 0, roll: 84, pose: 'clasp' }, 'inout'],
    [1.24, { dx: 0.3, dy: -0.15, yaw: 14, pitch: 0, roll: 96, pose: 'clasp' }, 'inout'],
    [1.4, { dx: 0.3, dy: 0.06, yaw: 14, pitch: 0, roll: 88, pose: 'clasp' }, 'in'],
  ],
  bump: [
    [0, { dx: 1.12, dy: 0, yaw: -50, pitch: 30, roll: 0, pose: 'reach' }],
    [0.55, { dx: 1.5, dy: 0.06, yaw: -90, pitch: 90, roll: 0, pose: 'fist' }, 'out'],
    [0.82, { dx: 0.3, dy: 0, yaw: -90, pitch: 90, roll: 0, pose: 'fist' }, 'in'],
  ],
  five: [
    [0, { dx: 1.12, dy: 0, yaw: -30, pitch: -6, roll: 10, pose: 'reach' }],
    [0.55, { dx: 1.5, dy: -0.26, yaw: -26, pitch: 12, roll: -32, pose: 'flat' }, 'out'],
    [0.82, { dx: 0.2, dy: -0.02, yaw: -52, pitch: -4, roll: 10, pose: 'flat' }, 'in'],
  ],
}

const DISSOLVE = 2.5 // the form breaking up and the second hand forming
const BANG = 1.85 // from contact to a fully white screen
const DARK = [14, 8, 8]

export class Director {
  /**
   * `stage` draws; `hand` is the parsed model; `on` holds the callbacks:
   *   phase(name)   the animation moved on ('idle', 'hold', 'dissolve', 'wait', 'return', 'greet', 'bang', 'flight', 'done')
   *   restore()     the message could not be sent and the form is whole again
   *   delivered()   the butterfly has reached the logo
   *   logo()        where the logo is, in CSS pixels: { x, y }
   */
  constructor(stage, hand, settings, on = {}) {
    this.stage = stage
    this.hand = hand
    this.on = on
    this.still = false // true for visitors who ask for reduced motion
    this.mode = 'idle'
    this.clock = 0 // seconds since the page opened, for the idle sway
    this.time = 0 // seconds into the current part of the animation
    this.slot = null // where the hand rests: { x, y, w, h } in dots
    this.panel = null // the open form: { x0, y0, x1, y1 } in dots
    this.pointer = { x: -999, y: -999, amount: 0 }
    this.mine = null
    this.buffers = [handBuffer(8, 8), handBuffer(8, 8)]
    this.outcome = null // null while the message is in flight, then true or false
    this.frames = 0
    this.setSettings(settings)
  }

  setSettings(settings) {
    const wings = this.settings?.wings
    this.settings = settings
    this.colors = {
      mine: rgb(settings.mine), theirs: rgb(settings.theirs), light: rgb(settings.light), ground: rgb(theme.ground),
      cloudA: mixRgb(rgb(theme.ink), [0, 0, 0], 0.62), cloudB: mixRgb(rgb(theme.ink), [255, 60, 40], 0.12),
    }
    if (wings !== settings.wings) this.wings = null
  }

  setMode(mode) {
    if (this.mode === mode) return
    this.mode = mode
    this.time = 0
    this.on.phase?.(mode)
  }

  /** The form opened (a rectangle in dots) or closed (null). */
  setPanel(panel) {
    this.panel = panel
    if (this.mode === 'idle' && panel) this.setMode('hold')
    else if (this.mode === 'hold' && !panel) this.setMode('idle')
  }

  // The length of a hand during the greeting: sized to the window.
  get reach() {
    return clamp(Math.min(this.stage.cols * 0.23, this.stage.rows * 0.46), Math.min(60, this.stage.cols * 0.4), 140) * this.settings.greetSize / 100
  }

  restTarget() {
    const { slot, settings, clock } = this
    const sway = this.still ? 0 : settings.sway / 100
    const size = Math.min(slot.w, slot.h) * 0.9 * settings.idleSize / 100
    return {
      x: slot.x + slot.w / 2 + Math.sin(clock * 0.5) * 1.4 * sway,
      y: slot.y + slot.h / 2 + Math.sin(clock * 0.8) * 2.4 * sway,
      size,
      yaw: settings.idleYaw + Math.sin(clock * 0.45) * 8 * sway,
      pitch: settings.idlePitch + Math.sin(clock * 0.6 + 1) * 5 * sway,
      roll: settings.idleRoll + Math.sin(clock * 0.37 + 2) * 3 * sway,
      spin: 0,
      shape: mixPose(POSES[settings.idlePose] || POSES.reach, POSES.open, 0.1 + 0.1 * Math.sin(clock * 0.9) * sway),
    }
  }

  holdTarget() {
    const { panel, settings, clock } = this
    const grip = GRIPS[settings.grip] || GRIPS.fingers
    const width = panel.x1 - panel.x0, height = panel.y1 - panel.y0, along = settings.gripHeight / 100
    const base = this.slot ? Math.min(this.slot.w, this.slot.h) * 0.9 : 100
    const size = clamp(Math.min(base, height * 0.82, this.stage.rows * 0.55), 40, 150) * settings.gripSize / 100
    const breath = this.still ? 0 : Math.sin(clock * 1.3)
    const place = grip.edge === 'right' ? { x: panel.x1 + grip.out * size, y: panel.y0 + height * along }
      : grip.edge === 'top' ? { x: panel.x0 + width * (1 - along * 0.6), y: panel.y0 - grip.out * size }
        : { x: panel.x0 + width * (1 - along * 0.6), y: panel.y1 + grip.out * size }
    return {
      ...place, size, yaw: grip.yaw + breath * 1.5, pitch: grip.pitch, roll: grip.roll + breath, spin: grip.spin,
      shape: mixPose(POSES.grip, POSES.clasp, 0.08 + 0.06 * breath),
      plane: grip.plane * size,
    }
  }

  // Where the right-hand hand is at `time` seconds into a greeting.
  greeting(time) {
    const steps = GREETINGS[this.settings.greeting] || GREETINGS.dab
    const length = this.reach, cx = this.stage.cols / 2, cy = this.stage.rows * 0.5
    // On a narrow window the hands stay on it: they draw back no further than its edge.
    const room = Math.max(0.5, (cx - length * 0.42) / length)
    const state = ([, step]) => ({
      x: cx + Math.min(step.dx, room) * length, y: cy + step.dy * length, size: length,
      yaw: step.yaw, pitch: step.pitch, roll: step.roll, spin: step.spin || 0, shape: POSES[step.pose],
    })
    let index = steps.length - 1
    for (let i = 1; i < steps.length; i++) if (time < steps[i][0]) { index = i; break }
    const from = steps[index - 1], to = steps[index]
    const local = clamp((time - from[0]) / (to[0] - from[0]))
    return between(state(from), state(to), (EASE[to[2]] || easeInOut)(local))
  }

  get contactTime() {
    const steps = GREETINGS[this.settings.greeting] || GREETINGS.dab
    return steps[steps.length - 1][0]
  }

  /**
   * Starts the send. `replica` is the form as loose dots: `{ count, x, y, color }`, with
   * positions in dots and one [r, g, b] per dot. Call settle(true or false) when the
   * message has gone or failed; the greeting waits for it.
   */
  send(replica) {
    if (!this.mine || !this.panel) return false
    const { stage } = this
    this.outcome = null
    this.from = { ...this.mine }
    this.ready = this.greeting(0)
    const theirs = across(this.ready, stage.cols / 2)

    // The second hand, drawn once where it will stand, gives every dot its destination.
    const buffer = this.fit(1, theirs.size)
    const ox = Math.round(theirs.x - buffer.w / 2), oy = Math.round(theirs.y - buffer.h / 2)
    drawHand(this.hand, buffer, { ...theirs, x: theirs.x - ox, y: theirs.y - oy })
    const targets = []
    for (let y = 0; y < buffer.h; y++) {
      for (let x = 0; x < buffer.w; x++) {
        const tone = buffer.tone[y * buffer.w + x]
        if (tone > 0.018 && tone > bayer(x + ox, y + oy)) targets.push(x + ox, y + oy)
      }
    }
    let seed = 99
    const random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)
    const sources = Array.from({ length: replica.count }, (_, i) => i)
    for (let i = sources.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [sources[i], sources[j]] = [sources[j], sources[i]] }
    const landing = Array.from({ length: targets.length / 2 }, (_, i) => i)
    for (let i = landing.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [landing[i], landing[j]] = [landing[j], landing[i]] }

    const count = Math.max(sources.length, landing.length)
    const { panel } = this
    const pcx = (panel.x0 + panel.x1) / 2, pcy = (panel.y0 + panel.y1) / 2
    const dots = this.dots = {
      count, sx: new Float32Array(count), sy: new Float32Array(count), tx: new Float32Array(count), ty: new Float32Array(count),
      delay: new Float32Array(count), length: new Float32Array(count), a: new Float32Array(count), b: new Float32Array(count),
      from: new Uint8Array(count * 3), x: new Float32Array(count), y: new Float32Array(count), color: new Uint32Array(count),
    }
    const style = this.settings.breakup
    for (let i = 0; i < count; i++) {
      const source = sources[i % sources.length], target = landing[i % landing.length]
      dots.sx[i] = replica.x[source]; dots.sy[i] = replica.y[source]
      dots.tx[i] = targets[target * 2]; dots.ty[i] = targets[target * 2 + 1]
      dots.from.set(replica.color[source], i * 3)
      const a = dots.a[i] = random() * 2 - 1, b = dots.b[i] = random()
      const across = (dots.sx[i] - panel.x0) / (panel.x1 - panel.x0), down = (dots.sy[i] - panel.y0) / (panel.y1 - panel.y0)
      dots.delay[i] = style === 'crumble' ? 0.1 + 0.85 * (1 - down) + 0.15 * b
        : style === 'burst' ? 0.05 + 0.18 * b
          : style === 'swirl' ? 0.08 + 0.8 * (Math.atan2(dots.sy[i] - pcy, dots.sx[i] - pcx) / (Math.PI * 2) + 0.5) + 0.08 * b
            : 0.1 + 0.9 * across + 0.12 * b
      dots.length[i] = 1.05 + 0.3 * (a * 0.5 + 0.5)
    }
    this.landed = landing.length
    this.setMode('dissolve')
    return true
  }

  /** The message was sent (true) or could not be (false). */
  settle(sent) {
    this.outcome = sent
  }

  /** Jumps to the end of the animation, once the message is known to have gone. */
  skip() {
    if (this.outcome !== true || !['greet', 'bang', 'flight'].includes(this.mode)) return
    this.setMode('done')
    this.on.delivered?.()
  }

  /** Back to the hand at rest. */
  reset() {
    this.dots = null
    this.outcome = null
    this.path = null
    this.setMode(this.panel ? 'hold' : 'idle')
  }

  // A buffer big enough for a hand of this length.
  fit(index, size) {
    const side = Math.ceil(size * 1.42) + 6
    let buffer = this.buffers[index]
    if (buffer.tone.length < side * side) buffer = this.buffers[index] = handBuffer(side, side)
    buffer.w = buffer.h = side
    return buffer
  }

  // Draws one hand of the scene. `look` is passed on to the stage.
  drawHand(index, state, look) {
    const buffer = this.fit(index, state.size)
    const ox = Math.round(state.x - buffer.w / 2), oy = Math.round(state.y - buffer.h / 2)
    if (ox >= this.stage.cols || oy >= this.stage.rows || ox + buffer.w <= 0 || oy + buffer.h <= 0) return
    drawHand(this.hand, buffer, { ...state, x: state.x - ox, y: state.y - oy })
    if (look.lift) for (let i = 0, end = buffer.w * buffer.h; i < end; i++) buffer.depth[i] += look.lift
    this.stage.hand(buffer, ox, oy, look)
  }

  // Moves the loose dots to where they are `time` seconds into the break-up.
  moveDots(time) {
    const { dots, panel, colors } = this
    const style = this.settings.breakup
    const pcx = (panel.x0 + panel.x1) / 2, pcy = (panel.y0 + panel.y1) / 2
    for (let i = 0; i < dots.count; i++) {
      const u = clamp((time - dots.delay[i]) / dots.length[i])
      const sx = dots.sx[i], sy = dots.sy[i], tx = dots.tx[i], ty = dots.ty[i], a = dots.a[i], b = dots.b[i]
      if (u <= 0) {
        // Still part of the form. Dots that share a place with another are not drawn twice.
        dots.x[i] = sx; dots.y[i] = sy
        dots.color[i] = pixel([dots.from[i * 3], dots.from[i * 3 + 1], dots.from[i * 3 + 2]])
        continue
      }
      const e = easeInOut(u), arc = Math.sin(Math.PI * u)
      const dx = tx - sx, dy = ty - sy, far = Math.hypot(dx, dy) || 1
      let x = sx + dx * e, y = sy + dy * e
      if (style === 'crumble') {
        x += (-dy / far) * far * 0.1 * a * arc
        y += (16 + 30 * b) * arc ** 0.8 + (dx / far) * far * 0.1 * a * arc
      } else if (style === 'burst') {
        const ox = sx - pcx, oy = sy - pcy, out = Math.hypot(ox, oy) || 1
        const push = (22 + 60 * b) * arc ** 0.7
        x += ox / out * push; y += oy / out * push
      } else if (style === 'swirl') {
        x += (-dy / far) * far * (0.34 + 0.2 * b) * arc
        y += (dx / far) * far * (0.34 + 0.2 * b) * arc
      } else {
        x += (-dy / far) * far * 0.22 * a * arc
        y += (dx / far) * far * 0.22 * a * arc - 7 * arc * b
      }
      dots.x[i] = x + Math.sin(time * 9 + i) * 0.7 * arc
      dots.y[i] = y + Math.cos(time * 8 + i * 1.7) * 0.7 * arc
      const mix = clamp((u - 0.1) / 0.6)
      dots.color[i] = pixel(mixRgb([dots.from[i * 3], dots.from[i * 3 + 1], dots.from[i * 3 + 2]], colors.theirs, mix))
    }
    this.stage.dots(dots.x, dots.y, dots.color, dots.count)
  }

  /** Draws one frame. `seconds` is the time since the frame before. */
  frame(seconds) {
    const { stage, settings, colors } = this
    const step = Math.min(0.05, seconds)
    this.clock += step
    this.time += step * settings.speed / 100
    this.frames++
    const time = this.time
    if (!this.hand || !this.slot) return

    const pointer = this.pointer
    stage.begin()

    if (this.mode === 'idle' || this.mode === 'hold') {
      const target = this.mode === 'hold' && this.panel ? this.holdTarget() : this.restTarget()
      // The hand closes on wherever it should be, a share of the way each frame.
      const share = !this.mine || this.still ? 1 : 1 - Math.exp(-step * (this.mode === 'hold' ? 6.5 : 4.5))
      this.mine = this.mine ? between(this.mine, target, share) : target
      // The form hides what is behind it only once the hand has arrived at its edge.
      const settled = this.mode === 'hold' && Math.hypot(this.mine.x - target.x, this.mine.y - target.y) < target.size * 0.5
      const near = Math.hypot(pointer.x - this.mine.x, pointer.y - this.mine.y) < this.mine.size * 0.75
      pointer.amount += ((near && !this.still ? 1 : 0) - pointer.amount) * 0.16
      this.drawHand(0, this.mine, {
        color: colors.mine,
        panel: settled ? { ...this.panel, depth: target.plane } : null,
        pointer: { x: pointer.x, y: pointer.y, radius: 180 / CELL, amount: pointer.amount },
      })
      stage.flushHands()
      stage.end()
      return
    }

    const cx = stage.cols / 2, cy = stage.rows * 0.5
    const hover = (state, phase) => ({ ...state, y: state.y + Math.sin(this.clock * 2 + phase) * 1.6, roll: state.roll + Math.sin(this.clock * 1.4 + phase) * 2 })

    if (this.mode === 'dissolve' || this.mode === 'return') {
      // `at` runs forward while the form breaks up, and backward if it has to come back.
      const at = this.mode === 'dissolve' ? time : DISSOLVE - time * 1.7
      const home = this.mode === 'return' && this.panel ? this.holdTarget() : this.from
      this.mine = between(home, this.ready, easeInOut(clamp((at - 0.15) / 1.2)))
      this.drawHand(0, this.mine, { color: colors.mine })
      stage.flushHands()
      this.moveDots(at)
      stage.end()
      if (this.mode === 'dissolve' && time >= DISSOLVE) this.setMode(this.outcome === false ? 'return' : this.outcome ? 'greet' : 'wait')
      else if (this.mode === 'return' && at <= 0) {
        this.dots = null
        this.setMode('hold')
        this.on.restore?.()
      }
      return
    }

    if (this.mode === 'wait') {
      this.mine = this.ready
      this.drawHand(0, hover(this.ready, 0), { color: colors.mine })
      this.drawHand(1, hover(across(this.ready, cx), 2), { color: colors.theirs })
      stage.flushHands()
      stage.end()
      if (this.outcome === false) { this.time = 0; this.mode = 'return'; this.on.phase?.('return') }
      else if (this.outcome) this.setMode('greet')
      return
    }

    if (this.mode === 'greet') {
      const mine = this.greeting(time)
      this.mine = mine
      this.drawHand(0, mine, { color: colors.mine })
      this.drawHand(1, across(mine, cx), { color: colors.theirs, lift: mine.size * 0.04 })
      stage.flushHands()
      stage.end()
      if (time >= this.contactTime) this.setMode('bang')
      return
    }

    if (this.mode === 'bang') {
      const reach = Math.hypot(stage.cols, stage.rows) / 2
      const length = this.reach
      // The whole picture jolts, less and less.
      const jolt = settings.shake / 100 * 5 * Math.exp(-time * 4.5)
      const jx = Math.round(Math.sin(this.frames * 12.9898) * jolt), jy = Math.round(Math.cos(this.frames * 78.233) * jolt)
      const meet = this.greeting(this.contactTime)
      // After contact the hands press in, then tremble where they are.
      const press = Math.sin(clamp(time / 0.25) * Math.PI) * 0.03 * length
      const mine = { ...meet, x: meet.x - press + jx, y: meet.y + jy }
      const flash = time < 0.09
      const swell = clamp((time - 1.05) / 0.5)
      if (flash) stage.backdrop({ ground: 1 }, { ...colors, ground: colors.light })
      else {
        const grown = easeOut(clamp((time - 0.09) / 0.4))
        stage.backdrop({
          clouds: 1,
          rays: settings.bang === 'flash' ? null : { x: cx + jx, y: cy + jy, reach: grown * reach * 1.15, gain: (settings.bang === 'ring' ? 0.9 : 1.7) - time * 0.35 },
          ring: settings.bang === 'ring' ? { x: cx + jx, y: cy + jy, radius: (time - 0.09) * reach * 1.5, width: 3 + time * 5 } : null,
          // The heart of the light, behind the hands so that they stand out against it.
          spot: { x: cx + jx, y: cy + jy, radius: length * (0.34 + 0.3 * easeOut(clamp(time / 0.3)) + 0.025 * Math.sin(time * 40)), soft: length * 0.34 },
        }, colors)
      }
      // As in the picture this is drawn from: one figure dark, one light, each with a bright edge.
      this.drawHand(0, mine, { color: DARK, solid: true, outline: flash ? null : colors.light })
      this.drawHand(1, across({ ...mine, x: mine.x - jx * 2 }, cx), { color: flash ? DARK : colors.theirs, solid: true, outline: flash ? null : DARK, lift: length * 0.04 })
      stage.flushHands()
      // Then the light comes forward and swells until nothing else is left.
      stage.glare({
        core: swell > 0 ? { x: cx + jx, y: cy + jy, radius: swell * swell * reach * 1.25, soft: 6 + swell * 30 } : null,
        white: time > 1.55 ? 1 : 0,
      }, colors.light)
      stage.end()
      if (time >= BANG) this.setMode('flight')
      return
    }

    if (this.mode === 'flight') {
      const reach = Math.hypot(stage.cols, stage.rows)
      const length = Math.max(2.5, settings.flight)
      if (!this.path) {
        const logo = this.on.logo?.() || { x: 60, y: 42 }
        this.logo = { x: logo.x / CELL, y: logo.y / CELL }
        this.path = flightPath(settings.path, stage.cols, stage.rows, this.logo)
      }
      this.wings ||= createWings(settings.wings)
      const arrive = length - 0.6 // the last moments are spent going into the logo
      const along = easeInOut(clamp((time - 0.2) / (arrive - 0.2)))
      const place = this.path.at(along)
      const entering = clamp((time - arrive) / 0.6)
      // The white of the bang draws in to a disc that follows the butterfly.
      const drawn = easeOut(clamp(time / 1.1))
      const radius = lerp(reach, settings.spotlight / CELL, drawn) * (1 - easeIn(entering))
      stage.backdrop({
        ground: settings.backdrop === 'theme' ? 1 : 0,
        spot: radius > 0.5 ? { x: lerp(place.x, this.logo.x, entering), y: lerp(place.y, this.logo.y, entering), radius, soft: 7 } : null,
      }, colors)
      // A few wing beats, then a glide with the wings held open, and again.
      const glide = clamp(Math.sin(time * 2.1 - 0.6) * 1.6 + 0.2)
      this.beat = (this.beat || 0) + step * settings.speed / 100 * Math.PI * 2 * lerp(3.4, 1.2, glide)
      const open = lerp(0.5 + 0.5 * Math.cos(this.beat), 0.94, glide * 0.85)
      const span = Math.max(8, settings.wingSize / CELL * (1 - 0.8 * easeIn(entering)))
      const picture = this.wings.draw(span, place.heading, open)
      stage.sprite(picture.data, picture.side, picture.side, Math.round(place.x - picture.side / 2), Math.round(place.y - picture.side / 2),
        { bright: colors.mine, dark: DARK }, 1 - entering)
      stage.end()
      if (time >= length) {
        this.setMode('done')
        this.on.delivered?.()
      }
      return
    }

    // 'done': the screen stays covered until the page underneath has changed.
    stage.backdrop({ ground: settings.backdrop === 'theme' ? 1 : 0 }, colors)
    stage.end()
  }
}
