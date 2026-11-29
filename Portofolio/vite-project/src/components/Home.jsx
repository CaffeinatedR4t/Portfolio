import { useState, useEffect } from 'react'
import { motion as Motion, useMotionValue, useReducedMotion } from 'framer-motion'
import AsciiHero from './AsciiHero'

function Home() {
  const scaleMV           = useMotionValue(1)
  const borderRadiusMV    = useMotionValue(0)
  const yMV               = useMotionValue(0)
  const backdropOpacityMV = useMotionValue(1)
  const reducedMotion     = useReducedMotion()

  useEffect(() => {
    const onScroll = ({ scroll }) => {
      const vh = window.innerHeight

      if (reducedMotion) {
        scaleMV.set(1)
        borderRadiusMV.set(0)
        yMV.set(0)
        backdropOpacityMV.set(0)
        return
      }

      // Shrink into a rounded card while still full-bleed black behind it.
      const exitEnd = vh * 1.3
      const t = Math.min(Math.max(scroll / exitEnd, 0), 1)
      scaleMV.set(1 - t * 0.75)
      borderRadiusMV.set(t * 32)

      // Slide the card up as About (higher z) covers it from below.
      const slideStart = vh * 1.15
      const slideEnd   = vh * 1.7
      if (scroll > slideStart) {
        const t2 = Math.min((scroll - slideStart) / (slideEnd - slideStart), 1)
        yMV.set(-t2 * vh)
      } else {
        yMV.set(0)
      }

      // Solid black plate until About has overlapped the hero; then release
      // so later sections / matrix are not covered.
      const bdHideStart = vh * 1.1
      const bdHideEnd   = vh * 1.55
      if (scroll <= bdHideStart) backdropOpacityMV.set(1)
      else if (scroll >= bdHideEnd) backdropOpacityMV.set(0)
      else backdropOpacityMV.set(1 - (scroll - bdHideStart) / (bdHideEnd - bdHideStart))
    }

    const tryAttach = () => {
      if (!window.lenis) return false
      window.lenis.on('scroll', onScroll)
      onScroll({ scroll: window.lenis.scroll })
      return true
    }

    if (!tryAttach()) {
      const timer = setInterval(() => { if (tryAttach()) clearInterval(timer) }, 50)
      return () => { clearInterval(timer); window.lenis?.off('scroll', onScroll) }
    }
    return () => window.lenis?.off('scroll', onScroll)
  }, [scaleMV, borderRadiusMV, yMV, backdropOpacityMV, reducedMotion])

  return (
    // z-10: sits under About/Projects (z-20) so those sections slide up and overlap the hero
    <div className="home-scroll-wrapper relative z-10 h-[130vh] bg-black">
      <Motion.div
        className="home-backdrop pointer-events-none fixed inset-0 z-[9] bg-black"
        style={{ opacity: backdropOpacityMV }}
        aria-hidden="true"
      />

      <Motion.section
        id="home"
        className="pointer-events-none fixed inset-x-0 top-0 z-10 flex h-screen items-center justify-center overflow-hidden bg-black p-0 will-change-transform"
        style={{ scale: scaleMV, borderRadius: borderRadiusMV, y: yMV, originX: '50%', originY: '50%' }}
      >
        <h1 className="sr-only">Jeremy Joseph Pohar - Full-Stack Developer, Cybersecurity Enthusiast & AI Integration Portfolio</h1>
        <AsciiHero />
      </Motion.section>
    </div>
  )
}

export default Home

function BinaryScrambleText({ text }) {
  const [displayText, setDisplayText] = useState(text)
  const [isHovering, setIsHovering] = useState(false)
  const characters = '01'

  useEffect(() => {
    if (!isHovering) {
      setDisplayText(text)
      return
    }

    let iteration = 0
    const maxIteration = text.length - 1

    const duration = 350
    const intervalTime = 25
    const totalTicks = duration / intervalTime
    const increment = maxIteration / totalTicks

    const interval = setInterval(() => {
      setDisplayText(
        text.split('').map((char, index) => {
          if (char === ' ') return ' '
          if (index <= iteration) {
            return text[index]
          }
          return characters[Math.floor(Math.random() * characters.length)]
        }).join('')
      )

      if (iteration >= maxIteration) {
        clearInterval(interval)
        setDisplayText(text)
      }

      iteration += increment
    }, intervalTime)

    return () => clearInterval(interval)
  }, [text, isHovering, characters])

  return (
    <span
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      style={{ display: 'inline-block', minWidth: `${text.length}ch` }}
    >
      {displayText}
    </span>
  )
}
