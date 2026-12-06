"""Writes the outpaint prompts, and the canvases that go with them.

An image model paints the wider scene around each photograph, and the dots around the
photo are drawn from that painting. This script prepares what the model is given:

  prompts.md            one prompt per scene, ready to paste (always written)
  --kit DIR             also write, for each scene, DIR/NN-slug.jpg (the photograph on a
                        grey 4:3 canvas) and DIR/NN-slug.txt (its prompt)

    python3 tools/adventures/prompts.py
    python3 tools/adventures/prompts.py --kit /path/outside/the/repo

The wording shared by every prompt is in this file. What is particular to a scene, the
things that leave each edge and the things that must not recur, is in directions.json. A
scene whose photo stands at one side of the page has an "anchor" there, "left" or "right":
its photograph goes against that edge of the canvas and is painted outward from the others.
"""

import argparse
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent

CANVAS = (2048, 1536)
GREY = (128, 128, 128)


def canvas_layout(aspect):
    """Where a photo of this width / height sits on the 4:3 canvas: the axis it is sized
    along, and the share of that axis it takes. Chosen so the painted surroundings reach
    the edge of a wide screen and across the gap to the next photo, on both layouts."""
    if aspect >= 1.6:
        return 'width', 0.50
    if aspect >= 1:
        return 'width', 0.46
    if aspect >= 0.6:
        return 'height', 0.48
    return 'height', 0.50


