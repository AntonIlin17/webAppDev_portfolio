import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Artwork from './components/portfolio/Artwork.jsx'
import Cursor from './components/portfolio/Cursor.jsx'
import Opening from './components/portfolio/Opening.jsx'
import Wipe from './components/portfolio/Wipe.jsx'
import { lastDelivery, subscribe } from './components/contact/delivery.js'
import './App.css'
import './components/portfolio/portfolio.css'

// The physics editor is only fetched by whoever opens it.
const PhysicsEditor = lazy(() => import('./components/portfolio/PhysicsEditor.jsx'))

const NOTICE_SECONDS = 6.5
const TUNING = 'portfolio-physics-editor'

// True when the address asks for the physics editor, or it was left open earlier in this visit.
function wantsEditor(search) {
  if (new URLSearchParams(search).has('physics')) return true
  try {
    return !!window.sessionStorage.getItem(TUNING)
  } catch {
    return false
  }
}

// The frame around every page: the dotted backdrop, the top bar, the page itself,
// then the layers that sit over it (page wipe, opening, cursor, progress line).
export default function App() {
  const { pathname, hash, key, search } = useLocation()
  const [tuning, setTuning] = useState(() => wantsEditor(search))
  const [scrolled, setScrolled] = useState(false)
  const progress = useRef(null)
  // When the contact form delivers a message, the logo glows and says so for a few seconds.
  const delivery = useSyncExternalStore(subscribe, lastDelivery, lastDelivery)
  const [delivered, setDelivered] = useState(false)

  useEffect(() => {
    if (!delivery.at) return
    setDelivered(true)
    const timer = setTimeout(() => setDelivered(false), NOTICE_SECONDS * 1000)
    return () => clearTimeout(timer)
  }, [delivery])

  // Shift + P opens the physics editor on any page. It stays open from page to page.
  useEffect(() => {
    const press = (event) => {
      if (event.key === 'P' && event.shiftKey && !event.target.closest?.('input, textarea')) setTuning(true)
    }
    window.addEventListener('keydown', press)
    return () => window.removeEventListener('keydown', press)
  }, [])
  useEffect(() => {
    try {
      if (tuning) window.sessionStorage.setItem(TUNING, '1')
      else window.sessionStorage.removeItem(TUNING)
    } catch { /* private mode: it closes when the page is left */ }
  }, [tuning])

  useEffect(() => {
    const update = () => {
      const range = document.documentElement.scrollHeight - window.innerHeight
      setScrolled(window.scrollY > 24)
      if (progress.current) progress.current.style.transform = `scaleX(${range > 4 ? Math.min(1, window.scrollY / range) : 0})`
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [pathname])

  useLayoutEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash])

  return (
    <div className="build-app">
      <a className="build-skip" href="#main-content">Skip to content</a>
      <Artwork kind="horizon" className="build-horizon" />
      <header className={`build-nav${scrolled ? ' build-nav--scrolled' : ''}`}>
        <Link to="/" className={`build-mark${delivered ? ' build-mark--lit' : ''}`} aria-label="Anton Ilin, home">
          <span aria-hidden="true" /><span aria-hidden="true" />
        </Link>
        <p className={`build-delivered build-delivered--${delivery.place}`} role="status">
          {delivered && <span key={delivery.at}>Message delivered</span>}
        </p>
        <nav aria-label="Main navigation">
          <NavLink to="/projects">Work</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
      </header>
      <main id="main-content" className="build-page" tabIndex={-1}>
        <Outlet />
      </main>
      <i ref={progress} className="build-progress" aria-hidden="true" />
      {key !== 'default' && !hash && <Wipe key={key} />}
      <Opening />
      <Cursor />
      {tuning && (
        <Suspense fallback={null}>
          <PhysicsEditor onClose={() => setTuning(false)} />
        </Suspense>
      )}
    </div>
  )
}
