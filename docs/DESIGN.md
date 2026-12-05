# Portfolio design notes

The site is drawn with elements from the [Dither Cabinet](https://github.com/AntonIlin17/dither-cabinet):
pictures rendered as fields of dots, in one red ink on a charcoal ground. This file records the
choices behind the build so that new work, the project pages in particular, matches it.

## The build

| Part | Choice |
|------|--------|
| Navigation | Top bar: the 3D "AI" mark on the left, three links on the right |
| Landing | Monolith: one large orchid with the name set across it |
| Work | Filmstrip: frames you scroll, drag, or move with the bar underneath |
| Project view | Full page: write-up on the left, demo and screenshots on the right |
| About | Specimen sheet: a framed element, a short introduction, a sheet of facts, the signature underneath. Then the record: work experience and education |
| Stack | Marquee: one moving line of tools |
| Contact | The email address set large beside a reaching hand. "Contact form" opens the form over the page, and the hand takes hold of its edge. Sending it plays the delivery (below) |
| Footer | One line |
| Flow | Separate screens, with a dither wipe between them |
| Opening | The mark unfolds into the name and the signature is written over it, once per session |
| Cursor | A small ring (10 px) that widens over anything clickable |
| Surface, grain | Ordered dither, 3 px dots |
| Pointer, motion | The pointer knocks dots loose as grains of sand, which fall, heap and go back (see "Under the pointer"). Elements drift slowly |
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

## Motion

- Honour `prefers-reduced-motion`: the opening, the wipe and the marquee already stop for it.
- Motion that answers the visitor (hover, pressed tabs) is fine. Avoid adding entrance animations
  to sections: the wipe is the one transition between screens.
- The ring cursor is only switched on for a real mouse. Form fields, video controls and dialogs
  keep the system cursor.

### Under the pointer

A picture's dots are not objects: the renderer works each one out again every frame. The dots
the pointer reaches are handed to a simulation (`grains.js`) and become grains, each with a
place, a speed and a weight of its own. While a grain is away its dot is left blank, and when
it gets home the renderer takes it back.

No two passes are alike. The reach follows the path the pointer took and is wider in some
directions than others; each dot has its own grip, so the edge is ragged; weights are dealt
again every time the pointer enters a picture; and what a grain is thrown with is the
pointer's own speed.

There are thirty-six behaviours to choose from, and a way to give each picture one of its own.
In the first kind, every dot is a grain pushed about on its own:

| Loose grains | What it does |
|--------------|--------------|
| Sand (the default) | Movement knocks grains loose. They fall, each with its own weight, and heap at the bottom of the picture on slopes like real sand, then go back |
| Scuffed dust | A still pointer does nothing. A swipe throws grains along its path, and they lie where they stop for a while |
| Jelly | Each grain is on a spring of its own: pushed aside, it swings past and wobbles back |
| Gravity well | Grains are drawn in and circle the pointer, and are flung off when it leaves |
| Gust | Moving the pointer stirs the air: grains are carried in curling streams and float home |
| Drum | Rings spread from the pointer; grains jump as a ring passes and bounce back into place |
| Scatter (old) | The first version: dots shuffle inside a circle, with no weight or speed |

In the second, dots move together, spread, change colour, or follow rules that are not physics.
Each of these is one file in `effects/`, listed in `effects/index.js`, and can be removed by
deleting its file, its line there and its name in `physics.js`.

| Other kinds | What it does |
|-------------|--------------|
| Pond | Each touch drops a stone: rings of displacement travel out through the picture, cross and die away. The dots of a ring move together and none is thrown |
| Shatter | A strike cracks the picture like glass: cracks run out from the pointer, a different number at different angles each time, crossed by rough rings. The pieces hold a moment, drop away one after another, tumble, and fit back. Dots along a crack are pale |
| Ember | Fire from a field of heat under the dots. The pointer warms it; a dot catches when its place is hot enough and heats its place in turn, so the fire creeps on and climbs until each place has burnt, once. A dot burns white, then yellow, orange and red, and either chars where it is or lifts off as an ember that cools as it rises. The fire lights the picture round it, gives off smoke and sparks, and the patch comes back from char |
| Melt | The picture runs like wet paint: every dot the pointer passes lets go, and each column slides straight down as one piece, at its own moment and to its own length, hangs, and is drawn back |
| Glitch | Bands of the picture are thrown sideways a whole number of dots, ring, and snap back. A thrown stretch splits into blue and red at its ends, every other row dims like the lines of a screen, snow crackles along the tear and a few dots stick. Now and then a band flashes white, lights what is round it and leaves an afterglow |
| Flock | Loosened dots turn pale and fly as a flock round the pointer, each steering by the dots near it, then peel off home |
| Filings | Dots near the pointer line up on spokes through it, like iron filings on a magnet. The spokes turn to face the way it moves |
| Collapse | Dots spiral into the pointer and are swallowed. When it is full, or starved, or left, they are all thrown back out at once |
| Cloth | The picture is fabric on a net of knots: the pointer catches it and drags a fold along, and it swings back when let go |
| Bubbles | Dots turn pale and gather at the pointer into rings that float up as bubbles, wobble, and pop into drops |

| More kinds | What it does |
|------------|--------------|
| Twist | The picture winds up round the pointer like taffy, tighter the longer it stays or the faster it moves, and unwinds when it leaves. Every dot keeps its distance from the pointer |
| Halftone | Dots near the pointer run into the round blobs of a printed picture, on a screen turned fifteen degrees, big where the picture is dense. A blob swells on a spring, is shaded as a small ball with a glint, and bridges to a big neighbour like wet ink |
| Tiles | The picture is cut into square tiles that turn over in a wave out from the pointer. A tile has weight: its turn is a spring, so it starts slowly, swings past flat and settles. Its face is shaded by its angle to a light, pale on the back, and a soft ring of shadow runs with the wave |
| Lightning | A strike in two parts. Dim leaders creep out toward several places at once, more with more force, forking. When one arrives, the return stroke: the channel flashes white back to the pointer, thicker, often twice, lights the picture round it and throws sparks. It cools through blue and violet and leaves a scorched trace |
| Life | The dots round the pointer play Conway's Game of Life for a few seconds, on the picture's own grid, and then fly home |
| Thread | Dots are pulled off the picture into one golden thread that trails behind the pointer along the path it took, and reels back in from its tail |
| Fireworks | Dots gather at the pointer into rockets that climb, burst into rings of white, yellow or orange, blink and fall |

The fourth row is in the vein of Lightning, Ember, Glitch, Halftone and Tiles: the picture
stays where it is and something happens to it.

| In the same vein | What it does |
|------------------|--------------|
| Arc | Like a plasma globe: arcs stand between the pointer and a few places on the picture, more with more force, writhe, and jump elsewhere. Where one comes down the dots are charged and lit |
| Circuit | Tracks grow from the pointer along rows and columns like a circuit board, branch at round pads, and carry pulses of light. Drawn over the picture; no dot is taken |
| Frost | Six-armed crystals grow slowly from the pointer, side arms a sixth of a turn off, glint in a cold light, and melt from the tips in drops. Drawn over the picture |
| Scorch | A touch burns a hole through the picture: a thin glowing rim eats outward, browning what is ahead of it, and the hole grows back from its edge, char first |
| Heat | Nothing moves. A field of heat follows the pointer, spreads and cools; each dot takes the colour of its place, dull red to white, and the hottest shimmer |
| Signal | The dots in reach are shown as on an old screen: scanlines, stripes of red, green and blue, lines that slip, a band of interference rolling through, snow |
| Datamosh | Blocks the moving pointer passes jump along its way a block at a time, most in the wrong colour, leaving fading copies, then step back |
| Misprint | Two more plates of the picture, blue and yellow, each a coarse screen, are laid over it out of register, pushed the way the pointer goes on a spring |

The fifth row runs several at once. `effects/combine.js` gives each part its own notes and
marks every grain with the part that loosened it (`sim.owner`); a part moves only its own, and
a small rule joins them.

| Combined | What it does |
|----------|--------------|
| Everything | Lightning, Ember, Tiles, Halftone and Glitch. Halftone close to the pointer; a strike sends bolts out, and where one ends a fire starts and bands are torn; each strike sends a wave of tiles outward |
| Short circuit | Lightning and Glitch: bands are thrown the moment bolts set out, and again where each comes down |
| Wildfire | Lightning and Ember: a fire starts wherever a bolt ends |
| Press | Halftone and Tiles: printed blobs close to the pointer, tiles turning in a wave round them |
| Each its own | Every picture has a behaviour of its own, by its `specimen` name: the `each…` settings in `physics.js`, which the editor shows as a list per picture |

A grain is always a whole, square dot, and nothing is ever see-through. Tone is in steps: a
dot that cools or is shaded goes through a ramp of flat colours (`ramp`, `shade`, `FIRE`,
`SPARK`, `ICE` in `grainTools.js`). Soft light is made in two ways, neither of them a blur. An
effect can set up to eight lights a frame (`sim.light`, with a negative power for a shadow and
a `ring` for a ring-shaped one), which the renderer applies to the picture's own dots: near a
light more of them come on and they lean to its colour, so light shows the form that is
there and bare ground stays bare. And an effect can draw free dots that last one frame
(`sim.mote`), such as sparks, smoke and tracks, or a glow thinned out by an ordered dither
(`sim.halo`). Lights are left out when the simulation asks which dots are there, so they never
change what can be loosened.

Every choice is a value in `physics.js`, with the cursor's size and style. The same sliders
drive every behaviour, though not every behaviour listens to all of them; the editor says
which. The physics editor tries them out: add `?physics` to any address, or press Shift + P. It stays open from page to
page and its changes show at once on every picture. Choices are kept in that browser only;
"Copy settings" gives the values to put in `DEFAULTS` in `physics.js`, which is what every
visitor gets.

A behaviour of the second kind is `{ tune, seek, wake, move }`: its numbers, which dots let
go this frame, how a grain that has just let go is set up, and how every grain is moved. The
simulation does the rest: following the pointer, asking the renderer which dots are really
there, and taking grains home. Things shared by all of them are in `grainTools.js`.

The WebGL renderer draws grains and free dots in a second pass (`loose()` and `drawGrains()`
in `ditherEngine.js`) and applies the lights in the picture's own shader; the contact page's
hand uses the same simulation on its own canvas (`lit()` in `contact/stage.js`). Where
grains cannot be drawn the dots scatter as they used to, and visitors who ask for reduced
motion get neither.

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

