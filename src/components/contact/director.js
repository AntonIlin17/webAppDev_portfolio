// The director: decides, frame by frame, what the stage shows.
//
// At rest it floats one hand beside the address. When the form opens, that hand takes hold of
// the form's edge. When a message is sent, the form breaks into dots that gather into a second
// hand; the two greet each other; light fills the screen; and a butterfly carries the message
// up to the logo.
//
// Distances here are in dots (see CELL in stage.js) and times in seconds.
import { drawHand, handBuffer, mixPose, POSES } from './handRig.js'
import { contactOf, drummed, Follower, greetingAt, lively, PACE, rippled } from './handMotion.js'
import { bayer, CELL, mixRgb, pixel, rgb } from './stage.js'
import { carrierRate, createWings, flightPath, flightPlan } from './wings.js'
import { Grains } from '../portfolio/grains.js'
import { grainParams, grainy } from '../portfolio/physics.js'
import { theme } from '../portfolio/theme.js'

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const lerp = (a, b, amount) => a + (b - a) * amount
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const easeOut = (t) => 1 - (1 - t) ** 3
const easeIn = (t) => t * t * t

// The same hand as the person opposite would hold it: turned half way round the vertical.
const across = (hand, centre) => ({ ...hand, x: 2 * centre - hand.x, yaw: hand.yaw + 180, spin: -hand.spin })

