// The form as loose dots.
//
// When a message is sent, the form on the page is swapped for a picture of itself made of
// dots, which can then come apart. The picture is drawn from the real elements: every part
// of the form marked `data-dots` is measured and redrawn here in the same place.
import { bayer, CELL, rgb } from './stage.js'
import { theme } from '../portfolio/theme.js'

// The text of a field, broken into lines as the field shows it.
function linesOf(context, text, width) {
  const lines = []
  for (const paragraph of text.split('\n')) {
    let line = ''
    for (const word of paragraph.split(' ')) {
      const next = line ? `${line} ${word}` : word
      if (line && context.measureText(next).width > width) { lines.push(line); line = word } else line = next
    }
    lines.push(line)
  }
  return lines
}

/**
 * Returns `{ count, x, y, color }`: one dot for each lit point of the form `panel`, with
 * positions in dots across the window and one [r, g, b] per dot.
 */
export function replicaOf(panel) {
  const bounds = panel.getBoundingClientRect()
  const cols = Math.ceil(bounds.width / CELL) + 2, rows = Math.ceil(bounds.height / CELL) + 2
  const left = Math.floor(bounds.left / CELL), top = Math.floor(bounds.top / CELL)
  const canvas = document.createElement('canvas')
  canvas.width = cols
  canvas.height = rows
  const context = canvas.getContext('2d', { willReadFrequently: true })
  // Drawn in page pixels, at a third of the size: one canvas pixel per dot.
  context.scale(1 / CELL, 1 / CELL)
  context.translate(-left * CELL, -top * CELL)

  const outline = (rect, color, radius = 0) => {
    context.strokeStyle = color
    context.lineWidth = 3
    context.beginPath()
    context.roundRect(rect.left + 1.5, rect.top + 1.5, rect.width - 3, rect.height - 3, radius)
    context.stroke()
  }
  outline(bounds, 'rgba(241, 240, 236, 0.75)')

  for (const element of panel.querySelectorAll('[data-dots]')) {
    const rect = element.getBoundingClientRect()
    if (!rect.width || !rect.height) continue
    const style = getComputedStyle(element)
    const kind = element.dataset.dots
    if (kind === 'field') {
      // A ruled field: its line, and whatever has been typed above it.
      context.fillStyle = 'rgba(241, 240, 236, 0.8)'
      context.fillRect(rect.left, rect.bottom - 3, rect.width, 3)
    }
    if (kind === 'button') outline(rect, 'rgba(241, 240, 236, 0.8)', rect.height / 2)
    const text = kind === 'field' ? element.value : element.textContent
    if (!text) continue
    const size = parseFloat(style.fontSize)
    context.font = `${style.fontStyle} ${style.fontWeight} ${size}px ${style.fontFamily}`
    context.fillStyle = style.color
    context.textBaseline = 'middle'
    const padLeft = parseFloat(style.paddingLeft) || 0, padTop = parseFloat(style.paddingTop) || 0
    const lineHeight = parseFloat(style.lineHeight) || size * 1.4
    if (kind === 'button') {
      context.textAlign = 'center'
      context.fillText(text, rect.left + rect.width / 2, rect.top + rect.height / 2)
      continue
    }
    context.textAlign = 'left'
    const lines = element.tagName === 'TEXTAREA' ? linesOf(context, text, rect.width - padLeft * 2) : [text]
    lines.forEach((line, index) => {
      const y = rect.top + padTop + lineHeight * (index + 0.5) - (element.scrollTop || 0)
      if (y > rect.top && y < rect.bottom) context.fillText(line, rect.left + padLeft, y, kind === 'field' ? rect.width : undefined)
    })
  }

  const pixels = context.getImageData(0, 0, cols, rows).data
  const x = [], y = [], color = []
  const surface = rgb(theme.quiet)
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < cols; column++) {
      const at = (row * cols + column) * 4, sx = left + column, sy = top + row
      const threshold = bayer(sx, sy)
      // Thin lines and small type are faint at this size, so they are given more weight.
      if (pixels[at + 3] / 255 * 2.4 > threshold) {
        x.push(sx); y.push(sy); color.push([pixels[at], pixels[at + 1], pixels[at + 2]])
      } else if (threshold < 0.07 && sx * CELL >= bounds.left && sx * CELL < bounds.right && sy * CELL >= bounds.top && sy * CELL < bounds.bottom) {
        // The surface of the form itself: a thin, even scatter.
        x.push(sx); y.push(sy); color.push(surface)
      }
    }
  }
  return { count: x.length, x, y, color }
}
