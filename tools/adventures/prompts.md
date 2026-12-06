# Outpaint prompts for the adventures page

One prompt per scene, for an image model that edits a picture from an instruction. The model
paints the wider scene around the photograph as an ordinary photograph. It does not draw the
dots: `build_scenes.py` makes those from what it paints.

For each scene:

1. Attach the scene's canvas, `NN-slug.jpg`: the photograph centred on a grey 4:3 canvas.
   `python3 tools/adventures/prompts.py --kit DIR` writes them. Without a canvas, attach the
   plain photograph; the prompt covers both.
2. Paste the prompt.
3. Check the result: the photograph is still in the centre at the same size, no grey is left,
   nothing has a frame round it, and the subject of the photograph is not repeated outside it.
   Run it again if not.
4. Save it under the scene's number, `01.png` (`.jpg` and `.webp` are fine too), all in one
   folder.

Then `python3 tools/adventures/build_scenes.py --raw ORIGINALS --outpaints FOLDER` draws each
scene's dots from its painting. A scene without a painting keeps the field carried out of its
own photo.

This file is written by `prompts.py` from `directions.json`. Change those, not this.

## 01. Dunes under clouds

Attach `01-dunes-under-clouds.jpg`, or the photograph `20260710_132108.jpg`. Save the result as `01.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A broad, flat sheet of rippled sand under a big cloudy sky. A field of pale dunes rises from the middle of the frame and climbs toward the right edge. On the left the horizon is low and flat. Great Sand Dunes, Colorado.

AROUND IT
Left: The sand flat runs on, level and empty, to a low far horizon with a thin dark line of distant scrub. Nothing rises on this side.
Right: The dune ridge keeps climbing out of the frame at the same angle into one tall main dune: a single sharp crest, a sunlit windward face and one deep shaded lee slope. Far behind it, darker, the wall of a mountain range.
Above: The same cloud deck carries on upward: broken cumulus with flat grey bases and bright tops, blue gaps between them, the clouds growing larger overhead.
Below: The sand flat comes toward the camera. Its wind ripples widen and deepen as they get nearer, crossed by one long diagonal cloud shadow.

RULES
- Do not repeat, mirror or tile anything from the photograph. The tall dune on the right is the only new landmark.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 02. Across the mountain lake

Attach `02-across-the-mountain-lake.jpg`, or the photograph `20260709_164246.jpg`. Save the result as `02.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width if the photograph is wider than it is tall, or at half of the picture's height if it is taller than it is wide, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A blue mountain lake seen from its shore: level water carrying cloud reflections, a low wooded bank on the left, evergreens close by on the right, and across the water a broad rocky summit with a smaller pointed ridge beside it. Grass and a sloping shore in the foreground. Likely Williams Creek Reservoir, Colorado.

AROUND IT
Left: The far shoreline stays dead level. The low wooded bank runs on and drops gently toward a distant inlet with forested hills behind it.
Right: The near bank of tall pines comes closer and larger: trunks and dark boughs with the lake glinting between them. Behind the trees the skyline simply slopes away; no second mountain.
Above: Open summer sky with a few big bright cumulus, the same clouds that are reflected in the water.
Below: The sloping shore comes toward the camera: lakeside grasses, a strip of wet gravel, shallow clear water over stones. Reflections stay on the water only.

RULES
- Do not repeat, mirror or tile anything from the photograph. The broad summit and the pointed ridge appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 03. Lake-side selfie

Attach `03-lake-side-selfie.jpg`, or the photograph `20260709_161445.jpg`. Save the result as `03.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.
Keep the tilt: the shoreline and the horizon carry on at the same slant as in the photograph. Do not level them.

THIS PHOTOGRAPH
A tilted selfie of two people in sun hats beside a mountain lake. Because the camera is tilted, the far shoreline, the forest and the mountain all slant across the frame. Pine boughs hang in the top left corner, clouds fill the top right, and lakeside grass shows at the bottom right.

AROUND IT
Left: The shaded near bank: dark pine trunks and boughs close to the camera, continuing from the branches in the top left corner.
Right: The lake carries on, silver where it reflects the clouds. The forested far shore crosses at the same slant and thins into the distance.
Above: The mountain's cliffs and summit complete themselves above the far shore, under towering bright clouds.
Below: At the bottom right, lakeside grasses and a dark shaded bank.

RULES
- Do not repeat, mirror or tile anything from the photograph. The two people, their hats and the mountain appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The two people are cut off by the bottom and left edges of the photograph. Do not paint the rest of them: no shoulders, arms, hands or clothing outside the photograph. Directly below and beside them paint only a plain, deeply shaded bank.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 04. Forest on the slope

Attach `04-forest-on-the-slope.jpg`, or the photograph `IMG_2344.HEIC`. Save the result as `04.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A mountainside covered in dark conifers under a deep blue sky with bright cumulus. A ridge with a band of bare rock runs across the middle and climbs toward the right. Pale green aspens show along the bottom edge.

AROUND IT
Left: The ridge dips lower and the uneven evergreen canopy rolls on, opening onto a further, bluer valley.
Right: The slope keeps rising at the same angle to one higher rocky shoulder, its cliff band catching the sun.
Above: Deep blue sky. The cumulus build taller above the ridge. Every cloud is in the sky; none sits in front of the mountain.
Below: The forest falls away downhill toward the camera into a sunlit stand of pale aspens and a strip of meadow, with deeper shade between the trunks.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 05. Pines above the creek

