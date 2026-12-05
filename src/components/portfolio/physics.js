// What a dithered picture does under the pointer, and how the cursor looks.
// DEFAULTS is what visitors get. The editor (add ?physics to any address, or press Shift + P)
// changes a copy kept in this browser only; "Copy settings" gives the values to paste back
// here once a look is chosen.
import { PARAMS } from './grains.js'

export const DEFAULTS = {
  // What the dots do when the pointer reaches them: one of BEHAVIOURS below. 'each' gives
  // every picture the one named for it further down.
  variant: 'each',
  reach: 220,
  force: 140,
  gravity: 0,
  variety: 100,
  turbulence: 100,
  friction: 100,
  bounce: 100,
  ragged: 100,
  // Going back.
  wait: 100,
  reform: 'fly',
  reformSpeed: 100,
  // Sand only.
  landing: 'heap',
  floor: 0,
  motion: 'smooth',
  // With "Each its own": what each dithered picture does (see PICTURES below).
  eachOrchid: 'ember',
  eachHand: 'shortcircuit',
  eachGyroscope: 'everything',
  eachDahlia: 'everything',
  eachCoral: 'everything',
  eachHelix: 'everything',
  eachAmmonite: 'everything',
  // The cursor.
  cursorStyle: 'ring',
  cursorSize: 10,
  cursorGrow: 1.6,
}

// The behaviours, row by row. In the first every dot is a grain pushed about on its own
// (grains.js); 'scatter' is the effect as it was before any of this. The rest are in effects/:
// dots that move together, spread, change colour or follow rules that are not physics. The
// fourth row is in the vein of Lightning, Ember, Glitch, Halftone and Tiles: the picture stays
// where it is and something happens to it. The fifth runs several of those at once, and its
// last choice gives each picture one of its own.
const GRAINS = [['sand', 'Sand'], ['dust', 'Scuffed dust'], ['jelly', 'Jelly'], ['well', 'Gravity well'], ['gust', 'Gust'], ['drum', 'Drum'], ['scatter', 'Scatter (old)']]
const OTHERS = [['pond', 'Pond'], ['shatter', 'Shatter'], ['ember', 'Ember'], ['melt', 'Melt'], ['glitch', 'Glitch'], ['flock', 'Flock'], ['filings', 'Filings'], ['collapse', 'Collapse'], ['cloth', 'Cloth'], ['bubbles', 'Bubbles']]
const MORE = [['twist', 'Twist'], ['halftone', 'Halftone'], ['tiles', 'Tiles'], ['lightning', 'Lightning'], ['life', 'Life'], ['thread', 'Thread'], ['fireworks', 'Fireworks']]
const VEIN = [['scorch', 'Scorch'], ['signal', 'Signal'], ['datamosh', 'Datamosh'], ['misprint', 'Misprint']]
const COMBINED = [['everything', 'Everything'], ['shortcircuit', 'Short circuit'], ['wildfire', 'Wildfire'], ['press', 'Press'], ['each', 'Each its own']]
export const BEHAVIOURS = [...GRAINS, ...OTHERS, ...MORE, ...VEIN, ...COMBINED]

// The dithered pictures of the site, by the name each is drawn under (`specimen`), with the
// setting that holds its own behaviour.
export const PICTURES = [
  ['orchid', 'eachOrchid', 'Orchid (home, About)'],
  ['hand', 'eachHand', 'Hand (contact)'],
  ['gyroscope', 'eachGyroscope', 'Gyroscope (Work)'],
  ['dahlia', 'eachDahlia', 'Dahlia (Work)'],
  ['coral', 'eachCoral', 'Coral (Work)'],
  ['helix', 'eachHelix', 'Helix (Work)'],
  ['ammonite', 'eachAmmonite', 'Ammonite (Work)'],
]
// What a picture can be given: anything that loosens grains, so not the old scatter.
const OWN = BEHAVIOURS.filter(([value]) => value !== 'scatter' && value !== 'each')
// The two being weighed up for the landing page.
export const LANDING = [['ember', 'Ember'], ['datamosh', 'Datamosh']]

