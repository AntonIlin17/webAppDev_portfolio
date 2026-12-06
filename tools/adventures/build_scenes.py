#!/usr/bin/env python3
"""Builds the Adventures gallery: the display photos, and the field of dots around each one.

For every scene in scenes.json this writes, under public/adventures/<slug>/:

    photo.webp, photo-sm.webp     the photograph, oriented, in sRGB, without metadata
    dither.webp, dither-sm.webp   the scene carried on past the photo's edges as square dots,
                                  transparent everywhere else and clear where the photo sits

and it writes src/pages/adventureData.js, which the page reads.

The dots are drawn from a picture of what lies around the photo, and there are two ways to get one:

carried     Nothing is invented. The picture is carried outward from the photo's own four edges:
            each edge's colours travel along the direction the contours have where they meet it
            (a ridge leaving at a slope keeps climbing, then rounds over; a level waterline stays
            level), and the ground is laid in from the same photograph (outpaint.py). The field
            thins with distance from the photo.
painted     An image model paints the wider scene from one of the prompts in prompts.md, and
            --outpaints names the folder of its paintings. The photo is found inside its painting
            (painted.py) and the field runs edge to edge: off both sides of the screen, and up
            and down until it has changed places with the fields of the photos before and after.

Either way the result is graded low-key and drawn as an ordered dither on the page's own grid.

    pip install numpy scipy pillow pillow-heif
    python3 tools/adventures/build_scenes.py --raw /path/to/originals [--only 01,02]
    python3 tools/adventures/build_scenes.py --raw /path/to/originals --outpaints /path/to/paintings

The originals are not kept in the repository. --raw is a folder holding them under the file
names listed in scenes.json (a leading "NN__" is allowed).
"""
import argparse
import glob
import hashlib
import io
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageCms, ImageOps
from scipy.ndimage import gaussian_filter

from outpaint import SS, Noise, carry, quilt, smoothstep
from painted import find_painting, painted_picture

try:
    import pillow_heif
    pillow_heif.register_heif_opener()
except ImportError:  # only needed for .HEIC originals
    pillow_heif = None

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))

# ---------------------------------------------------------------------------------------------
# The grid. Every size on the page is a whole number of cells, so the dots of neighbouring
# scenes share one grid. adventures.css holds the same numbers: change both together.
# ---------------------------------------------------------------------------------------------
LATTICES = {
    # the wide layout: a landscape photo is 270 cells across
    'wide': dict(canvas_w=476, reach=104, gap=96, crest=42, suffix='', painted_w=590, screen=480),
    # the narrow layout (phones): coarser cells, so the dots stay visible
    'small': dict(canvas_w=176, reach=64, gap=56, crest=20, suffix='-sm', painted_w=176, screen=150),
}
PERIOD = 8  # the dither matrix repeats every 8 cells; photo tops sit on multiples of it
OUTPAINT_VERSION = 2  # raise it to throw away pictures cached by an older outpaint.py


def photo_cells(aspect, lattice):
    """How many cells a photo of this shape spans in each layout: [width, height]."""
    if lattice == 'wide':
        if aspect >= 1:
            w = min(270, 2 * round(90 * aspect))
            return w, round(w / aspect)
        h = 190 if aspect >= 0.6 else 204
        return 2 * round(h * aspect / 2), h
    if aspect >= 1:
        w = 124 if aspect > 1.6 else 120
        return w, round(w / aspect)
    w = 108 if aspect >= 0.6 else 80
    return w, round(w / aspect)


