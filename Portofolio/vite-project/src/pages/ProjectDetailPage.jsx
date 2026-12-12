import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { projects } from '../data/projects.js'
import { usePageTransition } from '../lib/pageTransitionContext.js'
import CrtSurface from '../components/CrtSurface.jsx'
import MaskedLines from '../components/MaskedLines.jsx'
import SiteFooter from '../components/SiteFooter.jsx'
import PlaceholderPage from './PlaceholderPage.jsx'
import { getProjectTitleLayout } from '../lib/projectTitle.js'

const buttonStyle = 'relative isolate inline-flex min-h-[var(--control-height)] items-center justify-center gap-6 overflow-hidden rounded-none border border-white bg-black px-[var(--btn-pad-x)] py-[var(--btn-pad-y)] font-primary text-[length:var(--btn-font)] font-semibold leading-none tracking-[var(--track-2)] text-white no-underline transition-colors duration-300 before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-white before:transition-transform before:duration-300 before:content-[\'\'] hover:text-black hover:before:scale-x-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white motion-reduce:transition-none motion-reduce:before:transition-none'
const sectionLabel = 'font-primary text-[length:var(--text-label)] font-medium uppercase tracking-[0.12em] text-white/50'

function ProjectLink({ to, children, className = '' }) {
  const { goTo } = usePageTransition()
  return <Link to={to} className={className} onClick={event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    goTo(to)
  }}>{children}</Link>
}

export default function ProjectDetailPage() {
  const { projectSlug } = useParams()
  const [search] = useSearchParams()
  const slug = projectSlug ?? search.get('project') ?? projects[0].slug
  const index = projects.findIndex(item => item.slug === slug)
  if (index === -1) return <PlaceholderPage title="404" />
  return <ProjectDetailContent key={slug} project={projects[index]} index={index} previous={projects[(index - 1 + projects.length) % projects.length]} next={projects[(index + 1) % projects.length]} preview={!projectSlug} />
}

