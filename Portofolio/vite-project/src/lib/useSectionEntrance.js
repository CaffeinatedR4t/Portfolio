import { useLayoutEffect } from 'react'
import { getSectionEntrance, getCertificationCardProgress, retainCertificationEntrance } from './sectionEntrance.js'

export function useSectionEntrance(sectionRef, kind, onFirstCard) {
  useLayoutEffect(() => {
    const section = sectionRef.current
    const content = section.querySelector('[data-entry-content]')
    const cards = [...section.querySelectorAll('[data-entry-card]')]
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let frame = 0
    let disposed = false
    let firstCardStarted = false
    let boundLenis = null
    let retained = { title: 0, content: 0, details: 0 }
    let renderedContent = 0
    let lastTime = performance.now()
    if (kind === 'certifications') onFirstCard?.(false)
    const paint = (time = performance.now()) => {
      frame = 0
      if (disposed) return
      if (window.lenis && boundLenis !== window.lenis) {
        boundLenis?.off?.('scroll', schedule)
        boundLenis = window.lenis
        boundLenis.on('scroll', schedule)
      }
      let values = getSectionEntrance(kind, -section.getBoundingClientRect().top, innerHeight, preference.matches, innerWidth <= 768)
      if (kind === 'certifications') {
        retained = retainCertificationEntrance(retained, values)
        const delta = Math.max(0, Math.min(64, time - lastTime))
        renderedContent = preference.matches ? 1 : renderedContent
          + (retained.content - renderedContent) * (1 - Math.exp(-delta / 160))
        if (Math.abs(retained.content - renderedContent) < 0.001) renderedContent = retained.content
        values = { ...retained, content: renderedContent }
      }
      lastTime = time
      section.dataset.entryProgress = values.content.toFixed(3)
      section.dataset.titleProgress = values.title.toFixed(3)
      section.dataset.detailsProgress = values.details.toFixed(3)
      section.style.setProperty('--section-title-visibility', values.title > 0 ? 'visible' : 'hidden')
      if (kind === 'certifications') {
        cards.forEach((card, index) => {
          const progress = getCertificationCardProgress(values.content, index, cards.length)
          card.style.transform = `translateY(${(1 - progress) * 100}%)`
          card.dataset.cardProgress = progress.toFixed(3)
        })
        section.style.setProperty('--certification-controls-visibility', values.content === 1 ? 'visible' : 'hidden')
        content.style.pointerEvents = values.content < 1 ? 'none' : ''
      } else content.style.opacity = String(values.content)
      content.inert = kind === 'certifications' ? values.content < 1 : values.content === 0
      if (values.details > 0 && !firstCardStarted && (kind !== 'certifications' || values.content === 1)) {
        firstCardStarted = true
        onFirstCard?.(true)
      }
      section.dispatchEvent(new Event('section-entry'))
      if (kind === 'certifications' && renderedContent < retained.content) schedule()
    }
    const schedule = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(paint)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(section)
    observer.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    preference.addEventListener('change', schedule)
    document.fonts.ready.then(schedule)
    paint()
    schedule()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      preference.removeEventListener('change', schedule)
      boundLenis?.off?.('scroll', schedule)
    }
  }, [sectionRef, kind, onFirstCard])
}
