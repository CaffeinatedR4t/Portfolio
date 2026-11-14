import { useEffect, useRef } from 'react'
import { mountAsciiHero } from '../lib/asciiHeroRenderer.js'
import './AsciiHero.css'

export default function AsciiHero() {
  const canvasRef = useRef(null)

  useEffect(() => mountAsciiHero(canvasRef.current), [])

  return (
    <div className="ascii-hero" aria-hidden="true">
      <canvas ref={canvasRef} className="ascii-hero-canvas" />
    </div>
  )
}
