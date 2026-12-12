import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import CrtSurface from '../components/CrtSurface.jsx'
import { profileBracketAscii } from '../data/profileAscii.js'
import { mountProfileInteraction } from '../lib/profileInteraction.js'
import { getProfileAge } from '../lib/profileAge.js'
import { needsDirectRendering } from '../lib/browserRendering.js'
import { createProfileCanvasRenderer } from '../lib/profileCanvas.js'
import { useSearchParams } from 'react-router-dom'

const introduction = 'A Software Engineer, Full-Stack Developer, and Founder with over 4 years of experience building secure, scalable digital products across web, mobile, and AI.'
const rows = profileBracketAscii.split('\n')
const midpoint = Math.ceil(rows[0].length / 2)
const halves = [rows.map(row => row.slice(0, midpoint)).join('\n'), rows.map(row => row.slice(midpoint)).join('\n')]

function ProfileCopy({ copy }) {
  return <div data-profile-copy="" aria-hidden={copy > 0 ? true : undefined} inert={copy > 0 ? true : undefined} className="pb-[18svh]">
    <p className="mx-auto mb-0 max-w-[var(--content-copy)] text-center text-[length:var(--text-profile-intro)] font-medium leading-[1.4] tracking-[-0.04em]">{introduction}</p>
        <div className="mx-auto mt-12 grid max-w-[var(--content-form)] grid-cols-2 gap-x-8 gap-y-12 text-[length:var(--text-md)] leading-[1.8] max-sm:mt-10 max-sm:gap-x-4 max-sm:text-[length:var(--text-xs)] max-sm:[&_[data-profile-row]]:max-w-[calc((100vw-var(--profile-logo-size)*1.32)/2-20px)] max-sm:[&_[data-profile-row]]:break-words max-sm:[&_h2]:text-[length:var(--text-2xs)]">
          <section data-side="left" className="flex min-w-0 flex-col items-end text-right">
            <h2 data-profile-row="" className="mb-4 font-primary text-[length:var(--text-label)] font-normal tracking-[0.08em] text-white">[EXPERIENCE]</h2>
            <p data-profile-row="">Creativeans</p>
            <p data-profile-row="" className="text-white">Full-Stack Developer Intern</p>
            <p data-profile-row="" className="mt-4">Gridism</p>
            <p data-profile-row="" className="text-white">Founder &amp; Full-Stack Developer</p>
            <p data-profile-row="" className="mt-4">Invisible Technologies</p>
            <p data-profile-row="" className="text-white">Advanced AI Trainer</p>
          </section>
          <section data-side="right" className="flex min-w-0 flex-col items-start">
            <h2 data-profile-row="" className="mb-4 font-primary text-[length:var(--text-label)] font-normal tracking-[0.08em] text-white">[FOCUS]</h2>
            <p data-profile-row="">Software Engineering</p>
            <p data-profile-row="">Full-Stack Development</p>
            <p data-profile-row="">Web &amp; Mobile Applications</p>
            <p data-profile-row="">Cybersecurity</p>
            <p data-profile-row="">AI Integration</p>
          </section>
          <section data-side="left" data-nosnippet="" className="flex min-w-0 flex-col items-end text-right">
            <h2 data-profile-row="" className="mb-4 font-primary text-[length:var(--text-label)] font-normal tracking-[0.08em] text-white">[EDUCATION]</h2>
            <p data-profile-row="">Universitas Multimedia Nusantara</p>
            <p data-profile-row="" className="text-white">Computer Science · 2023–Present</p>
          </section>
          <section data-side="right" className="flex min-w-0 flex-col items-start">
            <h2 data-profile-row="" className="mb-4 font-primary text-[length:var(--text-label)] font-normal tracking-[0.08em] text-white">[SOCIALS]</h2>
            <a data-profile-row="" className="block hover:text-white" href="https://github.com/CaffeinatedR4t" target="_blank" rel="noreferrer">GITHUB [↗]</a>
            <a data-profile-row="" className="block hover:text-white" href="https://www.linkedin.com/in/jeremyjosephpohar/" target="_blank" rel="noreferrer">LINKEDIN [↗]</a>
            <a data-profile-row="" className="block break-all hover:text-white" href="mailto:jeremy.yosep@gmail.com">EMAIL [↗]</a>
          </section>
        </div>
  </div>
}

