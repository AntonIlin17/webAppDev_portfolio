// Circuit: tracks grow out from the pointer like those on a circuit board.
//
// A track runs straight, turns a right angle, runs on, and now and then throws off a branch
// from a round pad. It is drawn over the picture and the bare ground alike, in the green of a
// lit board. When it has grown, pulses of light run out along it from the pointer, each pad
// lighting as a pulse passes. After a while the tracks dim and go, the newest parts first.
import { clamp, hash, PALE, ramp, sieve, tone } from '../grainTools.js'

const TRACK = ramp([tone(214, 255, 232), tone(96, 240, 170), tone(40, 170, 120), tone(24, 92, 76), tone(30, 48, 48)])
const GREEN = tone(120, 255, 190)
const SPEED = 420 // how fast a track grows, in pixels a second
const MOST = 5200 // dots of track at once
const WAY = [[1, 0], [0, 1], [-1, 0], [0, -1]]

export default {
  tune: { reach: 1.4, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 1.3, spring: 30, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, memo, seed } = sim
    const tips = memo.tips ??= [], boards = memo.boards ??= []
    const range = sim.span(params, kind.reach)
    if (p.inside && range >= 6) {
      const since = sim.time - (memo.begun ?? -9), fast = p.speed * sim.px
      const last = boards[boards.length - 1], far = last ? Math.hypot(p.x - last.x, p.y - last.y) : Infinity
      if (sim.entered || (since > 0.3 && far > range * 0.45) || (fast < 40 && since > 2.2 * params.wait)) {
        // A new board: tracks set off from the pointer, most of them the way it is going.
        memo.begun = sim.time
        const moment = seed + sim.ticks * 41, board = { x: Math.round(p.x), y: Math.round(p.y), at: sim.time, dots: [], pads: [], long: 0 }
        boards.push(board)
        if (boards.length > 4) boards.shift()
        const count = clamp(Math.round(2 + 2.2 * params.force), 3, 8)
        for (let k = 0; k < count; k++) {
          const way = (k + Math.floor(hash(1, moment) * 4)) % 4 // shared out among the four ways
          tips.push({ board, x: board.x, y: board.y, way, left: range * (0.5 + 0.5 * hash(k + 9, moment)), run: 5 + Math.floor(hash(k + 17, moment) * 14), gone: 0, forks: 0, part: 0 })
        }
        board.pads.push({ x: board.x, y: board.y, at: 0 })
      }
    }
    // The tracks grow.
    const grow = SPEED / sim.px * dt
    let total = 0
    for (const board of boards) total += board.dots.length
    for (let n = tips.length - 1; n >= 0; n--) {
      const tip = tips[n], board = tip.board
      tip.part += grow
      while (tip.part >= 1) {
        tip.part--
        const roll = seed + (board.dots.length * 31 + n * 7 + sim.ticks) * 3
        if (tip.run <= 0) {
          // A right angle, or a branch from a pad.
          if (tip.forks < 2 && tips.length < 40 && hash(roll, 1) < 0.3) {
            board.pads.push({ x: tip.x, y: tip.y, at: tip.gone })
            tips.push({ ...tip, way: (tip.way + (hash(roll, 2) < 0.5 ? 1 : 3)) % 4, left: tip.left * 0.6, run: 3 + Math.floor(hash(roll, 3) * 8), forks: tip.forks + 1, part: 0 })
            tip.forks++
          } else {
            // Mostly it turns the way that takes it further from where it began.
            const left = (tip.way + 3) % 4, right = (tip.way + 1) % 4
            const outward = (tip.x - board.x) * WAY[left][0] + (tip.y - board.y) * WAY[left][1] >= 0 ? left : right
            tip.way = hash(roll, 4) < 0.82 ? outward : outward === left ? right : left
          }
          tip.run = 5 + Math.floor(hash(roll, 5) * 16)
        }
        tip.x += WAY[tip.way][0]; tip.y += WAY[tip.way][1]
        tip.run--; tip.left--; tip.gone++
        const out = tip.x < 0 || tip.x >= cols || tip.y < 0 || tip.y >= rows
        if (!out && total < MOST) { board.dots.push(tip.x, tip.y, tip.gone); total++ }
        board.long = Math.max(board.long, tip.gone)
        if (tip.left <= 0 || out || total >= MOST) {
          if (!out) board.pads.push({ x: tip.x, y: tip.y, at: tip.gone })
          tips.splice(n, 1)
          break
        }
      }
    }
  },

  move(sim, dt, params, kind) {
    const { memo } = sim, boards = memo.boards ??= []
    const lasts = kind.wait * params.wait, pace = 150 / sim.px // how fast a pulse runs along a track, in dots a second
    let lit = 0
    for (let n = boards.length - 1; n >= 0; n--) {
      const board = boards[n], age = sim.time - board.at, fading = Math.max(0, (age - lasts) / 0.7)
      if (fading >= 1) { boards.splice(n, 1); continue }
      // What is left of it as it goes: the far ends first.
      const keep = board.long * (1 - fading) + 1, pulse = (age * pace) % (board.long + 30)
      const { dots, pads } = board
      for (let k = 0; k < dots.length; k += 3) {
        const along = dots[k + 2]
        if (along > keep) continue
        const behind = pulse - along
        const glow = behind >= 0 && behind < 5 ? 0.05 + behind * 0.1 : 0.55 + 0.25 * fading
        if (fading > 0 && !sieve(dots[k], dots[k + 1], 1.15 - fading)) continue
        sim.mote(dots[k], dots[k + 1], TRACK(glow))
      }
      for (const pad of pads) {
        if (pad.at > keep) continue
        const behind = pulse - pad.at, bright = behind >= 0 && behind < 9
        const tone = bright ? PALE : TRACK(0.3 + 0.3 * fading)
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy || bright) sim.mote(pad.x + dx, pad.y + dy, tone)
        if (bright && lit < 6) { sim.light(pad.x, pad.y, 9, 0.9 * (1 - behind / 9), GREEN); lit++ }
      }
    }
    sim.moving = boards.length > 0 || (memo.tips?.length || 0) > 0
  },
}