def geometry(aspect, lattice):
    L = LATTICES[lattice]
    pw, ph = photo_cells(aspect, lattice)
    gap = L['gap'] + (-ph) % PERIOD  # photo + gap is a multiple of the dither period
    cw, v = L['canvas_w'], L['reach']
    return {**L, **dict(pw=pw, ph=ph, gap=gap, cw=cw, ch=ph + 2 * v, x0=(cw - pw) // 2, y0=v)}


# ---------------------------------------------------------------------------------------------
# Colour
# ---------------------------------------------------------------------------------------------
def to_linear(c):
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def to_srgb(c):
    c = np.clip(c, 0, 1)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - 0.055)


def oklab(rgb):
    r, g, b = [to_linear(rgb[..., i]) for i in range(3)]
    l = np.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
    m = np.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
    s = np.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
    return np.stack([0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
                     1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
                     0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s], -1)


def oklab_to_rgb(lab):
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return to_srgb(np.stack([4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
                             -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
                             -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s], -1))


def window(h, lo, hi, soft=12.0):
    """1 for hues between lo and hi (degrees), easing to 0 over `soft` degrees either side."""
    return smoothstep(lo - soft, lo + soft, h) * (1 - smoothstep(hi - soft, hi + soft, h))


# The low-key inks. Hues are OKLCh degrees.
COPPER, GOLD, SAGE, SLATE = 52.0, 86.0, 138.0, 250.0


def grade(lab, chroma=1.0):
    """The exterior's lighting: restrained gold and copper where the scene is warm, sage around
    plants and water, slate blue in sky and shadow. Returns (lab, family weights)."""
    L, a, b = lab[..., 0], lab[..., 1], lab[..., 2]
    C = np.hypot(a, b)
    h = np.degrees(np.arctan2(b, a)) % 360
    warm = window(h, 14, 112)
    green = window(h, 112, 176)
    blue = window(h, 176, 292)
    bloom = np.clip(1 - warm - green - blue, 0, 1)  # purples and pinks keep their hue
    total = np.maximum(warm + green + blue + bloom, 1e-6)
    # each family leans toward its ink
    warm_to = COPPER + (GOLD - COPPER) * smoothstep(0.45, 0.82, L)
    target = (warm * warm_to + green * SAGE + blue * SLATE + bloom * h) / total
    h2 = h + 0.5 * ((target - h + 180) % 360 - 180)
    cap = (warm * 0.105 + green * 0.062 + blue * 0.058 + bloom * 0.10) / total * chroma
    gain = (warm * 1.9 + green * 1.0 + blue * 0.9 + bloom * 1.2) / total
    C2 = cap * np.tanh(gain * C / np.maximum(cap, 1e-6))
    a2, b2 = C2 * np.cos(np.radians(h2)), C2 * np.sin(np.radians(h2))
    # split tone: shadows cool toward slate, the brightest marks warm toward cream
    shade = (1 - smoothstep(0.2, 0.55, L)) * 0.6
    sa, sb = 0.036 * np.cos(np.radians(SLATE)), 0.036 * np.sin(np.radians(SLATE))
    a2, b2 = a2 + (sa - a2) * shade, b2 + (sb - b2) * shade
    lit = smoothstep(0.8, 0.97, L) * 0.3 * (1 - blue * 0.7)
    ca, cb = 0.034 * np.cos(np.radians(GOLD)), 0.034 * np.sin(np.radians(GOLD))
    a2, b2 = a2 + (ca - a2) * lit, b2 + (cb - b2) * lit
    return np.stack([L, a2, b2], -1), dict(warm=warm, green=green, blue=blue, bloom=bloom, chroma=C)


# ---------------------------------------------------------------------------------------------
# Loading and the display photos
# ---------------------------------------------------------------------------------------------
SRGB = ImageCms.createProfile('sRGB')


def load_original(path):
    """The photograph upright and in sRGB. Phones save in Display P3; left alone it would look dull."""
    im = Image.open(path)
    icc = im.info.get('icc_profile')
    im = ImageOps.exif_transpose(im).convert('RGB')
    if icc:
        try:
            im = ImageCms.profileToProfile(im, ImageCms.ImageCmsProfile(io.BytesIO(icc)), SRGB, outputMode='RGB')
        except ImageCms.PyCMSError:
            pass
    return im


def find_original(raw, name):
    for pattern in (name, f'??__{name}'):
        hits = glob.glob(os.path.join(glob.escape(raw), glob.escape(pattern).replace('[?][?]', '??')))
        if hits:
            return hits[0]
    return None


def crop_to_cells(im, pw, ph):
    """Trims at most a cell's worth so the photo is exactly pw:ph and its edges land on the grid."""
    w, h = im.size
    want = pw / ph
    if w / h > want:
        nw = round(h * want)
        x = (w - nw) // 2
        return im.crop((x, 0, x + nw, h))
    nh = round(w / want)
    y = (h - nh) // 2
    return im.crop((0, y, w, y + nh))


def save_photo(im, path, long_edge, quality):
    out = im.copy()
    out.thumbnail((long_edge, long_edge), Image.LANCZOS)
    out.save(path, 'WEBP', quality=quality, method=6)  # a fresh image: no EXIF, no location
    return out.size


# ---------------------------------------------------------------------------------------------
# The picture around the photo (outpaint.py), kept between runs because it is the slow part
# ---------------------------------------------------------------------------------------------
def surrounding_picture(shown, number, settings, cache=None):
    """The photo carried on past its edges, as a plain picture: (array H x W x 3, photo rect).
    One sample per cell of the wide grid, reaching far enough up and down for the narrow layout."""
    aspect = shown.width / shown.height
    wide, small = geometry(aspect, 'wide'), geometry(aspect, 'small')
    pw, ph = wide['pw'], wide['ph']
    mx = wide['x0']
    my = max(wide['reach'], math.ceil(small['reach'] * pw / small['pw']))
    rect = (mx, my, mx + pw, my + ph)
    key = hashlib.sha1(json.dumps([OUTPAINT_VERSION, shown.size, rect, settings], sort_keys=True).encode()).hexdigest()[:10]
    path = os.path.join(cache, f'{number:02d}-{key}.png') if cache else None
    if path and os.path.exists(path):
        return np.asarray(Image.open(path).convert('RGB'), np.float32) / 255, rect
    land = carry(shown, pw, ph, mx, my, wide, settings, number)
    H, W = ph + 2 * my, pw + 2 * mx

    def cells(a):
        return a.reshape(H, SS, W, SS, *a.shape[2:]).mean(axis=(1, 3))
    canvas = cells(land['colour'])
    canvas[my:my + ph, mx:mx + pw] = np.asarray(shown.resize((pw, ph), Image.LANCZOS), np.float32) / 255
    banned = np.zeros((H, W), bool)
    for left, top, right, bottom in settings.get('keep', []):
        banned[my + int(top * ph):my + math.ceil(bottom * ph), mx + int(left * pw):mx + math.ceil(right * pw)] = True
    # with a horizon in the photo, what is laid above it comes from above the horizon, and below from below
    bands = {}
    horizon = settings.get('horizon', 0.5)
    if horizon is not None:
        bands = dict(top=min(max(horizon, 0.2), 0.6), bottom=min(max(1 - horizon, 0.2), 0.6))
    bands.update(settings.get('bands', {}))
    picture = quilt(canvas, rect, cells(land['guide']), land['side'][::SS, ::SS], banned=banned,
                    bands=bands, plain=settings.get('plain', ()), seed=number, **settings.get('quilt', {}))
    if path:
        os.makedirs(cache, exist_ok=True)
        Image.fromarray(np.round(picture * 255).astype(np.uint8)).save(path)
    return picture, rect


def sample(picture, rect, geo):
    """The picture brought onto a layout's grid: one colour per cell."""
    X0, Y0, X1, Y1 = rect
    kx, ky = (X1 - X0) / geo['pw'], (Y1 - Y0) / geo['ph']
    box = [X0 - geo['x0'] * kx, Y0 - geo['y0'] * ky,
           X1 + (geo['cw'] - geo['x0'] - geo['pw']) * kx, Y1 + (geo['ch'] - geo['y0'] - geo['ph']) * ky]
    H, W = picture.shape[:2]
    pad = math.ceil(max(0, -box[0], -box[1], box[2] - W, box[3] - H))
    if pad:
        picture = np.pad(picture, ((pad, pad), (pad, pad), (0, 0)), mode='edge')
        box = [b + pad for b in box]
    return np.dstack([np.asarray(Image.fromarray(np.ascontiguousarray(picture[..., c]), 'F').resize(
        (geo['cw'], geo['ch']), Image.BOX, box=box), np.float32) for c in range(3)])


# ---------------------------------------------------------------------------------------------
# From picture to dots
# ---------------------------------------------------------------------------------------------
def bayer(n=PERIOD):
    """The 8x8 ordered matrix the site's dither renderer uses (ditherEngine.js, B8)."""
    m = np.zeros((n, n))
    for y in range(n):
        for x in range(n):
            v = 0
            for bit in range(3):
                X, Y = (x >> bit) & 1, (y >> bit) & 1
                v |= ((X ^ Y) * 2 + Y) << (4 - bit * 2)
            m[y, x] = (v + 0.5) / 64
    return m


def kmeans(points, k, seed):
    rng = np.random.default_rng(seed)
    order = np.argsort(points[:, 0])
    centres = points[order[np.linspace(0, len(points) - 1, k).astype(int)]].copy()
    for _ in range(14):
        d = ((points[:, None, :] - centres[None]) ** 2 * np.array([1.0, 4.0, 4.0])).sum(-1)
        label = d.argmin(1)
        for c in range(k):
            pick = label == c
            centres[c] = points[pick].mean(axis=0) if pick.any() else points[rng.integers(len(points))]
    return centres


# What the two kinds of exterior are given unless a scene's settings say otherwise.
CARRIED_LOOK = dict(lift=0.65, contrast=1.8, floor=0.16, gamma=1.4, gain=0.74, broad=11.0, sky=0.68, cloud=0.42)
PAINTED_LOOK = dict(lift=0.85, contrast=1.9, floor=0.2, gamma=1.6, gain=0.85, broad=14.0, sky=0.75, cloud=0.35)


def tones(colour, settings, painted=False):
    """From a picture to how much of the ground each cell's tone covers. Returns (lab, L, tone)."""
    look = PAINTED_LOOK if painted else CARRIED_LOOK
    get = lambda key: settings.get(key, look[key])
    lab, fam = grade(oklab(np.clip(colour * settings.get('exposure', 1.0), 0, 1)), settings.get('chroma', 1.0))
    L = lab[..., 0]
    # the broad light is lifted out of the dark, and what stands out against it is kept in
    # proportion: that is what separates a ridge from the sky behind it once both are dots
    broad = np.maximum(gaussian_filter(L, look['broad']), 0.02)
    lifted = broad ** get('lift')
    L = np.clip(lifted + (L - broad) * get('contrast') * lifted / broad, 0, 1)
    # how much of the ground a tone covers: low-key, so only what is lit comes forward
    floor = get('floor')
    tone = np.clip((L - floor) / (0.9 - floor), 0, 1) ** get('gamma') * get('gain')
    sky = fam['blue'] * smoothstep(0.42, 0.62, L) * smoothstep(0.03, 0.07, fam['chroma'])
    cloud = smoothstep(0.8, 0.92, L) * (1 - smoothstep(0.02, 0.045, fam['chroma']))
    tone *= 1 - np.clip(look['sky'] * sky + look['cloud'] * cloud, 0, 0.8) * settings.get('quiet_sky', 1.0)
    return lab, L, tone


def draw(lab, L, cover, number, settings, geo):
    """Sets the dots: an ordered dither of `cover`, in a small set of inks. Returns RGBA, one
    pixel per cell, clear where the photo sits."""
    pw, ph, cw, ch, x0, y0 = [geo[k] for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')]
    cy, cx = np.mgrid[0:ch, 0:cw]
    # the pattern is counted from the photo's top edge and the page's centre line, which every
    # scene shares, so neighbouring fields fall on one grid
    T = bayer()[(cy - y0) % PERIOD, (cx - x0 - pw // 2) % PERIOD]
    if number % 2 == 0:
        T = 1 - T  # neighbouring scenes take opposite cells, so their fields interleave
    on = cover > T

    # the inks: a small set per scene, brighter than the tone they stand for
    ink = lab.copy()
    ink[..., 0] = 0.32 + 0.52 * L ** 1.15
    alpha = np.zeros((ch, cw), np.uint8)
    rgb = np.zeros((ch, cw, 3), np.uint8)
    if on.any():
        pts = ink[on]
        some = pts[np.random.default_rng(number).choice(len(pts), min(len(pts), 6000), replace=False)]
        centres = kmeans(some, settings.get('inks', 10), number)
        T2 = bayer()[(cy + 3) % PERIOD, (cx + 5) % PERIOD][on]
        shifted = pts.copy()
        shifted[:, 0] += (T2 - 0.5) * 0.07
        d = ((shifted[:, None, :] - centres[None]) ** 2 * np.array([1.0, 4.0, 4.0])).sum(-1)
        rgb[on] = np.round(oklab_to_rgb(centres[d.argmin(1)]) * 255).astype(np.uint8)
        alpha[on] = 255
    rgba = np.dstack([rgb, alpha])
    rgba[y0:y0 + ph, x0:x0 + pw] = 0  # clear where the photo sits
    return Image.fromarray(rgba, 'RGBA')


def build_exterior(shown, number, lattice, settings, picture, rect):
    """The exterior carried out of the photo itself, for one layout: an RGBA image, one pixel per
    cell, and its geometry."""
    geo = geometry(shown.width / shown.height, lattice)
    pw, ph, cw, ch, x0, y0 = [geo[k] for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')]

    def cells(a):
        return a.reshape(ch, SS, cw, SS).mean(axis=(1, 3))
    land = carry(shown, pw, ph, x0, y0, geo, settings, number)
    reach, strength, dist = cells(land['reach']), cells(land['strength']), cells(land['dist'])
    cy, cx = np.mgrid[0:ch, 0:cw]
    lab, L, tone = tones(sample(picture, rect, geo), settings)
    # the field thins with distance, raggedly, never as a rectangle around the photo
    noise = Noise(1000 + number)
    drift = noise.fbm(cx / 24 + 5.0, cy / 24 + 11.0, 2)
    far = dist / np.maximum(reach, 1.0) * (1 + 0.4 * drift)
    fade = np.exp(-1.9 * far) * (1 - smoothstep(0.72, 1.0, far))
    cover = tone * fade * strength
    cover *= dist > 0
    return draw(lab, L, cover, number, settings, geo), geo


# ---------------------------------------------------------------------------------------------
# The painted exterior: the wider scene, edge to edge
# ---------------------------------------------------------------------------------------------
def painted_geometry(aspect, lattice, picture, rect, above, below):
    """The canvas for a painted exterior: as wide as the layout allows and the painting covers,
    and reaching up to the photo before and down to the photo after."""
    L = LATTICES[lattice]
    pw, ph = photo_cells(aspect, lattice)
    k = pw / (rect[2] - rect[0])  # this layout's cells per cell of the picture
    side = min(int(rect[0] * k), (L['painted_w'] - pw) // 2)
    top = min(int(rect[1] * k), above)
    bottom = min(int((picture.shape[0] - rect[3]) * k), below)
    return {**L, **dict(pw=pw, ph=ph, gap=L['gap'] + (-ph) % PERIOD, cw=pw + 2 * side, ch=ph + top + bottom,
                        x0=side, y0=top)}


def kept(settings, geo):
    """1 where the field is drawn, falling to 0 against the stretches of the photo's edge that
    people are cut off by. Each stretch gets a pool of bare ground that hugs it, a third of the
    photo deep at most, so a body ends in charcoal and the scene goes on around it."""
    pw, ph, cw, ch, x0, y0 = [geo[k] for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')]
    cy, cx = np.mgrid[0:ch, 0:cw] + 0.5
    radius = 0.34 * min(pw, ph)
    # the pool's outline swells and narrows, so it is a pool and not a band along the edge
    wander = Noise(7000 + pw + ph).fbm(cx / (1.1 * radius), cy / (1.1 * radius), 2)
    wander = smoothstep(-0.4, 0.4, wander) - 0.5
    keep = np.ones((ch, cw))
    for side, lo, hi, value in settings.get('mute', []):
        if side in ('top', 'bottom'):
            ay = by = y0 + (ph if side == 'bottom' else 0)
            ax, bx = x0 + lo * pw, x0 + hi * pw
        else:
            ax = bx = x0 + (pw if side == 'right' else 0)
            ay, by = y0 + lo * ph, y0 + hi * ph
        t = np.clip(((cx - ax) * (bx - ax) + (cy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        away = np.hypot(cx - (ax + t * (bx - ax)), cy - (ay + t * (by - ay))) / radius
        keep *= value + (1 - value) * smoothstep(0.4, 1.0, away * (1 + 0.9 * wander))
    return keep


def build_painted_exterior(shown, number, lattice, settings, picture, rect, before, after):
    """The exterior drawn from a painting of the wider scene, for one layout. `before` and
    `after` are (scene number, gap in cells) for the photos above and below, or None at the ends
    of the page. Between two photos the fields change places gradually: this one thins as the
    next one fills, cell for cell, so the two never fight over a dot."""
    L = LATTICES[lattice]
    settings = {**settings, **settings.get('painted', {})}  # what a scene asks for only when painted
    # the first photo sits a little over half a reach below the page's heading (adventures.css),
    # and its field stops there rather than run under the words
    above = before[1] if before else int(L['reach'] * 0.55)
    own_gap = L['gap'] + (-photo_cells(shown.width / shown.height, lattice)[1]) % PERIOD
    below = own_gap if after else L['reach']
    geo = painted_geometry(shown.width / shown.height, lattice, picture, rect, above, below)
    pw, ph, cw, ch, x0, y0 = [geo[k] for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')]
    lab, L_, tone = tones(sample(picture, rect, geo), settings, painted=True)

    cy, cx = np.mgrid[0:ch, 0:cw] + 0.5
    across = cx - (x0 + pw / 2)          # from the page's centre line
    grain = 26 if lattice == 'wide' else 14

    def changeover(pair, gap, into):
        """Share kept by the upper scene of a pair, `into` cells down from its photo."""
        p = np.clip(into / gap, 0, 1)
        wander = Noise(4000 + pair).fbm(across / grain + 3.1, into / grain + 7.7, 2)
        return 1 - smoothstep(0.14, 0.86, p + 0.24 * wander * np.sin(np.pi * p))

    def trail_off(seed, into, length):
        """At the ends of the page there is no neighbour: the field thins out raggedly."""
        wander = Noise(5000 + seed).fbm(across / grain + 1.3, into / grain + 2.9, 2)
        return 1 - smoothstep(0.25, 1.0, into / length * (1 + 0.35 * wander))

    cover = tone * kept(settings, geo)
    up, down = y0 - cy, cy - (y0 + ph)   # cells above the photo's top, below its bottom
    top_keep = 1 - changeover(before[0], above, above - up) if before else trail_off(number, up, above)
    bottom_keep = changeover(number, below, down) if after else trail_off(number + 50, down, below)
    cover *= np.where(up > 0, top_keep, 1) * np.where(down > 0, bottom_keep, 1)
    # where the painting stops short of the next photo, and at the far left and right, it frays.
    # The line it ends on wanders in and out, and the fringe along it is deep in some places and
    # hardly there in others, so the end never reads as the side of a rectangle
    edge = Noise(6000 + number)
    inset = grain * 1.8 * smoothstep(-0.4, 0.4, edge.fbm(cx / (2.2 * grain) + 31, cy / (2.2 * grain) + 17, 2))
    fringe = grain * (0.9 + 0.7 * edge.fbm(cx / (0.5 * grain) + 9, cy / (0.5 * grain) + 4, 2))

    def frayed(to_end, depth=1.0):
        return smoothstep(0, 1, (to_end - inset * depth) / (fringe * (0.5 + 0.5 * depth)))
    # a field wider than the screen ends out of sight, and is frayed less the further out that is
    spare = (cw - L['screen']) / 2
    cover *= frayed(np.minimum(cx, cw - cx), float(np.clip(1 - spare / (1.5 * grain), 0.3, 1)))
    if y0 < above:
        cover *= np.where(up > 0, frayed(cy), 1)
    if ch - y0 - ph < below:
        cover *= np.where(down > 0, frayed(ch - cy), 1)
    return draw(lab, L_, cover, number, {'inks': 12, **settings}, geo), geo


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--raw', required=True, help='folder holding the original photos')
    ap.add_argument('--only', help='comma-separated scene numbers to build, e.g. 01,02')
    ap.add_argument('--scenes', default=os.path.join(HERE, 'scenes.json'), help='the scene list to build from')
    ap.add_argument('--out', default=os.path.join(ROOT, 'public', 'adventures'))
    ap.add_argument('--data', default=os.path.join(ROOT, 'src', 'pages', 'adventureData.js'))
    ap.add_argument('--cache', help='folder for the pictures worked out around each photo (kept out of the repository)')
    ap.add_argument('--skip-photos', action='store_true', help='rebuild only the dither assets')
    ap.add_argument('--outpaints', help='folder of paintings of the wider scenes, named by scene number (01.png ...); '
                                        'a scene with one is drawn from it, edge to edge')
    args = ap.parse_args()

    scenes = json.load(open(args.scenes))
    only = {int(n) for n in args.only.split(',')} if args.only else None
    # scenes that are not rebuilt this time keep the entry they already have
    known = {}
    if os.path.exists(args.data):
        text = open(args.data).read()
        known = {r['number']: r for r in json.loads(text[text.index('['):text.rindex(']') + 1])}
    records, missing = [], []
    # which scenes will be on the page, and their shapes: a painted exterior reaches exactly as
    # far as the photos above and below it
    originals, shape = {}, {}
    for scene in scenes:
        number = scene['number']
        if only is None or number in only:
            originals[number] = find_original(args.raw, scene['source'])
        if originals.get(number):
            with Image.open(originals[number]) as im:
                w, h = im.size
                if im.getexif().get(274, 1) >= 5:  # stored on its side
                    w, h = h, w
            shape[number] = w / h
        elif number in known and os.path.exists(os.path.join(args.out, scene['slug'], 'dither.webp')):
            shape[number] = known[number]['original']['width'] / known[number]['original']['height']
    order = sorted(shape)

    def neighbour(number, step, lattice):
        i = order.index(number) + step
        if not 0 <= i < len(order):
            return None
        return order[i], geometry(shape[order[i]], lattice)['gap']

    for scene in scenes:
        number, slug = scene['number'], scene['slug']
        folder = os.path.join(args.out, slug)
        original = originals.get(number)
        if original is None:
            if only is None or number in only:
                missing.append(scene['source'])
            if number in known and os.path.exists(os.path.join(folder, 'dither.webp')):
                records.append(known[number])
            continue
        os.makedirs(folder, exist_ok=True)
        photo = load_original(original)
        aspect = photo.width / photo.height
        wide = geometry(aspect, 'wide')
        shown = crop_to_cells(photo, wide['pw'], wide['ph'])
        record = dict(id=slug, number=number, title=scene['title'], alt=scene['alt'],
                      original=dict(width=photo.width, height=photo.height))
        landscape = aspect >= 1
        if not args.skip_photos or not os.path.exists(os.path.join(folder, 'photo.webp')):
            save_photo(shown, os.path.join(folder, 'photo.webp'), 2000 if landscape else 1600, 82)
            save_photo(shown, os.path.join(folder, 'photo-sm.webp'), 1080 if landscape else 1040, 80)
        width, height = Image.open(os.path.join(folder, 'photo.webp')).size
        small_width, _ = Image.open(os.path.join(folder, 'photo-sm.webp')).size
        record['photo'] = dict(src=f'/adventures/{slug}/photo.webp', width=width, height=height,
                               small=f'/adventures/{slug}/photo-sm.webp', smallWidth=small_width)
        settings = scene.get('settings', {})
        painting = find_painting(args.outpaints, number) if args.outpaints else None
        how = 'built'
        if painting:
            small = geometry(aspect, 'small')
            scale = wide['pw'] / small['pw']  # the narrow layout's cells are larger
            ups = [(neighbour(number, -1, k) or (0, LATTICES[k]['reach']))[1] * (scale if k == 'small' else 1) for k in LATTICES]
            downs = [(geometry(aspect, k)['gap'] if neighbour(number, 1, k) else LATTICES[k]['reach'])
                     * (scale if k == 'small' else 1) for k in LATTICES]
            picture, rect, score = painted_picture(
                load_original(painting), shown, wide['pw'], wide['ph'], (LATTICES['wide']['painted_w'] - wide['pw']) // 2,
                math.ceil(max(ups)), math.ceil(max(downs)), oklab, oklab_to_rgb)
            if score < 0.5:
                print(f'{slug}: the photo was not found in {os.path.basename(painting)} (match {score:.2f}); '
                      'carried from the photo instead', file=sys.stderr)
                painting = None
            else:
                how = f'painted from {os.path.basename(painting)} (match {score:.2f})'
        if not painting:
            picture, rect = surrounding_picture(shown, number, settings, args.cache)
        for lattice in LATTICES:
            if painting:
                image, geo = build_painted_exterior(shown, number, lattice, settings, picture, rect,
                                                    neighbour(number, -1, lattice), neighbour(number, 1, lattice))
            else:
                image, geo = build_exterior(shown, number, lattice, settings, picture, rect)
            name = f"dither{geo['suffix']}.webp"
            image.save(os.path.join(folder, name), 'WEBP', lossless=True, quality=100, method=6)
            record['exterior' if lattice == 'wide' else 'exteriorSmall'] = dict(
                src=f'/adventures/{slug}/{name}', width=geo['cw'], height=geo['ch'],
                # where the photo sits on the exterior's canvas, as fractions of that canvas
                rect=dict(x=geo['x0'] / geo['cw'], y=geo['y0'] / geo['ch'],
                          width=geo['pw'] / geo['cw'], height=geo['ph'] / geo['ch']),
                cells=dict(width=geo['pw'], height=geo['ph'], gap=geo['gap']))
        records.append(record)
        print(f'{slug}: {how}', flush=True)

    records.sort(key=lambda r: r['number'])
    lines = ['// Written by tools/adventures/build_scenes.py from tools/adventures/scenes.json. Do not edit by hand.',
             '// One entry per scene, in scroll order. `rect` is where the photo sits on its exterior, as',
             '// fractions of the exterior canvas; `cells` is the photo and the gap after it on the dither grid.',
             'const scenes = ' + json.dumps(records, indent=2, ensure_ascii=False),
             '', 'export default scenes', '']
    with open(args.data, 'w') as f:
        f.write('\n'.join(lines))
    print(f'{len(records)} scenes in {os.path.relpath(args.data, ROOT)}')
    if missing:
        print('missing originals:', ', '.join(missing), file=sys.stderr)


if __name__ == '__main__':
    main()
