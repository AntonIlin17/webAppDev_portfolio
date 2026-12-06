import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import PortfolioAdventures from '../pages/PortfolioAdventures'
import scenes from '../pages/adventureData.js'

function renderAdventures() {
  return render(<MemoryRouter><PortfolioAdventures /></MemoryRouter>)
}

describe('Adventures page', () => {
  it('has one heading, Adventures', () => {
    renderAdventures()
    const headings = screen.getAllByRole('heading')
    expect(headings).toHaveLength(1)
    expect(headings[0]).toHaveTextContent('Adventures')
    expect(headings[0].tagName).toBe('H1')
  })

  it('shows every scene once, in order, as a described photograph with its title', () => {
    renderAdventures()
    const stops = within(screen.getByRole('list')).getAllByRole('listitem')
    expect(stops).toHaveLength(scenes.length)
    stops.forEach((stop, index) => {
      const scene = scenes[index]
      const photo = within(stop).getByRole('img')
      expect(photo).toHaveAccessibleName(scene.alt)
      expect(photo).toHaveAttribute('src', scene.photo.src)
      expect(photo).toHaveAttribute('width', String(scene.photo.width))
      expect(photo).toHaveAttribute('height', String(scene.photo.height))
      expect(within(stop).getByText(scene.title)).toBeInTheDocument()
    })
  })

  it('loads the opening photo at once and the rest as they come near', () => {
    renderAdventures()
    const [opening, ...rest] = screen.getAllByRole('img')
    expect(opening).toHaveAttribute('loading', 'eager')
    expect(opening).toHaveAttribute('fetchpriority', 'high')
    rest.forEach((photo) => expect(photo).toHaveAttribute('loading', 'lazy'))
    expect(document.querySelector('link[rel="preload"][as="image"]')).toHaveAttribute('href', scenes[0].photo.src)
  })

  it('treats the land around each photo as decoration', () => {
    const { container } = renderAdventures()
    const lands = container.querySelectorAll('.build-scene-land')
    expect(lands).toHaveLength(scenes.length)
    lands.forEach((land, index) => {
      expect(land).toHaveAttribute('aria-hidden', 'true')
      const art = land.querySelector('img')
      expect(art).toHaveAttribute('alt', '')
      expect(art).toHaveAttribute('src', scenes[index].exterior.src)
      expect(land.querySelector('source')).toHaveAttribute('srcset', scenes[index].exteriorSmall.src)
    })
    // only the photographs are images to a screen reader
    expect(screen.getAllByRole('img')).toHaveLength(scenes.length)
  })

  it('keeps the photo when its land cannot be loaded', () => {
    const { container } = renderAdventures()
    const land = container.querySelector('.build-scene-land')
    fireEvent.error(land.querySelector('img'))
    expect(land).not.toBeVisible()
    expect(screen.getByRole('img', { name: scenes[0].alt })).toBeVisible()
  })

  it('ends with a way back up and a way on', () => {
    renderAdventures()
    expect(screen.getByRole('link', { name: 'Back to the top' })).toHaveAttribute('href', '#main-content')
    expect(screen.getByRole('link', { name: 'About Anton' })).toHaveAttribute('href', '/about')
  })
})

describe('Adventure scenes', () => {
  it('are numbered in scroll order, each once, with its own folder of assets', () => {
    const numbers = scenes.map((scene) => scene.number)
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b))
    expect(new Set(numbers).size).toBe(scenes.length)
    for (const scene of scenes) {
      const folder = `/adventures/${scene.id}`
      expect(scene.id.startsWith(`${String(scene.number).padStart(2, '0')}-`)).toBe(true)
      expect(scene.photo.src).toBe(`${folder}/photo.webp`)
      expect(scene.exterior.src).toBe(`${folder}/dither.webp`)
      expect(scene.alt.length).toBeGreaterThan(10)
      expect(scene.original.width).toBeGreaterThan(0)
      expect(scene.original.height).toBeGreaterThan(0)
    }
    const files = scenes.flatMap((scene) => [scene.photo.src, scene.photo.small, scene.exterior.src, scene.exteriorSmall.src])
    expect(new Set(files).size).toBe(files.length)
  })

  it('place each photo on its exterior by whole cells of one grid', () => {
    for (const scene of scenes) {
      for (const art of [scene.exterior, scene.exteriorSmall]) {
        const { rect, cells } = art
        // the rectangle is the photo's place on the exterior, as fractions of the exterior
        expect(rect.x * art.width).toBeCloseTo(Math.round(rect.x * art.width), 6)
        expect(rect.y * art.height).toBeCloseTo(Math.round(rect.y * art.height), 6)
        expect(rect.width * art.width).toBeCloseTo(cells.width, 6)
        expect(rect.height * art.height).toBeCloseTo(cells.height, 6)
        // centred across, and inside the exterior from top to bottom
        expect(rect.x * 2 + rect.width).toBeCloseTo(1, 6)
        expect(rect.y).toBeGreaterThanOrEqual(0)
        expect(rect.y + rect.height).toBeLessThanOrEqual(1 + 1e-9)
        // photo and gap together are a whole number of dither periods, so every scene shares one phase
        expect((cells.height + cells.gap) % 8).toBe(0)
        expect(cells.width % 2).toBe(0)
      }
    }
  })
})
