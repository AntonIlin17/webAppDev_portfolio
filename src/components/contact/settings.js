// Every choice in the contact page's animation, in one place.
// DEFAULTS is what visitors get. The editor (open /contact?editor, or press Shift + E on the
// contact page) changes a copy kept in this browser only; "Copy settings" gives the values to
// paste back here once a look is chosen.

export const DEFAULTS = {
  // The greeting the two hands share once the message is on its way.
  greeting: 'dab',
  greetSize: 100,
  // Colours: the hand that is always on the page, the hand made from the form, and the light.
  mine: '#ba081a',
  theirs: '#f3ecdc',
  light: '#fdfcfc',
  // The hand at rest beside the address.
  idlePose: 'reach',
  idleYaw: 0,
  idlePitch: -14,
  idleRoll: 58,
  idleSize: 95,
  sway: 50,
  // The hand holding the form.
  grip: 'fingers',
  gripHeight: 46,
  gripSize: 100,
  // How the form comes apart.
  breakup: 'crumble',
  // The light when the hands meet.
  bang: 'ring',
  shake: 100,
  // What carries the message to the logo.
  wings: 'moth',
  wingSize: 180,
  path: 'arc',
  wingBeat: 2.6,
  glide: 35,
  flutter: 100,
  spotlight: 140,
  edge: 100,
  shadow: 45,
  backdrop: 'theme',
  flight: 5.2,
  // Afterwards.
  after: 'home',
  notice: 'logo',
  speed: 100,
}

// What the editor shows. `options` makes a row of choices, `range` a slider, `color` a swatch.
export const CONTROLS = [
  { group: 'Greeting', items: [
    { key: 'greeting', label: 'Greeting', options: [['dab', 'Dab-up'], ['shake', 'Handshake'], ['bump', 'Fist bump'], ['five', 'High five']] },
    { key: 'greetSize', label: 'Hand size', range: [60, 130, 5], unit: '%' },
    { key: 'bang', label: 'Light', options: [['rays', 'Rays'], ['ring', 'Shock ring'], ['flash', 'Flash only']] },
    { key: 'shake', label: 'Screen shake', range: [0, 200, 10], unit: '%' },
  ] },
  { group: 'Colours', items: [
    { key: 'mine', label: 'My hand', color: ['#ba081a', '#d21326', '#fdfcfc', '#e8b04a'] },
    { key: 'theirs', label: 'Their hand', color: ['#f3ecdc', '#8fd0e8', '#e8b04a', '#9be0b0', '#c9a7f5', '#ff8a5c'] },
    { key: 'light', label: 'Light', color: ['#fdfcfc', '#fff3d6', '#dff3ff'] },
  ] },
  { group: 'My hand at rest', items: [
    { key: 'idlePose', label: 'Pose', options: [['reach', 'Reaching'], ['open', 'Open'], ['flat', 'Flat'], ['clasp', 'Cupped'], ['fist', 'Fist']] },
    { key: 'idleYaw', label: 'Turn', range: [-180, 180, 2], unit: '°' },
    { key: 'idlePitch', label: 'Tip', range: [-90, 90, 2], unit: '°' },
    { key: 'idleRoll', label: 'Spin', range: [-180, 180, 2], unit: '°' },
    { key: 'idleSize', label: 'Size', range: [50, 160, 5], unit: '%' },
    { key: 'sway', label: 'Sway', range: [0, 200, 10], unit: '%' },
  ] },
  { group: 'Holding the form', items: [
    { key: 'grip', label: 'Hold', options: [['fingers', 'Fingers over'], ['thumb', 'Thumb over'], ['top', 'From above'], ['under', 'From below']] },
    { key: 'gripHeight', label: 'Where on the edge', range: [10, 90, 2], unit: '%' },
    { key: 'gripSize', label: 'Size', range: [50, 160, 5], unit: '%' },
  ] },
  { group: 'The form breaking up', items: [
    { key: 'breakup', label: 'Style', options: [['sweep', 'Sweep'], ['crumble', 'Crumble'], ['burst', 'Burst'], ['swirl', 'Swirl']] },
  ] },
  { group: 'Delivery', items: [
    { key: 'wings', label: 'Carrier', options: [['butterfly', 'Butterfly'], ['moth', 'Luna moth']] },
    { key: 'path', label: 'Flight', options: [['loop', 'Loop'], ['arc', 'Wide arc'], ['wave', 'Wave']] },
    { key: 'wingSize', label: 'Wing span', range: [80, 260, 10], unit: 'px' },
    { key: 'wingBeat', label: 'Wing beats', range: [1.2, 6, 0.1], unit: ' a second' },
    { key: 'glide', label: 'Gliding', range: [0, 70, 5], unit: '%' },
    { key: 'flutter', label: 'Wander', range: [0, 250, 10], unit: '%' },
    { key: 'spotlight', label: 'Spotlight', range: [90, 360, 10], unit: 'px' },
    { key: 'edge', label: 'Soft edge', range: [20, 220, 10], unit: '%' },
    { key: 'shadow', label: 'Its shadow', range: [0, 90, 5], unit: '%' },
    { key: 'flight', label: 'Flight time', range: [2.5, 8, 0.1], unit: 's' },
    { key: 'backdrop', label: 'Around the light', options: [['theme', 'Theme colour'], ['page', 'The page']] },
    { key: 'notice', label: 'Notice', options: [['logo', 'Beside the logo'], ['bottom', 'Bottom of screen']] },
    { key: 'after', label: 'Then', options: [['home', 'Go to home'], ['stay', 'Stay on contact']] },
  ] },
  { group: 'Playback', items: [
    { key: 'speed', label: 'Speed', range: [25, 200, 5], unit: '%' },
  ] },
]

const STORE = 'portfolio-contact-settings'

/** The defaults, with any choices this browser has saved from the editor laid over them. */
export function loadSettings() {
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
export function saveSettings(settings) {
  try {
    const changed = {}
    for (const key of Object.keys(DEFAULTS)) if (settings[key] !== DEFAULTS[key]) changed[key] = settings[key]
    if (Object.keys(changed).length) window.localStorage.setItem(STORE, JSON.stringify(changed))
    else window.localStorage.removeItem(STORE)
  } catch { /* private mode: the choices last for this visit only */ }
}
