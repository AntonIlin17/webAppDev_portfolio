## Anton Ilin — Portfolio

A portfolio built with React and Vite, first written for COMP 229. Every picture on it is drawn
as a field of dots by a small WebGL2 renderer taken from the
[Dither Cabinet](https://github.com/AntonIlin17/dither-cabinet). It is deployed on Vercel as a
static site.

### Pages
- `/` — the landing page: one large orchid with the name set across it
- `/projects` — a filmstrip of projects; each opens its own page at `/projects/<slug>`
- `/about` — an introduction, a sheet of facts, work experience and education, the resume
- `/adventures` — a photo journal: the trip's photographs in order, each with its land carried on around it in dots
- `/contact` — the email address and a contact form

### Tech stack
- React 19, React Router 7 (`createBrowserRouter`), Vite 7
- Vitest and Testing Library for unit tests, Cypress for end-to-end tests
- ESLint 9

## Project structure
- `src/main.jsx` — the routes and the app mount
- `src/App.jsx` — the frame around every page: backdrop, top bar, page wipe, opening, cursor, `<Outlet />`
- `src/pages/*` — Home, Projects, ProjectPage, PortfolioAbout, PortfolioAdventures, PortfolioContact,
  and ErrorScreen, shown in place of a page that fails
- `src/pages/projectData.js` — every project shown on the site
- `src/pages/adventureData.js` — every scene on the adventures page; written by `tools/adventures`
- `public/adventures/<NN-slug>/` — each scene's photo and the dots around it
- `tools/adventures/*` — the script that makes those from the original photographs
- `src/components/portfolio/*` — the dither renderer, what the dots do under the pointer, artwork, lightbox, opening, cursor and `portfolio.css`
- `src/components/contact/*` — the contact page's hands, form, animation and its editor
- `src/components/portfolio/identity.js` — name, role, email, facts, experience and education
- `src/components/portfolio/reloadOnce.js` — loads the site again, once, when a deploy has replaced the files a tab was using
- `public/build-art` — the Dither Cabinet elements, the 3D mark and the signature recording
- `docs/DESIGN.md` — the design choices: colours, type, building blocks, how project pages are put together
- `vercel.json` — routing and caching for production

## Getting started
1. Install dependencies: `npm install`
2. Start the site: `npm run client` (Vite on port 5173)
3. Build for production: `npm run build`
4. Preview the build: `npm run preview`

## Scripts
- `npm run client` — the site only
- `npm run dev` — the site and the local API together (see Backend)
- `npm run build` — build to `dist/`
- `npm run preview` — serve the build locally
- `npm run lint` — ESLint
- `npm test` — unit tests
- `npm run cy:run` — end-to-end tests, against a running dev server

## The contact form
The form on `/contact` is delivered by [Web3Forms](https://web3forms.com), so the site needs no
server of its own. To switch it on:

1. Create an access key at web3forms.com with the inbox that should receive the messages.
2. Put it in `contactFormKey` in `src/components/portfolio/identity.js`. The key is meant to be
   public; it only says which inbox a message goes to.

A message is never dropped. While `contactFormKey` is empty, sending the form opens the
visitor's mail app with the message already written. If the service cannot be reached, the page
offers the same message as an email link.

The form opens over the contact page, and sending it plays an animation whose every choice can
be tried in an editor: open `/contact?editor`. See "The contact page's animation" in
[docs/DESIGN.md](docs/DESIGN.md).

## Under the pointer
The pointer does something to the dots of each dithered picture, and they go back afterwards:
on the landing page it sets the orchid alight, on Work it does everything at once (lightning,
fire, turning tiles, halftone, glitches), and on the contact page it short-circuits the hand.
Which picture does what is in `src/components/portfolio/physics.js`. See "Under the pointer" in
[docs/DESIGN.md](docs/DESIGN.md).

## The dither renderer
`src/components/portfolio/ditherEngine.js` draws every view on a page with one shared WebGL2
context, then copies each into its own canvas. Three things keep it from holding up the browser:

- It compiles one small shader program per render mode and tone source that is actually drawn,
  not one program containing all of them.
- It never waits for a compile. Where the browser supports `KHR_parallel_shader_compile` it
  polls for completion; until then the page shows plain images.
- While the opening covers the page, the pictures under it are not redrawn.

It also looks after itself. A browser can take a WebGL context away (the graphics driver
restarts, the computer sleeps, too many pages draw at once) and may refuse a new one for a
while. When that happens the pictures fall back to plain images, and the renderer keeps asking
for a context, after a growing pause and whenever the page is shown or focused, then puts every
picture back. No reload is needed.

It records how long its start-up takes. In the browser console:

```js
performance.getEntriesByType('measure').filter((m) => m.name.startsWith('dither:'))
```

gives the time spent creating the context, compiling shaders, and drawing the first frame.

## The adventures page
`/adventures` shows the trip's photographs in order. Around each is its exterior: the same scene
carried on past the photo's edges and drawn as small square dots on the charcoal, reaching into
the exteriors of the rows above and below. Along its rounded edge the photo itself breaks up into
those dots, unevenly, like a worn print. A landscape has a row to itself; on wide screens a
portrait stands beside the landscape before or after it, or alone at one side of the page, and
phones show one photo to a row. The page needs no WebGL and no script to lay itself out: the
photographs are plain files placed by the stylesheet, and the dots are decoration drawn over them
(`src/pages/adventureDots.js`) on a 2D canvas per scene, as each comes near the screen. Where
they cannot be drawn the photos stand as they are.

Each scene has a folder in `public/adventures`, named by its number and title:

| File | What it is |
|------|------------|
| `photo.webp`, `photo-sm.webp` | The photograph: upright, sRGB, no metadata |
| `dither.webp` | The exterior for the wide layout, ready to be set as dots: the colour of a dot at each place and, under that, how much of the ground the dots cover there |
| `dither-sm.webp` | The same for phones, where the page's grid is coarser |

`src/pages/adventureData.js` lists the scenes in scroll order with their alt text and, for each
layout, where the photo (`cells`) and its exterior go, and says how a dither asset is laid out
(`sheet`). Places and sizes are in cells of one grid, across from the page's centre line and down
from the top of the first photo; the numbers are in `LATTICES` in
`tools/adventures/build_scenes.py` and in `src/pages/adventures.css`. A dot is finer than a
cell: about a css pixel and a half, in whole screen pixels (`dotSize`). Every scene's dots fall
on that one grid, so the dots of neighbouring scenes line up on any screen. A photo that shares
its row names the other photo (`beside`), and as they draw the two scenes keep to their own
sides of a seam of bare ground between them, each thinning as it comes up to it. No field is
set thinner than an eighth of the ground: below that it stops, so no dot is left on its own.

The folders and the data file are generated. To rebuild them, or add a scene:

```bash
pip install numpy scipy pillow pillow-heif
```

```bash
python3 tools/adventures/build_scenes.py --raw /path/to/originals --cache /path/to/scratch --jobs 4
```

- `tools/adventures/scenes.json` is the list: number, folder name, title, alt text, the original's
  file name, and settings for that scene (where its horizon is, which parts hold people or a
  one-off subject and must not recur, which edges to keep quiet). A `painted` block inside the
  settings applies only when the scene is drawn from a painting (see below), and can change
  any value of `PAINTED_LOOK`, such as `exposure`. Its `reach` stops the field short on a
  side, as a share of the photo's width or height: `{"right": 0}` ends it at the photo's right
  edge. Its `carried` gives part of the painting up for the photo's own land, carried on past
  its edges: `{"below": 0.8}` from four fifths of the way down the photo, where a painting shows
  something below the photo that was not there. That land dims as it leaves the photo.
- An optional `crop` gives the left, top, right, and bottom pixel coordinates in the upright original.
  The builder uses that crop to plan the row and make both the photograph and its exterior.
- A portrait with `"beside": N` shares its row with scene N, which must come just before or
  after it; one with `"side": "left"` or `"right"` stands alone at that side of the page.
  Changing either moves every photo below it, so rebuild all the scenes afterwards.
- `--raw` is a folder holding the originals under those file names. They are not in the
  repository, and neither is `--cache`.
- `--only 08,43` rebuilds some scenes and leaves the rest as they are. A scene whose original is
  missing is left out of the page and named at the end of the run.
- Nothing outside a photograph is invented: `outpaint.py` extends each edge along the contours
  that meet it, then lays the ground down in blocks cut from the same photograph.

An exterior can also be drawn from a painting of the wider scene, made by an image model:

- `tools/adventures/prompts.md` holds one prompt per scene. It is written by `prompts.py` from
  `directions.json`, which says what leaves each edge of each photo and what must not recur.
- `python3 tools/adventures/prompts.py --kit /path/outside/the/repo` also writes the canvas to
  attach with each prompt: the photograph on a grey 4:3 canvas, centred, or against one edge
  where `directions.json` gives the scene an `anchor` (a photo that stands at that side of the
  page, with nothing painted past it).
- Save each painting under its scene number (`01.png` ...) and pass the folder as `--outpaints`.
  `painted.py` finds the photograph inside the painting, so the model need not have kept it
  exactly in place. That scene's dots then run as far as the painting does: off the sides of
  the screen, and up and down until they have changed places with the dots of the rows before
  and after.
  Where a painting ends sooner than that, its field frays out along a wandering line.
  A painted scene keeps its own colours, with as many dots as give each place its brightness
  against the charcoal. A scene without a painting keeps the field carried out of its own
  photo, graded low-key.
- The paintings are inputs, like the originals, and are not in the repository. The scenes on
  the page were built from one painting each.
- When the set of scenes with paintings changes, rebuild them all, since each one reaches
  exactly as far as its neighbours.

## Backend (Express + MongoDB)
`server.js` and `server/` hold a REST API with JWT sign-in from the course work. **The live site
does not use it**: Vercel serves only the static build, and no page calls `/api`. It is kept as a
separate piece that runs locally.

To run it, create a `.env` file in the repo root:

```
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/Portfolio?retryWrites=true&w=majority
JWT_SECRET=<long_random_string>
# Optional: an extra origin allowed by CORS
# CLIENT_ORIGIN=https://your-site.example
```

then `npm run server` (or `npm run dev` for the site and the API together; Vite proxies `/api`
to port 5000).

### Endpoints
Base URL: `http://localhost:5000`

- Contacts `/api/contacts` — `POST /` is open; `GET /`, `GET /:id`, `PUT /:id`, `DELETE /:id` and `DELETE /` need a signed-in user
- Projects `/api/projects` and Qualifications `/api/qualifications` — `GET /` and `GET /:id` are open; `POST`, `PUT` and `DELETE` need a signed-in user
- Users `/api/users` — `POST /register` and `POST /login` are open; `POST /logout`, `GET /me` and the CRUD routes need a signed-in user

Signing in returns a JWT and sets an HTTP-only `jwt` cookie. Send the token as
`Authorization: Bearer <token>` or rely on the cookie.

## Deployment (Vercel)
- Build command: `npm run build`, output directory: `dist`
- Any path that is not a file falls back to `/index.html`, so page addresses work on refresh
- Files under `/assets` have hashed names and are cached for a year. Images and video are cached
  for a day, so a picture replaced under the same filename can take that long to reach
  returning visitors
- A deploy removes the files of the build before it, so a tab opened before the deploy fails to
  fetch the first page it has not opened yet. The tab then loads the site again by itself, at
  most once a minute (`src/components/portfolio/reloadOnce.js`). If the page still cannot be
  fetched, or the browser is offline, the visitor sees `src/pages/ErrorScreen.jsx` with a Reload
  button and a link home

## Where to change things
- `index.html` — `<title>`, description and the inline favicon
- `src/components/portfolio/identity.js` — name, role, email, the form key, facts, experience, education, tools
- `src/pages/projectData.js` — projects, screenshots and demo videos
- `src/assets/Anton_Ilin.pdf` — the resume offered on the About page
- `tools/adventures/scenes.json` — the adventures: order, titles, alt text and per-scene settings
- `src/components/portfolio/theme.js` and `portfolio.css` — colours; change both together
- `src/components/portfolio/physics.js` — what each dithered picture does under the pointer

## License
MIT — free to use for learning and portfolio purposes.
