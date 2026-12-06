import { Suspense } from 'react'
import { act, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import ErrorScreen from '../pages/ErrorScreen'

// What the browser says when a build has been replaced and one of its files is asked for.
const refusal = new Error('Failed to fetch dynamically imported module: https://example.com/assets/Projects-DDn2v36j.js')
const gone = () => Promise.reject(refusal)

let reload

// One load of the page: the module starts with nothing remembered, while what the tab
// remembers (sessionStorage) carries over, as it does across a real reload.
async function loadPage() {
  vi.resetModules()
  return import('../components/portfolio/reloadOnce.js')
}

// A route shaped like the ones in main.jsx: the page behind a loading line, with the error screen.
function renderPage(page) {
  const router = createMemoryRouter([
    { path: '/', element: <Suspense fallback={<p>Loading…</p>}>{page}</Suspense>, errorElement: <ErrorScreen /> },
  ])
  return render(<RouterProvider router={router} />)
}

beforeEach(() => {
  reload = vi.fn()
  vi.stubGlobal('location', { ...window.location, reload })
  vi.useFakeTimers({ toFake: ['Date'] })
  window.sessionStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('reloadOnce', () => {
  it('reloads the page the first time a piece of the site cannot be fetched', async () => {
    const { reloadOnce } = await loadPage()
    expect(reloadOnce()).toBe(true)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads once for a failure that is reported more than once', async () => {
    const { reloadOnce } = await loadPage()
    expect(reloadOnce()).toBe(true)
    expect(reloadOnce()).toBe(true)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('does not reload again when the page that came back fails too', async () => {
    const first = await loadPage()
    first.reloadOnce()
    const second = await loadPage()
    expect(second.reloadOnce()).toBe(false)
    expect(second.reloadOnce()).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('holds off for the whole gap, and reloads for a failure after it', async () => {
    const first = await loadPage()
    first.reloadOnce()

    vi.setSystemTime(Date.now() + first.RELOAD_GAP - 1)
    const soon = await loadPage()
    expect(soon.reloadOnce()).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)

    vi.setSystemTime(Date.now() + 1)
    const later = await loadPage()
    expect(later.reloadOnce()).toBe(true)
    expect(reload).toHaveBeenCalledTimes(2)
  })

  it('still holds off when a page loaded in between', async () => {
    const first = await loadPage()
    first.reloadOnce()
    const second = await loadPage()
    const About = second.lazyWithReload(() => Promise.resolve({ default: () => <h1>About</h1> }))
    renderPage(<About />)
    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument()
    expect(second.reloadOnce()).toBe(false)
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('leaves the page as it is while the browser is offline', async () => {
    vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(false)
    const { reloadOnce } = await loadPage()
    expect(reloadOnce()).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })

  it('does not reload when the tab cannot keep a note of it', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('The quota has been exceeded.') })
    const { reloadOnce } = await loadPage()
    expect(reloadOnce()).toBe(false)
    expect(reloadOnce()).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })
})

describe('A page whose code cannot be fetched', () => {
  it('is loaded again once, with the loading line kept up meanwhile', async () => {
    const { lazyWithReload } = await loadPage()
    let refuse
    const Projects = lazyWithReload(() => new Promise((_, reject) => { refuse = reject }))
    renderPage(<Projects />)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
    // Inside act, React draws whatever the refusal leads to before the test goes on.
    await act(async () => { refuse(refusal) })
    expect(reload).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Loading…')).toBeInTheDocument()
    expect(screen.queryByRole('heading')).not.toBeInTheDocument()
  })

  it('shows the error screen, and does not reload, when it fails again after that reload', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {}) // React and the router both report the error
    const first = await loadPage()
    const Stale = first.lazyWithReload(gone)
    const { unmount } = renderPage(<Stale />)
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1))
    unmount()

    const second = await loadPage()
    const Reloaded = second.lazyWithReload(gone)
    renderPage(<Reloaded />)
    expect(await screen.findByRole('heading', { level: 1, name: 'This page did not load.' })).toBeInTheDocument()
    expect(screen.queryByText('Loading…')).not.toBeInTheDocument()
    expect(screen.queryByText(/dynamically imported module/)).not.toBeInTheDocument()
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('is shown as usual when its code arrives', async () => {
    const { lazyWithReload } = await loadPage()
    const Projects = lazyWithReload(() => Promise.resolve({ default: () => <h1>Selected work</h1> }))
    renderPage(<Projects />)
    expect(await screen.findByRole('heading', { name: 'Selected work' })).toBeInTheDocument()
    expect(reload).not.toHaveBeenCalled()
  })
})
