import { grainParams } from './physics.js'
import { look, theme } from './theme.js'

let enginePromise

// Under the pointer the dots come loose as grains, each picture in its own way (see physics.js).
const underPointer = { pointer: 'grains', grains: grainParams(), grainsFor: grainParams }

// Loads the dither renderer on first use and gives it the look of the build.
// It is a separate chunk, so pages can paint before it arrives, and it resolves only once
// its shaders are ready: `engine.gpu` then says whether it can draw.
export function loadEngine() {
  enginePromise ??= import('./ditherEngine.js').then(async ({ default: engine }) => {
    engine.setLook({ clear: true, ...look, ...underPointer, inkA: theme.ink, inkB: theme.ink, bg: theme.ground })
    // The two kinds of picture the site draws: an element image and the field behind the page.
    await engine.init({ warm: [{ kind: 'image' }, { kind: 'horizon' }] })
    return engine
  })
  return enginePromise
}

export function browserCanDraw() {
  return typeof window !== 'undefined' && !!window.matchMedia
    && !!window.IntersectionObserver && !!window.ResizeObserver
}
