#!/usr/bin/env python3
"""Builds the Adventures gallery: the display photos, and the field of dots around each one.

For every scene in scenes.json this writes, under public/adventures/<slug>/:

    photo.webp, photo-sm.webp     the photograph, oriented, in sRGB, without metadata
    dither.webp, dither-sm.webp   the scene carried on past the photo's edges, ready to be set
                                  as square dots: the colour a dot has at each place, and under
                                  it, as greys, how much of the ground the dots cover there

and it writes src/pages/adventureData.js, which the page reads. The page sets the dots itself
(src/pages/adventureDots.js), so they can be a few screen pixels across on any screen.

The dots are drawn from a picture of what lies around the photo, and there are two ways to get one:

carried     Nothing is invented. The picture is carried outward from the photo's own four edges:
            each edge's colours travel along the direction the contours have where they meet it
            (a ridge leaving at a slope keeps climbing, then rounds over; a level waterline stays
            level), and the ground is laid in from the same photograph (outpaint.py). The field
            thins with distance from the photo.
painted     An image model paints the wider scene from one of the prompts in prompts.md, and
            --outpaints names the folder of its paintings. The photo is found inside its painting
            (painted.py) and the field runs as far as the painting does: off the sides of the
            screen, and up and down until it has changed places with the fields of the rows
            before and after.

Where the photos go is worked out here too (page_plan): one row each, or a portrait beside the
landscape before or after it, or a portrait alone at one side of the page.

A painted scene keeps its own colours, with as many dots as it takes to give each place its
brightness against the dark ground. A carried one is graded low-key, since it is a guess.

    pip install numpy scipy pillow pillow-heif
    python3 tools/adventures/build_scenes.py --raw /path/to/originals [--only 01,02]
    python3 tools/adventures/build_scenes.py --raw /path/to/originals --outpaints /path/to/paintings --jobs 4

The originals are not kept in the repository. --raw is a folder holding them under the file
names listed in scenes.json (a leading "NN__" is allowed).
"""
import argparse
import concurrent.futures
import glob
import hashlib
import io
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageCms, ImageOps
from scipy.ndimage import gaussian_filter, label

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
    # the wide layout: a landscape photo is 270 cells across, and the narrowest screen 380. `gap`
    # is what lies between one row of photos and the next, `content` the width two photos side by
    # side may take up with `between` cells between them, `band` how far in from its edge a photo
    # breaks up into dots, on average, `corner` the radius its corners are rounded to, and `lit`
    # how far out from a photo its field is set brighter than the rest
    'wide': dict(canvas_w=476, reach=104, gap=100, crest=42, suffix='', painted_w=640, screen=480, band=9, corner=12,
                 content=364, between=48, lit=64),
    # the narrow layout (phones): fewer, larger cells, and one photo to a row
    'small': dict(canvas_w=176, reach=64, gap=60, crest=20, suffix='-sm', painted_w=176, screen=150, band=5, corner=6,
                  content=138, between=0, lit=36),
}
WEAR = 2.0  # the deepest a photo's edge breaks up, in bands (adventureDots.js wears it unevenly)
# No field is set thinner than LEAST of the ground: below that its dots would stand apart from
# each other, so it stops instead. adventureDots.js draws nothing under 0.11, a little lower, so
# that what the file's compression does to the greys neither adds a dot nor takes one away. A
# patch of field under SMALLEST cells in area, cut off from the rest, is dropped as well.
LEAST, SMALLEST = 0.17, 48
POOL = 0.7  # how much of the field is left where it is thinnest against a body cut off by a photo's edge
# A dither asset is two pictures in one file. At the top, the dots' colours, one sample per cell.
# Under it, GUTTER rows down so neither runs into the other, the share of the ground the dots
# cover, as greys from FLOOR (none) to white (all) and FINE samples per cell each way: the page's
# dots are finer than cells, and it is where they fall that carries the detail.
FINE, GUTTER, FLOOR = 2, 16, 8
GROUND = np.array([0x26, 0x21, 0x21], np.float32) / 255  # the page's background (--bg in portfolio.css)
OUTPAINT_VERSION = 2  # raise it to throw away pictures cached by an older outpaint.py


