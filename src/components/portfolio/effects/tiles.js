// Tiles: the picture is cut into squares that turn over in a wave out from the pointer.
//
// A tile is a card with some weight. Its turn is a spring, so it starts slowly, swings a
// little past flat and settles. It turns away from the pointer, about whichever of its
// middles faces the wave. While it turns its dots are drawn where the card puts them, the
// near edge a touch larger than the far one, and are shaded by the angle the card makes to a
// light above and to the left: darker as it turns from the light, a glint as it passes it,
// a pale back. Ahead of the wave a soft shadow crosses the picture.
import { clamp, hash, mix, PALE, shade } from '../grainTools.js'

const SIDE = 18 // of a tile, in pixels
const TURN = 0.6 // about how long a tile takes to go round, in seconds
const REST = 0.7 // and how long before it can go again
const SPREAD = 0.45 // seconds the wave takes to cross the reach
const BACK = mix(PALE, 0xff2a2030, 0.12) // the back of a card

/** Sends a wave of turning tiles out from `x`, `y` as far as `radius`, in dots, leaving alone those nearer than `inner`. */
export function wave(sim, x, y, radius, params, inner = 0) {
  const { cols, rows, memo } = sim
  const tiles = memo.tiles ??= new Map()
  const side = memo.side ??= Math.max(3, Math.round(SIDE / sim.px))
  if (radius < 1) return
  const across = Math.ceil(radius * 1.3 / side), column = Math.floor(x / side), row = Math.floor(y / side)
  let begun = 0
  for (let ty = Math.max(0, row - across); ty <= row + across && ty * side < rows; ty++) {
    for (let tx = Math.max(0, column - across); tx <= column + across && tx * side < cols; tx++) {
      const key = ty * 4096 + tx + 1
      if (tiles.has(key)) continue
      const dx = (tx + 0.5) * side - x, dy = (ty + 0.5) * side - y, distance = Math.hypot(dx, dy)
      // An uneven edge: some tiles at the rim go, some do not.
      if (distance < inner || distance > radius * (1 + params.ragged * (hash(key, sim.seed) - 0.5) * 0.6)) continue
      const upright = Math.abs(dx) >= Math.abs(dy)
      tiles.set(key, {
        x: tx * side, y: ty * side, start: sim.time + distance / radius * SPREAD, going: false, done: 0,
        upright, way: (upright ? dx : dy) < 0 ? -1 : 1, angle: 0, rate: 0, quick: 0.88 + 0.24 * hash(key, sim.seed + 3),
      })
      begun++
    }
  }
  // The shadow that runs ahead of the wave.
  const waves = memo.waves ??= [], last = waves[waves.length - 1]
  if (begun && (!last || sim.time - last.at > 0.25 || Math.hypot(x - last.x, y - last.y) > radius * 0.35)) {
    waves.push({ x, y, at: sim.time, radius })
    if (waves.length > 3) waves.shift()
  }
}

/** Sets the tiles whose moment has come turning, and turns them. */
export function turn(sim, dt, params) {
  const { cols, rows, memo } = sim
  const tiles = memo.tiles ??= new Map(), side = memo.side ??= Math.max(3, Math.round(SIDE / sim.px))
  // A spring that takes about TURN to bring the card round, and lets it swing a little past.
  const pace = 5.4 / TURN * Math.max(0.2, params.speed), stiff = pace * pace, soft = 2 * 0.62 * pace
  const { steps, h } = sim.pace(dt)
  for (const [key, tile] of tiles) {
    if (tile.done) { if (sim.time > tile.done + REST * params.wait) tiles.delete(key); continue }
    if (sim.time < tile.start) continue
    if (!tile.going) {
      tile.going = true
      const x1 = Math.min(cols, tile.x + side), y1 = Math.min(rows, tile.y + side)
      for (let y = tile.y; y < y1; y++) for (let x = tile.x; x < x1; x++) if (sim.askable(y * cols + x)) sim.note(y * cols + x, 1, tile.x, tile.y)
    }
    for (let pass = 0; pass < steps; pass++) {
      tile.rate += (stiff * tile.quick * (6.2832 - tile.angle) - soft * tile.rate) * h
      tile.angle += tile.rate * h
    }
    if (tile.angle > 5.6 && Math.abs(6.2832 - tile.angle) < 0.03 && Math.abs(tile.rate) < 0.5) tile.done = sim.time
  }
}

export default {
  tune: { reach: 1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 60, damp: 1, turb: 0, plain: true },
  wave,
  turn,

  seek(sim, dt, params, kind) {
    const p = sim.pointer
    if (p.inside) wave(sim, p.x, p.y, sim.span(params, kind.reach), params)
    turn(sim, dt, params)
  },

  wake(sim, i) {
    const side = sim.memo.side, x = sim.cell[i] % sim.cols, y = (sim.cell[i] / sim.cols) | 0
    const tx = Math.floor(x / side), ty = Math.floor(y / side)
    sim.group[i] = ty * 4096 + tx + 1
    // Where it is on its card, from the middle.
    sim.u[i] = x - (tx * side + (side - 1) / 2); sim.v[i] = y - (ty * side + (side - 1) / 2)
  },

  move(sim) {
    const { cols, x, y, u, v, color, ink, owner, memo } = sim
    const tiles = memo.tiles, half = (memo.side - 1) / 2
    let last = 0, tile = null, facing = 1, lean = 0, light = 1, back = false
    for (let i = sim.count - 1; i >= 0; i--) {
      if (owner[i] !== sim.own) continue
      const key = sim.group[i]
      if (key !== last) {
        last = key
        tile = tiles?.get(key)
        if (tile && !tile.done) {
          const cos = Math.cos(tile.angle), sin = Math.sin(tile.angle) * tile.way
          facing = cos; lean = sin
          back = cos < 0
          // The card's face against a light above, to the left and in front.
          const toward = (back ? 0.55 : -0.55) * sin + 0.72 * Math.abs(cos)
          light = Math.round(clamp(0.34 + 0.95 * toward + (Math.abs(cos) < 0.16 ? 0.7 : 0), 0.25, 1.75) * 10) / 10
        }
      }
      if (!tile || tile.done) { sim.retire(i); continue }
      const homeX = sim.cell[i] % cols, homeY = (sim.cell[i] / cols) | 0
      // Across the turn it is squeezed toward the middle; along it the near edge is a touch larger.
      const across = tile.upright ? u[i] : v[i], along = tile.upright ? v[i] : u[i]
      const moved = across * facing, deep = 1 + 0.2 * lean * across / (half + 0.5)
      if (tile.upright) { x[i] = homeX - across + moved; y[i] = homeY - along + along * deep }
      else { y[i] = homeY - across + moved; x[i] = homeX - along + along * deep }
      color[i] = shade(back ? BACK : ink[i], light)
    }
    // A band of shadow just ahead of each wave, thinning as it spreads.
    const waves = memo.waves
    if (waves) {
      for (let n = waves.length - 1; n >= 0; n--) {
        const ring = waves[n], gone = (sim.time - ring.at) / (SPREAD + 0.25)
        if (gone >= 1) { waves.splice(n, 1); continue }
        sim.light(ring.x, ring.y, memo.side * 1.6, -0.5 * (1 - gone), PALE, gone * ring.radius * 1.2 + memo.side)
      }
    }
    sim.moving = sim.count > 0 || (waves?.length || 0) > 0
  },
}
