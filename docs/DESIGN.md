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
| Cursor | A ring that grows over anything clickable |
| Surface, grain | Ordered dither, 3 px dots |
| Pointer, motion | Dots scatter from the pointer. Elements drift slowly |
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
| At rest | A 3D hand, drawn as dots, floats beside the address and follows the pointer's push |
| Form open | The hand moves to the form's edge and holds it: fingers in front, thumb behind |
| Send | The form breaks into dots that gather into a second hand, in ivory. If the message is still on its way, the two hands wait |
| Greeting | The hands greet (dab-up by default). On contact: a flash, rays of light, both hands as flat silhouettes |
| Delivery | The light fills the screen, then draws in to a spotlight on a butterfly, which flies from the bottom left to the logo |
| Arrival | The logo glows and "Message delivered" is typed beside it. The site returns to the home page |
| Failure | The dots fly back into the form, which keeps the message and offers it as an email |

It is drawn on the CPU into one small canvas scaled up without smoothing (`stage.js`), so it
does not depend on WebGL. Visitors who ask for reduced motion get the form without the animation.

### The editor

Open `/contact?editor`, or press Shift + E on the contact page. It changes the greeting, the
colours, the hand's pose and hold, how the form breaks up, the light, the carrier and its
flight, and what happens afterwards. "Play" runs the whole sequence with a made-up message and
sends nothing. Choices are kept in that browser only; "Copy settings" gives the values to put
in `DEFAULTS` in `settings.js`, which is what every visitor gets.

The hand model is the WebXR generic hand (MIT, see `public/build-art/hand/LICENSE.md`).

