import DitherTitle from './DitherTitle.jsx'
import { useSectionEntrance } from '../lib/useSectionEntrance.js'
import { componentUtilities } from "../styles/componentUtilities.js";
import { useCallback, useEffect, useRef, useState } from 'react';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import certifications from '../data/certifications';
const TOP_ALIGNED_ISSUERS = ['IBM', 'EF Standard English Test', 'Huawei'];
function Certifications() {
  const [activeIndex, setActiveIndex] = useState(null);
  const [canScroll, setCanScroll] = useState({
    left: false,
    right: false
  });
  const trackRef = useRef(null);
  const sectionRef = useRef(null);
  const revealFirstCard = useCallback(ready => setActiveIndex(previous => ready ? previous ?? 0 : null), []);
  useSectionEntrance(sectionRef, 'certifications', revealFirstCard);
  const updateArrows = () => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setCanScroll({
      left: track.scrollLeft > 1,
      right: track.scrollLeft < max - 1
    });
  };
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    updateArrows();
    const observer = new ResizeObserver(updateArrows);
    observer.observe(track);
    track.addEventListener('scroll', updateArrows, {
      passive: true
    });
    return () => {
      observer.disconnect();
      track.removeEventListener('scroll', updateArrows);
    };
  }, []);

  // The active card changes the track width once its expand transition ends
  useEffect(() => {
    const timer = setTimeout(updateArrows, 500);
    return () => clearTimeout(timer);
  }, [activeIndex]);
  const scrollByCard = direction => {
    const track = trackRef.current;
    const card = track?.querySelector('.cert-card');
    if (!track || !card) return;
    track.scrollBy({
      left: direction * (card.offsetWidth + 16),
      behavior: 'smooth'
    });
  };
  const showArrows = canScroll.left || canScroll.right;
  return <div className={componentUtilities.Certifications}>{<section ref={sectionRef} id="certifications" data-section-entry="certifications" className="certifications-section [--section-heading-height:144px] max-[1100px]:[--section-heading-height:96px]">
        <div className="certifications-header pointer-events-none sticky top-0 z-30 m-0! flex h-[var(--section-heading-height)] w-full items-center justify-center bg-black">
          <DitherTitle className="section-title inline-flex bg-black px-3 py-3">CERTIFICATIONS</DitherTitle>
        </div>
      <div className="certifications-container">
        <div className="certification-entry-stage relative">
        <div data-entry-content="" className="flex min-h-[calc(100svh-var(--section-heading-height))] flex-col justify-center pb-[calc(var(--bottom-nav-height)+var(--dock-offset)+16px)] sticky top-[var(--section-heading-height)] motion-reduce:relative motion-reduce:top-auto">

        <div className="cert-track" ref={trackRef}>
          {certifications.map((cert, index) => {
            const isActive = index === activeIndex;
            return <div key={cert.id} className={`cert-card overflow-hidden${isActive ? ' is-active' : ''}`} onMouseEnter={() => setActiveIndex(index)} onClick={() => setActiveIndex(index)}>
                <div data-entry-card="" className="[transform:translateY(100%)] motion-reduce:transform-none">
                <span className="cert-card-number">[{index + 1}]</span>
                <div className="cert-card-body">
                  <div className="cert-card-image">
                    <img src={cert.image} alt={cert.title} loading="lazy" style={{
                    objectPosition: TOP_ALIGNED_ISSUERS.includes(cert.issuer) ? 'top' : 'center'
                  }} />
                  </div>
                  <div className="cert-card-info" aria-hidden={!isActive}>
                    <div className="cert-card-info-inner">
                      <h3>{cert.title}</h3>
                      <p>{cert.issuer} · {cert.date}</p>
                      <a href={cert.pdf || cert.image} target="_blank" rel="noopener noreferrer" className="cert-card-view" tabIndex={isActive ? 0 : -1} onClick={e => e.stopPropagation()}>
                        VIEW
                      </a>
                    </div>
                  </div>
                </div>
                </div>
              </div>;
          })}
        </div>

        {showArrows && <div className="certifications-arrows [visibility:var(--certification-controls-visibility,hidden)]">
            <button className="cert-arrow" onClick={() => scrollByCard(-1)} disabled={!canScroll.left} aria-label="Previous certifications">
              <FaChevronLeft />
            </button>
            <button className="cert-arrow" onClick={() => scrollByCard(1)} disabled={!canScroll.right} aria-label="Next certifications">
              <FaChevronRight />
            </button>
          </div>}
        </div>
          <div className="h-[210svh] max-[768px]:h-[120svh] motion-reduce:hidden" aria-hidden="true" />
        </div>
      </div>
    </section>}</div>;
}
export default Certifications;