function ProfileAscii({ logoRef, spinRef, open, onToggle, flat = false }) {
  return <div ref={logoRef} data-profile-logo="" className={flat
    ? 'relative mx-auto mb-[32px] aspect-square w-[var(--profile-logo-size)]'
    : 'absolute top-[24svh] left-1/2 z-10 aspect-square w-[clamp(180px,24vw,300px)] max-sm:w-[var(--profile-logo-size)] origin-center [perspective:1000px]'}>
    <button ref={spinRef} type="button" data-profile-spin="" aria-label={open ? 'Close ASCII brackets' : 'Open ASCII brackets'} aria-pressed={open} onClick={onToggle} className={`relative flex size-full cursor-grab items-center justify-center border-0 bg-transparent p-0 text-white outline-offset-8 ${flat ? '' : '[transform-style:preserve-3d]'} active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-white`}>
      <span className="sr-only">Jeremy Joseph Pohar ASCII logo</span>
      {halves.map((text, index) => <span key={index} data-ascii-half={index} aria-hidden="true" className={`relative block h-full w-1/2 transition-transform duration-500 ease-out ${flat ? '' : '[transform-style:preserve-3d]'} motion-reduce:transition-none`} style={{ transform: open ? `translateX(${index === 0 ? '-32%' : '32%'})` : 'translateX(0)' }}>
        {(flat ? [0] : [0, 1, 2, 3]).map(depth => <pre key={depth} className={`pointer-events-none absolute inset-0 m-0 select-none whitespace-pre bg-transparent text-left font-primary ${flat ? 'text-[calc(var(--profile-logo-size)/32.4)]' : 'text-[clamp(5.55px,0.74vw,9.25px)] max-sm:text-[calc(var(--profile-logo-size)/32.4)]'} leading-[1.55] tracking-normal`} style={{ transform: flat ? undefined : `translateZ(${-depth * 1.2}px)`, opacity: depth === 0 ? 1 : 0.18 }} >{text}</pre>)}
      </span>)}
    </button>
  </div>
}

class ProfileBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(error) { console.error('Profile enhancement failed; using native layout.', error) }
  render() { return this.state.failed ? <NativeAboutPage /> : this.props.children }
}

function NativeAboutPage() {
  const copiesRef = useRef(null)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    document.body.style.overflow = ''
    window.lenis?.start?.()
    const wrap = () => {
      const copy = copiesRef.current?.firstElementChild
      if (!copy || document.activeElement?.closest('[data-native-profile] a, [data-native-profile] button')) return
      const height = copy.offsetHeight
      if (height > innerHeight && scrollY >= height) {
        if (window.lenis) window.lenis.scrollTo(scrollY % height, { immediate: true })
        else window.scrollTo(0, scrollY % height)
      }
    }
    window.addEventListener('scroll', wrap, { passive: true })
    return () => window.removeEventListener('scroll', wrap)
  }, [])
  return <main data-native-profile="" aria-label="About Jeremy Joseph Pohar" className="relative z-20 min-h-[100svh] bg-black font-primary text-white [--profile-logo-size:clamp(120px,34vw,180px)] [&_[data-profile-row]]:max-w-none! [&_[data-profile-copy]]:pb-0!">
    <ProfileHeader age={getProfileAge()} />
    <div ref={copiesRef}>
      {[0, 1].map(copy => <div key={copy} className="min-h-[100svh] px-[20px] pt-[100px] pb-[calc(var(--dock-height)+var(--dock-offset)+48px)]">
        <ProfileAscii flat open={open} onToggle={() => setOpen(value => !value)} />
        <div className="mx-auto max-w-[var(--content-profile)]"><ProfileCopy copy={0} /></div>
      </div>)}
    </div>
  </main>
}

export default function AboutPage() {
  const [params] = useSearchParams()
  const direct = needsDirectRendering()
  const previewMotion = params.get('safari-motion') === '1'
  return <ProfileBoundary>{direct && !previewMotion ? <NativeAboutPage /> : <EnhancedAboutPage safeRendering={direct} />}</ProfileBoundary>
}

function ProfileHeader({ age }) {
  return <header className="pointer-events-none fixed inset-x-0 top-0 z-20 grid grid-cols-3 items-center bg-black px-[var(--header-gutter)] py-[var(--header-pad-y)] font-primary text-[length:var(--text-xs)] leading-[1.7] tracking-[0.12em] text-white">
    <h1 className="m-0 font-accent text-[length:var(--text-page-title)] font-bold leading-none tracking-normal">ABOUT</h1>
    <p className="m-0 whitespace-nowrap text-center max-[480px]:text-[length:var(--text-2xs)] max-[480px]:tracking-normal">Jeremy Joseph Pohar</p>
    <p data-profile-age="" className="m-0 whitespace-nowrap text-right" aria-label={`Age: ${age.split(':')[0]} years, ${age.split(':')[1]} months, ${age.split(':')[2]} days`}>[{age}]</p>
  </header>
}

