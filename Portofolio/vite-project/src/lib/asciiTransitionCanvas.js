import { getLogoAppearance, getLogoColorRuns, getSpinnerAngle, morphAsciiFrames, renderAsciiBrackets } from './asciiBracketSpinner.js'
import { renderAsciiHeart } from './asciiHeart.js'

export const TRANSITION_GRID = { columns: 90, rows: 36, cellWidth: 6, cellHeight: 10 }

// Rasterize normal-sized glyphs onto fixed cells. Only the surrounding box is
// animated; Safari never has to reflow or enlarge a tiny transformed text run.
export function mountAsciiTransitionCanvas(canvas) {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  const { columns, rows, cellWidth, cellHeight } = TRANSITION_GRID
  const width = columns * cellWidth
  const height = rows * cellHeight
  canvas.width = width * 2
  canvas.height = height * 2
  context.setTransform(2, 0, 0, 2, 0, 0)
  context.font = '700 10px "JetBrains Mono", monospace'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  let alive = true
  let frame = 0
  let lastTick = -1
  const draw = () => {
    if (!alive) return
    const now = performance.now()
    const tick = Math.floor(now / (1000 / 30))
    if (!document.hidden && tick !== lastTick) {
      lastTick = tick
      const appearance = getLogoAppearance(now, preference.matches)
      const angle = preference.matches ? 0 : getSpinnerAngle(now)
      let text
      if (appearance.shape === 'morph') {
        text = morphAsciiFrames(renderAsciiBrackets(angle, 0.2),
          renderAsciiHeart(angle, 0.2 + 0.8 * appearance.progress), appearance.progress)
      } else text = appearance.shape === 'heart' ? renderAsciiHeart(angle)
        : renderAsciiBrackets(angle, appearance.shape === 'contract' ? 1 - 0.8 * appearance.progress : 1)
      canvas.dataset.shape = appearance.shape
      context.clearRect(0, 0, width, height)
      const progress = appearance.shape === 'heart' ? 1 : appearance.shape === 'morph' ? appearance.progress ** 2 : 0
      let column = 0
      let row = 0
      for (const run of getLogoColorRuns(text, progress)) {
        context.fillStyle = run.purple ? '#b266ff' : '#ffffff'
        for (const glyph of run.text) {
          if (glyph === '\n') { column = 0; row++; continue }
          if (glyph !== ' ') context.fillText(glyph, (column + 0.5) * cellWidth, (row + 0.5) * cellHeight)
          column++
        }
      }
    }
    frame = requestAnimationFrame(draw)
  }
  document.fonts.load('700 10px "JetBrains Mono"').then(() => { if (alive) lastTick = -1 }).catch(() => {})
  draw()
  return () => { alive = false; cancelAnimationFrame(frame) }
}