Attach `05-pines-above-the-creek.jpg`, or the photograph `IMG_2484.HEIC`. Save the result as `05.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A narrow canyon, seen upright. A layered sandstone cliff overhangs on the left, tall dark pines stand on both sides, and a shallow stony creek crosses the bottom. Blue sky and clouds show between the trees.

AROUND IT
Left: The layered cliff carries on past the frame: the same horizontal beds, stained and undercut, rising higher and leaning out over the creek.
Right: Tall pines on a steep bank, then the opposite canyon wall in shade.
Above: The pines reach their pointed tops and the cliff reaches its rim. A strip of blue sky with one bright cloud runs between them.
Below: The shingle bank and the shallow creek come toward the camera, with fewer and larger stones, clear water and a few silver glints.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 06. Under the rock overhang

Attach `06-under-the-rock-overhang.jpg`, or the photograph `20260709_110610(0).jpg`. Save the result as `06.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person stands beside a creek under a huge overhanging shelf of rock that juts in from the upper right. The creek runs between boulders toward the lower left. Tall pines fill the left side, with blue sky behind them.

AROUND IT
Left: The pine forest and the creek continue up the canyon: sunlit trunks against shaded slopes.
Right: The rock wall carries on: thick sandstone beds stacked one on another, curving round into one deep shadowed alcove.
Above: The underside of the overhang spreads out from the upper right like a ceiling, dark and layered. To the upper left, treetops and open blue sky.
Below: The creek slides out past the central boulders toward the lower left over cobbles, with shaded grass along the near bank.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 07. Boulders in the creek

Attach `07-boulders-in-the-creek.jpg`, or the photograph `20260709_125549.jpg`. Save the result as `07.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A shallow rocky creek runs toward the camera between steep forested slopes. Bright green shrubs crowd the left bank, tall dark conifers stand on the right, large boulders sit in mid-stream, and a canyon wall rises behind under deep blue sky.

AROUND IT
Left: The shrubby bank rises into a steep slope of evergreens and then a sunlit canyon wall.
Right: Taller conifers climb a darker, steeper slope, with bare rock showing through near the top.
Above: The conifers reach their pointed tops against deep blue sky, the canyon rims closing in on both sides.
Below: The channel comes straight toward the camera: gravel bars, rounded boulders that get larger with nearness, pale ripple lines on clear water.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 08. Above the creek

Attach `08-above-the-creek.jpg`, or the photograph `20260709_104933(0).jpg`. Save the result as `08.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person in a yellow shirt and white hat stands on a sunny trail above a creek. On the left the creek lies in a shaded gorge among dark pines. On the right a grassy slope climbs past a footpath to layered, overhanging rock. Clear blue sky.

AROUND IT
Left: The gorge carries on: the creek well below the trail, in shade, with dark pines climbing the far side.
Right: The sunlit rock layers build into one long sandstone ledge, with the footpath winding uphill beneath it through grass.
Above: Pine tops, the rim of the rock, and clear blue sky.
Below: The trail and its grassy bank come toward the camera, with flat slabs of fallen rock at the lower right.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The person is cut off by the bottom edge of the photograph. Do not paint the rest of them: no legs, clothing or shoes outside the photograph. Directly below them paint only plain trail in shade.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 09. Wildflowers along the trail

Attach `09-wildflowers-along-the-trail.jpg`, or the photograph `20260709_145717.jpg`. Save the result as `09.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright and from close by: purple wildflowers and green leaves beside a trail, a pale rock at the bottom, bare roots and a dirt path above.

AROUND IT
Left: Forest understory in mottled shade: leaves, grasses and gravel.
Right: The same understory, with the dirt trail curving away between rocks.
Above: The path climbs into shade under conifers: a few trunks and low boughs.
Below: Trail rocks and gravel close to the lens.
Stems continue only where they touch an edge. Outside the photograph, purple appears as a few separate blooms at most.

RULES
- Do not repeat, mirror or tile anything from the photograph. The cluster of purple flowers appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 10. Balloon over the meadow

Attach `10-balloon-over-the-meadow.jpg`, or the photograph `20260710_082335.jpg`. Save the result as `10.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A single hot-air balloon in a clear blue morning sky. Along the bottom, a pale meadow and a low ridge covered in pines, with a few houses among the trees and one far mountain peak.

AROUND IT
Left: The meadow and the low wooded ridge run on horizontally, with blue mountains far behind.
Right: The ridge carries on and steps down. The distant peak joins a longer, lower range.
Above: Open sky, a deeper blue toward the top, with at most a few thin high streaks of cloud.
Below: The meadow comes toward the camera: dry ochre grass in long early shadows.

RULES
- Do not repeat, mirror or tile anything from the photograph. The balloon appears once, inside the photograph only.
- No second balloon anywhere.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 11. Highway toward the mountains

