import { getDitherFrame } from './textReveals.js'

export function mountDitherTitle(element, text, trigger = 'view') {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const cells = [...element.querySelectorAll('[data-dither-cell]')]
  let frame = 0
  let started = false
  let complete = false
  let start = null
  const section = trigger === 'section' ? element.closest('[data-section-entry]') : null
  const paint = elapsed => {
    const values = getDitherFrame(text, elapsed)
    values.forEach((value, index) => {
      const [final, noise] = cells[index].children
      final.style.opacity = value.settled ? '1' : '0'
      noise.textContent = value.settled ? '' : value.glyph
      noise.style.opacity = value.settled ? '0' : '1'
    })
  }
  const finish = () => {
    cancelAnimationFrame(frame)
    paint(1200)
    complete = true
    element.dataset.ditherState = 'complete'
  }
  const tick = time => {
    start ??= time
    const elapsed = time - start
    if (elapsed >= 1200) { finish(); return }
    paint(elapsed)
    frame = requestAnimationFrame(tick)
  }
  const begin = () => {
    if (started || complete) return
    started = true
    element.dataset.ditherState = 'revealing'
    frame = requestAnimationFrame(tick)
    observer.disconnect()
  }
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) begin()
  }, { rootMargin: '0px 0px -15% 0px', threshold: 0.25 })
  const onSection = () => { if (Number(section?.dataset.titleProgress) > 0) begin() }
  const onPreference = () => { if (preference.matches) finish() }
  if (preference.matches) finish()
  else {
    paint(0)
    element.dataset.ditherState = 'waiting'
    if (section) {
      section.addEventListener('section-entry', onSection)
      onSection()
    } else observer.observe(element)
  }
  preference.addEventListener('change', onPreference)
  return () => {
    observer.disconnect()
    cancelAnimationFrame(frame)
    preference.removeEventListener('change', onPreference)
    section?.removeEventListener('section-entry', onSection)
  }
}
