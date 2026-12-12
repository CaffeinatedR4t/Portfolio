export function getProjectTitleWords(title) {
  return title.trim().split(/\s+/).filter(Boolean)
}

export function getProjectTitleLayout(title, availableWidth = Infinity, measure = text => text.length) {
  const words = getProjectTitleWords(title)
  const text = words.join(' ')
  const fullWidth = measure(text)
  if (words.length < 2 || fullWidth <= availableWidth) {
    return { lines: [text], scale: Math.min(1, availableWidth / Math.max(1, fullWidth)) }
  }
  let best = null
  let bestWidth = Infinity
  let bestImbalance = Infinity
  for (let index = 1; index < words.length; index++) {
    if (words[index] === '-' || words[index - 1] === '-') continue
    const lines = [words.slice(0, index).join(' '), words.slice(index).join(' ')]
    const widths = lines.map(measure)
    const width = Math.max(...widths)
    const imbalance = Math.abs(widths[0] - widths[1])
    if (width < bestWidth || (width === bestWidth && imbalance < bestImbalance)) {
      best = lines; bestWidth = width; bestImbalance = imbalance
    }
  }
  return best ? { lines: best, scale: Math.min(1, availableWidth / Math.max(1, bestWidth)) }
    : { lines: [text], scale: Math.min(1, availableWidth / Math.max(1, fullWidth)) }
}
