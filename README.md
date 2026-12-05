## Anton Ilin — Portfolio

A portfolio built with React and Vite, first written for COMP 229. Every picture on it is drawn
as a field of dots by a small WebGL2 renderer taken from the
[Dither Cabinet](https://github.com/AntonIlin17/dither-cabinet). It is deployed on Vercel as a
static site.

### Pages
- `/` — the landing page: one large orchid with the name set across it
- `/projects` — a filmstrip of projects; each opens its own page at `/projects/<slug>`
- `/about` — an introduction, a sheet of facts, work experience and education, the resume
- `/contact` — the email address and a contact form

### Tech stack
- React 19, React Router 7 (`createBrowserRouter`), Vite 7
- Vitest and Testing Library for unit tests, Cypress for end-to-end tests
- ESLint 9

## Project structure
- `src/main.jsx` — the routes and the app mount
- `src/App.jsx` — the frame around every page: backdrop, top bar, page wipe, opening, cursor, `<Outlet />`
- `src/pages/*` — Home, Projects, ProjectPage, PortfolioAbout, PortfolioContact
- `src/pages/projectData.js` — every project shown on the site
- `src/components/portfolio/*` — the dither renderer, the grains under the pointer and their editor, artwork, lightbox, opening, cursor and `portfolio.css`
- `src/components/contact/*` — the contact page's hands, form, animation and its editor
- `src/components/portfolio/identity.js` — name, role, email, facts, experience and education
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
The pointer knocks the dots of a picture loose as grains that fall, heap, swirl or bounce, and
then go back. There are thirty-one behaviours besides the original scatter: six of loose grains,
seventeen of other kinds (among them ripples, breaking glass, fire, drips, glitches, a flock,
cloth, bubbles, halftone, turning tiles, lightning, fireworks and the Game of Life), four in
the vein of the fire and glitch ones (a scorched hole, a bad signal, datamosh, a misprint), and
four that run several at once. Each picture has one of its own: fire or datamosh on the landing
page, everything at once on Work, a short circuit on the contact page's hand. All of it can be
tried and tuned in an editor, with the cursor's size
and style: add `?physics` to any address, or press Shift + P. See "Under the
pointer" in [docs/DESIGN.md](docs/DESIGN.md).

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

## Where to change things
- `index.html` — `<title>`, description and the inline favicon
- `src/components/portfolio/identity.js` — name, role, email, the form key, facts, experience, education, tools
- `src/pages/projectData.js` — projects, screenshots and demo videos
- `src/assets/Anton_Ilin.pdf` — the resume offered on the About page
- `src/components/portfolio/theme.js` and `portfolio.css` — colours; change both together

## License
MIT — free to use for learning and portfolio purposes.
