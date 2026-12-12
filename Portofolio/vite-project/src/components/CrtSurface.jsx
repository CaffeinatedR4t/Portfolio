import { useId, useLayoutEffect, useRef, useState } from 'react'

// A radial displacement field bends the rendered text like curved CRT glass.
function createBendMap(pinHorizontalEdges) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const context = canvas.getContext('2d')
  const pixels = context.createImageData(128, 128)
  for (let y = 0; y < 128; y++) {
    for (let x = 0; x < 128; x++) {
      const nx = (x / 127 - 0.5) * 2
      const ny = (y / 127 - 0.5) * 2
      const radius = nx * nx + ny * ny
      // Fade the bend to zero at the viewport sides for full-bleed artwork.
      const edge = Math.max(0, Math.min(1, (1 - Math.abs(nx)) / 0.25))
      const strength = pinHorizontalEdges ? edge * edge * (3 - 2 * edge) : 1
      const index = (y * 128 + x) * 4
      pixels.data[index] = 128 + nx * radius * 48 * strength
      pixels.data[index + 1] = 128 + ny * radius * 48 * strength
      pixels.data[index + 2] = 128
      pixels.data[index + 3] = 255
    }
  }
  context.putImageData(pixels, 0, 0)
  return canvas.toDataURL()
}

export default function CrtSurface({ enabled = true, pinHorizontalEdges = false, intensity = 0.18, unfilteredFrom = null, unfilteredRegions = [], unfilteredSelectors = '', flow = false, children }) {
  const filterId = `crt-${useId().replace(/:/g, '')}`
  const contentRef = useRef(null)
  const [map] = useState(() => createBendMap(pinHorizontalEdges))
  const [size, setSize] = useState({ width: 1, height: 1 })
  const [localRegions, setLocalRegions] = useState([])
  // WebKit's SVG displacement compositor is unreliable with nested 3D layers
  // and iframes on iOS. Keep its glow, but render the actual content directly.
  const [directRendering] = useState(() => {
    const ua = navigator.userAgent
    return /AppleWebKit/.test(ua) && (!/Chrome|Chromium|Edg\//.test(ua)
      || /iPhone|iPad|iPod/.test(ua))
  })
  const bendEnabled = enabled && !directRendering

  useLayoutEffect(() => {
    const content = contentRef.current
    const observer = new ResizeObserver(() => {
      setSize({ width: content.clientWidth, height: content.clientHeight })
      if (unfilteredSelectors) {
        const bounds = content.getBoundingClientRect()
        const regions = [...content.querySelectorAll(unfilteredSelectors)].map(element => {
          const rect = element.getBoundingClientRect()
          return { x: rect.left - bounds.left - 2, y: rect.top - bounds.top - 2, width: rect.width + 4, height: rect.height + 4 }
        })
        setLocalRegions(previous => JSON.stringify(previous) === JSON.stringify(regions) ? previous : regions)
      }
    })
    observer.observe(content)
    if (unfilteredSelectors) content.querySelectorAll(unfilteredSelectors).forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [unfilteredSelectors])

  const regions = [...unfilteredRegions, ...localRegions]
  const hasFlatRegions = unfilteredFrom !== null || regions.length > 0

  return <div data-crt-enabled={enabled} data-crt-renderer={bendEnabled ? 'displacement' : 'direct'} className={flow ? 'relative isolate w-full' : 'relative isolate size-full overflow-hidden'}>
    <svg className="pointer-events-none absolute size-0" aria-hidden="true">
      <defs>
        <filter id={filterId} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
          <feImage href={map} x="0" y="0" width={size.width} height={size.height} preserveAspectRatio="none" result="bend-map" />
          {hasFlatRegions && <>
            {unfilteredFrom !== null && <feFlood floodColor="white" x="0" y={unfilteredFrom} width={size.width} height={Math.max(0, size.height - unfilteredFrom)} result="flat-footer" />}
            {regions.map((region, index) => <feFlood key={index} floodColor="white" {...region} result={`flat-control-${index}`} />)}
            <feMerge result="flat-region">
              {unfilteredFrom !== null && <feMergeNode in="flat-footer" />}
              {regions.map((_, index) => <feMergeNode key={index} in={`flat-control-${index}`} />)}
            </feMerge>
            <feComposite in="SourceGraphic" in2="flat-region" operator="out" result="curvable-source" />
          </>}
          <feDisplacementMap in={hasFlatRegions ? 'curvable-source' : 'SourceGraphic'} in2="bend-map" xChannelSelector="R" yChannelSelector="G" scale={Math.min(size.width, size.height) * intensity} result="crt-image" />
          {hasFlatRegions && <>
            <feComposite in="SourceGraphic" in2="flat-region" operator="in" result="original-region" />
            <feMerge>
              <feMergeNode in="crt-image" />
              <feMergeNode in="original-region" />
            </feMerge>
          </>}
        </filter>
      </defs>
    </svg>
    <div ref={contentRef} data-crt-content="" className={flow ? 'relative' : 'absolute inset-0'} style={{
      filter: bendEnabled ? `url(#${filterId})` : undefined,
      textShadow: enabled ? '0 0 5px #ffffff35, -0.6px 0 #ffffff33, 0.6px 0 #ffffff22' : undefined,
    }}>{children}</div>
  </div>
}