function ProjectDetailContent({ project, index, previous, next, preview }) {
  const titleRef = useRef(null)
  const [titleLayout, setTitleLayout] = useState(() => getProjectTitleLayout(project.title))
  const year = project.date?.match(/\d{4}/)?.[0] ?? (project.slug === 'sonority-music-studio' ? '2026' : '—')
  const isGridism = project.slug === 'gridism'

  useLayoutEffect(() => {
    const title = titleRef.current
    const context = document.createElement('canvas').getContext('2d')
    let alive = true
    let lastWidth = -1
    const measure = () => {
      if (!alive || !context) return
      const style = getComputedStyle(title)
      const width = title.clientWidth
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
      const tracking = parseFloat(style.letterSpacing) || 0
      setTitleLayout(getProjectTitleLayout(project.title, Math.max(1, width - 4), text =>
        context.measureText(text).width + Math.max(0, text.length - 1) * tracking))
      lastWidth = width
    }
    measure()
    document.fonts.ready.then(measure)
    const observer = new ResizeObserver(() => { if (title.clientWidth !== lastWidth) measure() })
    observer.observe(title)
    return () => { alive = false; observer.disconnect() }
  }, [project.title])

  useEffect(() => {
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [project.slug])

  return <>
    <main className="relative bg-black font-primary text-white">
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 grid grid-cols-[1fr_2fr_1fr] items-center px-[var(--header-gutter)] py-[var(--header-pad-y)] font-primary text-[length:var(--text-xs)] leading-[1.7] tracking-[0.12em] text-white mix-blend-difference">
        <ProjectLink to="/work" className="pointer-events-auto w-fit font-accent text-[length:var(--text-page-title)] font-bold leading-none tracking-normal no-underline focus-visible:outline-2 focus-visible:outline-white">WORK</ProjectLink>
        <p className="m-0 text-center max-sm:text-[length:var(--text-2xs)] max-sm:tracking-normal">[{String(index + 1).padStart(3, '0')}]</p>
        <p className="m-0 text-right">{year}</p>
      </header>

      <div className="mx-auto w-full max-w-[var(--content-wide)] px-[var(--page-gutter)] pt-[var(--page-top)]">
        <CrtSurface flow intensity={0.035} unfilteredSelectors="a, button">
          <section aria-labelledby="project-name" className="px-3 pt-3">
            <h1 ref={titleRef} id="project-name" aria-label={project.title} className="m-0 text-center font-accent text-[length:var(--text-project-title)] font-bold uppercase leading-[0.95] tracking-[-0.055em]" style={{ '--title-scale': titleLayout.scale }}>
              <span className="block text-[length:calc(1em*var(--title-scale))]">
                {titleLayout.lines.map((line, index) => <span key={index} data-title-line="" className="block whitespace-nowrap">{line}</span>)}
              </span>
            </h1>

            <div className="mt-8 mb-12 flex items-end justify-between gap-10 max-md:flex-col max-md:items-start max-md:gap-6 sm:mt-10 sm:mb-16">
              <p className="m-0 max-w-[var(--content-summary)] text-[length:var(--text-project-intro)] leading-[1.65] text-white/70">{isGridism ? 'A digital home for a creative agency. Built around structure, motion, and precision.' : project.description}</p>
              {project.external && <a href={project.external} target="_blank" rel="noopener noreferrer" className={`${buttonStyle} shrink-0`}>LIVE SITE</a>}
            </div>

            <figure className="m-0">
              <div className={`relative flex aspect-[1.82] w-full items-center justify-center overflow-hidden ${project.slug === 'ecosort' ? 'bg-[#101010]' : 'bg-[#e9eae4]'}`}>
                <img src={project.image} alt={`${project.title} — project overview`} width="1901" height="1045" fetchPriority="high" className={`block size-full ${project.slug === 'ecosort' ? 'object-contain p-10' : 'object-cover object-top'}`} />
              </div>
              <figcaption className="flex items-center justify-between gap-4 py-4 text-[length:var(--text-xs)] uppercase tracking-[0.12em] text-white/45"><span>[01] / THE EXPERIENCE</span><span>{project.title} © {year}</span></figcaption>
            </figure>
          </section>
        </CrtSurface>
      </div>

        <section id="project-overview" aria-labelledby="overview-title" className="border-y border-[#1a1a1a]">
          <div className="mx-auto grid w-full max-w-[var(--content-wide)] grid-cols-12 gap-x-8 gap-y-10 px-[var(--page-gutter)]">
          <div className="col-span-12 pt-12 sm:pt-16 md:col-span-3 md:pb-24">

            <h2 id="overview-title" className="m-0 font-accent text-[length:var(--text-3xl)] font-bold leading-tight">OVERVIEW</h2>
          </div>
          <div className="col-span-12 md:col-span-5 md:pt-16 md:pb-24">
            <MaskedLines as="p" className="mt-0 mb-0 text-[length:var(--text-project-body)] leading-[1.65] text-white/85">{isGridism ? 'A digital portfolio for a Jakarta-based creative agency, built around its emphasis on structure and craft. My work connects a custom grid system and scroll-driven motion with a Next.js and TypeScript frontend and a Go backend.' : project.fullDescription || project.description}</MaskedLines>
            {(project.github || project.githubBackend || project.pdf) && <div className="mt-6 flex flex-wrap gap-3">
              {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" className={buttonStyle}>{project.githubBackend ? 'GITHUB FRONTEND' : 'GITHUB'}</a>}
              {project.githubBackend && <a href={project.githubBackend} target="_blank" rel="noopener noreferrer" className={buttonStyle}>GITHUB BACKEND</a>}
              {project.pdf && <a href={project.pdf} target="_blank" rel="noopener noreferrer" className={buttonStyle}>READ PAPER</a>}
            </div>}
          </div>
          <dl className="col-span-12 m-0 grid grid-cols-2 content-start gap-7 pb-16 text-[length:var(--text-project-body)] leading-[1.8] sm:grid-cols-3 md:col-span-4 md:grid-cols-1 md:border-l md:border-[#1a1a1a] md:pt-16 md:pb-24 md:pl-8">
            <div><MaskedLines as="dt" className={sectionLabel}>ROLE</MaskedLines><MaskedLines as="dd" className="mx-0 mt-2">{project.role || 'Full-Stack Developer'}</MaskedLines></div>
            <div><MaskedLines as="dt" className={sectionLabel}>YEAR</MaskedLines><MaskedLines as="dd" className="mx-0 mt-2">{year}</MaskedLines></div>
            <div className="col-span-2 sm:col-span-1"><MaskedLines as="dt" className={sectionLabel}>BUILT WITH</MaskedLines><MaskedLines as="dd" className="mx-0 mt-2">{project.tags.join(' / ')}</MaskedLines></div>
          </dl>
          </div>
        </section>

        <section aria-labelledby="next-project-title" className="mx-auto grid w-full max-w-[var(--content-wide)] grid-cols-12 gap-x-8 px-[var(--page-gutter)] pt-7 pb-16">
          <div className="col-span-6 md:col-span-4">
            <p className={`${sectionLabel} mt-0 mb-3`}>PREVIOUS PROJECT</p>
            <ProjectLink to={preview ? `/test?project=${previous.slug}` : previous.path} className="group flex w-fit items-center gap-4 py-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <span aria-hidden="true" className="text-xl transition-transform duration-300 group-hover:-translate-x-1 motion-reduce:transform-none">↖</span>
              <h2 className="m-0 font-primary text-[length:var(--text-navigation)] font-medium leading-[1.4]">{previous.title}</h2>
            </ProjectLink>
          </div>
          <div className="col-span-6 md:col-span-4 md:col-start-9 md:border-l md:border-transparent md:pl-8">
          <p className={`${sectionLabel} mt-0 mb-3`}>NEXT PROJECT</p>
          <div className="flex items-center justify-start gap-6">
            <ProjectLink to={preview ? `/test?project=${next.slug}` : next.path} className="group flex items-center gap-4 py-2 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <h2 id="next-project-title" className="m-0 font-primary text-[length:var(--text-navigation)] font-medium leading-[1.4]">{next.title}</h2>
              <span aria-hidden="true" className="text-xl transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transform-none">↗</span>
            </ProjectLink>
          </div>
          </div>
        </section>
    </main>
    <SiteFooter />
  </>
}
