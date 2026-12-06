import { render, screen, within } from '@testing-library/react'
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

  it('opens with its heading and one line about the page, and no count of the photographs', () => {
    const { container } = renderAdventures()
    const head = container.querySelector('.build-adventures-head')
    expect([...head.children].map((child) => child.tagName)).toEqual(['H1', 'P'])
    expect(head).not.toHaveTextContent(/photographs|photo journal/i)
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
    lands.forEach((land) => {
      expect(land.tagName).toBe('CANVAS')
      expect(land).toHaveAttribute('aria-hidden', 'true')
    })
    // only the photographs are images to a screen reader
    expect(screen.getAllByRole('img')).toHaveLength(scenes.length)
  })

  it('keeps every photo where the land cannot be drawn', () => {
    // nothing here can draw on a canvas, as in a browser that will not: the canvases stay empty
    const { container, unmount } = renderAdventures()
    container.querySelectorAll('.build-scene-land').forEach((land) => expect(land.width).toBe(0))
    expect(screen.getAllByRole('img')).toHaveLength(scenes.length)
    for (const scene of [scenes[0], scenes.at(-1)]) expect(screen.getByRole('img', { name: scene.alt })).toBeVisible()
    expect(() => unmount()).not.toThrow()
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

  it('say so in the caption where Anton is with his cousin', () => {
    const together = scenes.filter((scene) => /cousin/i.test(scene.alt))
    expect(together.length).toBeGreaterThan(0)
    together.forEach((scene) => expect(scene.title).toMatch(/cousin/i))
  })

  const layouts = [['exterior', 380], ['exteriorSmall', 150]] // each layout, and its narrowest screen in cells

  it('place each photo and its exterior by whole cells of one grid', () => {
    for (const scene of scenes) {
      for (const art of [scene.exterior, scene.exteriorSmall]) {
        const { cells } = art
        // across from the page's centre line, down from the top of the first photo
        for (const cell of [art.x, art.y, art.width, art.height, cells.x, cells.y, cells.width, cells.height]) {
          expect(Number.isInteger(cell)).toBe(true)
        }
        // the exterior holds its photo
        expect(art.x).toBeLessThanOrEqual(cells.x)
        expect(art.y).toBeLessThanOrEqual(cells.y)
        expect(art.x + art.width).toBeGreaterThanOrEqual(cells.x + cells.width)
        expect(art.y + art.height).toBeGreaterThanOrEqual(cells.y + cells.height)
        // the photo's corners are rounded, and it breaks up into dots a little way in from its edge
        expect(art.edge.corner * 2).toBeLessThan(Math.min(cells.width, cells.height))
        expect(art.edge.band).toBeGreaterThan(0)
        expect(typeof art.flip).toBe('boolean')
      }
    }
    expect(scenes[0].exterior.cells.y).toBe(0)
    expect(scenes[0].exteriorSmall.cells.y).toBe(0)
  })

  it('keep every photo on the narrowest screen, clear of the others', () => {
    for (const [layout, screen] of layouts) {
      const boxes = scenes.map((scene) => scene[layout].cells)
      boxes.forEach((box, index) => {
        expect(box.x).toBeGreaterThanOrEqual(-screen / 2)
        expect(box.x + box.width).toBeLessThanOrEqual(screen / 2)
        for (const other of boxes.slice(index + 1)) {
          const apart = other.x >= box.x + box.width || other.x + other.width <= box.x
            || other.y >= box.y + box.height || other.y + other.height <= box.y
          expect(apart).toBe(true)
        }
      })
    }
  })

  it('read in order: a later photo is below an earlier one, or to its right in the same row', () => {
    for (const [layout] of layouts) {
      scenes.slice(1).forEach((scene, index) => {
        const before = scenes[index][layout].cells
        const { cells } = scene[layout]
        expect(cells.y >= before.y + before.height || cells.x >= before.x + before.width).toBe(true)
      })
    }
  })

  it('seat a portrait beside the landscape next to it on wide screens, and one photo to a row on phones', () => {
    const shared = scenes.filter((scene) => scene.exterior.beside)
    expect(shared.length).toBeGreaterThan(0)
    for (const scene of shared) {
      const { cells, beside, flip } = scene.exterior
      const index = scenes.indexOf(scene)
      const mate = scenes[index + (beside.second ? -1 : 1)]
      // each names the other's photo, and they agree on who is first, on the row and on its turn
      expect(mate.exterior.cells).toEqual({ x: beside.x, y: beside.y, width: beside.width, height: beside.height })
      expect(mate.exterior.beside).toMatchObject({ ...cells, second: !beside.second, seed: beside.seed })
      expect(mate.exterior.flip).toBe(flip)
      // side by side: overlapping down, and far enough apart across for each to keep the ground
      // beside it, with a seam of bare ground between the two fields
      const apart = beside.second ? cells.x - beside.x - beside.width : beside.x - cells.x - cells.width
      expect(apart).toBeGreaterThanOrEqual(40)
      expect(cells.y < beside.y + beside.height && beside.y < cells.y + cells.height).toBe(true)
      // one of the two is the portrait
      expect(Math.min(cells.width / cells.height, beside.width / beside.height)).toBeLessThan(1)
    }
    scenes.forEach((scene) => expect(scene.exteriorSmall.beside).toBeUndefined())
  })

  it('take turns, row by row, at which end their dots are counted from', () => {
    for (const [layout] of layouts) {
      const rows = scenes.filter((scene) => !scene[layout].beside?.second)
      rows.slice(1).forEach((scene, index) => expect(scene[layout].flip).toBe(!rows[index][layout].flip))
    }
  })
})
