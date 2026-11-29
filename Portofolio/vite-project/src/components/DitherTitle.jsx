import { createElement, useLayoutEffect, useRef } from 'react'
import { mountDitherTitle } from '../lib/ditherTitle.js'

export default function DitherTitle({ as = 'h2', children, className = '', trigger = 'view', ...props }) {
  const titleRef = useRef(null)
  useLayoutEffect(() => mountDitherTitle(titleRef.current, children, trigger), [children, trigger])
  return createElement(as, {
    ...props,
    className: `${className} text-[80px]! leading-[1.2]! max-[1100px]:text-[clamp(20px,6vw,80px)]!`,
    ref: titleRef, 'data-dither-title': '',
  },
    <span className="sr-only">{children}</span>,
    <span aria-hidden="true">{[...children].map((character, index) => (
      <span key={index} data-dither-cell="" className="relative inline-block whitespace-pre">
        <span>{character}</span>
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center font-primary text-[0.85em] leading-none text-white" />
      </span>
    ))}</span>,
  )
}
