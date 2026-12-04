// How the hands move: weight, follow-through, and the greetings themselves.
//
// A hand is never placed directly. Each frame the director says where a hand should be, and a
// Follower takes it there on springs: the wrist arrives first, the turn of the hand a moment
// later, and the fingers last, one after another. That lag is most of what makes a drawn hand
// look like it has weight.
import { FINGERS, mixPose, POSES } from './handRig.js'

const clamp = (value, low = 0, high = 1) => Math.min(high, Math.max(low, value))
const lerp = (a, b, amount) => a + (b - a) * amount
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const easeOut = (t) => 1 - (1 - t) ** 3
const easeIn = (t) => t * t * t
// A swing gathers speed all the way in, but not so late that the eye misses the travel.
const EASE = { in: easeIn, out: easeOut, inout: easeInOut, swing: (t) => t ** 2.2 }

const MOVES = ['x', 'y', 'size'], TURNS = ['yaw', 'pitch', 'roll', 'spin']
const TICK = 1 / 120

/** How quickly a hand follows, by situation: springs for its place, its turn and its fingers. */
export const PACE = {
  rest: { move: 30, turn: 24, fingers: 70 },
  hold: { move: 105, turn: 80, fingers: 190 },
  travel: { move: 52, turn: 40, fingers: 150 },
  greet: { move: 900, turn: 480, fingers: 560 },
}

/** A hand that follows where it is told to be. */
export class Follower {
  /** `order` lists the fingers (0 thumb to 4 pinky) from the first to move to the last. */
  constructor(order = [1, 2, 3, 4, 0]) {
    this.order = order
    this.now = null // where the hand is
    this.speed = null
  }

  get ready() { return !!this.now }

  /** Puts the hand exactly where `state` says, at rest. */
  snap(state) {
    this.now = { ...state, shape: mixPose(state.shape, state.shape, 0) }
    this.speed = { shape: mixPose(POSES.open, POSES.open, 0) }
    for (const key of [...MOVES, ...TURNS]) this.speed[key] = 0
  }

  forget() { this.now = null }

  /**
   * Moves toward `target` for `seconds`. `pace` is one of PACE. Anything named in `exact`
   * ('move', 'turn') is not sprung: the hand is simply put there.
   */
  step(target, seconds, pace, exact = []) {
    if (!this.now) return this.snap(target)
    const { now, speed } = this
    for (let left = Math.min(0.1, seconds); left > 1e-6; left -= TICK) {
      const tick = Math.min(TICK, left)
      const spring = (value, rate, wanted, stiffness, damping) => {
        const pull = stiffness * (wanted - value) - 2 * damping * Math.sqrt(stiffness) * rate
        const next = rate + pull * tick
        return [value + next * tick, next]
      }
      for (const key of MOVES) [now[key], speed[key]] = spring(now[key], speed[key], target[key], pace.move, 0.8)
      for (const key of TURNS) [now[key], speed[key]] = spring(now[key], speed[key], target[key], pace.turn, 0.68)
      FINGERS.forEach((finger, index) => {
        // Later fingers are slower to answer, so a hand closes or opens in a ripple.
        const stiffness = pace.fingers * (1 - 0.5 * this.order.indexOf(index) / 4)
        for (let joint = 0; joint < 4; joint++) {
          [now.shape[finger][joint], speed.shape[finger][joint]] = spring(now.shape[finger][joint], speed.shape[finger][joint],
            target.shape[finger][joint], stiffness, joint === 3 ? 0.8 : 0.58)
        }
      })
    }
    if (exact.includes('move')) for (const key of MOVES) { now[key] = target[key]; speed[key] = 0 }
    if (exact.includes('turn')) for (const key of TURNS) { now[key] = target[key]; speed[key] = 0 }
  }

  /** The hand as it is now, ready to draw. */
  get state() {
    return this.now && { ...this.now, shape: this.now.shape }
  }
}

// One rise and fall, `length` long.
const bump = (time, length) => (time <= 0 || time >= length ? 0 : Math.sin(Math.PI * time / length) ** 2)

