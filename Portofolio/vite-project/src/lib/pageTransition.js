export const PAGE_TRANSITION_COVER_MS = 800
export const PAGE_TRANSITION_HOLD_MS = 2000
export const PAGE_TRANSITION_REVEAL_MS = 800
export const PAGE_TRANSITION_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'

export function scrollPageTop() {
  const homeWindow = document.querySelector('iframe[data-home-content]')?.contentWindow
  if (homeWindow?.lenis) homeWindow.lenis.scrollTo(0, { immediate: true })
  else homeWindow?.scrollTo(0, 0)
  if (window.lenis) {
    window.lenis.scrollTo(0, { immediate: true })
  } else {
    window.scrollTo(0, 0)
  }
}

// Transform that shrinks the centered ascii onto the visible navbar logo.
export function getNavLogoTransform(pre) {
  const logo = [...document.querySelectorAll('.nav-logo .logo-ascii')]
    .map(node => node.getBoundingClientRect())
    .find(rect => rect.width > 0 && rect.height > 0)
  if (!logo || !pre.offsetWidth) return 'translate(0px, 0px) scale(0.1)'
  const scale = logo.width / pre.offsetWidth
  const dx = logo.left + logo.width / 2 - window.innerWidth / 2
  const dy = logo.top + logo.height / 2 - window.innerHeight / 2
  return `translate(${dx}px, ${dy}px) scale(${scale})`
}
