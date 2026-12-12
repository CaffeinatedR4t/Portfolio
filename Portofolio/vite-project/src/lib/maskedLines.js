import { groupMeasuredLines, getMaskedLineProgress } from './textReveals.js'

export function mountMaskedLines(element, text) {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const section = element.closest('[data-section-entry]')
  let lines = []
  let width = -1
  let active = true
  let disposed = false
  let frame = 0

  const paint = () => {
    frame = 0
    if (disposed) return
    const box = element.getBoundingClientRect()
    const viewportProgress = Math.max(0, Math.min(1,
      (innerHeight * 0.85 - box.top) / (innerHeight * 0.4 + box.height * 0.25)))
    const progress = preference.matches ? 1 : Math.min(viewportProgress,
      section ? Number(section.dataset.entryProgress ?? 0) : 1)
    lines.forEach((line, index) => {
      const value = getMaskedLineProgress(progress, index, lines.length)
      line.style.transform = `translateY(${(1 - value) * 100}%)`
      line.style.opacity = String(0.3 + value * 0.7)
    })
    element.dataset.revealProgress = progress.toFixed(3)
  }
  const schedule = () => {
    if (!disposed && active && !frame) frame = requestAnimationFrame(paint)
  }
  const split = () => {
    if (disposed) return
    // Measure word boxes, not character Ranges. WebKit can report a newline's
    // box on the adjacent line, isolating the first letter of the next word.
    const measuring = document.createDocumentFragment()
    const words = []
    for (const match of text.matchAll(/\n|[^\S\n]+|\S+/g)) {
      if (match[0] === '\n') measuring.append(document.createElement('br'))
      else if (/^\s+$/.test(match[0])) measuring.append(document.createTextNode(match[0]))
      else {
        const word = document.createElement('span')
        word.style.display = 'inline-block'
        word.textContent = match[0]
        measuring.append(word)
        words.push({ element: word, start: match.index, end: match.index + match[0].length })
      }
    }
    element.replaceChildren(measuring)
    const measurements = []
    for (const word of words) {
      measurements.push({ start: word.start, end: word.end, top: word.element.getBoundingClientRect().top })
    }
    const content = groupMeasuredLines(text, measurements)
    const fragment = document.createDocumentFragment()
    lines = content.map(text => {
      const mask = document.createElement('span')
      mask.className = 'block overflow-hidden'
      mask.dataset.lineMask = ''
      const line = document.createElement('span')
      line.className = 'block motion-reduce:transform-none motion-reduce:opacity-100'
      line.textContent = text
      mask.append(line)
      fragment.append(mask)
      return line
    })
    element.replaceChildren(fragment)
    element.dataset.lineCount = String(lines.length)
    paint()
  }
  const observer = new ResizeObserver(entries => {
    const nextWidth = entries[0].contentRect.width
    if (Math.abs(nextWidth - width) < 0.5) return
    width = nextWidth
    split()
  })
  const visibility = new IntersectionObserver(([entry]) => {
    active = entry.isIntersecting
    if (active) schedule()
  }, { rootMargin: '100px' })
  observer.observe(element)
  visibility.observe(element)
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
  preference.addEventListener('change', paint)
  section?.addEventListener('section-entry', schedule)
  document.fonts.ready.then(() => { if (!disposed) split() })
  split()

  return () => {
    disposed = true
    cancelAnimationFrame(frame)
    observer.disconnect()
    visibility.disconnect()
    window.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    preference.removeEventListener('change', paint)
    section?.removeEventListener('section-entry', schedule)
  }
}
