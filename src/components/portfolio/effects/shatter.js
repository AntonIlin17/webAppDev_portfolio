// Shatter: a strike cracks the picture like glass, and the pieces drop away and fit back.
//
// The dots are not grains here. Cracks run out from where the pointer struck, a different
// number at different angles each time, crossed by one to three rough rings; the picture
// between them is in pieces, slivers near the strike and slabs further out. The dots along a
// crack are drawn pale. A piece moves as one stiff thing with a place, a speed, an angle and a
// spin, and each of its dots is simply where the piece puts it. The pieces hold for a moment,
// then go one after another, nearest the strike first, tumble and fall, and come home by a
// spring on their place and their angle.
import { clamp, FALL, hash, LOOSE, PALE } from '../grainTools.js'

export default {
  tune: { reach: 0.9, rate: 0, hover: 0, gravity: 0.3, drag: 1.1, wait: 1.2, spring: 24, damp: 0.75, turb: 0, plain: true },

  seek(sim, dt, params, kind) {
    const { pointer: p, memo, seed } = sim
    if (!p.inside) return
    memo.shards ??= new Map()
    const reach = sim.span(params, kind.reach), fast = p.speed * sim.px
    // A strike: arriving, a quick move on to somewhere it has not just struck, or having come
    // a long way from the last one. Never for resting where it is.
    const last = memo.strike, since = last ? sim.time - last.time : 9, gone = last ? Math.hypot(p.x - last.x, p.y - last.y) : Infinity
    const fresh = !last || (since > 0.4 && gone > reach * 0.7)
    const power = sim.entered ? 1 : fast > 420 && fresh ? clamp(fast / 1400, 0.55, 1) : since > 0.3 && gone > reach * 1.5 ? 0.7 : 0
    if (!power || reach < 3) return
    const moment = seed + sim.ticks * 31, radius = reach * power
    // The cracks: uneven angles all the way round, and where each ring crosses each wedge.
    const cracks = 5 + Math.floor(hash(1, moment) * 8), rings = 1 + Math.floor(hash(2, moment) * 2.7)
    const starts = [0]
    for (let k = 0; k < cracks; k++) starts.push(starts[k] + 0.4 + 1.6 * hash(k + 10, moment))
    for (let k = 0; k <= cracks; k++) starts[k] *= 6.283 / starts[cracks]
    const cross = []
    for (let k = 0; k < cracks; k++) {
      const wedge = []
      for (let j = 0; j < rings; j++) wedge.push(radius * ((j + 0.7) / (rings + 0.6) + (hash(k * 7 + j, moment + 5) - 0.5) * 0.3 / rings))
      cross.push(wedge)
    }
    memo.strike = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, time: sim.time, radius, power, starts, cross, rings, first: hash(3, moment) * 6.283, bend: hash(4, moment) * 6.283, moment, pieces: [] }
    sim.sweep(dt, radius, Infinity, params.ragged)
  },

  wake(sim, i, pull, fromX, fromY, params, kind) {
    const memo = sim.memo, strike = memo.strike, unit = 1 / sim.px
    const homeX = sim.cell[i] % sim.cols, homeY = (sim.cell[i] / sim.cols) | 0
    const dx = homeX - strike.x, dy = homeY - strike.y, distance = Math.hypot(dx, dy)
    // Which wedge, the crack wandering a little as it runs out, and which side of each ring.
    const angle = (Math.atan2(dy, dx) - strike.first + Math.sin(distance * 0.35 + strike.bend) * 0.07 + 18.85) % 6.283
    let wedge = 0, band = 0
    while (wedge < strike.cross.length - 1 && strike.starts[wedge + 1] <= angle) wedge++
    const cross = strike.cross[wedge]
    while (band < strike.rings && distance > cross[band]) band++
    const index = wedge * (strike.rings + 1) + band
    let piece = strike.pieces[index]
    if (!piece) {
      const roll = strike.moment + index * 13
      const inner = band ? cross[band - 1] : 0, outer = band < strike.rings ? cross[band] : strike.radius * 1.1
      const out = band ? (inner + outer) / 2 : outer * 0.62, turn = strike.first + (strike.starts[wedge] + strike.starts[wedge + 1]) / 2
      const near = 1 - Math.min(1, out / strike.radius)
      // Thrown out from the strike, harder near it, and a little the way the pointer was going.
      const speed = (60 + 190 * hash(1, roll)) * unit * params.force * (0.55 + 0.7 * near)
      piece = strike.pieces[index] = {
        id: memo.next = (memo.next || 0) + 1,
        homeX: strike.x + Math.cos(turn) * out, homeY: strike.y + Math.sin(turn) * out,
        angle: 0, cos: 1, sin: 0, vx: 0, vy: 0, spin: 0, back: 0, done: false,
        holds: (1 - near) * 0.3 + 0.28 * hash(2, roll), // before it goes
        goX: Math.cos(turn) * speed + strike.vx * 0.3, goY: Math.sin(turn) * speed + strike.vy * 0.3,
        goSpin: (hash(3, roll) - 0.5) * 4.2 * params.force * (0.5 + near),
        timer: kind.wait * params.wait * (0.7 + 0.7 * hash(4, roll)),
      }
      piece.x = piece.homeX; piece.y = piece.homeY
      memo.shards.set(piece.id, piece)
    }
    sim.group[i] = piece.id
    sim.u[i] = homeX - piece.homeX; sim.v[i] = homeY - piece.homeY // its place on the piece
    // On a crack: the edge of its wedge, or of its band.
    const toCrack = Math.min(angle - strike.starts[wedge], strike.starts[wedge + 1] - angle) * distance
    const toRing = Math.min(band ? distance - cross[band - 1] : Infinity, band < strike.rings ? cross[band] - distance : Infinity)
    if (Math.min(toCrack, toRing) < 1.1) sim.color[i] = PALE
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
        if (shard.holds > 0) {
          // Cracked, but still in place.
          shard.holds -= h
          if (shard.holds <= 0) { shard.vx = shard.goX; shard.vy = shard.goY; shard.spin = shard.goSpin }
          continue
        }
        if (!shard.back) {
          shard.vy += fall * h
          // A pointer moving through a piece knocks it along.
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
