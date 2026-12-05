// Lightning: a strike in two parts, as the real thing is.
//
// First the leaders: from the pointer a few dim, jagged lines creep out toward different
// places, more of them with more force, forking as they go. Then, the moment a leader gets
// where it was going, the return stroke: the whole of that channel flashes white from its far
// end back to the pointer, thicker than the leader was, and often flashes once more. The flash
// lights the picture round it, throws sparks from the far end and leaves a glow on the bare
// ground. The channel cools from white through blue and violet, leaves a scorched trace for a
// moment, and is the picture again.
import { clamp, FALL, hash, LOOSE, shade, SPARK, tone } from '../grainTools.js'

const SPEED = 1700 // how fast a leader grows, in pixels a second
const PIECE = 3 // the length of each straight piece of it, in dots
const GLOW = 0.5 // seconds a channel takes to cool, before `wait`
const BACK = 0.05 // seconds the return stroke takes to run the length of a channel
const BLUE = tone(196, 210, 255) // the light of the flash

/**
 * A strike at `x`, `y`. `heading` is the way the pointer is going, or null for all round.
 * Returns the number of channels it sent out.
 */
export function strike(sim, x, y, power, heading, params, kind) {
  const memo = sim.memo, range = sim.span(params, kind.reach)
  if (range < 4) return 0
  const bolts = memo.bolts ??= [], strokes = memo.strokes ??= new Map()
  const moment = sim.seed + sim.ticks * 37
  // More force, more places it goes to at once.
  const count = clamp(Math.round(1.5 + 2.5 * params.force + hash(2, moment) - 0.5), 2, 8)
  const fan = heading == null ? 6.283 : 2.9, first = heading ?? hash(1, moment) * 6.283
  for (let k = 0; k < count; k++) {
    // Shared out round the fan, so no two go the same way.
    const angle = first + ((k + 0.5) / count - 0.5) * fan + (hash(k + 5, moment) - 0.5) * fan / count * 0.9
    const far = range * power * (0.5 + 0.5 * hash(k + 9, moment))
    const id = memo.next = (memo.next || 0) + 1
    strokes.set(id, { at: 0, again: 0, x, y, tipX: x, tipY: y, power: power * (0.75 + 0.25 * hash(k + 13, moment)), lead: k === 0, live: 0, born: sim.time })
    bolts.push({ id, x, y, angle, toward: angle, left: far, far, level: 1, forks: 0, from: 0, path: [] })
  }
  memo.struck = sim.time
  return count
}

// The return stroke of channel `id`, which has just reached `x`, `y`.
function land(sim, id, x, y, path) {
  const { cols, rows, memo } = sim, stroke = memo.strokes.get(id)
  if (!stroke || stroke.at) return
  const roll = sim.seed + id * 131
  stroke.at = sim.time
  stroke.tipX = x; stroke.tipY = y
  if (hash(1, roll) < 0.65) stroke.again = sim.time + 0.07 + 0.07 * hash(2, roll)
  // The stroke is thicker than the leader that found the way for it.
  for (let n = 0; n < path.length; n += 2) {
    const cell = path[n], cx = cell % cols, cy = (cell / cols) | 0
    for (const [dx, dy] of [[1, 0], [0, 1]]) {
      if (cx + dx < cols && cy + dy < rows && sim.askable(cell + dx + dy * cols)) sim.note(cell + dx + dy * cols, 1, id, path[n + 1])
    }
  }
  // Sparks, thrown from where it landed.
  const sparks = memo.sparks ??= [], unit = 1 / sim.px
  for (let k = 0, most = 4 + Math.floor(hash(3, roll) * 5 * stroke.power); k < most && sparks.length < 160; k++) {
    const angle = hash(k + 4, roll) * 6.283, speed = (60 + 260 * hash(k + 20, roll)) * unit
    sparks.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 60 * unit, age: 0, life: 0.18 + 0.4 * hash(k + 40, roll) })
  }
  ;(memo.ended ??= []).push({ x, y, power: stroke.power })
}

