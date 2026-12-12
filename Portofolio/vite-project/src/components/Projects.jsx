import DitherTitle from './DitherTitle.jsx'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { springValue, useReducedMotion } from 'framer-motion'
import { homepageProjects } from '../data/projects.js'
import { getWorkExitOffset, getWorkProgress, getWorkTransform, WORK_SPRING } from '../lib/works.js'
import { useWorkHover } from '../lib/useWorkHover.js'
import { usePageTransition } from '../lib/pageTransitionContext.js'

function getScrollY() {
  return window.lenis?.scroll ?? window.scrollY ?? 0
}

function Projects() {
  const stackRef = useRef(null)
  const panelRefs = useRef([])
  const cardRefs = useRef([])
  const allWorksRef = useRef(null)
  const hoverLabelRef = useRef(null)
  const refreshHover = useWorkHover(stackRef, hoverLabelRef)
  const reducedMotion = useReducedMotion()
  const { goTo } = usePageTransition()

  useEffect(() => {
    const stack = stackRef.current
    let frame = 0
    let disposed = false
    let layout = { top: 0, stride: 1, stickyTops: [], height: 0, allWorksTop: Infinity, normalFlow: false, hold: 0, boxes: [] }
    const springs = cardRefs.current.map(card => {
      const scale = springValue(1, WORK_SPRING)
      const y = springValue(0, WORK_SPRING)
      const render = () => {
        card.style.transform = 'translate3d(0, ' + y.get() + 'px, 0) scale(' + scale.get() + ')'
        refreshHover.current()
      }
      const stopScale = scale.on('change', render)
      const stopY = y.on('change', render)
      return { scale, y, destroy: () => { stopScale(); stopY(); scale.destroy(); y.destroy() } }
    })
    const update = () => {
      frame = 0
      const scrollY = getScrollY()
      const exitY = getWorkExitOffset(scrollY, layout.top, layout.stride,
        homepageProjects.length, layout.stickyTops.at(-1) ?? 0, reducedMotion || layout.normalFlow, layout.hold)
      // All sticky slots follow EcoSort out together, retaining their 20px steps.
      stack.style.setProperty('--work-exit-y', exitY + 'px')
      cardRefs.current.forEach((card, index) => {
        if (!card) return
        const progress = getWorkProgress(scrollY, layout.boxes, index, innerHeight)
        const target = getWorkTransform(progress, index, homepageProjects.length, reducedMotion || layout.normalFlow, innerWidth)
        const spring = springs[index]
        if (reducedMotion || layout.normalFlow) {
          spring.scale.jump(target.scale)
          spring.y.jump(target.y)
        } else {
          spring.scale.set(target.scale)
          spring.y.set(target.y)
        }
      })
      refreshHover.current()
    }
    const schedule = () => {
      if (!disposed && !frame) frame = requestAnimationFrame(update)
    }
    const measure = () => {
      if (disposed || !panelRefs.current[0]) return
      const panel = panelRefs.current[0]
      const scrollY = getScrollY()
      const step = parseFloat(getComputedStyle(stack).getPropertyValue('--stack-step')) || 0
      const top = stack.getBoundingClientRect().top + scrollY
      const stride = panel.clientHeight + (parseFloat(getComputedStyle(stack).rowGap) || 0)
      const hold = (parseFloat(getComputedStyle(stack).rowGap) || 0)
        + (parseFloat(getComputedStyle(stack).getPropertyValue('--work-tail')) || 0)
      // Keep every sticky slot and its animation intact. Reclaim only the empty
      // space after the final artwork, outside the stack's scroll geometry.
      const lastPanel = panelRefs.current.at(-1)
      const lastCard = cardRefs.current.at(-1)
      const normalFlow = getComputedStyle(panel).position !== 'sticky'
      const tailHeight = stack.querySelector('.work-stack-tail')?.offsetHeight ?? 0
      const buttonOffset = normalFlow ? 22 : 54 - (lastPanel.clientHeight - lastCard.clientHeight) / 2 - tailHeight
      stack.closest('.works-section').style.setProperty('--work-button-offset', `${buttonOffset}px`)
      layout = {
        top: stack.getBoundingClientRect().top + scrollY,
        // Full-viewport slots plus the reference desktop/mobile row gap.
        stride,
        hold,
        boxes: cardRefs.current.map((card, index) => ({
          top: top + index * stride + (panel.clientHeight - card.clientHeight) / 2,
          height: card.clientHeight,
        })),
        // Read the base steps, not computed top, which includes the exit offset.
        stickyTops: panelRefs.current.map((_, index) => index * step),
        height: stack.clientHeight,
        allWorksTop: allWorksRef.current.getBoundingClientRect().top + scrollY,
        normalFlow: getComputedStyle(panel).position !== 'sticky',
      }
      schedule()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(stack)
    observer.observe(document.body)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    // Lenis does not always emit native window scroll during smooth scrolling.
    const lenis = window.lenis
    lenis?.on?.('scroll', schedule)
    document.fonts.ready.then(measure)
    document.fonts.addEventListener('loadingdone', measure)
    measure()
    return () => {
      disposed = true
      cancelAnimationFrame(frame)
      observer.disconnect()
      springs.forEach(spring => spring.destroy())
      stack.style.removeProperty('--work-exit-y')
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
      lenis?.off?.('scroll', schedule)
      document.fonts.removeEventListener('loadingdone', measure)
    }
  }, [reducedMotion, refreshHover])

  return (
    <section
      id="projects"
      className="works-section relative isolate z-20 bg-black pb-16 [--gutter:clamp(1.5rem,4vw,4rem)] [--works-heading-height:144px] [--works-lead-height:55svh] [--stack-step:20px] max-[768px]:pb-12 max-[1100px]:[--works-heading-height:96px] max-[809px]:[--works-lead-height:30svh]"
      aria-labelledby="works-title"
    >
      <div
        className="works-sticky-heading pointer-events-none sticky top-0 z-0 flex h-[var(--works-heading-height)] items-center justify-center bg-transparent px-[var(--gutter)] py-4 transition-opacity duration-200 motion-reduce:relative motion-reduce:h-auto"
      >
        <DitherTitle id="works-title" className="section-title mb-0! leading-[1.2]">WORKS</DitherTitle>
      </div>

      <div className="h-[max(0px,calc(var(--works-lead-height)-var(--works-heading-height)+10px))] motion-reduce:h-[10px]" aria-hidden="true" />

      {/* Full-viewport sticky slots + Turugshan card size; measured scroll gaps and a trailing hold */}
      <div className="work-stack mx-auto grid w-full grid-cols-[minmax(0,1fr)] items-start gap-y-[var(--work-gap)] [--work-gap:140px] [--work-tail:517px] max-[769px]:[--work-tail:clamp(120px,20svh,180px)] max-[809px]:[--work-gap:240px] motion-reduce:[--work-gap:32px] motion-reduce:[--work-tail:0px] [@media(max-width:968px)_and_(max-height:600px)]:[--work-gap:32px] [@media(max-width:968px)_and_(max-height:600px)]:[--work-tail:0px]" ref={stackRef}>
        {homepageProjects.map((project, index) => (
          <article
            key={project.id}
            className="work-panel sticky top-[calc(var(--work-index)*var(--stack-step)+var(--work-exit-y,0px))] z-[calc(var(--work-index)+1)] flex h-[100svh] min-w-0 items-center justify-center motion-reduce:relative motion-reduce:top-auto motion-reduce:h-auto motion-reduce:py-8 [@media(max-width:968px)_and_(max-height:600px)]:relative [@media(max-width:968px)_and_(max-height:600px)]:top-auto [@media(max-width:968px)_and_(max-height:600px)]:h-auto [@media(max-width:968px)_and_(max-height:600px)]:py-8"
            style={{ '--work-index': index }}
            ref={node => { panelRefs.current[index] = node }}
            aria-labelledby={'work-title-' + project.slug}
          >
            <Link
              to={project.path}
              onClick={(e) => {
                e.preventDefault()
                goTo(project.path)
              }}
              className="work-card relative block aspect-[1.828] w-[min(1165px,calc(100vw-275px))] origin-center overflow-hidden rounded-none border-0 bg-[#0b0b0b] text-white no-underline will-change-transform focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white max-[768px]:aspect-[0.705/1] max-[768px]:w-[min(318px,calc(100vw-72px))] motion-reduce:transform-none! motion-reduce:will-change-auto [@media(max-width:968px)_and_(max-height:600px)]:transform-none!"
              ref={node => { cardRefs.current[index] = node }}
              data-work-index={index}
              aria-label={'View ' + project.title}
            >
              <img
                className={`work-card-image absolute inset-0 block size-full ${project.slug === 'ecosort' ? 'object-contain object-center p-8 sm:p-12' : 'object-cover object-top'}`}
                src={project.image}
                alt={project.title + ' project preview'}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding="async"
                width="1600"
                height="1000"
              />
              <h3 className="work-touch-name absolute inset-x-4 bottom-4 m-0 text-center font-primary text-lg font-semibold text-white [@media(min-width:810px)_and_(hover:hover)_and_(pointer:fine)]:sr-only" id={'work-title-' + project.slug}>{project.title}</h3>
            </Link>
          </article>
        ))}
        <div className="work-stack-tail h-[var(--work-tail)] motion-reduce:hidden [@media(max-width:968px)_and_(max-height:600px)]:hidden" aria-hidden="true" />
      </div>

      <div
        ref={hoverLabelRef}
        aria-hidden="true"
        className="work-hover-label pointer-events-none fixed top-0 left-0 z-[1100] flex min-h-[29px] w-max max-w-[calc(100vw-24px)] items-center justify-center rounded-none bg-white px-4 py-1 text-center font-primary text-[length:var(--text-sm)] font-normal leading-[1.1] text-black opacity-0 transition-opacity duration-150 motion-reduce:transition-none"
      />

      <div className="all-works-row relative z-[5] mt-8 max-[769px]:mt-[var(--work-button-offset,22px)] flex justify-center px-[var(--gutter)]">
        <Link
          ref={allWorksRef}
          to="/work"
          onClick={(e) => {
            e.preventDefault()
            goTo('/work')
          }}
          className="all-works-link min-h-[var(--control-height)] relative z-[1] inline-flex items-center justify-center overflow-hidden rounded-none border border-white bg-black px-[var(--btn-pad-x)] py-[var(--btn-pad-y)] font-primary text-[length:var(--btn-font)] font-semibold leading-none tracking-[var(--track-2)] text-white no-underline transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-white before:transition-transform before:duration-[400ms] before:ease-[cubic-bezier(0.4,0,0.2,1)] before:content-[''] hover:text-black hover:before:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          ALL WORKS
        </Link>
      </div>
      <div className="works-certifications-gap h-[40svh] max-[769px]:h-[6svh] motion-reduce:h-12" aria-hidden="true" />
    </section>
  )
}

export default Projects