function EnhancedAboutPage({ safeRendering = false }) {
  const stageRef = useRef(null)
  const reelRef = useRef(null)
  const logoRef = useRef(null)
  const spinRef = useRef(null)
  const canvasRef = useRef(null)
  const [open, setOpen] = useState(false)
  const [age, setAge] = useState(getProfileAge)
  useEffect(() => {
    let timer
    const schedule = () => {
      const day = 86400000
      const untilMidnight = day - ((Date.now() + 7 * 3600000) % day)
      timer = setTimeout(() => { setAge(getProfileAge()); schedule() }, untilMidnight + 50)
    }
    const refresh = () => { if (!document.hidden) setAge(getProfileAge()) }
    schedule()
    document.addEventListener('visibilitychange', refresh)
    return () => { clearTimeout(timer); document.removeEventListener('visibilitychange', refresh) }
  }, [])
  const closeBrackets = useCallback(() => setOpen(false), [])
  useLayoutEffect(() => {
    let renderer
    try {
      if (safeRendering) renderer = createProfileCanvasRenderer(canvasRef.current)
      const stop = mountProfileInteraction({
        stage: stageRef.current, reel: reelRef.current, logo: logoRef.current, spin: spinRef.current,
        closeBrackets, safeRendering, renderLogo: renderer?.draw,
      })
      return () => { stop(); renderer?.dispose() }
    } catch (error) {
      renderer?.dispose()
      throw error
    }
  }, [closeBrackets, safeRendering])
  useLayoutEffect(() => { stageRef.current.dispatchEvent(new Event('profile-logo-toggle')) }, [open])

  const content = <>
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${safeRendering ? '' : '[mask-image:linear-gradient(to_bottom,transparent_3%,black_12%,black_78%,transparent_90%)]'}`}>
      <div ref={reelRef} data-profile-reel="" className={`pointer-events-auto absolute top-[48svh] left-1/2 w-[min(var(--content-profile),calc(100%-var(--space-12)))] ${safeRendering ? '' : 'will-change-transform'} max-sm:w-[calc(100%-32px)]`}>
        {[0, 1, 2].map(copy => <ProfileCopy key={copy} copy={copy} />)}
      </div>
      {safeRendering && <>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[12svh] bg-linear-to-b from-black to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[22svh] bg-linear-to-t from-black to-transparent" />
      </>}
    </div>
    {safeRendering
      ? <div ref={logoRef} data-profile-logo="" className="absolute top-[24svh] left-1/2 z-10 aspect-square w-[clamp(180px,24vw,300px)] origin-center max-sm:w-[var(--profile-logo-size)]">
          <button ref={spinRef} type="button" data-profile-spin="" aria-label={open ? 'Close ASCII brackets' : 'Open ASCII brackets'} aria-pressed={open} onClick={() => setOpen(value => !value)} className="relative block size-full cursor-grab border-0 bg-transparent p-0 text-white outline-offset-8 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-white">
            <span className="sr-only">Jeremy Joseph Pohar ASCII logo</span>
            <canvas ref={canvasRef} data-profile-canvas="" aria-hidden="true" className="pointer-events-none absolute -left-[20%] -top-[20%] block size-[140%]" />
          </button>
        </div>
      : <ProfileAscii logoRef={logoRef} spinRef={spinRef} open={open} onToggle={() => setOpen(value => !value)} />}
  </>

  return <main ref={stageRef} data-profile-renderer={safeRendering ? 'canvas' : 'dom'} data-profile-document-flow={safeRendering} aria-label="About Jeremy Joseph Pohar" className={`${safeRendering ? 'relative' : 'fixed inset-0'} z-20 h-[100svh] overflow-hidden bg-black font-primary text-white [--profile-logo-size:clamp(120px,34vw,160px)]`}>
    {safeRendering ? <ProfileHeader age={age} /> :
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 grid grid-cols-3 items-center px-[var(--header-gutter)] py-[var(--header-pad-y)] font-primary text-[length:var(--text-xs)] leading-[1.7] tracking-[0.12em] text-white mix-blend-difference">
      <h1 className="m-0 font-accent text-[length:var(--text-page-title)] font-bold leading-none tracking-normal">ABOUT</h1>
      <p className="m-0 whitespace-nowrap text-center max-[480px]:text-[length:var(--text-2xs)] max-[480px]:tracking-normal">Jeremy Joseph Pohar</p>
      <p data-profile-age="" className="m-0 whitespace-nowrap text-right" aria-label={`Age: ${age.split(':')[0]} years, ${age.split(':')[1]} months, ${age.split(':')[2]} days`}>[{age}]</p>
    </header>}
    {safeRendering ? <div className="absolute inset-0">{content}</div> : <CrtSurface>{content}</CrtSurface>}
  </main>
}
