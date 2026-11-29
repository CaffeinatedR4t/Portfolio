import { createElement, useLayoutEffect, useRef } from 'react'
import { mountMaskedLines } from '../lib/maskedLines.js'

export default function MaskedLines({ as = 'p', children, className = '', ...props }) {
  const visualRef = useRef(null)
  useLayoutEffect(() => mountMaskedLines(visualRef.current, children), [children])
  return createElement(as, { ...props, className: `${className} [overflow-wrap:anywhere]`, 'data-masked-lines': '' },
    <span className="sr-only">{children}</span>,
    <span ref={visualRef} aria-hidden="true" className="block whitespace-pre-line">{children}</span>,
  )
}
