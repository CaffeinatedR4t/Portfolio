import { createContext, useContext } from 'react'

export const PageTransitionContext = createContext({
  goTo: () => {},
  phase: 'idle',
  active: false,
})

export function usePageTransition() {
  return useContext(PageTransitionContext)
}