// What the editor shows. `options` makes a row of choices, `select` a drop-down of them, `range`
// a slider. Two rows can set the same key, if each has an `id` of its own. A group with `when`
// is shown only while that is true of the choices. A row's `also` is set along with its choice.
export const CONTROLS = [
  { group: 'Landing page', items: [
    { key: 'eachOrchid', id: 'landing-page', label: 'The orchid, here and on About', options: LANDING, also: { variant: 'each' } },
  ] },
  { group: 'When the pointer passes', items: [
    { key: 'variant', id: 'grains', label: 'Loose grains', options: GRAINS },
    { key: 'variant', id: 'others', label: 'Other kinds', options: OTHERS },
    { key: 'variant', id: 'more', label: 'More kinds', options: MORE },
    { key: 'variant', id: 'vein', label: 'In the same vein', options: VEIN },
    { key: 'variant', id: 'combined', label: 'Combined', options: COMBINED },
  ] },
  { group: 'Each picture', when: (settings) => settings.variant === 'each', items: PICTURES.map(([, key, label]) => ({ key, label, select: OWN })) },
  { group: 'Feel', items: [
    { key: 'reach', label: 'Reach', range: [50, 320, 10], unit: 'px' },
    { key: 'force', label: 'Force', range: [20, 300, 10], unit: '%' },
    { key: 'gravity', label: 'Extra gravity (below 0 floats up)', range: [-150, 200, 10], unit: '%' },
    { key: 'variety', label: 'Difference in weight', range: [0, 100, 5], unit: '%' },
    { key: 'turbulence', label: 'Moving air', range: [0, 300, 10], unit: '%' },
    { key: 'friction', label: 'Friction', range: [20, 300, 10], unit: '%' },
    { key: 'bounce', label: 'Bounce', range: [0, 200, 10], unit: '%' },
    { key: 'ragged', label: 'Ragged edge', range: [0, 100, 5], unit: '%' },
    { key: 'motion', label: 'Grains move', options: [['smooth', 'Smoothly'], ['stepped', 'Dot by dot']] },
  ] },
  { group: 'Re-forming', items: [
    { key: 'wait', label: 'Time away', range: [20, 400, 10], unit: '%' },
    { key: 'reform', label: 'How', options: [['fly', 'Fly home'], ['rain', 'Rain back in'], ['fade', 'Fade in place']] },
    { key: 'reformSpeed', label: 'Speed', range: [30, 300, 10], unit: '%' },
  ] },
  { group: 'Sand', items: [
    { key: 'landing', label: 'Lands', options: [['heap', 'In a heap'], ['fall', 'Falls away']] },
    { key: 'floor', label: 'Floor above the bottom', range: [0, 400, 10], unit: 'px' },
  ] },
  { group: 'Cursor', items: [
    { key: 'cursorStyle', label: 'Style', options: [['ring', 'Ring'], ['dot', 'Dot'], ['system', 'System arrow']] },
    { key: 'cursorSize', label: 'Size', range: [4, 24, 1], unit: 'px' },
    { key: 'cursorGrow', label: 'Over a link', range: [1, 3, 0.1], unit: '×' },
  ] },
]

const STORE = 'portfolio-physics-settings'

/** The defaults, with any choices this browser has saved from the editor laid over them. */
export function loadPhysics() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORE) || '{}')
    const out = { ...DEFAULTS }
    for (const key of Object.keys(DEFAULTS)) {
      if (typeof saved[key] === typeof DEFAULTS[key]) out[key] = saved[key]
    }
    return out
  } catch {
    return { ...DEFAULTS }
  }
}

/** Keeps the choices that differ from the defaults. With none, the saved copy is removed. */
export function savePhysics(settings) {
  try {
    const changed = {}
    for (const key of Object.keys(DEFAULTS)) if (settings[key] !== DEFAULTS[key]) changed[key] = settings[key]
    if (Object.keys(changed).length) window.localStorage.setItem(STORE, JSON.stringify(changed))
    else window.localStorage.removeItem(STORE)
  } catch { /* private mode: the choices last for this visit only */ }
}

// The renderer, the contact page and the cursor are on different parts of the page, and all
// follow the same choices, so those travel through this small store.
let current = null
let params = new Map()
const listeners = new Set()

/** The choices in force. */
export function physics() {
  current ??= loadPhysics()
  return current
}

/** Changes the choices, keeps them for this browser, and tells whoever is listening. */
export function setPhysics(next) {
  current = next
  params = new Map()
  savePhysics(next)
  listeners.forEach((listener) => listener())
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** True when the dots are loosened as grains, false for the old scatter. */
export const grainy = () => physics().variant !== 'scatter'

const OWNED = Object.fromEntries(PICTURES.map(([name, key]) => [name, key]))

/**
 * The choices as the simulation takes them (see PARAMS in grains.js). `name` is the picture
 * they are for: with "Each its own" that decides the behaviour, otherwise it changes nothing.
 */
export function grainParams(name) {
  const s = physics()
  // A picture nobody has named is taken for one of Work's.
  const variant = s.variant === 'each' ? s[OWNED[name] || 'eachHelix'] : s.variant
  const made = params.get(variant)
  if (made) return made
  const out = {
    ...PARAMS,
    variant,
    reach: s.reach,
    force: s.force / 100,
    gravity: s.gravity / 100,
    variety: s.variety / 100,
    turbulence: s.turbulence / 100,
    friction: s.friction / 100,
    bounce: s.bounce / 100,
    ragged: s.ragged / 100,
    wait: s.wait / 100,
    speed: s.reformSpeed / 100,
    reform: s.reform,
    heap: s.landing === 'heap',
    floor: s.floor,
    stepped: s.motion === 'stepped',
  }
  params.set(variant, out)
  return out
}
