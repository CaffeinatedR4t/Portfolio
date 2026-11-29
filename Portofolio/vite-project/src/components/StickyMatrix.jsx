import { useEffect, useRef } from 'react'
import { mountBinaryHands } from '../lib/binaryHandsRenderer.js'

function StickyMatrix({ revealRef }) {
  const canvasRef = useRef(null)
  const fallbackRef = useRef(null)

  useEffect(() => mountBinaryHands(canvasRef.current, fallbackRef.current, revealRef.current), [revealRef])

  return (
    <div className="sticky-matrix binary-hands pointer-events-none invisible fixed inset-x-0 bottom-0 z-[15] hidden h-[40vh] bg-black data-[active=true]:visible min-[769px]:block" aria-hidden="true">
      <canvas ref={canvasRef} className="binary-hands-canvas absolute inset-0 block size-full" />
      <canvas ref={fallbackRef} className="binary-hands-fallback absolute inset-0 size-full" style={{ display: 'none' }} />
    </div>
  )
}

export default StickyMatrix
