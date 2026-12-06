"""Fits a painting of the wider scene round its photograph.

The painting comes from an image model given one of the prompts in prompts.md: the photograph
in the middle of a larger picture, with the place it was taken painted around it. Models do
not put the photograph back exactly where it was, or at exactly the size and colour it had,
so before anything is drawn from the painting it is:

1. found      the photograph is located inside the painting by matching, to a fraction of a pixel
2. matched    the painting's colours are brought to the photograph's where the two overlap
3. gridded    the painting is resampled so the photograph covers exactly its cells on the page's
              grid, giving one colour per cell for as far as the painting reaches

The result is a plain picture and the photo's place in it, the same thing outpaint.py makes
from the photograph alone. Turning it into dots is build_scenes.py's job.
"""
import glob
import os

import numpy as np
from PIL import Image
from scipy.signal import fftconvolve

from prompts import canvas_rect

SS = 3  # samples per cell, each way, when the painting is brought onto the grid


def find_painting(folder, number):
    """The painting saved for a scene: NN.png, NN.jpg, NN.webp, or a name starting 'NN-' or 'NN_'."""
    for pattern in (f'{number:02d}.*', f'{number:02d}[-_ ]*'):
        hits = sorted(h for h in glob.glob(os.path.join(glob.escape(folder), pattern))
                      if h.lower().endswith(('.png', '.jpg', '.jpeg', '.webp')))
        if hits:
            return hits[0]
    return None


def grey(image, size=None):
    if size:
        image = image.resize(size, Image.LANCZOS)
    return np.asarray(image.convert('L'), np.float32) / 255


def correlation(image, template):
    """How well the template matches at every place it fits inside the image, -1..1."""
    t = template - template.mean()
    ones = np.ones_like(template)
    total = fftconvolve(image, ones, mode='valid')
    squares = fftconvolve(image * image, ones, mode='valid')
    spread = np.maximum(squares - total * total / template.size, 1e-6)
    return fftconvolve(image, t[::-1, ::-1], mode='valid') / np.sqrt(spread * (t * t).sum())


def find_photo(painting, photo):
    """Where the photo sits in the painting: (left, top, width, height) in painting pixels, and
    how sure the match is (above 0.5 is a clear find)."""
    aspect = photo.width / photo.height
    gx, gy, gw, gh = canvas_rect(aspect, painting.size)

    # roughly: any size from a quarter smaller to a quarter larger than asked for, anywhere
    f = 480 / painting.width
    small = grey(painting, (480, round(painting.height * f)))
    best = (-1, None)
    for k in np.arange(0.76, 1.26, 0.02):
        tw = round(gw * f * k)
        th = round(tw / aspect)
        if tw >= small.shape[1] or th >= small.shape[0] or th < 8:
            continue
        found = correlation(small, grey(photo, (tw, th)))
        y, x = np.unravel_index(found.argmax(), found.shape)
        if found[y, x] > best[0]:
            best = (found[y, x], (x / f, y / f, tw / f, th / f))
    if best[1] is None:
        return (gx, gy, gw, gh), 0.0

    # closely: around that, with width and height free to differ a little
    f = min(1.0, 1440 / painting.width)
    large = grey(painting, (round(painting.width * f), round(painting.height * f)))
    x0, y0, w0, h0 = [v * f for v in best[1]]
    reach = 10
    score, rect = -1, best[1]
    for k in np.arange(0.972, 1.0281, 0.004):
        for stretch in (-0.012, -0.006, 0.0, 0.006, 0.012):
            tw, th = round(w0 * k), round(w0 * k / aspect * (1 + stretch))
            cx, cy = x0 + w0 / 2, y0 + h0 / 2
            left, top = round(cx - tw / 2) - reach, round(cy - th / 2) - reach
            if left < 0 or top < 0 or left + tw + 2 * reach > large.shape[1] or top + th + 2 * reach > large.shape[0]:
                continue
            found = correlation(large[top:top + th + 2 * reach, left:left + tw + 2 * reach], grey(photo, (tw, th)))
            y, x = np.unravel_index(found.argmax(), found.shape)
            if found[y, x] <= score:
                continue
            score = found[y, x]
            # the peak to a fraction of a pixel, from the three values across it each way
            dx = dy = 0.0
            if 0 < x < found.shape[1] - 1:
                a, b, c = found[y, x - 1], found[y, x], found[y, x + 1]
                dx = 0.5 * (a - c) / (a - 2 * b + c - 1e-9)
            if 0 < y < found.shape[0] - 1:
                a, b, c = found[y - 1, x], found[y, x], found[y + 1, x]
                dy = 0.5 * (a - c) / (a - 2 * b + c - 1e-9)
            rect = ((left + x + dx) / f, (top + y + dy) / f, tw / f, th / f)
    return rect, float(score)


def on_the_grid(painting, rect, pw, ph, limit):
    """The painting resampled to one colour per cell, with the photo's box exactly pw by ph cells.
    `limit` is the most cells wanted past the photo on each side: left, right, top, bottom.
    Returns (array H x W x 3, 0..1) and the photo's place in it (left, top, right, bottom)."""
    x, y, w, h = rect
    sx, sy = w / pw, h / ph  # painting pixels per cell
    left = int(max(0, min(x // sx, limit['left'])))
    right = int(max(0, min((painting.width - x - w) // sx, limit['right'])))
    top = int(max(0, min(y // sy, limit['top'])))
    bottom = int(max(0, min((painting.height - y - h) // sy, limit['bottom'])))
    W, H = pw + left + right, ph + top + bottom
    fine = painting.transform((W * SS, H * SS), Image.AFFINE,
                              (sx / SS, 0, x - left * sx, 0, sy / SS, y - top * sy), resample=Image.BICUBIC)
    cells = (np.asarray(fine, np.float32) / 255).reshape(H, SS, W, SS, 3).mean(axis=(1, 3))
    return cells, (left, top, left + pw, top + ph)


def match_colours(picture, rect, photo_cells, to_lab, from_lab):
    """Brings the painting's colours to the photograph's, judged where the painting shows the
    photograph. to_lab / from_lab convert between sRGB and a perceptual space."""
    x0, y0, x1, y1 = rect
    theirs, ours = to_lab(picture[y0:y1, x0:x1]), to_lab(photo_cells)
    lab = to_lab(picture)
    for c in range(3):
        gain = np.clip(ours[..., c].std() / max(theirs[..., c].std(), 1e-4), 0.8, 1.25)
        lab[..., c] = (lab[..., c] - theirs[..., c].mean()) * gain + ours[..., c].mean()
    lab[..., 0] = np.clip(lab[..., 0], 0, 1)
    return np.clip(from_lab(lab), 0, 1)


def painted_picture(painting, shown, pw, ph, limit, to_lab, from_lab):
    """The painting as a picture on the grid with the real photograph set into it. `limit` is
    how far past the photo the picture is wanted on each side. Returns (picture, rect, score); a
    score under 0.5 means the photograph was not clearly found."""
    place, score = find_photo(painting, shown)
    picture, rect = on_the_grid(painting, place, pw, ph, limit)
    photo_cells = np.asarray(shown.resize((pw, ph), Image.LANCZOS), np.float32) / 255
    picture = match_colours(picture, rect, photo_cells, to_lab, from_lab)
    x0, y0, x1, y1 = rect
    picture[y0:y1, x0:x1] = photo_cells
    return picture.astype(np.float32), rect, score
