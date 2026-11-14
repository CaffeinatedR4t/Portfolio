import { useState, useEffect, useRef } from 'react'
import { motion as Motion, useMotionValue } from 'framer-motion'
import AsciiHero from './AsciiHero'
import './Home.css'

function Home() {
  const scaleMV        = useMotionValue(1)
  const borderRadiusMV = useMotionValue(0)
  const yMV            = useMotionValue(0)
  const backdropRef    = useRef(null)

  useEffect(() => {
    const onScroll = ({ scroll }) => {
      const vh      = window.innerHeight
      const exitEnd = vh * 1.5

      // Hide the matrix behind the hero only until the hero has slid away,
      // so the footer can still reveal it
      if (backdropRef.current) {
        backdropRef.current.style.display = scroll < vh * 2.0 ? 'block' : 'none'
      }

      const t = Math.min(scroll / exitEnd, 1)
      scaleMV.set(1 - t * 0.75)
      borderRadiusMV.set(t * 32)

      // Slide up after reaching About (150vh), completes at 200vh
      const slideStart = vh * 1.5
      const slideEnd   = vh * 2.0
      if (scroll > slideStart) {
        const t2 = Math.min((scroll - slideStart) / (slideEnd - slideStart), 1)
        yMV.set(-t2 * vh)
      } else {
        yMV.set(0)
      }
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
  }, [scaleMV, borderRadiusMV, yMV])

  return (
    <div className="home-scroll-wrapper">
    <div className="home-backdrop" ref={backdropRef} aria-hidden="true" />
    <Motion.section id="home" className="section" style={{ scale: scaleMV, borderRadius: borderRadiusMV, y: yMV, originX: '50%', originY: '50%' }}>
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

    return () => {
      clearInterval(interval)
      setDisplayText(text)
    }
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
