import { lazy } from 'react'

// A deploy takes away the files of the build before it. A tab opened before the deploy still
// asks for them by their old names, so the first page it has not fetched yet fails to load.
// Loading the site again brings the new build, so that is done for the visitor, once.

const STORE_KEY = 'portfolio-reloaded-at'

// After an automatic reload there is no other for this long, so a file that is really missing
// ends at the error screen and not in a loop. A page that loads in the meantime does not
// shorten the wait: it proves nothing about the piece that failed, which may be another file.
export const RELOAD_GAP = 60_000

let reloading = false

/**
 * Call when a piece of the site could not be fetched.
 * Returns true if the page is being loaded again, and false if that was tried a moment ago
 * or cannot help, in which case the failure should be shown.
 */
export function reloadOnce() {
  // One failure can be reported twice: by Vite's event and by the import that was refused.
  if (reloading) return true
  // Offline, a reload would trade the site for the browser's own error page.
  if (navigator.onLine === false) return false
  try {
    const age = Date.now() - Number(window.sessionStorage.getItem(STORE_KEY))
    if (age >= 0 && age < RELOAD_GAP) return false
    window.sessionStorage.setItem(STORE_KEY, String(Date.now()))
  } catch {
    // With nowhere to note the reload, nothing would stop the next one.
    return false
  }
  reloading = true
  window.location.reload()
  return true
}

// React.lazy for code that may have been replaced by a new build. While the page loads again
// the import stays pending, so the loading line stays up and no error flashes past.
export function lazyWithReload(load) {
  return lazy(() => load().catch((error) => {
    if (reloadOnce()) return new Promise(() => {})
    throw error
  }))
}
