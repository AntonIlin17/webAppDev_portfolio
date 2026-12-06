import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import scenes from './adventureData.js'
import { drawLands } from './adventureDots.js'
import './adventures.css'

// A scene's place on the page, as numbers the stylesheet multiplies by its cell size: across
// from the page's centre line and down from the top of the first photo. The wide layout and the
// narrow one each have their own grid (see adventures.css).
function onTheGrid(scene) {
  const grid = {}
  for (const [name, art] of [['', scene.exterior], ['small-', scene.exteriorSmall]]) {
    grid[`--${name}photo-x`] = art.cells.x
    grid[`--${name}photo-y`] = art.cells.y
    grid[`--${name}photo-w`] = art.cells.width
    grid[`--${name}photo-h`] = art.cells.height
    grid[`--${name}corner`] = art.edge.corner
  }
  return grid
}

// How far down the last photo ends, on each grid: the trail's height.
const reach = (key) => Math.max(0, ...scenes.map((scene) => scene[key].cells.y + scene[key].cells.height))
const trailSize = { '--trail': reach('exterior'), '--small-trail': reach('exteriorSmall') }

// One stop: the photograph, and over it a canvas for the land carried on past its edges as square
// dots (adventureDots.js draws it). The dots are decoration. If they are slow or cannot be drawn,
// the canvas stays clear and the photo and the page are unaffected.
function Scene({ scene, first }) {
  const { photo, exterior, exteriorSmall } = scene
  const narrow = Math.round((exteriorSmall.cells.width / 150) * 100)
  return (
    <li className="build-scene" style={onTheGrid(scene)}>
      <figure>
        <img
          src={photo.src}
          srcSet={`${photo.small} ${photo.smallWidth}w, ${photo.src} ${photo.width}w`}
          sizes={`(max-width: 760px) ${narrow}vw, ${exterior.cells.width * 4}px`}
          width={photo.width}
          height={photo.height}
          alt={scene.alt}
          loading={first ? 'eager' : 'lazy'}
          fetchPriority={first ? 'high' : 'auto'}
          decoding="async"
        />
        <figcaption className="build-small">{scene.title}</figcaption>
      </figure>
      <canvas className="build-scene-land" aria-hidden="true" width="0" height="0" />
    </li>
  )
}

// The adventures page: the photographs in the order of the trip, each a window onto land that
// carries on around it and into the next. A portrait may stand beside the landscape before or
// after it, or at one side of the page: the scene tool decides, and the page reads the places.
export default function PortfolioAdventures() {
  const opening = scenes[0]
  const trail = useRef(null)
  useEffect(() => drawLands(trail.current, scenes), [])
  return (
    <section className="build-adventures" aria-labelledby="adventures-title">
      {opening && (
        <link
          rel="preload"
          as="image"
          href={opening.photo.src}
          imageSrcSet={`${opening.photo.small} ${opening.photo.smallWidth}w, ${opening.photo.src} ${opening.photo.width}w`}
          imageSizes={`(max-width: 760px) 83vw, ${opening.exterior.cells.width * 4}px`}
          fetchPriority="high"
        />
      )}
      <header className="build-adventures-head">
        <p className="build-small">Photo journal<span className="build-slash">/</span>{scenes.length} photographs</p>
        <h1 id="adventures-title" className="build-display">Adventures</h1>
        <p className="build-copy">
          Dunes, canyons, caverns and open road. Each photograph is a window, and the land carries on around it.
        </p>
      </header>
      <ol className="build-trail" ref={trail} style={trailSize}>
        {scenes.map((scene, index) => <Scene key={scene.id} scene={scene} first={index === 0} />)}
      </ol>
      <div className="build-adventures-end build-inline-links">
        <a href="#main-content">Back to the top</a>
        <Link to="/about">About Anton</Link>
      </div>
    </section>
  )
}
