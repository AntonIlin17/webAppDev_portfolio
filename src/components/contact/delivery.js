// "Message delivered": a moment the contact page announces and the top bar shows.
// The two are on different parts of the page tree, and the notice has to outlive the contact
// page when the visitor is taken home, so it travels through this small store.
let last = { at: 0, place: 'logo' }
const listeners = new Set()

/** Call when a message has been delivered. `place` is where the notice goes: 'logo' or 'bottom'. */
export function announceDelivery(place = 'logo') {
  last = { at: Date.now(), place }
  listeners.forEach((listener) => listener())
}

export function subscribe(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The last delivery: `{ at, place }`, with `at` 0 before there has been one. */
export const lastDelivery = () => last
