// What each dithered picture does under the pointer.
//
// A picture is known by the name it is drawn under (`specimen` on <Artwork>), and its
// behaviour is one of those in effects/. To give a picture another, change its line here.
import { PARAMS } from './grains.js'

export const PICTURES = {
  orchid: 'ember', // the landing page, and About
  hand: 'shortcircuit', // the contact page
  // Work
  gyroscope: 'everything',
  dahlia: 'everything',
  coral: 'everything',
  helix: 'everything',
  ammonite: 'everything',
}
// And a picture that is not named above.
export const OTHERWISE = 'everything'

const made = new Map()

/** The numbers the simulation plays picture `name` with (see PARAMS in grains.js). Made once for each behaviour. */
export function grainParams(name) {
  const variant = Object.hasOwn(PICTURES, name) ? PICTURES[name] : OTHERWISE
  if (!made.has(variant)) made.set(variant, { ...PARAMS, variant })
  return made.get(variant)
}
