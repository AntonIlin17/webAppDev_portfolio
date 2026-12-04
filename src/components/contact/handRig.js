// The hand: a rigged mesh that can be posed and drawn as a tone picture, ready to dither.
//
// The mesh is the generic hand from the WebXR input profiles (MIT, see public/build-art/hand).
// Its 25 joints are stored flat, each with its own place in the world, so the finger chains
// are rebuilt here: wrist, then four bones for the thumb and five for each finger.
//
// Nothing in this file touches the DOM or WebGL. A hand is skinned and rasterised on the CPU
// into a small buffer, which costs well under a millisecond at the size the site draws it.

// Matrices are 4 x 4, column-major (the glTF layout), as arrays of 16 numbers.
const identity = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]

function multiply(a, b) {
  const out = new Array(16)
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      out[column * 4 + row] = a[row] * b[column * 4] + a[4 + row] * b[column * 4 + 1]
        + a[8 + row] * b[column * 4 + 2] + a[12 + row] * b[column * 4 + 3]
    }
  }
  return out
}

// The inverse of a matrix that only turns and moves (no scale), which is all a joint does.
function invertRigid(m) {
  const out = identity()
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) out[i * 4 + j] = m[j * 4 + i]
  for (let row = 0; row < 3; row++) {
    out[12 + row] = -(out[row] * m[12] + out[4 + row] * m[13] + out[8 + row] * m[14])
  }
  return out
}

// A turn of `x`, then `y`, then `z` radians about the joint's own axes.
function turn(x, y, z) {
  const cx = Math.cos(x), sx = Math.sin(x), cy = Math.cos(y), sy = Math.sin(y), cz = Math.cos(z), sz = Math.sin(z)
  return [
    cy * cz, cy * sz, -sy, 0,
    sx * sy * cz - cx * sz, sx * sy * sz + cx * cz, sx * cy, 0,
    cx * sy * cz + sx * sz, cx * sy * sz - sx * cz, cx * cy, 0,
    0, 0, 0, 1,
  ]
}

export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky']
const JOINTS = 25
// Joint 0 is the wrist. The thumb is joints 1 to 4; each finger after it has five.
// `bone` counts along the finger: 0 is the bone inside the palm.
const fingerOf = (joint) => (joint < 5 ? 0 : Math.floor(joint / 5))
const boneOf = (joint) => (joint < 5 ? joint - 1 : joint % 5)
// The first joint of each finger hangs from the wrist; every other joint from the one before it.
const parentOf = (joint) => (joint === 0 ? -1 : boneOf(joint) === 0 ? 0 : joint - 1)

/** Reads the hand out of a .glb file held in an ArrayBuffer. */
export function parseHand(buffer) {
  const view = new DataView(buffer)
  if (view.getUint32(0, true) !== 0x46546c67) throw new Error('Not a glb file')
  const jsonLength = view.getUint32(12, true)
  const json = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLength)))
  const binary = 20 + jsonLength + 8
  const read = (index, Type, width) => {
    const accessor = json.accessors[index]
    const offset = binary + (json.bufferViews[accessor.bufferView].byteOffset || 0) + (accessor.byteOffset || 0)
    return new Type(buffer.slice(offset, offset + accessor.count * width * Type.BYTES_PER_ELEMENT))
  }
  const part = json.meshes[0].primitives[0]
  const inverseBind = read(json.skins[0].inverseBindMatrices, Float32Array, 16)

  // Where each joint rests, and where it sits relative to its parent.
  const rest = [], local = []
  for (let joint = 0; joint < JOINTS; joint++) {
    rest.push(invertRigid(Array.from(inverseBind.subarray(joint * 16, joint * 16 + 16))))
  }
  for (let joint = 0; joint < JOINTS; joint++) {
    const parent = parentOf(joint)
    local.push(parent < 0 ? rest[joint] : multiply(invertRigid(rest[parent]), rest[joint]))
  }
  // The hand turns about the middle of the palm.
  const pivot = [0, 1, 2].map((axis) => (rest[0][12 + axis] + rest[11][12 + axis]) / 2)

  const positions = read(part.attributes.POSITION, Float32Array, 3)
  return {
    count: positions.length / 3,
    positions,
    normals: read(part.attributes.NORMAL, Float32Array, 3),
    joints: read(part.attributes.JOINTS_0, Uint8Array, 4),
    weights: read(part.attributes.WEIGHTS_0, Float32Array, 4),
    indices: read(part.indices, Uint16Array, 1),
    inverseBind, local, pivot,
    // Scratch space, reused on every draw.
    skin: new Float32Array(JOINTS * 12),
    px: new Float32Array(positions.length / 3), py: new Float32Array(positions.length / 3),
    pz: new Float32Array(positions.length / 3), tone: new Float32Array(positions.length / 3),
  }
}

