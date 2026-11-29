import { useRef } from 'react'
import Footer from './Footer.jsx'
import StickyMatrix from './StickyMatrix.jsx'

export default function SiteFooter({ overlap = false }) {
  const revealRef = useRef(null)
  return <>
    <div
      data-footer-overlap={overlap}
      className={`footer-sticky-wrapper relative z-40 bg-black ${overlap ? '-mt-[clamp(96px,25svh,180px)]' : ''}`}
    >
      <Footer />
    </div>
    <div
      ref={revealRef}
      className="matrix-reveal-spacer pointer-events-none relative z-[1] hidden h-[40vh] bg-transparent min-[769px]:block"
      aria-hidden="true"
    />
    <StickyMatrix revealRef={revealRef} />
  </>
}
