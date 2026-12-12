import { profileBracketAscii } from '../data/profileAscii.js'

const rows = profileBracketAscii.split('\n')
const columns = Math.max(...rows.map(row => row.length))
const cellWidth = 6
const cellHeight = 15.5
const size = Math.max(columns * cellWidth, rows.length * cellHeight)

export const profileGlyphs = rows.flatMap((row, y) => [...row].flatMap((glyph, x) => glyph === ' ' ? [] : [{
  glyph, x: (x + 0.5 - columns / 2) * cellWidth,
  y: (y + 0.5 - rows.length / 2) * cellHeight,
  side: x < columns / 2 ? -1 : 1,
}]))

export function projectProfileGlyph(point, rotation = 0, tilt = 0, opening = 0, depth = 0) {
  const ry = rotation * Math.PI / 180
  const rx = tilt * Math.PI / 180
  const x = point.x + point.side * opening * size * 0.16
  const z = -depth * 1.2
  const rotatedX = x * Math.cos(ry) + z * Math.sin(ry)
  const rotatedZ = -x * Math.sin(ry) + z * Math.cos(ry)
  const y = point.y * Math.cos(rx) - rotatedZ * Math.sin(rx)
  const finalZ = point.y * Math.sin(rx) + rotatedZ * Math.cos(rx)
  const perspective = 1000 / (1000 - finalZ)
  return {
    x: rotatedX * perspective, y: y * perspective, z: finalZ,
    scaleX: Math.max(0.035, Math.abs(Math.cos(ry))) * perspective,
    scaleY: Math.max(0.035, Math.abs(Math.cos(rx))) * perspective,
  }
}

// Project the original ASCII artwork in JavaScript. Safari only composites a
// flat bitmap; its DOM never contains perspective or preserve-3d text layers.
export function createProfileCanvasRenderer(canvas) {
  const context = canvas.getContext('2d')
  if (!context) throw new Error('The profile canvas is unavailable')
  const extent = size * 1.4
  canvas.width = canvas.height = Math.ceil(extent * 2)
  let disposed = false
  let previous = ''
  let lastState = { rotation: 0, tilt: 0, opening: 0 }
  const draw = (state = lastState) => {
    if (disposed) return
    lastState = state
    const key = [state.rotation, state.tilt, state.opening].map(value => value.toFixed(3)).join(':')
    if (key === previous) return
    previous = key
    context.setTransform(2, 0, 0, 2, 0, 0)
    context.clearRect(0, 0, extent + 1, extent + 1)
    context.font = '400 10px "JetBrains Mono", monospace'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillStyle = '#ffffff'
    const glyphs = [0, 1, 2, 3].flatMap(depth => profileGlyphs.map(point => ({
      ...projectProfileGlyph(point, state.rotation, state.tilt, state.opening, depth),
      glyph: point.glyph, opacity: depth === 0 ? 1 : 0.18,
    }))).sort((a, b) => a.z - b.z)
    for (const point of glyphs) {
      context.save()
      context.globalAlpha = point.opacity
      context.translate(extent / 2 + point.x, extent / 2 + point.y)
      context.scale(point.scaleX, point.scaleY)
      context.fillText(point.glyph, 0, 0)
      context.restore()
    }
    canvas.dataset.rotation = state.rotation.toFixed(3)
    canvas.dataset.opening = state.opening.toFixed(3)
  }
  document.fonts.load('400 10px "JetBrains Mono"').then(() => {
    if (!disposed) { previous = ''; draw() }
  }).catch(() => {})
  draw()
  return { draw, dispose: () => { disposed = true } }
}
