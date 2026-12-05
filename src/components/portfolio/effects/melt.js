// Melt: the picture runs like wet paint.
//
// Every dot the pointer passes lets go: nothing along its path is left behind. A dot only ever
// moves straight down (or up, with gravity below zero), and all the dots of a column move as
// one piece. The whole patch sags a little, and here and there a drip a few columns wide runs
// much further, rounded at its tip, in different places on every visit. A column hangs at the
// end of its run while the pointer is near, and is then drawn back.
import { clamp, hash, LOOSE, noise } from '../grainTools.js'

const LONGEST = 170 // the furthest a column runs, in pixels
const APART = 34 // about how far apart the drips are, in pixels
const SAG = 0.16 // how far everything runs, as a share of the longest drip

// How much of a drip this column is, 0 to 1: the nearest drips each have their own place,
// width and length, and a column takes the most that any of them gives it.
function drip(at, visit) {
  const slot = Math.floor(at)
  let most = 0
  for (let k = slot - 1; k <= slot + 1; k++) {
    const middle = k + 0.5 + (hash(k, visit) - 0.5) * 0.8, wide = 0.09 + 0.17 * hash(k, visit + 1)
    most = Math.max(most, (0.3 + 0.7 * hash(k, visit + 2)) * Math.exp(-(((at - middle) / wide) ** 2)))
  }
  return most
}

export default {
  tune: { reach: 0.8, rate: 0, hover: 1, gravity: 1, drag: 0, wait: 1.3, spring: 22, damp: 1, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    if (sim.pointer.inside) sim.sweep(dt, sim.span(params, kind.reach), Infinity, params.ragged * 0.2)
  },

  wake(sim, i, pull, fromX, fromY, params, kind) {
    const memo = sim.memo, column = sim.cell[i] % sim.cols
    memo.columns ??= new Map()
    let run = memo.columns.get(column)
    if (!run) {
      // The drips are somewhere else on every visit.
      if (!memo.columns.size) memo.visit = (sim.seed + sim.ticks * 3) | 0
      const at = column * sim.px / APART
      const runny = SAG * (0.6 + 0.8 * noise(at * 1.7, (memo.visit & 63) + 0.5)) + (1 - SAG) * drip(at, memo.visit)
      const way = kind.gravity + params.gravity
      const length = Math.max(2, Math.round(runny * LONGEST * params.force * clamp(Math.abs(way), 0.3, 2.5) / sim.px))
      // A long drip runs faster, and the columns of one drip set off together.
      const speed = (70 + 150 * runny) / sim.px
      const start = sim.time + 0.3 * noise(at * 0.9, (memo.visit & 63) + 9.5)
      run = { length: way < 0 ? -length : length, speed, start, until: start + length / speed + kind.wait * params.wait * (0.7 + 0.6 * runny), y: fromY, off: 0, rate: 0, live: 0, done: false }
      memo.columns.set(column, run)
    }
    run.live++
    sim.group[i] = column + 1
  },

  move(sim, dt, params, kind) {
    const { cols, y, group, state, pointer: p, memo } = sim
    const columns = memo.columns ??= new Map(), near = sim.span(params, kind.reach) * 1.3
    const thick = Math.max(0.2, params.friction), ease = 1 - Math.exp(-5 * dt)
    for (const [column, run] of columns) {
      if (!run.live) { columns.delete(column); continue }
      if (p.inside && Math.hypot(column - p.x, run.y - p.y) < near) run.until = Math.max(run.until, sim.time + 0.5 * kind.wait * params.wait)
      const back = sim.time >= run.until
      const left = (sim.time < run.start || back ? 0 : run.length) - run.off
      // It gathers speed, and slows as it comes to the end of its run. Going back is quicker.
      const most = back ? run.speed * 1.8 * params.speed : run.speed / thick
      run.rate += (Math.sign(left) * Math.min(most, Math.abs(left) * 4 + 0.5) - run.rate) * ease
      const step = run.rate * dt
      run.off = Math.abs(step) >= Math.abs(left) ? run.off + left : run.off + step
      run.done = back && Math.abs(run.off) < 0.02
    }
    const catchUp = 1 - Math.exp(-dt * 14)
    for (let i = sim.count - 1; i >= 0; i--) {
      const run = columns.get(group[i] - 1)
      if (!run || run.done || state[i] !== LOOSE) { if (run) run.live--; sim.retire(i); continue }
      // A dot that let go after its column set off catches it up.
      y[i] += (((sim.cell[i] / cols) | 0) + run.off - y[i]) * catchUp
    }
    sim.moving = sim.count > 0
  },
}