Attach `11-highway-toward-the-mountains.jpg`, or the photograph `20260706_193011.jpg`. Save the result as `11.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width if the photograph is wider than it is tall, or at half of the picture's height if it is taller than it is wide, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A two-lane highway runs straight toward a distant mountain range under a broken evening sky, with desert scrub on both sides. Likely the approach to the Guadalupe Mountains, Texas, where the range ends in one sheer cliff.

AROUND IT
Left: Flat desert scrub to a low horizon. The ridgeline stays low and tapers away.
Right: The same scrubland. The range continues at the same height, then falls to the plain.
Above: The broken cloud carries on overhead, lit from low in the sky, with open patches of blue.
Below: The road comes toward the camera and widens: lane lines and both shoulders fan out from the photograph's own vanishing point, with gravel verges and roadside scrub.

RULES
- Do not repeat, mirror or tile anything from the photograph. The range's sheer end cliff appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 12. Roadside selfie

Attach `12-roadside-selfie.jpg`, or the photograph `20260706_193620.jpg`. Save the result as `12.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.
Keep the tilt: the road, the horizon and the cloud bank carry on at the same slant as in the photograph. Do not level them.

THIS PHOTOGRAPH
A tilted selfie of two people at a roadside pullout, seen upright. A two-lane road runs diagonally up the frame toward a mountain range. Desert scrub lies on the left, a gravel shoulder on the right, and a bank of broken cloud fills the sky.

AROUND IT
Left: Low desert scrub and open plain, slanting with the tilted horizon.
Right: The gravel shoulder and roadside scrub, then open desert.
Above: The road reaches its vanishing point at the foot of the range. The range carries on along the slanted horizon and the cloud bank spreads overhead.
Below: Plain asphalt and the white edge line.

RULES
- Do not repeat, mirror or tile anything from the photograph. The two people appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The two people are cut off by the bottom edge of the photograph. Do not paint the rest of them: no arms, hands, legs or clothing outside the photograph. Directly below them paint only plain asphalt in shade.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 13. Standing on the boulder

Attach `13-standing-on-the-boulder.jpg`, or the photograph `20260706_194434.jpg`. Save the result as `13.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person stands in profile on a large pale boulder. Behind, on the left, a steep mountain cliff stands against a backlit bank of cloud. The sky on the right is clear and deep blue. Dark brush surrounds the boulder. Guadalupe Mountains, Texas.

AROUND IT
Left: Dark low brush in the foreground, then the mountain's long ridge stepping down toward the plain under the glowing edges of the backlit clouds.
Right: The flat top of the boulder carries on out of the frame and breaks off into smaller pale rocks and dark thorny brush, with open sky beyond.
Above: The cloud bank towers on the left with bright rims. The sky to the right is clear and deepening.
Below: The base of the boulder, rubble and dark brush.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person, the boulder and the cliff appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 14. Selfie below the escarpment

Attach `14-selfie-below-the-escarpment.jpg`, or the photograph `IMG_2217.HEIC`. Save the result as `14.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A selfie: one person's head and shoulders at the lower right. Behind them a rocky desert slope with scrub, a highway with a guardrail, and a sheer mountain cliff at the upper left under blue sky with scattered cloud. Guadalupe Mountains, Texas.

AROUND IT
Left: The wall of the escarpment runs on to the left and the desert floor falls away below it. The highway curves out of sight.
Right: The dry slope climbs to the right: scree, angular limestone blocks, low scrub.
Above: Blue sky with broken white cloud above the cliff.
Below: Scree and pale limestone.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person and the cliff appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The person is cut off by the bottom edge of the photograph. Do not paint the rest of them: no shoulders, chest or clothing outside the photograph. Directly below them paint only plain, shaded scree.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 15. Bird on a branch

Attach `15-bird-on-a-branch.jpg`, or the photograph `20260707_094447.jpg`. Save the result as `15.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright: a small bird perched on a bare twig against clear blue sky. A few bare branches reach in from the bottom and the right.

AROUND IT
Left: Clear blue sky.
Right: The bare branches that touch the right edge carry on, tapering and forking naturally, into the crown of one leafless desert tree.
Above: Clear blue sky, a shade deeper toward the top.
Below: The twigs gather downward into thicker limbs of the same single tree. Far beneath, a thin strip of dusty scrub on the horizon.

RULES
- Do not repeat, mirror or tile anything from the photograph. The bird appears once, inside the photograph only.
- No second bird.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 16. Portrait above the scrubland

Attach `16-portrait-above-the-scrubland.jpg`, or the photograph `20260707_103611.jpg`. Save the result as `16.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person in a sun hat and black T-shirt stands in front of a huge dry plain. The horizon is level and hazy, scrub-covered ground slopes away in front, and the sky is clear blue.

AROUND IT
Left: The level horizon runs on. Low scrub-covered ridges step down toward the plain.
Right: The same: shallow ridges, pale scrub, the plain fading at the horizon.
Above: Clear blue sky, deeper overhead.
Below: A slope of pale grasses, thorny bushes and bare stony ground.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The person is cut off by the bottom edge of the photograph. Do not paint the rest of them: no arms, legs or clothing outside the photograph. Directly below them paint only plain, shaded ground.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 17. The stone amphitheater

