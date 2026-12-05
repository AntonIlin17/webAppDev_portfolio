// Shatter: a strike cracks the picture into shards, which tumble apart and fit back together.
//
// The dots are not grains here. Every dot in reach of a strike joins the nearest of a handful
// of random points, and from then on a shard moves as one stiff piece: it has a place, a speed,
// an angle and a spin, and each of its dots is simply where the shard puts it. The dots along
// a break are drawn pale, so the pieces can be told apart. A shard goes home by a spring on
// its place and its angle.
import { clamp, FALL, hash, LOOSE, PALE } from '../grainTools.js'

export default {
  tune: { reach: 0.9, rate: 0, hover: 0, gravity: 0.12, drag: 1.1, wait: 1.2, spring: 24, damp: 0.75, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { pointer: p, memo, seed } = sim
    if (!p.inside) return
    memo.shards ??= new Map()
    const since = sim.time - (memo.struck ?? -9), fast = p.speed * sim.px
    // A strike: arriving, a quick move, or after resting a while.
    const power = sim.entered ? 1 : fast > 420 && since > 0.3 ? clamp(fast / 1400, 0.5, 1) : since > 1.5 ? 0.6 : 0
    if (!power) return
    memo.struck = sim.time
    const radius = sim.span(params, kind.reach) * power, unit = 1 / sim.px
    const moment = seed + sim.ticks * 31, pieces = 6 + Math.floor(hash(1, moment) * 9)
    memo.points = []
    for (let k = 0; k < pieces; k++) {
      const angle = hash(k + 10, moment) * 6.283, out = radius * 1.15 * Math.sqrt(hash(k + 40, moment))
      const homeX = p.x + Math.cos(angle) * out, homeY = p.y + Math.sin(angle) * out
      // Thrown out from the strike, and a little the way the pointer was going.
      const speed = (90 + 260 * hash(k + 70, moment)) * unit * params.force
      memo.points.push({
        homeX, homeY, x: homeX, y: homeY, angle: 0, cos: 1, sin: 0, back: 0, done: false,
        vx: Math.cos(angle) * speed + p.vx * 0.3, vy: Math.sin(angle) * speed + p.vy * 0.3,
        spin: (hash(k + 100, moment) - 0.5) * 3.6 * params.force,
        timer: kind.wait * params.wait * (0.7 + 0.6 * hash(k + 130, moment)),
      })
    }
    sim.sweep(dt, radius, Infinity, params.ragged)
  },

  wake(sim, i) {
    const memo = sim.memo, homeX = sim.cell[i] % sim.cols, homeY = (sim.cell[i] / sim.cols) | 0
    let shard = null, least = Infinity, next = Infinity
    for (const point of memo.points) {
      const distance = (homeX - point.homeX) ** 2 + (homeY - point.homeY) ** 2
      if (distance < least) { next = least; least = distance; shard = point } else if (distance < next) next = distance
    }
    // Nearly as near to another piece: it is on the break between the two.
    if (Math.sqrt(next) - Math.sqrt(least) < 2.2) sim.color[i] = PALE
    if (!shard.id) { shard.id = memo.next = (memo.next || 0) + 1; memo.shards.set(shard.id, shard) }
    sim.group[i] = shard.id
    sim.u[i] = homeX - shard.homeX; sim.v[i] = homeY - shard.homeY // its place on the shard
  },

  move(sim, dt, params, kind) {
    const { x, y, u, v, group, pointer: p } = sim
    const shards = sim.memo.shards ??= new Map(), unit = 1 / sim.px
    const fall = FALL * unit * (kind.gravity + params.gravity), radius = sim.span(params, kind.reach)
    const spring = kind.spring * params.speed * params.speed
    const ease = 2 * kind.damp / Math.max(0.3, params.bounce) * Math.sqrt(spring)
    const { steps, h } = sim.pace(dt)
    let moving = false
    for (const [id, shard] of shards) {
      if (shard.done) { shards.delete(id); continue }
      for (let pass = 0; pass < steps; pass++) {
        if (!shard.back) {
          shard.vy += fall * h
          // A pointer moving through a shard knocks it along.
          if (p.inside && Math.hypot(shard.x - p.x, shard.y - p.y) < radius * 0.4) {
            shard.vx += (p.vx - shard.vx) * 2.5 * h; shard.vy += (p.vy - shard.vy) * 2.5 * h
          }
          const slow = Math.exp(-kind.drag * params.friction * h)
          shard.vx *= slow; shard.vy *= slow; shard.spin *= Math.exp(-0.5 * params.friction * h)
          shard.timer -= h
          if (shard.timer <= 0) shard.back = 1e-6
        } else {
          shard.vx += (spring * (shard.homeX - shard.x) - ease * shard.vx) * h
          shard.vy += (spring * (shard.homeY - shard.y) - ease * shard.vy) * h
          shard.spin += (-spring * shard.angle - ease * shard.spin) * h
          shard.back += h
        }
        shard.x += shard.vx * h; shard.y += shard.vy * h; shard.angle += shard.spin * h
      }
      const off = Math.abs(shard.x - shard.homeX) + Math.abs(shard.y - shard.homeY)
      if (shard.back && ((off < 0.3 && Math.abs(shard.angle) < 0.012 && Math.abs(shard.vx) + Math.abs(shard.vy) < 6 && Math.abs(shard.spin) < 0.3) || shard.back > 3.5)) shard.done = true
      shard.cos = Math.cos(shard.angle); shard.sin = Math.sin(shard.angle)
      moving = true
    }
    for (let i = sim.count - 1; i >= 0; i--) {
      const shard = shards.get(group[i])
      if (!shard || shard.done || sim.state[i] !== LOOSE) { sim.retire(i); continue }
      x[i] = shard.x + u[i] * shard.cos - v[i] * shard.sin
      y[i] = shard.y + u[i] * shard.sin + v[i] * shard.cos
    }
    sim.moving = moving
  },
}
