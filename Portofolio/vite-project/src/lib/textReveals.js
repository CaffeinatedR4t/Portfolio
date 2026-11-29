const clamp = value => Math.max(0, Math.min(1, value))

export function groupMeasuredLines(text, measurements) {
  const lines = []
  for (const word of measurements) {
    const previous = lines.at(-1)
    if (!previous || Math.abs(word.top - previous.top) > 1) {
      lines.push({ top: word.top, start: word.start, end: word.end })
    } else previous.end = word.end
  }
  return lines.map(line => text.slice(line.start, line.end).trim()).filter(Boolean)
}

export function getMaskedLineProgress(progress, index, count) {
  const start = count <= 1 ? 0 : index / (count - 1) * 0.4
  const value = clamp((progress - start) / 0.6)
  return 1 - (1 - value) ** 3
}

const DITHER_GLYPHS = '▖▗▘▙▚▛▜▝▞▟'
export function getDitherFrame(text, elapsed, duration = 1200) {
  const characters = [...text]
  return characters.map((character, index) => {
    const settled = character === ' ' || elapsed >= duration * (0.35 + 0.65 * (index + 1) / characters.length)
    return {
      glyph: settled ? character : DITHER_GLYPHS[(Math.floor(elapsed / 45) + index * 7) % DITHER_GLYPHS.length],
      settled,
    }
  })
}