// How the hand takes hold of the form. `out` is how far the palm sits beyond the edge, and
// `plane` how far in front of the palm the form's surface is, both as a share of the hand's
// length. `away` is the way the hand draws back when it lets go.
const GRIPS = {
  fingers: { edge: 'right', yaw: -135, pitch: -16, roll: -90, spin: 0, out: 0.19, plane: 0.01, away: [1, -0.2] },
  thumb: { edge: 'right', yaw: -30, pitch: 0, roll: 90, spin: 0, out: 0.24, plane: 0.045, away: [1, -0.2] },
  top: { edge: 'top', yaw: -135, pitch: -16, roll: -90, spin: 90, out: 0.19, plane: 0.01, away: [0.2, -1] },
  under: { edge: 'bottom', yaw: -135, pitch: -16, roll: -90, spin: -90, out: 0.19, plane: 0.01, away: [0.2, 1] },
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
    this.grains = null // the dots the pointer has loosened from my hand (see grains.js)
    this.me = new Follower([1, 2, 3, 4, 0]) // the hand that is always on the page: index finger leads
    this.you = new Follower([4, 3, 2, 1, 0]) // the hand made from the form: little finger leads
    this.squeeze = 0 // a brief tightening of the grip, each time something is typed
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

  /** Where my hand is now, or null before it has been drawn. */
  get mine() { return this.me.state }

  /** The window changed size: the hand is put straight where it belongs. */
  forget() { this.me.forget(); this.grains = null }

  /** Something was typed into the form: the hand holding it tightens for a moment. */
  nudge() { this.squeeze = 1 }

  setMode(mode) {
    if (this.mode === mode) return
    // Loose grains belong to the hand at rest: once the animation starts, the hand is whole.
    if (mode !== 'idle' && mode !== 'hold') this.grains?.clear()
    this.mode = mode
    this.time = 0
    this.on.phase?.(mode)
  }

  /** The form opened (a rectangle in dots) or closed (null). */
  setPanel(panel) {
    this.panel = panel
    if (this.mode === 'idle' && panel) { this.reaching = true; this.setMode('hold') }
    else if (this.mode === 'hold' && !panel) this.setMode('idle')
  }

  // The length of a hand during the greeting: sized to the window.
  get reach() {
    return clamp(Math.min(this.stage.cols * 0.23, this.stage.rows * 0.46), Math.min(60, this.stage.cols * 0.4), 140) * this.settings.greetSize / 100
  }

  restTarget() {
    const { slot, settings, clock, pointer } = this
    const sway = this.still ? 0 : settings.sway / 100
    const size = Math.min(slot.w, slot.h) * 0.9 * settings.idleSize / 100
    const x = slot.x + slot.w / 2, y = slot.y + slot.h / 2
    // The hand turns a little toward the pointer, as if it were watching it.
    const seen = pointer.x > -900 && sway > 0
    const lookX = seen ? clamp((pointer.x - x) / (this.stage.cols * 0.45), -1, 1) : 0
    const lookY = seen ? clamp((pointer.y - y) / (this.stage.rows * 0.45), -1, 1) : 0
    return {
      x: x + Math.sin(clock * 0.5) * 1.6 * sway + lookX * 1.5,
      y: y + Math.sin(clock * 0.8) * 2.6 * sway + lookY * 1.2,
      size: size * (1 + 0.012 * Math.sin(clock * 0.66) * sway),
      yaw: settings.idleYaw + Math.sin(clock * 0.45) * 8 * sway + lookX * 13 * Math.min(1, sway * 2),
      pitch: settings.idlePitch + Math.sin(clock * 0.6 + 1) * 5 * sway - lookY * 9 * Math.min(1, sway * 2),
      roll: settings.idleRoll + Math.sin(clock * 0.37 + 2) * 3.5 * sway,
      spin: 0,
      shape: lively(mixPose(POSES[settings.idlePose] || POSES.reach, POSES.open, 0.1), clock, 0, sway * 1.4, 9),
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
    // The grip breathes, tightens when something is typed, and now and then the fingers drum.
    const shape = mixPose(POSES.grip, POSES.clasp, 0.08 + 0.06 * breath + 0.3 * this.squeeze)
    if (!this.still) drummed(shape, (this.time - 2.4) % 6.5, 1)
    return {
      ...place, size, yaw: grip.yaw + breath * 1.5, pitch: grip.pitch - 3 * this.squeeze, roll: grip.roll + breath, spin: grip.spin,
      shape, plane: grip.plane * size, away: grip.away,
    }
  }

  // Where the hand should be while it takes hold: it opens wide first, then closes on the edge.
  grabTarget() {
    const hold = this.holdTarget(), mine = this.me.state
    if (!mine || !this.reaching) return hold
    if (this.time < 0.16) return { ...mine, size: hold.size * 1.04, pitch: mine.pitch - 10, shape: POSES.open, plane: hold.plane }
    if (Math.hypot(mine.x - hold.x, mine.y - hold.y) < hold.size * 0.3) this.reaching = false
    return { ...hold, shape: mixPose(POSES.open, POSES.grip, 0.2) }
  }

  // A greeting's step, given in hand lengths from the meeting point, as a place on the stage.
  place(step) {
    const length = this.reach, cx = this.stage.cols / 2, cy = this.stage.rows * 0.5
    // On a narrow window the hands stay on it: they draw back no further than its edge.
    const room = Math.max(0.5, (cx - length * 0.42) / length)
    return {
      x: cx + Math.min(step.dx, room) * length, y: cy + step.dy * length, size: length,
      yaw: step.yaw, pitch: step.pitch, roll: step.roll, spin: 0, shape: step.shape,
    }
  }

  // Where the right-hand hand should be at `time` seconds into the greeting.
  greeting(time) {
    return this.place(greetingAt(this.settings.greeting, time))
  }

  get contactTime() {
    return contactOf(this.settings.greeting)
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
    // Letting go: the hand opens and draws back from the edge before it moves off.
    const hold = this.holdTarget()
    this.from = { ...this.mine, x: this.mine.x + hold.away[0] * hold.size * 0.16, y: this.mine.y + hold.away[1] * hold.size * 0.16,
      pitch: this.mine.pitch - 8, shape: POSES.open }
    this.you.forget()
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
    this.plan = null
    this.me.forget()
    this.you.forget()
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

    this.squeeze *= Math.exp(-step * 7)
    if (this.mode === 'idle' || this.mode === 'hold') {
      const holding = this.mode === 'hold' && this.panel
      const target = holding ? this.grabTarget() : this.restTarget()
      if (this.still) this.me.snap(target)
      else this.me.step(target, step, holding ? PACE.hold : PACE.rest)
      const mine = this.me.state
      // The form hides what is behind it only once the hand has arrived at its edge.
      const settled = holding && !this.reaching
      const near = Math.hypot(pointer.x - mine.x, pointer.y - mine.y) < mine.size * 0.75
      pointer.amount += ((near && !this.still ? 1 : 0) - pointer.amount) * 0.16
      // Under the pointer the dots come loose as grains, or scatter as they used to (physics.js).
      const loose = grainy() && !this.still
      this.drawHand(0, mine, {
        color: colors.mine,
        panel: settled ? { ...this.panel, depth: target.plane } : null,
        pointer: loose ? null : { x: pointer.x, y: pointer.y, radius: 180 / CELL, amount: pointer.amount },
      })
      let grains = null
      if (loose && (this.grains || near)) {
        grains = this.grains ||= new Grains(stage.cols, stage.rows, { px: CELL })
        grains.step(step, { x: pointer.x, y: pointer.y, inside: near }, grainParams('hand'), (x0, y0, x1, y1) => stage.inkIn(x0, y0, x1, y1))
        stage.lift(grains.cell, grains.count)
      } else if (!loose) this.grains = null
      stage.flushHands()
      // Grains pass behind the form, as the hand does.
      if (grains?.lights.length) stage.lit(grains.lights)
      if (grains?.count) stage.dots(grains.x, grains.y, grains.color, grains.count, settled ? this.panel : null)
      if (grains?.motes.count) stage.dots(grains.motes.x, grains.motes.y, grains.motes.color, grains.motes.count, settled ? this.panel : null)
      stage.end()
      return
    }

    const cx = stage.cols / 2, cy = stage.rows * 0.5
    // A hand that is waiting: it floats, and its fingers are never quite still.
    const waiting = (state, seed) => ({
      ...state, y: state.y + Math.sin(this.clock * 2 + seed) * 1.6, roll: state.roll + Math.sin(this.clock * 1.4 + seed) * 2,
      shape: lively(state.shape, this.clock, seed, 1.2),
    })

    if (this.mode === 'dissolve' || this.mode === 'return') {
      // `at` runs forward while the form breaks up, and backward if it has to come back.
      const at = this.mode === 'dissolve' ? time : DISSOLVE - time * 1.7
      const target = this.mode === 'return' && this.panel ? this.holdTarget() : at < 0.3 ? this.from : waiting(this.ready, 0)
      this.me.step(target, step, this.mode === 'return' ? PACE.hold : PACE.travel)
      this.drawHand(0, this.me.state, { color: colors.mine })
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

    // From here on there are two hands. The second starts exactly where the dots gathered.
    if (!this.you.ready) this.you.snap(across(this.ready, cx))

    if (this.mode === 'wait') {
      this.me.step(waiting(this.ready, 0), step, PACE.travel)
      this.you.step(waiting(across(this.ready, cx), 2), step, PACE.travel)
      this.drawHand(0, this.me.state, { color: colors.mine })
      this.drawHand(1, this.you.state, { color: colors.theirs })
      stage.flushHands()
      stage.end()
      if (this.outcome === false) { this.time = 0; this.mode = 'return'; this.on.phase?.('return') }
      else if (this.outcome) this.setMode('greet')
      return
    }

    if (this.mode === 'greet' || this.mode === 'bang') {
      const contact = this.contactTime, banging = this.mode === 'bang'
      const since = banging ? contact + time : time
      const mine = this.greeting(since)
      // The other hand is a breath behind until the two meet, and its new fingers flex first.
      const theirs = across(this.greeting(since - 0.045 * Math.sin(Math.PI * clamp(since / contact))), cx)
      if (since < 0.75) theirs.shape = rippled(mixPose(theirs.shape, theirs.shape, 0), since - 0.05, 1)
      // The wrist is put where the greeting says, so the hands meet on time; the turn of the
      // hand and the fingers follow on springs, which is what gives the contact its weight.
      this.me.step(mine, step, PACE.greet, ['move'])
      this.you.step(theirs, step, PACE.greet, ['move'])

      if (!banging) {
        this.drawHand(0, this.me.state, { color: colors.mine })
        this.drawHand(1, this.you.state, { color: colors.theirs, lift: mine.size * 0.04 })
        stage.flushHands()
        stage.end()
        if (time >= contact) this.setMode('bang')
        return
      }

      const reach = Math.hypot(stage.cols, stage.rows) / 2
      const length = this.reach
      // The whole picture jolts, less and less.
      const jolt = settings.shake / 100 * 5 * Math.exp(-time * 4.5)
      const jx = Math.round(Math.sin(this.frames * 12.9898) * jolt), jy = Math.round(Math.cos(this.frames * 78.233) * jolt)
      // The hands strain against each other for as long as the light lasts.
      const strain = (1 - Math.exp(-time * 3)) * 0.012 * length
      const tremble = (seed) => Math.sin(time * 47 + seed) * strain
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
      const me = this.me.state, you = this.you.state
      this.drawHand(0, { ...me, x: me.x + jx + tremble(0), y: me.y + jy + tremble(2) }, { color: DARK, solid: true, outline: flash ? null : colors.light })
      this.drawHand(1, { ...you, x: you.x - jx + tremble(4), y: you.y + jy + tremble(1) },
        { color: flash ? DARK : colors.theirs, solid: true, outline: flash ? null : DARK, lift: length * 0.04 })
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
      const wingSpan = settings.wingSize / CELL
      this.wings ||= createWings(settings.wings)
      if (!this.plan) {
        const logo = this.on.logo?.() || { x: 60, y: 42 }
        this.logo = { x: logo.x / CELL, y: logo.y / CELL }
        this.plan = flightPlan(flightPath(settings.path, stage.cols, stage.rows, this.logo), {
          duration: length - 0.2, beat: settings.wingBeat, glide: settings.glide / 100, flutter: settings.flutter / 100,
          span: wingSpan, rate: carrierRate(settings.wings),
        })
      }
      const flying = this.plan.at(time - 0.2)
      const entering = clamp((time - (length - 0.6)) / 0.6) // the last moments are spent going into the logo
      // The white of the bang draws in to a pool of light that follows the carrier.
      const drawn = easeOut(clamp(time / 1.1))
      const radius = lerp(reach, settings.spotlight / CELL, drawn) * (1 - easeIn(entering))
      const feather = clamp(radius * 0.42, 5, 22) * settings.edge / 100
      stage.spotlight({
        x: lerp(flying.spotX, this.logo.x, entering), y: lerp(flying.spotY, this.logo.y, entering),
        radius, feather, dim: drawn, page: settings.backdrop !== 'theme',
      }, colors)
      // It looks a little larger the higher it flies, and shrinks into the logo at the end.
      const span = Math.max(8, wingSpan * (1 + 0.14 * (flying.height - 0.5)) * (1 - 0.78 * easeIn(entering)))
      stage.flyer(this.wings.draw({ ...flying, size: span }), flying.x, flying.y,
        { dark: DARK, mid: colors.mine, pale: mixRgb(colors.mine, colors.light, 0.76) },
        { fade: 1 - entering, shadow: settings.shadow / 100 * drawn })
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
