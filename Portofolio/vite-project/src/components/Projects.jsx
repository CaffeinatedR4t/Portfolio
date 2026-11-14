import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useReducedMotion } from 'framer-motion'
import { FaArrowRight } from 'react-icons/fa'
import { homepageProjects } from '../data/projects.js'
import { getWorkTransform } from '../lib/works.js'
import './Projects.css'

function Projects() {
  const stackRef = useRef(null)
  const panelRefs = useRef([])
  const cardRefs = useRef([])
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const stack = stackRef.current
    let frame = 0
    let layout = { top: 0, stride: 1, stickyTop: 0 }

    const update = () => {
      frame = 0
      cardRefs.current.forEach((card, index) => {
        if (!card) return
        const start = layout.top + index * layout.stride - layout.stickyTop - index * 20
        const progress = (window.scrollY - start) / layout.stride
        const { scale, y } = getWorkTransform(progress, index, homepageProjects.length, reducedMotion)
        card.style.transform = 'translateY(' + y + 'px) scale(' + scale + ')'
      })
    }
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const measure = () => {
      const firstPanel = panelRefs.current[0]
      if (!firstPanel) return
      layout = {
        top: stack.getBoundingClientRect().top + window.scrollY,
        stride: firstPanel.clientHeight + parseFloat(getComputedStyle(stack).rowGap),
        stickyTop: parseFloat(getComputedStyle(firstPanel).top) || 0,
      }
      schedule()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(stack)
    if (!reducedMotion) window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    measure()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [reducedMotion])

  return (
    <section id="projects" className="section works-section" aria-labelledby="works-title">
      <div className="works-sticky-heading">
        <h2 id="works-title" className="section-title">WORKS</h2>
      </div>

      <div className="work-stack" ref={stackRef}>
        {homepageProjects.map((project, index) => (
          <article
            key={project.id}
            className="work-panel"
            style={{ '--work-index': index }}
            ref={node => { panelRefs.current[index] = node }}
            aria-labelledby={'work-title-' + project.slug}
          >
            <Link
              to={project.path}
              className="work-card"
              ref={node => { cardRefs.current[index] = node }}
              aria-label={'View ' + project.title}
            >
              <img
                className="work-card-image"
                src={project.image}
                alt={project.title + ' project preview'}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                width="1600"
                height="1000"
              />
              <h3 className="work-card-name" id={'work-title-' + project.slug}>{project.title}</h3>
            </Link>
          </article>
        ))}
      </div>

      <div className="all-works-row">
        <Link to="/work" className="all-works-link">
          All Works <FaArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

export default Projects
