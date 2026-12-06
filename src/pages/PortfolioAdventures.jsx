import { Link } from 'react-router-dom'
import scenes from './adventureData.js'
import './adventures.css'

// A scene's place on the dither grid, as numbers the stylesheet multiplies by its cell size.
// The wide layout and the narrow one each have their own grid (see adventures.css).
function onTheGrid(scene) {
  const grid = {}
  for (const [name, art] of [['', scene.exterior], ['small-', scene.exteriorSmall]]) {
    grid[`--${name}photo-w`] = art.cells.width
    grid[`--${name}photo-h`] = art.cells.height
    grid[`--${name}gap`] = art.cells.gap
    grid[`--${name}land-w`] = art.width
    grid[`--${name}land-h`] = art.height
    grid[`--${name}land-x`] = Math.round(art.rect.x * art.width)
    grid[`--${name}land-y`] = Math.round(art.rect.y * art.height)
  }
  return grid
}

// One stop: the photograph, and behind it the land carried on past its edges as square dots.
// The dots are decoration. If they are slow or missing, the photo and the page are unaffected.
function Scene({ scene, first }) {
  const { photo, exterior, exteriorSmall } = scene
  const narrow = Math.round((exteriorSmall.cells.width / 150) * 100)
  return (
    <li className="build-scene" style={onTheGrid(scene)}>
      <picture className="build-scene-land" aria-hidden="true">
        <source media="(max-width: 760px)" srcSet={exteriorSmall.src} width={exteriorSmall.width} height={exteriorSmall.height} />
        <img
          src={exterior.src}
          width={exterior.width}
          height={exterior.height}
          alt=""
          loading={first ? 'eager' : 'lazy'}
          decoding="async"
          draggable="false"
          onError={(event) => { event.currentTarget.parentElement.hidden = true }}
        />
      </picture>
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
    </li>
  )
}

// The adventures page: one photograph per stop, in the order of the trip, each a window onto
// land that carries on around it and into the next.
export default function PortfolioAdventures() {
  const opening = scenes[0]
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
      <ol className="build-trail">
        {scenes.map((scene, index) => <Scene key={scene.id} scene={scene} first={index === 0} />)}
      </ol>
      <div className="build-adventures-end build-inline-links">
        <a href="#main-content">Back to the top</a>
        <Link to="/about">About Anton</Link>
      </div>
    </section>
  )
}
