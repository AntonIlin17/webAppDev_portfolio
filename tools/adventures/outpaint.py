"""Carries a photograph on past its four edges, using nothing but the photograph.

Two steps, both local to the picture:

1. carry()      Each edge's colours travel outward along the direction the contours have where
                they meet it: a ridge leaving at a slope keeps climbing, then rounds over; a
                level waterline stays level; the ground below widens toward the viewer. This
                gives the lie of the land, without texture.
2. quilt()      The ground is then laid over that in blocks cut from the photograph itself, each
                taken from the same edge and about the same place along it and chosen to agree
                with what is already around it, so sand continues as that sand and pines as
                those pines. People and one-off subjects can be fenced off so they never recur.

The result is a plain picture, larger than the photo, with the photo's place left for it. Turning
that into dots is build_scenes.py's job.
"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, gaussian_filter1d, map_coordinates

SS = 2  # samples per cell, each way

SIDES = ('right', 'top', 'left', 'bottom')
TURNS = dict(right=0, bottom=1, left=2, top=3)        # quarter turns that bring the side to the right
FLIPPED = dict(right=False, top=False, bottom=True, left=True)  # whether "along the edge" runs backwards


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


class Noise:
    """Smooth noise from a wrapped grid of random values."""

    def __init__(self, seed, size=128):
        self.size = size
        self.grid = np.random.default_rng(seed).random((size, size)).astype(np.float32)
        self.offset = float(self.grid[0, 0]) * 50

    def at(self, u, v):
        return map_coordinates(self.grid, [np.mod(u, self.size), np.mod(v, self.size)], order=1, mode='grid-wrap') * 2 - 1

    def fbm(self, u, v, octaves=3):
        total, weight, amp = 0.0, 0.0, 1.0
        for i in range(octaves):
            total = total + amp * self.at(u * 2 ** i + 17.3 * i, v * 2 ** i + 9.1 * i)
            weight += amp
            amp *= 0.5
        return total / weight


# ---------------------------------------------------------------------------------------------
# Step 1: the lie of the land. The photo is turned so the edge being read is on the right;
# everything read is one value per row of that edge.
# ---------------------------------------------------------------------------------------------
def read_edge(A):
    """A: the turned photo, colour in the first three channels. Any further channels ride along."""
    h, w = A.shape[:2]
    lum = A[..., :3] @ np.array([0.299, 0.587, 0.114])
    g = gaussian_filter(lum, 1.5)
    gy, gx = np.gradient(g)
    sig = 0.012 * max(h, w) + 1.5
    band = int(max(6, 0.07 * w))
    wx = np.exp(-np.arange(band)[::-1] / (0.035 * w + 2))
    wx /= wx.sum()
    along = 0.02 * h + 1
    jxx, jxy, jyy = [gaussian_filter1d(gaussian_filter(j, sig)[:, -band:] @ wx, along, mode='nearest')
                     for j in (gx * gx, gx * gy, gy * gy)]
    tr = jxx + jyy
    lam = np.sqrt(((jxx - jyy) / 2) ** 2 + jxy ** 2)
    coherence = 2 * lam / (tr + 1e-9)
    theta = 0.5 * np.arctan2(2 * jxy, jxx - jyy)  # the way the tone changes fastest
    tx, ty = -np.sin(theta), np.cos(theta)        # along the contour
    flip = np.where(tx < 0, -1.0, 1.0)
    tx, ty = tx * flip, ty * flip
    crossing = smoothstep(0.42, 0.72, tx)         # 1 where contours cross the edge, 0 where they run along it
    sure = smoothstep(0.12, 0.45, coherence) * smoothstep(2e-5, 2e-4, tr)
    slope = np.clip(ty / np.maximum(tx, 1e-3), -1.4, 1.4) * crossing * sure
    hp = lum - gaussian_filter(lum, 0.02 * max(h, w) + 2)
    rough = np.sqrt(gaussian_filter1d((hp[:, -band:] ** 2).mean(axis=1), along, mode='nearest'))
    k = max(2, int(round(0.006 * w)))
    profile = A[:, -k:, :].mean(axis=1)
    step = np.abs(np.gradient(gaussian_filter1d(profile[:, :3], 2.0, axis=0, mode='nearest'), axis=0)).sum(axis=1)
    step = gaussian_filter1d(step, along * 1.5, mode='nearest')
    return dict(slope=slope, rough=rough, profile=profile, step=step)


def resample(values, n):
    src = (np.arange(len(values)) + 0.5) / len(values)
    dst = (np.arange(n) + 0.5) / n
    if values.ndim == 1:
        return np.interp(dst, src, values)
    return np.stack([np.interp(dst, src, values[:, c]) for c in range(values.shape[1])], 1)


def segment(side, n, lo, hi, soft):
    """A soft 0..1 mask over one stretch of an edge. lo and hi are fractions along the edge as it
    is seen on the page: top to bottom, or left to right."""
    q = (np.arange(n) + 0.5) / n
    if FLIPPED[side]:
        lo, hi = 1 - hi, 1 - lo
    return gaussian_filter1d(((q >= lo) & (q <= hi)).astype(float), max(1.0, soft * n), mode='nearest')


def carry_edge(edge, side, n, before, after, depth, geo, opts, noise):
    """Carries one edge outward. n: the edge's length in samples; before/after: how far the canvas
    runs past each end of it; depth: how far out to go. Returns values[q, s], reach[q, s] (in
    cells) and strength[q, s], with s = 0 next to the photo."""
    q0 = np.arange(n) + 0.5
    slope = resample(edge['slope'], n) * opts.get('slope', 1.0)
    # a contour can be told where to go: [side, from, to, rise], rise > 0 climbing as it leaves
    turn = dict(right=-1.0, left=1.0, top=1.0, bottom=-1.0)[side]
    for seg_side, lo, hi, rise in opts.get('contours', []):
        if seg_side == side:
            mask = segment(side, n, lo, hi, 0.03)
            slope = slope * (1 - mask) + rise * turn * mask
    rough = resample(edge['rough'], n)
    step = resample(edge['step'], n)
    profile = resample(edge['profile'], n)
    sigmas = [0, 1.5, 3, 6, 12, 24, 48]
    levels = np.stack([profile if s == 0 else gaussian_filter1d(profile, s * SS / 2, axis=0, mode='nearest') for s in sigmas])

    # how far this part of the edge reaches, and where it is held back
    salience = np.clip(0.5 * rough / 0.07 + 0.5 * step / 0.02, 0, 1)
    # tongues of different lengths, so the field never ends as a box around the photo
    lobes = noise.fbm(q0 / (0.21 * n) + TURNS[side] * 13.0, np.full(n, 3.7 + noise.offset), 2)
    if side in ('top', 'bottom'):
        # between two photos the fields have to meet
        reach = np.maximum(geo['reach'] * (0.5 + 0.6 * salience ** 0.7), geo['gap'] * 1.02) * (1.0 + 0.22 * lobes)
    else:
        reach = geo['reach'] * (0.42 + 0.5 * salience ** 0.7) * (1.0 + 0.55 * lobes)
    reach = reach * opts.get('reach', 1.0)
    strength = np.full(n, opts.get('density', 1.0))
    for seg_side, lo, hi, keep in opts.get('mute', []):
        if seg_side == side:
            strength = strength * (1 - segment(side, n, lo, hi, 0.035) * (1 - keep))

    # the ground below widens toward the viewer; the sky above widens a little
    kappa = opts.get('kappa', 0.0) / SS
    centre = opts.get('centre', 0.5) * n
    rising = dict(right=-1, left=1).get(side, 0)
    crest = geo['crest'] * SS * opts.get('crest', 1.0)

    Q = before + n + after
    rows = np.arange(Q) + 0.5 - before
    values = np.empty((Q, depth, profile.shape[1]), np.float32)
    source = np.empty((Q, depth), np.float32)
    ramp = q0 * 1e-4
    for j in range(depth):
        s = j + 0.5
        t = s / crest
        level = 1 - np.exp(-t)
        if rising:
            over = t - 0.5 * t * t if t <= 1 else 0.5 - 0.3 * (1 - np.exp(-((t - 1) ** 2) / 1.5))
            shape = np.where(slope * rising > 0, over, level)
        else:
            shape = level
        F = centre + (q0 - centre) * (1 + kappa * s) + slope * crest * shape
        # where carried contours would cross, the nearer ground hides what is behind it
        if side == 'right':
            F = np.minimum.accumulate(F[::-1])[::-1]
        elif side == 'left':
            F = np.maximum.accumulate(F)
        else:
            F = 0.5 * (np.maximum.accumulate(F) + np.minimum.accumulate(F[::-1])[::-1])
        qs = np.interp(rows, F + ramp, q0)
        source[:, j] = qs
        lv = np.interp(0.075 * s / SS, sigmas, np.arange(len(sigmas)))
        i0 = int(np.floor(lv))
        i1 = min(i0 + 1, len(sigmas) - 1)
        P = levels[i0] + (levels[i1] - levels[i0]) * (lv - i0)
        idx = np.clip(qs - 0.5, 0, n - 1)
        lo = np.floor(idx).astype(int)
        hi = np.minimum(lo + 1, n - 1)
        f = (idx - lo)[:, None]
        values[:, j] = P[lo] * (1 - f) + P[hi] * f
    idx = np.clip(source - 0.5, 0, n - 1).astype(int)
    return values, reach[idx], strength[idx]


def place(side, field):
    """Turns a carried edge back to where it belongs on the canvas."""
    if side == 'right':
        return field
    if side == 'top':
        return np.swapaxes(field, 0, 1)[::-1]
    if side == 'bottom':
        return np.swapaxes(field[::-1], 0, 1)
    return field[::-1, ::-1]


def carry(photo, pw, ph, mx, my, geo, settings, number):
    """The photo (a PIL image of pw:ph) carried outward onto a canvas of (pw + 2 mx) by
    (ph + 2 my) cells, worked at SS samples per cell. Returns a dict of per-sample arrays:
    colour, guide (where in the photo, 0..1 across and down, each sample was carried from),
    side (which edge it belongs to), reach and dist (cells), strength."""
    scale = 720 / max(photo.size)
    A = np.asarray(photo.resize((max(8, round(photo.width * scale)), max(8, round(photo.height * scale))), Image.LANCZOS), np.float32) / 255
    v, u = np.mgrid[0:A.shape[0], 0:A.shape[1]]
    A = np.dstack([A, (u + 0.5) / A.shape[1], (v + 0.5) / A.shape[0]]).astype(np.float32)

    horizon = settings.get('horizon', 0.5)
    vx = settings.get('vx', 0.5)
    noise = Noise(1000 + number)
    W, H = (pw + 2 * mx) * SS, (ph + 2 * my) * SS
    px0, py0, px1, py1 = mx * SS, my * SS, (mx + pw) * SS, (my + ph) * SS
    values = np.zeros((H, W, 5), np.float32)
    reach = np.zeros((H, W), np.float32)
    strength = np.zeros((H, W), np.float32)
    weight = np.zeros((H, W), np.float32)
    heaviest = np.zeros((H, W), np.float32)
    side_of = np.zeros((H, W), np.int8)
    yy, xx = np.mgrid[0:H, 0:W]
    dx = np.maximum(np.maximum(px0 - xx - 0.5, xx + 0.5 - px1), 0)
    dy = np.maximum(np.maximum(py0 - yy - 0.5, yy + 0.5 - py1), 0)
    for k, side in enumerate(SIDES):
        o = dict(mute=settings.get('mute', []), contours=settings.get('contours', []))
        if side == 'bottom' and horizon is not None:
            o['kappa'] = min(1.0 / max(8.0, ph * (1 - horizon)), 1.6 / geo['reach']) * settings.get('widen', 1.0)
            o['centre'] = 1 - vx
        if side == 'top' and horizon is not None:
            o['kappa'] = 0.45 / max(8.0, ph * max(horizon, 0.2))
            o['centre'] = vx
        if side == 'top':
            o['density'] = 0.7
        o.update(settings.get('sides', {}).get(side, {}))
        edge = read_edge(np.rot90(A, TURNS[side]))
        if side == 'right':
            n, before, after, depth, region = ph * SS, py0, H - py1, W - px1, (slice(None), slice(px1, W))
        elif side == 'left':
            n, before, after, depth, region = ph * SS, H - py1, py0, px0, (slice(None), slice(0, px0))
        elif side == 'top':
            n, before, after, depth, region = pw * SS, px0, W - px1, py0, (slice(0, py0), slice(None))
        else:
            n, before, after, depth, region = pw * SS, W - px1, px0, H - py1, (slice(py1, H), slice(None))
        if depth == 0:
            continue
        c, r, s = carry_edge(edge, side, n, before, after, depth, geo, o, noise)
        # in the corners two edges meet: each counts by how far the point lies out along it
        w = (dx if side in ('left', 'right') else dy)[region] + 1e-3
        values[region] += place(side, c) * w[..., None]
        reach[region] += place(side, r) * w
        strength[region] += place(side, s) * w
        weight[region] += w
        mine = w > heaviest[region]
        heaviest[region] = np.where(mine, w, heaviest[region])
        side_of[region] = np.where(mine, k, side_of[region])
    weight = np.maximum(weight, 1e-6)
    values /= weight[..., None]
    return dict(colour=values[..., :3], guide=values[..., 3:], side=side_of, reach=reach / weight,
                strength=strength / weight, dist=np.hypot(dx, dy) / SS, rect=(px0, py0, px1, py1))


# ---------------------------------------------------------------------------------------------
# Step 2: the land itself, laid down in blocks cut from the photo.
# ---------------------------------------------------------------------------------------------
def quilt(canvas, rect, guide, side, banned=None, bands=None, plain=(), block=16, step=10,
          spread=0.14, follow=0.12, choose=1.12, seed=0):
    """canvas: the carried colour with the photo in place (H x W x 3, 0..1). rect: the photo's
    place on it. guide: where in the photo each point was carried from (H x W x 2, across and
    down, 0..1). side: which edge each point belongs to (an index into SIDES). banned: points
    of the canvas never to draw from, such as people. bands: how far into the photo each edge
    may draw from, as a fraction of its width or height: {'top': 0.3} keeps what is laid above
    the photo to the photo's top 30%, so that ground never ends up in the sky. plain: edges to
    leave as carried colour, for where the photo has too little of its own to lay down.

    Working outward from the photo, each block of ground is filled with the block of the photo
    that best agrees with what already surrounds it, taken from the same edge and about the same
    place along it (`spread`), leaning toward the carried colour where nothing is there yet
    (`follow`). Blocks overlap and are feathered into one another. Returns the filled canvas."""
    H, W = canvas.shape[:2]
    x0, y0, x1, y1 = rect
    pw, ph = x1 - x0, y1 - y0
    rng = np.random.default_rng(seed)
    B = block
    photo = canvas[y0:y1, x0:x1]
    bands = {**dict(right=0.6, top=0.6, left=0.6, bottom=0.6), **(bands or {})}

    # every block of the photo that may be used, on a grid of 2
    grid = 2
    windows = np.lib.stride_tricks.sliding_window_view(photo, (B, B), axis=(0, 1))[::grid, ::grid]
    ny, nx = windows.shape[:2]
    windows = np.ascontiguousarray(np.moveaxis(windows, 2, -1)).reshape(ny * nx, B, B, 3)
    wy, wx = [a.ravel() for a in np.mgrid[0:ny, 0:nx] * grid]
    usable = np.ones(ny * nx, bool)
    if banned is not None and banned.any():
        off = np.lib.stride_tricks.sliding_window_view(banned[y0:y1, x0:x1], (B, B))[::grid, ::grid]
        usable = off.reshape(ny * nx, -1).mean(1) < 0.04
    wu, wv = (wx + B / 2) / pw, (wy + B / 2) / ph   # centre of each block, as a place in the photo
    # how much each part of the photo has been drawn on already, so no part is laid down in rows
    used = np.zeros((ny, nx), np.float32)
    k = max(1, B // (2 * grid))
    bump = np.exp(-(np.arange(-2 * k, 2 * k + 1) / k) ** 2)
    bump = np.outer(bump, bump).astype(np.float32)

    pad = B
    out = np.pad(canvas, ((pad, pad), (pad, pad), (0, 0)), mode='edge').astype(np.float32)
    filled = np.zeros((H + 2 * pad, W + 2 * pad), bool)
    filled[pad + y0:pad + y1, pad + x0:pad + x1] = True
    fixed = filled.copy()
    ramp = np.minimum(np.arange(B) + 1, B - np.arange(B)) / (B - step + 1)
    feather = np.clip(np.minimum.outer(ramp, ramp), 0, 1).astype(np.float32)

    # blocks on a grid that meets the photo's corner, nearest the photo first
    bx = np.arange(x0 - (B - (B - step)) - step * ((x0 + step) // step), W, step)
    by = np.arange(y0 - (B - (B - step)) - step * ((y0 + step) // step), H, step)
    places = [(max(x0 - (x + B / 2), (x + B / 2) - x1, 0) + max(y0 - (y + B / 2), (y + B / 2) - y1, 0), y, x)
              for y in by for x in bx
              if not (x >= x0 and x + B <= x1 and y >= y0 and y + B <= y1)]
    places.sort()
    for away, y, x in places:
        ys, xs = slice(pad + y, pad + y + B), slice(pad + x, pad + x + B)
        have = filled[ys, xs]
        if fixed[ys, xs].all():
            continue
        cy, cx = min(max(y + B // 2, 0), H - 1), min(max(x + B // 2, 0), W - 1)
        name = SIDES[side[cy, cx]]
        if name in plain:
            continue
        gu, gv = guide[cy, cx]
        if name in ('right', 'left'):
            apart = np.abs(wv - gv)
            near = wu > 1 - bands['right'] if name == 'right' else wu < bands['left']
        else:
            apart = np.abs(wu - gu)
            near = wv < bands['top'] if name == 'top' else wv > 1 - bands['bottom']
        reach = spread * (1 + away / (3 * B))  # further out, the exact place along the edge matters less
        while True:
            pick = np.nonzero(usable & near & (apart < reach))[0]
            if len(pick) >= 40 or reach > 4:
                break
            reach *= 1.6
        if len(pick) == 0:
            continue
        ref = out[ys, xs]
        weight = np.where(have, 1.0, follow).astype(np.float32)
        cost = (((windows[pick] - ref) ** 2).sum(-1) * weight).sum((1, 2)) / weight.sum()
        worn = used.ravel()[pick]
        cost = cost * (1 + 2.0 * worn) + 0.003 * worn + 0.02 * (apart[pick] / max(reach, 1e-6)) ** 2
        good = pick[cost <= cost.min() * choose + 1e-5]
        best = good[rng.integers(len(good))]
        iy, ix = divmod(int(best), nx)
        ya, yb, xa, xb = max(iy - 2 * k, 0), min(iy + 2 * k + 1, ny), max(ix - 2 * k, 0), min(ix + 2 * k + 1, nx)
        used[ya:yb, xa:xb] += bump[ya - iy + 2 * k:yb - iy + 2 * k, xa - ix + 2 * k:xb - ix + 2 * k]
        piece = windows[best]
        if have.any():
            # settle the block to its surroundings, so no step shows where they meet
            piece = piece + 0.7 * (ref[have] - piece[have]).mean(0)
        blend = np.where(have, feather, 1.0)
        blend = np.where(fixed[ys, xs], 0.0, blend)[..., None]
        out[ys, xs] = ref * (1 - blend) + piece * blend
        filled[ys, xs] = True
    return np.clip(out[pad:pad + H, pad:pad + W], 0, 1)
