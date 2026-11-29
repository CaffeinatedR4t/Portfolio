import { useEffect, useRef, useState } from 'react'
import { componentUtilities } from '../styles/componentUtilities.js'
import {
  PRELOADER_DURATION_MS,
  PRELOADER_FADE_MS,
  mountAsciiBracketSpinner,
} from '../lib/asciiBracketSpinner.js'

function Preloader({ onComplete }) {
  const preRef = useRef(null)
  const onCompleteRef = useRef(onComplete)
  const [phase, setPhase] = useState('loading') // loading -> done
  onCompleteRef.current = onComplete

  useEffect(() => {
    const stop = mountAsciiBracketSpinner(preRef.current)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.lenis?.stop?.()

    const fadeTimer = setTimeout(() => setPhase('done'), PRELOADER_DURATION_MS)
    const completeTimer = setTimeout(() => {
      onCompleteRef.current?.()
    }, PRELOADER_DURATION_MS + PRELOADER_FADE_MS)

    return () => {
      stop()
      clearTimeout(fadeTimer)
      clearTimeout(completeTimer)
      document.body.style.overflow = prevOverflow
      window.lenis?.start?.()
    }
  }, [])

  return (
    <div className={componentUtilities.Preloader}>
      <div
        id="preloader"
        className={`phase-${phase}`}
        role="status"
        aria-live="polite"
        aria-label="Loading"
      >
        <pre ref={preRef} className="loader-ascii" aria-hidden="true" />
      </div>
    </div>
  )
}

export default Preloader
