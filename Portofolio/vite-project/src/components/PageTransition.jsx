import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { mountAsciiBracketSpinner, resetSpinnerEasterEgg } from '../lib/asciiBracketSpinner.js'
import { PageTransitionContext } from '../lib/pageTransitionContext.js'
import {
  PAGE_TRANSITION_COVER_MS,
  PAGE_TRANSITION_EASE,
  PAGE_TRANSITION_HOLD_MS,
  PAGE_TRANSITION_REVEAL_MS,
  getNavLogoTransform,
  scrollPageTop,
} from '../lib/pageTransition.js'

export function PageTransitionProvider({ children }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [phase, setPhase] = useState('idle')
  const pendingRef = useRef(null)

  const goTo = useCallback((to) => {
    if (!to || to === pathname) {
      scrollPageTop()
      return
    }
    if (phase !== 'idle') return
    resetSpinnerEasterEgg()
    pendingRef.current = to
    document.body.classList.add('page-transition-active')
    window.lenis?.stop?.()
    setPhase('covering')
  }, [pathname, phase])

  useEffect(() => {
    if (phase === 'idle') return undefined
    let timer
    if (phase === 'covering') {
      timer = setTimeout(() => setPhase('holding'), PAGE_TRANSITION_COVER_MS)
    } else if (phase === 'holding') {
      timer = setTimeout(() => {
        if (pendingRef.current) navigate(pendingRef.current)
        scrollPageTop()
        setPhase('revealing')
      }, PAGE_TRANSITION_HOLD_MS)
    } else if (phase === 'revealing') {
      timer = setTimeout(() => {
        pendingRef.current = null
        document.body.classList.remove('page-transition-active')
        window.lenis?.start?.()
        setPhase('idle')
      }, PAGE_TRANSITION_REVEAL_MS)
    }
    return () => clearTimeout(timer)
  }, [phase, navigate])

  // Browser back/forward skips goTo, so reset on any route change too.
  useEffect(() => {
    resetSpinnerEasterEgg()
  }, [pathname])

  useEffect(() => () => {
    document.body.classList.remove('page-transition-active')
    window.lenis?.start?.()
  }, [])

  const value = useMemo(() => ({
    goTo,
    phase,
    active: phase !== 'idle',
  }), [goTo, phase])

  return (
    <PageTransitionContext.Provider value={value}>
      {children}
      <PageTransitionOverlay phase={phase} />
    </PageTransitionContext.Provider>
  )
}

function PageTransitionOverlay({ phase }) {
  const preRef = useRef(null)
  const active = phase !== 'idle'

  // Layout effect so the text exists before the fly-in measures its size.
  useLayoutEffect(() => {
    if (!active) return undefined
    return mountAsciiBracketSpinner(preRef.current)
  }, [active])

  useLayoutEffect(() => {
    const pre = preRef.current
    if (!pre || (phase !== 'covering' && phase !== 'revealing')) return undefined
    const atNav = getNavLogoTransform(pre)
    const atCenter = 'translate(0px, 0px) scale(1)'
    const frames = phase === 'covering' ? [atNav, atCenter] : [atCenter, atNav]
    const animation = pre.animate(frames.map(transform => ({ transform })), {
      duration: phase === 'covering' ? PAGE_TRANSITION_COVER_MS : PAGE_TRANSITION_REVEAL_MS,
      easing: PAGE_TRANSITION_EASE,
      fill: 'forwards',
    })
    return () => animation.cancel()
  }, [phase])

  if (!active) return null

  return (
    <>
      <div className={`page-transition-veil ${phase === 'revealing' ? 'is-leaving' : ''}`} aria-hidden="true" />
      <div className="page-transition-stage" aria-hidden="true">
        <pre ref={preRef} className="page-transition-ascii" />
      </div>
    </>
  )
}