/**
 * A pose is five fingers, each `[knuckle, middle, tip, spread]` in degrees: how far the three
 * joints curl toward the palm, and how far the finger leans toward the thumb.
 * The thumb reads `[tuck, middle, tip, forward]`: how far it folds up against the first finger,
 * its two curls, and how far it swings out in front of the palm (negative lifts it clear).
 */
export const POSES = {
  // As modelled: open and relaxed.
  open: { thumb: [0, 0, 0, 0], index: [0, 0, 0, 0], middle: [0, 0, 0, 0], ring: [0, 0, 0, 0], pinky: [0, 0, 0, 0] },
  // Fingers thrown wide and half curled, reaching for something.
  reach: { thumb: [-14, 8, 18, 8], index: [10, 26, 16, 14], middle: [4, 22, 14, 2], ring: [8, 26, 16, -10], pinky: [14, 30, 18, -22] },
  // Flat and together, for a high five.
  flat: { thumb: [14, 0, 0, -6], index: [-3, 0, 0, -3], middle: [-3, 0, 0, 0], ring: [-3, 0, 0, 3], pinky: [-3, 0, 0, 7] },
  // Laid over an edge: fingers a little apart and pressing down, thumb tucked in behind.
  grip: { thumb: [6, 22, 30, 46], index: [34, 34, 18, 10], middle: [38, 36, 20, 0], ring: [36, 38, 20, -9], pinky: [32, 40, 22, -19] },
  // Closed tight, thumb across the fingers.
  fist: { thumb: [25, 50, 60, 45], index: [85, 100, 60, 2], middle: [88, 102, 60, 0], ring: [88, 102, 60, -2], pinky: [86, 100, 60, -4] },
  // Wrapped around another hand, thumb over the top.
  clasp: { thumb: [4, 18, 30, 26], index: [40, 46, 28, 5], middle: [44, 48, 30, 0], ring: [46, 50, 30, -4], pinky: [48, 52, 32, -8] },
}

/** A pose partway from `a` to `b`. */
export function mixPose(a, b, amount) {
  const out = {}
  for (const finger of FINGERS) {
    out[finger] = a[finger].map((angle, i) => angle + ((b[finger][i] ?? 0) - angle) * amount)
  }
  return out
}

const RAD = Math.PI / 180

// Fills `hand.skin` with one 3 x 4 matrix per joint: from the modelled mesh to the posed one.
function pose(hand, shape) {
  const world = new Array(JOINTS)
  for (let joint = 0; joint < JOINTS; joint++) {
    const parent = parentOf(joint)
    let matrix = hand.local[joint]
    if (parent >= 0) {
      const finger = shape[FINGERS[fingerOf(joint)]]
      const bone = boneOf(joint)
      let bend = null
      if (joint < 5) {
        // The thumb has one joint fewer than a finger, and its first bone carries its swing.
        if (bone === 0) bend = turn(-finger[0] * RAD, finger[3] * RAD, 0)
        else if (bone < 3) bend = turn(-finger[bone] * RAD, 0, 0)
      } else if (bone === 1) bend = turn(-finger[0] * RAD, finger[3] * RAD, 0)
      else if (bone === 2 || bone === 3) bend = turn(-finger[bone - 1] * RAD, 0, 0)
      if (bend) matrix = multiply(matrix, bend)
      matrix = multiply(world[parent], matrix)
    }
    world[joint] = matrix
    const full = multiply(matrix, Array.from(hand.inverseBind.subarray(joint * 16, joint * 16 + 16)))
    for (let column = 0; column < 4; column++) {
      for (let row = 0; row < 3; row++) hand.skin[joint * 12 + column * 3 + row] = full[column * 4 + row]
    }
  }
}

