import { useEffect, useRef } from 'react'
import { homepageProjects } from '../data/projects.js'

// Hit-test the visible link, including when scrolling moves a card under a still pointer.
export function useWorkHover(stackRef, labelRef) {
  const refreshRef = useRef(() => {})
  useEffect(() => {
    const label = labelRef.current
    const finePointer = matchMedia('(hover: hover) and (pointer: fine)')
    let pointer = null
    let focused = null
    let frame = 0
    const refresh = () => {
      frame = 0
      let link = focused
      let point
      if (link) {
        const rect = link.getBoundingClientRect()
        if (rect.bottom <= 0 || rect.top >= innerHeight) link = null
        point = { x: rect.left + rect.width / 2, y: Math.max(24, rect.top + 32) }
      } else if (finePointer.matches && pointer) {
        link = document.elementFromPoint(pointer.x, pointer.y)?.closest('[data-work-index]')
        point = pointer
      }
      if (!link || !stackRef.current?.contains(link)) {
        label.style.opacity = '0'
        delete label.dataset.project
        return
      }
      const project = homepageProjects[Number(link.dataset.workIndex)]
      label.textContent = project.title.toUpperCase() + ' / GO TO PROJECT'
      label.dataset.project = project.slug
      const x = Math.max(12, Math.min(innerWidth - label.offsetWidth - 12, point.x - label.offsetWidth / 2))
      const y = Math.max(12, Math.min(innerHeight - label.offsetHeight - 12, point.y - label.offsetHeight / 2 - 10))
      label.style.transform = `translate3d(${x}px, ${y}px, 0)`
      label.style.opacity = '1'
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(refresh) }
    refreshRef.current = schedule
    const move = event => {
      if (event.pointerType === 'touch') return
      pointer = { x: event.clientX, y: event.clientY }
      focused = null
      schedule()
    }
    const leave = event => { if (!event.relatedTarget) { pointer = null; schedule() } }
    const focus = event => {
      const link = event.target.closest('[data-work-index]')
      focused = link?.matches(':focus-visible') ? link : null
      schedule()
    }
    const blur = () => { focused = null; schedule() }
    document.addEventListener('pointermove', move, { passive: true })
    document.addEventListener('pointerout', leave)
    document.addEventListener('focusin', focus)
    document.addEventListener('focusout', blur)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    finePointer.addEventListener('change', schedule)
    return () => {
      refreshRef.current = () => {}
      cancelAnimationFrame(frame)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerout', leave)
      document.removeEventListener('focusin', focus)
      document.removeEventListener('focusout', blur)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      finePointer.removeEventListener('change', schedule)
    }
  }, [stackRef, labelRef])
  return refreshRef
}
