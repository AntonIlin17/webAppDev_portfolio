import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

/**
 * Shown in place of a page that could not be loaded or drawn, after the automatic reload
 * (components/portfolio/reloadOnce.js) has had its turn.
 *
 * `alone` is for a failure of the frame itself (App.jsx): nothing of the site is on screen
 * then, so the screen brings the ground, the colours and the type with it.
 */
export default function ErrorScreen({ alone = false }) {
  const heading = useRef(null)

  // The page changed without the visitor asking, so a screen reader is taken to the news.
  useEffect(() => { heading.current?.focus() }, [])

  const screen = (
    <section className="build-fault" aria-labelledby="fault-heading">
      <h1 id="fault-heading" ref={heading} className="build-display" tabIndex={-1}>This page did not load.</h1>
      <p className="build-copy">
        The site may have been updated while it was open, or the connection dropped. Loading it again usually fixes that.
      </p>
      <div className="build-inline-links">
        <button className="build-pill" type="button" onClick={() => window.location.reload()}>Reload</button>
        <Link className="build-pill" to="/">Back to home</Link>
      </div>
    </section>
  )

  if (!alone) return screen
  return (
    <div className="build-app">
      <main className="build-page">{screen}</main>
    </div>
  )
}
