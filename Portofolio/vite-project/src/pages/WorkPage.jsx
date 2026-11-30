import { useEffect, useRef } from 'react'
import { projects } from '../data/projects.js'
import { toConstellationWorks } from '../lib/workConstellation.js'
import { usePageTransition } from '../lib/pageTransitionContext.js'
import CrtSurface from '../components/CrtSurface.jsx'

const works = toConstellationWorks(projects)
const BASE_INDEX = String(works.length).padStart(3, '0')
const BASE_LABEL = 'INDEX'

function WorkPage() {
  const canvasRef = useRef(null)
  const indexRef = useRef(null)
  const labelRef = useRef(null)
  const { goTo } = usePageTransition()
  const goToRef = useRef(goTo)
  goToRef.current = goTo

  useEffect(() => {
    let scene
    let cancelled = false
    import('../lib/workConstellationScene.js').then(({ default: WorkConstellationScene }) => {
      if (cancelled) return
      scene = new WorkConstellationScene(canvasRef.current, works, {
        onNavigate: path => goToRef.current(path),
        indexEl: indexRef.current,
        labelEl: labelRef.current,
        baseIndex: BASE_INDEX,
        baseLabel: BASE_LABEL,
      })
      scene.initPromise.then(() => { if (!cancelled) scene.introAnimation() })
    })
    return () => {
      cancelled = true
      scene?.destroy()
    }
  }, [])

  return (
    <main className="relative h-[100svh] w-full overflow-hidden bg-black">
      <div className="fixed inset-0">
        <CrtSurface pinHorizontalEdges>
          <canvas ref={canvasRef} className="absolute inset-0 block h-[100svh] w-screen" aria-hidden="true" />
        </CrtSurface>
      </div>

      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 grid grid-cols-3 items-center px-[var(--header-gutter)] py-[var(--header-pad-y)] font-primary text-[length:var(--text-xs)] uppercase leading-[1.7] tracking-[0.12em] text-[#e9eae4] mix-blend-difference max-[768px]:grid-cols-2">
        <h1 className="m-0 font-accent text-[length:var(--text-page-title)] font-bold leading-none tracking-normal">WORKS</h1>
        <p ref={labelRef} className="m-0 whitespace-pre text-center max-[768px]:hidden">{BASE_LABEL}</p>
        <p data-work-hover-index="" className="m-0 whitespace-pre text-right">[<span ref={indexRef}>{BASE_INDEX}</span>]</p>
      </div>

      <div className="pointer-events-none fixed inset-0 z-20 mix-blend-difference" aria-hidden="true">
        <img src="/[logo].svg" alt="" className="absolute left-1/2 top-1/2 h-[var(--space-6)] w-[var(--space-6)] -translate-x-1/2 -translate-y-1/2" />
      </div>

      <ul className="sr-only">
        {works.map(work => (
          <li key={work.path}>
            <a href={work.path} onClick={e => { e.preventDefault(); goTo(work.path) }}>
              {work.index} {work.title}
            </a>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default WorkPage