/** Moves the leaders on. What reached its end this frame is left in `memo.ended`: { x, y, power }. */
export function grow(sim, dt, params, kind) {
  const { cols, rows, memo, seed } = sim
  const bolts = memo.bolts ??= []
  memo.strokes ??= new Map()
  ;(memo.ended ??= []).length = 0
  const step = SPEED / sim.px * dt, jag = 1.3 * (0.4 + 0.6 * params.ragged)
  const range = sim.span(params, kind.reach), eager = clamp(params.force, 0.3, 3)
  let piece = 0
  for (let n = bolts.length - 1; n >= 0; n--) {
    const bolt = bolts[n]
    if (!memo.strokes.get(bolt.id) || memo.strokes.get(bolt.id).at) { bolts.splice(n, 1); continue } // its channel has already flashed
    for (let left = step; left > 0; left -= PIECE) {
      const roll = seed + (sim.ticks * 13 + n * 101 + piece++) * 7
      // It veers, but keeps coming back to the way it set out.
      bolt.angle += (hash(1, roll) - 0.5) * jag + (bolt.toward - bolt.angle) * 0.3
      const toX = bolt.x + Math.cos(bolt.angle) * PIECE, toY = bolt.y + Math.sin(bolt.angle) * PIECE
      const along = bolt.level === 1 ? 1 - bolt.left / bolt.far : bolt.from
      for (let part = 0; part <= PIECE * 2; part++) {
        const x = Math.round(bolt.x + (toX - bolt.x) * part / (PIECE * 2)), y = Math.round(bolt.y + (toY - bolt.y) * part / (PIECE * 2))
        if (x < 0 || x >= cols || y < 0 || y >= rows) continue
        const cell = y * cols + x
        // A dot is noted with the channel it belongs to and how far along that it is.
        if (sim.askable(cell)) sim.note(cell, bolt.level, bolt.id, along)
        if (bolt.level === 1) bolt.path.push(cell, along)
      }
      bolt.x = toX; bolt.y = toY
      bolt.left -= PIECE * (0.8 + 0.4 * hash(2, roll))
      if (bolt.level > 0.3 && bolt.forks < 3 && bolts.length < 60 && hash(3, roll) < 0.07 + 0.05 * eager) {
        const turn = (hash(4, roll) < 0.5 ? -1 : 1) * (0.5 + 0.6 * hash(5, roll)), far = Math.min(bolt.left, range * 0.5) * (0.4 + 0.5 * hash(6, roll))
        bolts.push({ id: bolt.id, x: toX, y: toY, angle: bolt.angle + turn, toward: bolt.toward + turn, left: far, far, level: bolt.level * 0.6, forks: bolt.forks + 1, from: along, path: [] })
        bolt.forks++
      }
      const out = toX < -3 || toX > cols + 3 || toY < -3 || toY > rows + 3
      if (bolt.left <= 0 || out) {
        if (bolt.level === 1) land(sim, bolt.id, clamp(toX, 0, cols - 1), clamp(toY, 0, rows - 1), bolt.path)
        bolts.splice(n, 1)
        break
      }
    }
  }
}

