// Life: the dots around the pointer play Conway's Game of Life.
//
// No forces at all, only counting. The dots in reach are taken off the picture; some start
// alive where they stood and the rest wait out of sight. A few times a second every place on
// the board counts its eight neighbours: a live dot with two or three stays, an empty place
// with exactly three gets a dot, and everything else is empty. A dot that dies lends itself to
// a place where one is born, so dots jump rather than move. After a while they all fly home.
import { hash, LOOSE } from '../grainTools.js'

const BEAT = 1 / 9 // seconds between one generation and the next
const LASTS = 46 // generations before the board is cleared
const SHOWN = 1, HIDDEN = 2 // in `group`

export default {
  tune: { reach: 0.95, rate: 0, hover: 1, gravity: 0, drag: 0, wait: 1, spring: 34, damp: 0.85, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const memo = sim.memo
    if (memo.clearing) { if (sim.count === 0) { memo.clearing = false; memo.age = 0 } return }
    if (sim.pointer.inside) sim.sweep(dt, sim.span(params, kind.reach), Infinity, params.ragged)
  },

  wake(sim, i) {
    // An even field of dots dies at once, so the board starts with only some of them, at random.
    sim.group[i] = hash(sim.cell[i], sim.seed + 91) < 0.62 ? SHOWN : HIDDEN
    if (sim.group[i] === HIDDEN) sim.color[i] = 0
  },

  move(sim, dt, params, kind) {
    const { cols, rows, x, y, group, state, color, ink, pointer: p, memo } = sim
    if (!memo.alive) { memo.alive = new Uint8Array(cols * rows); memo.who = new Int32Array(cols * rows); memo.cells = []; memo.age = 0; memo.clock = 0 }
    const { alive, who, cells } = memo
    if (p.inside) { memo.x = p.x; memo.y = p.y; memo.left = sim.time }
    let moving = false
    if (!memo.clearing) {
      memo.clock += dt * Math.max(0.2, params.speed)
      // It is over when it has run its time, or the pointer has been gone a while.
      if (sim.count && (memo.age >= LASTS * params.wait || sim.time - (memo.left ?? sim.time) > 1.3 * params.wait)) {
        memo.clearing = true
        for (let i = 0; i < sim.count; i++) if (state[i] === LOOSE) { group[i] = 0; sim.home(i, params, kind) }
      }
    }
    while (!memo.clearing && memo.clock >= BEAT) {
      memo.clock -= BEAT
      if (memo.clock > BEAT * 3) memo.clock = 0
      memo.age++
      // The board as it stands, and the dots waiting to be lent.
      const spare = []
      let x0 = cols, y0 = rows, x1 = 0, y1 = 0
      cells.length = 0
      for (let i = 0; i < sim.count; i++) {
        if (state[i] !== LOOSE) continue
        if (group[i] !== SHOWN) { spare.push(i); continue }
        const cx = Math.round(x[i]), cy = Math.round(y[i]), cell = cy * cols + cx
        if (cx < 1 || cx >= cols - 1 || cy < 1 || cy >= rows - 1 || alive[cell]) { group[i] = HIDDEN; color[i] = 0; spare.push(i); continue }
        alive[cell] = 1; who[cell] = i
        cells.push(cell)
        if (cx < x0) x0 = cx
        if (cx > x1) x1 = cx
        if (cy < y0) y0 = cy
        if (cy > y1) y1 = cy
      }
      const born = [], reach = sim.span(params, kind.reach) * 1.5
      x0 = Math.max(1, x0 - 1); y0 = Math.max(1, y0 - 1); x1 = Math.min(cols - 2, x1 + 1); y1 = Math.min(rows - 2, y1 + 1)
      for (let cy = y0; cy <= y1; cy++) {
        for (let cx = x0; cx <= x1; cx++) {
          const cell = cy * cols + cx
          const around = alive[cell - cols - 1] + alive[cell - cols] + alive[cell - cols + 1] + alive[cell - 1] + alive[cell + 1] + alive[cell + cols - 1] + alive[cell + cols] + alive[cell + cols + 1]
          if (alive[cell]) {
            if (around !== 2 && around !== 3) spare.push(who[cell])
          } else if (around === 3 && Math.hypot(cx - memo.x, cy - memo.y) < reach) born.push(cell)
        }
      }
      for (const cell of cells) alive[cell] = 0
      // Every dot that is not staying is out of sight, until a place is born for it.
      for (const i of spare) { group[i] = HIDDEN; color[i] = 0 }
      for (const cell of born) {
        const i = spare.pop()
        if (i === undefined) break
        group[i] = SHOWN
        color[i] = ink[i]
        x[i] = cell % cols; y[i] = (cell / cols) | 0
      }
      moving = true
    }
    for (let i = sim.count - 1; i >= 0; i--) {
      if (state[i] !== LOOSE && sim.tend(i, dt, params, kind) === 2) moving = true
    }
    sim.moving = moving || (sim.count > 0 && !memo.clearing)
  },
}