// The light the hand is modelled in: a key from the upper left, as on the other elements.
const LIGHT = (() => { const v = [-0.5, 0.62, 0.6], n = Math.hypot(...v); return v.map((c) => c / n) })()

let scratchTone = new Float32Array(0), scratchDepth = new Float32Array(0)

/**
 * Draws the hand into `out`, a buffer of `out.w` x `out.h` cells: `out.tone` (0 to 1, 0 where
 * the hand is not) and `out.depth` (how near each cell is, -Infinity where the hand is not).
 *
 *   shape    a pose (see POSES)
 *   x, y     where the middle of the palm goes, in cells
 *   size     the length of the hand, in cells
 *   yaw, pitch, roll   degrees. At 0, 0, 0 the palm faces you with the fingers up. Roll spins
 *                      the hand in its own plane, pitch tips the fingers toward you, yaw turns
 *                      the whole hand about the vertical.
 *   spin     degrees: a last turn of the finished picture, anticlockwise on the screen
 *   mirror   true for a left hand
 */
export function drawHand(hand, out, { shape = POSES.open, x, y, size, yaw = 0, pitch = 0, roll = 0, spin = 0, mirror = false }) {
  pose(hand, shape)
  const scale = size / 0.2 * 2 // the modelled hand is 0.2 m long; drawn at twice the cell grid
  // Model to view: the model has its fingers along -y, its thumb along -z, its palm facing -x.
  const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), sp = Math.sin(pitch * RAD)
  const cr = Math.cos(roll * RAD), sr = Math.sin(roll * RAD)
  // yaw * pitch * roll, applied to the hand's own frame (x toward the thumb, y up the fingers,
  // z out of the palm): the hand spins in its own plane, tips forward or back, then turns around.
  const t = [
    cy * cr + sy * sp * sr, -cy * sr + sy * sp * cr, sy * cp,
    cp * sr, cp * cr, -sp,
    -sy * cr + cy * sp * sr, sy * sr + cy * sp * cr, cy * cp,
  ]
  const cs = Math.cos(spin * RAD), ss = Math.sin(spin * RAD)
  const r = [
    cs * t[0] - ss * t[3], cs * t[1] - ss * t[4], cs * t[2] - ss * t[5],
    ss * t[0] + cs * t[3], ss * t[1] + cs * t[4], ss * t[2] + cs * t[5],
    t[6], t[7], t[8],
  ]
  const flip = mirror ? -1 : 1
  const { positions, normals, joints, weights, skin, pivot, px, py, pz, tone } = hand
  for (let v = 0; v < hand.count; v++) {
    let mx = 0, my = 0, mz = 0, nx = 0, ny = 0, nz = 0
    const ax = positions[v * 3], ay = positions[v * 3 + 1], az = positions[v * 3 + 2]
    const bx = normals[v * 3], by = normals[v * 3 + 1], bz = normals[v * 3 + 2]
    for (let k = 0; k < 4; k++) {
      const weight = weights[v * 4 + k]
      if (!weight) continue
      const m = joints[v * 4 + k] * 12
      mx += weight * (skin[m] * ax + skin[m + 3] * ay + skin[m + 6] * az + skin[m + 9])
      my += weight * (skin[m + 1] * ax + skin[m + 4] * ay + skin[m + 7] * az + skin[m + 10])
      mz += weight * (skin[m + 2] * ax + skin[m + 5] * ay + skin[m + 8] * az + skin[m + 11])
      nx += weight * (skin[m] * bx + skin[m + 3] * by + skin[m + 6] * bz)
      ny += weight * (skin[m + 1] * bx + skin[m + 4] * by + skin[m + 7] * bz)
      nz += weight * (skin[m + 2] * bx + skin[m + 5] * by + skin[m + 8] * bz)
    }
    // Into the hand's own frame.
    const hx = -(mz - pivot[2]), hy = -(my - pivot[1]), hz = -(mx - pivot[0])
    const gx = -nz, gy = -ny, gz = -nx
    // Turned to face the viewer.
    const vx = flip * (r[0] * hx + r[1] * hy + r[2] * hz), vy = r[3] * hx + r[4] * hy + r[5] * hz, vz = r[6] * hx + r[7] * hy + r[8] * hz
    let ux = flip * (r[0] * gx + r[1] * gy + r[2] * gz), uy = r[3] * gx + r[4] * gy + r[5] * gz, uz = r[6] * gx + r[7] * gy + r[8] * gz
    const length = Math.hypot(ux, uy, uz) || 1
    ux /= length; uy /= length; uz /= length
    px[v] = x * 2 + vx * scale
    py[v] = y * 2 - vy * scale
    pz[v] = vz * scale
    // Lit from the upper left, and darker where the surface turns away from the viewer:
    // once dithered, that dark edge is what keeps one finger apart from the next.
    const lit = Math.max(0, ux * LIGHT[0] + uy * LIGHT[1] + uz * LIGHT[2])
    const facing = Math.max(0, uz)
    tone[v] = Math.min(1, (0.2 + 0.95 * lit ** 1.2) * (0.16 + 0.84 * facing ** 0.7))
  }

  // Rasterise at twice the size, then average down: softer edges make a truer dither.
  const W = out.w * 2, H = out.h * 2
  if (scratchTone.length < W * H) { scratchTone = new Float32Array(W * H); scratchDepth = new Float32Array(W * H) }
  scratchDepth.fill(-Infinity, 0, W * H)
  const indices = hand.indices
  for (let t = 0; t < indices.length; t += 3) {
    const a = indices[t], b = indices[t + 1], c = indices[t + 2]
    const x0 = px[a], y0 = py[a], x1 = px[b], y1 = py[b], x2 = px[c], y2 = py[c]
    const area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
    if (area * flip >= 0) continue // facing away
    const left = Math.max(0, Math.floor(Math.min(x0, x1, x2))), right = Math.min(W - 1, Math.ceil(Math.max(x0, x1, x2)))
    const top = Math.max(0, Math.floor(Math.min(y0, y1, y2))), bottom = Math.min(H - 1, Math.ceil(Math.max(y0, y1, y2)))
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) {
        const sx = column + 0.5, sy = row + 0.5
        const w0 = ((x1 - sx) * (y2 - sy) - (x2 - sx) * (y1 - sy)) / area
        const w1 = ((x2 - sx) * (y0 - sy) - (x0 - sx) * (y2 - sy)) / area
        const w2 = 1 - w0 - w1
        if (w0 < 0 || w1 < 0 || w2 < 0) continue
        const depth = w0 * pz[a] + w1 * pz[b] + w2 * pz[c]
        const at = row * W + column
        if (depth <= scratchDepth[at]) continue
        scratchDepth[at] = depth
        scratchTone[at] = w0 * tone[a] + w1 * tone[b] + w2 * tone[c]
      }
    }
  }
  for (let row = 0; row < out.h; row++) {
    for (let column = 0; column < out.w; column++) {
      let sum = 0, nearest = -Infinity
      for (let k = 0; k < 4; k++) {
        const at = (row * 2 + (k >> 1)) * W + column * 2 + (k & 1)
        if (scratchDepth[at] === -Infinity) continue
        sum += scratchTone[at]
        if (scratchDepth[at] > nearest) nearest = scratchDepth[at]
      }
      out.tone[row * out.w + column] = sum / 4
      out.depth[row * out.w + column] = nearest / 2
    }
  }
  return out
}

/** A buffer for drawHand to fill. */
export function handBuffer(w, h) {
  return { w, h, tone: new Float32Array(w * h), depth: new Float32Array(w * h) }
}