Attach `17-stone-amphitheater.jpg`, or the photograph `20260707_110726.jpg`. Save the result as `17.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person walks down a central stair toward semicircular rows of stone seats: an outdoor amphitheater facing a cave mouth in a limestone hillside. Carlsbad Caverns, New Mexico.

AROUND IT
Left: The curved rows of seats sweep on around the same centre and end at a rough stone retaining wall, with dry ground and desert plants beyond.
Right: The same arcs sweep round the other way to their own retaining wall.
Above: The limestone hillside above the cave mouth: ledges, scrub and agave, then blue sky.
Below: The stair carries on toward the camera between stone paving.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person, the stair and the cave mouth appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- The only man-made things outside the photograph are the stone seats, paving and retaining walls continuing.
- The person is cut off by the bottom edge of the photograph. Do not paint the rest of them. Directly below them paint only the plain stone stair in shade.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 18. Natural cave entrance

Attach `18-natural-cave-entrance.jpg`, or the photograph `20260707_110823.jpg`. Save the result as `18.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A large dark cave mouth under a sunlit shelf of pale rock that comes in from the upper left. Green desert plants and prickly pear grow on the right and along the bottom, beside a low curving stone wall.

AROUND IT
Left: The rock shelf carries on as a sunlit limestone cliff.
Right: Rough rock and green desert shrubs climbing a slope.
Above: The top of the rock shelf, the hillside and a strip of sky.
Below: A paved path with low stone walls switchbacks down toward the opening, and the darkness of the cave widens beneath it.

RULES
- Do not repeat, mirror or tile anything from the photograph. The cave mouth appears once, inside the photograph only.
- One opening only.
- Add no people, animals, vehicles, signs or lettering.
- The only man-made things outside the photograph are the path and its low stone walls continuing.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 19. Rail into the cavern

Attach `19-rail-into-the-cavern.jpg`, or the photograph `20260707_111335.jpg`. Save the result as `19.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Inside a dim cavern. A curving steel handrail follows an underground trail between large rocks. The ceiling is low and dark, and warm light skims pale rock on the right. A person stands on the trail at the far left.

AROUND IT
Left: The trail and its one handrail curve back into darkness along the cave wall.
Right: Lit rock slopes fall away into a darker, larger chamber.
Above: A low, heavy ceiling of dark rock.
Below: The trail floor and the same handrail come toward the camera.
Light is scarce: a few amber points on rock edges, everything else deep brown and black.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person appears once, inside the photograph only.
- One continuous handrail only: no second railing.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 20. A sweep of stalactites

Attach `20-sweep-of-stalactites.jpg`, or the photograph `20260707_114127.jpg`. Save the result as `20.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Inside a cavern: a wide arch of illuminated stalactites hangs above brown rock masses and a curving walkway whose rail crosses the bottom of the frame.

AROUND IT
Left: The arched ceiling carries on, its stalactites fewer and dimmer as it runs into darkness.
Right: The same arch on this side, with rock masses leaving the frame at the angles they have in the photograph.
Above: The dark vault of the cave ceiling.
Below: The walkway's rail, low in the picture, and dark cave floor.
Stalactites hang straight down. Lit points are few: a handful of cream highlights against deep brown rock.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 21. Two in the cavern

Attach `21-two-in-the-cavern.jpg`, or the photograph `20260707_111205.jpg`. Save the result as `21.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A selfie of two people on a cavern walkway, seen upright. A dark cave vault rises behind them with one amber-lit crevice near the top. A metal railing runs at an angle on the right.

AROUND IT
Left: Dark cave wall.
Right: The railing carries on at the same angle along the walkway, with dark rock behind it.
Above: The vault closes overhead, dark, with one or two small warm lights far off.
Below: Dark walkway.

RULES
- Do not repeat, mirror or tile anything from the photograph. The two people appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The two people are cut off by the bottom and right edges of the photograph. Do not paint the rest of them: no shoulders, arms or clothing outside the photograph. Directly below and beside them paint only plain darkness.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 22. Backlit cavern chamber

Attach `22-backlit-cavern-chamber.jpg`, or the photograph `IMG_2253.HEIC`. Save the result as `22.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A dark cavern chamber. Black silhouettes of stalagmites stand in the foreground against a far wall of cream limestone, lit from one side and hung with stalactites.

AROUND IT
Left: The lit wall passes behind the near formations and falls into shadow.
Right: Darkness, with a few faint edges of rock catching the same light.
Above: A dark ceiling with a few stalactite tips catching the light.
Below: The dark, uneven cave floor with one or two low silhouettes.
One direction of light. Foreground silhouettes stay sparse and all different.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 23. A lit pocket in the cavern

Attach `23-lit-pocket-in-the-cavern.jpg`, or the photograph `20260707_122827.jpg`. Save the result as `23.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright: a bright pocket of pale cave formations glows inside a dark opening, surrounded by dark, pitted limestone. A small sign sits near the bottom right.

AROUND IT
Left: Dark, pitted limestone.
Right: Dark, pitted limestone.
Above: The dark rock closes over the opening.
Below: An uneven cave floor that picks up a faint warm, dusty light near the bottom edge.

RULES
- Do not repeat, mirror or tile anything from the photograph. The lit pocket and the sign appear once, inside the photograph only.
- No lettering anywhere outside the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 24. Cactus in the dust

Attach `24-cactus-in-the-dust.jpg`, or the photograph `20260707_164249.jpg`. Save the result as `24.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright and from close by: two small cactus stems on dusty red-orange ground, dry golden grass behind them, long diagonal shadows in front, and a strip of sky at the top.

