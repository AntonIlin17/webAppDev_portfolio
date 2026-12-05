// Datamosh: blocks of the picture come loose and smear the way the pointer is going.
//
// As a film does when it loses a frame. The picture is in square blocks. A block the moving
// pointer passes is carried along its way a block at a time, in jumps, most of them in the
// wrong colour, leaving copies of itself behind, each thinner and dimmer than the last. It holds, and then steps
// back the way it came. A still pointer moves nothing.
import { clamp, hash, mix, shade, sieve, tone } from '../grainTools.js'

const SIDE = 8 // dots to a side of a block
const BLEED = [tone(70, 225, 255), tone(255, 70, 140), tone(255, 200, 80)]
const STEP = 0.07 // seconds between one jump and the next

export default {
  tune: { reach: 0.8, rate: 0, hover: 0, gravity: 0, drag: 0, wait: 0.5, spring: 30, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, memo, seed } = sim
    const blocks = memo.blocks ??= new Map()
    const fast = p.speed * sim.px, radius = sim.span(params, kind.reach)
    if (!p.inside || fast < 110 || radius < SIDE) return
    // The way it is going, to the nearest of eight.
    const angle = Math.round(Math.atan2(p.vy, p.vx) / 0.7854) * 0.7854, wayX = Math.round(Math.cos(angle)), wayY = Math.round(Math.sin(angle))
    const across = Math.ceil(radius / SIDE), column = Math.floor(p.x / SIDE), row = Math.floor(p.y / SIDE)
    for (let by = Math.max(0, row - across); by <= row + across && by * SIDE < rows; by++) {
      for (let bx = Math.max(0, column - across); bx <= column + across && bx * SIDE < cols; bx++) {
        const key = by * 4096 + bx + 1
        if (blocks.has(key)) continue
        const near = 1 - Math.hypot((bx + 0.5) * SIDE - p.x, (by + 0.5) * SIDE - p.y) / radius
        // Not every block goes: more of them near the pointer.
        if (near <= 0 || hash(key, seed + sim.ticks) > 0.04 + 0.26 * near) continue
        const most = clamp(Math.round((1 + 3 * hash(key, seed + 1)) * params.force * Math.min(1.5, fast / 700)), 1, 6)
        blocks.set(key, { x: bx * SIDE, y: by * SIDE, wayX, wayY, steps: 0, most, next: sim.time + STEP * hash(key, seed + 2), back: false, hold: 0, tint: Math.floor(hash(key, seed + 3) * 4) })
        for (let y = by * SIDE; y < Math.min(rows, by * SIDE + SIDE); y++) {
          for (let x = bx * SIDE; x < Math.min(cols, bx * SIDE + SIDE); x++) if (sim.askable(y * cols + x)) sim.note(y * cols + x, 1, x, y)
        }
      }
    }
  },

  wake(sim, i) {
    const x = sim.cell[i] % sim.cols, y = (sim.cell[i] / sim.cols) | 0
    sim.group[i] = Math.floor(y / SIDE) * 4096 + Math.floor(x / SIDE) + 1
  },

  move(sim, dt, params, kind) {
    const { cols, x, y, color, ink, owner, memo } = sim, blocks = memo.blocks ??= new Map()
    const tints = BLEED // a block in four keeps its own colour
    for (const [key, block] of blocks) {
      if (sim.time < block.next) continue
      block.next = sim.time + STEP / Math.max(0.3, params.speed)
      if (!block.back) {
        if (block.steps < block.most) block.steps++
        else if (!block.hold) block.hold = sim.time
        else if (sim.time - block.hold > kind.wait * params.wait) block.back = true
      } else if (--block.steps < 0) blocks.delete(key)
    }
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      const block = blocks.get(sim.group[i])
      if (!block) { sim.retire(i); continue }
      const homeX = sim.cell[i] % cols, homeY = (sim.cell[i] / cols) | 0
      x[i] = homeX + block.wayX * block.steps * SIDE; y[i] = homeY + block.wayY * block.steps * SIDE
      color[i] = tints[block.tint] === undefined ? ink[i] : mix(ink[i], tints[block.tint], 0.6)
      // The copies it leaves on the way, in the wrong colour, thinner the further back.
      for (let copy = 1; copy <= block.steps; copy++) {
        const cx = homeX + block.wayX * (block.steps - copy) * SIDE, cy = homeY + block.wayY * (block.steps - copy) * SIDE
        if (!sieve(cx, cy, 0.9 - 0.2 * copy)) continue
        sim.mote(cx, cy, shade(color[i], 1 - 0.16 * copy))
      }
    }
    sim.moving = blocks.size > 0
  },
}