def canvas_rect(aspect, size=CANVAS, anchor=None):
    """The photo's box on the canvas, in pixels: left, top, width, height. It is centred unless
    `anchor` puts it against the canvas's left or right edge."""
    cw, ch = size
    axis, share = canvas_layout(aspect)
    if axis == 'width':
        w = round(cw * share / 2) * 2
        h = round(w / aspect / 2) * 2
    else:
        h = round(ch * share / 2) * 2
        w = round(h * aspect / 2) * 2
    x = dict(left=0, right=cw - w).get(anchor, (cw - w) // 2)
    return x, (ch - h) // 2, w, h


def placement(aspect):
    if aspect is None:
        return ("at half of the picture's width if the photograph is wider than it is tall, "
                "or at half of the picture's height if it is taller than it is wide")
    axis, share = canvas_layout(aspect)
    amount = 'half' if share == 0.5 else f'a little under half ({round(share * 100)}%)'
    return f"at {amount} of the picture's {axis}"


def prompt(d, aspect):
    anchor = d.get('anchor')
    if anchor:
        where = f'sits against its {anchor}-hand edge, halfway up'
        fallback = f'against the {anchor}-hand edge, halfway up, {placement(aspect)}'
        runs_on = (f'The new picture runs straight on from its other three edges with no visible seam, and '
                   f'fills the canvas to every edge; nothing is painted past the photograph\'s {anchor}-hand edge.')
    else:
        where = 'sits in its centre'
        fallback = f'in the exact centre {placement(aspect)}'
        runs_on = ('The new picture runs straight on from all four of its edges with no '
                   'visible seam, and fills the canvas to every edge.')
    out = [
        'Extend this photograph into the wider scene around it.',
        '',
        'CANVAS',
        f'The attached image is a 4:3 canvas. The photograph {where}, and the flat '
        'grey around it is empty space: paint over all of the grey. (If your image has no grey '
        'border, zoom out instead: make a 4:3 landscape picture with the whole photograph '
        f'{fallback}, and paint everything around it.)',
        'Leave the photograph itself exactly as it is: same place, same size, not cropped, '
        'rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur '
        f'around it. {runs_on} Output one 4:3 landscape image at '
        'the largest size available.',
        '',
        'THE WIDER SCENE',
        'Paint what a much wider lens would have seen from the same spot at the same moment: '
        'one continuous, real place, photographed rather than illustrated. Keep the same eye '
        'level, camera tilt, horizon, perspective and scale, and the same weather, time of '
        'day, light direction and colours. Every line that reaches an edge of the photograph '
        'carries on from exactly that point at the same angle. Make it a view worth stepping '
        'back for: large clear forms, real depth from near to far, strong light and shadow. '
        'Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.',
    ]
    if d.get('tilt'):
        out.append(d['tilt'])
    out += ['', 'THIS PHOTOGRAPH', d['shows'], '', 'AROUND IT']
    out += [f'{side.capitalize()}: {d[side]}' for side in ('left', 'right', 'above', 'below') if side in d]
    if d.get('extra'):
        out.append(d['extra'])

    once = d.get('once', '')
    if once.endswith(('appear', 'appears')):
        once += ' once, inside the photograph only'
    rules = ['Do not repeat, mirror or tile anything from the photograph.' + (f' {once}.' if once else '')]
    if d.get('never'):
        rules.append(d['never'])
    rules.append('Add no people, animals, vehicles, signs or lettering.')
    rules.append(d.get('built') or 'Add no buildings or other structures.')
    if d.get('people'):
        rules.append(d['people'])
    if d.get('car'):
        rules.append('Left, right and above show the open landscape, not the inside of the car: '
                     'no window frame, pillars, mirror, roof, steering wheel or instruments. '
                     'The dashboard stays plain and unlit.')
    rules.append('Add no sun, lens flare, text, watermark, border, collage or split panels.')
    out += ['', 'RULES'] + [f'- {line}' for line in rules]
    return '\n'.join(out)


def aspects():
    """Width / height of each photograph on the page, by scene number."""
    source = (ROOT / 'src/pages/adventureData.js').read_text()
    records = json.loads(source[source.index('[', source.index('const scenes')):source.rindex(']') + 1])
    return {r['number']: r['original']['width'] / r['original']['height'] for r in records}


INTRO = """# Outpaint prompts for the adventures page

One prompt per scene, for an image model that edits a picture from an instruction. The model
paints the wider scene around the photograph as an ordinary photograph. It does not draw the
dots: `build_scenes.py` makes those from what it paints.

For each scene:

1. Attach the scene's canvas, `NN-slug.jpg`: the photograph on a grey 4:3 canvas, in the
   centre, or against one edge for a photo that stands at that side of the page.
   `python3 tools/adventures/prompts.py --kit DIR` writes them. Without a canvas, attach the
   plain photograph; the prompt covers both.
2. Paste the prompt.
3. Check the result: the photograph is still where the canvas had it at the same size, no grey
   is left, nothing has a frame round it, and the subject of the photograph is not repeated
   outside it. Run it again if not.
4. Save it under the scene's number, `01.png` (`.jpg` and `.webp` are fine too), all in one
   folder.

Then `python3 tools/adventures/build_scenes.py --raw ORIGINALS --outpaints FOLDER` draws each
scene's dots from its painting. A scene without a painting keeps the field carried out of its
own photo.

This file is written by `prompts.py` from `directions.json`. Change those, not this.
"""


def main():
    args = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    args.add_argument('--kit', type=Path, help='also write a canvas and a prompt file per scene here')
    args.add_argument('--photos', type=Path, default=ROOT / 'public/adventures',
                      help='where the scene folders with photo.webp are')
    args = args.parse_args()

    scenes = json.loads((HERE / 'scenes.json').read_text())
    directions = json.loads((HERE / 'directions.json').read_text())
    known = aspects()

    page = [INTRO]
    for scene in scenes:
        number = scene['number']
        direction = directions[f'{number:02d}']
        text = prompt(direction, known.get(number))
        page.append(f"## {number:02d}. {scene['title']}\n\n"
                    f"Attach `{scene['slug']}.jpg`, or the photograph `{scene['source']}`. "
                    f"Save the result as `{number:02d}.png`.\n\n```text\n{text}\n```\n")
        if not args.kit:
            continue
        args.kit.mkdir(parents=True, exist_ok=True)
        (args.kit / f"{scene['slug']}.txt").write_text(text + '\n')
        photo = args.photos / scene['slug'] / 'photo.webp'
        if not photo.exists():
            print(f"{scene['slug']}: no photo here, so no canvas; attach {scene['source']} instead")
            continue
        from PIL import Image
        shown = Image.open(photo).convert('RGB')
        x, y, w, h = canvas_rect(shown.width / shown.height, anchor=direction.get('anchor'))
        canvas = Image.new('RGB', CANVAS, GREY)
        canvas.paste(shown.resize((w, h), Image.LANCZOS), (x, y))
        canvas.save(args.kit / f"{scene['slug']}.jpg", quality=92, subsampling=0)

    (HERE / 'prompts.md').write_text('\n'.join(page))
    print(f'{len(scenes)} prompts written to {HERE / "prompts.md"}')


if __name__ == '__main__':
    main()