AROUND IT
Left: The same ground: coarse red earth, tufts of brittle straw-coloured grass, low dry brush.
Right: The same ground and grass, in the same raking light.
Above: Past the grass, a low line of thorny trees and open sky.
Below: Bare red earth close to the lens, crossed by the same long diagonal shadows.

RULES
- Do not repeat, mirror or tile anything from the photograph. The cactus appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 25. Tree below the red cliffs

Attach `25-tree-below-the-red-cliffs.jpg`, or the photograph `20260708_104436.jpg`. Save the result as `25.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A tan dirt clearing with a few low round trees and a picnic table. Behind it a long band of red cliffs under a blue sky with thin cloud. Small red buttes stand far off on the left.

AROUND IT
Left: The clearing opens out: low brush, then far red buttes on a level horizon.
Right: The red cliffs carry on in the same horizontal ledges and grow into one taller wall.
Above: Open blue sky with thin streaks of cloud.
Below: Tan and red dirt with tyre tracks, and tree shade falling the same way as in the photograph.

RULES
- Do not repeat, mirror or tile anything from the photograph. The picnic table appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 26. Long view across the canyon

Attach `26-long-view-across-the-canyon.jpg`, or the photograph `20260708_122141.jpg`. Save the result as `26.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A long view across a broad dry canyon. A ribbon of green trees winds along its floor, a flat rim and distant blue mountains close the horizon, and tall cumulus clouds stand above. A rocky slope drops away at the right.

AROUND IT
Left: The canyon widens. Its flat far rim carries on at exactly the same height.
Right: The near slope climbs: pale rock and juniper, with the far rim continuing behind it.
Above: The cumulus tower higher, with flat grey bases and brilliant tops.
Below: The near rim: broken rock and sparse scrub, the ground dropping away into the canyon. Broad cloud shadows lie on the far slopes.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 27. Two in the high desert

Attach `27-two-in-the-high-desert.jpg`, or the photograph `20260708_114621.jpg`. Save the result as `27.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Two people stand in a wide grassy plain. Low, rounded, forested hills line the horizon under a blue sky with scattered cumulus.

AROUND IT
Left: The grassland runs on to low domed hills with dark patches of forest.
Right: The same plain and the same line of hills, falling a little.
Above: Blue sky with well-spaced cumulus, each with a shaded base.
Below: Dry grass and low brush toward the camera.

RULES
- Do not repeat, mirror or tile anything from the photograph. The two people appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The two people are cut off by the bottom edge of the photograph. Do not paint the rest of them: no legs or shoes outside the photograph. Directly below them paint only plain grass in shade.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 28. The tuff ridge

Attach `28-the-tuff-ridge.jpg`, or the photograph `20260708_124942.jpg`. Save the result as `28.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width if the photograph is wider than it is tall, or at half of the picture's height if it is taller than it is wide, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A tall cliff of pale volcanic tuff, banded and pitted with shallow natural cavities, above scattered brush and under blue sky. Bandelier, New Mexico.

AROUND IT
Left: The cliff face carries on with the same banding, scale and roofline.
Right: The cliff carries on and its hard edge rounds off into closer, ochre rock.
Above: The rim of the cliff and blue sky.
Below: Talus and scattered scrub, always lower than the outcrop.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- No dwellings, doorways, ladders or masonry. The cavities are irregular and never repeat.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 29. Looking out from the cliff

Attach `29-looking-out-from-the-cliff.jpg`, or the photograph `IMG_2373.HEIC`. Save the result as `29.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Looking out from a cliff. A massive curved wall of rock fills the right side, close to the camera. To the left the view opens onto a valley: cone-shaped pale rock formations below, a trail, green trees along the canyon floor, and a scrub-covered hillside behind. Bandelier, New Mexico.

AROUND IT
Left: The valley opens much wider and farther away: the canyon floor with its line of trees, the trail, the far slope.
Right: The near rock wall carries on as one large dark foreground mass, close and in shadow.
Above: The hillside reaches its rim under a pale sky. The near rock arches over the top right corner.
Below: The pale cone-shaped rocks and the ledge carry on toward the camera, following their visible layers.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- No ruins, walls or buildings.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 30. Inside a cliff opening

Attach `30-inside-a-cliff-opening.jpg`, or the photograph `20260708_130118.jpg`. Save the result as `30.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person sits inside a rounded opening in a cliff of pale tuff. To the left the view opens onto a green canyon and a scrub-covered hillside under blue sky. Bandelier, New Mexico.

AROUND IT
Left: The far hillside and the canyon's subdued greens.
Right: The rounded tuff wall carries on, smooth and wind-carved, curving the way it does in the photograph.
Above: The tuff wall rises above the opening, pitted and pale, to a strip of sky.
Below: The pale rock ledge in front of the opening.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person and the opening appear once, inside the photograph only.
- One recess only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 31. Looking up the cliff

