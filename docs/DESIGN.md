# Portfolio design notes

The site is drawn with elements from the [Dither Cabinet](https://github.com/AntonIlin17/dither-cabinet):
pictures rendered as fields of dots, in one red ink on a charcoal ground. This file records the
choices behind the build so that new work, the project pages in particular, matches it.

## The build

| Part | Choice |
|------|--------|
| Navigation | Top bar: the 3D "AI" mark on the left, four links on the right |
| Landing | Monolith: one large orchid with the name set across it |
| Work | Filmstrip: frames you scroll, drag, or move with the bar underneath |
| Project view | Full page: write-up on the left, demo and screenshots on the right |
| About | Specimen sheet: a framed element, a short introduction, a sheet of facts, the signature underneath. Then the record: work experience and education |
| Adventures | Trail: the photographs in the order of the trip, each a window onto land that carries on around it in dots (below) |
| Stack | Marquee: one moving line of tools |
| Contact | The email address set large beside a reaching hand. "Contact form" opens the form over the page, and the hand takes hold of its edge. Sending it plays the delivery (below) |
| Footer | One line |
| Flow | Separate screens, with a dither wipe between them |
| Opening | The mark unfolds into the name and the signature is written over it, once per session |
| Cursor | A small ring (10 px) that widens over anything clickable |
| Surface, grain | Ordered dither, 3 px dots |
| Pointer, motion | The pointer does something to a picture's dots, a different thing on each page (see "Under the pointer"). Elements drift slowly |
| Backdrop | Horizon: dots gather toward the bottom of the screen |

## Colour

Defined once as custom properties on `.build-app` in `src/components/portfolio/portfolio.css`,
and mirrored in `src/components/portfolio/theme.js` for code that draws on a canvas.
Change both together.

| Token | Value | Used for |
|-------|-------|----------|
| `--bg` | `#262121` | The ground |
| `--heading` | `#fdfcfc` | Headings, links, values in fact lists |
| `--text` | `#adaba4` | Body text, navigation, buttons |
| `--text-muted` | `#837f7c` | Labels and captions |
| `--accent` | `#ba081a` | The dots, rules, underlines, markers, the progress line |
| `--border` | `#f1f0ec2c` | Hairlines |

The accent is too dark to read as small text on this ground. Text never takes it: a link is
`--heading` with an accent underline, and a marker is a small accent square.

## Type

| Role | Face | Class |
|------|------|-------|
| Display | Instrument Serif, tight tracking | `.build-display`, sized per use with `clamp()` |
| Body | Instrument Sans | default |
| Labels | DM Mono, 11px | `.build-small`, `dt` in `.build-facts` |

Labels are sentence case, never capitals.

## Building blocks

All in `src/components/portfolio/`. Class names are prefixed `build-`.

| Piece | What it gives you |
|-------|-------------------|
| `<Artwork specimen="orchid" />` | A dithered element that reacts to the pointer. Any file in `public/build-art` |
| `<Artwork kind="signature" />` | The signature, which writes itself once when scrolled into view |
| `<Lightbox>` | Full-screen gallery for screenshots, with arrow keys |
| `.build-pill`, `.build-round` | Buttons and button-like links |
| `.build-facts` | A `dl` of label and value rows with hairlines |
| `.build-tags` | Small outlined tags |
| `.build-shot` | A framed media box with a caption bar |
| `.build-tabs` | Dashed tabs that go solid when pressed (`aria-pressed`) |
| `.build-inline-links` | A row of underlined links |
| `.build-copy` | A paragraph capped at a readable width |
| `.build-record` | A titled list of dated rows: date, title and place, then detail. Used for work experience and education |

`App.jsx` supplies the frame around every page: backdrop, top bar, page wipe, opening, cursor and
the progress line. A page only renders its own section.

A page that cannot be loaded or drawn gives its place to `src/pages/ErrorScreen.jsx`
(`.build-fault`): a heading, one sentence, a Reload button and a link home, inside the same frame.

## Project pages

Each project lives at `/projects/<slug>` and is rendered by `src/pages/ProjectPage.jsx` from one
entry in `src/pages/projectData.js`. The top of that file lists every field.

The page is a two-column grid, `.build-project`:

- `.build-project-copy`, left: back link, category line, title, description, the facts
  ("How it was built", "My contribution"), tags, link buttons, then the next project.
- `.build-project-media`, right: the `ProjectMedia` component. It shows one item at a time in a
  `.build-shot` frame. The demo video comes first when the project has a `demo`, then each
  screenshot. `.build-tabs` underneath choose the item, and a screenshot opens in the lightbox.

To add a project, append an entry to `projectData.js`, put its screenshots in
`public/projects/<name>/` and any demo video in `public/demos/`. The filmstrip and the
next-project links follow from the data. Projects are not numbered anywhere.

To give one project a different media area, such as an embedded live demo, branch inside
`ProjectMedia` on a new field of the entry and keep the `.build-shot` frame around it so it sits
with the others. Below 760px the two columns stack, write-up first.

## The adventures page

The one page with colour photographs, and the one place the dots are not red.

- **The photo** is untouched: its own framing, colours and horizon, tilted selfies included.
  Landscapes are wide; portraits are capped in height. It has no border. Its corners are
  rounded, and along its edge it breaks up into the dots around it, a few more of them with
  each step outward, so it reads as part of the scene and not as a card laid on top.
- **The edge is worn, like an old print's or an old map's.** Along one stretch the photo holds
  almost to its outline; along the next it has gone a good way in. No two photos wear alike.
- **Where the photos stand.** A landscape has a row to itself, on the page's centre line. A
  portrait does not get a whole scene built round it: on wide screens it stands beside the
  landscape before or after it, the earlier of the two on the left. A portrait can also stand
  alone at one side of the page, its land running off to the other. Phones show one photo to a
  row, in order.
- **Two photos in a row are two pictures.** Their fields do not run into each other. Each photo
  keeps its own field beside it; midway between the two the fields thin away to a seam of bare
  charcoal that wanders down the row, wider in one place than the next. Nothing is drawn to
  part them: the seam is only where both have given out.
- **A photo stands in its scene, not in the dark.** The ground beside a photo is never bare:
  what is in shadow there is brought up, the field does not fray or stop near it, and the
  seam and the shade under a cropped figure keep their distance. Charcoal belongs further out,
  where the fields end and change places.
- **No stray dots.** A field is never thinner than an eighth of the ground. Where it would be,
  it stops, on a ragged line. A patch too small to read as anything is left out, and so is a
  dot with nothing near it.
- **A field can be told to stop.** Where what lay past an edge was not more land (the end of a
  walkway) the field ends there, frayed, and charcoal takes over. Where a painting shows
  something below a photo that was not there, the photo's own land is carried down in its
  place and dims as it goes, so the ground falls away.
- **The exterior** continues what is in the photo at the height and angle it leaves the frame,
  in small square dots on the charcoal: about a css pixel and a half each, fine enough that
  the scene reads before the dots do. Depth comes from how dense the dots are, never from blur,
  and charcoal shows between them.
- **A painted exterior keeps the scene's own colours.** Sky is blue and sand is sand: each place
  gets dots a little brighter than it is, and as many as bring it close to its real brightness,
  so the photo does not stand out from its surroundings. What is in shadow is left bare.
  An exterior carried out of the photo alone is a guess, and is lit low-key instead: restrained
  gold and copper on warm ground, slate blue in sky and shadow, a subdued sage around plants.
- **Between rows** the exterior of one reaches into the next. Each row keeps the ground nearest
  its own photos. Both are drawn on one grid, and neighbouring rows take opposite cells of the
  dither pattern, so the two fields interleave where they meet.
- **A painted exterior** (one drawn from an image model's painting of the wider scene) fills the
  page: it runs off the sides of the screen, and between two rows the upper field thins as
  the lower one fills, along a wandering line, never both on one dot. The first one stops short
  of the page heading and the last trails off before the closing links. Where a painting ends
  inside the screen its field frays out raggedly; it never stops on a straight line.
- **People and one-off subjects stay in the photo.** A face, a balloon, a cave mouth or a road
  sign is never repeated outside it. Where a person meets the edge the field thins into a
  shallow pool of shade that hugs that stretch of the edge, never emptied to a bar of
  charcoal, and the scene carries on around it.
- **Captions** are the scene's title in the small mono label. A place is named only once it is
  certain, and a photo of Anton with his cousin says so. The label hugs its words: a title too
  long for a narrow photo breaks into two even lines, each on its own strip of charcoal.
- The backdrop horizon is not drawn on this page: the scenes bring their own land.
- No motion. The page is a plain document that scrolls; every size is reserved before the
  images arrive, the opening photo loads first, and a missing exterior leaves its photo as it is.

The grid is in `src/pages/adventures.css` (`--u` is one cell; it is a whole number of screen
pixels wherever the browser can round) and `tools/adventures/build_scenes.py`. Change both
together. Which photos share a row or stand at a side is in `tools/adventures/scenes.json`
(`beside`, `side`). The size of a dot, how the photo's edge wears, the seam between two photos
in a row and the thinnest a field may be are in `src/pages/adventureDots.js`.

## Motion

- Honour `prefers-reduced-motion`: the opening, the wipe and the marquee already stop for it.
- Motion that answers the visitor (hover, pressed tabs) is fine. Avoid adding entrance animations
  to sections: the wipe is the one transition between screens.
- The ring cursor is only switched on for a real mouse. Form fields, video controls and dialogs
  keep the system cursor.

### Under the pointer

A picture's dots are not objects: the renderer works each one out again every frame. The dots
the pointer reaches are handed to a simulation (`grains.js`) and become grains, each with a
place and a colour of its own. While a grain is away its dot is left blank, and when it gets
home the renderer takes it back. The picture stays where it is, and something happens to it.

Each picture has a behaviour of its own, by the name it is drawn under (`specimen`). They are
set in `physics.js`: to give a picture another, change its line there.

| Picture | Where | Behaviour |
|---------|-------|-----------|
| `orchid` | Landing page, About | Ember |
| `gyroscope`, `dahlia`, `coral`, `helix`, `ammonite` | Work | Everything |
| `hand` | Contact, while it floats and waits | Short circuit |

| Behaviour | What it does |
|-----------|--------------|
| Ember | Fire from a field of heat under the dots. The pointer warms it; a dot catches when its place is hot enough and heats its place in turn, so the fire creeps on and climbs until each place has burnt, once. A dot burns white, then yellow, orange and red, and either chars where it is or lifts off as an ember that cools as it rises. The fire lights the picture round it, gives off smoke and sparks, and the patch comes back from char |
| Short circuit | Lightning and Glitch together: bands of the picture are thrown sideways the moment bolts set out, and again where each comes down |
| Everything | Lightning, Ember, Tiles, Halftone and Glitch together. Halftone close to the pointer; a strike sends bolts out, and where one ends a fire starts and bands are torn; each strike sends a wave of tiles outward |

The combined two are built from parts, which are behaviours in their own right:

| Part | What it does |
|------|--------------|
| Lightning | A strike in two parts. Dim leaders creep out toward several places at once, forking. When one arrives, the return stroke: the channel flashes white back to the pointer, thicker, often twice, lights the picture round it and throws sparks. It cools through blue and violet and leaves a scorched trace |
| Glitch | Bands of the picture are thrown sideways a whole number of dots, ring, and snap back. A thrown stretch splits into blue and red at its ends, every other row dims like the lines of a screen, snow crackles along the tear and a few dots stick. Now and then a band flashes white, lights what is round it and leaves an afterglow |
| Tiles | The picture is cut into square tiles that turn over in a wave. A tile has weight: its turn is a spring, so it starts slowly, swings past flat and settles. Its face is shaded by its angle to a light, pale on the back, and a soft ring of shadow runs with the wave |
| Halftone | Dots near the pointer run into the round blobs of a printed picture, on a screen turned fifteen degrees, big where the picture is dense. A blob swells on a spring, is shaded as a small ball with a glint, and bridges to a big neighbour like wet ink |

No two passes are alike: chances are dealt again every time the pointer enters a picture,
the edge of the reach is uneven and turns, and a bolt never takes the same way twice.

A behaviour is one file in `effects/`, listed in `effects/index.js`, and is
`{ tune, seek, wake, move }`: its numbers, which dots let go this frame, how a grain that has
just let go is set up, and how every grain is moved. The simulation does the rest: following
the pointer, asking the renderer which dots are really there, and taking grains home.
`effects/combine.js` runs several at once: it gives each part its own notes and marks every
grain with the part that loosened it (`sim.owner`); a part moves only its own, and a small
rule joins them. Things shared by all of them are in `grainTools.js`. The numbers every
behaviour is played with (a reach of 220 pixels, and so on) are `PARAMS` in `grains.js`.

A grain is always a whole, square dot, and nothing is ever see-through. Tone is in steps: a
dot that cools or is shaded goes through a ramp of flat colours (`ramp`, `shade`, `FIRE`,
`SPARK`, `ASH` in `grainTools.js`). Soft light is made in two ways, neither of them a blur. A
behaviour can set up to eight lights a frame (`sim.light`, with a negative power for a shadow
and a `ring` for a ring-shaped one), which the renderer applies to the picture's own dots:
near a light more of them come on and they lean to its colour, so light shows the form that
is there and bare ground stays bare. And a behaviour can draw free dots that last one frame
(`sim.mote`), such as sparks and smoke, or a glow thinned out by an ordered dither
(`sim.halo`). Lights are left out when the simulation asks which dots are there, so they never
change what can be loosened.

The WebGL renderer draws grains and free dots in a second pass (`loose()` and `drawGrains()`
in `ditherEngine.js`) and applies the lights in the picture's own shader; the contact page's
hand uses the same simulation on its own canvas (`lit()` in `contact/stage.js`). Where
grains cannot be drawn the dots scatter from the pointer instead, and visitors who ask for
reduced motion get neither.

## Checks

```bash
npm run test
```

```bash
npm run build
```

The GitHub workflow runs both on every push. Vercel deploys `main` through its own Git connection.

## The contact page's animation

Everything lives in `src/components/contact/`, and every choice in it is a value in
`settings.js`.

| Step | What happens |
|------|--------------|
| At rest | A 3D hand, drawn as dots, floats beside the address. Its fingers are never quite still, it turns a little toward the pointer, and the pointer knocks its dots loose as it does every picture's |
| Form open | The hand opens wide, crosses to the form's edge and closes on it: fingers in front, thumb behind. It tightens when something is typed, and now and then drums its fingers |
| Send | The hand lets go. The form breaks into dots that gather into a second hand, in ivory. If the message is still on its way, the two hands wait |
| Greeting | The hands notice each other, draw back, swing in and meet (dab-up by default). On contact: a flash, a ring of light, both hands as flat silhouettes that carry on moving |
| Delivery | The light fills the screen, then draws in to a soft-edged pool that follows a luna moth from the bottom left to the logo. The moth beats and glides, banks into its turns, and casts a shadow |
| Arrival | The logo glows and "Message delivered" is typed beside it. The site returns to the home page |
| Failure | The dots fly back into the form, which keeps the message and offers it as an email |

How things move is kept apart from what is drawn:

| File | What it holds |
|------|---------------|
| `handMotion.js` | Weight for the hands. A hand is never placed directly: it follows a target on springs, wrist first, then its turn, then each finger in order. Also the four greetings, as steps up to the moment of contact and what each hand does after it |
| `wings.js` | The carrier as a small 3D model: each wing a hinged sheet with the picture laid over it, bent by a wave that runs from hinge to tip. `flightPlan` works a whole flight out ahead (speed, beats and glides, height, bank), so it is the same at any frame rate |
| `director.js` | Which of these is on the stage at each moment |
| `stage.js` | The drawing itself |

It is drawn on the CPU into one small canvas scaled up without smoothing (`stage.js`), so it
does not depend on WebGL. Visitors who ask for reduced motion get the form without the animation.

### The editor

Open `/contact?editor`, or press Shift + E on the contact page. It changes the greeting, the
colours, the hand's pose and hold, how the form breaks up, the light, the carrier and its
flight, and what happens afterwards. "Play" runs the whole sequence with a made-up message and
sends nothing. Choices are kept in that browser only; "Copy settings" gives the values to put
in `DEFAULTS` in `settings.js`, which is what every visitor gets.

The hand model is the WebXR generic hand (MIT, see `public/build-art/hand/LICENSE.md`).