export default {
  tune: { reach: 1.5, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0.35, spring: 30, damp: 1, turb: 0, plain: true },
  strike,
  grow,

  seek(sim, dt, params, kind) {
    const { pointer: p, memo, seed } = sim
    if (p.inside) {
      const since = sim.time - (memo.struck ?? -9), fast = p.speed * sim.px
      const power = sim.entered ? 1 : fast > 380 && since > 0.22 ? clamp(fast / 1300, 0.5, 1) : since > 0.9 + 0.8 * hash(sim.ticks, seed) ? 0.7 : 0
      // Mostly ahead of a moving pointer; anywhere round a still one.
      if (power) strike(sim, p.x, p.y, power, fast > 120 ? Math.atan2(p.vy, p.vx) : null, params, kind)
    }
    grow(sim, dt, params, kind)
  },

  wake(sim, i, pull, id, along) {
    const stroke = sim.memo.strokes?.get(id)
    sim.u[i] = pull // 1 on a main channel, less on a fork
    sim.w[i] = along
    sim.group[i] = id
    sim.color[i] = SPARK(0.7)
    if (stroke) stroke.live++
  },

  move(sim, dt, params, kind) {
    const { cols, x, y, u, w, group, state, color, ink, owner, memo } = sim
    const strokes = memo.strokes ??= new Map(), sparks = memo.sparks ??= []
    const flicker = Math.floor(sim.time * 30), cooling = GLOW * Math.max(0.2, kind.wait / 0.35 * params.wait)
    const range = sim.span(params, kind.reach)
    let moving = (memo.bolts?.length || 0) > 0
    // The light of each flash, and the glow it leaves on the ground.
    for (const [id, stroke] of strokes) {
      if (!stroke.at) {
        if (sim.time - stroke.born > 3) strokes.delete(id) // never landed: its leader was lost
        continue
      }
      let since = sim.time - stroke.at
      if (stroke.again && sim.time >= stroke.again) since = sim.time - stroke.again + 0.02
      const flash = stroke.power * Math.exp(-since / 0.09)
      if (flash > 0.04) {
        moving = true
        if (stroke.lead) { sim.light(stroke.x, stroke.y, range * 0.55, 1.25 * flash, BLUE); sim.halo(stroke.x, stroke.y, 9, 0.5 * flash, SPARK(0.4)) }
        sim.light(stroke.tipX, stroke.tipY, 15 + 9 * stroke.power, 1.3 * flash, BLUE)
        sim.halo(stroke.tipX, stroke.tipY, 6, 0.6 * flash, SPARK(0.3))
      }
      if (!stroke.live && sim.time - stroke.at > 0.5) strokes.delete(id)
    }
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      if (state[i] !== LOOSE) { if (sim.tend(i, dt, params, kind) === 2) moving = true; continue }
      moving = true
      const cell = sim.cell[i], stroke = strokes.get(group[i])
      if (!stroke) { sim.retire(i); continue }
      x[i] = cell % cols; y[i] = (cell / cols) | 0
      // The return stroke gets here a moment after it lands at the far end.
      let since = stroke.at ? sim.time - stroke.at - (1 - w[i]) * BACK : -1
      if (since < 0) {
        // Still a leader: dim, and not all there.
        color[i] = hash(cell, flicker) < 0.3 ? 0 : SPARK(0.6 + 0.25 * hash(cell, flicker + 1))
        continue
      }
      if (stroke.again && sim.time >= stroke.again + (1 - w[i]) * BACK) since = Math.min(since, sim.time - stroke.again - (1 - w[i]) * BACK + 0.04)
      const level = u[i], spent = since / (cooling * (0.45 + 0.75 * level))
      if (spent < 1) {
        // Hot: it shakes by a dot, then cools through blue and violet, dropping out as it goes.
        if (spent < 0.3) {
          const roll = hash(cell, flicker)
          x[i] += roll < 0.14 ? -1 : roll > 0.86 ? 1 : 0
          y[i] += hash(cell, flicker + 7) < 0.1 ? 1 : 0
        }
        color[i] = hash(cell, flicker + 3) < 0.45 * spent ? 0 : SPARK(clamp(spent * 0.95 + (1 - level) * 0.3, 0, 1))
        continue
      }
      // Scorched, and back to itself in a few steps.
      const mend = (spent - 1) * 2.2
      if (mend >= 1) { stroke.live--; sim.retire(i); continue }
      color[i] = shade(ink[i], 0.3 + 0.7 * Math.floor(mend * 4) / 4)
    }
    // Sparks fall and go out.
    const fall = FALL / sim.px * 0.55
    for (let n = sparks.length - 1; n >= 0; n--) {
      const spark = sparks[n]
      spark.age += dt
      if (spark.age >= spark.life) { sparks.splice(n, 1); continue }
      spark.vy += fall * dt
      spark.x += spark.vx * dt; spark.y += spark.vy * dt
      sim.mote(spark.x, spark.y, SPARK(0.1 + 0.8 * spark.age / spark.life))
      moving = true
    }
    sim.moving = moving
  },
}