Attach `31-looking-up-the-cliff.jpg`, or the photograph `IMG_2370.HEIC`. Save the result as `31.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.
Keep the steep upward camera angle: the cliff converges toward the sky.

THIS PHOTOGRAPH
Seen upright, looking steeply up a tall cliff of rough, pitted tuff with a few dark openings, under bright dramatic clouds. Bandelier, New Mexico.

AROUND IT
Left: The pitted cliff face carries on outward, its bulk tapering toward the sky.
Right: The cliff carries on and falls back, with blue sky beside it.
Above: Grey and silver clouds around one bright core.
Below: The foot of the cliff, closer and larger, pale and weathered.

RULES
- Do not repeat, mirror or tile anything from the photograph. The dark openings appear once, inside the photograph only.
- No new openings, doorways or masonry.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 32. Storm over the mesa

Attach `32-storm-over-the-mesa.jpg`, or the photograph `IMG_2412.HEIC`. Save the result as `32.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Low dark storm clouds hang over a flat-topped mesa banded in red. In front, a wide flat of dry grass and scrub. The sky is brighter near the horizon on the right.

AROUND IT
Left: The mesa's low profile carries on and steps down to the plain. Far off, one grey curtain of rain.
Right: The scrub flat runs to the horizon, with the narrow bright break in the sky where the photograph has it.
Above: The heavy charcoal-blue underside of the storm fills the sky.
Below: Dry brush and pale grass toward the camera, at the same scale.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 33. Arms wide at the overlook

Attach `33-arms-wide-at-the-overlook.jpg`, or the photograph `20260708_160731.jpg`. Save the result as `33.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person stands with arms spread on a concrete walk. Behind them a great cliff: a pale cap of rock above vertical orange layers, with a sloping base. A valley wall runs off to the left under grey storm light. A few small low buildings sit near the foot of the cliff.

AROUND IT
Left: The valley wall carries on into the distance under grey cloud.
Right: The cliff carries on: the same pale cap rock over orange layers, the sloping base and green scrub below.
Above: The cliff reaches its summit against a heavy grey sky.
Below: The concrete walk comes toward the camera from where it leaves the frame, with gravel and dry grass beside it.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 34. Sky between red rocks

Attach `34-sky-between-red-rocks.jpg`, or the photograph `20260711_120828.jpg`. Save the result as `34.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Two red sandstone outcrops frame a V-shaped gap of blue sky and bright white cloud. The left outcrop is tall with a chiselled top. The right is a lower ridge. Red scree lies in front.

AROUND IT
Left: The bulk of the tall outcrop carries on away from the gap: broken red ledges in sharp sunlight.
Right: The low ridge runs on, away from the gap, in softer light.
Above: The gap of sky stays open: deep blue with towering white cumulus.
Below: Red scree and loose blocks slope toward the camera.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- No other tower or pinnacle.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 35. Standing on the sandstone ledge

Attach `35-sandstone-ledge.jpg`, or the photograph `20260711_122129(0).jpg`. Save the result as `35.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person stands on a flat tan ledge at the left, facing a steep red sandstone fin with a pointed peak on the right. Blue sky and white clouds lie between them, red rubble below.

AROUND IT
Left: The flat tan ledge carries on to the left.
Right: The flank of the fin falls away into its own slope of red rubble.
Above: Deep blue sky with bright white clouds.
Below: The edge of the ledge, then red scree turning ochre lower down.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person and the fin's peak appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 36. Road through the pines

Attach `36-road-through-the-pines.jpg`, or the photograph `IMG_2336.HEIC`. Save the result as `36.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen through a windshield: an asphalt road with a double yellow line curves left through forested slopes toward a rocky peak, under blue sky with one bright cloud. The dark top of the dashboard crosses the bottom.

AROUND IT
Left: The forested slope and roadside trees.
Right: Pines and the grassy verge, with the slope behind.
Above: Blue sky. The bright cloud builds a little taller.
Below: The dashboard top carries on across the canvas as one plain dark shape.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Left, right and above show the open landscape, not the inside of the car: no window frame, pillars, mirror, roof, steering wheel or instruments. The dashboard stays plain and unlit.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 37. Shadow on rippled sand

Attach `37-shadow-on-rippled-sand.jpg`, or the photograph `20260710_132103.jpg`. Save the result as `37.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright and from above: pale sand covered in fine diagonal wind ripples, with the shadow of the photographer at the lower right.

AROUND IT
Left: Only sand. The ripples carry on in the same direction, never as a repeating pattern.
Right: Only sand, in the same light.
Above: With distance from the photograph the ripples open out into broader bands, then the soft swells of small dunes, each with a light side and a shaded side.
Below: Sand close to the lens, the ripples larger.

RULES
- Do not repeat, mirror or tile anything from the photograph. The shadow appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 38. Midair on the dunes

Attach `38-midair-on-the-dunes.jpg`, or the photograph `20260710_133007.jpg`. Save the result as `38.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at half of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A person leaps in mid-air above a sunlit dune, arms spread, their shadow on the sand beneath. Dune ridges roll behind, a strip of dark mountains shows at the right, and the sky is blue with big clouds. Great Sand Dunes, Colorado.

AROUND IT
Left: Dune ridges roll on, crest behind crest, sunlit against shade.
Right: The dark mountain strip carries on behind the dunes and rises a little.
Above: Blue sky with big bright clouds.
Below: Level sand with scattered footprints toward the camera.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person and their shadow appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 39. Dune-day selfie

