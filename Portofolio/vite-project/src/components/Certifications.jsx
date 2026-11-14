import { useEffect, useRef, useState } from 'react'
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa'
import certifications from '../data/certifications'
import './Certifications.css'

const TOP_ALIGNED_ISSUERS = ['IBM', 'EF Standard English Test', 'Huawei']

function Certifications() {
  const [activeIndex, setActiveIndex] = useState(0)
  const [canScroll, setCanScroll] = useState({ left: false, right: false })
  const trackRef = useRef(null)

  const updateArrows = () => {
    const track = trackRef.current
    if (!track) return
    const max = track.scrollWidth - track.clientWidth
    setCanScroll({ left: track.scrollLeft > 1, right: track.scrollLeft < max - 1 })
  }

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    updateArrows()
    const observer = new ResizeObserver(updateArrows)
    observer.observe(track)
    track.addEventListener('scroll', updateArrows, { passive: true })
    return () => {
      observer.disconnect()
      track.removeEventListener('scroll', updateArrows)
    }
  }, [])

  // The active card changes the track width once its expand transition ends
  useEffect(() => {
    const timer = setTimeout(updateArrows, 500)
    return () => clearTimeout(timer)
  }, [activeIndex])

  const scrollByCard = (direction) => {
    const track = trackRef.current
    const card = track?.querySelector('.cert-card')
    if (!track || !card) return
    track.scrollBy({ left: direction * (card.offsetWidth + 16), behavior: 'smooth' })
  }

  const showArrows = canScroll.left || canScroll.right

  return (
    <section id="certifications" className="certifications-section">
      <div className="certifications-container">
        <div className="certifications-header">
          <h2 className="section-title">CERTIFICATIONS</h2>
        </div>

        <div className="cert-track" ref={trackRef}>
          {certifications.map((cert, index) => {
            const isActive = index === activeIndex
            return (
              <div
                key={cert.id}
                className={`cert-card${isActive ? ' is-active' : ''}`}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => setActiveIndex(index)}
              >
                <span className="cert-card-number">({index + 1})</span>
                <div className="cert-card-body">
                  <div className="cert-card-image">
                    <img
                      src={cert.image}
                      alt={cert.title}
                      loading="lazy"
                      style={{ objectPosition: TOP_ALIGNED_ISSUERS.includes(cert.issuer) ? 'top' : 'center' }}
                    />
                  </div>
                  <div className="cert-card-info" aria-hidden={!isActive}>
                    <div className="cert-card-info-inner">
                      <h3>{cert.title}</h3>
                      <p>{cert.issuer} · {cert.date}</p>
                      <a
                        href={cert.pdf || cert.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="cert-card-view"
                        tabIndex={isActive ? 0 : -1}
                        onClick={(e) => e.stopPropagation()}
                      >
                        VIEW
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {showArrows && (
          <div className="certifications-arrows">
            <button
              className="cert-arrow"
              onClick={() => scrollByCard(-1)}
              disabled={!canScroll.left}
              aria-label="Previous certifications"
            >
              <FaChevronLeft />
            </button>
            <button
              className="cert-arrow"
              onClick={() => scrollByCard(1)}
              disabled={!canScroll.right}
              aria-label="Next certifications"
            >
              <FaChevronRight />
            </button>
          </div>
        )}
      </div>
    </section>
  )
}

export default Certifications
