// Tiles: the picture is cut into squares that flip over in a wave out from the pointer.
//
// Mechanical, like a board of split flaps. A tile in reach is given a moment to start, later
// the further it is from the pointer. From then its dots are drawn where a card turning about
// its upright middle would put them: squeezed toward the middle, pale while its back is
// showing, and out again. After one whole turn the picture has them back.
import { hash, PALE } from '../grainTools.js'

const SIDE = 18 // of a tile, in pixels
const TURN = 0.6 // seconds a tile takes to go round
const REST = 0.7 // and how long before it can go again

export default {
  tune: { reach: 1, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 0, spring: 60, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { cols, rows, pointer: p, memo } = sim
    const tiles = memo.tiles ??= new Map()
    const side = memo.side ??= Math.max(3, Math.round(SIDE / sim.px))
    const radius = sim.span(params, kind.reach), turn = TURN / Math.max(0.2, params.speed)
    for (const [key, tile] of tiles) {
      if (sim.time > tile.start + turn + REST * params.wait || (!p.inside && !tile.going)) { tiles.delete(key); continue }
      if (tile.going || sim.time < tile.start) continue
      tile.going = true
      const x1 = Math.min(cols, tile.x + side), y1 = Math.min(rows, tile.y + side)
      for (let y = tile.y; y < y1; y++) for (let x = tile.x; x < x1; x++) if (sim.askable(y * cols + x)) sim.note(y * cols + x, 1, p.x, p.y)
    }
    if (!p.inside || radius < 1) return
    const across = Math.ceil(radius * 1.3 / side)
    const column = Math.floor(p.x / side), row = Math.floor(p.y / side)
    for (let ty = Math.max(0, row - across); ty <= row + across && ty * side < rows; ty++) {
      for (let tx = Math.max(0, column - across); tx <= column + across && tx * side < cols; tx++) {
        const key = ty * 4096 + tx + 1
        if (tiles.has(key)) continue
        const distance = Math.hypot((tx + 0.5) * side - p.x, (ty + 0.5) * side - p.y)
        // An uneven edge: some tiles at the rim go, some do not.
        if (distance > radius * (1 + params.ragged * (hash(key, sim.seed) - 0.5) * 0.6)) continue
        tiles.set(key, { x: tx * side, y: ty * side, start: sim.time + distance / radius * 0.45, going: false })
      }
    }
  },

  wake(sim, i) {
    const side = sim.memo.side
    sim.group[i] = Math.floor(((sim.cell[i] / sim.cols) | 0) / side) * 4096 + Math.floor((sim.cell[i] % sim.cols) / side) + 1
  },

  move(sim, dt, params) {
    const { cols, x, color, ink, memo } = sim
    const tiles = memo.tiles, turn = TURN / Math.max(0.2, params.speed)
    for (let i = sim.count - 1; i >= 0; i--) {
      const tile = tiles?.get(sim.group[i]), gone = tile ? (sim.time - tile.start) / turn : 1
      if (gone >= 1) { sim.retire(i); continue }
      // It starts and lands gently.
      const facing = Math.cos(gone * gone * (3 - 2 * gone) * 6.283), middle = tile.x + (memo.side - 1) / 2
      x[i] = middle + (sim.cell[i] % cols - middle) * facing
      color[i] = facing < 0 ? PALE : ink[i]
    }
    sim.moving = sim.count > 0
  },
}