Attach `39-dune-day-selfie.jpg`, or the photograph `20260710_133153.jpg`. Save the result as `39.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.
Keep the tilt: the line between sand and sky carries on at the same slant as in the photograph. Do not level it.

THIS PHOTOGRAPH
A tilted selfie of two people on the dunes, seen upright. A dune slope rises diagonally behind them toward mountains in the top right, under a blue sky with bright clouds. Great Sand Dunes, Colorado.

AROUND IT
Left: Sky and the falling edge of the dune, slanting with the tilt.
Right: The flank of the dune and the mountain range behind it.
Above: The clouds carry on at the height they leave the frame.
Below: Shaded sand.

RULES
- Do not repeat, mirror or tile anything from the photograph. The two people appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The two people are cut off by the bottom edge of the photograph. Do not paint the rest of them: no shoulders, arms or clothing outside the photograph. Directly below them paint only plain shaded sand.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 40. Above the forested canyon

Attach `40-above-the-forested-canyon.jpg`, or the photograph `IMG_2550.HEIC`. Save the result as `40.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
From a high overlook: a sheer pale bluff of broken rock drops into a deep canyon filled with evergreens. Forested ridges recede behind it under a blue sky with bright cloud banks.

AROUND IT
Left: The canyon runs on between forested ridges that soften with distance.
Right: A nearer forested ridge climbs to the right.
Above: Cloud banks behind the skyline at the same height, deep blue above them.
Below: The bluff's broken vertical face drops away below the camera into treetops.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 41. Two above the canyon

Attach `41-two-above-the-canyon.jpg`, or the photograph `IMG_2558.HEIC`. Save the result as `41.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A selfie of two people at an overlook. Behind them a rocky crag and a steep forested mountainside. A rusty metal railing runs diagonally on the right above broken rock.

AROUND IT
Left: Rock and trees only.
Right: The railing carries on from where it leaves the frame, in the same perspective, with broken rock and the canyon side below it.
Above: The forested slope climbs to its ridge and a strip of cloudy sky.
Below: Broken rock in shade.

RULES
- Do not repeat, mirror or tile anything from the photograph. The two people appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- The only man-made thing outside the photograph is the one railing continuing.
- The two people are cut off by the bottom and left edges of the photograph. Do not paint the rest of them: no shoulders, arms or clothing outside the photograph. Directly below and beside them paint only plain shaded rock.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 42. Underground tunnel

Attach `42-underground-tunnel.jpg`, or the photograph `IMG_2552.HEIC`. Save the result as `42.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright: a rough-walled rock tunnel with a pale wall on the left, a dark broken roof and a wet gravel floor, leading toward a small patch of daylight.

AROUND IT
Left: Rough pale rock wall, close to the camera.
Right: A darker rock wall.
Above: The irregular dark roof.
Below: The wet gravel floor comes toward the camera.

RULES
- Do not repeat, mirror or tile anything from the photograph. The patch of daylight appears once, inside the photograph only.
- One passage only. No wires, lamps, timbers or markings outside the photograph.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 43. Red-cliff selfie

Attach `43-red-cliff-selfie.jpg`, or the photograph `IMG_2314.HEIC`. Save the result as `43.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A selfie: one person's head and shoulders at the lower left. Behind them a red dirt clearing with shade trees and picnic tables, and red cliffs in the distance under a pale blue sky.

AROUND IT
Left: Trees and red ground only.
Right: The red cliffs step up toward the upper right in the same bands. The clearing runs on.
Above: The tree canopy and pale blue sky.
Below: Sunlit red gravel with irregular tree shade.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person and the picnic tables appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The person is cut off by the bottom and left edges of the photograph. Do not paint the rest of them: no shoulders or clothing outside the photograph. Directly below and beside them paint only plain shaded ground.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 44. Adobe-lined street

Attach `44-adobe-lined-street.jpg`, or the photograph `IMG_2586.HEIC`. Save the result as `44.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright: a quiet street between adobe walls. A big leafy tree leans over from the left, the street runs away down the middle, and its surface is covered in dappled shade. Vivid blue sky.

AROUND IT
Left: The adobe wall carries on at the same slope, with the same tree's trunk and canopy above it.
Right: The adobe facade carries on along the street in the same plane.
Above: The canopy of the same tree and deep blue sky.
Below: The street surface comes toward the camera under patchy, dappled shadow.

RULES
- Do not repeat, mirror or tile anything from the photograph. The tree appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- The only man-made things outside the photograph are the same adobe walls and the street continuing: no new doors, windows, signs or cars.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 45. Purple roadside plant

Attach `45-purple-roadside-plant.jpg`, or the photograph `IMG_2594.HEIC`. Save the result as `45.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A dense clump of grey-green stems with tiny purple blooms fills the frame, growing out of dry gravel.

AROUND IT
Left: Dry gravel and bare ground, with a very few separate stems leaning out.
Right: The same dry ground, and a few lit twigs pointing the way they do in the photograph.
Above: Gravel and pale stony ground beyond the plant.
Below: Gravel close to the lens. The plant's dark shadow stays at its own base.

RULES
- Do not repeat, mirror or tile anything from the photograph. The plant appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 46. Selfie beside a cascade

Attach `46-selfie-beside-a-cascade.jpg`, or the photograph `IMG_2327.HEIC`. Save the result as `46.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A selfie: one person in a sun hat at the left. Behind them a small waterfall drops through a shaded cleft in red-brown rock. A shallow stream runs down toward the bottom of the frame, and sunlit rock shelves rise on the right under a banded cliff.