/**
 * A pose with life in it: every finger drifts a little on its own, and now and then the
 * fingers ripple, little finger first. `amount` scales it all; `ripple` is seconds between ripples.
 */
export function lively(shape, clock, seed = 0, amount = 1, ripple = 0) {
  const out = mixPose(shape, shape, 0)
  FINGERS.forEach((finger, index) => {
    const drift = amount * (3.2 * Math.sin(clock * (0.62 + 0.11 * index) + seed + index * 1.7) + 1.6 * Math.sin(clock * 1.7 + seed * 2 + index))
    out[finger][0] += drift
    out[finger][1] += drift * 0.6
    out[finger][3] += amount * 1.2 * Math.sin(clock * 0.5 + index * 2.1 + seed)
  })
  if (ripple > 0 && amount > 0) rippled(out, (clock + seed) % ripple, Math.min(1, amount))
  return out
}

/** Adds a ripple of the fingers, `time` seconds after it started, to `shape` itself. */
export function rippled(shape, time, amount = 1) {
  for (let index = 1; index < 5; index++) {
    const wave = bump(time - 0.1 * (4 - index), 0.5) * amount
    shape[FINGERS[index]][0] += 26 * wave
    shape[FINGERS[index]][1] += 20 * wave
    shape[FINGERS[index]][2] += 10 * wave
  }
  return shape
}

/** Adds a drum of the fingers on a surface, `time` seconds after it started, to `shape` itself. */
export function drummed(shape, time, amount = 1) {
  for (let index = 1; index < 5; index++) {
    const lift = bump(time - 0.085 * (4 - index), 0.2) * amount
    shape[FINGERS[index]][0] -= 20 * lift
    shape[FINGERS[index]][1] -= 8 * lift
  }
  return shape
}

// The greetings, for the hand on the right; the other mirrors it.
//
// `steps` lead up to the moment the hands touch. Each is a time, where the hand is (`dx`, `dy`:
// its distance from the meeting point, in hand lengths), how it is turned, its pose, how it
// eases in from the step before, and how far its path bows out to one side on the way.
// Every greeting opens the same way: the two hands notice each other.
// `after` is what the hand does once they have touched, by seconds since.
const hello = (ready) => [
  [0, ready],
  [0.22, { ...ready, dx: ready.dx - 0.03, dy: ready.dy + 0.03, pitch: ready.pitch - 13, yaw: ready.yaw - 6 }, 'inout'],
  [0.46, ready, 'inout'],
]
const settle = (time, length) => easeOut(clamp(time / length))
// A knock: out and back, dying away.
const knock = (time, size) => size * Math.exp(-time * 9) * Math.sin(time * 27)

