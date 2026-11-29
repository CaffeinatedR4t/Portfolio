import { useEffect, useRef, useState } from 'react'
import CrtSurface from '../components/CrtSurface.jsx'
import { usePageTransition } from '../lib/pageTransitionContext.js'
import { measureCrtControl } from '../lib/crtControls.js'

export default function HomeCrtPage() {
  const frameRef = useRef(null)
  const [flatFrom, setFlatFrom] = useState(null)
  const [flatControls, setFlatControls] = useState([])
  const { goTo } = usePageTransition()
  const navigateRef = useRef(goTo)
  useEffect(() => { navigateRef.current = goTo }, [goTo])

  useEffect(() => {
    const iframe = frameRef.current
    let detach = () => {}
    const attach = () => {
      detach()
      const frameWindow = iframe.contentWindow
      const frameDocument = iframe.contentDocument
      frameDocument.documentElement.style.scrollbarWidth = 'none'
      let frame = 0
      const update = () => {
        frame = 0
        const footer = frameDocument.querySelector('.footer-sticky-wrapper')
        const start = Math.min(
          footer?.getBoundingClientRect().top ?? Infinity,
          frameWindow.innerHeight,
        )
        setFlatFrom(Math.round(Math.max(0, start)))
        const viewport = { left: 0, top: 0, right: frameWindow.innerWidth, bottom: frameWindow.innerHeight }
        const clipCache = new Map()
        const candidates = [...frameDocument.querySelectorAll('.download-cv-button, .tech-stack-toggle-btn, .copy-email-btn, .cert-view-btn, .cert-card-view, .all-works-link, .cert-arrow')]
        const controls = candidates
          .map(element => measureCrtControl(element, viewport, clipCache))
          .filter(Boolean)
        setFlatControls(previous => JSON.stringify(previous) === JSON.stringify(controls) ? previous : controls)
        // Entrance/layout springs can move controls without a scroll or resize.
        // Track their rectangles until they leave the viewport.
        if (candidates.some(element => {
          const rect = element.getBoundingClientRect()
          return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < frameWindow.innerHeight
        })) schedule()
      }
      const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
      const navigate = event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        const link = event.target.closest('a[href]')
        if (!link || link.target === '_blank' || link.hasAttribute('download')) return
        const url = new URL(link.href)
        if (url.origin !== location.origin || (url.pathname === '/' && !url.hash)) return
        if (url.pathname === '/' && url.hash) return
        event.preventDefault()
        event.stopImmediatePropagation()
        navigateRef.current(url.pathname + url.search + url.hash)
      }
      frameDocument.addEventListener('click', navigate, true)
      frameWindow.addEventListener('scroll', schedule, { passive: true })
      frameWindow.addEventListener('resize', schedule)
      const observer = new ResizeObserver(schedule)
      if (frameDocument.body) observer.observe(frameDocument.body)
      schedule()
      detach = () => {
        cancelAnimationFrame(frame)
        observer.disconnect()
        frameDocument.removeEventListener('click', navigate, true)
        frameWindow.removeEventListener('scroll', schedule)
        frameWindow.removeEventListener('resize', schedule)
      }
    }
    iframe.addEventListener('load', attach)
    if (iframe.contentDocument?.readyState === 'complete') attach()
    return () => { iframe.removeEventListener('load', attach); detach() }
  }, [])

  // Isolate the content's fixed hero and sticky sections from the CRT filter.
  // The shared navbar, grid, audio and transition layer stay in the parent app.
  return <main aria-label="Jeremy Joseph Pohar portfolio homepage" className="fixed inset-0 overflow-hidden bg-black">
    <CrtSurface pinHorizontalEdges unfilteredFrom={flatFrom} unfilteredRegions={flatControls}>
      <iframe
        title="Homepage with curved CRT effect"
        ref={frameRef}
        data-home-content=""
        src="/?crt-source=1"
        className="block size-full border-0 bg-black"
      />
    </CrtSurface>
  </main>
}
