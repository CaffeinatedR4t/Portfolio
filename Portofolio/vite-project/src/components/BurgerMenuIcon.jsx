import { motion as Motion, useReducedMotion } from 'framer-motion'

// Adapted from the supplied Framer Burger Menu Icon: 30px frame, 22px lines,
// 2px strokes, 4px gaps, and a 0.7s / 0.2-bounce spring.
export default function BurgerMenuIcon({ open }) {
  const reducedMotion = useReducedMotion()
  const transition = reducedMotion ? { duration: 0 } : { type: 'spring', duration: 0.7, bounce: 0.2 }
  const stroke = 'block h-[2px] shrink-0 bg-current'

  return <span aria-hidden="true" data-burger-icon="" className="relative flex size-[30px] shrink-0 flex-col items-center justify-center gap-[4px] overflow-visible p-[4px] text-white">
    <Motion.span data-burger-line="top" className={stroke} initial={false} animate={{ width: open ? 0 : 22 }} transition={transition} />
    <span className="relative block h-[2px] w-[22px] shrink-0">
      <Motion.span data-burger-line="middle-forward" className={`${stroke} absolute inset-0 w-full`} initial={false} animate={{ rotate: open ? 45 : 0 }} transition={transition} />
      <Motion.span data-burger-line="middle-backward" className={`${stroke} absolute inset-0 w-full`} initial={false} animate={{ rotate: open ? -45 : 0 }} transition={transition} />
    </span>
    <Motion.span data-burger-line="bottom" className={stroke} initial={false} animate={{ width: open ? 0 : 22 }} transition={transition} />
  </span>
}