const GREETINGS = {
  // A clasp at an angle, thumbs hooked, and held.
  dab: {
    steps: [
      ...hello({ dx: 1.12, dy: 0, yaw: -22, pitch: -6, roll: 22, pose: 'reach' }),
      [1.02, { dx: 1.46, dy: 0.34, yaw: -58, pitch: 14, roll: -46, pose: 'open' }, 'inout', 0.16],
      [1.44, { dx: 0.17, dy: -0.03, yaw: -36, pitch: -8, roll: 44, pose: 'reach' }, 'swing', -0.22],
    ],
    after: (time, last) => ({
      ...last, pose: 'clasp',
      dx: last.dx + knock(time, 0.07) - 0.02 * settle(time, 0.4),
      dy: last.dy - 0.09 * settle(time, 1.5),
      roll: last.roll + 9 * settle(time, 0.6) + 2.5 * Math.sin(time * 5) * Math.exp(-time),
      pitch: last.pitch - 6 * settle(time, 0.8),
    }),
  },
  // Palm to palm, then pumped up and down.
  shake: {
    steps: [
      ...hello({ dx: 1.12, dy: 0, yaw: 6, pitch: -4, roll: 60, pose: 'reach' }),
      [0.76, { dx: 1.26, dy: 0.08, yaw: 0, pitch: -10, roll: 48, pose: 'open' }, 'inout'],
      [1.3, { dx: 0.3, dy: 0, yaw: 14, pitch: 0, roll: 90, pose: 'reach' }, 'inout', -0.1],
    ],
    after: (time, last) => {
      const pump = Math.sin(time * Math.PI * 2 * 2.3) * Math.exp(-time * 1.15) * smoothstep(time / 0.12)
      return { ...last, pose: 'clasp', dx: last.dx + knock(time, 0.03), dy: last.dy + 0.17 * pump, roll: last.roll - 7 * pump, pitch: 4 * pump }
    },
  },
  // Knuckles together, then the hands burst open and fall back.
  bump: {
    steps: [
      ...hello({ dx: 1.12, dy: 0, yaw: -50, pitch: 30, roll: 0, pose: 'reach' }),
      [1.02, { dx: 1.5, dy: 0.1, yaw: -98, pitch: 78, roll: -12, pose: 'fist' }, 'inout', 0.08],
      [1.38, { dx: 0.3, dy: 0, yaw: -90, pitch: 90, roll: 0, pose: 'fist' }, 'swing', -0.05],
    ],
    after: (time, last) => {
      const away = settle(time - 0.1, 0.7)
      return {
        ...last, pose: time < 0.1 ? 'fist' : 'open',
        dx: last.dx + knock(time, 0.05) + 0.42 * away, dy: last.dy - 0.12 * away,
        yaw: last.yaw + 46 * away, pitch: last.pitch - 62 * away, roll: last.roll - 24 * away,
      }
    },
  },
  // A slap, high, that throws both hands back.
  five: {
    steps: [
      ...hello({ dx: 1.12, dy: 0, yaw: -30, pitch: -6, roll: 10, pose: 'reach' }),
      [1.02, { dx: 1.48, dy: -0.34, yaw: -22, pitch: 16, roll: -38, pose: 'open' }, 'inout', -0.12],
      [1.4, { dx: 0.2, dy: -0.04, yaw: -52, pitch: -4, roll: 10, pose: 'flat' }, 'swing', 0.14],
    ],
    after: (time, last) => {
      const away = settle(time, 0.5)
      return {
        ...last, pose: 'open',
        dx: last.dx + 0.3 * away + knock(time, 0.04), dy: last.dy + 0.06 * away,
        yaw: last.yaw + 16 * away, pitch: last.pitch + 14 * Math.exp(-time * 5) * Math.sin(time * 16), roll: last.roll - 14 * away,
      }
    },
  },
}
function smoothstep(t) { const c = clamp(t); return c * c * (3 - 2 * c) }

const NUMBERS = ['dx', 'dy', 'yaw', 'pitch', 'roll']

/** When, in seconds from its start, the hands of this greeting touch. */
export function contactOf(name) {
  const steps = (GREETINGS[name] || GREETINGS.dab).steps
  return steps[steps.length - 1][0]
}

/**
 * Where the right-hand hand should be `time` seconds into a greeting:
 * `{ dx, dy, yaw, pitch, roll, shape }`. It carries on past the moment of contact.
 */
export function greetingAt(name, time) {
  const greeting = GREETINGS[name] || GREETINGS.dab
  const steps = greeting.steps, last = steps[steps.length - 1]
  let step
  if (time >= last[0]) step = greeting.after(time - last[0], last[1])
  else {
    let index = 1
    while (time >= steps[index][0]) index++
    const from = steps[index - 1], to = steps[index]
    const amount = (EASE[to[2]] || easeInOut)(clamp((time - from[0]) / (to[0] - from[0])))
    step = { shape: mixPose(POSES[from[1].pose], POSES[to[1].pose], amount) }
    for (const key of NUMBERS) step[key] = lerp(from[1][key], to[1][key], amount)
    // The path bows out to one side of the straight line between the two steps.
    if (to[3]) {
      const bow = Math.sin(Math.PI * amount) * to[3]
      step.dx += -(to[1].dy - from[1].dy) * bow
      step.dy += (to[1].dx - from[1].dx) * bow
    }
  }
  if (!step.shape) step.shape = POSES[step.pose]
  return step
}