def photo_cells(aspect, lattice, beside=None):
    """How many cells a photo of this shape spans in each layout: (width, height). `beside` is
    the shape of the photo it shares its row with, if it shares one: a portrait is then a little
    smaller, and the landscape next to it as wide as the row has left."""
    if lattice == 'wide':
        if aspect >= 1:
            w = min(270, 2 * round(90 * aspect))
            if beside:
                room = LATTICES[lattice]['content'] - LATTICES[lattice]['between']
                taken = photo_cells(beside, lattice, aspect)[0] if beside < 1 else room // 2
                w = min(w, (room - taken) // 2 * 2)
            return w, round(w / aspect)
        h = 204 if aspect < 0.6 else 160 if beside else 190
        return 2 * round(h * aspect / 2), h
    if aspect >= 1:
        w = 124 if aspect > 1.6 else 120
        return w, round(w / aspect)
    w = 108 if aspect >= 0.6 else 80
    return w, round(w / aspect)


def geometry(aspect, lattice, cells=None):
    """The canvas a carried exterior is worked out on: the photo with a reach of land all round."""
    L = LATTICES[lattice]
    pw, ph = cells or photo_cells(aspect, lattice)
    cw, v = L['canvas_w'], L['reach']
    return {**L, **dict(pw=pw, ph=ph, cw=cw, ch=ph + 2 * v, x0=(cw - pw) // 2, y0=v)}


def page_plan(order, shape, placed, lattice):
    """Where every photo goes. `order` is the scenes on the page by number, `shape` each one's
    width / height, and `placed` what scenes.json asks for: {'beside': number} for a portrait
    that shares its row with the landscape before or after it, {'side': 'left' | 'right'} for
    one that stands alone at a side of the page. Phones get one photo to a row.

    Returns {number: spot}. A spot holds the photo's cells (pw, ph), its place (x across from the
    page's centre line, y down from the top of the first row), its row's `band` (top, bottom),
    the `seed` its row is known by, `above` and `below` as (that row's seed, where its band
    ends or starts) or None at the ends of the page, the `mates` it shares its row with as
    (number, x, y, pw, ph), and `flip`: rows take turns at which end the dots are counted from."""
    L = LATTICES[lattice]
    rows, i = [], 0
    while i < len(order):
        a, b = order[i], order[i + 1] if i + 1 < len(order) else None
        paired = b is not None and L['between'] and (placed.get(a, {}).get('beside') == b or placed.get(b, {}).get('beside') == a)
        rows.append([a, b] if paired else [a])
        i += 2 if paired else 1
    plan, top = {}, 0
    for r, row in enumerate(rows):
        cells = [photo_cells(shape[n], lattice, shape[row[1 - k]] if len(row) == 2 else None) for k, n in enumerate(row)]
        height = max(ph for _, ph in cells)
        if len(row) == 2:
            left = -(cells[0][0] + L['between'] + cells[1][0]) // 2
            xs = [left, left + cells[0][0] + L['between']]
        else:
            side = placed.get(row[0], {}).get('side')
            half, pw = L['content'] // 2, cells[0][0]
            xs = [-half if side == 'left' else half - pw if side == 'right' else -pw // 2]
        for n, (pw, ph), x in zip(row, cells, xs):
            plan[n] = dict(pw=pw, ph=ph, x=x, y=top + (height - ph) // 2, band=(top, top + height), seed=row[0],
                           flip=r % 2 == 1, above=None, below=None, mates=[], last=n == row[-1], side=placed.get(n, {}).get('side'))
        for n in row:
            plan[n]['mates'] = [(m, plan[m]['x'], plan[m]['y'], plan[m]['pw'], plan[m]['ph']) for m in row if m != n]
        if r:
            for n in row:
                plan[n]['above'] = (rows[r - 1][0], plan[rows[r - 1][0]]['band'][1])
            for n in rows[r - 1]:
                plan[n]['below'] = (row[0], top)
        top += height + L['gap']
    return plan


def limits(spot, lattice):
    """How far up and down a scene's field may go: to the rows before and after it. At the ends
    of the page there is no row: the first photo sits a little over half a reach below the
    page's heading (adventures.css) and its field stops there, not under the words."""
    L = LATTICES[lattice]
    top = spot['above'][1] if spot['above'] else spot['band'][0] - int(L['reach'] * 0.55)
    bottom = spot['below'][1] if spot['below'] else spot['band'][1] + L['reach']
    return top, bottom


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
# What the two kinds of exterior are given unless a scene's settings say otherwise.
CARRIED_LOOK = dict(lift=0.65, contrast=1.8, floor=0.16, gamma=1.4, gain=0.74, broad=11.0, sky=0.68, cloud=0.42)
PAINTED_LOOK = dict(exposure=0.88, lift=0.2, slope=0.78, chroma=1.15, most=0.94, fill=0.25, near=0.4)


def tones(colour, settings):
    """A carried picture, graded low-key. Returns (the dots' colours, how much of the ground they cover)."""
    look = CARRIED_LOOK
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
    ink = lab.copy()
    ink[..., 0] = 0.32 + 0.52 * L ** 1.15  # brighter than the tone the dots stand for
    return np.clip(oklab_to_rgb(ink), 0, 1), tone


def true_tones(colour, settings, near=0):
    """A painted picture keeps its own colours. Each place gets dots a little brighter than it
    is, and as many of them as bring it, against the dark ground between them, to `exposure` of
    its real brightness: sky reads as sky and sand as sand, and what is in shadow is left bare.
    `near` is 1 beside the photo and 0 far from it. Beside the photo what is dark in the scene is
    brought up and what is light is left much as it is: the look's `fill` lightens the shadows
    themselves and its `near` sets more dots in them. The photo then stands in its scene and not
    in bare ground, however dark the scene is around it.
    Returns (the dots' colours, how much of the ground they cover)."""
    get = lambda key: settings.get(key, PAINTED_LOOK[key])
    lab = oklab(np.clip(colour, 0, 1))
    shade = np.maximum(lab[..., 0], 1e-4)
    L = shade ** (1 / (1 + get('fill') * near))
    inked = np.clip(get('lift') + get('slope') * L, 0, 0.95)
    # a shadow that is lightened keeps its colour: it is not greyed
    rich = get('chroma') * np.sqrt(inked / np.maximum(L, 0.08)) * np.minimum(L / shade, 1.6)
    ink = np.stack([inked, lab[..., 1] * rich, lab[..., 2] * rich], -1)
    ground = oklab(GROUND[None, None])[0, 0, 0] ** 3  # lightness cubed is how much light a colour gives
    cover = np.clip((get('exposure') * L ** 3 - ground) / np.maximum(inked ** 3 - ground, 1e-4), 0, get('most'))
    cover = cover ** (1 / (1 + get('near') * near))
    return np.clip(oklab_to_rgb(ink), 0, 1), np.minimum(cover, get('most'))


def settled(cover):
    """A field's cover with its stray ends taken off: nothing where it would be thinner than
    LEAST, and no patch too small to read as anything."""
    cover = np.where(cover < LEAST, 0, cover)
    patches, count = label(cover > 0, structure=np.ones((3, 3)))
    if count:
        small = np.bincount(patches.ravel()) < SMALLEST * FINE * FINE
        small[0] = False
        cover[small[patches]] = 0
    return cover


def sheet(ink, cover):
    """The dither asset: the dots' colours (one sample per cell) above their cover (FINE per cell)."""
    top = np.round(np.clip(ink, 0, 1) * 255).astype(np.uint8)
    grey = np.round(FLOOR + np.clip(cover, 0, 1) * (255 - FLOOR)).astype(np.uint8)
    ch, cw = top.shape[:2]
    out = np.zeros((ch + GUTTER + grey.shape[0], grey.shape[1], 3), np.uint8)
    # each picture's edge is repeated into the gutter, so smoothing a picture never reaches the other
    out[:ch + GUTTER // 2, :cw + GUTTER // 2] = np.pad(top, ((0, GUTTER // 2), (0, GUTTER // 2), (0, 0)), mode='edge')
    out[ch + GUTTER // 2:ch + GUTTER] = grey[:1, :, None]
    out[ch + GUTTER:] = grey[..., None]
    return Image.fromarray(out)


def finer(a, geo):
    """An array with one sample per cell, brought to FINE samples per cell."""
    return np.asarray(Image.fromarray(np.ascontiguousarray(a, np.float32), 'F').resize(
        (geo['cw'] * FINE, geo['ch'] * FINE), Image.BILINEAR), np.float32)


def build_exterior(shown, number, lattice, settings, picture, rect, spot):
    """The exterior carried out of the photo itself, for one layout: the dither asset and its
    geometry. `spot` is the scene's place on the page (page_plan)."""
    geo = geometry(shown.width / shown.height, lattice, (spot['pw'], spot['ph']))
    pw, ph, cw, ch, x0, y0 = [geo[k] for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')]

    def cells(a):
        return a.reshape(ch, SS, cw, SS).mean(axis=(1, 3))
    land = carry(shown, pw, ph, x0, y0, geo, settings, number)
    reach, strength, dist = cells(land['reach']), cells(land['strength']), cells(land['dist'])
    cy, cx = np.mgrid[0:ch, 0:cw]
    ink, tone = tones(sample(picture, rect, geo), settings)
    # the field thins with distance, raggedly, never as a rectangle around the photo
    noise = Noise(1000 + number)
    drift = noise.fbm(cx / 24 + 5.0, cy / 24 + 11.0, 2)
    far = dist / np.maximum(reach, 1.0) * (1 + 0.4 * drift)
    fade = np.exp(-1.9 * far) * (1 - smoothstep(0.72, 1.0, far))
    cover = tone * fade * strength
    cover *= dist > 0
    # on the page: no further up or down than the rows before and after, nor past the page's sides
    top, bottom = limits(spot, lattice)
    half = geo['painted_w'] // 2
    left, upper = spot['x'] - x0, spot['y'] - y0
    a, b = max(0, -half - left), min(cw, half - left)
    c, d = max(0, top - upper), min(ch, bottom - upper)
    geo = {**geo, **dict(cw=b - a, ch=d - c, x0=x0 - a, y0=y0 - c, X=left + a, Y=upper + c)}
    return sheet(ink[c:d, a:b], settled(finer(cover[c:d, a:b], geo))), geo


# ---------------------------------------------------------------------------------------------
# The painted exterior: the wider scene, edge to edge
# ---------------------------------------------------------------------------------------------
def painted_geometry(lattice, settings, picture, rect, spot):
    """The canvas for a painted exterior: as far each way as the painting goes, the page allows
    and the scene wants. A scene's settings may stop its field short on a side, `reach` giving
    how far it may go there as a share of the photo's width or height: 0 ends it at the photo's
    edge."""
    L = LATTICES[lattice]
    pw, ph, x, y = [spot[k] for k in ('pw', 'ph', 'x', 'y')]
    kx, ky = pw / (rect[2] - rect[0]), ph / (rect[3] - rect[1])  # this layout's cells per cell of the picture
    wanted = settings.get('reach', {})
    painted = dict(left=int(rect[0] * kx), right=int((picture.shape[1] - rect[2]) * kx),
                   top=int(rect[1] * ky), bottom=int((picture.shape[0] - rect[3]) * ky))
    reach = {side: min(cells, max(0, round(wanted[side] * (ph if side in ('top', 'bottom') else pw)))) if side in wanted else cells
             for side, cells in painted.items()}
    top, bottom = limits(spot, lattice)
    half = L['painted_w'] // 2
    X0, X1 = max(x - reach['left'], -half), min(x + pw + reach['right'], half)
    Y0, Y1 = max(y - reach['top'], top), min(y + ph + reach['bottom'], bottom)
    return {**L, **dict(pw=pw, ph=ph, cw=X1 - X0, ch=Y1 - Y0, x0=x - X0, y0=y - Y0, X=X0, Y=Y0)}


def carried_into(picture, rect, carried, carried_rect, where, seed):
    """A painting with its lower part given over to the photo carried on past its own edges
    (surrounding_picture), for a scene whose painting shows something below the photo that was
    not there. `where` is {'below': share}: the share of the photo's height down which the
    change is made, on both sides of the photo and under it, along a line that wanders. What is
    carried dims as it leaves the photo and has gone dark before it runs out, so the ground
    falls away below the photo instead of meeting what the painting put there.
    `picture` and `rect` are the painting and the photo's box in it; `carried` and
    `carried_rect` the same for the carried picture, which is coarser and smaller."""
    X0, Y0, X1, Y1 = rect
    H, W = picture.shape[:2]
    k = (X1 - X0) / (carried_rect[2] - carried_rect[0])  # the painting's samples to one of the carried picture's
    h, w = carried.shape[:2]
    # the first rows under the photo are where the carrying starts, and are hazy with it: they
    # are passed over, and what lies below them moves up
    haze = 9
    carried = np.concatenate([carried[:carried_rect[3]], carried[carried_rect[3] + haze:], carried[-haze:]])
    size = (round(w * k), round(h * k))
    big = np.dstack([np.asarray(Image.fromarray(np.ascontiguousarray(carried[..., c]), 'F').resize(size, Image.BICUBIC), np.float32)
                     for c in range(3)])
    left, top = round(X0 - carried_rect[0] * k), round(Y0 - carried_rect[1] * k)
    laid, there = np.zeros_like(picture), np.zeros((H, W), np.float32)
    a, b, c, d = max(left, 0), min(left + size[0], W), max(top, 0), min(top + size[1], H)
    laid[c:d, a:b] = big[c - top:d - top, a - left:b - left]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # how far inside the carried picture's own extent a place is, in its cells
    there[c:d, a:b] = (np.minimum(np.minimum(xx[c:d, a:b] - a, b - 1 - xx[c:d, a:b]),
                                  np.minimum(yy[c:d, a:b] - c, d - 1 - yy[c:d, a:b])) / k)
    noise = Noise(9000 + seed)
    cell = (X1 - X0) / 240  # about a cell of the wide layout
    wob = noise.fbm(xx / (30 * cell) + 1.7, yy / (30 * cell) + 5.3, 2)
    line = Y0 + where['below'] * (Y1 - Y0) + 14 * cell * wob
    under = smoothstep(-5 * cell, 5 * cell, yy - line)
    off = np.hypot(np.maximum(np.maximum(X0 - xx, xx - X1), 0), np.maximum(np.maximum(Y0 - yy, yy - Y1), 0)) / cell
    dim = 1 - 0.9 * smoothstep(14, 78, off * (1 + 0.5 * noise.fbm(xx / (22 * cell) + 8.1, yy / (22 * cell) + 3.9, 2)))
    dim *= smoothstep(0, 14, there)
    under = under[..., None]
    return picture * (1 - under) + laid * dim[..., None] ** (1 / 2.2) * under


def kept(settings, geo):
    """1 where the field is drawn, falling against the stretches of the photo's edge that people
    are cut off by. Each stretch gets a shallow pool that hugs it, where the field thins towards
    the charcoal under it, so a body ends in shade, not in the scene, and the scene goes on
    around it. The pool is never emptied: a photo is not left with a bar of bare ground along
    its edge. The paintings do not carry people past the photo, so the pool only has to cover
    the cut itself."""
    pw, ph, cw, ch, x0, y0 = [geo[k] for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')]
    cy, cx = (np.mgrid[0:ch * FINE, 0:cw * FINE] + 0.5) / FINE
    radius = 0.1 * min(pw, ph)
    # the pool's outline swells and narrows, so it is a pool and not a band along the edge
    wander = Noise(7000 + pw + ph).fbm(cx / (1.1 * radius), cy / (1.1 * radius), 2)
    wander = smoothstep(-0.4, 0.4, wander) - 0.5
    keep = np.ones(cx.shape)
    for side, lo, hi, value in settings.get('mute', []):
        if side in ('top', 'bottom'):
            ay = by = y0 + (ph if side == 'bottom' else 0)
            ax, bx = x0 + lo * pw, x0 + hi * pw
        else:
            ax = bx = x0 + (pw if side == 'right' else 0)
            ay, by = y0 + lo * ph, y0 + hi * ph
        t = np.clip(((cx - ax) * (bx - ax) + (cy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        away = np.hypot(cx - (ax + t * (bx - ax)), cy - (ay + t * (by - ay))) / radius
        value = max(value, POOL)
        keep *= value + (1 - value) * smoothstep(0.1, 1.0, away * (1 + 0.9 * wander))
    return keep


def build_painted_exterior(shown, number, lattice, settings, picture, rect, spot):
    """The exterior drawn from a painting of the wider scene, for one layout. `spot` is the
    scene's place on the page (page_plan). Between two rows the fields change places gradually:
    the upper one thins as the lower one fills, cell for cell, so the two never fight over a dot.
    Two photos in one row are kept apart on the page itself (adventureDots.js)."""
    L = LATTICES[lattice]
    settings = {**settings, **settings.get('painted', {})}  # what a scene asks for only when painted
    geo = painted_geometry(lattice, settings, picture, rect, spot)
    pw, ph, cw, ch, x0, y0 = [geo[k] for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')]
    fine = {**geo, **{k: geo[k] * FINE for k in ('pw', 'ph', 'cw', 'ch', 'x0', 'y0')}}

    cy, cx = (np.mgrid[0:ch * FINE, 0:cw * FINE] + 0.5) / FINE  # in cells, FINE samples to each
    across, down_page = cx + geo['X'], cy + geo['Y']             # on the page: from its centre line, from the first row's top
    grain = 26 if lattice == 'wide' else 14
    # how near the photo a place is: 1 on it and beside it, 0 from about `lit` cells out, the
    # line between wandering so that the brighter ground is a pool and not a frame
    outside = np.hypot(np.maximum(np.maximum(x0 - cx, cx - x0 - pw), 0), np.maximum(np.maximum(y0 - cy, cy - y0 - ph), 0))
    pool = 1 + 0.9 * Noise(8000 + number).fbm(across / (1.5 * grain) + 2.2, down_page / (1.5 * grain) + 6.4, 2)
    near = 1 - smoothstep(0.12, 1.0, outside / (L['lit'] * pool))
    ink, tone = true_tones(sample(picture, rect, fine), settings, near)
    (band_top, band_bottom), (top, bottom) = spot['band'], limits(spot, lattice)

    def changeover(pair, gap, into):
        """Share kept by the upper row of a pair, `into` cells down from its band. Each row
        keeps the ground nearest its own photos, and the line they change places along wanders
        up and down between them."""
        p = np.clip(into / gap, 0, 1)
        wander = Noise(4000 + pair).fbm(across / (1.3 * grain) + 3.1, into / (1.3 * grain) + 7.7, 3)
        return 1 - smoothstep(0.3, 0.7, p + 0.55 * wander * np.sin(np.pi * p))

    def trail_off(seed, into, length):
        """At the ends of the page there is no neighbour: the field gives out along a line that
        wanders, nearer the photo in some places and further in others, and it has gone
        altogether by the time it would be cut off."""
        wander = Noise(5000 + seed).fbm(across / (1.6 * grain) + 1.3, into / (1.6 * grain) + 2.9, 2)
        ends = 0.52 + 0.4 * wander
        return 1 - smoothstep(ends - 0.14, ends + 0.14, into / length)

    cover = tone * kept(settings, geo)
    up, down = band_top - down_page, down_page - band_bottom   # cells above the row, below it
    top_keep = (1 - changeover(spot['above'][0], band_top - top, down_page - top) if spot['above']
                else trail_off(spot['seed'], up, band_top - top))
    bottom_keep = (changeover(spot['seed'], bottom - band_bottom, down) if spot['below']
                   else trail_off(spot['seed'] + 50, down, bottom - band_bottom))
    cover *= np.where(up > 0, top_keep, 1) * np.where(down > 0, bottom_keep, 1)
    # where the painting stops short of the next row, and at the far left and right, it frays.
    # The line it ends on wanders in and out, and the fringe along it is deep in some places and
    # hardly there in others, so the end never reads as the side of a rectangle
    edge = Noise(6000 + number)
    inset = grain * (1.6 * smoothstep(-0.4, 0.4, edge.fbm(cx / (2.2 * grain) + 31, cy / (2.2 * grain) + 17, 2))
                     + 1.3 * np.clip(0.5 + edge.fbm(cx / (0.7 * grain) + 3, cy / (0.7 * grain) + 23, 2), 0, 1))
    fringe = grain * (1.1 + 0.8 * edge.fbm(cx / (0.5 * grain) + 9, cy / (0.5 * grain) + 4, 2))

    def frayed(to_end, depth=1.0):
        return smoothstep(0, 1, (to_end - inset * depth) / (fringe * (0.5 + 0.5 * depth)))

    def room(cells):
        """How deep an end may fray where the field reaches only `cells` past the photo: not so
        deep that bare ground would come up near the photo, inside the ground that is lit for it."""
        return float(np.clip((cells - 0.6 * L['lit'] - 0.95 * grain) / (3.85 * grain), 0.2, 1))

    def out_of_sight(spare):
        """A field that runs off the screen ends out of sight, and is frayed less the further out that is."""
        return float(np.clip(1 - spare / (1.5 * grain), 0.3, 1))
    cover *= frayed(cx, min(room(x0), out_of_sight(-L['screen'] / 2 - geo['X'])))
    cover *= frayed(cw - cx, min(room(cw - x0 - pw), out_of_sight(geo['X'] + cw - L['screen'] / 2)))
    if geo['Y'] > top:
        cover *= frayed(cy, room(y0))
    if geo['Y'] + ch < bottom:
        cover *= frayed(ch - cy, room(ch - y0 - ph))

    def flatten(inside, lo, hi):
        """Where the field cannot show it is left empty and one colour, which costs nothing to store."""
        nonlocal cover, ink
        flat = smoothstep(lo, hi, inside)
        if (flat > 0.999).any():
            ink += (ink[flat > 0.999].mean(axis=0) - ink) * flat[..., None]
        cover *= 1 - flat
    # under its own photo the field is wanted only along the edge, as deep as the page lets the
    # photo break up into dots, and under a photo beside it not at all
    deep = L['band'] * WEAR
    flatten(np.minimum(np.minimum(cx - x0, x0 + pw - cx), np.minimum(cy - y0, y0 + ph - cy)), deep + 2, deep + 6)
    for _, mx, my, mw, mh in spot['mates']:
        flatten(np.minimum(np.minimum(across - mx, mx + mw - across), np.minimum(down_page - my, my + mh - down_page)), 2, 6)
    return sheet(ink.reshape(ch, FINE, cw, FINE, 3).mean(axis=(1, 3)), settled(cover)), geo


def build_scene(job):
    """Everything for one scene: its photos, its two dither assets, and its entry in the data.
    Returns (the entry, a line saying how the exterior was made)."""
    scene, args, spots = job['scene'], job['args'], job['spots']
    number, slug = scene['number'], scene['slug']
    folder = os.path.join(args.out, slug)
    os.makedirs(folder, exist_ok=True)
    photo = load_original(job['original'])
    if 'crop' in scene:
        photo = photo.crop(scene['crop'])
    aspect = photo.width / photo.height
    wide = geometry(aspect, 'wide')  # the photo's cells alone on a wide row: the photo file and the painting are cut to these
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
        # how far the painting is wanted each way: to the page's sides and to the rows before
        # and after, on whichever layout asks for more. It is kept at the wide layout's FINE
        # samples per cell
        need = dict(left=0, right=0, top=0, bottom=0)
        for lattice, spot in spots.items():
            scale = wide['pw'] / spot['pw']
            top, bottom = limits(spot, lattice)
            half = LATTICES[lattice]['painted_w'] // 2
            for side, cells in (('left', spot['x'] + half), ('right', half - spot['x'] - spot['pw']),
                                ('top', spot['y'] - top), ('bottom', bottom - spot['y'] - spot['ph'])):
                need[side] = max(need[side], math.ceil(cells * scale) * FINE)
        picture, rect, score = painted_picture(
            load_original(painting), shown, wide['pw'] * FINE, wide['ph'] * FINE, need, oklab, oklab_to_rgb)
        if score < 0.5:
            how = (f'the photo was not found in {os.path.basename(painting)} (match {score:.2f}); '
                   'carried from the photo instead')
            painting = None
        else:
            how = f'painted from {os.path.basename(painting)} (match {score:.2f})'
    if not painting:
        picture, rect = surrounding_picture(shown, number, settings, args.cache)
    elif settings.get('painted', {}).get('carried'):
        picture = carried_into(picture, rect, *surrounding_picture(shown, number, settings, args.cache),
                               settings['painted']['carried'], number)
        how += ', its lower part carried from the photo'
    for lattice, spot in spots.items():
        build = build_painted_exterior if painting else build_exterior
        image, geo = build(shown, number, lattice, settings, picture, rect, spot)
        name = f"dither{geo['suffix']}.webp"
        image.save(os.path.join(folder, name), 'WEBP', quality=args.quality, method=6)
        art = dict(src=f'/adventures/{slug}/{name}', x=geo['X'], y=geo['Y'], width=geo['cw'], height=geo['ch'],
                   cells=dict(x=spot['x'], y=spot['y'], width=geo['pw'], height=geo['ph']),
                   edge=dict(band=geo['band'], corner=geo['corner']), flip=spot['flip'])
        for _, x, y, w, h in spot['mates']:
            art['beside'] = dict(x=x, y=y, width=w, height=h, second=spot['last'], seed=spot['seed'])
        record['exterior' if lattice == 'wide' else 'exteriorSmall'] = art
    return record, f'{slug}: {how}'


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
    ap.add_argument('--quality', type=int, default=64, help='WebP quality of the dither assets')
    ap.add_argument('--jobs', type=int, default=1, help='how many scenes to build at once')
    args = ap.parse_args()

    scenes = json.load(open(args.scenes))
    only = {int(n) for n in args.only.split(',')} if args.only else None
    # scenes that are not rebuilt this time keep the entry they already have
    known = {}
    if os.path.exists(args.data):
        text = open(args.data).read()
        start = text.index('const scenes = ') + len('const scenes = ')
        known = {r['number']: r for r in json.JSONDecoder().raw_decode(text[start:])[0]}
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
            if 'crop' in scene:
                left, top, right, bottom = scene['crop']
                if not (0 <= left < right <= w and 0 <= top < bottom <= h):
                    ap.error(f"crop for {scene['slug']} is outside the upright photograph")
                w, h = right - left, bottom - top
            shape[number] = w / h
        elif number in known and os.path.exists(os.path.join(args.out, scene['slug'], 'dither.webp')):
            shape[number] = known[number]['original']['width'] / known[number]['original']['height']
    order = sorted(shape)
    placed = {scene['number']: {k: scene[k] for k in ('beside', 'side') if k in scene} for scene in scenes}
    plans = {lattice: page_plan(order, shape, placed, lattice) for lattice in LATTICES}

    jobs, moved = [], []
    for scene in scenes:
        number = scene['number']
        if originals.get(number):
            jobs.append(dict(scene=scene, args=args, original=originals[number],
                             spots={lattice: plans[lattice][number] for lattice in LATTICES}))
            continue
        if only is None or number in only:
            missing.append(scene['source'])
        if number in known and os.path.exists(os.path.join(args.out, scene['slug'], 'dither.webp')):
            records.append(known[number])
            # an entry kept from an earlier run is only right while the page around it has not changed
            for lattice, key in (('wide', 'exterior'), ('small', 'exteriorSmall')):
                spot, cells = plans[lattice][number], known[number][key]['cells']
                if (spot['x'], spot['y'], spot['pw'], spot['ph']) != tuple(cells.get(k) for k in ('x', 'y', 'width', 'height')):
                    moved.append(number)
    if args.jobs > 1:
        with concurrent.futures.ProcessPoolExecutor(args.jobs) as pool:
            for record, line in pool.map(build_scene, jobs):
                records.append(record)
                print(line, flush=True)
    else:
        for job in jobs:
            record, line = build_scene(job)
            records.append(record)
            print(line, flush=True)

    records.sort(key=lambda r: r['number'])
    lines = ['// Written by tools/adventures/build_scenes.py from tools/adventures/scenes.json. Do not edit by hand.',
             '',
             '// How a dither asset is laid out. The dots\' colours are at the top left, `ink` pixels to a cell;',
             '// `gutter` rows under them comes the dots\' cover, `cover` pixels to a cell, as greys from `floor`',
             '// (no dots) to 255 (a dot in every place).',
             'export const sheet = ' + json.dumps(dict(ink=1, cover=FINE, gutter=GUTTER, floor=FLOOR)),
             '',
             '// One entry per scene, in scroll order. Everything is in cells of the page\'s grid, across from the',
             '// page\'s centre line and down from the top of the first photo: `x`, `y`, `width` and `height` are the',
             '// exterior\'s, `cells` is the photo, and `edge` is how far in the photo breaks up into dots, on average,',
             '// and how round its corners are. Rows take turns to `flip` the end their dots are counted from. A photo',
             '// that shares its row has `beside`: the other photo, which of the two it is, and the row\'s seed.',
             'const scenes = ' + json.dumps(records, indent=2, ensure_ascii=False),
             '', 'export default scenes', '']
    with open(args.data, 'w') as f:
        f.write('\n'.join(lines))
    print(f'{len(records)} scenes in {os.path.relpath(args.data, ROOT)}')
    if missing:
        print('missing originals:', ', '.join(missing), file=sys.stderr)
    if moved:
        print('their place on the page has changed, so they need building again:',
              ', '.join(f'{n:02d}' for n in sorted(set(moved))), file=sys.stderr)


if __name__ == '__main__':
    main()