AROUND IT
Left: Rock only.
Right: The sunlit stone shelves step on to the right.
Above: The banded cliff rises to its rim and blue sky.
Below: The shallow channel runs downhill from where it leaves the frame, over bronze-coloured bedrock with a few cool glints.

RULES
- Do not repeat, mirror or tile anything from the photograph. The person and the waterfall appear once, inside the photograph only.
- One cascade only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- The person is cut off by the bottom and left edges of the photograph. Do not paint the rest of them: no shoulders, arms or clothing outside the photograph. Directly below and beside them paint only plain shaded rock.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 47. Turquoise swimming hole

Attach `47-turquoise-swimming-hole.jpg`, or the photograph `IMG_2653.HEIC`. Save the result as `47.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
A clear turquoise swimming hole, deep blue at its centre, ringed by limestone ledges. Stone steps and a ledge lie in the foreground, a few buoys float on the water, and a stone wall, trees and blue sky run along the top. Blue Hole, Santa Rosa, New Mexico.

AROUND IT
Left: The edge of the pool curves round as one continuous rim of limestone shelves, with grass above it.
Right: The rim curves round on this side too, with rock ledges and low trees.
Above: Trees, the stone wall and blue sky.
Below: The foreground ledge and steps come toward the camera beside turquoise shallows with light ripples.

RULES
- Do not repeat, mirror or tile anything from the photograph. The buoys appear once, inside the photograph only.
- One pool, with one continuous edge.
- Add no people, animals, vehicles, signs or lettering.
- The only man-made things outside the photograph are the same stone wall and steps continuing.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 48. Sunlight on blue water

Attach `48-sunlight-on-blue-water.jpg`, or the photograph `IMG_2650.HEIC`. Save the result as `48.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Looking down on deep blue water with the sun reflected in it. A pale rock ledge runs down the left side, a few white buoys float near the top, and a pale square shape shows under the surface.

AROUND IT
Left: The limestone ledge carries on, pale and sunlit.
Right: Open deep-blue water with broken ripples.
Above: Water as far as the far rim of the pool: shaded rock and hanging plants.
Below: The darkest, deepest water.

RULES
- Do not repeat, mirror or tile anything from the photograph. The sun's reflection, the buoys and the square shape under the water appear once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 49. Highway under open sky

Attach `49-highway-under-open-sky.jpg`, or the photograph `IMG_2137.HEIC`. Save the result as `49.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (46%) of the picture's width, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen through a windshield: a straight highway on a flat plain under a blue sky full of small bright clouds. One truck is ahead in the lane. The dark dashboard crosses the bottom.

AROUND IT
Left: Flat dry plain and the road's shoulder, the horizon level.
Right: The same plain, with the horizon carrying on at the same height.
Above: The field of clouds carries on overhead, each cloud larger with nearness.
Below: The dashboard top carries on across the canvas as one plain dark shape.

RULES
- Do not repeat, mirror or tile anything from the photograph. The truck appears once, inside the photograph only.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Left, right and above show the open landscape, not the inside of the car: no window frame, pillars, mirror, roof, steering wheel or instruments. The dashboard stays plain and unlit.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```

## 50. Last light on the highway

Attach `50-last-light-on-the-highway.jpg`, or the photograph `IMG_2201.HEIC`. Save the result as `50.png`.

```text
Extend this photograph into the wider scene around it.

CANVAS
The attached image is a 4:3 canvas. The photograph sits in its centre, and the flat grey around it is empty space: paint over all of the grey. (If your image has no grey border, zoom out instead: make a 4:3 landscape picture with the whole photograph in the exact centre at a little under half (48%) of the picture's height, and paint everything around it.)
Leave the photograph itself exactly as it is: same place, same size, not cropped, rotated, relit or redrawn. Put no frame, outline, shadow, glow, vignette or blur around it. The new picture runs straight on from all four of its edges with no visible seam, and fills the canvas to every edge. Output one 4:3 landscape image at the largest size available.

THE WIDER SCENE
Paint what a much wider lens would have seen from the same spot at the same moment: one continuous, real place, photographed rather than illustrated. Keep the same eye level, camera tilt, horizon, perspective and scale, and the same weather, time of day, light direction and colours. Every line that reaches an edge of the photograph carries on from exactly that point at the same angle. Make it a view worth stepping back for: large clear forms, real depth from near to far, strong light and shadow. Keep it sharp to the corners, with no haze, fog, soft focus or darkened edges.

THIS PHOTOGRAPH
Seen upright through a windshield at dusk: a road curves toward dark hills beneath luminous late-day clouds. The dark dashboard crosses the bottom.

AROUND IT
Left: Dark hill silhouettes carry on at the same scale.
Right: The hills carry on and the road's curve continues behind them.
Above: Luminous cloud with a few pale breaks.
Below: The dashboard top carries on as one plain dark shape, and the canvas falls to near-black beneath it.

RULES
- Do not repeat, mirror or tile anything from the photograph.
- No visible sun and no headlights.
- Add no people, animals, vehicles, signs or lettering.
- Add no buildings or other structures.
- Left, right and above show the open landscape, not the inside of the car: no window frame, pillars, mirror, roof, steering wheel or instruments. The dashboard stays plain and unlit.
- Add no sun, lens flare, text, watermark, border, collage or split panels.
```
