import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryRouter, Link, MemoryRouter, Outlet, RouterProvider } from 'react-router-dom'
import ErrorScreen from '../pages/ErrorScreen'

function Broken() {
  throw new Error('Cannot read properties of undefined')
}

// The frame and the routes are laid out as in main.jsx: a failed page keeps the frame,
// and a failed frame leaves the error screen on its own.
function renderSite(path, frame) {
  const router = createMemoryRouter([
    {
      path: '/',
      element: frame,
      errorElement: <ErrorScreen alone />,
      children: [
        {
          errorElement: <ErrorScreen />,
          children: [
            { index: true, element: <h1>Anton Ilin</h1> },
            { path: 'projects', element: <Broken /> },
          ],
        },
      ],
    },
  ], { initialEntries: [path] })
  return render(<RouterProvider router={router} />)
}

function Frame() {
  return (
    <div className="build-app">
      <nav aria-label="Main navigation"><Link to="/projects">Work</Link></nav>
      <main><Outlet /></main>
    </div>
  )
}

let reload

beforeEach(() => {
  reload = vi.fn()
  vi.stubGlobal('location', { ...window.location, reload })
  vi.spyOn(console, 'error').mockImplementation(() => {}) // React and the router both report the error
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('Error screen', () => {
  it('says what happened under a heading, and takes the reader to it', () => {
    render(<MemoryRouter><ErrorScreen /></MemoryRouter>)
    const heading = screen.getByRole('heading', { level: 1, name: 'This page did not load.' })
    expect(heading).toHaveFocus()
    expect(screen.getByRole('region', { name: 'This page did not load.' })).toHaveTextContent(/Loading it again usually fixes that/)
  })

  it('reloads the page from its button', () => {
    render(<MemoryRouter><ErrorScreen /></MemoryRouter>)
    fireEvent.click(screen.getByRole('button', { name: 'Reload' }))
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('links back to the home page', () => {
    render(<MemoryRouter><ErrorScreen /></MemoryRouter>)
    expect(screen.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/')
  })

  it('takes the place of a page that fails, inside the frame, without the raw error', () => {
    renderSite('/projects', <Frame />)
    expect(screen.getByRole('heading', { name: 'This page did not load.' })).toBeInTheDocument()
    expect(screen.getByRole('navigation', { name: 'Main navigation' })).toBeInTheDocument()
    expect(document.querySelectorAll('.build-app')).toHaveLength(1)
    expect(screen.queryByText(/Unexpected Application Error|Cannot read properties/)).not.toBeInTheDocument()
  })

  it('gives the page back when the visitor goes home', () => {
    renderSite('/projects', <Frame />)
    fireEvent.click(screen.getByRole('link', { name: 'Back to home' }))
    expect(screen.getByRole('heading', { name: 'Anton Ilin' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'This page did not load.' })).not.toBeInTheDocument()
  })

  it('stands on its own ground when the frame itself fails', () => {
    renderSite('/', <Broken />)
    const heading = screen.getByRole('heading', { name: 'This page did not load.' })
    expect(heading.closest('main')).toBeInTheDocument()
    expect(heading.closest('.build-app')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
    expect(screen.queryByText(/Unexpected Application Error|Cannot read properties/)).not.toBeInTheDocument()
  })
})
